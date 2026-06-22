# Data Migration Guide - Dev to Production

## Step 1: Deploy Schema (Already Done ✅)
You've already deployed the code to production.

## Step 2: Export Data from Development

Run this in PowerShell:

```powershell
# Export all data from dev deployment
npx convex export --path data-export
```

This creates a `data-export` folder with all your development data.

## Step 3: Import Data to Production

```powershell
# Set production deployment
$env:CONVEX_DEPLOYMENT = "prod:confident-porcupine-704"

# Import data to production
npx convex import --path data-export

# Reset to dev
$env:CONVEX_DEPLOYMENT = "dev:adjoining-echidna-336"
```

## Alternative: Manual Data Copy via Dashboard

1. Go to Dev Dashboard: https://dashboard.convex.dev/t/barihuje/streaming/adjoining-echidna-336
2. Export each table (movies, interpreters, etc.)
3. Go to Prod Dashboard: https://dashboard.convex.dev/t/barihuje/streaming/confident-porcupine-704
4. Import the exported files

## Step 4: Redeploy Schema (Run This Now)

In PowerShell, run:

```bash
npx convex deploy
```

Type `yes` when prompted.

## Step 5: Verify

Visit: https://movies-platform-main-main.vercel.app

You should see:
- ✅ No errors
- ✅ Movies displayed
- ✅ All features working

---

**Run these commands now to complete the migration!**
