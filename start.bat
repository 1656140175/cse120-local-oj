@echo off
cd /d "%~dp0"

where node >nul 2>&1
if errorlevel 1 (
    echo Node.js was not found. Please install Node.js first.
    pause
    exit /b 1
)

powershell -NoProfile -Command "try { $r = Invoke-WebRequest -UseBasicParsing http://127.0.0.1:8123/api/health -TimeoutSec 2; if ($r.StatusCode -eq 200) { exit 0 } } catch {}; exit 1"
if not errorlevel 1 (
    echo The local OJ is already running at http://127.0.0.1:8123/
    start "" http://127.0.0.1:8123/
    timeout /t 2 >nul
    exit /b 0
)

start "" http://127.0.0.1:8123/
node server.js
pause
