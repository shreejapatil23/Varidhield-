Write-Host "Starting VeriShield Development Server..."
$env:PORT = 3005

if (Test-Path "node_modules\next\dist\bin\next") {
    Write-Host "Launching Next.js..."
    node node_modules\next\dist\bin\next dev -p $env:PORT
}
else {
    Write-Host "Next.js binary not found. Please run 'pnpm install'." -ForegroundColor Red
    exit 1
}

Read-Host -Prompt "Press Enter to exit"
