@echo off
cls
echo ========================================
echo  Hospital Crowd Monitoring System
echo  Tamil Nadu - Complete Setup
echo ========================================
echo.

REM Check if MongoDB is running
echo [1/4] Checking MongoDB...
sc query MongoDB | find "RUNNING" >nul
if %errorlevel% equ 0 (
    echo     ✓ MongoDB is running
) else (
    echo     ✗ MongoDB is not running
    echo     Starting MongoDB...
    net start MongoDB >nul 2>&1
    if %errorlevel% equ 0 (
        echo     ✓ MongoDB started successfully
    ) else (
        echo     ⚠ Could not start MongoDB automatically
        echo     Please start it manually: net start MongoDB
    )
)

echo.
echo [2/4] Starting Node.js Server (port 3000)...
start "Node.js Server" cmd /k "echo Node.js Server && node server.js"
timeout /t 3 /nobreak >nul
echo     ✓ Node.js server started

echo.
echo [3/4] Starting Flask ML Server (port 5000)...
start "Flask ML Server" cmd /k "echo Flask ML Server && python app_model.py"
timeout /t 5 /nobreak >nul
echo     ✓ Flask server started

echo.
echo [4/4] Testing services...
timeout /t 2 /nobreak >nul
python test_flask.py

echo.
echo ========================================
echo  All Services Started!
echo ========================================
echo.
echo  Web Dashboard: http://localhost:3000/crowd
echo  Admin Panel:   http://localhost:3000/
echo.
echo  Features Available:
echo  ✓ Real-time crowd monitoring
echo  ✓ Color-coded safety markers
echo  ✓ Crowd predictions
echo  ✓ Hospital comparison charts
echo.
echo Press any key to open dashboard in browser...
pause >nul

start http://localhost:3000/crowd

echo.
echo Dashboard opened in browser!
echo.
echo To start webcam detection, run: python detection.py
echo To generate test data, run: python generate_realistic_data.py
echo.
echo Press any key to exit...
pause >nul
