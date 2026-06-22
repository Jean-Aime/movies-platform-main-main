@echo off
echo ========================================
echo   Convex Production Deployment
echo ========================================
echo.

set /p DEPLOY_KEY="Paste your deploy key here: "
echo.

set CONVEX_DEPLOY_KEY=%DEPLOY_KEY%
echo Deploying to production...
echo.

npx convex deploy

echo.
echo Deployment complete!
pause
