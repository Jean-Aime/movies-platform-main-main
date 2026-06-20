import { useMovies } from '../hooks/useMovies';
import { MovieCard } from '../components/MovieCard/MovieCard';
import { SkeletonCard } from '../components/Skeleton/Skeleton';
import { useTranslation } from '../hooks/useTranslation';
import { Tv } from 'lucide-react';

export function Series() {
  const { movies, loading } = useMovies({ type: 'series' });
  const t = useTranslation();
  return (
    <div className="px-4 md:px-6 py-6 animate-fade-in">
      <div className="flex items-center gap-3 mb-6">
        <Tv className="text-brand-500" size={28} />
        <h1 className="text-2xl font-bold text-white">{t.nav.series}</h1>
      </div>
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {Array.from({ length: 12 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : movies.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-20 h-20 rounded-full bg-surface-700 flex items-center justify-center mx-auto mb-4">
            <Tv size={32} className="text-neutral-600" />
          </div>
          <p className="text-neutral-400 text-lg mb-2">{t.search.noResults}</p>
          <p className="text-neutral-500 text-sm">No series available at the moment</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {movies.map((movie) => <MovieCard key={movie.id} movie={movie} />)}
        </div>
      )}
    </div>
  );
}
