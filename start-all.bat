@echo off
echo ========================================
echo  Starting Ticket Auto-Responder System
echo ========================================
echo.

echo [1/3] Starting AI Service...
start "AI Service" cmd /k "cd ai-service && python main.py"
timeout /t 5 /nobreak > nul

echo [2/3] Starting Backend API...
start "Backend API" cmd /k "cd backend && npm start"
timeout /t 3 /nobreak > nul

echo [3/3] Starting Frontend...
start "Frontend" cmd /k "cd frontend && npm start"

echo.
echo ========================================
echo  All services starting...
echo ========================================
echo.
echo  AI Service:  http://localhost:8000
echo  Backend API: http://localhost:5000
echo  Frontend:    http://localhost:3000
echo.
echo  Press any key to close this window
echo ========================================
pause > nul
