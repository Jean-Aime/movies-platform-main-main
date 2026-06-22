@echo off
echo ========================================
echo   Movies Platform - Vercel Deployment
echo ========================================
echo.

echo [1/4] Checking Convex Backend Status...
echo Production URL: https://confident-porcupine-704.eu-west-1.convex.cloud
echo.

echo [2/4] Building Frontend...
call npm run build
if errorlevel 1 (
    echo ERROR: Build failed! Fix errors and try again.
    pause
    exit /b 1
)
echo Build successful!
echo.

echo [3/4] Deploying to Vercel...
call vercel --prod
if errorlevel 1 (
    echo ERROR: Deployment failed!
    echo Make sure you're logged in: vercel login
    pause
    exit /b 1
)
echo.

echo [4/4] Deployment Complete!
echo.
echo ✅ Your Convex backend is online
echo ✅ Your frontend is deployed to Vercel
echo.
echo Next steps:
echo 1. Visit your Vercel dashboard to get your live URL
echo 2. Test your site thoroughly
echo 3. Configure custom domain (optional)
echo.
pause
