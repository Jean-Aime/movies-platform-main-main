import { useState } from 'react';
import { Tv, Trash2, Plus, Search, Pencil, X, Save, ChevronDown, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation } from 'convex/react';
import { api } from '@convex/_generated/api';
import type { Id } from '@convex/_generated/dataModel';
import type { Episode, Movie } from '../../types';
import { MediaInput } from '../../components/MediaInput/MediaInput';

function toMovie(doc: any): Movie {
  return { ...doc, id: doc._id, created_at: new Date(doc._creationTime).toISOString(), updated_at: new Date(doc._creationTime).toISOString() };
}
function toEpisode(doc: any): Episode {
  return { ...doc, id: doc._id, movie_id: doc.movie_id, created_at: new Date(doc._creationTime).toISOString() };
}

type EpForm = {
  season_number: string; episode_number: string;
  title: string; description: string;
  bunny_video_id: string; bunny_library_id: string;
  duration_minutes: string; thumbnail_url: string;
};

function epToForm(ep: Episode): EpForm {
  return {
    season_number: String(ep.season_number), episode_number: String(ep.episode_number),
    title: ep.title, description: ep.description ?? '',
    bunny_video_id: ep.bunny_video_id ?? '', bunny_library_id: ep.bunny_library_id ?? '',
    duration_minutes: ep.duration_minutes ? String(ep.duration_minutes) : '',
    thumbnail_url: ep.thumbnail_url ?? '',
  };
}

function Field({ label, value, onChange, type = 'text', placeholder, rows }: {
  label: string; value: string; onChange: (v: string) => void; type?: string; placeholder?: string; rows?: number;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-neutral-400 mb-1">{label}</label>
      {rows ? (
        <textarea value={value} onChange={(e) => onChange(e.target.value)} rows={rows}
          className="w-full bg-surface-700 border border-surface-500 rounded-lg px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-brand-500 text-sm resize-none" placeholder={placeholder} />
      ) : (
        <input type={type} value={value} onChange={(e) => onChange(e.target.value)}
          className="w-full bg-surface-700 border border-surface-500 rounded-lg px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-brand-500 text-sm" placeholder={placeholder} />
      )}
    </div>
  );
}

