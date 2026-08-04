import { useEffect, useRef, useState, useCallback } from 'react';
import { useParams, useSearchParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Play, Pause, Volume2, VolumeX, Maximize, Minimize,
  SkipForward, SkipBack, Settings, X, Loader2, Download,
} from 'lucide-react';
import Hls from 'hls.js';
import { useQuery } from 'convex/react';
import { api } from '@convex/_generated/api';
import type { Id } from '@convex/_generated/dataModel';
import { getBunnyStreamUrl } from '../services/bunny';
import type { Movie, Episode } from '../types';
import { useWatchHistory } from '../hooks/useWatchlist';
import { useAuth } from '../hooks/useAuth';

/* ─── helpers ─────────────────────────────────────────────────────── */
function toMovie(doc: any): Movie {
  return { ...doc, id: doc._id, created_at: new Date(doc._creationTime).toISOString(), updated_at: new Date(doc._creationTime).toISOString() };
}
function toEpisode(doc: any): Episode {
  return { ...doc, id: doc._id, movie_id: doc.movie_id, created_at: new Date(doc._creationTime).toISOString() };
}
function fmtTime(s: number) {
  if (!isFinite(s) || isNaN(s) || s < 0) return '0:00';
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = Math.floor(s % 60);
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  return `${m}:${String(sec).padStart(2, '0')}`;
}

type VideoSource =
  | { type: 'direct'; url: string }
  | { type: 'bunny'; videoId: string; libraryId: string }
  | null;

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

