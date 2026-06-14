@echo off
echo ============================================
echo   Smart Interview Preparation - One-Click Start
echo.
echo If using PowerShell, run:  .\START.bat
echo ============================================
echo.

cd /d "%~dp0"

if not exist backend\venv (
    echo First-time setup running...
    call setup.bat
)

cd backend
call venv\Scripts\activate.bat

set PORT=8000
for /f "tokens=5" %%P in ('netstat -ano ^| findstr ":%PORT%" ^| findstr "LISTENING"') do (
    echo Stopping old process on port %PORT%...
    taskkill /F /PID %%P >nul 2>nul
)

if not exist interview_prep.db (
    echo Seeding database...
    python seed.py
)

echo.
echo ============================================
echo   App running at:  http://localhost:%PORT%
echo   API docs:        http://localhost:%PORT%/docs
echo.
echo   Admin login:
echo     Email:    admin@interviewprep.com
echo     Password: admin123
echo ============================================
echo.
echo Keep this window OPEN. Press Ctrl+C to stop.
echo.

start http://localhost:%PORT%
uvicorn app.main:app --reload --port %PORT%
