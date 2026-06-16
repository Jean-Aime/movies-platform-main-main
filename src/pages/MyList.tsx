import { Bookmark } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useWatchlist } from '../hooks/useWatchlist';
import { MovieCard } from '../components/MovieCard/MovieCard';
import { SkeletonCard } from '../components/Skeleton/Skeleton';
import { useTranslation } from '../hooks/useTranslation';
import { useAuthStore } from '../store/authStore';

export function MyList() {
  const { watchlistMovies, loading } = useWatchlist();
  const t = useTranslation();
  const { profile } = useAuthStore();

  if (!profile) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-4">
        <Bookmark size={56} className="text-neutral-700 mb-4" />
        <h2 className="text-xl font-bold text-white mb-2">{t.watchlist.title}</h2>
        <p className="text-neutral-500 mb-6">Sign in to save movies to your list</p>
        <Link to="/auth/login" className="px-6 py-3 bg-brand-500 text-white font-semibold rounded-lg hover:bg-brand-400 transition-all shadow-glow">{t.auth.login}</Link>
      </div>
    );
  }

  return (
    <div className="px-4 md:px-6 py-8 animate-fade-in">
      <div className="flex items-center gap-3 mb-6">
        <Bookmark size={24} className="text-brand-400" />
        <h1 className="text-2xl font-bold text-white">{t.watchlist.title}</h1>
        {!loading && <span className="px-2.5 py-0.5 rounded-full bg-surface-600 text-neutral-400 text-sm">{watchlistMovies.length}</span>}
      </div>
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : watchlistMovies.length === 0 ? (
        <div className="text-center py-20">
          <Bookmark size={56} className="text-neutral-700 mx-auto mb-4" />
          <p className="text-neutral-500 text-lg">{t.watchlist.empty}</p>
          <Link to="/movies" className="text-brand-400 hover:text-brand-300 text-sm mt-2 inline-block">Browse movies →</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {watchlistMovies.map((movie) => <MovieCard key={movie.id} movie={movie} />)}
        </div>
      )}
    </div>
  );
}
