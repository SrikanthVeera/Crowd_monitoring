@echo off
echo ========================================
echo  Hospital Crowd Monitoring System
echo  Tamil Nadu - Real-time Webcam Detection
echo ========================================
echo.
echo Starting services...
echo.

echo [1/3] Starting Node.js Server (port 3000)...
start "Node Server" cmd /k "node server.js"
timeout /t 3 /nobreak >nul

echo [2/3] Starting Flask ML Server (port 5000)...
start "Flask ML Server" cmd /k "python app_model.py"
timeout /t 3 /nobreak >nul

echo [3/3] Starting Webcam Detection...
echo.
echo ========================================
echo  Webcam will open and detect people
echo  Press 'q' in webcam window to stop
echo ========================================
echo.
timeout /t 2 /nobreak >nul
python detection.py

echo.
echo Detection stopped. Close other windows manually.
pause
