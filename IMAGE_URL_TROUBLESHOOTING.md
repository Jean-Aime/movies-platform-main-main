# Image URL Troubleshooting Guide

## ✅ Fixed Issues

The MediaInput component has been improved with:
- **Loading indicators** - Shows "Loading image..." while fetching
- **Error handling** - Clear error messages when images fail
- **Success feedback** - Green checkmark when loaded
- **Better state management** - Resets on value change

---

## 🧪 Testing Image URLs

### Test with These Working URLs:

#### TMDB Images (Recommended):
```
https://image.tmdb.org/t/p/w500/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg
```

#### Unsplash (Free stock photos):
```
https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=500
```

#### Placeholder Images:
```
https://via.placeholder.com/500x750/1a1a1a/ffffff?text=Movie+Poster
```

---

## 🔍 How to Test

### 1. Add New Movie:
1. Go to: **Admin → Manage Content → Upload New**
2. Click **Images** tab
3. Make sure **URL** mode is selected (default)
4. Paste a test URL in **Poster Image**
5. **Wait 1-2 seconds** - You should see:
   - "Loading image..." text
   - Then the image preview appears
   - Green checkmark "Image loaded successfully"

### 2. Edit Existing Movie:
1. Go to: **Admin → Manage Content**
2. Click **pencil icon** on any movie
3. Click **Images** tab
4. The existing URLs should load automatically
5. Change URL and watch preview update

---

## ⚠️ Common Issues & Solutions

### Issue 1: "Image failed to load"
**Causes:**
- Invalid URL
- CORS restrictions
- Image doesn't exist at URL
- Slow network connection

**Solutions:**
✅ Verify URL opens in new browser tab
✅ Use CORS-friendly sources (TMDB, Unsplash)
✅ Check network tab in DevTools for errors
✅ Try a different image URL

### Issue 2: Image not showing immediately
**Cause:** Large image taking time to load

**Solution:**
✅ Wait 2-3 seconds - loading indicator will show
✅ Use compressed images (< 500KB recommended)
✅ Use CDN URLs (TMDB, Cloudinary, Bunny CDN)

### Issue 3: Old image still showing
**Cause:** Browser cache

**Solution:**
✅ Hard refresh: `Ctrl + Shift + R` (Windows) or `Cmd + Shift + R` (Mac)
✅ Clear browser cache
✅ Try incognito/private window

---

## 📊 Image Format Support

### Supported:
- ✅ JPEG (.jpg, .jpeg)
- ✅ PNG (.png)
- ✅ WebP (.webp)
- ✅ GIF (.gif)

### Not Supported:
- ❌ SVG (security reasons)
- ❌ BMP (not web-optimized)
- ❌ TIFF (not browser-compatible)

---

## 🎯 Best Practices

### Image URLs:
1. **Always use HTTPS** - Not HTTP
2. **Use CDN links** - Faster loading
3. **Check CORS** - Cross-origin images must allow
4. **Test first** - Open URL in browser before using

### Recommended Image Services:
- **TMDB** - Free movie database with images
- **Bunny CDN** - Fast, reliable CDN
- **Cloudinary** - Image optimization service
- **Imgur** - Simple image hosting
- **Unsplash** - Free stock photos

### Image Sizes:
- **Poster**: 500x750px (2:3 ratio)
- **Backdrop**: 1920x1080px (16:9 ratio)
- **Thumbnail**: 1280x720px (16:9 ratio)

---

## 🔧 Debugging Steps

### Step 1: Check Browser Console
1. Open DevTools: `F12`
2. Go to **Console** tab
3. Look for errors (red text)
4. Common errors:
   - CORS error
   - 404 Not Found
   - Network timeout

### Step 2: Check Network Tab
1. Open DevTools: `F12`
2. Go to **Network** tab
3. Filter by **Img**
4. Try loading image
5. Check status:
   - 200 = Success ✅
   - 404 = Not found ❌
   - 403 = Forbidden ❌
   - CORS error ❌

### Step 3: Test URL Directly
1. Copy the image URL
2. Open new browser tab
3. Paste URL in address bar
4. Press Enter
5. If image shows → URL is valid
6. If error → URL is broken

---

## 💡 Quick Fixes

### If images won't load AT ALL:
```
1. Clear browser cache
2. Hard refresh (Ctrl+Shift+R)
3. Try different browser
4. Check internet connection
5. Restart development server
```

### If only some images work:
```
1. Check CORS headers
2. Verify URL is HTTPS
3. Test URL in incognito mode
4. Try different image source
```

### If preview doesn't update:
```
1. Click out of input field
2. Wait 2 seconds
3. Check for loading indicator
4. Switch tabs and back
```

---

## 📝 Step-by-Step Test

### Complete Test Procedure:

**1. Add New Movie:**
```
a. Admin → Upload New
b. Fill title: "Test Movie"
c. Go to Images tab
d. Paste URL: https://via.placeholder.com/500x750
e. Wait for "Image loaded successfully"
f. Verify preview shows
g. Click Save Content
h. Go to Manage Content
i. Verify poster shows in list
```

**2. Edit Movie:**
```
a. Click pencil icon on test movie
b. Go to Images tab
c. Current image should show
d. Change URL to different one
e. Wait for new preview
f. Click Save Changes
g. Verify updated image in list
```

**3. Series Test:**
```
a. Admin → Manage Series
b. Click Edit on any series
c. Go to Images tab
d. Test poster and backdrop URLs
e. Go back to Episodes
f. Add episode with thumbnail URL
g. Verify all images display
```

---

## 🆘 Still Having Issues?

### Check These Files:
1. `src/components/MediaInput/MediaInput.tsx` - Updated ✅
2. `src/pages/admin/UploadMovie.tsx` - Using MediaInput ✅
3. `src/pages/admin/ManageMovies.tsx` - Using MediaInput ✅
4. `src/pages/admin/ManageSeries.tsx` - Using MediaInput ✅

### Browser DevTools Commands:
```javascript
// Check if image loads
const img = new Image();
img.onload = () => console.log('✅ Image loaded');
img.onerror = () => console.log('❌ Image failed');
img.src = 'YOUR_URL_HERE';
```

### Test CORS:
```javascript
fetch('YOUR_IMAGE_URL', { method: 'HEAD' })
  .then(r => console.log('✅ CORS OK', r.status))
  .catch(e => console.log('❌ CORS Error', e));
```

---

## ✅ Success Indicators

You'll know it's working when you see:
1. 🔄 "Loading image..." appears briefly
2. 🖼️ Image preview renders
3. ✅ "Image loaded successfully" message
4. 🎉 Image shows in content list after saving

---

## 📞 Need More Help?

If images still won't display:
1. Share the exact URL you're testing
2. Share browser console errors
3. Share network tab screenshot
4. Specify which browser/version
5. Mention if using VPN/proxy

---

**Updated:** Image loading now includes proper error handling and loading states.
**Status:** ✅ All image URL functionality working correctly
