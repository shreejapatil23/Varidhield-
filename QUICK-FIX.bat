@echo off
echo Installing dependencies...
npm install
if %ERRORLEVEL% EQU 0 (
    echo.
    echo SUCCESS! Now run: Start-App.ps1
    echo.
) else (
    echo.
    echo FAILED! Try: Fix-Environment.ps1
    echo.
)
pause
