# Script pour démarrer le serveur et tester
Write-Host "Arret de tous les processus Node..." -ForegroundColor Yellow
Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force
Start-Sleep -Seconds 2

Write-Host "Demarrage du serveur..." -ForegroundColor Cyan
$job = Start-Job -ScriptBlock {
    Set-Location "a:\porjets\porjet-thesymo\backend"
    npm start 2>&1
}

Write-Host "Attente du demarrage (25 secondes)..." -ForegroundColor Yellow
Start-Sleep -Seconds 25

Write-Host "Verification du serveur..." -ForegroundColor Cyan
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3001/health" -UseBasicParsing
    $status = $response.StatusCode
    Write-Host "Serveur pret! Status: $status" -ForegroundColor Green
}
catch {
    Write-Host "Serveur non accessible" -ForegroundColor Red
    Receive-Job $job
    exit 1
}

Write-Host "Lancement des tests..." -ForegroundColor Cyan
Set-Location "a:\porjets\porjet-thesymo\backend"
node test-corrections.js

Write-Host "Tests termines!" -ForegroundColor Green

