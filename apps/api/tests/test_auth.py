import uuid
from datetime import UTC, datetime, timedelta

import pytest
from sqlalchemy import select, update

from app.config import Settings, check_production_settings
from app.models import User, UserRole, UserSession
from app.security.rate_limit import RateLimiter, register_limiter
from app.security.sessions import COOKIE_NAME

ANNA = {"email": "anna@example.edu", "password": "correct horse", "name": "Anna"}
LOGIN = {"email": ANNA["email"], "password": ANNA["password"]}
NEW_EVENT = {"title": "Party", "starts_at": "2027-02-12T19:30:00+01:00", "capacity": 10}
SYNC = {"event_id": str(uuid.uuid4()), "scans": []}


@pytest.fixture
def anna(client, db) -> User:
    assert client.post("/auth/register", json=ANNA).status_code == 201
    return db.scalar(select(User).where(User.email == ANNA["email"]))


def test_register_logs_in(client, anna):
    me = client.get("/auth/me")
    assert me.status_code == 200
    assert me.json() == {
        "id": str(anna.id),
        "email": "anna@example.edu",
        "name": "Anna",
        "role": "attendee",
    }


def test_secrets_are_stored_hashed_and_cookie_is_protected(client, db):
    r = client.post("/auth/register", json=ANNA)
    cookie = r.headers["set-cookie"].lower()
    assert "httponly" in cookie and "samesite=lax" in cookie
    assert db.scalar(select(User)).password_hash.startswith("$argon2id$")
    assert db.scalar(select(UserSession)).token_hash != client.cookies[COOKIE_NAME]


def test_cannot_choose_own_role(client):
    r = client.post("/auth/register", json=ANNA | {"role": "organizer"})
    assert r.json()["role"] == "attendee"


def test_email_is_unique_ignoring_case(client, anna):
    r = client.post("/auth/register", json=ANNA | {"email": " Anna@Example.edu "})
    assert r.status_code == 409


@pytest.mark.parametrize(
    "bad",
    [
        {"email": "nope"},
        {"email": "a\x00@example.edu"},
        {"password": "short"},
        {"password": "x" * 129},
        {"name": "  "},
        {"name": "An\x00na"},
    ],
)
def test_register_rejects_bad_input(client, bad):
    assert client.post("/auth/register", json=ANNA | bad).status_code == 422


def test_login_and_logout(client, anna):
    client.cookies.clear()
    assert client.get("/auth/me").status_code == 401
    assert client.post("/auth/login", json=LOGIN | {"email": "ANNA@example.edu"}).status_code == 200
    token = client.cookies[COOKIE_NAME]
    assert client.get("/auth/me").status_code == 200

    assert client.post("/auth/logout").status_code == 204
    assert COOKIE_NAME not in client.cookies
    # A copy of the old cookie is dead too
    client.cookies.set(COOKIE_NAME, token)
    assert client.get("/auth/me").status_code == 401


def test_wrong_password_and_unknown_email_look_the_same(client, anna):
    wrong = client.post("/auth/login", json=LOGIN | {"password": "wrong password"})
    unknown = client.post("/auth/login", json=LOGIN | {"email": "nobody@example.edu"})
    assert wrong.status_code == unknown.status_code == 401
    assert wrong.json() == unknown.json()


def test_account_without_password_cannot_log_in(client, db, anna):
    db.execute(update(User).values(password_hash=None))
    for password in ("", "no-such-account"):
        r = client.post("/auth/login", json=LOGIN | {"password": password})
        assert r.status_code == 401


def test_expired_session_is_rejected(client, db, anna):
    db.execute(update(UserSession).values(expires_at=datetime.now(UTC) - timedelta(seconds=1)))
    assert client.get("/auth/me").status_code == 401


def test_password_guessing_is_limited(client, anna):
    for _ in range(10):
        r = client.post("/auth/login", json=LOGIN | {"password": "wrong password"})
        assert r.status_code == 401
    assert client.post("/auth/login", json=LOGIN).status_code == 429
    # Other accounts are not affected
    other = LOGIN | {"email": "ben@example.edu"}
    assert client.post("/auth/login", json=other).status_code == 401


def test_registration_is_limited(client, monkeypatch):
    monkeypatch.setattr(register_limiter, "limit", 1)
    assert client.post("/auth/register", json=ANNA).status_code == 201
    other = ANNA | {"email": "ben@example.edu"}
    assert client.post("/auth/register", json=other).status_code == 429


def test_rate_limit_window_expires_and_memory_is_bounded():
    now = [0.0]
    limiter = RateLimiter(limit=2, window_seconds=60, max_keys=2, clock=lambda: now[0])
    assert [limiter.hit("a") for _ in range(3)] == [True, True, False]
    now[0] = 60
    assert limiter.hit("a")
    limiter.hit("b")
    limiter.hit("c")
    assert len(limiter._hits) == 2


@pytest.mark.parametrize(
    ("role", "create_event", "scan"),
    [
        (None, 401, 401),
        (UserRole.attendee, 403, 403),
        (UserRole.door_staff, 403, 501),
        (UserRole.organizer, 501, 501),
    ],
)
def test_who_can_reach_organizer_and_scanner(client, db, anna, role, create_event, scan):
    """501 = allowed in, but the endpoint is not built yet."""
    if role is None:
        client.cookies.clear()
    else:
        db.execute(update(User).values(role=role))
    assert client.post("/events", json=NEW_EVENT).status_code == create_event
    assert client.post("/scanner/sync", json=SYNC).status_code == scan


@pytest.mark.parametrize("key", ["", "c2hvcnQ=", "not base64!", "é"])
def test_production_needs_a_real_master_key(key):
    with pytest.raises(RuntimeError, match="QR_MASTER_KEY"):
        check_production_settings(
            Settings(_env_file=None, environment="production", qr_master_key=key)
        )


def test_good_master_key_and_development_start():
    good = "MDEyMzQ1Njc4OTAxMjM0NTY3ODkwMTIzNDU2Nzg5MDE="
    check_production_settings(
        Settings(_env_file=None, environment="production", qr_master_key=good)
    )
    check_production_settings(Settings(_env_file=None, environment="development", qr_master_key=""))
