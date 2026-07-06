Write-Host "🚀 Démarrage du serveur AfrikMode Backend`n"

# Tuer tout processus Node existant sur le port 3001
$existingProcess = Get-NetTCPConnection -LocalPort 3001 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique
if ($existingProcess) {
    Write-Host "🛑 Arrêt du processus existant sur le port 3001..."
    Stop-Process -Id $existingProcess -Force -ErrorAction SilentlyContinue
    Start-Sleep -Seconds 2
}

# Définir le répertoire
Set-Location "a:\porjets\porjet-thesymo\backend"

# Lancer le serveur
Write-Host "✅ Lancement du serveur...`n"
& node --max-old-space-size=4096 --max-http-header-size=32768 src/server.js

# Si le serveur se termine, afficher le code de sortie
Write-Host "`n⚠️  Serveur terminé avec le code: $LASTEXITCODE"
