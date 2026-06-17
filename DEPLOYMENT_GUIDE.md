# Backend Deployment Guide - Final Steps

## Issue Identified
- Local esbuild corruption preventing Convex deployment from this machine
- Production deployment already exists: `confident-porcupine-704.eu-west-1.convex.cloud`
- Frontend on Vercel missing environment variable

## Solution: Configure Vercel Only

### Step 1: Add Environment Variable to Vercel

1. Go to: https://vercel.com/dashboard
2. Select your project: **movies-platform-main**
3. Navigate to: **Settings** → **Environment Variables**
4. Click **Add New**
5. Enter:
   - **Key:** `VITE_CONVEX_URL`
   - **Value:** `https://confident-porcupine-704.eu-west-1.convex.cloud`
6. Select: ✅ Production, ✅ Preview, ✅ Development
7. Click **Save**

### Step 2: Redeploy on Vercel

1. Go to **Deployments** tab
2. Find the latest deployment
3. Click the **...** menu button
4. Click **Redeploy**
5. Wait for deployment to complete

## That's It!

Your backend will now work on Vercel. The Convex backend is already deployed at:
- **Production URL:** https://confident-porcupine-704.eu-west-1.convex.cloud
- **Dashboard:** https://dashboard.convex.dev/d/confident-porcupine-704

## Optional: Fix Local Environment

If you want to fix the local corruption issue later, restart your computer and run:

```bash
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
npx convex dev
```

## Verification

After Vercel redeploys, test your frontend by:
1. Opening your Vercel URL
2. Trying to sign in/sign up
3. Browsing movies
4. Adding items to watchlist

If issues persist, check browser console (F12) for any connection errors.
