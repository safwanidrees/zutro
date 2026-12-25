"""Tests run against a real Postgres, in a separate database, never the development one."""

import os
from collections.abc import Iterator
from pathlib import Path

TEST_DATABASE_URL = os.environ.get(
    "TEST_DATABASE_URL", "postgresql+psycopg://postgres:postgres@localhost:5432/zutro_test"
)
os.environ["DATABASE_URL"] = TEST_DATABASE_URL  # before anything imports app.config

import pytest  # noqa: E402
from alembic.config import Config  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402
from sqlalchemy.exc import OperationalError  # noqa: E402
from sqlalchemy.orm import Session  # noqa: E402

from alembic import command  # noqa: E402
from app.db import engine, get_db  # noqa: E402
from app.main import app  # noqa: E402
from app.security.rate_limit import login_limiter, register_limiter  # noqa: E402


@pytest.fixture(scope="session")
def migrated() -> None:
    try:
        engine.connect().close()
    except OperationalError:
        if os.environ.get("CI"):
            raise
        pytest.skip("needs Postgres with a zutro_test database (see CONTRIBUTING.md)")
    command.upgrade(Config(Path(__file__).parents[1] / "alembic.ini"), "head")


@pytest.fixture
def db(migrated: None) -> Iterator[Session]:
    """A session whose changes, commits included, are undone after the test."""
    with engine.connect() as connection:
        transaction = connection.begin()
        with Session(connection, join_transaction_mode="create_savepoint") as session:
            yield session
        transaction.rollback()


@pytest.fixture
def client(db: Session) -> Iterator[TestClient]:
    app.dependency_overrides[get_db] = lambda: db
    login_limiter.clear()
    register_limiter.clear()
    yield TestClient(app)
    app.dependency_overrides.clear()
