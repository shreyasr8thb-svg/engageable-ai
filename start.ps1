# EngageAble AI — Windows PowerShell Startup Script
# Launches FastAPI backend (port 8000) and Vite React frontend (port 5173)

$ErrorActionPreference = "Stop"
$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "Starting EngageAble AI..." -ForegroundColor Cyan

# Ensure .env exists
if (-not (Test-Path (Join-Path $RootDir ".env"))) {
    Copy-Item (Join-Path $RootDir ".env.example") (Join-Path $RootDir ".env")
    Write-Host "Created .env from .env.example (Offline Adaptive Mode ready)." -ForegroundColor Yellow
}

$BackendVenvPython = Join-Path $RootDir "backend\.venv\Scripts\python.exe"
if (-not (Test-Path $BackendVenvPython)) {
    Write-Host "Creating Python virtual environment..." -ForegroundColor Yellow
    python -m venv (Join-Path $RootDir "backend\.venv")
    & $BackendVenvPython -m pip install -r (Join-Path $RootDir "backend\requirements.txt")
}

if (-not (Test-Path (Join-Path $RootDir "frontend\node_modules"))) {
    Write-Host "Installing frontend dependencies..." -ForegroundColor Yellow
    Push-Location (Join-Path $RootDir "frontend")
    npm install
    Pop-Location
}

Write-Host "Launching FastAPI backend on http://127.0.0.1:8000 ..." -ForegroundColor Green
$BackendProc = Start-Process -FilePath $BackendVenvPython `
    -ArgumentList "-m uvicorn app.main:app --host 127.0.0.1 --port 8000" `
    -WorkingDirectory (Join-Path $RootDir "backend") `
    -PassThru

Write-Host "Launching Vite frontend on http://127.0.0.1:5173 ..." -ForegroundColor Green
$FrontendProc = Start-Process -FilePath "npm.cmd" `
    -ArgumentList "run dev -- --host 127.0.0.1 --port 5173" `
    -WorkingDirectory (Join-Path $RootDir "frontend") `
    -PassThru

Write-Host ""
Write-Host "EngageAble AI is running!" -ForegroundColor Cyan
Write-Host "  Frontend: http://127.0.0.1:5173"
Write-Host "  Backend API Docs: http://127.0.0.1:8000/docs"
Write-Host "Press Ctrl+C or close the spawned windows to stop."
