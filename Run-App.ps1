Write-Host "Starting VeriShield..." -ForegroundColor Cyan
$env:PORT = 3005
$nodePath = "node"
$nextPath = "node_modules/next/dist/bin/next"

if (Test-Path $nextPath) {
    & $nodePath $nextPath dev -p $env:PORT
}
else {
    Write-Host "Error: Next.js binary not found at $nextPath" -ForegroundColor Red
    Write-Host "Please ensure dependencies are installed."
    Read-Host "Press Enter to exit"
}
