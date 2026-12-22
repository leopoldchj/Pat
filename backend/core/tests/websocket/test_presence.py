from unittest.mock import patch

from asgiref.sync import async_to_sync
from django.test import SimpleTestCase

from core.websocket.presence import (
    PRESENCE_TTL_SECONDS,
    is_user_online,
    register_connection,
    unregister_connection,
)

TEST_USER_ID = 42
TEST_START_TIME = 1000.0


class FakeRedis:
    """In-memory sorted sets, limited to the commands used by the module."""

    def __init__(self):
        self.sorted_sets = {}
        self.results = []

    def pipeline(self, transaction):
        self.results = []
        return self

    async def __aenter__(self):
        return self

    async def __aexit__(self, *_):
        return None

    async def execute(self):
        return self.results

    def _entries(self, key):
        return self.sorted_sets.setdefault(key, {})

    def zadd(self, key, scores):
        self._entries(key).update(scores)
        self.results.append(1)

    def zrem(self, key, member):
        self.results.append(self._entries(key).pop(member, None))

    def zremrangebyscore(self, key, _, maximum):
        entries = self._entries(key)
        self.sorted_sets[key] = {m: s for m, s in entries.items() if s > maximum}
        self.results.append(0)

    def expire(self, key, ttl):
        self.results.append(True)

    def zcard(self, key):
        self.results.append(len(self._entries(key)))

    def zcount(self, key, minimum, _):
        return sum(score >= minimum for score in self._entries(key).values())


class TestPresence(SimpleTestCase):
    def setUp(self):
        self.redis = FakeRedis()
        time_patcher = patch("core.websocket.presence.time.time")
        self.mock_time = time_patcher.start()
        self.mock_time.return_value = TEST_START_TIME
        self.addCleanup(time_patcher.stop)

    def _register(self, name):
        return async_to_sync(register_connection)(self.redis, TEST_USER_ID, name)

    def _unregister(self, name):
        return async_to_sync(unregister_connection)(self.redis, TEST_USER_ID, name)

    def test_givenNoConnection_whenIsUserOnline_thenReturnsFalse(self):
        self.assertFalse(is_user_online(self.redis, TEST_USER_ID))

    def test_givenNoConnection_whenRegister_thenIsFirst(self):
        self.assertTrue(self._register("tab-1"))

    def test_givenOpenConnection_whenRegisterAnother_thenIsNotFirst(self):
        self._register("tab-1")

        self.assertFalse(self._register("tab-2"))

    def test_givenTwoConnections_whenOneCloses_thenUserStaysOnline(self):
        self._register("tab-1")
        self._register("tab-2")

        is_last = self._unregister("tab-1")

        self.assertFalse(is_last)
        self.assertTrue(is_user_online(self.redis, TEST_USER_ID))

    def test_givenOneConnection_whenItCloses_thenUserIsOffline(self):
        self._register("tab-1")

        is_last = self._unregister("tab-1")

        self.assertTrue(is_last)
        self.assertFalse(is_user_online(self.redis, TEST_USER_ID))

    def test_givenCrashedServer_whenEntryExpires_thenUserIsOffline(self):
        self._register("tab-1")

        self.mock_time.return_value += PRESENCE_TTL_SECONDS + 1

        self.assertFalse(is_user_online(self.redis, TEST_USER_ID))
