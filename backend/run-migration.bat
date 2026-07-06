@echo off
echo ========================================
echo Migration: Supprimer contrainte unique sur les avis
echo ========================================
echo.
echo Cette migration va permettre aux utilisateurs
echo de laisser plusieurs avis sur un meme produit.
echo.
pause
echo.
echo Execution de la migration...
npm run migrate
echo.
echo ========================================
echo Migration terminee !
echo ========================================
pause
