@echo off
setlocal
cd /d "%~dp0frontend"

:: Use Node.js from default install path if not in PATH yet
if exist "C:\Program Files\nodejs\npm.cmd" (
    set "PATH=C:\Program Files\nodejs;%PATH%"
)

where npm >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ERROR: Node.js / npm is not installed.
    echo.
    echo Fix: Double-click "install-node.bat" in the project folder
    echo   OR download from https://nodejs.org  ^(LTS version^)
    echo.
    echo After installing, CLOSE this window, open a NEW PowerShell, then run again.
    pause
    exit /b 1
)

echo Node.js: 
node --version
echo npm:
npm --version
echo.

if not exist node_modules (
    echo Installing frontend dependencies...
    call npm install
    if %ERRORLEVEL% NEQ 0 (
        echo npm install failed.
        pause
        exit /b 1
    )
)

echo Starting frontend at http://localhost:5173
call npm run dev
