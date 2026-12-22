"""Online status, stored in Redis with one entry per open connection.

Each user has a sorted set of connection names scored by expiry date: a user
with two tabs stays online until both are closed, and the connections of a
crashed server expire by themselves.
"""

import time

# Must outlive several heartbeats, which refresh the entry
PRESENCE_TTL_SECONDS = 90


def presence_key(user_id: int) -> str:
    return f"presence:{user_id}"


async def register_connection(redis_client, user_id: int, connection_name: str) -> bool:
    """Record or refresh a connection. Return True if it is the user's only one."""
    key = presence_key(user_id)
    now = time.time()
    async with redis_client.pipeline(transaction=True) as pipeline:
        pipeline.zremrangebyscore(key, "-inf", now)
        pipeline.zadd(key, {connection_name: now + PRESENCE_TTL_SECONDS})
        pipeline.expire(key, PRESENCE_TTL_SECONDS)
        pipeline.zcard(key)
        results = await pipeline.execute()
    return results[-1] == 1


async def unregister_connection(
    redis_client, user_id: int, connection_name: str
) -> bool:
    """Remove a connection. Return True if the user has none left."""
    key = presence_key(user_id)
    async with redis_client.pipeline(transaction=True) as pipeline:
        pipeline.zrem(key, connection_name)
        pipeline.zremrangebyscore(key, "-inf", time.time())
        pipeline.zcard(key)
        results = await pipeline.execute()
    return results[-1] == 0


def is_user_online(redis_client, user_id: int) -> bool:
    return redis_client.zcount(presence_key(user_id), time.time(), "+inf") > 0
