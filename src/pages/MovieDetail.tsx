import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Play, Plus, Check, Star, Clock, Calendar, Globe, ChevronDown, ChevronUp } from 'lucide-react';
import { useQuery, useMutation } from 'convex/react';
import { useConvexAuth } from 'convex/react';
import { api } from '@convex/_generated/api';
import type { Id } from '@convex/_generated/dataModel';
import type { Movie, Episode } from '../types';
import { MovieSlider } from '../components/MovieSlider/MovieSlider';
import { useAppStore } from '../store/appStore';
import { useWatchlist } from '../hooks/useWatchlist';
import { useTranslation } from '../hooks/useTranslation';

function toMovie(doc: any): Movie {
  return { ...doc, id: doc._id, created_at: new Date(doc._creationTime).toISOString(), updated_at: new Date(doc._creationTime).toISOString() };
}
function toEpisode(doc: any): Episode {
  return { ...doc, id: doc._id, movie_id: doc.movie_id, created_at: new Date(doc._creationTime).toISOString() };
}

export function MovieDetail() {
  const { id } = useParams<{ id: string }>();
  const [activeSeason, setActiveSeason] = useState(1);
  const [expandedDesc, setExpandedDesc] = useState(false);
  const language = useAppStore((s) => s.language);
  const { isAuthenticated } = useConvexAuth();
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
    if (id) incrementViews({ id: id as Id<'movies'> });
  }, [id]);

  const loading = movieRaw === undefined;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }
  if (!movie) {
    return <div className="min-h-screen flex items-center justify-center text-neutral-500">Movie not found.</div>;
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

  return (
    <div className="animate-fade-in">
      <div className="relative" style={{ height: '420px' }}>
        {(movie.backdrop_url || movie.poster_url) && (
          <img src={movie.backdrop_url ?? movie.poster_url ?? ''} alt={title} className="absolute inset-0 w-full h-full object-cover" />
        )}
        <div className="absolute inset-0 bg-hero-gradient" />
        <div className="absolute inset-0 bg-hero-gradient-bottom" />
      </div>

      <div className="px-4 md:px-10 -mt-32 relative z-10 pb-12">
        <div className="flex gap-6 flex-wrap">
          <div className="w-36 md:w-48 flex-shrink-0 rounded-xl overflow-hidden shadow-card-hover border border-surface-500">
            {movie.poster_url ? (
              <img src={movie.poster_url} alt={title} className="w-full aspect-[2/3] object-cover" />
            ) : (
              <div className="w-full aspect-[2/3] bg-surface-600 flex items-center justify-center p-3">
                <span className="text-neutral-600 text-xs text-center">{title}</span>
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0 pt-32 md:pt-24">
            <div className="flex flex-wrap gap-2 mb-3">
              <span className="px-2 py-0.5 rounded bg-brand-500 text-white text-xs font-semibold uppercase">{movie.type}</span>
              {movie.genre?.slice(0, 3).map((g) => (
                <span key={g} className="px-2.5 py-0.5 rounded-full border border-neutral-600 text-neutral-300 text-xs">{g}</span>
              ))}
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-3 text-shadow-lg">{title}</h1>
            <div className="flex flex-wrap items-center gap-4 mb-4 text-sm">
              {movie.rating && movie.rating > 0 && (
                <span className="flex items-center gap-1.5 text-warning-400"><Star size={14} fill="currentColor" /><span className="font-semibold">{movie.rating}</span></span>
              )}
              {movie.release_year && <span className="flex items-center gap-1.5 text-neutral-400"><Calendar size={14} />{movie.release_year}</span>}
              {movie.duration_minutes && (
                <span className="flex items-center gap-1.5 text-neutral-400"><Clock size={14} />{Math.floor(movie.duration_minutes / 60)}h {movie.duration_minutes % 60}m</span>
              )}
              {movie.language && <span className="flex items-center gap-1.5 text-neutral-400"><Globe size={14} />{movie.language.toUpperCase()}</span>}
            </div>
            {description && (
              <div className="mb-5 max-w-2xl">
                <p className={`text-neutral-300 text-sm leading-relaxed ${!expandedDesc ? 'line-clamp-3' : ''}`}>{description}</p>
                {description.length > 200 && (
                  <button onClick={() => setExpandedDesc((v) => !v)} className="flex items-center gap-1 text-brand-400 text-xs mt-1.5 hover:text-brand-300">
                    {expandedDesc ? <><ChevronUp size={14} /> Show less</> : <><ChevronDown size={14} /> Show more</>}
                  </button>
                )}
              </div>
            )}
            <div className="flex gap-3 flex-wrap">
              <Link to={`/watch/${movie.id}`}
                className="flex items-center gap-2 px-6 py-3 bg-brand-500 hover:bg-brand-400 text-white font-semibold rounded-lg transition-all shadow-glow hover:shadow-glow-lg">
                <Play size={18} fill="white" />{t.movie.watch}
              </Link>
              {isAuthenticated && (
                <button
                  onClick={async () => { if (inList) await removeFromWatchlist(movie.id); else await addToWatchlist(movie.id); }}
                  className="flex items-center gap-2 px-5 py-3 bg-surface-600 hover:bg-surface-500 border border-neutral-600 text-white font-medium rounded-lg transition-all">
                  {inList ? <Check size={18} className="text-brand-400" /> : <Plus size={18} />}
                  {inList ? t.movie.removeFromList : t.movie.addToList}
                </button>
              )}
            </div>
          </div>
        </div>

        {movie.type === 'series' && episodes.length > 0 && (
          <div className="mt-10">
            <h2 className="text-xl font-bold text-white mb-4">{t.movie.seasons}</h2>
            {seasons.length > 1 && (
              <div className="flex gap-2 mb-4">
                {seasons.map((s) => (
                  <button key={s} onClick={() => setActiveSeason(s)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeSeason === s ? 'bg-brand-500 text-white shadow-glow' : 'bg-surface-700 text-neutral-400 hover:text-white'}`}>
                    {t.movie.season} {s}
                  </button>
                ))}
              </div>
            )}
            <div className="space-y-3">
              {seasonEpisodes.map((ep) => (
                <Link key={ep.id} to={`/watch/${movie.id}?ep=${ep.id}`}
                  className="flex items-center gap-4 p-4 bg-surface-800 hover:bg-surface-700 rounded-xl border border-surface-600 transition-all group">
                  <div className="w-10 h-10 rounded-lg bg-brand-500/20 border border-brand-500/30 flex items-center justify-center flex-shrink-0 group-hover:bg-brand-500 transition-colors">
                    <Play size={16} className="text-brand-400 group-hover:text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium">E{ep.episode_number} — {ep.title}</p>
                    {ep.description && <p className="text-neutral-500 text-xs line-clamp-1 mt-0.5">{ep.description}</p>}
                  </div>
                  {ep.duration_minutes && <span className="text-neutral-500 text-xs flex-shrink-0">{ep.duration_minutes}m</span>}
                </Link>
              ))}
            </div>
          </div>
        )}

        {related.length > 0 && (
          <div className="mt-10">
            <MovieSlider title={t.movie.relatedMovies} movies={related} />
          </div>
        )}
      </div>
    </div>
  );
}
