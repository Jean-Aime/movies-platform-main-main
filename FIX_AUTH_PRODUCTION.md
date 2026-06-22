# Fix Production Authentication

## The Issue
Authentication is not configured for your production deployment.

## Solution: Deploy Auth Config

**Run these commands:**

```bash
# 1. Deploy the updated auth config
npx convex deploy
```

Type `yes` when prompted.

```bash
# 2. Set up auth environment variables (if using JWT)
# This is only needed if you have custom JWT setup
# Otherwise, Convex Auth handles everything automatically
```

## Alternative: Use Convex Dev Auth Setup

The auth should work automatically with Convex Auth. The error suggests the auth provider isn't properly initialized in production.

**Quick Fix:**

1. Go to Production Dashboard: https://dashboard.convex.dev/t/barihuje/streaming/confident-porcupine-704/settings

2. Check "Environment Variables" section

3. Ensure no conflicting auth variables

4. Redeploy:
```bash
npx convex deploy
```

## Test After Deploy

1. Clear browser cache and cookies
2. Visit: https://movies-platform-main-main.vercel.app
3. Try to login/signup
4. Check console for auth errors

---

**Run `npx convex deploy` now to fix the auth issue!**
