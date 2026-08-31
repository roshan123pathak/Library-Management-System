@echo off
echo Starting Backend Server...
cd /d "%~dp0backend"
.\venv\Scripts\python.exe -m uvicorn main:app --reload --port 8000
