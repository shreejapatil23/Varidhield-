@echo off
echo ========================================
echo Starting VeriShield Development Server
echo ========================================
echo.

REM Check if node_modules exists
if not exist node_modules (
    echo [ERROR] Dependencies not installed!
    echo Please run install.bat first
    echo.
    pause
    exit /b 1
)

echo Starting server on http://localhost:3005
echo Press Ctrl+C to stop the server
echo.

call npm run dev
