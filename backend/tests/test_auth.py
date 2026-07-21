import pytest
from fastapi.testclient import TestClient

from app.auth import SESSION_COOKIE, clear_sessions
from app.main import app


@pytest.fixture(autouse=True)
def reset_sessions() -> None:
    clear_sessions()
    yield
    clear_sessions()


@pytest.fixture
def client() -> TestClient:
    return TestClient(app)


def test_login_success_sets_cookie(client: TestClient) -> None:
    response = client.post(
        "/api/login",
        json={"username": "user", "password": "password"},
    )
    assert response.status_code == 200
    assert response.json() == {"username": "user"}
    assert SESSION_COOKIE in response.cookies


def test_login_bad_credentials(client: TestClient) -> None:
    response = client.post(
        "/api/login",
        json={"username": "user", "password": "wrong"},
    )
    assert response.status_code == 401


def test_me_requires_auth(client: TestClient) -> None:
    response = client.get("/api/me")
    assert response.status_code == 401


def test_me_returns_user_after_login(client: TestClient) -> None:
    client.post("/api/login", json={"username": "user", "password": "password"})
    response = client.get("/api/me")
    assert response.status_code == 200
    assert response.json() == {"username": "user"}


def test_logout_clears_session(client: TestClient) -> None:
    client.post("/api/login", json={"username": "user", "password": "password"})
    response = client.post("/api/logout")
    assert response.status_code == 200
    assert response.json() == {"ok": True}

    me = client.get("/api/me")
    assert me.status_code == 401
