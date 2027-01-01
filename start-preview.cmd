@echo off
cd /d "%~dp0"
start "" "http://127.0.0.1:4173/?demo=1&mapPreview=1"
node preview-server.cjs
pause
