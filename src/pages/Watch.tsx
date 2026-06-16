import { useEffect, useRef, useState, useCallback } from 'react';
import { useParams, useSearchParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Volume2, VolumeX, Maximize, Minimize,
  Play, Pause, Settings, SkipForward, SkipBack,
} from 'lucide-react';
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
  if (!isFinite(s)) return '00:00';
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = Math.floor(s % 60);
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

export function Watch() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const epId = searchParams.get('ep');
  const navigate = useNavigate();
  const t = useTranslation();
  const { isAuthenticated } = useConvexAuth();

  // Player state
  const [adPlaying, setAdPlaying] = useState(false);
  const [adTimer, setAdTimer] = useState(0);
  const [adSkippable, setAdSkippable] = useState(false);
  const [useIframe, setUseIframe] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [showControls, setShowControls] = useState(true);
  const [buffering, setBuffering] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const controlsTimerRef = useRef<ReturnType<typeof setTimeout>>();

  const { progress: savedProgress, saveProgress } = useWatchHistory(id);

  // Data
  const movieRaw = useQuery(api.movies.getById, id ? { id: id as Id<'movies'> } : 'skip');
  const episodeRaw = useQuery(api.episodes.getById, epId ? { id: epId as Id<'episodes'> } : 'skip');
  const allEpisodesRaw = useQuery(api.episodes.getByMovie, id ? { movie_id: id as Id<'movies'> } : 'skip');
  const prerollAdRaw = useQuery(api.advertisements.getActivePreroll);

  const movie = movieRaw ? toMovie(movieRaw) : null;
  const episode = episodeRaw ? toEpisode(episodeRaw) : null;
  const allEpisodes = (allEpisodesRaw ?? []).map(toEpisode);
  const prerollAd = prerollAdRaw as Advertisement | null | undefined;
  const loading = movieRaw === undefined;

  // ── Ad countdown ──────────────────────────────────────────────────────
  useEffect(() => {
    if (prerollAd && !adSkippable) {
      setAdPlaying(true);
      setAdTimer(prerollAd.skip_after_seconds ?? 5);
    }
  }, [prerollAd?._id]);

  useEffect(() => {
    if (!adPlaying || adTimer <= 0) return;
    const t = setInterval(() => {
      setAdTimer((v) => {
        if (v <= 1) { setAdSkippable(true); clearInterval(t); return 0; }
        return v - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [adPlaying]);

  // ── Video source ──────────────────────────────────────────────────────
  const getVideoSource = useCallback(() => {
    const target = episode ?? movie;
    if (!target?.bunny_video_id || !target.bunny_library_id) return null;

    // Convex Storage direct video URL
    if (target.bunny_library_id === 'convex') {
      return { type: 'direct' as const, url: target.bunny_video_id };
    }

    // Bunny Stream HLS
    return { type: 'bunny' as const, videoId: target.bunny_video_id, libraryId: target.bunny_library_id };
  }, [movie, episode]);

  // ── HLS / Direct video setup ───────────────────────────────────────────
  useEffect(() => {
    if (adPlaying || loading) return;
    const src = getVideoSource();
    if (!src) return;
    const video = videoRef.current;
    if (!video) return;

    hlsRef.current?.destroy();
    hlsRef.current = null;

    // Direct MP4 (Convex Storage)
    if (src.type === 'direct') {
      video.src = src.url;
      video.addEventListener('loadedmetadata', () => {
        if (savedProgress > 10) video.currentTime = savedProgress;
        video.play().catch(() => {});
      }, { once: true });
      return;
    }

    const hlsUrl = getBunnyHLSUrl(src.libraryId, src.videoId);

    if (Hls.isSupported()) {
      const hls = new Hls({ enableWorker: true, startLevel: -1 });
      hlsRef.current = hls;
      hls.loadSource(hlsUrl);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        if (savedProgress > 10) video.currentTime = savedProgress;
        video.play().catch(() => {});
      });
      hls.on(Hls.Events.ERROR, (_, data) => {
        if (data.fatal) setUseIframe(true);
      });
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = hlsUrl;
      video.addEventListener('loadedmetadata', () => {
        if (savedProgress > 10) video.currentTime = savedProgress;
        video.play().catch(() => {});
      }, { once: true });
    } else {
      setUseIframe(true);
    }

    return () => { hlsRef.current?.destroy(); hlsRef.current = null; };
  }, [adPlaying, loading, getVideoSource, savedProgress]);

  // ── Auto-save progress ─────────────────────────────────────────────────
  useEffect(() => {
    if (!isAuthenticated || adPlaying) return;
    const interval = setInterval(() => {
      const video = videoRef.current;
      if (video && video.currentTime > 0) {
        saveProgress(Math.floor(video.currentTime));
      }
    }, 10000);
    return () => clearInterval(interval);
  }, [isAuthenticated, adPlaying, saveProgress]);

  // ── Controls auto-hide ─────────────────────────────────────────────────
  const resetControlsTimer = useCallback(() => {
    setShowControls(true);
    clearTimeout(controlsTimerRef.current);
    controlsTimerRef.current = setTimeout(() => {
      if (playing) setShowControls(false);
    }, 3000);
  }, [playing]);

  // ── Player actions ─────────────────────────────────────────────────────
  const togglePlay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) v.play();
    else v.pause();
  }, []);

  const toggleMute = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  }, []);

  const toggleFullscreen = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen();
      setFullscreen(true);
    } else {
      document.exitFullscreen();
      setFullscreen(false);
    }
  }, []);

  const seek = (seconds: number) => {
    const v = videoRef.current;
    if (v) v.currentTime = Math.max(0, Math.min(v.duration, v.currentTime + seconds));
  };

  const src = getVideoSource();
  const iframeUrl = src?.type === 'bunny' ? getBunnyStreamUrl(src.libraryId, src.videoId) : null;
  const hasBunnyVideo = !!src;

  // ── Next/prev episode ──────────────────────────────────────────────────
  const currentEpIdx = episode ? allEpisodes.findIndex((e) => e.id === episode.id) : -1;
  const nextEpisode = currentEpIdx >= 0 ? allEpisodes[currentEpIdx + 1] : null;
  const prevEpisode = currentEpIdx > 0 ? allEpisodes[currentEpIdx - 1] : null;

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-neutral-400 flex-col gap-3">
        <p>Content not found.</p>
        <button onClick={() => navigate(-1)} className="text-brand-400 text-sm hover:underline">Go back</button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black flex flex-col">
      {/* ── Top Bar ──────────────────────────────────────────────────── */}
      <div className="flex items-center gap-3 px-4 py-3 bg-surface-950/95 backdrop-blur-sm border-b border-surface-700/50 z-10">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-neutral-400 hover:text-white transition-colors text-sm"
        >
          <ArrowLeft size={18} />
          <span className="hidden sm:inline">{t.common.back}</span>
        </button>
        <div className="flex-1 min-w-0 ml-2">
          <h1 className="text-white font-semibold text-sm truncate">{movie.title}</h1>
          {episode && (
            <p className="text-neutral-500 text-xs truncate">
              S{episode.season_number} E{episode.episode_number} — {episode.title}
            </p>
          )}
        </div>
        {nextEpisode && (
          <Link
            to={`/watch/${movie.id}?ep=${nextEpisode.id}`}
            className="hidden sm:flex items-center gap-1.5 text-neutral-400 hover:text-white text-xs transition-colors"
          >
            <SkipForward size={14} />Next
          </Link>
        )}
        <Link
          to={`/movie/${movie.id}`}
          className="text-neutral-400 hover:text-white text-xs transition-colors"
        >
          Details
        </Link>
      </div>

      {/* ── Player ───────────────────────────────────────────────────── */}
      <div className="flex-1 flex items-center justify-center bg-black">
        <div
          ref={containerRef}
          className="relative w-full max-w-7xl mx-auto bg-black"
          style={{ aspectRatio: '16/9' }}
          onMouseMove={resetControlsTimer}
          onMouseLeave={() => playing && setShowControls(false)}
        >
          {/* ── Pre-roll Ad ─────────────────────────────────────────── */}
          {adPlaying && prerollAd && (
            <div className="absolute inset-0 z-30 bg-black flex flex-col">
              {prerollAd.media_url ? (
                <video
                  src={prerollAd.media_url}
                  className="w-full h-full object-contain"
                  autoPlay
                  muted={false}
                  onEnded={() => setAdPlaying(false)}
                />
              ) : prerollAd.image_url ? (
                <img src={prerollAd.image_url} alt={prerollAd.title} className="w-full h-full object-contain" />
              ) : (
                <div className="w-full h-full bg-surface-800 flex items-center justify-center">
                  <div className="text-center px-8">
                    <p className="text-neutral-400 text-sm mb-2">Advertisement</p>
                    <p className="text-white font-semibold text-lg">{prerollAd.title}</p>
                    {prerollAd.click_url && (
                      <a href={prerollAd.click_url} target="_blank" rel="noopener noreferrer"
                        className="text-brand-400 text-sm mt-3 inline-block hover:underline">
                        Learn more →
                      </a>
                    )}
                  </div>
                </div>
              )}

              {/* Ad badge */}
              <div className="absolute top-3 left-3 bg-black/70 backdrop-blur-sm px-3 py-1.5 rounded-lg">
                <span className="text-brand-400 text-xs font-semibold uppercase tracking-wide">Ad</span>
              </div>

              {/* Skip button */}
              <div className="absolute bottom-4 right-4">
                {adSkippable ? (
                  <button
                    onClick={() => setAdPlaying(false)}
                    className="flex items-center gap-2 px-5 py-2.5 bg-white text-black text-sm font-bold rounded-lg hover:bg-neutral-200 transition-all shadow-lg"
                  >
                    Skip Ad <SkipForward size={14} />
                  </button>
                ) : (
                  <div className="px-4 py-2 bg-black/70 backdrop-blur-sm text-neutral-300 text-sm rounded-lg border border-surface-600">
                    Skip in {adTimer}s
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── No Video Source Fallback ─────────────────────────────── */}
          {!adPlaying && !hasBunnyVideo && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-surface-900 gap-4 px-8 text-center">
              <div className="w-16 h-16 rounded-2xl bg-surface-700 flex items-center justify-center mb-2">
                <Play size={32} className="text-neutral-500 ml-1" />
              </div>
              <h3 className="text-white font-semibold text-lg">No Video Source</h3>
              <p className="text-neutral-400 text-sm max-w-sm">
                No Bunny Stream video is configured for this content yet.
                {movie.trailer_url && ' You can watch the trailer below.'}
              </p>
              {movie.trailer_url && (
                <a
                  href={movie.trailer_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-5 py-2.5 bg-brand-500 hover:bg-brand-400 text-white font-semibold rounded-xl transition-all shadow-glow text-sm"
                >
                  <Play size={15} fill="white" /> Watch Trailer on YouTube
                </a>
              )}
              <Link
                to={`/movie/${movie.id}`}
                className="text-neutral-500 hover:text-neutral-300 text-sm transition-colors"
              >
                ← Back to details
              </Link>
            </div>
          )}

          {/* ── Main Video / iFrame ──────────────────────────────────── */}
          {!adPlaying && hasBunnyVideo && (
            <>
              {useIframe ? (
                iframeUrl ? (
                  <iframe
                    src={iframeUrl}
                    className="w-full h-full border-none"
                    allow="autoplay; fullscreen"
                    allowFullScreen
                    title={movie.title}
                  />
                ) : null
              ) : (
                <>
                  {/* Video element */}
                  <video
                    ref={videoRef}
                    className="w-full h-full bg-black cursor-pointer"
                    onClick={togglePlay}
                    onDoubleClick={toggleFullscreen}
                    onTimeUpdate={() => {
                      const v = videoRef.current;
                      if (v) setCurrentTime(v.currentTime);
                    }}
                    onDurationChange={() => {
                      const v = videoRef.current;
                      if (v) setDuration(v.duration);
                    }}
                    onPlay={() => setPlaying(true)}
                    onPause={() => setPlaying(false)}
                    onWaiting={() => setBuffering(true)}
                    onCanPlay={() => setBuffering(false)}
                    onError={() => setUseIframe(true)}
                  />

                  {/* Buffering spinner */}
                  {buffering && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="w-12 h-12 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    </div>
                  )}

                  {/* Controls overlay */}
                  <div
                    className={`absolute inset-0 transition-opacity duration-300 ${showControls ? 'opacity-100' : 'opacity-0'}`}
                    style={{ pointerEvents: showControls ? 'auto' : 'none' }}
                  >
                    {/* Top gradient */}
                    <div className="absolute top-0 left-0 right-0 h-20 bg-gradient-to-b from-black/70 to-transparent pointer-events-none" />

                    {/* Bottom gradient */}
                    <div className="absolute bottom-0 left-0 right-0 h-28 bg-gradient-to-t from-black/90 to-transparent pointer-events-none" />

                    {/* Center play/pause indicator */}
                    <button
                      className="absolute inset-0 flex items-center justify-center"
                      onClick={togglePlay}
                    >
                      <div className={`w-16 h-16 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center transition-all duration-200 ${playing ? 'opacity-0 scale-75' : 'opacity-100 scale-100'}`}>
                        {playing
                          ? <Pause size={28} className="text-white" />
                          : <Play size={28} className="text-white ml-1" />
                        }
                      </div>
                    </button>

                    {/* Skip buttons */}
                    <button
                      className="absolute left-6 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-black/40 hover:bg-black/60 flex items-center justify-center text-white transition-all"
                      onClick={() => seek(-10)}
                    >
                      <SkipBack size={20} />
                    </button>
                    <button
                      className="absolute right-6 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-black/40 hover:bg-black/60 flex items-center justify-center text-white transition-all"
                      onClick={() => seek(10)}
                    >
                      <SkipForward size={20} />
                    </button>

                    {/* Bottom controls */}
                    <div
                      className="absolute bottom-0 left-0 right-0 px-4 pb-4 space-y-2"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {/* Progress bar */}
                      <input
                        type="range"
                        min={0}
                        max={duration || 100}
                        value={currentTime}
                        onChange={(e) => {
                          const v = videoRef.current;
                          const val = Number(e.target.value);
                          if (v) { v.currentTime = val; setCurrentTime(val); }
                        }}
                        className="w-full h-1.5 cursor-pointer rounded-full appearance-none accent-brand-500"
                        style={{
                          background: `linear-gradient(to right, #f97316 ${(currentTime / (duration || 1)) * 100}%, rgba(255,255,255,0.2) ${(currentTime / (duration || 1)) * 100}%)`,
                        }}
                      />

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <button onClick={togglePlay} className="text-white hover:text-brand-300 transition-colors">
                            {playing ? <Pause size={20} /> : <Play size={20} />}
                          </button>
                          <button onClick={toggleMute} className="text-white hover:text-brand-300 transition-colors">
                            {muted || volume === 0 ? <VolumeX size={20} /> : <Volume2 size={20} />}
                          </button>
                          <input
                            type="range" min={0} max={1} step={0.02} value={muted ? 0 : volume}
                            onChange={(e) => {
                              const v = videoRef.current;
                              const val = Number(e.target.value);
                              if (v) { v.volume = val; setVolume(val); setMuted(val === 0); }
                            }}
                            className="w-20 h-1 cursor-pointer rounded-full appearance-none accent-brand-500"
                            style={{
                              background: `linear-gradient(to right, #f97316 ${(muted ? 0 : volume) * 100}%, rgba(255,255,255,0.2) ${(muted ? 0 : volume) * 100}%)`,
                            }}
                          />
                          <span className="text-white text-xs font-mono tabular-nums">
                            {fmt(currentTime)} / {fmt(duration)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          {nextEpisode && (
                            <Link
                              to={`/watch/${movie.id}?ep=${nextEpisode.id}`}
                              className="text-neutral-400 hover:text-white text-xs flex items-center gap-1 transition-colors"
                            >
                              <SkipForward size={16} />Next
                            </Link>
                          )}
                          <button onClick={toggleFullscreen} className="text-white hover:text-brand-300 transition-colors">
                            {fullscreen ? <Minimize size={20} /> : <Maximize size={20} />}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </div>

      {/* ── Info Bar ─────────────────────────────────────────────────── */}
      <div className="px-4 md:px-8 py-5 bg-surface-950 border-t border-surface-700/50">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <h2 className="text-white font-bold text-lg truncate">{movie.title}</h2>
              {episode && (
                <p className="text-brand-400 text-sm mt-0.5">
                  Season {episode.season_number} · Episode {episode.episode_number} — {episode.title}
                </p>
              )}
              {movie.description && (
                <p className="text-neutral-500 text-xs mt-1.5 line-clamp-2 max-w-2xl">
                  {movie.description}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              {prevEpisode && (
                <Link
                  to={`/watch/${movie.id}?ep=${prevEpisode.id}`}
                  className="px-3 py-2 bg-surface-700 hover:bg-surface-600 border border-surface-500 text-neutral-300 hover:text-white text-xs font-medium rounded-lg transition-all flex items-center gap-1.5"
                >
                  <SkipBack size={13} />Prev
                </Link>
              )}
              {nextEpisode && (
                <Link
                  to={`/watch/${movie.id}?ep=${nextEpisode.id}`}
                  className="px-3 py-2 bg-brand-500 hover:bg-brand-400 text-white text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5"
                >
                  Next<SkipForward size={13} />
                </Link>
              )}
              <Link
                to={`/movie/${movie.id}`}
                className="px-3 py-2 bg-surface-700 hover:bg-surface-600 border border-surface-500 text-neutral-300 hover:text-white text-xs font-medium rounded-lg transition-all"
              >
                Details
              </Link>
            </div>
          </div>

          {/* Episode list for series */}
          {movie.type === 'series' && allEpisodes.length > 0 && (
            <div className="mt-4">
              <p className="text-neutral-500 text-xs font-medium mb-2 uppercase tracking-wide">Episodes</p>
              <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                {allEpisodes.map((ep) => (
                  <Link
                    key={ep.id}
                    to={`/watch/${movie.id}?ep=${ep.id}`}
                    className={`flex-shrink-0 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                      ep.id === episode?.id
                        ? 'bg-brand-500 text-white'
                        : 'bg-surface-700 text-neutral-400 hover:text-white hover:bg-surface-600'
                    }`}
                  >
                    E{ep.episode_number}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
