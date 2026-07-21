# Project Management MVP

Local Kanban app (Docker). FastAPI serves the statically exported Next.js frontend and `/api/*`.

## Requirements

- Docker

## Start

Rebuilds the image each run (picks up frontend and backend changes). Requires Docker Desktop to be running.

```bash
# Mac / Linux
./scripts/start.sh

# Windows (PowerShell)
.\scripts\start.ps1

# Windows (cmd)
scripts\start.bat
```

Open http://localhost:8000/ and sign in with `user` / `password`.

## Stop

```bash
./scripts/stop.sh
# or
.\scripts\stop.ps1
# or
scripts\stop.bat
```

## Backend tests (local)

```bash
cd backend
uv sync --group dev
uv run pytest
```

## Frontend tests (local)

```bash
cd frontend
npm install
npm run test:unit
```

## Local serve without Docker

```bash
cd frontend && npm install && npm run build
cd ../backend
# PowerShell
$env:STATIC_DIR = (Resolve-Path ../frontend/out)
uv run uvicorn app.main:app --host 127.0.0.1 --port 8000
```
