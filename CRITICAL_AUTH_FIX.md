# CRITICAL AUTH FIX - Step by Step

## Root Cause
The production deployment has old auth sessions/tokens from previous imports that don't match the current auth configuration.

## Solution: Clear Auth Data and Rebuild

### Step 1: Clear Old Auth Data from Production

Run this in PowerShell:

```bash
# This will clear all auth-related tables
npx convex run --prod auth:store
```

### Step 2: Go to Production Dashboard

Visit: https://dashboard.convex.dev/t/barihuje/streaming/confident-porcupine-704/data

**Manually delete all documents from these tables:**
- authSessions
- authRefreshTokens
- authAccounts (optional, but will require users to re-register)

### Step 3: Clear Browser Storage

In your browser:
1. Open DevTools (F12)
2. Go to Application tab
3. Under Storage:
   - Clear Local Storage
   - Clear Session Storage
   - Clear Cookies for vercel.app
4. Close all browser tabs with your site
5. Hard refresh (Ctrl+Shift+R)

### Step 4: Test Fresh Registration

1. Visit: https://movies-platform-main-main.vercel.app
2. Try to register a NEW account (not login with old credentials)
3. Check console for errors

## Alternative Quick Fix: Import Clean Auth Data

If users exist in production, we need to clear ONLY the session data:

```bash
# Create a script to clear sessions
npx convex run --prod --help
```

Then manually in dashboard:
1. Go to authSessions table - DELETE ALL
2. Go to authRefreshTokens table - DELETE ALL
3. Keep users, profiles, and authAccounts

## Expected Result

After clearing:
- ✅ No "No auth provider found" errors
- ✅ Login/signup works
- ✅ WebSocket stays connected
- ✅ User sessions persist correctly

---

**DO THIS NOW:** Go to dashboard and clear authSessions + authRefreshTokens tables!
