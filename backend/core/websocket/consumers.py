from channels.generic.websocket import AsyncWebsocketConsumer
import json
import asyncio
import logging
from channels.db import database_sync_to_async
from rest_framework.exceptions import AuthenticationFailed
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import AccessToken
from django.contrib.auth.models import AnonymousUser, User
from django.conf import settings
from urllib.parse import parse_qs
from core.websocket.messages import WebSocketMessageType
from core.websocket.presence import register_connection, unregister_connection
import os
from dotenv import load_dotenv, find_dotenv
from redis.asyncio import Redis
from typing import Optional
from datetime import datetime

load_dotenv(find_dotenv())

# Configure structured logging
logger = logging.getLogger("websocket")
logger.setLevel(logging.DEBUG if settings.DEBUG else logging.INFO)

REDIS_URL = "redis://" + os.getenv("REDIS_HOST", "localhost")

# Configuration constants
HEARTBEAT_INTERVAL = 30  # seconds
HEARTBEAT_TIMEOUT = 10  # seconds to wait for pong response
MAX_MESSAGE_SIZE = 65536  # 64KB max message size
CONNECTION_TIMEOUT = 10  # seconds

_async_redis_client: Optional[Redis] = None


async def get_async_redis_client() -> Redis:
    """Get async Redis client lazily to avoid connection issues during import."""
    global _async_redis_client
    if _async_redis_client is None:
        _async_redis_client = Redis.from_url(REDIS_URL, decode_responses=True)
    return _async_redis_client


