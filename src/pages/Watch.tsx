import { useEffect, useRef, useState, useCallback } from 'react';
import { useParams, useSearchParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Volume2, VolumeX, Maximize, Minimize, Play, Pause } from 'lucide-react';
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

export function Watch() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const epId = searchParams.get('ep');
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
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const controlsTimerRef = useRef<ReturnType<typeof setTimeout>>();
  const { isAuthenticated } = useConvexAuth();
  const t = useTranslation();
  const navigate = useNavigate();
  const { progress: savedProgress, saveProgress } = useWatchHistory(id);

  const movieRaw = useQuery(api.movies.getById, id ? { id: id as Id<'movies'> } : 'skip');
  const episodeRaw = useQuery(api.episodes.getById, epId ? { id: epId as Id<'episodes'> } : 'skip');
  const prerollAdRaw = useQuery(api.advertisements.getActivePreroll);

  const movie = movieRaw ? toMovie(movieRaw) : null;
  const episode = episodeRaw ? toEpisode(episodeRaw) : null;
  const prerollAd = prerollAdRaw as Advertisement | null | undefined;

  const loading = movieRaw === undefined;

  // Setup ad on load
  useEffect(() => {
    if (prerollAd) {
      setAdPlaying(true);
      setAdTimer(prerollAd.skip_after_seconds);
    }
  }, [prerollAd?._id]);

  useEffect(() => {
    if (!adPlaying || adTimer <= 0) return;
    const interval = setInterval(() => {
      setAdTimer((v) => {
        if (v <= 1) { setAdSkippable(true); clearInterval(interval); return 0; }
        return v - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [adPlaying]);

  const getVideoSource = useCallback(() => {
    const target = episode ?? movie;
    if (!target?.bunny_video_id || !target.bunny_library_id) return null;
    return { videoId: target.bunny_video_id, libraryId: target.bunny_library_id };
  }, [movie, episode]);

  useEffect(() => {
    if (adPlaying || loading) return;
    const src = getVideoSource();
    if (!src) return;
    const video = videoRef.current;
    if (!video) return;
    const hlsUrl = getBunnyHLSUrl(src.libraryId, src.videoId);
    if (Hls.isSupported()) {
      const hls = new Hls({ enableWorker: true });
      hlsRef.current = hls;
      hls.loadSource(hlsUrl);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        if (savedProgress > 10) video.currentTime = savedProgress;
        video.play().catch(() => {});
      });
      hls.on(Hls.Events.ERROR, (_, data) => { if (data.fatal) setUseIframe(true); });
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = hlsUrl;
      video.addEventListener('loadedmetadata', () => {
        if (savedProgress > 10) video.currentTime = savedProgress;
        video.play().catch(() => {});
      });
    } else {
      setUseIframe(true);
    }
    return () => { hlsRef.current?.destroy(); hlsRef.current = null; };
  }, [adPlaying, loading, getVideoSource, savedProgress]);

  useEffect(() => {
    if (!isAuthenticated || adPlaying) return;
    const interval = setInterval(() => {
      const video = videoRef.current;
      if (video && video.currentTime > 0) saveProgress(Math.floor(video.currentTime));
    }, 10000);
    return () => clearInterval(interval);
  }, [isAuthenticated, adPlaying, saveProgress]);

  const resetControlsTimer = () => {
    setShowControls(true);
    clearTimeout(controlsTimerRef.current);
    controlsTimerRef.current = setTimeout(() => setShowControls(false), 3000);
  };

  const togglePlay = () => { const v = videoRef.current; if (v) { if (v.paused) v.play(); else v.pause(); } };
  const toggleMute = () => { const v = videoRef.current; if (v) { v.muted = !v.muted; setMuted(v.muted); } };
  const toggleFullscreen = () => {
    const el = containerRef.current; if (!el) return;
    if (!document.fullscreenElement) { el.requestFullscreen(); setFullscreen(true); }
    else { document.exitFullscreen(); setFullscreen(false); }
  };

  const fmt = (s: number) => { const m = Math.floor(s / 60); const sec = Math.floor(s % 60); return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`; };
  const src = getVideoSource();
  const iframeUrl = src ? getBunnyStreamUrl(src.libraryId, src.videoId) : null;

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }
  if (!movie) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-neutral-400">
        Content not found. <button onClick={() => navigate(-1)} className="text-brand-400 ml-2">Go back</button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black flex flex-col">
      <div className="flex items-center gap-3 px-4 py-3 bg-surface-900/90 backdrop-blur-sm border-b border-surface-700">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-neutral-400 hover:text-white transition-colors text-sm">
          <ArrowLeft size={18} />{t.common.back}
        </button>
        <h1 className="text-white font-medium text-sm ml-2 truncate">{movie.title}</h1>
        {episode && <span className="text-neutral-500 text-sm">— E{episode.episode_number}: {episode.title}</span>}
      </div>

      <div className="flex-1 flex items-center justify-center bg-black">
        <div ref={containerRef} className="relative w-full max-w-6xl mx-auto" style={{ aspectRatio: '16/9' }}
          onMouseMove={resetControlsTimer} onClick={!adPlaying ? togglePlay : undefined}>

          {adPlaying && prerollAd && (
            <div className="absolute inset-0 z-20 bg-black">
              {prerollAd.media_url ? (
                <video src={prerollAd.media_url} className="w-full h-full object-contain" autoPlay onEnded={() => setAdPlaying(false)} />
              ) : (
                <div className="w-full h-full bg-surface-800 flex items-center justify-center">
                  <div className="text-center">
                    <p className="text-neutral-400 text-sm mb-2">Advertisement</p>
                    <p className="text-white font-medium">{prerollAd.title}</p>
                    {prerollAd.click_url && (
                      <a href={prerollAd.click_url} target="_blank" rel="noopener noreferrer" className="text-brand-400 text-sm mt-2 inline-block">Learn more →</a>
                    )}
                  </div>
                </div>
              )}
              <div className="absolute top-4 left-4 bg-black/60 px-3 py-1.5 rounded-lg text-sm text-neutral-300">
                <span className="text-brand-400 font-medium">{t.player.adPlaying}</span>
              </div>
              <div className="absolute bottom-4 right-4">
                {adSkippable ? (
                  <button onClick={(e) => { e.stopPropagation(); setAdPlaying(false); }}
                    className="px-4 py-2 bg-brand-500 hover:bg-brand-400 text-white text-sm font-semibold rounded-lg transition-all shadow-glow">
                    {t.player.skipAd} →
                  </button>
                ) : (
                  <div className="px-4 py-2 bg-black/60 text-neutral-300 text-sm rounded-lg">{t.player.skipIn} {adTimer}{t.player.seconds}</div>
                )}
              </div>
            </div>
          )}

          {!adPlaying && (
            <>
              {(useIframe || !src) ? (
                iframeUrl ? (
                  <iframe src={iframeUrl} className="w-full h-full border-none" allow="autoplay; fullscreen" allowFullScreen />
                ) : (
                  <div className="w-full h-full bg-surface-800 flex items-center justify-center">
                    <p className="text-neutral-400">No video source configured. Please add a Bunny Stream video ID in admin.</p>
                  </div>
                )
              ) : (
                <>
                  <video ref={videoRef} className="w-full h-full bg-black cursor-pointer"
                    onTimeUpdate={() => { const v = videoRef.current; if (v) setCurrentTime(v.currentTime); }}
                    onDurationChange={() => { const v = videoRef.current; if (v) setDuration(v.duration); }}
                    onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
                    onError={() => setUseIframe(true)} />
                  <div className={`absolute inset-0 transition-opacity duration-300 ${showControls ? 'opacity-100' : 'opacity-0'}`} style={{ pointerEvents: showControls ? 'auto' : 'none' }}>
                    <div className="absolute top-0 left-0 right-0 h-16 bg-gradient-to-b from-black/60 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-black/80 to-transparent" />
                    <button className="absolute inset-0 flex items-center justify-center" onClick={(e) => { e.stopPropagation(); togglePlay(); }}>
                      <div className={`w-14 h-14 rounded-full bg-brand-500/80 flex items-center justify-center transition-all ${playing ? 'opacity-0 scale-75' : 'opacity-100 scale-100'}`}>
                        {playing ? <Pause size={24} className="text-white" /> : <Play size={24} className="text-white ml-1" />}
                      </div>
                    </button>
                    <div className="absolute bottom-0 left-0 right-0 px-4 pb-3" onClick={(e) => e.stopPropagation()}>
                      <input type="range" min={0} max={duration || 100} value={currentTime}
                        onChange={(e) => { const v = videoRef.current; if (v) { v.currentTime = Number(e.target.value); setCurrentTime(Number(e.target.value)); } }}
                        className="w-full mb-2 h-1 cursor-pointer rounded-full appearance-none"
                        style={{ background: `linear-gradient(to right, #f97316 ${(currentTime / (duration || 1)) * 100}%, #374151 ${(currentTime / (duration || 1)) * 100}%)` }} />
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <button onClick={togglePlay} className="text-white hover:text-brand-300 transition-colors">
                            {playing ? <Pause size={20} /> : <Play size={20} />}
                          </button>
                          <button onClick={toggleMute} className="text-white hover:text-brand-300 transition-colors">
                            {muted || volume === 0 ? <VolumeX size={20} /> : <Volume2 size={20} />}
                          </button>
                          <input type="range" min={0} max={1} step={0.05} value={muted ? 0 : volume}
                            onChange={(e) => { const v = videoRef.current; if (v) { v.volume = Number(e.target.value); setVolume(Number(e.target.value)); setMuted(Number(e.target.value) === 0); } }}
                            className="w-20 h-1 cursor-pointer rounded-full appearance-none"
                            style={{ background: `linear-gradient(to right, #f97316 ${(muted ? 0 : volume) * 100}%, #374151 ${(muted ? 0 : volume) * 100}%)` }} />
                          <span className="text-white text-xs font-mono">{fmt(currentTime)} / {fmt(duration)}</span>
                        </div>
                        <button onClick={toggleFullscreen} className="text-white hover:text-brand-300 transition-colors">
                          {fullscreen ? <Minimize size={20} /> : <Maximize size={20} />}
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </div>

      <div className="px-4 md:px-8 py-6 bg-surface-900 border-t border-surface-700">
        <div className="max-w-4xl mx-auto flex items-start justify-between gap-4">
          <div>
            <h2 className="text-white font-bold text-xl">{movie.title}</h2>
            {episode && <p className="text-brand-400 text-sm mt-1">Season {episode.season_number} · Episode {episode.episode_number} — {episode.title}</p>}
            {movie.description && <p className="text-neutral-400 text-sm mt-2 line-clamp-2 max-w-2xl">{movie.description}</p>}
          </div>
          <Link to={`/movie/${movie.id}`}
            className="flex-shrink-0 px-4 py-2 bg-surface-700 hover:bg-surface-600 text-neutral-300 hover:text-white text-sm font-medium rounded-lg transition-all border border-surface-500">
            Details
          </Link>
        </div>
      </div>
    </div>
  );
}
