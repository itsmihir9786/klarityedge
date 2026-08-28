@echo off
echo Starting KlarityEdge Website...

:: Open the browser
start http://localhost:3000

:: Start the Next.js development server
call npm run dev
