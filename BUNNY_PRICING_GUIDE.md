# Bunny.net Pricing Recommendation for Your Movies Platform

## **RECOMMENDED PLAN: PAY-AS-YOU-GO (No Monthly Fee)**

### **Why This Plan:**
1. **No upfront costs** - Only pay for what you use
2. **Scale naturally** - Costs grow with your user base
3. **Perfect for startups** - Start at ~$5-20/month
4. **No commitment** - Cancel anytime

---

## **What You Need to Purchase**

### **1. Bunny Stream (MANDATORY - For Videos)**
**What it does:** Stores and streams your movies/series with automatic HLS encoding

**Pricing:**
- **Storage:** $0.005/GB/month (~$5 for 1TB of videos)
- **Streaming:** $0.01/GB delivered (~$10 per 1TB watched)
- **Encoding:** FREE (automatic transcoding to 360p, 480p, 720p, 1080p)

**Example Cost:**
```
Scenario: 50 movies × 2GB each = 100GB storage
         10,000 views/month × 1.5GB average = 15TB bandwidth

Storage: 100GB × $0.005 = $0.50/month
Streaming: 15,000GB × $0.01 = $150/month
TOTAL: ~$150.50/month
```

**For small platform (getting started):**
```
10 movies × 2GB = 20GB storage = $0.10/month
500 views × 1.5GB = 750GB bandwidth = $7.50/month
TOTAL: ~$8/month to start
```

---

### **2. Bunny Storage (RECOMMENDED - For Images)**
**What it does:** Stores poster images, backdrops, thumbnails, avatars

**Pricing:**
- **Storage:** $0.01/GB/month (~$10 for 1TB of images)
- **Bandwidth:** $0.01/GB delivered
- **Free tier:** None, but extremely cheap

**Example Cost:**
```
100 movies × 3 images × 500KB = 150MB = $0.0015/month (basically free)
Image delivery: 10,000 page loads × 5MB = 50GB = $0.50/month
TOTAL: ~$0.50/month for images
```

---

### **3. CDN Delivery (INCLUDED - FREE)**
All bandwidth already included in the prices above. No extra CDN fees!

---

## **Total Estimated Costs**

### **Starting Out (Month 1-3):**
```
10 movies uploaded
500 users watching per month
1,000 page views

Videos: $8/month
Images: $1/month
TOTAL: ~$9/month
```

### **Growing Platform (Month 6-12):**
```
100 movies uploaded
5,000 users watching per month
50,000 page views

Videos: $80/month
Images: $5/month
TOTAL: ~$85/month
```

### **Established Platform (1 year+):**
```
500 movies uploaded
50,000 users watching per month
500,000 page views

Videos: $800/month
Images: $25/month
TOTAL: ~$825/month
```

---

## **How Bunny.net Works for Your Platform**

### **A. Video Upload Flow (Admin Side)**

```
Admin uploads video → 
Bunny Stream receives file → 
Automatic encoding to multiple resolutions (360p, 480p, 720p, 1080p) →
Generates unique Video ID →
Store ID in your database →
Video ready to stream
```

**In your admin panel:**
1. Admin selects video file (MP4/WebM)
2. `createBunnyVideo()` creates video entry
3. `uploadVideoToBunny()` uploads file with progress bar
4. Bunny returns `videoId` and `libraryId`
5. Save these IDs to Convex database
6. Bunny automatically encodes (takes 5-30 min)

**Your code already supports this!** (See `src/services/bunny.ts`)

---

### **B. Video Playback Flow (User Side)**

```
User clicks Play →
Your platform reads bunny_video_id + bunny_library_id from database →
Constructs HLS URL: https://vz-xxxxx.b-cdn.net/{videoId}/playlist.m3u8 →
HLS.js player loads and plays video →
User selects quality (auto/360p/480p/720p/1080p) →
Bunny CDN delivers video from nearest server
```

