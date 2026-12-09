#!/usr/bin/env bash
set -e

APP_ROOT="/home/site/wwwroot"
AI_DIR="$APP_ROOT/ai-service"
BACKEND_DIR="$APP_ROOT/Backend"

if [ ! -d "$AI_DIR" ] && [ -d "$BACKEND_DIR/ai-service" ]; then
  AI_DIR="$BACKEND_DIR/ai-service"
fi

echo "Iniciando microservicio FastAPI en 127.0.0.1:8000..."
if [ -d "$AI_DIR" ]; then
  cd "$AI_DIR"
  if [ -f "requirements.txt" ]; then
    python3 -m pip install --no-cache-dir -q -r requirements.txt || true
  fi
  nohup python3 -m uvicorn main:app --host 127.0.0.1 --port 8000 > /home/LogFiles/uvicorn.log 2>&1 &
fi

echo "Iniciando backend Node.js..."
cd "$BACKEND_DIR"
npm start