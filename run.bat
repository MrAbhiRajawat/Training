@echo off
echo =========================================
echo   Starting Library Management System
echo =========================================

echo.
echo Starting Backend Server (Express + MongoDB)...
start "Library Backend" cmd /k "cd server && npm start"

echo.
echo Starting Frontend Server (React + Vite)...
start "Library Frontend" cmd /k "cd client && npm run dev"

echo.
echo Servers are launching in separate windows!
echo The frontend will be available at: http://localhost:5173
echo.
pause
