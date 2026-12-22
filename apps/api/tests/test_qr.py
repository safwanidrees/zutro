import json
from pathlib import Path

from app.security import qr

VECTORS = json.loads(
    (Path(__file__).parents[3] / "packages" / "qr" / "test-vectors.json").read_text()
)
MASTER = qr.b64url_decode(VECTORS["masterKey"])
T0 = 1_800_000_000_000


def keys(event_id="evt1", ticket_id="tkt1"):
    event_key = qr.derive_event_key(MASTER, event_id)
    return event_key, qr.derive_ticket_secret(event_key, ticket_id)


def test_matches_typescript_vectors():
    """Website (TypeScript) and server (Python) must make identical tokens."""
    for v in VECTORS["vectors"]:
        event_key = qr.derive_event_key(MASTER, v["eventId"])
        secret = qr.derive_ticket_secret(event_key, v["ticketId"])
        assert qr.b64url(event_key) == v["eventKey"]
        assert qr.b64url(secret) == v["ticketSecret"]
        assert qr.generate_token(secret, v["eventId"], v["ticketId"], v["nowMs"]) == v["token"]
        assert qr.verify_token(v["token"], event_key, v["eventId"], now_ms=v["nowMs"]).ok


def test_fresh_token_accepted():
    event_key, secret = keys()
    token = qr.generate_token(secret, "evt1", "tkt1", T0)
    assert qr.verify_token(token, event_key, "evt1", now_ms=T0) == qr.Verified(
        "evt1", "tkt1", T0 // 10_000
    )


def test_old_screenshot_rejected():
    event_key, secret = keys()
    token = qr.generate_token(secret, "evt1", "tkt1", T0)
    assert qr.verify_token(token, event_key, "evt1", now_ms=T0 + 60_000) == qr.Rejected("expired")


def test_forged_ticket_rejected():
    event_key, secret = keys()
    forged = qr.generate_token(secret, "evt1", "tkt1", T0).replace(".tkt1.", ".tkt2.")
    assert qr.verify_token(forged, event_key, "evt1", now_ms=T0) == qr.Rejected("bad_signature")


def test_wrong_event_and_garbage_rejected():
    event_key, secret = keys()
    token = qr.generate_token(secret, "evt1", "tkt1", T0)
    assert qr.verify_token(token, event_key, "evt2", now_ms=T0) == qr.Rejected("wrong_event")
    assert not qr.verify_token("hello", event_key, "evt1").ok
    assert not qr.verify_token("Z1.evt1.tkt1.abc.xyz", event_key, "evt1").ok
