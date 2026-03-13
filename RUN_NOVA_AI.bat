@echo off
TITLE NOVA AI Desktop Runner
echo 🌌 Starting NOVA AI...
cd /d "%~dp0"

IF NOT EXIST node_modules (
    echo 📦 Installing dependencies... This may take a minute first time.
    call npm install
)

echo 🚀 Launching Development Server...
start "" /B npm run dev

echo 🌐 Waiting for server to start...
timeout /t 5 /nobreak > NUL

echo 🖥️ Opening NOVA AI in your browser...
start http://localhost:5173

echo.
echo ✅ NOVA AI is now running at http://localhost:5173
echo 💡 Tip: In Edge/Chrome, click the "App Available" icon in the address bar to install as a Desktop App!
echo.
echo Press any key to stop the server and exit...
pause > NUL

echo 🛑 Stopping NOVA AI...
taskkill /F /IM node.exe /T > NUL 2>&1
echo Done!
