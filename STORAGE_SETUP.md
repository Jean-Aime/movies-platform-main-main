# Storage & Streaming Deployment Checklist

## CRITICAL: You Cannot Deploy Without This

### 1. Bunny.net Video Streaming Setup (REQUIRED)
- [ ] Create account at https://bunny.net
- [ ] Create **Stream Library**:
  - Go to Stream → Libraries → Create Library
  - Choose region closest to users
  - Enable "Allow Direct Play"
- [ ] Get credentials:
  - Library ID (6-digit number)
  - API Key (in library settings)
  - CDN Hostname (format: vz-xxxxx-xxx.b-cdn.net)
- [ ] Add to `.env.production`:
  ```
  VITE_BUNNY_LIBRARY_ID=123456
  VITE_BUNNY_API_KEY=xxxxx-xxxx-xxxx
  VITE_BUNNY_CDN_HOSTNAME=vz-xxxxx-xxx.b-cdn.net
  ```

**Cost:** ~$0.01/GB streaming + $0.005/GB storage

---

## 2. Image Storage (Choose ONE Option)

### Option A: Bunny.net Storage (Same Provider)
- [ ] Create **Storage Zone**:
  - Go to Storage → Add Storage Zone
  - Choose region
  - Get Storage Zone name
- [ ] Get credentials:
  - Storage API Key (FTP & API Password)
  - Storage hostname (your-zone.b-cdn.net)
- [ ] Add to `.env.production`:
  ```
  VITE_BUNNY_STORAGE_API_KEY=xxxxx
  VITE_BUNNY_STORAGE_ZONE=my-movies-images
  VITE_BUNNY_STORAGE_HOSTNAME=my-movies-images.b-cdn.net
  ```
- [ ] Update MediaInput component to use `bunnyStorage.ts`

**Cost:** $0.01/GB storage + $0.01/GB bandwidth

### Option B: Cloudinary (Easier, Has Free Tier)
- [ ] Sign up at https://cloudinary.com
- [ ] Get credentials from Dashboard:
  - Cloud Name
  - Create Upload Preset (unsigned)
- [ ] Add to `.env.production`:
  ```
  VITE_CLOUDINARY_CLOUD_NAME=your-cloud-name
  VITE_CLOUDINARY_UPLOAD_PRESET=your-preset
  ```
- [ ] Update MediaInput component to use `cloudinary.ts`

**Cost:** FREE for 25GB/month

### Option C: Keep Manual URLs (NOT RECOMMENDED)
- Admins upload to any service manually
- Paste URLs into admin panel
- No automated workflow

---

## 3. Remove Convex Video Storage
Current setup stores videos in Convex (1GB limit). Must migrate to Bunny.net:

- [ ] Set environment variables above
- [ ] Test video upload in admin panel
- [ ] Verify playback on /watch page
- [ ] Delete old convex-stored videos

---

## 4. Verify Streaming Works

### Test Checklist:
- [ ] Upload test video via admin panel
- [ ] Video appears with valid bunny_library_id and bunny_video_id
- [ ] Video plays on /watch page
- [ ] HLS streaming works (check Network tab for .m3u8 files)
- [ ] Video player controls work
- [ ] Mobile playback works

### If video doesn't play:
- Check browser console for CORS errors
- Verify Bunny library has "Allow Direct Play" enabled
- Confirm CDN hostname matches your library
- Test iframe fallback works

---

## 5. Production Deployment
Only deploy AFTER completing storage setup:

```bash
# Update .env.production with real keys
npm run build
npx convex deploy --prod
vercel --prod
```

---

## Current Status:
❌ No Bunny.net configured
❌ No image storage configured  
❌ Videos stored in Convex (not production-ready)
⚠️  Platform will NOT work for video streaming without Bunny.net setup

## Minimum to Deploy:
1. Bunny.net Stream Library (for videos) - MANDATORY
2. Any image solution (Cloudinary free tier recommended)
