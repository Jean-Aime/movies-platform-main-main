import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, TrendingUp, Clock, Film, Tv } from 'lucide-react';
import { useQuery } from 'convex/react';
import { api } from '@convex/_generated/api';
import type { Movie } from '../../types';
import { useTranslation } from '../../hooks/useTranslation';

const GENRES = ['Action', 'Adventure', 'Comedy', 'Drama', 'Horror', 'Thriller', 'Romance', 'Sci-Fi', 'Animation', 'Documentary'];

export function GlobalSearch() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<string>('');
  const [selectedType, setSelectedType] = useState<'all' | 'movie' | 'series'>('all');
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const t = useTranslation();

  const searchResults = useQuery(api.movies.search, query.trim() ? { query } : 'skip') ?? [];
  const trendingMovies = useQuery(api.movies.getTrending, { limit: 6 }) ?? [];

  useEffect(() => {
    const stored = localStorage.getItem('searchHistory');
    if (stored) setSearchHistory(JSON.parse(stored));
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        const target = e.target as HTMLElement;
        if (!target.closest('.search-input-wrapper')) {
          setIsOpen(false);
        }
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleSearch = (searchQuery: string) => {
    setQuery(searchQuery);
    if (searchQuery.trim() && !searchHistory.includes(searchQuery)) {
      const newHistory = [searchQuery, ...searchHistory].slice(0, 5);
      setSearchHistory(newHistory);
      localStorage.setItem('searchHistory', JSON.stringify(newHistory));
    }
  };

  const handleMovieClick = (movie: Movie) => {
    navigate(`/movie/${movie.id}`);
    setIsOpen(false);
    setQuery('');
  };

  const clearHistory = () => {
    setSearchHistory([]);
    localStorage.removeItem('searchHistory');
  };

  const filteredResults = searchResults.filter((m: any) => {
    const typeMatch = selectedType === 'all' || m.type === selectedType;
    const genreMatch = !selectedGenre || m.genre?.includes(selectedGenre);
    return typeMatch && genreMatch;
  });

  const toMovie = (doc: any): Movie => ({
    ...doc,
    id: doc._id,
    created_at: new Date(doc._creationTime).toISOString(),
    updated_at: new Date(doc._creationTime).toISOString()
  });

  return (
    <div className="w-full relative">
      <div className="relative search-input-wrapper">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" size={16} />
        <input
          type="text"
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          onFocus={() => setIsOpen(true)}
          placeholder={t.search.placeholder || "Search..."}
          className="w-full pl-9 pr-3 py-2 bg-surface-700/80 text-white text-sm rounded-lg border border-surface-600 focus:border-brand-500 focus:ring-1 focus:ring-brand-500/20 outline-none transition-all"
        />
      </div>

      {isOpen && (
        <div
          className="fixed inset-x-0 top-0 bottom-0 z-[100] md:absolute md:inset-x-auto md:bottom-auto md:top-full md:left-0 md:right-0 md:mt-2"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Mobile backdrop */}
          <div className="absolute inset-0 bg-black/60 md:hidden" onClick={() => setIsOpen(false)} />

          <div
            ref={searchRef}
            className="relative h-full md:h-auto flex flex-col md:block bg-surface-800 md:rounded-2xl shadow-2xl border-0 md:border border-surface-600 animate-slide-up overflow-hidden"
          >
            {/* Search header */}
            <div className="p-4 border-b border-surface-600 flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" size={18} />
                  <input
                    ref={inputRef}
                    type="text"
                    value={query}
                    onChange={(e) => handleSearch(e.target.value)}
                    placeholder={t.search.placeholder || "Search movies, series, genres..."}
                    autoFocus
                    className="w-full pl-10 pr-4 py-2.5 bg-surface-700 text-white rounded-xl border border-surface-600 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 outline-none transition-all text-sm"
                  />
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2.5 rounded-xl bg-surface-700 hover:bg-surface-600 text-neutral-400 hover:text-white transition-all flex-shrink-0"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="flex gap-2 mt-3">
                {(['all', 'movie', 'series'] as const).map((type) => (
                  <button key={type}
                    onClick={() => setSelectedType(type)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      selectedType === type ? 'bg-brand-500 text-white' : 'bg-surface-700 text-neutral-400 hover:text-white'
                    }`}>
                    {type === 'movie' && <Film size={13} />}
                    {type === 'series' && <Tv size={13} />}
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Results */}
            <div className="flex-1 overflow-y-auto p-4">
              {!query && searchHistory.length > 0 && (
                <div className="mb-5">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-xs font-semibold text-neutral-400 flex items-center gap-2"><Clock size={14} />Recent Searches</h3>
                    <button onClick={clearHistory} className="text-xs text-neutral-500 hover:text-white transition-colors">Clear</button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {searchHistory.map((term, i) => (
                      <button key={i} onClick={() => handleSearch(term)}
                        className="px-3 py-1.5 bg-surface-700 hover:bg-surface-600 text-white rounded-lg text-xs transition-all">
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {!query && (
                <div>
                  <h3 className="text-xs font-semibold text-neutral-400 flex items-center gap-2 mb-3"><TrendingUp size={14} />Trending Now</h3>
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-3 gap-3">
                    {trendingMovies.map((movie: any) => {
                      const m = toMovie(movie);
                      return (
                        <div key={m.id} onClick={() => handleMovieClick(m)} className="group cursor-pointer">
                          <div className="relative aspect-[2/3] rounded-lg overflow-hidden bg-surface-700 mb-1.5">
                            {m.poster_url ? (
                              <img src={m.poster_url} alt={m.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-neutral-600">
                                {m.type === 'series' ? <Tv size={24} /> : <Film size={24} />}
                              </div>
                            )}
                          </div>
                          <p className="text-xs font-medium text-white truncate">{m.title}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {query && filteredResults.length === 0 && (
                <div className="text-center py-10">
                  <Search size={32} className="text-neutral-600 mx-auto mb-3" />
                  <p className="text-neutral-400 text-sm">No results found</p>
                  <p className="text-neutral-500 text-xs mt-1">Try different keywords</p>
                </div>
              )}

              {query && filteredResults.length > 0 && (
                <div>
                  <p className="text-xs text-neutral-400 mb-3">{filteredResults.length} result{filteredResults.length !== 1 ? 's' : ''}</p>
                  <div className="space-y-2">
                    {filteredResults.map((movie: any) => {
                      const m = toMovie(movie);
                      return (
                        <div key={m.id} onClick={() => handleMovieClick(m)}
                          className="flex gap-3 p-3 rounded-xl bg-surface-700 hover:bg-surface-600 cursor-pointer transition-all group">
                          <div className="w-14 h-20 rounded-lg overflow-hidden bg-surface-600 flex-shrink-0">
                            {m.poster_url ? (
                              <img src={m.poster_url} alt={m.title} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-neutral-600">
                                {m.type === 'series' ? <Tv size={18} /> : <Film size={18} />}
                              </div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-white text-sm font-semibold truncate">{m.title}</p>
                            <div className="flex items-center gap-2 text-xs text-neutral-400 mt-0.5">
                              {m.release_year && <span>{m.release_year}</span>}
                              <span className="px-1.5 py-0.5 bg-surface-600 rounded text-xs">{m.type === 'series' ? 'Series' : 'Movie'}</span>
                              {m.rating && <span>⭐ {m.rating.toFixed(1)}</span>}
                            </div>
                            {m.description && <p className="text-xs text-neutral-500 line-clamp-2 mt-1">{m.description}</p>}
                            {m.genre && m.genre.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-1.5">
                                {m.genre.slice(0, 3).map((g: string, i: number) => (
                                  <span key={i} className="px-1.5 py-0.5 bg-surface-600 rounded-full text-xs text-neutral-400">{g}</span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Genre filters */}
                  <div className="mt-4 pt-4 border-t border-surface-600">
                    <p className="text-xs text-neutral-500 mb-2">Filter by genre:</p>
                    <div className="flex flex-wrap gap-1.5">
                      <button onClick={() => setSelectedGenre('')}
                        className={`px-2.5 py-1 rounded-full text-xs font-medium transition-all ${!selectedGenre ? 'bg-brand-500 text-white' : 'bg-surface-700 text-neutral-400 hover:text-white'}`}>
                        All
                      </button>
                      {GENRES.map((genre) => (
                        <button key={genre} onClick={() => setSelectedGenre(genre)}
                          className={`px-2.5 py-1 rounded-full text-xs font-medium transition-all ${selectedGenre === genre ? 'bg-brand-500 text-white' : 'bg-surface-700 text-neutral-400 hover:text-white'}`}>
                          {genre}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
