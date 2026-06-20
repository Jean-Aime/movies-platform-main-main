import { useQuery } from 'convex/react';
import { api } from '@convex/_generated/api';
import { ChevronLeft, ChevronRight, Film, Users } from 'lucide-react';
import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';

export function InterpretersSection() {
  const interpretersData = useQuery(api.interpreters.getWithMovieCount);
  const scrollRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const interpreters = interpretersData ?? [];
  const loading = interpretersData === undefined;

  const activeInterpreters = interpreters.filter((i) => (i.movie_count ?? 0) > 0);

  const scroll = (direction: 'left' | 'right') => {
    if (!scrollRef.current) return;
    const scrollAmount = 400;
    scrollRef.current.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  if (loading || activeInterpreters.length === 0) return null;

  return (
    <section className="py-8 px-4 md:px-8 relative">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-white">Abasobanuzi</h2>
          <p className="text-neutral-400 text-sm mt-1">Actors & Voice Artists</p>
        </div>
      </div>

      <div className="relative group">
        <button
          onClick={() => scroll('left')}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-12 h-12 rounded-full bg-black/80 border border-white/10 backdrop-blur-sm flex items-center justify-center text-white opacity-0 group-hover:opacity-100 hover:bg-black/90 transition-all shadow-xl"
        >
          <ChevronLeft size={24} />
        </button>

        <button
          onClick={() => scroll('right')}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-12 h-12 rounded-full bg-black/80 border border-white/10 backdrop-blur-sm flex items-center justify-center text-white opacity-0 group-hover:opacity-100 hover:bg-black/90 transition-all shadow-xl"
        >
          <ChevronRight size={24} />
        </button>

        <div
          ref={scrollRef}
          className="flex gap-4 overflow-x-auto scrollbar-hide scroll-smooth pb-4"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {activeInterpreters.map((interpreter) => (
            <div
              key={interpreter._id}
              className="flex-shrink-0 w-32 md:w-36 cursor-pointer group/card"
              onClick={() => navigate(`/interpreter/${interpreter._id}`)}
            >
              <div className="relative aspect-square rounded-full overflow-hidden bg-surface-700 mb-3 border-2 border-transparent group-hover/card:border-brand-500 transition-all">
                {interpreter.image_url ? (
                  <img
                    src={interpreter.image_url}
                    alt={interpreter.name}
                    className="w-full h-full object-cover group-hover/card:scale-110 transition-transform duration-300"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Users size={40} className="text-neutral-500" />
                  </div>
                )}
              </div>

              <h3 className="text-white font-semibold text-sm text-center truncate mb-1 group-hover/card:text-brand-400 transition-colors">
                {interpreter.name}
              </h3>

              <div className="flex items-center justify-center gap-1 px-2 py-1 bg-error-600 rounded-full mx-auto w-fit">
                <Film size={10} className="text-white" />
                <span className="text-white text-xs font-bold">
                  {interpreter.movie_count}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="absolute left-0 top-0 bottom-0 w-16 bg-gradient-to-r from-surface-900 to-transparent pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-surface-900 to-transparent pointer-events-none" />
    </section>
  );
}
