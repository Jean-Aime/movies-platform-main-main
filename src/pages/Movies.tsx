import { useState } from 'react';
import { useMovies } from '../hooks/useMovies';
import { MovieCard } from '../components/MovieCard/MovieCard';
import { SkeletonCard } from '../components/Skeleton/Skeleton';
import { useTranslation } from '../hooks/useTranslation';
import { Film } from 'lucide-react';

const GENRES = ['All', 'Action', 'Adventure', 'Comedy', 'Drama', 'Horror', 'Thriller', 'Romance', 'Sci-Fi', 'Animation', 'Documentary'];

export function Movies() {
  const [selectedGenre, setSelectedGenre] = useState('All');
  const { movies, loading } = useMovies({ type: 'movie' });
  const t = useTranslation();
  const filtered = selectedGenre === 'All' ? movies : movies.filter((m) => m.genre?.includes(selectedGenre));

  return (
    <div className="px-4 md:px-6 py-6 animate-fade-in">
      <div className="flex items-center gap-3 mb-6">
        <Film className="text-brand-500" size={28} />
        <h1 className="text-2xl font-bold text-white">{t.nav.movies}</h1>
      </div>
      <div className="flex gap-2 overflow-x-auto scrollbar-hide mb-8 pb-1">
        {GENRES.map((genre) => (
          <button key={genre} onClick={() => setSelectedGenre(genre)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${selectedGenre === genre ? 'bg-brand-500 text-white shadow-glow' : 'bg-surface-700 text-neutral-400 hover:text-white hover:bg-surface-600'}`}>
            {genre}
          </button>
        ))}
      </div>
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {Array.from({ length: 18 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-20 h-20 rounded-full bg-surface-700 flex items-center justify-center mx-auto mb-4">
            <Film size={32} className="text-neutral-600" />
          </div>
          <p className="text-neutral-400 text-lg mb-2">{t.search.noResults}</p>
          <p className="text-neutral-500 text-sm">Try selecting a different genre or check back later</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {filtered.map((movie) => <MovieCard key={movie.id} movie={movie} />)}
        </div>
      )}
    </div>
  );
}
