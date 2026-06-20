import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from 'convex/react';
import { api } from '@convex/_generated/api';
import type { Id } from '@convex/_generated/dataModel';
import { MovieCard } from '../components/MovieCard/MovieCard';
import { Users, Film, Tv, ArrowLeft } from 'lucide-react';
import type { Movie } from '../types';

function toMovie(doc: any): Movie {
  return {
    ...doc,
    id: doc._id,
    created_at: new Date(doc._creationTime).toISOString(),
    updated_at: new Date(doc._creationTime).toISOString(),
  };
}

export function InterpreterDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const interpreter = useQuery(
    api.interpreters.getById,
    id ? { id: id as Id<'interpreters'> } : 'skip'
  );
  
  const allMoviesRaw = useQuery(api.movies.list, {});
  
  const loading = interpreter === undefined || allMoviesRaw === undefined;
  
  const allMovies = (allMoviesRaw ?? []).map(toMovie);
  
  const interpreterMovies = allMovies.filter((m) =>
    m.interpreter_ids?.includes(id as Id<'interpreters'>)
  );
  
  const movies = interpreterMovies.filter((m) => m.type === 'movie');
  const series = interpreterMovies.filter((m) => m.type === 'series');

  if (loading) {
    return (
      <div className="min-h-screen bg-surface-900 p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse">
            <div className="w-32 h-32 md:w-40 md:h-40 rounded-full bg-surface-700 mx-auto mb-4" />
            <div className="h-8 bg-surface-700 rounded w-48 mx-auto mb-2" />
            <div className="h-4 bg-surface-700 rounded w-64 mx-auto" />
          </div>
        </div>
      </div>
    );
  }

  if (!interpreter) {
    return (
      <div className="min-h-screen bg-surface-900 flex items-center justify-center p-4">
        <div className="text-center">
          <Users size={64} className="mx-auto text-neutral-600 mb-4" />
          <h1 className="text-2xl font-bold text-white mb-2">Interpreter Not Found</h1>
          <p className="text-neutral-400">The interpreter you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  const imageUrl = interpreter.image_url || (interpreter as any).photo_url;

  return (
    <div className="min-h-screen bg-surface-900 animate-fade-in">
      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="fixed top-20 md:top-16 left-4 md:left-10 z-20 flex items-center gap-2 px-4 py-2.5 bg-surface-800/95 hover:bg-surface-700 border border-surface-600 text-white rounded-xl transition-all backdrop-blur-sm shadow-lg text-sm font-medium"
      >
        <ArrowLeft size={16} />
        Back
      </button>

      {/* Header Section */}
      <div className="relative bg-gradient-to-b from-surface-800 to-surface-900 py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="flex flex-col items-center text-center">
            {/* Profile Image */}
            <div className="relative w-32 h-32 md:w-40 md:h-40 rounded-full overflow-hidden bg-surface-700 mb-6 border-4 border-brand-500 shadow-2xl">
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt={interpreter.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Users size={64} className="text-neutral-500" />
                </div>
              )}
            </div>

            {/* Name & Info */}
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
              {interpreter.name}
            </h1>
            
            {interpreter.bio && (
              <p className="text-neutral-300 text-lg max-w-2xl mb-4">
                {interpreter.bio}
              </p>
            )}

            {/* Stats */}
            <div className="flex items-center gap-6 mt-4">
              <div className="flex items-center gap-2 px-4 py-2 bg-surface-700 rounded-lg">
                <Film size={20} className="text-brand-400" />
                <span className="text-white font-semibold">{movies.length}</span>
                <span className="text-neutral-400 text-sm">Movies</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-surface-700 rounded-lg">
                <Tv size={20} className="text-brand-400" />
                <span className="text-white font-semibold">{series.length}</span>
                <span className="text-neutral-400 text-sm">Series</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        {interpreterMovies.length === 0 ? (
          <div className="text-center py-16">
            <Film size={64} className="mx-auto text-neutral-600 mb-4" />
            <h2 className="text-xl font-semibold text-white mb-2">No Content Yet</h2>
            <p className="text-neutral-400">
              No movies or series available for this interpreter.
            </p>
          </div>
        ) : (
          <>
            {/* Movies Section */}
            {movies.length > 0 && (
              <div className="mb-12">
                <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                  <Film size={24} className="text-brand-400" />
                  Movies ({movies.length})
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                  {movies.map((movie) => (
                    <MovieCard key={movie.id} movie={movie} />
                  ))}
                </div>
              </div>
            )}

            {/* Series Section */}
            {series.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                  <Tv size={24} className="text-brand-400" />
                  Series ({series.length})
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                  {series.map((s) => (
                    <MovieCard key={s.id} movie={s} />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
