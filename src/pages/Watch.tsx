import { useEffect, useRef, useState, useCallback } from 'react';
import { useParams, useSearchParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Volume2, VolumeX, Maximize, Minimize, Play, Pause, SkipForward, SkipBack } from 'lucide-react';
import Hls from 'hls.js';
import { useQuery } from 'convex/react';
import { useConvexAuth } from 'convex/react';
import { api } from '@convex/_generated/api';
import type { Id } from '@convex/_generated/dataModel';
import { getBunnyHLSUrl, getBunnyStreamUrl } from '../services/bunny';
import type { Movie, Episode, Advertisement } from '../types';
import { useTranslation } from '../hooks/useTranslation';
import { useWatchHistory } from '../hooks/useWatchlist';

function toMovie(doc: any): Movie {
  return { ...doc, id: doc._id, created_at: new Date(doc._creationTime).toISOString(), updated_at: new Date(doc._creationTime).toISOString() };
}
function toEpisode(doc: any): Episode {
  return { ...doc, id: doc._id, movie_id: doc.movie_id, created_at: new Date(doc._creationTime).toISOString() };
}
function fmt(s: number) {
  if (!isFinite(s) || isNaN(s)) return '0:00';
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = Math.floor(s % 60);
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  return `${m}:${String(sec).padStart(2, '0')}`;
}

type VideoSource =
  | { type: 'direct'; url: string }
  | { type: 'bunny'; videoId: string; libraryId: string }
  | null;

