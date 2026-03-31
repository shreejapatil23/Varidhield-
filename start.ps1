# VeriShield Direct Start Script
# Bypassing npm/pnpm due to environment configuration issues

Write-Host "Starting VeriShield Development Server..."
$env:PORT = 3005

# Path to Next.js binary
$NextBin = "node_modules\next\dist\bin\next"

if (Test-Path $NextBin) {
    Write-Host "Found Next.js binary at $NextBin"
    Write-Host "Launching with Node..."
    node $NextBin dev -p 3005
}
else {
    Write-Host "Error: Next.js binary not found at $NextBin"
    Write-Host "Please ensure dependencies are installed."
    Write-Host "Attempting to run with 'npx' as fallback..."
    npx next dev -p 3005
}
