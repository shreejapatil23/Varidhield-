Write-Host "Starting VeriShield Environment Repair..." -ForegroundColor Cyan

# 1. Stop existing Node processes (optional, ignore errors if none)
Write-Host "1. Resetting Node processes..."
Stop-Process -Name "node" -Force -ErrorAction SilentlyContinue

# 2. Clear NPM Cache
Write-Host "2. Cleaning NPM cache..."
npm cache clean --force

# 3. Remove artifacts (Robocopy/rmdir method for better lock handling)
Write-Host "3. Removing corrupt directories..."
if (Test-Path "node_modules") {
    Write-Host "   Attempting forceful removal of node_modules..."
    cmd /c "rmdir /s /q node_modules"
    
    if (Test-Path "node_modules") {
        Write-Host "   ⚠️ usage lock detected. Please close VS Code and try again." -ForegroundColor Yellow
        exit 1
    }
}
if (Test-Path "package-lock.json") {
    Remove-Item -Force "package-lock.json" -ErrorAction SilentlyContinue
}

# 4. Reinstall
Write-Host "4. Installing dependencies..."
npm install

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Repair Complete! You can now run .\Start-App.ps1" -ForegroundColor Green
    Write-Host "NOTE: If you still see errors, please RESTART YOUR COMPUTER." -ForegroundColor Yellow
}
else {
    Write-Host "❌ Installation failed." -ForegroundColor Red
}
