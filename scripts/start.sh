#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
IMAGE_NAME="pm-app"
CONTAINER_NAME="pm-app"
PORT=8000

cd "$ROOT"

if ! docker info >/dev/null 2>&1; then
  echo "Error: Docker is not running. Start Docker Desktop, then run this script again." >&2
  exit 1
fi

echo "Building $IMAGE_NAME..."
docker build -t "$IMAGE_NAME" .

if docker ps -a --format '{{.Names}}' | grep -qx "$CONTAINER_NAME"; then
  echo "Removing existing container $CONTAINER_NAME..."
  docker rm -f "$CONTAINER_NAME" >/dev/null
fi

echo "Starting $CONTAINER_NAME on port $PORT..."
if [[ -f "$ROOT/.env" ]]; then
  docker run -d \
    --name "$CONTAINER_NAME" \
    -p "${PORT}:8000" \
    -v pm-data:/data \
    -e DATABASE_PATH=/data/app.db \
    --env-file "$ROOT/.env" \
    "$IMAGE_NAME"
else
  echo "Warning: .env not found; continuing without OPENROUTER_API_KEY"
  docker run -d \
    --name "$CONTAINER_NAME" \
    -p "${PORT}:8000" \
    -v pm-data:/data \
    -e DATABASE_PATH=/data/app.db \
    "$IMAGE_NAME"
fi

echo "App running at http://localhost:${PORT}/"
echo "Sign in with username 'user' and password 'password'."
