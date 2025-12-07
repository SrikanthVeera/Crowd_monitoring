@echo off
echo Stopping existing Node.js processes...
taskkill /F /IM node.exe >nul 2>&1
timeout /t 2 /nobreak >nul

echo Starting fresh server...
start "Node Server" cmd /k "node server.js"

timeout /t 3 /nobreak >nul
echo.
echo Server should be running now!
echo Open: http://localhost:3000/crowd
echo.
pause
