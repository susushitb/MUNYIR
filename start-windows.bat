@echo off
echo ========================================
echo  Munyir System - Windows Setup Script
echo ========================================
echo.

echo Setting up database...
npm run db:generate
npm run db:push

if %errorlevel% neq 0 (
    echo.
    echo ERROR: Database setup failed. Please check the error messages above.
    pause
    exit /b 1
)

echo.
echo Database setup complete!
echo.
echo Starting development server...
echo The application will be available at: http://localhost:3000
echo.
echo Press Ctrl+C to stop the server when you're done testing.
echo.

npm run dev

pause