import os
from pathlib import Path

from fastapi import Depends, FastAPI, HTTPException, Request, Response
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from app.auth import (
    SESSION_COOKIE,
    create_session,
    delete_session,
    get_username,
    verify_credentials,
)
from app.deps import get_current_user

STATIC_DIR = Path(
    os.environ.get(
        "STATIC_DIR",
        str(Path(__file__).resolve().parent.parent / "static"),
    )
)

app = FastAPI(title="PM MVP")


class LoginRequest(BaseModel):
    username: str
    password: str


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/api/hello")
def hello() -> dict[str, str]:
    return {"message": "hello"}


@app.post("/api/login")
def login(body: LoginRequest, response: Response) -> dict[str, str]:
    if not verify_credentials(body.username, body.password):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    session_id = create_session(body.username)
    response.set_cookie(
        key=SESSION_COOKIE,
        value=session_id,
        httponly=True,
        samesite="lax",
        max_age=60 * 60 * 24 * 7,
    )
    return {"username": body.username}


@app.post("/api/logout")
def logout(request: Request, response: Response) -> dict[str, bool]:
    delete_session(request.cookies.get(SESSION_COOKIE))
    response.delete_cookie(SESSION_COOKIE, path="/")
    return {"ok": True}


@app.get("/api/me")
def me(username: str = Depends(get_current_user)) -> dict[str, str]:
    return {"username": username}


app.mount("/", StaticFiles(directory=STATIC_DIR, html=True), name="static")
