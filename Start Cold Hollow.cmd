@echo off
setlocal
set "relayOptions="
if /i "%~1"=="--internet" set "relayOptions=--internet"
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
 echo Please install Node.js LTS from https://nodejs.org and reopen this launcher.
 pause
 exit /b 1
)
if not exist node_modules\ws\package.json (
 echo Installing the multiplayer dependency for the first run...
 call npm install --omit=dev --no-audit --no-fund
 if errorlevel 1 (
  echo Installation failed. Check your internet connection and try again.
  pause
  exit /b 1
 )
)
set PORT=8080
node server.mjs --open %relayOptions%
pause
