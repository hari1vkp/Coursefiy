@echo off
echo Starting Backend Server...
cd backend
start "Backend" cmd /k "npm install && npm start"

echo Starting Frontend Development Server...
cd ../frontend
start "Frontend" cmd /k "npm install && npm run dev"
