import secrets

SESSION_COOKIE = "session"
VALID_USERNAME = "user"
VALID_PASSWORD = "password"

_sessions: dict[str, str] = {}


def clear_sessions() -> None:
    _sessions.clear()


def verify_credentials(username: str, password: str) -> bool:
    return username == VALID_USERNAME and password == VALID_PASSWORD


def create_session(username: str) -> str:
    session_id = secrets.token_urlsafe(32)
    _sessions[session_id] = username
    return session_id


def get_username(session_id: str | None) -> str | None:
    if not session_id:
        return None
    return _sessions.get(session_id)


def delete_session(session_id: str | None) -> None:
    if session_id and session_id in _sessions:
        del _sessions[session_id]
