@echo off
echo ========================================
echo   AI Calling System - Startup Script
echo ========================================
echo.

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python is not installed or not in PATH
    echo Please install Python 3.9+ from https://www.python.org/
    pause
    exit /b 1
)

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo [1/6] Checking environment files...
if not exist ".env" (
    echo Creating .env file from .env.example...
    copy .env.example .env
)

if not exist "frontend\.env" (
    echo Creating frontend\.env file...
    echo VITE_API_URL=http://localhost:8000 > frontend\.env
    echo VITE_WS_URL=ws://localhost:8000 >> frontend\.env
)
echo Done.
echo.

echo [2/6] Installing backend dependencies...
cd backend
if not exist "venv" (
    echo Creating virtual environment...
    python -m venv venv
)
call venv\Scripts\activate.bat
echo Installing Python packages (this may take a few minutes)...
pip install -r requirements-minimal.txt
echo Done.
echo.

echo [3/6] Installing frontend dependencies...
cd ..\frontend
if not exist "node_modules" (
    echo Installing npm packages (this may take a few minutes)...
    call npm install
) else (
    echo Frontend dependencies already installed.
)
echo Done.
echo.

echo [4/6] Initializing database...
cd ..\backend
call venv\Scripts\activate.bat
python -m app.scripts.init_db
echo Done.
echo.

echo [5/6] Starting backend server...
start "Backend Server" cmd /k "cd /d %CD% && call venv\Scripts\activate.bat && python -m app.main"
timeout /t 3 /nobreak >nul
echo Backend started on http://localhost:8000
echo.

echo [6/6] Starting frontend server...
cd ..\frontend
start "Frontend Server" cmd /k "cd /d %CD% && npm run dev"
timeout /t 3 /nobreak >nul
echo Frontend will be available on http://localhost:5173
echo.

echo ========================================
echo   Setup Complete!
echo ========================================
echo.
echo Backend API: http://localhost:8000
echo Frontend App: http://localhost:5173
echo API Docs: http://localhost:8000/api/v1/docs
echo.
echo Default Login Credentials:
echo   Admin    - username: admin    password: admin123
echo   Caller   - username: caller1  password: caller123
echo.
echo Press any key to open the application in your browser...
pause >nul

start http://localhost:5173

echo.
echo To stop the servers, close the Backend and Frontend terminal windows.
echo.
pause