export function Watch() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const epId = searchParams.get('ep');
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  /* ── player state ─────────────────────────────────────────────────── */
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [buffering, setBuffering] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [videoError, setVideoError] = useState('');
  const [speed, setSpeed] = useState(1);
  const [showSettings, setShowSettings] = useState(false);
  const [showVol, setShowVol] = useState(false);
  const [seekPreview, setSeekPreview] = useState<number | null>(null);
  const [seekPreviewX, setSeekPreviewX] = useState(0);

  /* ── refs ─────────────────────────────────────────────────────────── */
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout>>();
  const wasPlaying = useRef(false);

  const { progress: savedProgress, saveProgress } = useWatchHistory(id);

  /* ── data ─────────────────────────────────────────────────────────── */
  const movieRaw = useQuery(api.movies.getById, id ? { id: id as Id<'movies'> } : 'skip');
  const episodeRaw = useQuery(api.episodes.getById, epId ? { id: epId as Id<'episodes'> } : 'skip');
  const allEpsRaw = useQuery(api.episodes.getByMovie, id ? { movie_id: id as Id<'movies'> } : 'skip');

  const movie = movieRaw ? toMovie(movieRaw) : null;
  const episode = episodeRaw ? toEpisode(episodeRaw) : null;
  const allEps = (allEpsRaw ?? []).map(toEpisode);
  const loading = movieRaw === undefined;

  /* ── source resolution ────────────────────────────────────────────── */
  const getSource = useCallback((): VideoSource => {
    const target = episode ?? movie;
    if (!target?.bunny_video_id) return null;

    let vid = target.bunny_video_id.trim();
    let lib = (target.bunny_library_id ?? '').trim();

    // bunny:libraryId:guid — stored raw (old records) or passed directly
    if (vid.startsWith('bunny:')) {
      const parts = vid.split(':');
      lib = parts[1] ?? lib;
      vid = parts[2] ?? '';
    }

    if (!vid) return null;

    // Convex direct storage URL
    if (lib === 'convex') {
      return { type: 'direct', url: vid.startsWith('convex:') ? vid.slice(7) : vid };
    }

    // Full Bunny player URL — extract libraryId + guid
    const urlMatch = vid.match(/\/play\/(\d+)\/([0-9a-f-]{36})/i);
    if (urlMatch) return { type: 'bunny', libraryId: urlMatch[1], videoId: urlMatch[2] };

    // Plain GUID — use lib from DB, fallback to env var
    const guidMatch = vid.match(/^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i);
    const resolvedLib = lib || import.meta.env.VITE_BUNNY_LIBRARY_ID;
    if (guidMatch && resolvedLib) return { type: 'bunny', libraryId: resolvedLib, videoId: guidMatch[1] };

    return null;
  }, [movie, episode]);

  /* ── reset on source change ───────────────────────────────────────── */
  const sourceKey = `${id}-${epId}`;
  useEffect(() => {
    setVideoError('');
    setCurrentTime(0);
    setDuration(0);
    setPlaying(false);
    setBuffering(false);
    setShowSettings(false);
  }, [sourceKey]);

  /* ── video setup — only for direct sources ───────────────────────── */
  useEffect(() => {
    if (loading) return;
    const src = getSource();
    if (!src || src.type !== 'direct') return;
    const video = videoRef.current;
    if (!video) return;

    hlsRef.current?.destroy();
    hlsRef.current = null;

    const onMeta = () => {
      if (isFinite(video.duration)) setDuration(video.duration);
      if (savedProgress > 10) video.currentTime = savedProgress;
      video.play().catch(() => {});
    };

    video.src = src.url;
    video.load();
    video.addEventListener('loadedmetadata', onMeta, { once: true });
    video.addEventListener('error', () => {
      const code = video.error?.code ?? 0;
      const msgs: Record<number, string> = { 1: 'Aborted', 2: 'Network error', 3: 'Decode error', 4: 'Format not supported' };
      setVideoError(msgs[code] ?? 'Playback error');
    }, { once: true });
    return () => { video.removeEventListener('loadedmetadata', onMeta); };
  }, [sourceKey, loading, savedProgress]);

  /* ── apply speed ──────────────────────────────────────────────────── */
  useEffect(() => {
    const v = videoRef.current;
    if (v) v.playbackRate = speed;
  }, [speed]);

  /* ── auto-save progress ───────────────────────────────────────────── */
  useEffect(() => {
    if (!isAuthenticated) return;
    const i = setInterval(() => {
      const v = videoRef.current;
      if (v && v.currentTime > 0) saveProgress(Math.floor(v.currentTime));
    }, 10000);
    return () => clearInterval(i);
  }, [isAuthenticated, saveProgress]);

  /* ── fullscreen listener ──────────────────────────────────────────── */
  useEffect(() => {
    const h = () => setFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', h);
    return () => document.removeEventListener('fullscreenchange', h);
  }, []);

  /* ── keyboard shortcuts ───────────────────────────────────────────── */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;
      switch (e.code) {
        case 'Space': case 'KeyK': e.preventDefault(); togglePlay(); break;
        case 'ArrowRight': e.preventDefault(); seek(10); break;
        case 'ArrowLeft': e.preventDefault(); seek(-10); break;
        case 'ArrowUp': e.preventDefault(); adjustVolume(0.1); break;
        case 'ArrowDown': e.preventDefault(); adjustVolume(-0.1); break;
        case 'KeyM': toggleMute(); break;
        case 'KeyF': toggleFullscreen(); break;
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  /* ── controls auto-hide ───────────────────────────────────────────── */
  const showCtrl = useCallback(() => {
    setShowControls(true);
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => { if (videoRef.current && !videoRef.current.paused) setShowControls(false); }, 3500);
  }, []);

  /* ── player actions ───────────────────────────────────────────────── */
  const togglePlay = useCallback(() => {
    const v = videoRef.current; if (!v) return;
    v.paused ? v.play() : v.pause();
  }, []);

  const toggleMute = useCallback(() => {
    const v = videoRef.current; if (!v) return;
    v.muted = !v.muted; setMuted(v.muted);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    const el = containerRef.current; if (!el) return;
    try {
      if (!document.fullscreenElement) { await el.requestFullscreen(); }
      else { await document.exitFullscreen(); }
    } catch { /* not supported */ }
  }, []);

  const seek = useCallback((secs: number) => {
    const v = videoRef.current;
    if (v && isFinite(v.duration)) v.currentTime = Math.max(0, Math.min(v.duration, v.currentTime + secs));
  }, []);

  const handleDownload = useCallback(() => {
    const s = getSource();
    if (!s) return;
    let url = '';
    if (s.type === 'direct') {
      const a = document.createElement('a');
      a.href = s.url;
      a.download = `${movie?.title ?? 'video'}.mp4`;
      a.click();
      return;
    }
    if (s.type === 'bunny' && import.meta.env.VITE_BUNNY_CDN_HOSTNAME) {
      url = `https://${import.meta.env.VITE_BUNNY_CDN_HOSTNAME}/${s.videoId}/play_720p.mp4`;
    }
    if (url) window.open(url, '_blank');
  }, [getSource, movie]);

  const adjustVolume = useCallback((delta: number) => {
    const v = videoRef.current;
    if (!v) return;
    const nv = Math.max(0, Math.min(1, v.volume + delta));
    v.volume = nv; v.muted = nv === 0;
    setVolume(nv); setMuted(nv === 0);
  }, []);

  /* ── seek by click on bar ─────────────────────────────────────────── */
  const handleProgressClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const bar = progressRef.current; const v = videoRef.current;
    if (!bar || !v || !isFinite(v.duration)) return;
    const rect = bar.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    v.currentTime = pct * v.duration;
    setCurrentTime(pct * v.duration);
  }, []);

  const handleProgressMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const bar = progressRef.current; const v = videoRef.current;
    if (!bar || !v || !isFinite(v.duration)) return;
    const rect = bar.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    setSeekPreview(pct * v.duration);
    setSeekPreviewX(e.clientX - rect.left);
  }, []);

  /* ── derived ──────────────────────────────────────────────────────── */
  const src = getSource();
  const hasVideo = !!src;
  const isBunny = src?.type === 'bunny';
  const iframeUrl = src?.type === 'bunny' ? getBunnyStreamUrl(src.libraryId, src.videoId) : null;
  const pct = duration > 0 ? (currentTime / duration) * 100 : 0;
  const buffPct = duration > 0 ? (buffered / duration) * 100 : 0;
  const epIdx = episode ? allEps.findIndex(e => e.id === episode.id) : -1;
  const nextEp = epIdx >= 0 ? allEps[epIdx + 1] ?? null : null;
  const prevEp = epIdx > 0 ? allEps[epIdx - 1] ?? null : null;

  if (loading) return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <Loader2 size={36} className="text-brand-500 animate-spin" />
    </div>
  );
  if (!movie) return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center gap-3 text-neutral-400">
      <p className="text-lg">Content not found</p>
      <button onClick={() => navigate(-1)} className="text-brand-400 text-sm hover:underline">← Go back</button>
    </div>
  );

  return (
    <div className="min-h-screen bg-black flex flex-col select-none">

      {/* ── Top bar ──────────────────────────────────────────────────── */}
      <div className="flex items-center gap-3 px-4 py-3 bg-gradient-to-b from-black to-transparent absolute top-0 left-0 right-0 z-20 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-3 w-full">
          <button onClick={() => navigate(`/movie/${movie.id}`)} className="flex items-center gap-2 text-white/80 hover:text-white transition-colors text-sm bg-black/40 hover:bg-black/60 backdrop-blur-sm px-3 py-1.5 rounded-lg">
            <ArrowLeft size={16} /><span className="hidden sm:inline">Back</span>
          </button>
          <div className="flex-1 min-w-0">
            <p className="text-white font-semibold text-sm truncate">{movie.title}</p>
            {episode && <p className="text-white/50 text-xs truncate">S{episode.season_number} E{episode.episode_number} — {episode.title}</p>}
          </div>
        </div>
      </div>

      {/* ── Player ───────────────────────────────────────────────────── */}
      <div className="flex-1 flex items-center justify-center bg-black relative">
        <div
          ref={containerRef}
          className="relative w-full max-w-[1920px] mx-auto bg-black"
          style={{ aspectRatio: '16/9', maxHeight: 'calc(100vh - 120px)' }}
          onMouseMove={showCtrl}
          onMouseLeave={() => playing && setShowControls(false)}
          onClick={() => { showCtrl(); setShowSettings(false); }}
        >
          {/* ── No video ────────────────────────────────────────────── */}
          {!hasVideo && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 bg-surface-900 px-8 text-center">
              <div className="w-20 h-20 rounded-2xl bg-surface-700 border border-surface-500 flex items-center justify-center">
                <Play size={34} className="text-neutral-500 ml-1" />
              </div>
              <div>
                <h3 className="text-white font-bold text-xl mb-1">No Video Uploaded</h3>
                <p className="text-neutral-400 text-sm max-w-sm">Upload a video file in the admin panel under the Video tab for this content.</p>
              </div>
              {movie.trailer_url && (
                <a href={movie.trailer_url} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-2 px-6 py-3 bg-brand-500 hover:bg-brand-400 text-white font-bold rounded-xl transition-all shadow-glow">
                  <Play size={16} fill="white" />Watch Trailer on YouTube
                </a>
              )}
            </div>
          )}

          {/* ── Bunny iframe — always used for Bunny sources ─────────── */}
          {isBunny && iframeUrl && (
            <>
              <iframe src={iframeUrl} className="absolute inset-0 w-full h-full border-none"
                allow="autoplay; fullscreen; picture-in-picture" title={movie.title} />
              {/* Floating download button removed — now in settings menu */}
              {import.meta.env.VITE_BUNNY_CDN_HOSTNAME && (
                <button
                  onClick={handleDownload}
                  className="absolute bottom-16 right-4 z-10 flex items-center gap-2 px-3 py-2 bg-black/80 hover:bg-black backdrop-blur-sm text-white text-xs font-medium rounded-lg transition-all border border-white/20 hover:border-white/50"
                >
                  <Download size={14} />Download
                </button>
              )}
            </>
          )}

          {/* ── Video error ──────────────────────────────────────────── */}
          {hasVideo && videoError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/90 z-20 px-8 text-center">
              <div className="w-16 h-16 rounded-full bg-error-500/20 border border-error-500/40 flex items-center justify-center">
                <X size={24} className="text-error-400" />
              </div>
              <p className="text-white font-semibold text-lg">Playback Error</p>
              <p className="text-neutral-400 text-sm">{videoError}</p>
              {iframeUrl && (
                <button onClick={() => setVideoError('')}
                  className="px-5 py-2.5 bg-brand-500 hover:bg-brand-400 text-white text-sm font-bold rounded-xl">
                  Try Embedded Player
                </button>
              )}
            </div>
          )}

          {/* ── Native player — only for direct sources ─────────────── */}
          {hasVideo && !isBunny && !videoError && (
            <>
              <video
                ref={videoRef}
                className="absolute inset-0 w-full h-full object-contain bg-black"
                playsInline preload="metadata"
                onClick={(e) => { e.stopPropagation(); togglePlay(); showCtrl(); }}
                onDoubleClick={toggleFullscreen}
                onPlay={() => setPlaying(true)}
                onPause={() => { setPlaying(false); setShowControls(true); }}
                onTimeUpdate={() => {
                  const v = videoRef.current; if (!v) return;
                  setCurrentTime(v.currentTime);
                  if (v.buffered.length > 0) setBuffered(v.buffered.end(v.buffered.length - 1));
                }}
                onDurationChange={() => { const v = videoRef.current; if (v && isFinite(v.duration)) setDuration(v.duration); }}
                onWaiting={() => setBuffering(true)}
                onCanPlay={() => setBuffering(false)}
                onError={(e) => {
                  const v = e.currentTarget;
                  const msgs: Record<number, string> = { 1: 'Playback was aborted.', 2: 'Network error.', 3: 'Video decoding failed.', 4: 'Format not supported by your browser.' };
                  setVideoError(msgs[v.error?.code ?? 0] ?? 'Unknown error');
                }}
              />

              {/* Buffering */}
              {buffering && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                  <div className="w-14 h-14 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center">
                    <Loader2 size={28} className="text-white animate-spin" />
                  </div>
                </div>
              )}

              {/* Controls overlay */}
              <div className={`absolute inset-0 transition-opacity duration-300 ${showControls || !playing ? 'opacity-100' : 'opacity-0'}`}
                style={{ pointerEvents: showControls || !playing ? 'auto' : 'none' }}>

                {/* Gradient overlays */}
                <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent via-50% to-black/70 pointer-events-none" />

                {/* Center play indicator */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className={`w-16 h-16 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center transition-all duration-150 ${playing ? 'opacity-0 scale-75' : 'opacity-100 scale-100'}`}>
                    <Play size={28} className="text-white ml-1" />
                  </div>
                </div>

                {/* -10s / +10s labels */}
                <button onClick={(e) => { e.stopPropagation(); seek(-10); }} className="absolute left-6 top-1/2 -translate-y-1/2 flex flex-col items-center gap-1 text-white opacity-80 hover:opacity-100 transition-opacity">
                  <SkipBack size={28} />
                  <span className="text-xs font-medium">10s</span>
                </button>
                <button onClick={(e) => { e.stopPropagation(); seek(10); }} className="absolute right-6 top-1/2 -translate-y-1/2 flex flex-col items-center gap-1 text-white opacity-80 hover:opacity-100 transition-opacity">
                  <SkipForward size={28} />
                  <span className="text-xs font-medium">10s</span>
                </button>

                {/* ── Bottom controls bar ─────────────────────────── */}
                <div className="absolute bottom-0 left-0 right-0 px-4 pb-4" onClick={(e) => e.stopPropagation()}>

                  {/* Progress bar */}
                  <div
                    ref={progressRef}
                    className="relative h-5 flex items-center cursor-pointer group mb-1"
                    onClick={handleProgressClick}
                    onMouseMove={handleProgressMouseMove}
                    onMouseLeave={() => setSeekPreview(null)}
                  >
                    {/* Track */}
                    <div className="absolute inset-x-0 h-1 group-hover:h-1.5 transition-all duration-150 rounded-full bg-white/20">
                      {/* Buffered */}
                      <div className="absolute inset-y-0 left-0 rounded-full bg-white/30" style={{ width: `${buffPct}%` }} />
                      {/* Played */}
                      <div className="absolute inset-y-0 left-0 rounded-full bg-brand-500" style={{ width: `${pct}%` }} />
                      {/* Thumb */}
                      <div className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white shadow-lg opacity-0 group-hover:opacity-100 transition-opacity" style={{ left: `${pct}%`, transform: 'translate(-50%, -50%)' }} />
                    </div>
                    {/* Seek tooltip */}
                    {seekPreview !== null && (
                      <div className="absolute -top-8 bg-black/90 text-white text-xs font-mono px-2 py-1 rounded pointer-events-none"
                        style={{ left: seekPreviewX, transform: 'translateX(-50%)' }}>
                        {fmtTime(seekPreview)}
                      </div>
                    )}
                  </div>

                  {/* Controls row */}
                  <div className="flex items-center justify-between gap-2">
                    {/* Left controls */}
                    <div className="flex items-center gap-2">
                      <button onClick={togglePlay} className="text-white hover:text-brand-300 transition-colors p-1">
                        {playing ? <Pause size={22} /> : <Play size={22} />}
                      </button>

                      {/* Volume */}
                      <div className="flex items-center gap-1.5"
                        onMouseEnter={() => setShowVol(true)}
                        onMouseLeave={() => setShowVol(false)}>
                        <button onClick={toggleMute} className="text-white hover:text-brand-300 transition-colors p-1">
                          {muted || volume === 0 ? <VolumeX size={20} /> : <Volume2 size={20} />}
                        </button>
                        <div className={`overflow-hidden transition-all duration-200 ${showVol ? 'w-20 opacity-100' : 'w-0 opacity-0'}`}>
                          <input type="range" min={0} max={1} step={0.02} value={muted ? 0 : volume}
                            onChange={(e) => {
                              const v = videoRef.current; const val = Number(e.target.value);
                              if (v) { v.volume = val; v.muted = val === 0; }
                              setVolume(val); setMuted(val === 0);
                            }}
                            className="w-20 h-1 accent-brand-500 cursor-pointer" />
                        </div>
                      </div>

                      <span className="text-white text-xs font-mono tabular-nums select-none ml-1">
                        {fmtTime(currentTime)} / {fmtTime(duration)}
                      </span>
                    </div>

                    {/* Right controls */}
                    <div className="flex items-center gap-1">
                      {/* Settings */}
                      <div className="relative">
                        <button onClick={(e) => { e.stopPropagation(); setShowSettings(v => !v); }}
                          className={`p-1.5 rounded-lg text-white hover:text-brand-300 hover:bg-white/10 transition-all ${showSettings ? 'bg-white/10 text-brand-300' : ''}`}>
                          <Settings size={18} />
                        </button>
                        {showSettings && (
                          <div className="absolute bottom-10 right-0 bg-black/95 backdrop-blur-md border border-white/10 rounded-xl shadow-2xl w-52 py-2 z-30" onClick={e => e.stopPropagation()}>
                            {/* Speed */}
                            <div className="px-3 py-1.5">
                              <p className="text-neutral-400 text-xs font-semibold uppercase tracking-wide mb-2">Playback Speed</p>
                              <div className="grid grid-cols-4 gap-1">
                                {SPEEDS.map(s => (
                                  <button key={s} onClick={() => setSpeed(s)}
                                    className={`py-1.5 rounded-lg text-xs font-medium transition-all ${speed === s ? 'bg-brand-500 text-white' : 'text-neutral-300 hover:bg-white/10'}`}>
                                    {s === 1 ? 'Normal' : `${s}×`}
                                  </button>
                                ))}
                              </div>
                            </div>
                            {/* Picture in picture */}
                            <div className="border-t border-white/10 mt-2 pt-2 px-3">
                              <button
                                onClick={() => { videoRef.current?.requestPictureInPicture?.().catch(() => {}); }}
                                className="w-full text-left text-neutral-300 hover:text-white text-xs py-1.5 px-2 rounded-lg hover:bg-white/10 transition-all flex items-center gap-2">
                                <Minimize size={13} />Picture in Picture
                              </button>
                            </div>
                            {/* Download */}
                            {(src?.type === 'direct' || (src?.type === 'bunny' && import.meta.env.VITE_BUNNY_CDN_HOSTNAME)) && (
                              <div className="border-t border-white/10 mt-2 pt-2 px-3">
                                <button
                                  onClick={() => { setShowSettings(false); handleDownload(); }}
                                  className="w-full text-left text-neutral-300 hover:text-white text-xs py-1.5 px-2 rounded-lg hover:bg-white/10 transition-all flex items-center gap-2">
                                  <Download size={13} />Download
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Next episode */}
                      {nextEp && (
                        <Link to={`/watch/${movie.id}?ep=${nextEp.id}`}
                          className="flex items-center gap-1 text-white/80 hover:text-white text-xs px-2 py-1.5 rounded-lg hover:bg-white/10 transition-all">
                          <SkipForward size={16} />Next
                        </Link>
                      )}

                      {/* Fullscreen */}
                      <button onClick={toggleFullscreen} className="p-1.5 text-white hover:text-brand-300 hover:bg-white/10 rounded-lg transition-all">
                        {fullscreen ? <Minimize size={20} /> : <Maximize size={20} />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* ── Info + episode strip ─────────────────────────────────────── */}
      <div className="px-4 md:px-8 py-4 bg-surface-950 border-t border-white/5 flex-shrink-0">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <h2 className="text-white font-bold text-base truncate">{movie.title}</h2>
              {episode && <p className="text-brand-400 text-xs mt-0.5">Season {episode.season_number} · Episode {episode.episode_number} — {episode.title}</p>}
              {movie.description && <p className="text-neutral-500 text-xs mt-1 line-clamp-1 max-w-xl">{movie.description}</p>}
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              {prevEp && <Link to={`/watch/${movie.id}?ep=${prevEp.id}`} className="px-3 py-1.5 bg-surface-700 hover:bg-surface-600 border border-surface-500 text-neutral-300 text-xs rounded-lg flex items-center gap-1 transition-all"><SkipBack size={12} />Prev</Link>}
              {nextEp && <Link to={`/watch/${movie.id}?ep=${nextEp.id}`} className="px-3 py-1.5 bg-brand-500 hover:bg-brand-400 text-white text-xs font-semibold rounded-lg flex items-center gap-1 transition-all">Next<SkipForward size={12} /></Link>}
              <Link to={`/movie/${movie.id}`} className="px-3 py-1.5 bg-surface-700 hover:bg-surface-600 border border-surface-500 text-neutral-300 text-xs rounded-lg transition-all">Details</Link>
            </div>
          </div>

          {/* Episode grid */}
          {movie.type === 'series' && allEps.length > 0 && (
            <div className="mt-4">
              <h3 className="text-white text-sm font-semibold mb-3">All Episodes</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                {allEps.map(ep => (
                  <Link
                    key={ep.id}
                    to={`/watch/${movie.id}?ep=${ep.id}`}
                    className={`group rounded-xl overflow-hidden border transition-all ${
                      ep.id === episode?.id
                        ? 'border-brand-500 ring-1 ring-brand-500'
                        : 'border-surface-600 hover:border-brand-500/40'
                    }`}
                  >
                    {/* Thumbnail */}
                    <div className="relative aspect-video bg-surface-700 overflow-hidden">
                      {ep.thumbnail_url ? (
                        <img src={ep.thumbnail_url} alt={ep.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-surface-600 to-surface-800 flex items-center justify-center">
                          <span className="text-neutral-400 text-xl font-bold opacity-30">E{ep.episode_number}</span>
                        </div>
                      )}
                      <div className={`absolute inset-0 flex items-center justify-center transition-opacity ${
                        ep.id === episode?.id ? 'bg-brand-500/20 opacity-100' : 'bg-black/40 opacity-0 group-hover:opacity-100'
                      }`}>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          ep.id === episode?.id ? 'bg-brand-500' : 'bg-black/60'
                        }`}>
                          <Play size={14} className="text-white ml-0.5" fill="white" />
                        </div>
                      </div>
                      <div className="absolute top-1.5 left-1.5 px-1.5 py-0.5 bg-black/70 rounded text-white text-xs font-bold">
                        E{ep.episode_number}
                      </div>
                      {ep.duration_minutes && (
                        <div className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 bg-black/70 rounded text-white text-xs">
                          {ep.duration_minutes}m
                        </div>
                      )}
                    </div>
                    {/* Info */}
                    <div className="p-2 bg-surface-800">
                      <p className={`text-xs font-semibold line-clamp-1 ${
                        ep.id === episode?.id ? 'text-brand-300' : 'text-white group-hover:text-brand-300'
                      } transition-colors`}>
                        {ep.title}
                      </p>
                      {ep.description && (
                        <p className="text-neutral-500 text-xs line-clamp-1 mt-0.5">{ep.description}</p>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Comments Section ────────────────────────────────────────── */}
      <div className="px-4 md:px-8 py-8 bg-surface-900">
        <div className="max-w-5xl mx-auto">
          <CommentsSection movieId={movie.id as Id<'movies'>} />
        </div>
      </div>
    </div>
  );
}
import { CommentsSection } from '../components/Comments/CommentsSection';