import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Film, Tv, Eye, EyeOff, Trash2, Search, Plus } from 'lucide-react';
import { useQuery, useMutation } from 'convex/react';
import { api } from '@convex/_generated/api';
import type { Id } from '@convex/_generated/dataModel';
import type { Movie } from '../../types';

function toMovie(doc: any): Movie {
  return { ...doc, id: doc._id, created_at: new Date(doc._creationTime).toISOString(), updated_at: new Date(doc._creationTime).toISOString() };
}

export function ManageMovies() {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'movie' | 'series'>('all');
  const [deleting, setDeleting] = useState<string | null>(null);

  const moviesRaw = useQuery(api.movies.adminList);
  const togglePublishMutation = useMutation(api.movies.togglePublish);
  const removeMutation = useMutation(api.movies.remove);

  const movies = (moviesRaw ?? []).map(toMovie);
  const loading = moviesRaw === undefined;

  const togglePublish = async (movie: Movie) => {
    await togglePublishMutation({ id: movie.id as Id<'movies'>, is_published: !movie.is_published });
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this content?')) return;
    setDeleting(id);
    await removeMutation({ id: id as Id<'movies'> });
    setDeleting(null);
  };

  const filtered = movies.filter(
    (m) => (filter === 'all' || m.type === filter) && (!search || m.title.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Manage Content</h1>
        <Link to="/admin/upload"
          className="flex items-center gap-2 px-4 py-2.5 bg-brand-500 hover:bg-brand-400 text-white font-semibold rounded-lg transition-all shadow-glow text-sm">
          <Plus size={16} />Upload New
        </Link>
      </div>
      <div className="flex gap-3 mb-6 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..."
            className="w-full bg-surface-700 border border-surface-500 rounded-lg pl-10 pr-4 py-2.5 text-white placeholder-neutral-500 focus:outline-none focus:border-brand-500 transition-colors text-sm" />
        </div>
        <div className="flex gap-1 bg-surface-800 rounded-lg p-1 border border-surface-600">
          {(['all', 'movie', 'series'] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all capitalize ${filter === f ? 'bg-brand-500 text-white' : 'text-neutral-400 hover:text-white'}`}>
              {f}
            </button>
          ))}
        </div>
      </div>
      <div className="bg-surface-800 rounded-xl border border-surface-600 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-surface-600 bg-surface-700">
                {['Title', 'Type', 'Year', 'Views', 'Status', 'Actions'].map((h, i) => (
                  <th key={h} className={`py-3 px-4 text-neutral-400 font-medium ${i === 5 ? 'text-right' : 'text-left'}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-600">
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i}>{Array.from({ length: 6 }).map((_, j) => <td key={j} className="px-4 py-4"><div className="h-4 rounded skeleton" /></td>)}</tr>
                ))
              ) : filtered.length === 0 ? (
                <tr><td colSpan={6} className="text-center text-neutral-500 py-10">No content found.</td></tr>
              ) : filtered.map((m) => (
                <tr key={m.id} className="hover:bg-surface-700 transition-colors">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      {m.poster_url ? (
                        <img src={m.poster_url} alt={m.title} className="w-8 h-11 rounded object-cover flex-shrink-0" />
                      ) : (
                        <div className="w-8 h-11 rounded bg-surface-600 flex items-center justify-center flex-shrink-0">
                          {m.type === 'series' ? <Tv size={12} className="text-neutral-500" /> : <Film size={12} className="text-neutral-500" />}
                        </div>
                      )}
                      <div>
                        <p className="text-white font-medium line-clamp-1">{m.title}</p>
                        {m.genre?.length && <p className="text-neutral-500 text-xs">{m.genre.slice(0, 2).join(', ')}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${m.type === 'series' ? 'bg-blue-500/20 text-blue-400' : 'bg-brand-500/20 text-brand-400'}`}>{m.type}</span>
                  </td>
                  <td className="px-4 py-3 text-neutral-400">{m.release_year ?? '—'}</td>
                  <td className="px-4 py-3 text-neutral-400">{(m.views_count ?? 0).toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${m.is_published ? 'bg-success-500/20 text-success-400' : 'bg-neutral-700 text-neutral-400'}`}>
                      {m.is_published ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => togglePublish(m)}
                        className="w-8 h-8 rounded-lg bg-surface-600 hover:bg-surface-500 flex items-center justify-center text-neutral-400 hover:text-white transition-all">
                        {m.is_published ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                      <button onClick={() => handleDelete(m.id)} disabled={deleting === m.id}
                        className="w-8 h-8 rounded-lg bg-error-600/20 hover:bg-error-600/40 flex items-center justify-center text-error-400 transition-all">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!loading && (
          <div className="px-5 py-3 border-t border-surface-600 text-neutral-500 text-xs">{filtered.length} of {movies.length} items</div>
        )}
      </div>
    </div>
  );
}