export function Watch() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const epId = searchParams.get('ep');
  const navigate = useNavigate();
  const t = useTranslation();
  const { isAuthenticated } = useConvexAuth();

  // Player state — reset useIframe when source changes
  const [useIframe, setUseIframe] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [showControls, setShowControls] = useState(true);
  const [buffering, setBuffering] = useState(false);
  const [videoError, setVideoError] = useState('');
  const [adPlaying, setAdPlaying] = useState(false);
  const [adTimer, setAdTimer] = useState(0);
  const [adSkippable, setAdSkippable] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const controlsTimerRef = useRef<ReturnType<typeof setTimeout>>();

  const { progress: savedProgress, saveProgress } = useWatchHistory(id);

  const movieRaw = useQuery(api.movies.getById, id ? { id: id as Id<'movies'> } : 'skip');
  const episodeRaw = useQuery(api.episodes.getById, epId ? { id: epId as Id<'episodes'> } : 'skip');
  const allEpisodesRaw = useQuery(api.episodes.getByMovie, id ? { movie_id: id as Id<'movies'> } : 'skip');
  const prerollAdRaw = useQuery(api.advertisements.getActivePreroll);

  const movie = movieRaw ? toMovie(movieRaw) : null;
  const episode = episodeRaw ? toEpisode(episodeRaw) : null;
  const allEpisodes = (allEpisodesRaw ?? []).map(toEpisode);
  const prerollAd = prerollAdRaw as Advertisement | null | undefined;
  const loading = movieRaw === undefined;

  // ── Resolve video source ─────────────────────────────────────────────
  const getVideoSource = useCallback((): VideoSource => {
    const target = episode ?? movie;
    if (!target) return null;
    const vid = target.bunny_video_id;
    const lib = target.bunny_library_id;
    if (!vid || !lib) return null;
    // Direct upload to Convex Storage — library_id is 'convex', video_id is the full URL
    if (lib === 'convex') {
      // Strip legacy 'convex:' prefix if present in old records
      const url = vid.startsWith('convex:') ? vid.slice(7) : vid;
      return { type: 'direct', url };
    }
    return { type: 'bunny', videoId: vid, libraryId: lib };
  }, [movie, episode]);

  // Reset player state when source changes
  const sourceKey = `${id ?? ''}-${epId ?? ''}`;
  useEffect(() => {
    setUseIframe(false);
    setVideoError('');
    setCurrentTime(0);
    setDuration(0);
    setPlaying(false);
  }, [sourceKey]);

  // ── Ad countdown ─────────────────────────────────────────────────────
  useEffect(() => {
    if (prerollAd) {
      setAdPlaying(true);
      setAdTimer(prerollAd.skip_after_seconds ?? 5);
    }
  }, [prerollAd?._id]);

  useEffect(() => {
    if (!adPlaying || adTimer <= 0) return;
    const timer = setInterval(() => {
      setAdTimer((v) => {
        if (v <= 1) { setAdSkippable(true); clearInterval(timer); return 0; }
        return v - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [adPlaying]);

  // ── Video setup effect ───────────────────────────────────────────────
  useEffect(() => {
    if (adPlaying || loading || useIframe) return;
    const src = getVideoSource();
    if (!src) return;
    const video = videoRef.current;
    if (!video) return;

    // Cleanup previous HLS instance
    hlsRef.current?.destroy();
    hlsRef.current = null;
    video.removeAttribute('src');
    video.load();

    const onReady = () => {
      if (savedProgress > 10) video.currentTime = savedProgress;
      video.play().catch(() => {/* autoplay blocked */});
    };

    if (src.type === 'direct') {
      // Direct MP4/WebM from Convex Storage or any URL
      video.src = src.url;
      video.load();
      video.addEventListener('loadedmetadata', onReady, { once: true });
      video.addEventListener('error', () => {
        setVideoError(`Cannot play video. Format may not be supported by your browser.`);
      }, { once: true });
      return () => { video.removeEventListener('loadedmetadata', onReady); };
    }

    // Bunny Stream HLS
    const hlsUrl = getBunnyHLSUrl(src.libraryId, src.videoId);

    if (Hls.isSupported()) {
      const hls = new Hls({ enableWorker: true, startLevel: -1, maxBufferLength: 30 });
      hlsRef.current = hls;
      hls.loadSource(hlsUrl);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, onReady);
      hls.on(Hls.Events.ERROR, (_, data) => {
        if (data.fatal) setUseIframe(true);
      });
      return () => { hls.destroy(); hlsRef.current = null; };
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = hlsUrl;
      video.addEventListener('loadedmetadata', onReady, { once: true });
    } else {
      setUseIframe(true);
    }

    return () => { hlsRef.current?.destroy(); hlsRef.current = null; };
  }, [sourceKey, adPlaying, loading, useIframe, getVideoSource, savedProgress]);

  // ── Auto-save watch progress ─────────────────────────────────────────
  useEffect(() => {
    if (!isAuthenticated || adPlaying) return;
    const interval = setInterval(() => {
      const v = videoRef.current;
      if (v && v.currentTime > 0) saveProgress(Math.floor(v.currentTime));
    }, 10000);
    return () => clearInterval(interval);
  }, [isAuthenticated, adPlaying, saveProgress]);

  // ── Controls ─────────────────────────────────────────────────────────
  const resetControlsTimer = useCallback(() => {
    setShowControls(true);
    clearTimeout(controlsTimerRef.current);
    controlsTimerRef.current = setTimeout(() => setShowControls(false), 3000);
  }, []);

  const togglePlay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    v.paused ? v.play() : v.pause();
  }, []);

  const toggleMute = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    const el = containerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) { await el.requestFullscreen(); setFullscreen(true); }
      else { await document.exitFullscreen(); setFullscreen(false); }
    } catch { /* fullscreen not supported */ }
  }, []);

  const seek = useCallback((seconds: number) => {
    const v = videoRef.current;
    if (v && isFinite(v.duration)) v.currentTime = Math.max(0, Math.min(v.duration, v.currentTime + seconds));
  }, []);

  const handleVolumeChange = useCallback((val: number) => {
    const v = videoRef.current;
    if (v) { v.volume = val; v.muted = val === 0; setVolume(val); setMuted(val === 0); }
  }, []);

  const handleSeek = useCallback((val: number) => {
    const v = videoRef.current;
    if (v) { v.currentTime = val; setCurrentTime(val); }
  }, []);

  // Fullscreen change listener
  useEffect(() => {
    const handler = () => setFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handler);
    return () => document.removeEventListener('fullscreenchange', handler);
  }, []);

  // ── Derived values ───────────────────────────────────────────────────
  const videoSrc = getVideoSource();
  const hasVideo = !!videoSrc;
  const iframeUrl = videoSrc?.type === 'bunny'
    ? getBunnyStreamUrl(videoSrc.libraryId, videoSrc.videoId)
    : null;

  const currentEpIdx = episode ? allEpisodes.findIndex((e) => e.id === episode.id) : -1;
  const nextEpisode = currentEpIdx >= 0 ? allEpisodes[currentEpIdx + 1] ?? null : null;
  const prevEpisode = currentEpIdx > 0 ? allEpisodes[currentEpIdx - 1] ?? null : null;
  const pct = duration > 0 ? (currentTime / duration) * 100 : 0;

  if (loading) return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <div className="w-10 h-10 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!movie) return (
    <div className="min-h-screen bg-black flex items-center justify-center text-neutral-400 flex-col gap-3">
      <p>Content not found.</p>
      <button onClick={() => navigate(-1)} className="text-brand-400 text-sm hover:underline">Go back</button>
    </div>
  );

  return (
    <div className="min-h-screen bg-black flex flex-col">

      {/* Top bar */}
      <div className="flex items-center gap-3 px-4 py-3 bg-black/90 backdrop-blur-sm border-b border-white/10 z-20">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-neutral-400 hover:text-white transition-colors text-sm">
          <ArrowLeft size={18} /><span className="hidden sm:inline">{t.common.back}</span>
        </button>
        <div className="flex-1 min-w-0 ml-2">
          <h1 className="text-white font-semibold text-sm truncate">{movie.title}</h1>
          {episode && <p className="text-neutral-500 text-xs truncate">S{episode.season_number} E{episode.episode_number} — {episode.title}</p>}
        </div>
        {nextEpisode && (
          <Link to={`/watch/${movie.id}?ep=${nextEpisode.id}`} className="hidden sm:flex items-center gap-1 text-neutral-400 hover:text-white text-xs transition-colors">
            <SkipForward size={13} />Next
          </Link>
        )}
        <Link to={`/movie/${movie.id}`} className="text-neutral-500 hover:text-white text-xs transition-colors">Details</Link>
      </div>

      {/* Player area */}
      <div className="flex-1 flex items-center justify-center bg-black">
        <div
          ref={containerRef}
          className="relative w-full max-w-7xl mx-auto bg-black"
          style={{ aspectRatio: '16/9' }}
          onMouseMove={resetControlsTimer}
          onMouseLeave={() => setShowControls(false)}
        >

          {/* ── Pre-roll Ad ─────────────────────────────────────── */}
          {adPlaying && prerollAd && (
            <div className="absolute inset-0 z-30 bg-black">
              {prerollAd.media_url
                ? <video src={prerollAd.media_url} className="w-full h-full object-contain" autoPlay onEnded={() => setAdPlaying(false)} />
                : prerollAd.image_url
                  ? <img src={prerollAd.image_url} alt="" className="w-full h-full object-contain" />
                  : <div className="w-full h-full flex items-center justify-center"><p className="text-white text-lg font-semibold">{prerollAd.title}</p></div>
              }
              <div className="absolute top-3 left-3 bg-black/70 px-2.5 py-1 rounded text-brand-400 text-xs font-bold uppercase">Ad</div>
              <div className="absolute bottom-4 right-4">
                {adSkippable
                  ? <button onClick={() => setAdPlaying(false)} className="flex items-center gap-2 px-5 py-2.5 bg-white text-black text-sm font-bold rounded-lg">Skip Ad <SkipForward size={14} /></button>
                  : <div className="px-4 py-2 bg-black/70 text-neutral-300 text-sm rounded-lg">Skip in {adTimer}s</div>
                }
              </div>
            </div>
          )}

          {/* ── No video configured ──────────────────────────────── */}
          {!adPlaying && !hasVideo && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-surface-900 gap-4 px-8 text-center">
              <div className="w-16 h-16 rounded-2xl bg-surface-700 flex items-center justify-center">
                <Play size={28} className="text-neutral-500 ml-1" />
              </div>
              <div>
                <h3 className="text-white font-semibold text-lg mb-1">No Video Uploaded</h3>
                <p className="text-neutral-400 text-sm max-w-xs">Upload a video in the admin panel under the Video tab.</p>
              </div>
              {movie.trailer_url && (
                <a href={movie.trailer_url} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-2 px-5 py-2.5 bg-brand-500 hover:bg-brand-400 text-white font-semibold rounded-xl text-sm">
                  <Play size={14} fill="white" />Watch Trailer on YouTube
                </a>
              )}
            </div>
          )}

          {/* ── Video error fallback ─────────────────────────────── */}
          {!adPlaying && hasVideo && videoError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-surface-900 gap-3 px-8 text-center z-10">
              <div className="w-14 h-14 rounded-2xl bg-error-500/20 flex items-center justify-center">
                <Play size={24} className="text-error-400 ml-1" />
              </div>
              <p className="text-white font-semibold">Playback Error</p>
              <p className="text-neutral-400 text-sm max-w-xs">{videoError}</p>
              {iframeUrl && (
                <button onClick={() => { setVideoError(''); setUseIframe(true); }}
                  className="px-4 py-2 bg-brand-500 hover:bg-brand-400 text-white text-sm font-semibold rounded-lg">
                  Try Iframe Player
                </button>
              )}
            </div>
          )}

          {/* ── Bunny iframe player ──────────────────────────────── */}
          {!adPlaying && hasVideo && useIframe && !videoError && iframeUrl && (
            <iframe src={iframeUrl} className="absolute inset-0 w-full h-full border-none"
              allow="autoplay; fullscreen" allowFullScreen title={movie.title} />
          )}

          {/* ── Native video player ──────────────────────────────── */}
          {!adPlaying && hasVideo && !useIframe && !videoError && (
            <>
              <video
                ref={videoRef}
                className="absolute inset-0 w-full h-full object-contain bg-black cursor-pointer"
                playsInline
                onClick={togglePlay}
                onDoubleClick={toggleFullscreen}
                onTimeUpdate={() => { const v = videoRef.current; if (v) setCurrentTime(v.currentTime); }}
                onDurationChange={() => { const v = videoRef.current; if (v && isFinite(v.duration)) setDuration(v.duration); }}
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
                onWaiting={() => setBuffering(true)}
                onCanPlay={() => { setBuffering(false); setVideoError(''); }}
                onError={(e) => {
                  const v = e.currentTarget;
                  const code = v.error?.code ?? 0;
                  const msgs: Record<number, string> = {
                    1: 'Playback was aborted.',
                    2: 'Network error while loading video.',
                    3: 'Video decoding failed — format may not be supported.',
                    4: 'Video format not supported by this browser.',
                  };
                  const msg = msgs[code] ?? 'Unknown playback error.';
                  // For Bunny, fall back to iframe; for direct, show error
                  if (videoSrc?.type === 'bunny') { setUseIframe(true); }
                  else { setVideoError(msg); }
                }}
              />

              {/* Buffering spinner */}
              {buffering && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                  <div className="w-12 h-12 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                </div>
              )}

              {/* Controls overlay */}
              <div
                className={`absolute inset-0 transition-opacity duration-300 ${showControls || !playing ? 'opacity-100' : 'opacity-0'}`}
                style={{ pointerEvents: showControls || !playing ? 'auto' : 'none' }}
              >
                <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/70 pointer-events-none" />

                {/* Center play button */}
                <button className="absolute inset-0 flex items-center justify-center" onClick={togglePlay}>
                  <div className={`w-16 h-16 rounded-full bg-black/50 backdrop-blur flex items-center justify-center transition-all duration-150 ${playing ? 'opacity-0 scale-90' : 'opacity-100 scale-100'}`}>
                    <Play size={28} className="text-white ml-1" />
                  </div>
                </button>

                {/* -10s / +10s */}
                <button onClick={() => seek(-10)} className="absolute left-5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/40 hover:bg-black/70 flex items-center justify-center text-white transition-all">
                  <SkipBack size={18} />
                </button>
                <button onClick={() => seek(10)} className="absolute right-5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/40 hover:bg-black/70 flex items-center justify-center text-white transition-all">
                  <SkipForward size={18} />
                </button>

                {/* Bottom controls */}
                <div className="absolute bottom-0 left-0 right-0 px-4 pb-3 space-y-2" onClick={(e) => e.stopPropagation()}>
                  {/* Seekbar */}
                  <div className="relative h-1.5 group cursor-pointer" onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    handleSeek(((e.clientX - rect.left) / rect.width) * duration);
                  }}>
                    <div className="absolute inset-0 rounded-full bg-white/20" />
                    <div className="absolute inset-y-0 left-0 rounded-full bg-brand-500" style={{ width: `${pct}%` }} />
                    <input type="range" min={0} max={duration || 100} value={currentTime} step={0.1}
                      onChange={(e) => handleSeek(Number(e.target.value))}
                      className="absolute inset-0 w-full opacity-0 cursor-pointer h-full" />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <button onClick={togglePlay} className="text-white hover:text-brand-300 transition-colors">
                        {playing ? <Pause size={20} /> : <Play size={20} />}
                      </button>
                      <button onClick={toggleMute} className="text-white hover:text-brand-300 transition-colors">
                        {muted || volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
                      </button>
                      <div className="flex items-center gap-1.5 group/vol">
                        <input type="range" min={0} max={1} step={0.02} value={muted ? 0 : volume}
                          onChange={(e) => handleVolumeChange(Number(e.target.value))}
                          className="w-16 h-1 cursor-pointer accent-brand-500 opacity-70 group-hover/vol:opacity-100 transition-opacity" />
                      </div>
                      <span className="text-white text-xs font-mono tabular-nums select-none">{fmt(currentTime)} / {fmt(duration)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {nextEpisode && (
                        <Link to={`/watch/${movie.id}?ep=${nextEpisode.id}`} className="text-neutral-400 hover:text-white text-xs flex items-center gap-1">
                          <SkipForward size={14} />Next
                        </Link>
                      )}
                      <button onClick={toggleFullscreen} className="text-white hover:text-brand-300 transition-colors">
                        {fullscreen ? <Minimize size={18} /> : <Maximize size={18} />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Info bar */}
      <div className="px-4 md:px-8 py-4 bg-surface-950 border-t border-white/10 flex-shrink-0">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <h2 className="text-white font-bold text-base truncate">{movie.title}</h2>
              {episode && <p className="text-brand-400 text-xs mt-0.5">S{episode.season_number} E{episode.episode_number} — {episode.title}</p>}
              {movie.description && <p className="text-neutral-500 text-xs mt-1 line-clamp-2 max-w-2xl">{movie.description}</p>}
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              {prevEpisode && (
                <Link to={`/watch/${movie.id}?ep=${prevEpisode.id}`} className="px-3 py-1.5 bg-surface-700 hover:bg-surface-600 border border-surface-500 text-neutral-300 text-xs rounded-lg flex items-center gap-1">
                  <SkipBack size={12} />Prev
                </Link>
              )}
              {nextEpisode && (
                <Link to={`/watch/${movie.id}?ep=${nextEpisode.id}`} className="px-3 py-1.5 bg-brand-500 hover:bg-brand-400 text-white text-xs font-semibold rounded-lg flex items-center gap-1">
                  Next<SkipForward size={12} />
                </Link>
              )}
              <Link to={`/movie/${movie.id}`} className="px-3 py-1.5 bg-surface-700 hover:bg-surface-600 border border-surface-500 text-neutral-300 text-xs rounded-lg">
                Details
              </Link>
            </div>
          </div>

          {/* Episode strip */}
          {movie.type === 'series' && allEpisodes.length > 0 && (
            <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1">
              {allEpisodes.map((ep) => (
                <Link key={ep.id} to={`/watch/${movie.id}?ep=${ep.id}`}
                  className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${ep.id === episode?.id ? 'bg-brand-500 text-white' : 'bg-surface-700 text-neutral-400 hover:text-white hover:bg-surface-600'}`}>
                  E{ep.episode_number}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
