Write-Host "🚀 DÉMARRAGE SERVEUR FRAIS AVEC NOUVELLES ROUTES`n" -ForegroundColor Green

# Nettoyer le cache npm si nécessaire
$cacheDir = "node_modules\.cache"
if (Test-Path $cacheDir) {
    Write-Host "🧹 Nettoyage cache npm..." -ForegroundColor Yellow
    Remove-Item -Path $cacheDir -Recurse -Force -ErrorAction SilentlyContinue
}

# Définir les variables d'environnement
$env:NODE_ENV = "development"
$env:NODE_OPTIONS = "--max-old-space-size=4096"

Write-Host "📂 Répertoire: $(Get-Location)" -ForegroundColor Cyan
Write-Host "🔧 Variables d'environnement configurées" -ForegroundColor Green
Write-Host ""

# Lancer le serveur
Write-Host "⚡ Démarrage du serveur..." -ForegroundColor Green
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`n" -ForegroundColor Gray

node --max-old-space-size=4096 --max-http-header-size=32768 src/server.js

# Capturer le code de sortie
$exitCode = $LASTEXITCODE
if ($exitCode -ne 0) {
    Write-Host "`n❌ Serveur terminé avec le code: $exitCode" -ForegroundColor Red
} else {
    Write-Host "`n✅ Serveur arrêté proprement" -ForegroundColor Green
}
