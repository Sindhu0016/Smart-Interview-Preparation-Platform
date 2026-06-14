@echo off
echo === First-time Setup ===
echo.
echo If using PowerShell, run:  .\setup.bat
echo.
cd /d "%~dp0backend"

if not exist venv (
    echo [1/4] Creating Python virtual environment...
    python -m venv venv
) else (
    echo [1/4] Virtual environment exists.
)

call venv\Scripts\activate.bat
echo [2/4] Installing Python packages...
pip install -r requirements.txt -q

if not exist .env (
    copy .env.example .env
    echo Created .env file.
)

echo [3/4] Seeding database...
python seed.py

echo [4/4] Setup complete!
echo.
echo NEXT: Double-click START.bat to run the app.
pause
