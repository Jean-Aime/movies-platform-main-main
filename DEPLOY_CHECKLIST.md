# Pre-Deployment Checklist

## ✅ Backend (Convex) Status
- [x] Convex production deployment exists
- [x] Production URL: `https://confident-porcupine-704.eu-west-1.convex.cloud`
- [ ] Latest code deployed to Convex
- [ ] Database has content (movies/series)
- [ ] Authentication configured

## 📋 Before You Deploy

### 1. Test Locally
```bash
npm run build
npm run preview
```
- [ ] Build completes without errors
- [ ] Preview works correctly
- [ ] All pages load
- [ ] Search works
- [ ] Admin panel accessible

### 2. Environment Configuration
- [x] `vercel.json` configured
- [x] `VITE_CONVEX_URL` set to production URL
- [ ] No `.env.local` secrets exposed

### 3. Code Quality
- [ ] No console errors
- [ ] No TypeScript errors
- [ ] All imports resolved
- [ ] Images load correctly

## 🚀 Deployment Options

### Option A: One-Click Deploy with Script
```bash
deploy.bat
```

### Option B: Manual Vercel CLI
```bash
vercel login
vercel --prod
```

### Option C: GitHub + Vercel Dashboard
1. Push to GitHub
2. Import to Vercel
3. Add environment variable
4. Deploy

## 🔄 Update Convex Backend (if needed)

If you made changes to `convex/` folder:

```bash
npx convex deploy
```

## ✅ Post-Deployment Verification

### Test These Features:
- [ ] Home page loads
- [ ] Movies display
- [ ] Series display
- [ ] Search functionality
- [ ] Movie detail page
- [ ] Video playback
- [ ] Admin login
- [ ] Admin upload
- [ ] Mobile responsive
- [ ] Performance acceptable

### Check Analytics:
- [ ] Vercel deployment successful
- [ ] No build warnings
- [ ] Bundle size reasonable
- [ ] Lighthouse score good

## 🔧 Quick Fixes

### If build fails:
```bash
# Clean and rebuild
npm clean-install
npm run build
```

### If Convex not connecting:
- Verify URL in Vercel environment variables
- Check Convex dashboard for deployment status

### If no data showing:
- Check Convex production database
- Run seed if needed: `npx convex run seed:seedInitialData`

## 📝 Important Notes

1. **Environment Variables**: Vercel automatically uses `vercel.json` env vars
2. **Continuous Deployment**: Push to GitHub = Auto deploy
3. **Convex Updates**: Deploy Convex separately with `npx convex deploy`
4. **Custom Domain**: Configure in Vercel dashboard after first deploy

## 🎯 Expected Results

After successful deployment:
- ✅ Live URL from Vercel (e.g., `https://movies-platform.vercel.app`)
- ✅ Convex backend online and responding
- ✅ Movies/series visible on site
- ✅ All features working
- ✅ SSL certificate active (HTTPS)

## 📞 Support Resources

- Vercel Docs: https://vercel.com/docs
- Convex Docs: https://docs.convex.dev
- Vite Docs: https://vitejs.dev/guide/

---

**Ready to deploy?** Run `deploy.bat` or follow the manual steps above!
