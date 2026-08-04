import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Play, Plus, Check, Star, Clock, Calendar, Globe,
  ChevronDown, ChevronUp, Share2, BookmarkPlus, BookmarkCheck, ArrowLeft,
} from 'lucide-react';
import { useQuery, useMutation } from 'convex/react';
import { api } from '@convex/_generated/api';
import type { Id } from '@convex/_generated/dataModel';
import type { Movie, Episode } from '../types';
import { MovieSlider } from '../components/MovieSlider/MovieSlider';
import { SkeletonCard } from '../components/Skeleton/Skeleton';
import { useAppStore } from '../store/appStore';
import { useWatchlist } from '../hooks/useWatchlist';
import { useTranslation } from '../hooks/useTranslation';
import { useAuth } from '../hooks/useAuth';

function toMovie(doc: any): Movie {
  return { ...doc, id: doc._id, created_at: new Date(doc._creationTime).toISOString(), updated_at: new Date(doc._creationTime).toISOString() };
}
function toEpisode(doc: any): Episode {
  return { ...doc, id: doc._id, movie_id: doc.movie_id, created_at: new Date(doc._creationTime).toISOString() };
}

export function MovieDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [activeSeason, setActiveSeason] = useState(1);
  const [expandedDesc, setExpandedDesc] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [posterError, setPosterError] = useState(false);
  const [showTrailer, setShowTrailer] = useState(false);
  const [copied, setCopied] = useState(false);
  const language = useAppStore((s) => s.language);
  const { isAuthenticated } = useAuth();
  const { isInWatchlist, addToWatchlist, removeFromWatchlist } = useWatchlist();
  const t = useTranslation();
  const incrementViews = useMutation(api.movies.incrementViews);

  const movieRaw = useQuery(api.movies.getById, id ? { id: id as Id<'movies'> } : 'skip');
  const episodesRaw = useQuery(api.episodes.getByMovie, id ? { movie_id: id as Id<'movies'> } : 'skip');
  const movie = movieRaw ? toMovie(movieRaw) : null;
  const episodes = (episodesRaw ?? []).map(toEpisode);

  const relatedRaw = useQuery(
    api.movies.getRelated,
    movie && movie.genre?.length ? { id: id as Id<'movies'>, genre: movie.genre[0], limit: 8 } : 'skip'
  );
  const related = (relatedRaw ?? []).map(toMovie);

  useEffect(() => {
    if (id) incrementViews({ id: id as Id<'movies'> }).catch(() => {});
  }, [id]);

  const loading = movieRaw === undefined;

  if (loading) {
    return (
      <div className="animate-fade-in">
        <div className="h-[500px] bg-surface-800 animate-pulse" />
        <div className="px-4 md:px-10 py-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <p className="text-neutral-400 text-lg">Movie not found.</p>
        <button onClick={() => navigate(-1)} className="px-4 py-2 bg-brand-500 text-white rounded-lg text-sm">Go back</button>
      </div>
    );
  }

  const title =
    (language === 'fr' && movie.title_fr) ||
    (language === 'rw' && movie.title_rw) ||
    (language === 'sw' && movie.title_sw) ||
    movie.title;

  const description =
    (language === 'fr' && movie.description_fr) ||
    (language === 'rw' && movie.description_rw) ||
    (language === 'sw' && movie.description_sw) ||
    movie.description;

  const inList = isInWatchlist(movie.id);
  const seasons = [...new Set(episodes.map((e) => e.season_number))].sort();
  const seasonEpisodes = episodes.filter((e) => e.season_number === activeSeason);
  const backdropUrl = !imgError ? (movie.backdrop_url ?? movie.poster_url) : movie.poster_url;

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  // Update OG meta tags dynamically for social sharing
  useEffect(() => {
    if (!movie) return;
    const ogTitle = document.querySelector('meta[property="og:title"]');
    const ogDesc = document.querySelector('meta[property="og:description"]');
    const ogImage = document.querySelector('meta[property="og:image"]');
    const ogUrl = document.querySelector('meta[property="og:url"]');
    const twTitle = document.querySelector('meta[name="twitter:title"]');
    const twDesc = document.querySelector('meta[name="twitter:description"]');
    const twImage = document.querySelector('meta[name="twitter:image"]');
    const img = movie.poster_url ?? movie.backdrop_url ?? '';
    const desc = movie.description ?? `Watch ${movie.title} on Streamoova`;
    if (ogTitle) ogTitle.setAttribute('content', movie.title);
    if (ogDesc) ogDesc.setAttribute('content', desc);
    if (ogImage) ogImage.setAttribute('content', img);
    if (ogUrl) ogUrl.setAttribute('content', window.location.href);
    if (twTitle) twTitle.setAttribute('content', movie.title);
    if (twDesc) twDesc.setAttribute('content', desc);
    if (twImage) twImage.setAttribute('content', img);
    document.title = `${movie.title} — Streamoova`;
    return () => { document.title = 'Streamoova'; };
  }, [movie]);

  // Extract YouTube video ID for embed
  const getYoutubeId = (url?: string | null) => {
    if (!url) return null;
    const m = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/);
    return m?.[1] ?? null;
  };
  const trailerYtId = getYoutubeId(movie.trailer_url);

  return (
    <div className="animate-fade-in min-h-screen">
      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="fixed top-20 md:top-16 left-4 md:left-10 z-20 flex items-center gap-2 px-4 py-2.5 bg-surface-800/95 hover:bg-surface-700 border border-surface-600 text-white rounded-xl transition-all backdrop-blur-sm shadow-lg text-sm font-medium"
      >
        <ArrowLeft size={16} />
        Back
      </button>

      {/* ── Hero Backdrop ────────────────────────────────────────────── */}
      <div className="relative w-full" style={{ height: 'clamp(320px, 55vw, 560px)' }}>
        {backdropUrl && !imgError ? (
          <img
            src={backdropUrl}
            alt={title}
            className="absolute inset-0 w-full h-full object-cover object-top"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-surface-700 to-surface-900" />
        )}
        {/* Gradients */}
        <div className="absolute inset-0 bg-gradient-to-t from-surface-900 via-surface-900/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-surface-900/80 via-transparent to-transparent" />

        {/* Trailer overlay */}
        {showTrailer && trailerYtId && (
          <div className="absolute inset-0 z-10 bg-black">
            <iframe
              src={`https://www.youtube.com/embed/${trailerYtId}?autoplay=1`}
              className="w-full h-full border-none"
              allow="autoplay; fullscreen"
              allowFullScreen
            />
            <button
              onClick={() => setShowTrailer(false)}
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-black transition-colors text-xl font-bold z-20"
            >
              ✕
            </button>
          </div>
        )}
      </div>

      {/* ── Main Content ─────────────────────────────────────────────── */}
      <div className="px-4 md:px-10 -mt-48 relative z-10 pb-16">
        <div className="flex gap-6 lg:gap-10 flex-col md:flex-row">

          {/* Poster */}
          <div className="w-40 md:w-52 lg:w-60 flex-shrink-0 rounded-2xl overflow-hidden shadow-2xl border border-surface-500/50 self-start">
            {movie.poster_url && !posterError ? (
              <img
                src={movie.poster_url}
                alt={title}
                className="w-full aspect-[2/3] object-cover"
                onError={() => setPosterError(true)}
              />
            ) : (
              <div className="w-full aspect-[2/3] bg-surface-700 flex items-center justify-center p-4">
                <span className="text-neutral-500 text-xs text-center font-medium">{title}</span>
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0 md:pt-24">
            {/* Badges */}
            <div className="flex flex-wrap gap-2 mb-3">
              <span className="px-2.5 py-1 rounded-lg bg-brand-500 text-white text-xs font-bold uppercase tracking-wide">
                {movie.type === 'series' ? 'Series' : 'Movie'}
              </span>
              {movie.genre?.slice(0, 3).map((g) => (
                <span key={g} className="px-2.5 py-1 rounded-lg border border-surface-500 text-neutral-300 text-xs font-medium">
                  {g}
                </span>
              ))}
            </div>

            {/* Title */}
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4 leading-tight">
              {title}
            </h1>

            {/* Meta row */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mb-5 text-sm">
              {movie.rating && movie.rating > 0 && (
                <div className="flex items-center gap-1.5 bg-warning-500/15 border border-warning-500/30 px-2.5 py-1 rounded-lg">
                  <Star size={13} className="text-warning-400 fill-warning-400" />
                  <span className="text-warning-300 font-bold">{movie.rating}</span>
                </div>
              )}
              {movie.release_year && (
                <span className="flex items-center gap-1.5 text-neutral-400">
                  <Calendar size={13} />{movie.release_year}
                </span>
              )}
              {movie.duration_minutes && (
                <span className="flex items-center gap-1.5 text-neutral-400">
                  <Clock size={13} />
                  {Math.floor(movie.duration_minutes / 60)}h {movie.duration_minutes % 60}m
                </span>
              )}
              {movie.language && (
                <span className="flex items-center gap-1.5 text-neutral-400">
                  <Globe size={13} />{movie.language.toUpperCase()}
                </span>
              )}
              {movie.views_count !== undefined && movie.views_count > 0 && (
                <span className="text-neutral-500 text-xs">{movie.views_count.toLocaleString()} views</span>
              )}
            </div>

            {/* Description */}
            {description && (
              <div className="mb-6 max-w-2xl">
                <p className={`text-neutral-300 text-sm leading-relaxed ${!expandedDesc ? 'line-clamp-4' : ''}`}>
                  {description}
                </p>
                {description.length > 180 && (
                  <button
                    onClick={() => setExpandedDesc((v) => !v)}
                    className="flex items-center gap-1 text-brand-400 hover:text-brand-300 text-xs mt-2 transition-colors"
                  >
                    {expandedDesc ? <><ChevronUp size={13} />Show less</> : <><ChevronDown size={13} />Show more</>}
                  </button>
                )}
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-3">
              {/* Watch button */}
              {movie.type === 'movie' ? (
                <Link
                  to={`/watch/${movie.id}`}
                  className="flex items-center gap-2 px-7 py-3.5 bg-brand-500 hover:bg-brand-400 text-white font-bold rounded-xl transition-all shadow-glow hover:shadow-glow-lg text-sm"
                >
                  <Play size={18} fill="white" />
                  {t.movie.watch}
                </Link>
              ) : episodes.length > 0 ? (
                <Link
                  to={`/watch/${movie.id}?ep=${episodes[0].id}`}
                  className="flex items-center gap-2 px-7 py-3.5 bg-brand-500 hover:bg-brand-400 text-white font-bold rounded-xl transition-all shadow-glow hover:shadow-glow-lg text-sm"
                >
                  <Play size={18} fill="white" />
                  Play S1 E1
                </Link>
              ) : null}

              {/* Trailer button */}
              {trailerYtId && (
                <button
                  onClick={() => setShowTrailer(true)}
                  className="flex items-center gap-2 px-5 py-3.5 bg-surface-700 hover:bg-surface-600 border border-surface-500 text-white font-medium rounded-xl transition-all text-sm"
                >
                  <Play size={16} className="text-brand-400" />
                  Trailer
                </button>
              )}

              {/* Watchlist button */}
              {isAuthenticated && (
                <button
                  onClick={async () => {
                    if (inList) await removeFromWatchlist(movie.id);
                    else await addToWatchlist(movie.id);
                  }}
                  className={`flex items-center gap-2 px-5 py-3.5 border font-medium rounded-xl transition-all text-sm ${
                    inList
                      ? 'bg-brand-500/15 border-brand-500/40 text-brand-300 hover:bg-brand-500/25'
                      : 'bg-surface-700 hover:bg-surface-600 border-surface-500 text-white'
                  }`}
                >
                  {inList ? <BookmarkCheck size={16} className="text-brand-400" /> : <BookmarkPlus size={16} />}
                  {inList ? t.movie.removeFromList : t.movie.addToList}
                </button>
              )}

              {/* Share button */}
              <button
                onClick={handleShare}
                className="flex items-center gap-2 px-4 py-3.5 bg-surface-700 hover:bg-surface-600 border border-surface-500 text-white rounded-xl transition-all text-sm"
              >
                <Share2 size={15} />
                {copied ? 'Copied!' : 'Share'}
              </button>


            </div>
          </div>
        </div>

        {/* ── Episodes Section ────────────────────────────────────────── */}
        {movie.type === 'series' && (
          <div className="mt-12">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-bold text-white">{t.movie.seasons}</h2>
              {seasons.length > 1 && (
                <div className="flex gap-2">
                  {seasons.map((s) => (
                    <button
                      key={s}
                      onClick={() => setActiveSeason(s)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                        activeSeason === s
                          ? 'bg-brand-500 text-white shadow-glow'
                          : 'bg-surface-700 text-neutral-400 hover:text-white hover:bg-surface-600'
                      }`}
                    >
                      {t.movie.season} {s}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {episodes.length === 0 ? (
              <div className="p-8 bg-surface-800 rounded-2xl border border-surface-600 text-center text-neutral-500">
                No episodes available yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {seasonEpisodes.map((ep) => (
                  <Link
                    key={ep.id}
                    to={`/watch/${movie.id}?ep=${ep.id}`}
                    className="group bg-surface-800 hover:bg-surface-750 rounded-xl border border-surface-600 hover:border-brand-500/40 transition-all overflow-hidden"
                  >
                    {/* Thumbnail */}
                    <div className="relative aspect-video bg-surface-700 overflow-hidden">
                      {ep.thumbnail_url ? (
                        <img src={ep.thumbnail_url} alt={ep.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-surface-600 to-surface-800 flex items-center justify-center">
                          <span className="text-neutral-400 text-3xl font-bold opacity-30">E{ep.episode_number}</span>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <div className="w-12 h-12 rounded-full bg-brand-500 flex items-center justify-center shadow-glow">
                          <Play size={20} className="text-white ml-0.5" fill="white" />
                        </div>
                      </div>
                      <div className="absolute top-2 left-2 px-2 py-0.5 bg-black/70 rounded text-white text-xs font-bold">
                        E{ep.episode_number}
                      </div>
                      {ep.duration_minutes && (
                        <div className="absolute bottom-2 right-2 px-2 py-0.5 bg-black/70 rounded text-white text-xs">
                          {ep.duration_minutes}m
                        </div>
                      )}
                    </div>
                    {/* Info */}
                    <div className="p-3">
                      <p className="text-white text-sm font-semibold group-hover:text-brand-300 transition-colors line-clamp-1">
                        {ep.title}
                      </p>
                      {ep.description && (
                        <p className="text-neutral-500 text-xs line-clamp-2 mt-1 leading-relaxed">{ep.description}</p>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── Related Content ─────────────────────────────────────────── */}
        {related.length > 0 && (
          <div className="mt-12">
            <MovieSlider title={t.movie.relatedMovies} movies={related} />
          </div>
        )}
      </div>
    </div>
  );
}
