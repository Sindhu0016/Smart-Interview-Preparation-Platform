@echo off
echo ============================================
echo   Install Node.js (required for frontend)
echo ============================================
echo.

where npm >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo Node.js is already installed:
    node --version
    npm --version
    pause
    exit /b 0
)

if exist "C:\Program Files\nodejs\npm.cmd" (
    echo Node.js found but not in PATH. Adding for this session...
    set "PATH=C:\Program Files\nodejs;%PATH%"
    node --version
    npm --version
    echo.
    echo Close and reopen PowerShell, then run: npm install
    pause
    exit /b 0
)

echo Node.js is NOT installed on your PC.
echo.
echo Choose one option:
echo   1. Automatic install (winget) - click Yes on the admin prompt
echo   2. Manual download - opens nodejs.org in browser
echo.
set /p choice="Enter 1 or 2: "

if "%choice%"=="1" (
    echo.
    echo Installing Node.js LTS... Please click YES on the Windows admin prompt.
    winget install OpenJS.NodeJS.LTS --accept-package-agreements --accept-source-agreements
    echo.
    echo IMPORTANT: Close ALL PowerShell/terminal windows and open a NEW one.
    echo Then run:  cd frontend   and   npm install
    pause
    exit /b 0
)

if "%choice%"=="2" (
    start https://nodejs.org/en/download
    echo.
    echo Steps:
    echo   1. Download the LTS Windows Installer (.msi)
    echo   2. Run it - keep "Add to PATH" checked
    echo   3. Close and reopen PowerShell
    echo   4. cd to frontend folder and run: npm install
    pause
    exit /b 0
)

echo Invalid choice.
pause
