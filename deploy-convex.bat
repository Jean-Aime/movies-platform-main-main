@echo off
echo ========================================
echo   Deploying Convex Backend
echo ========================================
echo.

echo Target: Production (confident-porcupine-704)
echo URL: https://confident-porcupine-704.eu-west-1.convex.cloud
echo.

echo Setting deployment target to production...
set CONVEX_DEPLOY_KEY=

echo.
echo Please deploy manually using Convex dashboard:
echo 1. Visit: https://dashboard.convex.dev/t/barihuje/streaming/confident-porcupine-704
echo 2. Click "Deploy" button
echo 3. Or use: npx convex deploy
echo 4. Select 'confident-porcupine-704' when prompted
echo.

echo Alternative: Use Convex Deploy Key
echo 1. Get deploy key from Convex dashboard
echo 2. Set environment variable: CONVEX_DEPLOY_KEY=your_key
echo 3. Run: npx convex deploy
echo.

pause
