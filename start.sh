#!/usr/bin/env bash
set -e
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "=== Starting backend ==="
cd "$DIR/backend"
if [ ! -d node_modules ]; then npm install; fi
if [ ! -f .env ]; then cp .env.example .env; fi
npm run dev &
BACKEND_PID=$!

echo "=== Starting frontend ==="
cd "$DIR/frontend"
if [ ! -d node_modules ]; then npm install; fi
npm run dev &
FRONTEND_PID=$!

echo "=== Opening app in your browser ==="
sleep 5
if command -v open >/dev/null 2>&1; then
  open http://localhost:5173
elif command -v xdg-open >/dev/null 2>&1; then
  xdg-open http://localhost:5173
else
  echo "Open http://localhost:5173 in your browser manually."
fi

echo "Backend and frontend are running. Press Ctrl+C to stop both."
wait $BACKEND_PID $FRONTEND_PID
