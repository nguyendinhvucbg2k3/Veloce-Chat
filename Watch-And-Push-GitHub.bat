@echo off
title Veloce Chat - Auto Watch & Push To GitHub (Moi 2 phut)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\auto-push-github.ps1" -Watch -IntervalSeconds 120
echo.
pause
