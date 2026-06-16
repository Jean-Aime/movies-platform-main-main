import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Play, Plus, Check, Star } from 'lucide-react';
import type { Movie } from '../../types';
import { useAppStore } from '../../store/appStore';
import { useTranslation } from '../../hooks/useTranslation';
import { useWatchlist } from '../../hooks/useWatchlist';
import { useAuthStore } from '../../store/authStore';

interface MovieCardProps { movie: Movie; size?: 'sm' | 'md' | 'lg'; }

export function MovieCard({ movie, size = 'md' }: MovieCardProps) {
  const [hovered, setHovered] = useState(false);
  const [imgError, setImgError] = useState(false);
  const { profile } = useAuthStore();
  const { isInWatchlist, addToWatchlist, removeFromWatchlist } = useWatchlist();
  const t = useTranslation();
  const navigate = useNavigate();
  const language = useAppStore((s) => s.language);
  const title = (language === 'fr' && movie.title_fr) || (language === 'rw' && movie.title_rw) || (language === 'sw' && movie.title_sw) || movie.title;
  const inList = isInWatchlist(movie.id);

  const sizeClasses = { sm: 'w-32 md:w-36', md: 'w-40 md:w-48', lg: 'w-48 md:w-56' }[size];

  const handleWatchlistClick = async (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    if (!profile) return;
    if (inList) await removeFromWatchlist(movie.id);
    else await addToWatchlist(movie.id);
  };

  const handleCardClick = () => navigate(`/movie/${movie.id}`);

  const handlePlayClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigate(`/watch/${movie.id}`);
  };

  return (
    <div
      className={`${sizeClasses} flex-shrink-0 group cursor-pointer`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={handleCardClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && handleCardClick()}
      aria-label={`View details for ${title}`}
    >
      <div className="block">
        <div className="relative rounded-lg overflow-hidden aspect-[2/3] bg-surface-600 shadow-card group-hover:shadow-card-hover transition-all duration-300 group-hover:scale-105">
          {!imgError && movie.poster_url ? (
            <img src={movie.poster_url} alt={title} className="w-full h-full object-cover" onError={() => setImgError(true)} loading="lazy" />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-surface-600 to-surface-700 flex items-center justify-center p-2">
              <span className="text-neutral-500 text-xs text-center font-medium leading-tight">{title}</span>
            </div>
          )}
          <div className={`absolute inset-0 bg-black/60 flex items-center justify-center gap-2 transition-opacity duration-200 ${hovered ? 'opacity-100' : 'opacity-0'}`}>
            <button
              onClick={handlePlayClick}
              aria-label={`Play ${title}`}
              className="w-10 h-10 rounded-full bg-brand-500 flex items-center justify-center hover:bg-brand-400 transition-colors shadow-glow"
            >
              <Play size={16} fill="white" className="text-white ml-0.5" />
            </button>
            {profile && (
              <button onClick={handleWatchlistClick} aria-label={inList ? 'Remove from watchlist' : 'Add to watchlist'} className="w-10 h-10 rounded-full bg-surface-500/90 border border-neutral-600 flex items-center justify-center hover:bg-surface-400 transition-colors">
                {inList ? <Check size={16} className="text-brand-400" /> : <Plus size={16} className="text-white" />}
              </button>
            )}
          </div>
          <div className="absolute top-2 left-2">
            <span className="px-1.5 py-0.5 rounded text-xs font-semibold bg-brand-500 text-white uppercase">{movie.type}</span>
          </div>
          {movie.rating && movie.rating > 0 && (
            <div className="absolute top-2 right-2 flex items-center gap-1 bg-black/70 rounded px-1.5 py-0.5">
              <Star size={10} className="text-warning-400 fill-warning-400" />
              <span className="text-xs text-white font-medium">{movie.rating}</span>
            </div>
          )}
          <div className="absolute bottom-0 left-0 right-0 h-16 bg-card-gradient" />
        </div>
        <div className="mt-2 px-0.5">
          <p className="text-white text-xs font-medium line-clamp-2 leading-tight">{title}</p>
          <div className="flex items-center gap-1.5 mt-1">
            {movie.release_year && <span className="text-neutral-500 text-xs">{movie.release_year}</span>}
            {movie.duration_minutes && <span className="text-neutral-500 text-xs">{movie.duration_minutes}m</span>}
          </div>
        </div>
      </div>
    </div>
  );
}
