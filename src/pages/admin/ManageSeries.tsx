import { useState } from 'react';
import { Tv, Trash2, Plus, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation } from 'convex/react';
import { api } from '@convex/_generated/api';
import type { Id } from '@convex/_generated/dataModel';
import type { Episode, Movie } from '../../types';

function toMovie(doc: any): Movie {
  return { ...doc, id: doc._id, created_at: new Date(doc._creationTime).toISOString(), updated_at: new Date(doc._creationTime).toISOString() };
}
function toEpisode(doc: any): Episode {
  return { ...doc, id: doc._id, movie_id: doc.movie_id, created_at: new Date(doc._creationTime).toISOString() };
}

export function ManageSeries() {
  const [search, setSearch] = useState('');
  const [selectedSeriesId, setSelectedSeriesId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  const moviesRaw = useQuery(api.movies.adminList);
  const episodesRaw = useQuery(api.episodes.getAllForAdmin);
  const removeEpisodeMutation = useMutation(api.episodes.remove);

  const series = (moviesRaw ?? []).filter((m) => m.type === 'series').map(toMovie);
  const episodes = (episodesRaw ?? []).map(toEpisode);
  const loading = moviesRaw === undefined;

  const handleDeleteEpisode = async (id: string) => {
    if (!window.confirm('Delete this episode?')) return;
    setDeleting(id);
    await removeEpisodeMutation({ id: id as Id<'episodes'> });
    setDeleting(null);
  };

  const filteredSeries = series.filter((s) => !search || s.title.toLowerCase().includes(search.toLowerCase()));
  const getEpisodesForSeries = (seriesId: string) => episodes.filter((e) => e.movie_id === seriesId);

  return (
    <div className="p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Manage Series</h1>
        <Link to="/admin/upload"
          className="flex items-center gap-2 px-4 py-2.5 bg-brand-500 hover:bg-brand-400 text-white font-semibold rounded-lg transition-all shadow-glow text-sm">
          <Plus size={16} />Add Series
        </Link>
      </div>

      <div className="relative mb-6">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search series..."
          className="w-full bg-surface-700 border border-surface-500 rounded-lg pl-10 pr-4 py-2.5 text-white placeholder-neutral-500 focus:outline-none focus:border-brand-500 transition-colors text-sm" />
      </div>

      <div className="space-y-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-surface-800 rounded-xl border border-surface-600 p-4">
              <div className="h-4 rounded skeleton w-1/3 mb-4" />
              <div className="h-3 rounded skeleton w-1/2" />
            </div>
          ))
        ) : filteredSeries.length === 0 ? (
          <div className="text-center text-neutral-500 py-10">No series found.</div>
        ) : filteredSeries.map((s) => {
          const seriesEpisodes = getEpisodesForSeries(s.id);
          const seasons = [...new Set(seriesEpisodes.map((e) => e.season_number))].sort();
          return (
            <div key={s.id} className="bg-surface-800 rounded-xl border border-surface-600 overflow-hidden">
              <div
                className="flex items-center gap-4 p-4 cursor-pointer hover:bg-surface-700 transition-colors"
                onClick={() => setSelectedSeriesId(selectedSeriesId === s.id ? null : s.id)}>
                {s.poster_url ? (
                  <img src={s.poster_url} alt={s.title} className="w-12 h-16 rounded object-cover" />
                ) : (
                  <div className="w-12 h-16 rounded bg-surface-600 flex items-center justify-center"><Tv size={16} className="text-neutral-500" /></div>
                )}
                <div className="flex-1">
                  <p className="text-white font-medium">{s.title}</p>
                  <p className="text-neutral-500 text-sm">{seriesEpisodes.length} episodes across {seasons.length} season{seasons.length !== 1 ? 's' : ''}</p>
                </div>
                <span className={`px-2 py-0.5 rounded text-xs font-medium ${s.is_published ? 'bg-success-500/20 text-success-400' : 'bg-neutral-700 text-neutral-400'}`}>
                  {s.is_published ? 'Published' : 'Draft'}
                </span>
              </div>
              {selectedSeriesId === s.id && seriesEpisodes.length > 0 && (
                <div className="border-t border-surface-600 divide-y divide-surface-600">
                  {seriesEpisodes.map((ep) => (
                    <div key={ep.id} className="flex items-center gap-4 px-4 py-3 hover:bg-surface-700 transition-colors">
                      <div className="w-10 h-10 rounded-lg bg-brand-500/20 flex items-center justify-center flex-shrink-0">
                        <span className="text-brand-400 text-xs font-bold">{ep.episode_number}</span>
                      </div>
                      <div className="flex-1">
                        <p className="text-white text-sm">S{ep.season_number} E{ep.episode_number} — {ep.title}</p>
                        {ep.description && <p className="text-neutral-500 text-xs mt-0.5 line-clamp-1">{ep.description}</p>}
                      </div>
                      {ep.duration_minutes && <span className="text-neutral-500 text-xs">{ep.duration_minutes}m</span>}
                      <button onClick={() => handleDeleteEpisode(ep.id)} disabled={deleting === ep.id}
                        className="w-8 h-8 rounded-lg bg-error-600/20 hover:bg-error-600/40 flex items-center justify-center text-error-400 transition-all">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
