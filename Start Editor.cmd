@echo off
setlocal
cd /d "%~dp0"
where.exe node.exe >nul 2>&1
if errorlevel 1 (
  echo Install Node.js LTS from https://nodejs.org and reopen this launcher.
  pause
  exit /b 1
)
node.exe server.cjs --open
if errorlevel 1 pause
