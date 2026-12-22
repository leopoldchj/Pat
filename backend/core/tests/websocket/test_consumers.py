from django.test import TestCase, SimpleTestCase
import json
from unittest.mock import patch, MagicMock, AsyncMock
from asgiref.sync import async_to_sync
from core.websocket.consumers import (
    WebSocketManager,
    HEARTBEAT_INTERVAL,
    HEARTBEAT_TIMEOUT,
    MAX_MESSAGE_SIZE,
)


class TestWebSocketManagerAuthentication(TestCase):
    """Tests for WebSocket authentication."""

    def test_get_user_returns_anonymous_when_no_token(self):
        """Test that AnonymousUser is returned when no token provided."""
        from django.contrib.auth.models import AnonymousUser

        consumer = WebSocketManager()
        consumer.scope = {"query_string": b""}

        # Use async_to_sync to call the async method
        with patch("core.websocket.consumers.User.objects.get"):
            result = async_to_sync(consumer.get_user)()

        assert isinstance(result, AnonymousUser)

    def test_get_user_returns_anonymous_when_empty_token(self):
        """Test that AnonymousUser is returned when token is empty."""
        from django.contrib.auth.models import AnonymousUser

        consumer = WebSocketManager()
        consumer.scope = {"query_string": b"accessToken="}

        result = async_to_sync(consumer.get_user)()

        assert isinstance(result, AnonymousUser)

    def test_get_user_returns_anonymous_on_invalid_jwt(self):
        """Test that AnonymousUser is returned on invalid JWT."""
        from django.contrib.auth.models import AnonymousUser

        consumer = WebSocketManager()
        consumer.scope = {"query_string": b"accessToken=invalid_token"}

        result = async_to_sync(consumer.get_user)()

        assert isinstance(result, AnonymousUser)


class TestWebSocketManagerMessageHandling(SimpleTestCase):
    """Tests for WebSocket message handling."""

    def _receive(self, text_data):
        consumer = WebSocketManager()
        consumer.scope = {"user": MagicMock(id=1, is_authenticated=True)}
        consumer.send = AsyncMock()
        async_to_sync(consumer.receive)(text_data=text_data)
        return json.loads(consumer.send.call_args[1]["text_data"])

    def test_receive_rejects_oversized_messages(self):
        response = self._receive("x" * (MAX_MESSAGE_SIZE + 1))

        self.assertEqual(response["data"]["message"], "Message too large")

    def test_receive_rejects_json_that_is_not_an_object(self):
        for text_data in ("[]", "1", "null"):
            with self.subTest(text_data=text_data):
                response = self._receive(text_data)

                self.assertEqual(response["type"], "ERROR")

    def test_max_message_size_is_64kb(self):
        """Test that max message size is 64KB."""
        assert MAX_MESSAGE_SIZE == 65536


class TestWebSocketManagerPresence(SimpleTestCase):
    """Tests for user presence functionality."""

    @patch(
        "core.websocket.consumers.get_async_redis_client",
        side_effect=ConnectionError("Redis is down"),
    )
    def test_presence_is_still_broadcast_when_redis_is_down(self, _):
        consumer = WebSocketManager()
        consumer.channel_name = "channel"

        self.assertTrue(async_to_sync(consumer.mark_user_online)(42))
        self.assertTrue(async_to_sync(consumer.mark_user_offline)(42))


class TestWebSocketManagerHeartbeat(SimpleTestCase):
    """Tests for heartbeat functionality."""

    def test_heartbeat_interval_configuration(self):
        """Test that heartbeat interval is properly configured."""
        assert HEARTBEAT_INTERVAL == 30  # 30 seconds

    def test_heartbeat_timeout_configuration(self):
        """Test that heartbeat timeout is properly configured."""
        assert HEARTBEAT_TIMEOUT == 10  # 10 seconds

    def test_max_message_size_configuration(self):
        """Test that max message size is properly configured."""
        assert MAX_MESSAGE_SIZE == 65536  # 64KB


class TestWebSocketManagerBroadcast(SimpleTestCase):
    """Tests for broadcast functionality."""

    def test_broadcast_presence_connected(self):
        """Test broadcasting user connected presence."""
        mock_user = MagicMock()
        mock_user.id = 1
        mock_user.username = "test"
        mock_user.get_full_name.return_value = "Test User"

        consumer = WebSocketManager()
        consumer.channel_layer = AsyncMock()
        consumer.channel_layer.group_send = AsyncMock()

        async_to_sync(consumer.broadcast_presence)(mock_user, connected=True)

        consumer.channel_layer.group_send.assert_called_once()
        call_args = consumer.channel_layer.group_send.call_args
        assert call_args[0][0] == "broadcast"
        payload = call_args[0][1]["payload"]
        assert payload["type"] == "USER_PRESENCE_CONNECTED"
        assert payload["data"]["user_id"] == mock_user.id

    def test_broadcast_presence_disconnected(self):
        """Test broadcasting user disconnected presence."""
        mock_user = MagicMock()
        mock_user.id = 1

        consumer = WebSocketManager()
        consumer.channel_layer = AsyncMock()
        consumer.channel_layer.group_send = AsyncMock()

        async_to_sync(consumer.broadcast_presence)(mock_user, connected=False)

        consumer.channel_layer.group_send.assert_called_once()
        call_args = consumer.channel_layer.group_send.call_args
        payload = call_args[0][1]["payload"]
        assert payload["type"] == "USER_PRESENCE_DISCONNECTED"

    def test_send_message_handler(self):
        """Test send_message handler sends payload to client."""
        consumer = WebSocketManager()
        consumer.send = AsyncMock()

        event = {
            "type": "send.message",
            "payload": {"type": "TEST_EVENT", "data": {"key": "value"}},
        }

        async_to_sync(consumer.send_message)(event)

        consumer.send.assert_called_once()
        call_args = consumer.send.call_args
        sent_data = json.loads(call_args[1]["text_data"])
        assert sent_data["type"] == "TEST_EVENT"
        assert sent_data["data"]["key"] == "value"

    def test_broadcast_presence_handles_error(self):
        """Test that broadcast errors are handled gracefully."""
        mock_user = MagicMock()

        consumer = WebSocketManager()
        consumer.channel_layer = AsyncMock()
        consumer.channel_layer.group_send = AsyncMock(
            side_effect=Exception("Channel layer error")
        )

        # Should not raise exception
        async_to_sync(consumer.broadcast_presence)(mock_user, connected=True)
