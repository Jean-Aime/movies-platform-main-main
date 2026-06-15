import { useState } from 'react';
import { Search as SearchIcon, X } from 'lucide-react';
import { useSearch } from '../hooks/useMovies';
import { MovieCard } from '../components/MovieCard/MovieCard';
import { SkeletonCard } from '../components/Skeleton/Skeleton';
import { useTranslation } from '../hooks/useTranslation';

export function Search() {
  const [query, setQuery] = useState('');
  const { results, loading } = useSearch(query);
  const t = useTranslation();
  return (
    <div className="px-4 md:px-6 py-8 animate-fade-in">
      <h1 className="text-2xl font-bold text-white mb-6">{t.nav.search}</h1>
      <div className="relative max-w-lg mb-8">
        <SearchIcon size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500" />
        <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.search.placeholder}
          className="w-full bg-surface-700 border border-surface-500 rounded-xl pl-11 pr-11 py-3.5 text-white placeholder-neutral-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-colors"
          autoFocus />
        {query && (
          <button onClick={() => setQuery('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white">
            <X size={16} />
          </button>
        )}
      </div>
      {query.trim() && (
        <div>
          <p className="text-neutral-400 text-sm mb-4">{loading ? t.search.searching : `${results.length} ${t.search.results}`}</p>
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : results.length === 0 ? (
            <div className="text-center py-20"><SearchIcon size={48} className="text-neutral-700 mx-auto mb-4" /><p className="text-neutral-500">{t.search.noResults}</p></div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {results.map((movie) => <MovieCard key={movie.id} movie={movie} />)}
            </div>
          )}
        </div>
      )}
      {!query.trim() && (
        <div className="text-center py-20">
          <SearchIcon size={56} className="text-neutral-700 mx-auto mb-4" />
          <p className="text-neutral-500 text-lg">Search for movies and series</p>
          <p className="text-neutral-600 text-sm mt-1">Try a title or description</p>
        </div>
      )}
    </div>
  );
}
