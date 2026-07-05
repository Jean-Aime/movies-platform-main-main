import { useQuery, useMutation } from 'convex/react';
import { api } from '@convex/_generated/api';
import type { Id } from '@convex/_generated/dataModel';
import type { Movie } from '../types';
import { useAuthStore } from '../store/authStore';

function toMovie(doc: any): Movie {
  return {
    ...doc,
    id: doc._id as string,
    created_at: new Date(doc._creationTime).toISOString(),
    updated_at: new Date(doc._creationTime).toISOString(),
  } as Movie;
}

export function useWatchlist() {
  const profile = useAuthStore((s) => s.profile);
  const userId = profile?.id;

  const watchlistMoviesRaw = useQuery(
    api.watchlist.getMyWatchlist,
    userId ? { userId } : 'skip'
  );
  const watchlistIds = useQuery(
    api.watchlist.getMyWatchlistIds,
    userId ? { userId } : 'skip'
  );
  const addMutation = useMutation(api.watchlist.add);
  const removeMutation = useMutation(api.watchlist.remove);

  const watchlistMovies = (watchlistMoviesRaw ?? []).map(toMovie);
  const watchlist = (watchlistIds ?? []) as string[];

  const addToWatchlist = async (movieId: string) => {
    if (!userId) return;
    await addMutation({ movie_id: movieId as Id<'movies'>, userId });
  };

  const removeFromWatchlist = async (movieId: string) => {
    if (!userId) return;
    await removeMutation({ movie_id: movieId as Id<'movies'>, userId });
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
  const profile = useAuthStore((s) => s.profile);
  const userId = profile?.id;

  const progress = useQuery(
    api.watchHistory.getProgress,
    userId && movieId ? { movie_id: movieId as Id<'movies'>, userId } : 'skip'
  );
  const saveProgressMutation = useMutation(api.watchHistory.saveProgress);

  const saveProgress = async (seconds: number, movieIdParam?: string) => {
    const mid = movieIdParam ?? movieId;
    if (!mid || !userId) return;
    await saveProgressMutation({
      movie_id: mid as Id<'movies'>,
      progress_seconds: seconds,
      userId,
    });
  };

  return { progress: progress ?? 0, saveProgress };
}
