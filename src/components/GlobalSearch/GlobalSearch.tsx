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
    <div className="w-full max-w-2xl relative">
      <div className="relative search-input-wrapper">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500" size={18} />
        <input
          type="text"
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          onFocus={() => setIsOpen(true)}
          placeholder={t.search.placeholder || "Search movies, series, genres..."}
          className="w-full pl-11 pr-4 py-2 bg-surface-700/80 text-white text-sm rounded-lg border border-surface-600 focus:border-brand-500 focus:ring-1 focus:ring-brand-500/20 outline-none transition-all backdrop-blur-sm"
        />
      </div>

      {isOpen && (
        <div 
          className="absolute top-full left-0 right-0 mt-2 z-50"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="container mx-auto px-4">
            <div
              ref={searchRef}
              className="max-w-4xl mx-auto bg-surface-800 rounded-2xl shadow-2xl border border-surface-600 animate-slide-up"
            >
              <div className="p-6 border-b border-surface-600">
                <div className="flex items-center gap-4 mb-4">
                  <div className="flex-1 relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500" size={20} />
                    <input
                      ref={inputRef}
                      type="text"
                      value={query}
                      onChange={(e) => handleSearch(e.target.value)}
                      placeholder={t.search.placeholder || "Search movies, series, genres..."}
                      className="w-full pl-12 pr-4 py-3 bg-surface-700 text-white rounded-xl border border-surface-600 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 outline-none transition-all"
                    />
                  </div>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="p-3 rounded-xl bg-surface-700 hover:bg-surface-600 text-neutral-400 hover:text-white transition-all"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="flex flex-wrap gap-3">
                  <div className="flex gap-2">
                    <button
                      onClick={() => setSelectedType('all')}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${selectedType === 'all' ? 'bg-brand-500 text-white shadow-glow' : 'bg-surface-700 text-neutral-400 hover:text-white'}`}
                    >
                      All
                    </button>
                    <button
                      onClick={() => setSelectedType('movie')}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${selectedType === 'movie' ? 'bg-brand-500 text-white shadow-glow' : 'bg-surface-700 text-neutral-400 hover:text-white'}`}
                    >
                      <Film size={16} />
                      Movies
                    </button>
                    <button
                      onClick={() => setSelectedType('series')}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${selectedType === 'series' ? 'bg-brand-500 text-white shadow-glow' : 'bg-surface-700 text-neutral-400 hover:text-white'}`}
                    >
                      <Tv size={16} />
                      Series
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-6 max-h-[70vh] overflow-y-auto">
                {!query && searchHistory.length > 0 && (
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-sm font-semibold text-neutral-400 flex items-center gap-2">
                        <Clock size={16} />
                        Recent Searches
                      </h3>
                      <button onClick={clearHistory} className="text-xs text-neutral-500 hover:text-white transition-colors">
                        Clear All
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {searchHistory.map((term, i) => (
                        <button
                          key={i}
                          onClick={() => handleSearch(term)}
                          className="px-4 py-2 bg-surface-700 hover:bg-surface-600 text-white rounded-lg text-sm transition-all"
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {!query && (
                  <div>
                    <h3 className="text-sm font-semibold text-neutral-400 flex items-center gap-2 mb-4">
                      <TrendingUp size={16} />
                      Trending Now
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                      {trendingMovies.map((movie: any) => {
                        const m = toMovie(movie);
                        return (
                          <div
                            key={m.id}
                            onClick={() => handleMovieClick(m)}
                            className="group cursor-pointer"
                          >
                            <div className="relative aspect-[2/3] rounded-lg overflow-hidden bg-surface-700 mb-2">
                              {m.poster_url ? (
                                <img
                                  src={m.poster_url}
                                  alt={m.title}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-neutral-600">
                                  {m.type === 'series' ? <Tv size={32} /> : <Film size={32} />}
                                </div>
                              )}
                              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                            </div>
                            <p className="text-sm font-medium text-white truncate">{m.title}</p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {query && filteredResults.length === 0 && (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 rounded-full bg-surface-700 flex items-center justify-center mx-auto mb-4">
                      <Search size={24} className="text-neutral-500" />
                    </div>
                    <p className="text-neutral-400 text-lg mb-2">No results found</p>
                    <p className="text-neutral-500 text-sm">Try adjusting your search or filters</p>
                  </div>
                )}

                {query && filteredResults.length > 0 && (
                  <div>
                    <p className="text-sm text-neutral-400 mb-4">
                      Found {filteredResults.length} result{filteredResults.length !== 1 ? 's' : ''}
                    </p>
                    <div className="space-y-3">
                      {filteredResults.map((movie: any) => {
                        const m = toMovie(movie);
                        return (
                          <div
                            key={m.id}
                            onClick={() => handleMovieClick(m)}
                            className="flex gap-4 p-3 rounded-xl bg-surface-700 hover:bg-surface-600 cursor-pointer transition-all group"
                          >
                            <div className="relative w-24 h-36 rounded-lg overflow-hidden bg-surface-600 flex-shrink-0">
                              {m.poster_url ? (
                                <img
                                  src={m.poster_url}
                                  alt={m.title}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-neutral-600">
                                  {m.type === 'series' ? <Tv size={24} /> : <Film size={24} />}
                                </div>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="text-white font-semibold mb-1 truncate">{m.title}</h4>
                              <div className="flex items-center gap-3 text-sm text-neutral-400 mb-2">
                                {m.release_year && <span>{m.release_year}</span>}
                                {m.type && (
                                  <span className="px-2 py-0.5 bg-surface-600 rounded text-xs font-medium">
                                    {m.type === 'series' ? 'Series' : 'Movie'}
                                  </span>
                                )}
                                {m.rating && (
                                  <span className="flex items-center gap-1">
                                    ⭐ {m.rating.toFixed(1)}
                                  </span>
                                )}
                              </div>
                              {m.description && (
                                <p className="text-sm text-neutral-500 line-clamp-2">{m.description}</p>
                              )}
                              {m.genre && m.genre.length > 0 && (
                                <div className="flex flex-wrap gap-1 mt-2">
                                  {m.genre.slice(0, 3).map((g, i) => (
                                    <span key={i} className="px-2 py-0.5 bg-surface-600 rounded-full text-xs text-neutral-400">
                                      {g}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {query && (
                <div className="p-6 border-t border-surface-600">
                  <p className="text-xs text-neutral-500 mb-3">Filter by genre:</p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => setSelectedGenre('')}
                      className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${!selectedGenre ? 'bg-brand-500 text-white' : 'bg-surface-700 text-neutral-400 hover:text-white'}`}
                    >
                      All Genres
                    </button>
                    {GENRES.map((genre) => (
                      <button
                        key={genre}
                        onClick={() => setSelectedGenre(genre)}
                        className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${selectedGenre === genre ? 'bg-brand-500 text-white' : 'bg-surface-700 text-neutral-400 hover:text-white'}`}
                      >
                        {genre}
                      </button>
                    ))}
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
