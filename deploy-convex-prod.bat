@echo off
echo ========================================
echo   Deploying Convex to Production
echo ========================================
echo.

echo Setting environment for production deployment...
set CONVEX_DEPLOYMENT=prod:confident-porcupine-704

echo.
echo Deploying to: confident-porcupine-704
echo URL: https://confident-porcupine-704.eu-west-1.convex.cloud
echo.

npx convex deploy --typecheck disable

if errorlevel 1 (
    echo.
    echo ERROR: Convex deployment failed!
    echo.
    pause
    exit /b 1
)

echo.
echo ========================================
echo   Deployment Successful!
echo ========================================
echo.
echo Production backend is now online with all functions.
echo Test your site: https://movies-platform-main-main.vercel.app
echo.
pause
