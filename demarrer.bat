@echo off
cd /d "%~dp0"
title Carte de Noel

where php >nul 2>nul
if errorlevel 1 (
  echo.
  echo PHP est introuvable : ajoute php au PATH ou installe PHP.
  echo.
  pause
  exit /b 1
)

rem Demarre le serveur d'envoi (port 8081) seulement s'il ne tourne pas deja,
rem puis ouvre la carte dans le navigateur.
powershell -NoProfile -ExecutionPolicy Bypass -Command "$c = Get-NetTCPConnection -LocalPort 8081 -State Listen -ErrorAction SilentlyContinue; if (-not $c) { Start-Process -FilePath 'php' -ArgumentList '-S','127.0.0.1:8081','-t','%~dp0.' -WindowStyle Hidden }; Start-Sleep -Seconds 1; Start-Process 'http://127.0.0.1:8081/'"

exit /b 0
