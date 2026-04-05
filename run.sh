#!/usr/bin/env bash
cd "$(dirname "$0")"

# Git Bash mounts C: as /c, WSL mounts it as /mnt/c
UVICORN_GB="/c/Users/npollari/AppData/Local/Programs/Python/Python312/Scripts/uvicorn"
UVICORN_WSL="/mnt/c/Users/npollari/AppData/Local/Programs/Python/Python312/Scripts/uvicorn.exe"

if [ -x "$UVICORN_GB" ] || [ -x "${UVICORN_GB}.exe" ]; then
  exec "$UVICORN_GB" app.main:app --reload --port 8000
elif [ -x "$UVICORN_WSL" ]; then
  exec "$UVICORN_WSL" app.main:app --reload --port 8000
else
  echo "Error: uvicorn not found. Run: poetry install" >&2
  exit 1
fi
