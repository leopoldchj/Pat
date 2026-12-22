from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync
from typing import Union
from enum import Enum
import logging

logger = logging.getLogger(__name__)


def send_ws_message_to_user(user_id: int, event_type: Union[str, Enum], data: dict):
    channel_layer = get_channel_layer()
    if not channel_layer:
        return

    async_send = async_to_sync(channel_layer.group_send)
    event = event_type.name if isinstance(event_type, Enum) else str(event_type)

    try:
        async_send(
            f"user_{user_id}",
            {
                "type": "send.message",
                "payload": {
                    "type": event,
                    "data": data,
                },
            },
        )
    except Exception:
        # The change is already saved: failing the request because Redis is
        # down would make the client retry and create duplicates
        logger.exception("Could not send the %s event", event)


def broadcast_ws_message(user_ids: list[int], event_type: Union[str, Enum], data: dict):
    for uid in user_ids:
        send_ws_message_to_user(uid, event_type, data)
