# 🚀 Quick Start Guide

Get the platform running in 3 minutes!

## Step 1: Install Dependencies (30 seconds)
```bash
npm install
```

## Step 2: Start Convex Backend (1 minute)
```bash
npx convex dev
```

This will:
- Prompt you to login to Convex (create free account if needed)
- Deploy all backend functions
- Create `.env.local` with your Convex URL
- Start watching for changes

**Keep this terminal running!**

## Step 3: Start Frontend (30 seconds)
Open a **new terminal** and run:
```bash
npm run dev
```

The app will open at `http://localhost:5173`

---

## 🎬 Test Movie Publishing (2 minutes)

### 1. Login as Admin
- Go to `http://localhost:5173/admin`
- Default credentials (if seeded):
  - Email: `admin@streamvault.com`
  - Password: Check your seed data

### 2. Upload a Test Movie
- Click "Upload Content"
- Fill in:
  - **Title**: "Test Movie 2024"
  - **Type**: Movie
  - **Description**: "A test movie to verify the system"
  - **Genre**: Action, Thriller
  - **Year**: 2024
  - **Rating**: 8.5
- Notice **"Published" is already ON** ✅
- Click "Save Content"

### 3. Verify It's Live
- Go to Home (`/`)
- Check "Recently Added" section
- Go to Movies (`/movies`)
- See it in the grid
- Click Search in header
- Type "Test" - find your movie

---

## 🔍 Test Search Features (2 minutes)

### 1. Open Search
- Click the "Search" button in the header (top-right on desktop)

### 2. Try These Searches
- Type `Action` - see all action movies/series
- Type `2024` - see content from 2024
- Type your movie title - see specific result

### 3. Test Filters
- Click "Movies" - show only movies
- Click "Series" - show only series
- Select genre chips to refine

### 4. Test History
- Your searches are automatically saved
- Click "Recent Searches" items to re-run
- Click "Clear All" to remove history

---

## 📱 Test Responsive Design (1 minute)

### Desktop
- Open DevTools (F12)
- Set to 1920x1080
- Verify full layout

### Tablet
- Set to 768x1024
- Check collapsible sidebar
- Test search modal

### Mobile
- Set to 375x667
- Check hamburger menu
- Test search button
- Verify 2-column grid

---

## ✅ Success Indicators

You should see:
- ✅ No console errors
- ✅ Movie appears on Home page immediately after creation
- ✅ Search returns results instantly
- ✅ All filters work
- ✅ Responsive design adapts smoothly
- ✅ No broken links

---

## 🐛 Troubleshooting

### "Movies not appearing"
- Ensure Convex dev server is running
- Check `is_published` is `true` (should be by default)
- Refresh the browser

### "Search not working"
- Verify Convex backend is running (`npx convex dev`)
- Check browser console for errors
- Ensure movies have `is_published: true`

### "Images not loading"
- Use valid image URLs
- Try: `https://via.placeholder.com/300x450`

### "Video not playing"
- For testing: Upload small MP4 file directly
- For production: Use Bunny Stream

---

## 📚 Next Steps

1. ✅ Read `DEPLOYMENT_GUIDE.md` for complete documentation
2. ✅ Check `IMPLEMENTATION_SUMMARY.md` for all changes
3. ✅ Use `VERIFICATION_CHECKLIST.md` for thorough testing
4. ✅ Deploy to production (see DEPLOYMENT_GUIDE.md)

---

## 🎉 That's It!

Your streaming platform is now running with:
- ✅ Auto-published movies
- ✅ Global search on every page
- ✅ Advanced search filters
- ✅ Responsive design
- ✅ Professional UI/UX

**Enjoy building your streaming empire!** 🚀
