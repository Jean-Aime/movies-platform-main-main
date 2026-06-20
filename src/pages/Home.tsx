import { useState } from 'react';
import { useQuery } from 'convex/react';
import { useConvexAuth } from 'convex/react';
import { api } from '@convex/_generated/api';
import { HeroCarousel } from '../components/HeroCarousel/HeroCarousel';
import { MovieSlider } from '../components/MovieSlider/MovieSlider';
import { InterpretersSection } from '../components/InterpretersSection/InterpretersSection';
import { SkeletonHero, SkeletonSlider } from '../components/Skeleton/Skeleton';
import type { Movie } from '../types';
import { useTranslation } from '../hooks/useTranslation';

type FilterTab = 'all' | 'movie' | 'series';

function toMovie(doc: any): Movie {
  return { ...doc, id: doc._id, created_at: new Date(doc._creationTime).toISOString(), updated_at: new Date(doc._creationTime).toISOString() };
}

export function Home() {
  const [filter, setFilter] = useState<FilterTab>('all');
  const t = useTranslation();
  const { isAuthenticated } = useConvexAuth();

  const featuredRaw = useQuery(api.movies.getFeatured);
  const trendingRaw = useQuery(api.movies.getTrending, { limit: 12 });
  const recentRaw = useQuery(api.movies.getRecent, { limit: 12 });
  const popularRaw = useQuery(api.movies.getPopular, { limit: 12 });
  const seriesRaw = useQuery(api.movies.getSeries, { limit: 12 });
  const continueWatchingRaw = useQuery(api.watchHistory.getContinueWatching, isAuthenticated ? {} : 'skip');
  
  const actionRaw = useQuery(api.movies.getByGenre, { genre: 'Action', limit: 12 });
  const romanceRaw = useQuery(api.movies.getByGenre, { genre: 'Romance', limit: 12 });
  const comedyRaw = useQuery(api.movies.getByGenre, { genre: 'Comedy', limit: 12 });
  const dramaRaw = useQuery(api.movies.getByGenre, { genre: 'Drama', limit: 12 });
  const horrorRaw = useQuery(api.movies.getByGenre, { genre: 'Horror', limit: 12 });
  const sciFiRaw = useQuery(api.movies.getByGenre, { genre: 'Sci-Fi', limit: 12 });
  const thrillerRaw = useQuery(api.movies.getByGenre, { genre: 'Thriller', limit: 12 });

  const loading = featuredRaw === undefined || trendingRaw === undefined || recentRaw === undefined || popularRaw === undefined;

  const featured = featuredRaw ? toMovie(featuredRaw) : null;
  const trending = (trendingRaw ?? []).map(toMovie);
  const recent = (recentRaw ?? []).map(toMovie);
  const popular = (popularRaw ?? []).map(toMovie);
  const seriesList = (seriesRaw ?? []).map(toMovie);
  const continueWatching = (continueWatchingRaw ?? []).map(toMovie);
  
  const action = (actionRaw ?? []).map(toMovie);
  const romance = (romanceRaw ?? []).map(toMovie);
  const comedy = (comedyRaw ?? []).map(toMovie);
  const drama = (dramaRaw ?? []).map(toMovie);
  const horror = (horrorRaw ?? []).map(toMovie);
  const sciFi = (sciFiRaw ?? []).map(toMovie);
  const thriller = (thrillerRaw ?? []).map(toMovie);

  const heroMovies = [...recent.slice(0, 5), featured].filter(Boolean) as Movie[];

  const applyFilter = (movies: Movie[]) =>
    filter === 'all' ? movies : movies.filter((m) => m.type === filter);

  const tabs: { key: FilterTab; label: string }[] = [
    { key: 'all', label: t.home.all },
    { key: 'movie', label: t.home.moviesOnly },
    { key: 'series', label: t.home.seriesOnly },
  ];

  return (
    <div className="animate-fade-in">
      {loading ? <SkeletonHero /> : heroMovies.length > 0 ? <HeroCarousel movies={heroMovies} /> : null}
      <div className="mt-4">
        <div className="flex items-center gap-6 border-b border-surface-600 px-4 md:px-6 mb-4">
          {tabs.map(({ key, label }) => (
            <button key={key} onClick={() => setFilter(key)}
              className={`pb-2.5 text-sm font-medium transition-colors relative ${filter === key ? 'text-white' : 'text-neutral-500 hover:text-neutral-300'}`}>
              {label}
              {filter === key && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-500 rounded-full" />}
            </button>
          ))}
        </div>
        {loading ? (
          <>
            <SkeletonSlider title={t.home.trending} />
            <SkeletonSlider title={t.home.recentlyAdded} />
            <SkeletonSlider title={t.home.popular} />
          </>
        ) : (
          <>
            {continueWatching.length > 0 && (
              <MovieSlider title={t.home.continueWatching} movies={applyFilter(continueWatching)} />
            )}
            <InterpretersSection />
            <MovieSlider title={t.home.trending} movies={applyFilter(trending)} />
            <MovieSlider title={t.home.recentlyAdded} movies={applyFilter(recent)} />
            <MovieSlider title={t.home.popular} movies={applyFilter(popular)} />
            {action.length > 0 && <MovieSlider title="Action" movies={applyFilter(action)} />}
            {romance.length > 0 && <MovieSlider title="Romance" movies={applyFilter(romance)} />}
            {comedy.length > 0 && <MovieSlider title="Comedy" movies={applyFilter(comedy)} />}
            {drama.length > 0 && <MovieSlider title="Drama" movies={applyFilter(drama)} />}
            {horror.length > 0 && <MovieSlider title="Horror" movies={applyFilter(horror)} />}
            {sciFi.length > 0 && <MovieSlider title="Sci-Fi" movies={applyFilter(sciFi)} />}
            {thriller.length > 0 && <MovieSlider title="Thriller" movies={applyFilter(thriller)} />}
            {(filter === 'all' || filter === 'series') && (
              <MovieSlider title={t.home.series} movies={seriesList} />
            )}
          </>
        )}
      </div>
    </div>
  );
}
