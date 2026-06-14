@echo off
setlocal
cd /d "%~dp0backend"
call venv\Scripts\activate.bat

set PORT=8000

:: Free port if an old backend is still running
for /f "tokens=5" %%P in ('netstat -ano ^| findstr ":%PORT%" ^| findstr "LISTENING"') do (
    echo Stopping old process on port %PORT% ^(PID %%P^)...
    taskkill /F /PID %%P >nul 2>nul
)

if not exist interview_prep.db (
    echo Seeding database...
    python seed.py
)

echo Starting app at http://localhost:%PORT%
echo Open in browser: http://localhost:%PORT%
echo API docs: http://localhost:%PORT%/docs
uvicorn app.main:app --reload --port %PORT%
