import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Play, Plus, Check, Clock, Info } from 'lucide-react';
import type { Movie } from '../../types';
import { useAppStore } from '../../store/appStore';
import { useTranslation } from '../../hooks/useTranslation';
import { useWatchlist } from '../../hooks/useWatchlist';
import { useAuthStore } from '../../store/authStore';

export function HeroBanner({ movie }: { movie: Movie }) {
  const [imgError, setImgError] = useState(false);
  const { profile } = useAuthStore();
  const { isInWatchlist, addToWatchlist, removeFromWatchlist } = useWatchlist();
  const t = useTranslation();
  const language = useAppStore((s) => s.language);
  const title = (language === 'fr' && movie.title_fr) || (language === 'rw' && movie.title_rw) || (language === 'sw' && movie.title_sw) || movie.title;
  const description = (language === 'fr' && movie.description_fr) || (language === 'rw' && movie.description_rw) || (language === 'sw' && movie.description_sw) || movie.description;
  const inList = isInWatchlist(movie.id);
  const backdropUrl = !imgError && (movie.backdrop_url || movie.poster_url);

  return (
    <div className="relative w-full z-0" style={{ height: 'min(520px, 65vw)', minHeight: '320px' }}>
      {backdropUrl ? (
        <img src={backdropUrl} alt={title} className="absolute inset-0 w-full h-full object-cover" onError={() => setImgError(true)} />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-surface-700 to-surface-900" />
      )}
      <div className="absolute inset-0 bg-hero-gradient" />
      <div className="absolute inset-0 bg-hero-gradient-bottom" />

      <div className="absolute inset-0 flex flex-col justify-end pb-8 px-6 md:px-10 max-w-2xl z-10">
        {movie.genre && movie.genre.length > 0 && (
          <div className="flex gap-2 mb-3">
            {movie.genre.slice(0, 3).map((g) => (
              <span key={g} className="px-2.5 py-1 rounded-full bg-brand-500/20 border border-brand-500/40 text-brand-400 text-xs font-medium">{g}</span>
            ))}
          </div>
        )}
        <h1 className="text-white font-bold text-shadow-lg mb-3 leading-tight" style={{ fontSize: 'clamp(1.8rem, 5vw, 3.5rem)' }}>{title}</h1>
        <div className="flex items-center gap-3 mb-4 flex-wrap">
          {movie.duration_minutes && (
            <span className="flex items-center gap-1.5 text-neutral-300 text-sm">
              <Clock size={14} />
              {`${Math.floor(movie.duration_minutes / 60)}h ${movie.duration_minutes % 60}m`}
            </span>
          )}
          {movie.release_year && <span className="text-neutral-300 text-sm">{movie.release_year}</span>}
          {movie.language && (
            <span className="px-2 py-0.5 rounded bg-brand-500 text-white text-xs font-semibold uppercase">{movie.language}</span>
          )}
          {movie.rating && movie.rating > 0 && <span className="text-warning-400 text-sm font-medium">★ {movie.rating}</span>}
        </div>
        {description && (
          <p className="text-neutral-300 text-sm leading-relaxed mb-5 line-clamp-3 max-w-md text-shadow">{description}</p>
        )}
        <div className="flex items-center gap-3 flex-wrap">
          <Link to={`/watch/${movie.id}`} className="flex items-center gap-2 px-6 py-3 bg-brand-500 hover:bg-brand-400 text-white font-semibold rounded-lg transition-all shadow-glow hover:shadow-glow-lg">
            <Play size={18} fill="white" />{t.movie.watch}
          </Link>
          {profile && (
            <button onClick={async () => { if (inList) await removeFromWatchlist(movie.id); else await addToWatchlist(movie.id); }}
              className="flex items-center gap-2 px-5 py-3 bg-surface-600/80 hover:bg-surface-500 border border-neutral-600 text-white font-medium rounded-lg transition-all backdrop-blur-sm">
              {inList ? <Check size={18} className="text-brand-400" /> : <Plus size={18} />}
              {inList ? t.movie.removeFromList : t.movie.addToList}
            </button>
          )}
          <Link to={`/movie/${movie.id}`} className="flex items-center gap-2 px-4 py-3 bg-surface-600/60 hover:bg-surface-500/80 border border-neutral-700 text-white font-medium rounded-lg transition-all backdrop-blur-sm">
            <Info size={18} />
          </Link>
        </div>
      </div>
    </div>
  );
}
