"""
Rotating QR tokens. Owner: security (Huzaifa).

This is the Python twin of packages/qr/src/index.ts (used by the website and scanner page).
Both must produce identical tokens: tests/test_qr.py and packages/qr check the same
test vectors in packages/qr/test-vectors.json. Change both together, in one PR.

  QR_MASTER_KEY  ─▶ event_key     = HMAC(master,    "zutro:event:"  + event_id)   → door-staff phones
                     ─▶ ticket_secret = HMAC(event_key, "zutro:ticket:" + ticket_id)  → ticket holder

  token = "Z1.<event_id>.<ticket_id>.<step>.<mac>"   step = unix_seconds // 10
  mac   = base64url(HMAC(ticket_secret, "<event_id>.<ticket_id>.<step>")[:16])
"""

import base64
import hashlib
import hmac
import re
import time
from dataclasses import dataclass
from typing import Literal

TOKEN_VERSION = "Z1"  # noqa: S105 (a format tag, not a password)
STEP_SECONDS = 10
DEFAULT_WINDOW = 1  # accept ±1 step of clock drift
MAC_BYTES = 16


def _hmac(key: bytes, message: str) -> bytes:
    return hmac.new(key, message.encode(), hashlib.sha256).digest()


def b64url(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode()


def b64url_decode(s: str) -> bytes:
    return base64.urlsafe_b64decode(s + "=" * (-len(s) % 4))


def derive_event_key(master_key: bytes, event_id: str) -> bytes:
    return _hmac(master_key, f"zutro:event:{event_id}")


def derive_ticket_secret(event_key: bytes, ticket_id: str) -> bytes:
    return _hmac(event_key, f"zutro:ticket:{ticket_id}")


def current_step(now_ms: int | None = None) -> int:
    if now_ms is None:
        now_ms = int(time.time() * 1000)
    return now_ms // 1000 // STEP_SECONDS


def _mac(ticket_secret: bytes, event_id: str, ticket_id: str, step: int) -> bytes:
    return _hmac(ticket_secret, f"{event_id}.{ticket_id}.{step}")[:MAC_BYTES]


def generate_token(
    ticket_secret: bytes, event_id: str, ticket_id: str, now_ms: int | None = None
) -> str:
    step = current_step(now_ms)
    mac = _mac(ticket_secret, event_id, ticket_id, step)
    return ".".join([TOKEN_VERSION, event_id, ticket_id, str(step), b64url(mac)])


@dataclass(frozen=True)
class Verified:
    event_id: str
    ticket_id: str
    step: int
    ok: Literal[True] = True


@dataclass(frozen=True)
class Rejected:
    reason: Literal["malformed", "wrong_event", "expired", "bad_signature"]
    ok: Literal[False] = False


def verify_token(
    token: str,
    event_key: bytes,
    expected_event_id: str,
    now_ms: int | None = None,
    window: int = DEFAULT_WINDOW,
) -> Verified | Rejected:
    """Checks signature, event and age. Does NOT check double scans (that's the checkins table)."""
    parts = token.split(".")
    if len(parts) != 5 or parts[0] != TOKEN_VERSION:
        return Rejected("malformed")
    _, event_id, ticket_id, step_str, mac_str = parts
    if not event_id or not ticket_id or not re.fullmatch(r"\d+", step_str):
        return Rejected("malformed")
    if event_id != expected_event_id:
        return Rejected("wrong_event")

    step = int(step_str)
    if abs(current_step(now_ms) - step) > window:
        return Rejected("expired")

    try:
        given = b64url_decode(mac_str)
    except ValueError:
        return Rejected("malformed")
    expected = _mac(derive_ticket_secret(event_key, ticket_id), event_id, ticket_id, step)
    if not hmac.compare_digest(given, expected):
        return Rejected("bad_signature")

    return Verified(event_id=event_id, ticket_id=ticket_id, step=step)