export function ManageSeries() {
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [editingEp, setEditingEp] = useState<Episode | null>(null);
  const [epForm, setEpForm] = useState<EpForm | null>(null);
  const [saving, setSaving] = useState(false);
  const [addingEpTo, setAddingEpTo] = useState<string | null>(null);
  const [newEpForm, setNewEpForm] = useState<EpForm>({ season_number: '1', episode_number: '1', title: '', description: '', bunny_video_id: '', bunny_library_id: '', duration_minutes: '', thumbnail_url: '' });
  const [addingSaving, setAddingSaving] = useState(false);

  const moviesRaw = useQuery(api.movies.adminList);
  const episodesRaw = useQuery(api.episodes.getAllForAdmin);
  const removeEpisodeMutation = useMutation(api.episodes.remove);
  const updateEpisodeMutation = useMutation(api.episodes.update);
  const createEpisodeMutation = useMutation(api.episodes.create);

  const series = (moviesRaw ?? []).filter((m) => m.type === 'series').map(toMovie);
  const episodes = (episodesRaw ?? []).map(toEpisode);
  const loading = moviesRaw === undefined;

  const filteredSeries = series.filter((s) => !search || s.title.toLowerCase().includes(search.toLowerCase()));
  const getEps = (sid: string) => episodes.filter((e) => e.movie_id === sid).sort((a, b) => a.season_number - b.season_number || a.episode_number - b.episode_number);

  const openEdit = (ep: Episode) => { setEditingEp(ep); setEpForm(epToForm(ep)); };
  const closeEdit = () => { setEditingEp(null); setEpForm(null); };

  const handleSave = async () => {
    if (!editingEp || !epForm) return;
    setSaving(true);
    try {
      await updateEpisodeMutation({
        id: editingEp.id as Id<'episodes'>,
        season_number: epForm.season_number ? parseInt(epForm.season_number) : undefined,
        episode_number: epForm.episode_number ? parseInt(epForm.episode_number) : undefined,
        title: epForm.title || undefined,
        description: epForm.description || undefined,
        bunny_video_id: epForm.bunny_video_id || undefined,
        bunny_library_id: epForm.bunny_library_id || undefined,
        duration_minutes: epForm.duration_minutes ? parseInt(epForm.duration_minutes) : undefined,
        thumbnail_url: epForm.thumbnail_url || undefined,
      });
      closeEdit();
    } finally { setSaving(false); }
  };

  const handleAddEpisode = async (seriesId: string) => {
    if (!newEpForm.title.trim()) return;
    setAddingSaving(true);
    try {
      await createEpisodeMutation({
        movie_id: seriesId as Id<'movies'>,
        season_number: parseInt(newEpForm.season_number) || 1,
        episode_number: parseInt(newEpForm.episode_number) || 1,
        title: newEpForm.title,
        description: newEpForm.description || undefined,
        bunny_video_id: newEpForm.bunny_video_id || undefined,
        bunny_library_id: newEpForm.bunny_library_id || undefined,
        duration_minutes: newEpForm.duration_minutes ? parseInt(newEpForm.duration_minutes) : undefined,
        thumbnail_url: newEpForm.thumbnail_url || undefined,
      });
      setAddingEpTo(null);
      setNewEpForm({ season_number: '1', episode_number: '1', title: '', description: '', bunny_video_id: '', bunny_library_id: '', duration_minutes: '', thumbnail_url: '' });
    } finally { setAddingSaving(false); }
  };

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
          className="w-full bg-surface-700 border border-surface-500 rounded-lg pl-10 pr-4 py-2.5 text-white placeholder-neutral-500 focus:outline-none focus:border-brand-500 text-sm" />
      </div>

      <div className="space-y-3">
        {loading ? Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-surface-800 rounded-xl border border-surface-600 p-4">
            <div className="h-4 rounded skeleton w-1/3 mb-3" /><div className="h-3 rounded skeleton w-1/2" />
          </div>
        )) : filteredSeries.length === 0 ? (
          <div className="text-center text-neutral-500 py-12">No series found.</div>
        ) : filteredSeries.map((s) => {
          const eps = getEps(s.id);
          const seasons = [...new Set(eps.map((e) => e.season_number))].sort();
          const isExpanded = expanded === s.id;
          return (
            <div key={s.id} className="bg-surface-800 rounded-xl border border-surface-600 overflow-hidden">
              <div className="flex items-center gap-4 p-4 cursor-pointer hover:bg-surface-700/50 transition-colors"
                onClick={() => setExpanded(isExpanded ? null : s.id)}>
                {s.poster_url ? (
                  <img src={s.poster_url} alt={s.title} className="w-12 h-16 rounded object-cover flex-shrink-0" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                ) : (
                  <div className="w-12 h-16 rounded bg-surface-600 flex items-center justify-center flex-shrink-0"><Tv size={16} className="text-neutral-500" /></div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-white font-semibold truncate">{s.title}</p>
                  <p className="text-neutral-500 text-sm">{eps.length} episodes · {seasons.length} season{seasons.length !== 1 ? 's' : ''}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${s.is_published ? 'bg-success-500/20 text-success-400' : 'bg-neutral-700 text-neutral-400'}`}>
                    {s.is_published ? 'Published' : 'Draft'}
                  </span>
                  <button onClick={(e) => { e.stopPropagation(); setAddingEpTo(addingEpTo === s.id ? null : s.id); setExpanded(s.id); }}
                    className="flex items-center gap-1 px-2.5 py-1.5 bg-brand-500/20 hover:bg-brand-500/30 border border-brand-500/30 text-brand-400 text-xs font-medium rounded-lg transition-all">
                    <Plus size={12} />Add Episode
                  </button>
                  {isExpanded ? <ChevronDown size={16} className="text-neutral-400" /> : <ChevronRight size={16} className="text-neutral-400" />}
                </div>
              </div>

              {isExpanded && (
                <div className="border-t border-surface-600">
                  {/* Add episode form */}
                  {addingEpTo === s.id && (
                    <div className="p-4 bg-surface-750/50 border-b border-surface-600 space-y-3">
                      <p className="text-white text-sm font-semibold mb-2">Add New Episode</p>
                      <div className="grid grid-cols-2 gap-3">
                        <Field label="Season #" value={newEpForm.season_number} onChange={(v) => setNewEpForm((f) => ({ ...f, season_number: v }))} type="number" placeholder="1" />
                        <Field label="Episode #" value={newEpForm.episode_number} onChange={(v) => setNewEpForm((f) => ({ ...f, episode_number: v }))} type="number" placeholder="1" />
                      </div>
                      <Field label="Title *" value={newEpForm.title} onChange={(v) => setNewEpForm((f) => ({ ...f, title: v }))} placeholder="Episode title" />
                      <Field label="Description" value={newEpForm.description} onChange={(v) => setNewEpForm((f) => ({ ...f, description: v }))} placeholder="Description..." rows={2} />
                      <div className="grid grid-cols-2 gap-3">
                        <Field label="Duration (min)" value={newEpForm.duration_minutes} onChange={(v) => setNewEpForm((f) => ({ ...f, duration_minutes: v }))} type="number" placeholder="45" />
                        <Field label="Bunny Video ID" value={newEpForm.bunny_video_id} onChange={(v) => setNewEpForm((f) => ({ ...f, bunny_video_id: v }))} placeholder="abc123" />
                      </div>
                      <MediaInput
                        label="Thumbnail"
                        value={newEpForm.thumbnail_url}
                        onChange={(v) => setNewEpForm((f) => ({ ...f, thumbnail_url: v }))}
                        accept="image"
                        placeholder="https://..."
                        preview
                      />
                      <div className="flex gap-2">
                        <button onClick={() => handleAddEpisode(s.id)} disabled={addingSaving || !newEpForm.title.trim()}
                          className="flex items-center gap-1.5 px-4 py-2 bg-brand-500 hover:bg-brand-400 disabled:bg-brand-700 text-white text-xs font-semibold rounded-lg transition-all">
                          <Save size={12} />{addingSaving ? 'Saving...' : 'Save Episode'}
                        </button>
                        <button onClick={() => setAddingEpTo(null)} className="px-3 py-2 bg-surface-700 hover:bg-surface-600 text-neutral-400 text-xs rounded-lg transition-all">Cancel</button>
                      </div>
                    </div>
                  )}

                  {/* Episode list */}
                  {eps.length === 0 ? (
                    <p className="text-neutral-500 text-sm p-4 text-center">No episodes yet. Click "Add Episode" above.</p>
                  ) : (
                    <div className="divide-y divide-surface-600/50">
                      {eps.map((ep) => (
                        <div key={ep.id} className="flex items-center gap-3 px-4 py-3 hover:bg-surface-700/40 transition-colors">
                          <div className="w-9 h-9 rounded-lg bg-brand-500/15 flex items-center justify-center flex-shrink-0">
                            <span className="text-brand-400 text-xs font-bold">{ep.episode_number}</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-white text-sm font-medium truncate">S{ep.season_number} E{ep.episode_number} — {ep.title}</p>
                            {ep.description && <p className="text-neutral-500 text-xs line-clamp-1 mt-0.5">{ep.description}</p>}
                          </div>
                          {ep.duration_minutes && <span className="text-neutral-500 text-xs flex-shrink-0">{ep.duration_minutes}m</span>}
                          <div className="flex items-center gap-1.5">
                            <button onClick={() => openEdit(ep)} title="Edit"
                              className="w-7 h-7 rounded-lg bg-surface-600 hover:bg-brand-500/20 flex items-center justify-center text-neutral-400 hover:text-brand-400 transition-all">
                              <Pencil size={12} />
                            </button>
                            <button onClick={async () => { if (!window.confirm('Delete episode?')) return; setDeleting(ep.id); await removeEpisodeMutation({ id: ep.id as Id<'episodes'> }); setDeleting(null); }}
                              disabled={deleting === ep.id}
                              className="w-7 h-7 rounded-lg bg-error-600/20 hover:bg-error-600/40 flex items-center justify-center text-error-400 transition-all">
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Edit Episode Modal */}
      {editingEp && epForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={closeEdit} />
          <div className="relative bg-surface-800 rounded-2xl border border-surface-600 w-full max-w-lg shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-surface-600">
              <h2 className="text-white font-bold">Edit Episode</h2>
              <button onClick={closeEdit} className="w-8 h-8 rounded-lg bg-surface-700 hover:bg-surface-600 flex items-center justify-center text-neutral-400 hover:text-white transition-all">
                <X size={16} />
              </button>
            </div>
            <div className="px-6 py-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <Field label="Season #" value={epForm.season_number} onChange={(v) => setEpForm((f) => f ? { ...f, season_number: v } : f)} type="number" />
                <Field label="Episode #" value={epForm.episode_number} onChange={(v) => setEpForm((f) => f ? { ...f, episode_number: v } : f)} type="number" />
              </div>
              <Field label="Title" value={epForm.title} onChange={(v) => setEpForm((f) => f ? { ...f, title: v } : f)} placeholder="Episode title" />
              <Field label="Description" value={epForm.description} onChange={(v) => setEpForm((f) => f ? { ...f, description: v } : f)} rows={2} placeholder="Description..." />
              <div className="grid grid-cols-2 gap-3">
                <Field label="Duration (min)" value={epForm.duration_minutes} onChange={(v) => setEpForm((f) => f ? { ...f, duration_minutes: v } : f)} type="number" />
                <Field label="Bunny Library ID" value={epForm.bunny_library_id} onChange={(v) => setEpForm((f) => f ? { ...f, bunny_library_id: v } : f)} />
              </div>
              <Field label="Bunny Video ID" value={epForm.bunny_library_id === 'convex' ? '' : epForm.bunny_video_id} onChange={(v) => setEpForm((f) => f ? { ...f, bunny_video_id: v } : f)} />
              <div className="flex items-center gap-2 my-1">
                <div className="flex-1 h-px bg-surface-600" />
                <span className="text-neutral-500 text-xs">OR upload video</span>
                <div className="flex-1 h-px bg-surface-600" />
              </div>
              <MediaInput
                label="Upload Episode Video (MP4/WebM — max 50MB)"
                value={epForm.bunny_library_id === 'convex' ? epForm.bunny_video_id : ''}
                onChange={(url) => {
                  if (url) {
                    setEpForm((f) => f ? { ...f, bunny_video_id: url, bunny_library_id: 'convex' } : f);
                  } else {
                    setEpForm((f) => f ? { ...f, bunny_video_id: '', bunny_library_id: '' } : f);
                  }
                }}
                accept="video"
                placeholder="https://..."
              />
              <MediaInput
                label="Thumbnail"
                value={epForm.thumbnail_url}
                onChange={(v) => setEpForm((f) => f ? { ...f, thumbnail_url: v } : f)}
                accept="image"
                placeholder="https://..."
                preview
              />
            </div>
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-surface-600">
              <button onClick={closeEdit} className="px-4 py-2 bg-surface-700 hover:bg-surface-600 border border-surface-500 text-neutral-300 text-sm rounded-lg transition-all">Cancel</button>
              <button onClick={handleSave} disabled={saving}
                className="flex items-center gap-2 px-5 py-2 bg-brand-500 hover:bg-brand-400 disabled:bg-brand-700 text-white text-sm font-semibold rounded-lg transition-all shadow-glow">
                <Save size={14} />{saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
