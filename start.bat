@echo off
setlocal
set DIR=%~dp0

echo === Starting backend ===
cd /d "%DIR%backend"
if not exist node_modules (
  call npm install
)
if not exist .env (
  copy .env.example .env
)
start "Backend (Vitals API)" cmd /k npm run dev

echo === Starting frontend ===
cd /d "%DIR%frontend"
if not exist node_modules (
  call npm install
)
start "Frontend (Vitals UI)" cmd /k npm run dev

echo === Opening app in your browser ===
timeout /t 5 /nobreak >nul
start http://localhost:5173

echo Done. Two terminal windows are now running the backend and frontend.
echo Close this window whenever you like - keep the other two open while you use the app.
