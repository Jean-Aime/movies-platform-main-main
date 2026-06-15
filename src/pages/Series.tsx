import { useMovies } from '../hooks/useMovies';
import { MovieCard } from '../components/MovieCard/MovieCard';
import { SkeletonCard } from '../components/Skeleton/Skeleton';
import { useTranslation } from '../hooks/useTranslation';

export function Series() {
  const { movies, loading } = useMovies({ type: 'series' });
  const t = useTranslation();
  return (
    <div className="px-4 md:px-6 py-8 animate-fade-in">
      <h1 className="text-2xl font-bold text-white mb-6">{t.nav.series}</h1>
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {Array.from({ length: 12 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : movies.length === 0 ? (
        <div className="text-center py-20"><p className="text-neutral-500 text-lg">{t.search.noResults}</p></div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {movies.map((movie) => <MovieCard key={movie.id} movie={movie} />)}
        </div>
      )}
    </div>
  );
}
