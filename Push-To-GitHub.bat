@echo off
title Veloce Chat - Push To GitHub
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\auto-push-github.ps1"
echo.
pause
