"""Password hashing with Argon2. Owner: security (Huzaifa)."""

from threading import BoundedSemaphore

from pwdlib import PasswordHash

_hasher = PasswordHash.recommended()
# One Argon2 hash uses about 64 MB. Without a cap, a burst of logins could use up the server's memory.
_slots = BoundedSemaphore(2)


def hash_password(password: str) -> str:
    with _slots:
        return _hasher.hash(password)


# Checked when an account does not exist, so the response takes equally long either way.
_DUMMY_HASH = hash_password("no-such-account")


def verify_password(password: str, password_hash: str | None) -> bool:
    with _slots:
        matches = _hasher.verify(password, password_hash or _DUMMY_HASH)
    return matches and password_hash is not None