class WebSocketManager(AsyncWebsocketConsumer):
    """
    WebSocket consumer for real-time updates.

    Features:
    - JWT authentication via query parameter
    - Heartbeat/ping-pong for connection health monitoring
    - Structured logging
    - Graceful error handling
    - User presence tracking via Redis
    """

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.heartbeat_task: Optional[asyncio.Task] = None
        self.user_group_name: Optional[str] = None
        self.last_pong: Optional[datetime] = None
        self.is_closing = False

    async def connect(self):
        """Handle WebSocket connection with authentication."""
        try:
            self.scope["user"] = await self.get_user()
            user = self.scope["user"]

            if not user.is_authenticated:
                logger.warning(
                    "Connection rejected: unauthenticated user",
                    extra={"client": self.scope.get("client", ["unknown"])[0]},
                )
                await self.close(code=4001)
                return

            self.user_group_name = f"user_{user.id}"

            # Add to user's personal group
            await self.channel_layer.group_add(self.user_group_name, self.channel_name)

            # Add to broadcast group for global events
            await self.channel_layer.group_add("broadcast", self.channel_name)

            # Mark user online in Redis
            is_first_connection = await self.mark_user_online(user.id)

            # Accept the connection
            await self.accept()

            logger.info(
                f"User connected",
                extra={
                    "user_id": user.id,
                    "username": user.username,
                    "group": self.user_group_name,
                    "channel": self.channel_name[:20],
                },
            )

            # Start heartbeat task
            self.heartbeat_task = asyncio.create_task(self.heartbeat_loop())

            # Broadcast presence to other users
            if is_first_connection:
                await self.broadcast_presence(user, connected=True)

        except Exception as e:
            logger.error(f"Error during connection: {e}", exc_info=True)
            await self.close(code=4000)

    async def disconnect(self, close_code):
        """Handle WebSocket disconnection with cleanup."""
        self.is_closing = True
        user = self.scope.get("user")

        # Cancel heartbeat task
        if self.heartbeat_task and not self.heartbeat_task.done():
            self.heartbeat_task.cancel()
            try:
                await self.heartbeat_task
            except asyncio.CancelledError:
                logger.debug("Heartbeat task cancelled during disconnect")

        if not user or not user.is_authenticated:
            logger.debug(f"Anonymous user disconnected (code: {close_code})")
            return

        logger.info(
            f"User disconnected",
            extra={
                "user_id": user.id,
                "username": user.username,
                "close_code": close_code,
            },
        )

        # Mark user offline
        is_last_connection = await self.mark_user_offline(user.id)

        # Remove from groups
        if self.user_group_name:
            try:
                await self.channel_layer.group_discard(
                    self.user_group_name, self.channel_name
                )
            except Exception as e:
                logger.error(f"Error removing from user group: {e}")

        try:
            await self.channel_layer.group_discard("broadcast", self.channel_name)
        except Exception as e:
            logger.error(f"Error removing from broadcast group: {e}")

        # Broadcast disconnect to other users
        if is_last_connection:
            await self.broadcast_presence(user, connected=False)

    async def heartbeat_loop(self):
        """Send periodic pings to detect dead connections."""
        try:
            while not self.is_closing:
                await asyncio.sleep(HEARTBEAT_INTERVAL)

                if self.is_closing:
                    break

                # Keep the presence entry alive for as long as the connection
                await self.mark_user_online(self.scope["user"].id)

                try:
                    # Send ping message
                    await self.send(
                        text_data=json.dumps(
                            {
                                "type": "PING",
                                "data": {"timestamp": datetime.utcnow().isoformat()},
                            }
                        )
                    )
                    logger.debug(
                        "Heartbeat ping sent",
                        extra={
                            "user_id": getattr(self.scope.get("user"), "id", "unknown")
                        },
                    )
                except Exception as e:
                    logger.warning(f"Failed to send heartbeat ping: {e}")
                    break

        except asyncio.CancelledError:
            logger.debug("Heartbeat loop cancelled")
        except Exception as e:
            logger.error(f"Heartbeat loop error: {e}", exc_info=True)

    @database_sync_to_async
    def get_user(self) -> User:
        """Extract and validate JWT token from query string."""
        try:
            query_string = self.scope["query_string"].decode()

            if "accessToken" not in query_string:
                logger.debug("No access token in query string")
                return AnonymousUser()

            parsed = parse_qs(query_string)
            token = parsed.get("accessToken", [None])[0]

            if not token:
                logger.debug("Empty access token")
                return AnonymousUser()

            # Same rules as the REST API: only access tokens of active users
            return JWTAuthentication().get_user(AccessToken(token))

        except (TokenError, AuthenticationFailed) as e:
            logger.info(f"WebSocket token rejected: {e}")
            return AnonymousUser()
        except Exception as e:
            logger.error(f"Unexpected error during authentication: {e}", exc_info=True)
            return AnonymousUser()

    async def receive(self, text_data=None, bytes_data=None):
        """Handle incoming WebSocket messages."""
        if not self.scope["user"].is_authenticated:
            logger.warning("Received message from unauthenticated connection")
            return

        if text_data is None:
            return

        # Validate message size
        if len(text_data) > MAX_MESSAGE_SIZE:
            logger.warning(
                f"Message too large",
                extra={
                    "user_id": self.scope["user"].id,
                    "size": len(text_data),
                    "max_size": MAX_MESSAGE_SIZE,
                },
            )
            await self.send(
                text_data=json.dumps(
                    {"type": "ERROR", "data": {"message": "Message too large"}}
                )
            )
            return

        try:
            data = json.loads(text_data)
            if not isinstance(data, dict):
                await self.send(
                    text_data=json.dumps(
                        {
                            "type": "ERROR",
                            "data": {"message": "Message must be a JSON object"},
                        }
                    )
                )
                return
            message_type = data.get("type")

            # Handle PONG response for heartbeat
            if message_type == "PONG":
                self.last_pong = datetime.utcnow()
                logger.debug("Received PONG", extra={"user_id": self.scope["user"].id})
                return

            # Log other messages for debugging
            logger.debug(
                f"Received message",
                extra={"user_id": self.scope["user"].id, "type": message_type},
            )

        except json.JSONDecodeError:
            logger.warning(
                "Received invalid JSON", extra={"user_id": self.scope["user"].id}
            )
            await self.send(
                text_data=json.dumps(
                    {"type": "ERROR", "data": {"message": "Invalid JSON format"}}
                )
            )

    async def send_message(self, event):
        """Handler for channel layer messages - sends to WebSocket client."""
        try:
            payload = event.get("payload", {})
            await self.send(text_data=json.dumps(payload))
        except Exception as e:
            logger.error(
                f"Error sending message to client: {e}",
                extra={
                    "user_id": getattr(self.scope.get("user"), "id", "unknown"),
                    "event_type": event.get("payload", {}).get("type"),
                },
            )

    async def broadcast_presence(self, user: User, connected: bool):
        """Broadcast user presence status to all connected clients."""
        try:
            message_type = (
                WebSocketMessageType.USER_PRESENCE_CONNECTED
                if connected
                else WebSocketMessageType.USER_PRESENCE_DISCONNECTED
            )

            await self.channel_layer.group_send(
                "broadcast",
                {
                    "type": "send.message",
                    "payload": {
                        "type": message_type.value,
                        "data": {
                            "user_id": user.id,
                            "name": user.get_full_name() or user.username,
                        },
                    },
                },
            )
        except Exception as e:
            logger.error(f"Error broadcasting presence: {e}")

    async def mark_user_online(self, user_id: int) -> bool:
        """Record this connection. Return True if it brings the user online."""
        try:
            redis_client = await get_async_redis_client()
            return await register_connection(redis_client, user_id, self.channel_name)
        except Exception as e:
            logger.error(f"Redis error (mark_user_online): {e}")
            return True

    async def mark_user_offline(self, user_id: int) -> bool:
        """Forget this connection. Return True if it takes the user offline."""
        try:
            redis_client = await get_async_redis_client()
            return await unregister_connection(
                redis_client, user_id, self.channel_name
            )
        except Exception as e:
            logger.error(f"Redis error (mark_user_offline): {e}")
            return True
