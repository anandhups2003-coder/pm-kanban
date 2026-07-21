from fastapi import Depends, HTTPException, Request

from app.auth import SESSION_COOKIE, get_username


def get_current_user(request: Request) -> str:
    username = get_username(request.cookies.get(SESSION_COOKIE))
    if not username:
        raise HTTPException(status_code=401, detail="Not authenticated")
    return username


CurrentUser = Depends(get_current_user)
