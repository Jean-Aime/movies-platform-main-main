import { useState } from 'react';
import { useQuery } from 'convex/react';
import { useConvexAuth } from 'convex/react';
import { api } from '@convex/_generated/api';
import { HeroBanner } from '../components/HeroBanner/HeroBanner';
import { MovieSlider } from '../components/MovieSlider/MovieSlider';
import { SkeletonHero, SkeletonSlider } from '../components/Skeleton/Skeleton';
import { AdBanner } from '../components/Ads/AdBanner';
import type { Movie, Advertisement } from '../types';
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
  const bannerAdRaw = useQuery(api.advertisements.getActiveBanner);
  const continueWatchingRaw = useQuery(api.watchHistory.getContinueWatching, isAuthenticated ? {} : 'skip');

  const loading = featuredRaw === undefined || trendingRaw === undefined || recentRaw === undefined;

  const featured = featuredRaw ? toMovie(featuredRaw) : null;
  const trending = (trendingRaw ?? []).map(toMovie);
  const recent = (recentRaw ?? []).map(toMovie);
  const popular = (popularRaw ?? []).map(toMovie);
  const seriesList = (seriesRaw ?? []).map(toMovie);
  const continueWatching = (continueWatchingRaw ?? []).map(toMovie);
  const bannerAd = bannerAdRaw as Advertisement | null | undefined;

  const heroMovie = featured ?? (recent.length > 0 ? recent[0] : null);

  const applyFilter = (movies: Movie[]) =>
    filter === 'all' ? movies : movies.filter((m) => m.type === filter);

  const tabs: { key: FilterTab; label: string }[] = [
    { key: 'all', label: t.home.all },
    { key: 'movie', label: t.home.moviesOnly },
    { key: 'series', label: t.home.seriesOnly },
  ];

  return (
    <div className="animate-fade-in">
      {loading ? <SkeletonHero /> : heroMovie ? <HeroBanner movie={heroMovie} /> : null}
      {bannerAd && (
        <div className="px-4 md:px-6 mt-4">
          <AdBanner ad={bannerAd} />
        </div>
      )}
      <div className="mt-6">
        <div className="flex items-center gap-6 border-b border-surface-600 px-4 md:px-6 mb-6">
          {tabs.map(({ key, label }) => (
            <button key={key} onClick={() => setFilter(key)}
              className={`pb-3 text-sm font-medium transition-colors relative ${filter === key ? 'text-white' : 'text-neutral-500 hover:text-neutral-300'}`}>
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
            <MovieSlider title={t.home.trending} movies={applyFilter(trending)} />
            <MovieSlider title={t.home.recentlyAdded} movies={applyFilter(recent)} />
            <MovieSlider title={t.home.popular} movies={applyFilter(popular)} />
            {(filter === 'all' || filter === 'series') && (
              <MovieSlider title={t.home.series} movies={seriesList} />
            )}
          </>
        )}
      </div>
    </div>
  );
}
