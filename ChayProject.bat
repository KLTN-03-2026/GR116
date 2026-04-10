@echo off
setlocal

echo Starting Freelancer Matching Project...

:: Start Backend
echo Starting Backend on port 5000...
start "Backend Server" cmd /k "cd /d backend && npm run dev"

:: Start Frontend
echo Starting Frontend on port 5173...
start "Frontend Client" cmd /k "cd /d frontend && npm run dev"

:: Start AI Service
echo Starting AI Microservice on port 8001...
start "AI Service" cmd /k "cd /d ai-service && venv\Scripts\activate && python main.py"

echo.
echo All services have been launched in separate terminal windows.
echo Please check each window for status and errors.
echo.
pause
