import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { MovieCard } from '../MovieCard/MovieCard';
import type { Movie } from '../../types';

interface MovieSliderProps { title: string; movies: Movie[]; size?: 'sm' | 'md' | 'lg'; }

export function MovieSlider({ title, movies, size = 'md' }: MovieSliderProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const scroll = (dir: 'left' | 'right') => {
    scrollRef.current?.scrollBy({ left: dir === 'right' ? 400 : -400, behavior: 'smooth' });
  };
  if (!movies.length) return null;
  return (
    <section className="mb-6">
      <div className="flex items-center justify-between mb-3 px-4 md:px-6">
        <h2 className="text-white font-semibold text-lg">{title}</h2>
        <div className="flex gap-2">
          <button onClick={() => scroll('left')} className="w-8 h-8 rounded-full bg-surface-600 hover:bg-surface-500 flex items-center justify-center text-neutral-400 hover:text-white transition-all">
            <ChevronLeft size={16} />
          </button>
          <button onClick={() => scroll('right')} className="w-8 h-8 rounded-full bg-surface-600 hover:bg-surface-500 flex items-center justify-center text-neutral-400 hover:text-white transition-all">
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
      <div ref={scrollRef} className="flex gap-3 overflow-x-auto scrollbar-hide px-4 md:px-6 pb-2">
        {movies.map((movie) => <MovieCard key={movie.id} movie={movie} size={size} />)}
      </div>
    </section>
  );
}