**Benefits:**
- Automatic adaptive bitrate (quality adjusts to user's internet speed)
- Global CDN (fast delivery worldwide)
- Resume playback (your code saves progress)
- Mobile-friendly (works on all devices)

**Your code already supports this!** (See `src/pages/Watch.tsx`)

---

### **C. Image Storage Flow**

```
Admin uploads poster/backdrop →
Upload to Bunny Storage via API →
Bunny returns CDN URL: https://your-zone.b-cdn.net/posters/movie-123.jpg →
Save URL to database →
Users load images from CDN (fast & cached)
```

**New code needed:** Use `src/services/bunnyStorage.ts` I created

---

## **Setup Steps (Estimated Time: 20 minutes)**

### **Step 1: Create Bunny.net Account**
1. Go to https://bunny.net
2. Sign up (requires email + payment method)
3. No charges until you use the service

### **Step 2: Create Stream Library**
1. Go to **Stream → Libraries → Create Library**
2. Settings:
   - **Name:** `movies-platform-videos`
   - **Region:** Choose closest to your users (e.g., EU West, US East, Asia)
   - **Player:** Enable "Allow Direct Play"
   - **Security:** Set to "Public" (or "Token Authentication" for advanced)
   - **Encoding:** Enable all qualities (360p to 1080p)
3. Save and note:
   - **Library ID:** e.g., `123456`
   - **API Key:** Found in library settings
   - **CDN Hostname:** e.g., `vz-a1b2c3-456.b-cdn.net`

### **Step 3: Create Storage Zone (For Images)**
1. Go to **Storage → Add Storage Zone**
2. Settings:
   - **Name:** `movies-images`
   - **Region:** Same as your stream library
   - **Pricing Zone:** Standard (cheapest)
3. Save and note:
   - **Storage Zone Name:** e.g., `movies-images`
   - **FTP & API Password:** This is your storage API key
   - **CDN Hostname:** e.g., `movies-images.b-cdn.net`

### **Step 4: Configure Your App**
Add to `.env.production`:
```env
# Bunny Stream (Videos)
VITE_BUNNY_API_KEY=your-library-api-key-here
VITE_BUNNY_LIBRARY_ID=123456
VITE_BUNNY_CDN_HOSTNAME=vz-a1b2c3-456.b-cdn.net

# Bunny Storage (Images)
VITE_BUNNY_STORAGE_API_KEY=your-storage-api-key-here
VITE_BUNNY_STORAGE_ZONE=movies-images
VITE_BUNNY_STORAGE_HOSTNAME=movies-images.b-cdn.net
```

### **Step 5: Test**
1. Deploy with new environment variables
2. Upload test video via admin panel
3. Verify video ID saved in database
4. Go to `/watch/{movieId}` and play video
5. Check Network tab for `.m3u8` file loading
6. Test on mobile device

---

## **Why NOT Other Options**

### **AWS S3 + CloudFront:**
- ❌ Complex setup (S3 bucket, CloudFront distribution, IAM policies)
- ❌ Separate transcoding service needed (AWS MediaConvert ~$0.03/min)
- ❌ Higher costs ($0.023/GB for S3 transfers)
- ❌ Manual HLS encoding required

### **Cloudflare Stream:**
- ❌ Minimum $5/month even with no usage
- ❌ $1 per 1,000 minutes watched (more expensive)
- ❌ Limited to 1080p on basic plan

### **Vimeo:**
- ❌ Starts at $20/month for 250GB storage
- ❌ Limited bandwidth (5TB/year on basic)
- ❌ Not designed for embedded platforms

---

## **Cost Optimization Tips**

1. **Compress videos before upload**
   - Use Handbrake to reduce file size by 50-70%
   - Target 720p for most content (1080p for premium)

2. **Use image optimization**
   - Compress posters to WebP format
   - Target 500KB per poster image

3. **Enable Bunny Optimizer**
   - Automatic image resizing/compression
   - Reduces bandwidth by 60%

4. **Set up cache rules**
   - Cache images for 30 days
   - Cache video segments for 7 days

5. **Monitor usage**
   - Bunny dashboard shows daily costs
   - Set up billing alerts at $50, $100, etc.

---

## **Billing & Payment**

- **Billing cycle:** Monthly (1st of each month)
- **Minimum spend:** $0 (only pay for usage)
- **Payment methods:** Credit card, PayPal, bank transfer (for large accounts)
- **Free trial:** None, but first month costs are minimal
- **Refunds:** Pro-rated if you delete content

---

## **Support & Documentation**

- **Bunny Docs:** https://docs.bunny.net
- **API Reference:** https://docs.bunny.net/reference/api-overview
- **Support:** Live chat available (fast response)
- **Status:** https://status.bunny.net

---

## **Alternative (If Budget Is Very Tight)**

### **Use Cloudinary for Everything**
- **Free tier:** 25GB bandwidth/month
- **Good for:** 1-2 movies, testing, MVP
- **Limitation:** No HLS streaming (just MP4 direct play)
- **Cost when outgrown:** $99/month for 150GB bandwidth

**Verdict:** Start with Bunny.net. At $9/month you can't beat it, and it scales perfectly.

---

## **Final Recommendation**

✅ **Bunny Stream** - Videos ($8-800/month based on usage)
✅ **Bunny Storage** - Images ($0.50-25/month)
✅ **Pay-as-you-go** - No monthly minimums
✅ **Start small** - ~$10/month for first 500 users

**This is the industry standard for video platforms. Netflix, YouTube competitors, and streaming startups all use similar infrastructure.**
