# Vercel Deployment Guide

## ✅ Your Convex Backend Status
Your production Convex backend is already deployed and online at:
- **Production URL**: `https://confident-porcupine-704.eu-west-1.convex.cloud`
- **Dashboard**: https://dashboard.convex.dev/t/barihuje/streaming/confident-porcupine-704

## Deploy to Vercel - Step by Step

### Option 1: Deploy via Vercel CLI (Recommended)

1. **Install Vercel CLI** (if not installed):
```bash
npm i -g vercel
```

2. **Login to Vercel**:
```bash
vercel login
```

3. **Deploy to Production**:
```bash
vercel --prod
```

The CLI will:
- Upload your code
- Build using `npm run build`
- Automatically use the `VITE_CONVEX_URL` from `vercel.json`
- Deploy to production

### Option 2: Deploy via Vercel Dashboard

1. **Push to GitHub** (if not already):
```bash
git init
git add .
git commit -m "Ready for production"
git branch -M main
git remote add origin YOUR_GITHUB_REPO_URL
git push -u origin main
```

2. **Go to Vercel Dashboard**:
   - Visit https://vercel.com/new
   - Click "Import Project"
   - Select your GitHub repository

3. **Configure Build Settings**:
   - Framework Preset: `Vite`
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`

4. **Add Environment Variable**:
   - Click "Environment Variables"
   - Add: `VITE_CONVEX_URL` = `https://confident-porcupine-704.eu-west-1.convex.cloud`

5. **Deploy**: Click "Deploy"

## Update Convex Backend (if needed)

If you made changes to your Convex functions, deploy them:

```bash
npx convex deploy
```

When prompted, select your production deployment (`confident-porcupine-704`).

## Verify Deployment

After deployment completes:

1. **Check Convex Backend**:
   - Visit: https://dashboard.convex.dev/t/barihuje/streaming/confident-porcupine-704
   - Verify all functions are deployed
   - Check data tables exist

2. **Test Your Site**:
   - Visit your Vercel URL (e.g., `https://your-app.vercel.app`)
   - Test movie listing
   - Test search functionality
   - Test admin panel
   - Test video playback

## Troubleshooting

### Issue: Build fails on Vercel
**Solution**: Check build logs for errors. Common fixes:
```bash
# Locally test the build
npm run build

# If successful, commit and redeploy
git add .
git commit -m "Fix build issues"
git push
```

### Issue: Convex connection fails
**Solution**: Verify environment variable in Vercel:
- Go to Vercel Dashboard → Your Project → Settings → Environment Variables
- Confirm `VITE_CONVEX_URL` = `https://confident-porcupine-704.eu-west-1.convex.cloud`

### Issue: No data showing
**Solution**: Check Convex dashboard:
- Verify data exists in production deployment
- Run seed script if needed: `npx convex run seed:seedInitialData --prod`

## Post-Deployment Checklist

- [ ] Site loads without errors
- [ ] Movies display on home page
- [ ] Search works
- [ ] Admin panel accessible
- [ ] Video playback works
- [ ] Mobile responsive
- [ ] Images load correctly
- [ ] Authentication works

## Custom Domain (Optional)

To add a custom domain:

1. Go to Vercel Dashboard → Your Project → Settings → Domains
2. Click "Add Domain"
3. Enter your domain name
4. Follow DNS configuration instructions
5. Wait for DNS propagation (5-60 minutes)

## Continuous Deployment

With GitHub integration, every push to `main` branch will automatically deploy to Vercel!

```bash
git add .
git commit -m "Update feature"
git push
```

Vercel will automatically build and deploy your changes.
