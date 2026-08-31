@echo off
echo Starting Library Management System (Backend + Frontend)...
start "Backend Server" cmd /k "cd /d %~dp0backend && .\venv\Scripts\python.exe -m uvicorn main:app --reload --port 8000"
start "Frontend Server" cmd /k "cd /d %~dp0frontend && npm run dev"
