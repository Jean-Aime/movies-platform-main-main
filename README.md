# Streamoova

A modern streaming platform for movies and series, built with React, Convex, and Bunny Stream. Deployed at [streamoova.com](https://www.streamoova.com).

## Tech Stack

- **Frontend** — React 18, TypeScript, Vite, Tailwind CSS
- **Backend** — Convex (real-time database & serverless functions)
- **Video Streaming** — Bunny Stream
- **Image Hosting** — ImgBB
- **Deployment** — Vercel
- **Internationalization** — English, Français, Kinyarwanda, Kiswahili

## Features

- 🎬 Browse movies and series with rich metadata
- 🔍 Real-time search
- 📺 Video playback via Bunny Stream
- 💬 Comments system
- 📋 Watchlist & watch history
- 🌍 Multi-language support
- 🎯 Advertisement system (banners, pre-roll)
- 🔐 Secure admin panel
- 📱 Fully responsive design

## Project Structure

```
src/
├── components/       # Reusable UI components
├── hooks/            # Custom React hooks
├── layouts/          # Page layouts
├── locales/          # Translation files
├── pages/            # Route pages
│   ├── admin/        # Admin panel pages
│   └── auth/         # Authentication pages
├── services/         # External service integrations
├── store/            # Zustand state management
└── types/            # TypeScript types

convex/               # Backend functions & schema
```

## Getting Started

### Prerequisites

- Node.js 18+
- A [Convex](https://convex.dev) account
- A [Bunny Stream](https://bunny.net) account
- An [ImgBB](https://imgbb.com) account

### Installation

```bash
git clone https://github.com/Jean-Aime/movies-platform-main-main.git
cd movies-platform-main-main
npm install
```

### Environment Variables

Create a `.env.local` file:

```env
CONVEX_DEPLOYMENT=dev:your-deployment-name
VITE_CONVEX_URL=https://your-deployment.convex.cloud

VITE_BUNNY_LIBRARY_ID=your_library_id
VITE_BUNNY_API_KEY=your_api_key
VITE_BUNNY_CDN_HOSTNAME=your_cdn_hostname

VITE_IMGBB_API_KEY=your_imgbb_key
```

### Development

```bash
# Start Convex dev server
npx convex dev

# Start frontend
npm run dev
```

### Deployment

```bash
# Deploy Convex backend to production
npx convex deploy

# Deploy frontend to Vercel
npx vercel --prod
```

## Admin Access

The admin panel is accessible at `/admin`. Only authorized credentials can log in. Registration is disabled.

## License

© 2025 Streamoova. All rights reserved.
