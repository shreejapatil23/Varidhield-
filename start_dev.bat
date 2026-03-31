@echo off
echo Starting VeriShield Development Server...
set PORT=3005
if exist "node_modules\next\dist\bin\next" (
    node node_modules\next\dist\bin\next dev -p %PORT%
) else (
    echo Local Next.js binary not found. Please run 'pnpm install'.
    pause
)
pause
