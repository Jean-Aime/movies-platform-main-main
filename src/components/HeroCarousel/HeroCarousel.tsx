import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Play, Plus, Check, Clock, Info, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Movie } from '../../types';
import { useAppStore } from '../../store/appStore';
import { useTranslation } from '../../hooks/useTranslation';
import { useWatchlist } from '../../hooks/useWatchlist';
import { useAuthStore } from '../../store/authStore';

export function HeroCarousel({ movies }: { movies: Movie[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [imgError, setImgError] = useState<Record<number, boolean>>({});
  const { profile } = useAuthStore();
  const { isInWatchlist, addToWatchlist, removeFromWatchlist } = useWatchlist();
  const t = useTranslation();
  const language = useAppStore((s) => s.language);

  const activeMovie = movies[activeIndex];

  useEffect(() => {
    if (movies.length <= 1) return;
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % movies.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [movies.length]);

  const goToPrevious = () => {
    setActiveIndex((prev) => (prev - 1 + movies.length) % movies.length);
  };

  const goToNext = () => {
    setActiveIndex((prev) => (prev + 1) % movies.length);
  };

  if (!activeMovie) return null;

  const title = (language === 'fr' && activeMovie.title_fr) || (language === 'rw' && activeMovie.title_rw) || (language === 'sw' && activeMovie.title_sw) || activeMovie.title;
  const description = (language === 'fr' && activeMovie.description_fr) || (language === 'rw' && activeMovie.description_rw) || (language === 'sw' && activeMovie.description_sw) || activeMovie.description;
  const inList = isInWatchlist(activeMovie.id);
  const backdropUrl = !imgError[activeIndex] && (activeMovie.backdrop_url || activeMovie.poster_url);

  return (
    <div className="relative w-full z-0" style={{ height: 'min(520px, 65vw)', minHeight: '320px' }}>
      {movies.map((movie, index) => {
        const isActive = index === activeIndex;
        const url = !imgError[index] && (movie.backdrop_url || movie.poster_url);
        return (
          <div
            key={movie.id}
            className={`absolute inset-0 transition-opacity duration-1000 ${isActive ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}
          >
            {url ? (
              <img
                src={url}
                alt={movie.title}
                className="absolute inset-0 w-full h-full object-cover"
                onError={() => setImgError((prev) => ({ ...prev, [index]: true }))}
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-surface-700 to-surface-900" />
            )}
          </div>
        );
      })}

      <div className="absolute inset-0 bg-hero-gradient z-20" />
      <div className="absolute inset-0 bg-hero-gradient-bottom z-20" />

      <div className="absolute inset-0 flex flex-col justify-end pb-8 px-6 md:px-10 max-w-2xl z-30">
        {activeMovie.genre && activeMovie.genre.length > 0 && (
          <div className="flex gap-2 mb-3">
            {activeMovie.genre.slice(0, 3).map((g) => (
              <span key={g} className="px-2.5 py-1 rounded-full bg-brand-500/20 border border-brand-500/40 text-brand-400 text-xs font-medium">
                {g}
              </span>
            ))}
          </div>
        )}
        <h1 className="text-white font-bold text-shadow-lg mb-3 leading-tight animate-fade-in" style={{ fontSize: 'clamp(1.8rem, 5vw, 3.5rem)' }}>
          {title}
        </h1>
        <div className="flex items-center gap-3 mb-4 flex-wrap">
          {activeMovie.duration_minutes && (
            <span className="flex items-center gap-1.5 text-neutral-300 text-sm">
              <Clock size={14} />
              {`${Math.floor(activeMovie.duration_minutes / 60)}h ${activeMovie.duration_minutes % 60}m`}
            </span>
          )}
          {activeMovie.release_year && <span className="text-neutral-300 text-sm">{activeMovie.release_year}</span>}
          {activeMovie.language && (
            <span className="px-2 py-0.5 rounded bg-brand-500 text-white text-xs font-semibold uppercase">{activeMovie.language}</span>
          )}
          {activeMovie.rating && activeMovie.rating > 0 && <span className="text-warning-400 text-sm font-medium">★ {activeMovie.rating}</span>}
        </div>
        {description && (
          <p className="text-neutral-300 text-sm leading-relaxed mb-5 line-clamp-3 max-w-md text-shadow animate-fade-in">
            {description}
          </p>
        )}
        <div className="flex items-center gap-3 flex-wrap">
          <Link
            to={`/watch/${activeMovie.id}`}
            className="flex items-center gap-2 px-6 py-3 bg-brand-500 hover:bg-brand-400 text-white font-semibold rounded-lg transition-all shadow-glow hover:shadow-glow-lg"
          >
            <Play size={18} fill="white" />
            {t.movie.watch}
          </Link>
          {profile && (
            <button
              onClick={async () => {
                if (inList) await removeFromWatchlist(activeMovie.id);
                else await addToWatchlist(activeMovie.id);
              }}
              className="flex items-center gap-2 px-5 py-3 bg-surface-600/80 hover:bg-surface-500 border border-neutral-600 text-white font-medium rounded-lg transition-all backdrop-blur-sm"
            >
              {inList ? <Check size={18} className="text-brand-400" /> : <Plus size={18} />}
              {inList ? t.movie.removeFromList : t.movie.addToList}
            </button>
          )}
          <Link
            to={`/movie/${activeMovie.id}`}
            className="flex items-center gap-2 px-4 py-3 bg-surface-600/60 hover:bg-surface-500/80 border border-neutral-700 text-white font-medium rounded-lg transition-all backdrop-blur-sm"
          >
            <Info size={18} />
          </Link>
        </div>
      </div>

      {movies.length > 1 && (
        <>
          <button
            onClick={goToPrevious}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-black/50 hover:bg-black/70 border border-white/20 flex items-center justify-center text-white transition-all backdrop-blur-sm"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            onClick={goToNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-black/50 hover:bg-black/70 border border-white/20 flex items-center justify-center text-white transition-all backdrop-blur-sm"
          >
            <ChevronRight size={20} />
          </button>

          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2">
            {movies.map((_, index) => (
              <button
                key={index}
                onClick={() => setActiveIndex(index)}
                className={`h-1.5 rounded-full transition-all ${
                  index === activeIndex ? 'w-8 bg-brand-500' : 'w-1.5 bg-white/40 hover:bg-white/60'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
