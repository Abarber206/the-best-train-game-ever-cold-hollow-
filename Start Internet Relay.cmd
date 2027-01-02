@echo off
setlocal
cd /d "%~dp0"
where cloudflared >nul 2>nul
if errorlevel 1 (
  echo Install Cloudflare Tunnel from https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/
  echo Then reopen this launcher.
  pause
  exit /b 1
)
echo This shares only the Cold Hollow game server using a temporary Cloudflare URL.
echo Close the window when finished. Only share the full invite with trusted friends.
call "Start Cold Hollow.cmd" --internet
