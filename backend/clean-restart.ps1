# Script de nettoyage et redémarrage complet
Write-Host "`n==================================================" -ForegroundColor Cyan
Write-Host "  NETTOYAGE ET REDEMARRAGE COMPLET DU SERVEUR" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan

# 1. Arrêter tous les processus Node
Write-Host "`n[1/5] Arret de tous les processus Node.js..." -ForegroundColor Yellow
Get-Process node -ErrorAction SilentlyContinue | ForEach-Object {
    Write-Host "  - Arret du processus $($_.Id)" -ForegroundColor Gray
    Stop-Process -Id $_.Id -Force -ErrorAction SilentlyContinue
}
Get-Job | Remove-Job -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2
Write-Host "  OK" -ForegroundColor Green

# 2. Nettoyer le cache Node
Write-Host "`n[2/5] Nettoyage du cache Node.js..." -ForegroundColor Yellow
$cachePath = "node_modules\.cache"
if (Test-Path $cachePath) {
    Remove-Item -Path $cachePath -Recurse -Force -ErrorAction SilentlyContinue
    Write-Host "  Cache supprime: $cachePath" -ForegroundColor Gray
}
Write-Host "  OK" -ForegroundColor Green

# 3. Vérifier la configuration
Write-Host "`n[3/5] Verification rapide..." -ForegroundColor Yellow
node verify-setup.js 2>&1 | Select-String -Pattern "fichiers presents|Routes importantes" | ForEach-Object {
    Write-Host "  $_" -ForegroundColor Gray
}

# 4. Démarrer le serveur avec nodemon (rechargement auto)
Write-Host "`n[4/5] Demarrage du serveur..." -ForegroundColor Yellow
Write-Host "  Utilisation de 'npm run dev' pour le rechargement automatique" -ForegroundColor Gray

$job = Start-Job -ScriptBlock {
    Set-Location "a:\porjets\porjet-thesymo\backend"
    npm run dev 2>&1
}

Write-Host "  Serveur lance en arriere-plan (Job ID: $($job.Id))" -ForegroundColor Gray
Write-Host "  Attente de 20 secondes pour le demarrage..." -ForegroundColor Gray
Start-Sleep -Seconds 20

# 5. Tester le serveur
Write-Host "`n[5/5] Test du serveur..." -ForegroundColor Yellow

try {
    $health = Invoke-RestMethod -Uri "http://localhost:3001/health" -UseBasicParsing
    Write-Host "  Status: $($health.status)" -ForegroundColor Green
    
    # Test avec un token admin
    Write-Host "`n  Test des nouveaux endpoints..." -ForegroundColor Gray
    $loginResponse = Invoke-RestMethod -Uri "http://localhost:3001/api/auth/login" -Method Post -Body (@{email="admin@afrikmode.com";password="AfrikMode2024!"} | ConvertTo-Json) -ContentType "application/json"
    $token = $loginResponse.data.token
    
    $endpoints = @(
        "/api/admin/stats",
        "/api/admin/coupons",
        "/api/admin/tickets",
        "/api/admin/vendor-applications"
    )
    
    $success = 0
    $failed = 0
    
    foreach ($endpoint in $endpoints) {
        try {
            $response = Invoke-WebRequest -Uri "http://localhost:3001$endpoint" -Headers @{Authorization="Bearer $token"} -UseBasicParsing
            if ($response.StatusCode -eq 200) {
                Write-Host "    OK  $endpoint" -ForegroundColor Green
                $success++
            } else {
                Write-Host "    ???  $endpoint (Status: $($response.StatusCode))" -ForegroundColor Yellow
            }
        }
        catch {
            Write-Host "    ERR $endpoint (404)" -ForegroundColor Red
            $failed++
        }
    }
    
    Write-Host "`n==================================================" -ForegroundColor Cyan
    Write-Host "  RESULTAT: $success OK / $failed ERREURS" -ForegroundColor $(if ($failed -eq 0) { "Green" } else { "Yellow" })
    Write-Host "==================================================" -ForegroundColor Cyan
    
    if ($failed -gt 0) {
        Write-Host "`nLes erreurs persistent. Le serveur doit etre redemarre MANUELLEMENT:" -ForegroundColor Yellow
        Write-Host "  1. Fermer toutes les fenetres PowerShell/Node" -ForegroundColor Gray
        Write-Host "  2. Redemarrer l'ordinateur (pour vider completement le cache)" -ForegroundColor Gray
        Write-Host "  3. Relancer: cd backend && npm run dev" -ForegroundColor Gray
    } else {
        Write-Host "`nTous les endpoints fonctionnent correctement!" -ForegroundColor Green
    }
    
    Write-Host "`nLe serveur continue de tourner en arriere-plan." -ForegroundColor Gray
    Write-Host "Pour l'arreter: Get-Job $($job.Id) | Stop-Job; Get-Process node | Stop-Process" -ForegroundColor Gray
    
}
catch {
    Write-Host "  ERREUR: Serveur non accessible" -ForegroundColor Red
    Write-Host "  $_" -ForegroundColor Red
    Receive-Job $job | Select-Object -Last 20
}
