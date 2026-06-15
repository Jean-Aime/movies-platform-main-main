import { useQuery, useMutation } from 'convex/react';
import { api } from '@convex/_generated/api';
import type { Id } from '@convex/_generated/dataModel';
import type { Movie } from '../types';

function toMovie(doc: any): Movie {
  return {
    ...doc,
    id: doc._id as string,
    created_at: new Date(doc._creationTime).toISOString(),
    updated_at: new Date(doc._creationTime).toISOString(),
  } as Movie;
}

export function useMovies(filters?: {
  type?: 'movie' | 'series';
  featured?: boolean;
  trending?: boolean;
  limit?: number;
}) {
  const data = useQuery(api.movies.list, {
    type: filters?.type,
    featured: filters?.featured,
    trending: filters?.trending,
    limit: filters?.limit,
  });
  return {
    movies: (data ?? []).map(toMovie),
    loading: data === undefined,
    error: null,
  };
}

export function useMovie(id: string) {
  const data = useQuery(api.movies.getById, id ? { id: id as Id<'movies'> } : 'skip');
  return {
    movie: data ? toMovie(data) : null,
    loading: data === undefined,
    error: null,
  };
}

export function useSearch(query: string) {
  const data = useQuery(
    api.movies.search,
    query.trim() ? { query } : 'skip'
  );
  return {
    results: (data ?? []).map(toMovie),
    loading: data === undefined && query.trim().length > 0,
  };
}
