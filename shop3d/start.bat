@echo off
cd /d "%~dp0"
start "" http://localhost:8200
node server.js
pause
