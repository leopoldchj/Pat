from unittest.mock import AsyncMock, patch

from channels.db import database_sync_to_async
from channels.routing import URLRouter
from channels.testing import WebsocketCommunicator
from django.contrib.auth.models import User
from django.test import TransactionTestCase, override_settings
from rest_framework_simplejwt.tokens import AccessToken, RefreshToken

from core.routing import websocket_urlpatterns


@override_settings(
    CHANNEL_LAYERS={"default": {"BACKEND": "channels.layers.InMemoryChannelLayer"}}
)
class TestWebSocketIntegration(TransactionTestCase):
    def setUp(self):
        self.user = User.objects.create_user(username="testuser", password="password")
        self.application = URLRouter(websocket_urlpatterns)

        self.mock_register = self._start_patch("register_connection", True)
        self.mock_unregister = self._start_patch("unregister_connection", True)
        self._start_patch("get_async_redis_client", None)

    def _start_patch(self, name, return_value):
        patcher = patch(
            f"core.websocket.consumers.{name}", AsyncMock(return_value=return_value)
        )
        self.addCleanup(patcher.stop)
        return patcher.start()

    def _communicator(self, token=None):
        query = f"?accessToken={token}" if token else ""
        return WebsocketCommunicator(self.application, f"/ws/{query}")

    async def _is_accepted(self, token=None):
        communicator = self._communicator(token)
        connected, _ = await communicator.connect()
        await communicator.disconnect()
        return connected

    async def test_connect_rejects_unauthenticated(self):
        self.assertFalse(await self._is_accepted())

    async def test_connect_rejects_invalid_token(self):
        self.assertFalse(await self._is_accepted("invalid"))

    async def test_connect_rejects_refresh_token(self):
        self.assertFalse(await self._is_accepted(RefreshToken.for_user(self.user)))

    async def test_connect_rejects_deactivated_user(self):
        token = AccessToken.for_user(self.user)
        self.user.is_active = False
        await database_sync_to_async(self.user.save)()

        self.assertFalse(await self._is_accepted(token))

    async def test_connect_accepts_access_token(self):
        self.assertTrue(await self._is_accepted(AccessToken.for_user(self.user)))

    async def test_first_connection_broadcasts_presence(self):
        communicator = self._communicator(AccessToken.for_user(self.user))

        await communicator.connect()

        event = await communicator.receive_json_from()
        self.assertEqual(event["type"], "USER_PRESENCE_CONNECTED")
        await communicator.disconnect()

    async def test_second_connection_does_not_broadcast_presence(self):
        self.mock_register.return_value = False
        communicator = self._communicator(AccessToken.for_user(self.user))

        await communicator.connect()

        self.assertTrue(await communicator.receive_nothing())
        await communicator.disconnect()

    async def test_closing_one_of_two_connections_does_not_broadcast(self):
        first = self._communicator(AccessToken.for_user(self.user))
        await first.connect()
        await first.receive_json_from()
        self.mock_register.return_value = False
        second = self._communicator(AccessToken.for_user(self.user))
        await second.connect()

        self.mock_unregister.return_value = False
        await second.disconnect()

        self.assertTrue(await first.receive_nothing())
        await first.disconnect()

    @patch("core.websocket.consumers.HEARTBEAT_INTERVAL", 0.01)
    async def test_heartbeat_refreshes_presence(self):
        communicator = self._communicator(AccessToken.for_user(self.user))
        await communicator.connect()
        await communicator.receive_json_from()

        ping = await communicator.receive_json_from()

        self.assertEqual(ping["type"], "PING")
        self.assertGreaterEqual(self.mock_register.await_count, 2)
        await communicator.disconnect()
