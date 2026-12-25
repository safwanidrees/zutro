"""Rate limiting. Owner: security (Huzaifa)."""

import time
from collections import deque
from collections.abc import Callable
from threading import Lock


class RateLimiter:
    """At most `limit` hits per key in `window_seconds`.

    Kept in memory: correct for one server process (our Render setup), and reset by a restart.
    Running several processes needs a shared store instead.
    """

    def __init__(
        self,
        limit: int,
        window_seconds: float,
        max_keys: int = 10_000,
        clock: Callable[[], float] = time.monotonic,
    ) -> None:
        self.limit = limit
        self.window = window_seconds
        self.max_keys = max_keys
        self.clock = clock
        self._hits: dict[str, deque[float]] = {}
        self._lock = Lock()

    def hit(self, key: str) -> bool:
        """Counts one attempt. False means the key is over its limit."""
        with self._lock:
            now = self.clock()
            hits = self._hits.pop(key, deque())
            while hits and hits[0] <= now - self.window:
                hits.popleft()
            allowed = len(hits) < self.limit
            if allowed:
                hits.append(now)
            # Re-adding moves the key to the end, so the first key is the least recently used
            self._hits[key] = hits
            if len(self._hits) > self.max_keys:
                del self._hits[next(iter(self._hits))]
            return allowed

    def reset(self, key: str) -> None:
        with self._lock:
            self._hits.pop(key, None)

    def clear(self) -> None:
        with self._lock:
            self._hits.clear()


# Per account, not per IP address: behind Render and Vercel the server sees the proxy's address.
login_limiter = RateLimiter(limit=10, window_seconds=15 * 60)
# One shared cap for everyone: hashing passwords is slow, so a flood of sign-ups could block logins.
register_limiter = RateLimiter(limit=60, window_seconds=60)
