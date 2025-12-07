@echo off
cls
echo ========================================
echo  Starting Webcam Detection
echo  Hospital Crowd Monitoring
echo ========================================
echo.
echo This will:
echo  1. Open your webcam
echo  2. Detect people using AI
echo  3. Send count to dashboard
echo.
echo Press 'q' in the webcam window to stop
echo.
echo Starting in 3 seconds...
timeout /t 3 /nobreak >nul

python detection.py

echo.
echo Webcam detection stopped.
pause
