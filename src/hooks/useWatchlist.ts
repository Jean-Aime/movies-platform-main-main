import { useQuery, useMutation } from 'convex/react';
import { api } from '@convex/_generated/api';
import type { Id } from '@convex/_generated/dataModel';
import type { Movie } from '../types';
import { useConvexAuth } from 'convex/react';

function toMovie(doc: any): Movie {
  return {
    ...doc,
    id: doc._id as string,
    created_at: new Date(doc._creationTime).toISOString(),
    updated_at: new Date(doc._creationTime).toISOString(),
  } as Movie;
}

export function useWatchlist() {
  const { isAuthenticated } = useConvexAuth();
  const watchlistMoviesRaw = useQuery(
    api.watchlist.getMyWatchlist,
    isAuthenticated ? {} : 'skip'
  );
  const watchlistIds = useQuery(
    api.watchlist.getMyWatchlistIds,
    isAuthenticated ? {} : 'skip'
  );
  const addMutation = useMutation(api.watchlist.add);
  const removeMutation = useMutation(api.watchlist.remove);

  const watchlistMovies = (watchlistMoviesRaw ?? []).map(toMovie);
  const watchlist = (watchlistIds ?? []) as string[];

  const addToWatchlist = async (movieId: string) => {
    await addMutation({ movie_id: movieId as Id<'movies'> });
  };

  const removeFromWatchlist = async (movieId: string) => {
    await removeMutation({ movie_id: movieId as Id<'movies'> });
  };

  const isInWatchlist = (movieId: string) => watchlist.includes(movieId);

  return {
    watchlist,
    watchlistMovies,
    loading: watchlistMoviesRaw === undefined,
    addToWatchlist,
    removeFromWatchlist,
    isInWatchlist,
    refetch: () => {},
  };
}

export function useWatchHistory(movieId?: string) {
  const { isAuthenticated } = useConvexAuth();
  const progress = useQuery(
    api.watchHistory.getProgress,
    isAuthenticated && movieId ? { movie_id: movieId as Id<'movies'> } : 'skip'
  );
  const saveProgressMutation = useMutation(api.watchHistory.saveProgress);

  const saveProgress = async (seconds: number, movieIdParam?: string) => {
    const mid = movieIdParam ?? movieId;
    if (!mid) return;
    await saveProgressMutation({
      movie_id: mid as Id<'movies'>,
      progress_seconds: seconds,
    });
  };

  return { progress: progress ?? 0, saveProgress };
}
