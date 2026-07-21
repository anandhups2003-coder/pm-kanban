# Backend

FastAPI app for the PM MVP. Served inside Docker; Python deps managed with `uv`.

## Layout

- `app/main.py` — FastAPI entry (`/api/*` + static frontend at `/`)
- `static/` — filled in Docker with the Next.js export (`frontend/out`); empty placeholder in git
- `tests/` — pytest + TestClient (uses `tests/fixtures/static` via `STATIC_DIR`)
- `pyproject.toml` — dependencies

## Endpoints (Part 4)

- `GET /` — Kanban Studio static export (client gates board behind auth)
- `GET /api/health` — `{"status":"ok"}`
- `GET /api/hello` — `{"message":"hello"}`
- `POST /api/login` — `{username, password}`; sets HTTP-only `session` cookie
- `POST /api/logout` — clears session cookie
- `GET /api/me` — `{"username"}` or 401

## Auth

- In-memory sessions (`app/auth.py`); `get_current_user` in `app/deps.py` for protected routes (board/AI in later parts)
- Demo credentials: `user` / `password`

## Config

- `STATIC_DIR` — directory of static files (Docker: `/app/static`). Local smoke: build frontend then `STATIC_DIR=../frontend/out`
- `DATABASE_PATH` — defaults to `/data/app.db` in Docker (volume `pm-data`). DB created in Part 6.
- `OPENROUTER_API_KEY` — passed via project-root `.env` (`--env-file`); used from Part 8.

## Local tests

```bash
uv sync --group dev
uv run pytest
```

## Run (container)

Use `scripts/start` / `scripts/stop` from the repo root (port 8000).
