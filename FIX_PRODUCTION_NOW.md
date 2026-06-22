# URGENT: Deploy Convex Backend to Production

## The Problem
Your Vercel site is deployed but the Convex backend functions are NOT deployed to production yet.
That's why you're seeing the "Server Error" for movies:getByGenre.

## Solution: Deploy Convex Functions Now

### Run this command in PowerShell or CMD:

```bash
npx convex deploy
```

When prompted:
```
Do you want to push your code to your prod deployment confident-porcupine-704 now?
```

**Type: `yes` and press Enter**

This will:
1. Deploy all your Convex functions to production
2. Upload your schema
3. Make your backend fully functional

### Alternative: Deploy via Convex Dashboard

1. Visit: https://dashboard.convex.dev/t/barihuje/streaming/confident-porcupine-704
2. Click "Deploy" or "Push Code" button
3. Select your local code to push

## After Deployment

1. Wait 30 seconds for deployment to complete
2. Visit your site: https://movies-platform-main-main.vercel.app
3. The errors should be gone!

## Verify Deployment

Check the Convex dashboard shows these functions deployed:
- ✅ movies:getByGenre
- ✅ movies:getAllMovies
- ✅ movies:getMovieById
- ✅ movies:getTrending
- ✅ movies:getFeatured
- ✅ And all other functions

---

**DO THIS NOW** to fix your live site! 🚀
