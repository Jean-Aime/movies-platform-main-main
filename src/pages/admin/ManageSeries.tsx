import { useState } from 'react';
import { Tv, Trash2, Plus, Search, Pencil, X, Save, ChevronDown, ChevronRight, Eye, EyeOff, FileText, Image, Settings } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation } from 'convex/react';
import { api } from '@convex/_generated/api';
import type { Id } from '@convex/_generated/dataModel';
import type { Episode, Movie } from '../../types';
import { MediaInput } from '../../components/MediaInput/MediaInput';

const GENRES = ['Action','Adventure','Comedy','Drama','Horror','Thriller','Romance','Sci-Fi','Animation','Documentary','Fantasy','Crime'];

function toMovie(doc: any): Movie {
  return { ...doc, id: doc._id, created_at: new Date(doc._creationTime).toISOString(), updated_at: new Date(doc._creationTime).toISOString() };
}
function toEpisode(doc: any): Episode {
  return { ...doc, id: doc._id, movie_id: doc.movie_id, created_at: new Date(doc._creationTime).toISOString() };
}

function Field({ label, value, onChange, type = 'text', placeholder, rows }: {
  label: string; value: string; onChange: (v: string) => void;
  type?: string; placeholder?: string; rows?: number;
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

function Toggle({ label, desc, value, onChange }: { label: string; desc: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between py-2.5">
      <div><p className="text-white text-sm font-medium">{label}</p><p className="text-neutral-500 text-xs">{desc}</p></div>
      <button type="button" onClick={() => onChange(!value)}
        className={`w-11 h-6 rounded-full transition-all relative flex-shrink-0 ${value ? 'bg-brand-500' : 'bg-surface-500'}`}>
        <div className={`absolute top-0.5 bottom-0.5 w-5 rounded-full bg-white transition-all ${value ? 'left-5' : 'left-0.5'}`} />
      </button>
    </div>
  );
}

type SeriesForm = {
  title: string; title_fr: string; title_rw: string; title_sw: string;
  description: string; poster_url: string; backdrop_url: string; trailer_url: string;
  release_year: string; language: string; genre: string[]; rating: string;
  is_published: boolean; is_featured: boolean; is_trending: boolean;
};

type EpForm = {
  season_number: string; episode_number: string; title: string; description: string;
  bunny_video_id: string; bunny_library_id: string; duration_minutes: string; thumbnail_url: string;
};

const DEFAULT_EP: EpForm = {
  season_number: '1', episode_number: '1', title: '', description: '',
  bunny_video_id: '', bunny_library_id: '', duration_minutes: '', thumbnail_url: '',
};

function toSeriesForm(s: Movie): SeriesForm {
  return {
    title: s.title, title_fr: s.title_fr ?? '', title_rw: s.title_rw ?? '', title_sw: s.title_sw ?? '',
    description: s.description ?? '', poster_url: s.poster_url ?? '',
    backdrop_url: s.backdrop_url ?? '', trailer_url: s.trailer_url ?? '',
    release_year: s.release_year ? String(s.release_year) : '',
    language: s.language ?? 'en', genre: s.genre ?? [],
    rating: s.rating ? String(s.rating) : '',
    is_published: s.is_published, is_featured: s.is_featured, is_trending: s.is_trending,
  };
}

function toEpForm(ep: Episode): EpForm {
  return {
    season_number: String(ep.season_number), episode_number: String(ep.episode_number),
    title: ep.title, description: ep.description ?? '',
    bunny_video_id: ep.bunny_video_id ?? '', bunny_library_id: ep.bunny_library_id ?? '',
    duration_minutes: ep.duration_minutes ? String(ep.duration_minutes) : '',
    thumbnail_url: ep.thumbnail_url ?? '',
  };
}

export function ManageSeries() {
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  // Series edit modal
  const [editSeries, setEditSeries] = useState<Movie | null>(null);
  const [sf, setSF_] = useState<SeriesForm | null>(null);
  const [sTab, setSTab] = useState<'basic' | 'media' | 'flags'>('basic');
  const [sSaving, setSSaving] = useState(false);
  const setSF = (k: keyof SeriesForm, v: unknown) => setSF_((f) => f ? { ...f, [k]: v } : f);

  // Episode add
  const [addToId, setAddToId] = useState<string | null>(null);
  const [newEp, setNewEp] = useState<EpForm>(DEFAULT_EP);
  const [addSaving, setAddSaving] = useState(false);

  // Episode edit modal
  const [editEp, setEditEp] = useState<Episode | null>(null);
  const [epf, setEpf] = useState<EpForm | null>(null);
  const [epSaving, setEpSaving] = useState(false);
  const setEF = (k: keyof EpForm, v: string) => setEpf((f) => f ? { ...f, [k]: v } : f);

  const moviesRaw = useQuery(api.movies.adminList);
  const episodesRaw = useQuery(api.episodes.getAllForAdmin);
  const updateSeries = useMutation(api.movies.update);
  const removeSeries = useMutation(api.movies.remove);
  const togglePublish = useMutation(api.movies.togglePublish);
  const createEp = useMutation(api.episodes.create);
  const updateEp = useMutation(api.episodes.update);
  const removeEp = useMutation(api.episodes.remove);

  const allSeries = (moviesRaw ?? []).filter((m) => m.type === 'series').map(toMovie);
  const allEps = (episodesRaw ?? []).map(toEpisode);
  const loading = moviesRaw === undefined;

  const filtered = allSeries.filter((s) => !search || s.title.toLowerCase().includes(search.toLowerCase()));
  const getEps = (sid: string) => allEps
    .filter((e) => e.movie_id === sid)
    .sort((a, b) => a.season_number - b.season_number || a.episode_number - b.episode_number);

  // ── Handlers ──────────────────────────────────────────────────────
  const openSeriesEdit = (s: Movie) => { setEditSeries(s); setSF_(toSeriesForm(s)); setSTab('basic'); };
  const closeSeriesEdit = () => { setEditSeries(null); setSF_(null); };
  const toggleGenre = (g: string) => {
    if (!sf) return;
    setSF('genre', sf.genre.includes(g) ? sf.genre.filter((x) => x !== g) : [...sf.genre, g]);
  };

  const handleSeriesSave = async () => {
    if (!editSeries || !sf || !sf.title.trim()) return;
    setSSaving(true);
    try {
      await updateSeries({
        id: editSeries.id as Id<'movies'>, type: 'series',
        title: sf.title, title_fr: sf.title_fr || undefined, title_rw: sf.title_rw || undefined, title_sw: sf.title_sw || undefined,
        description: sf.description || undefined, poster_url: sf.poster_url || undefined,
        backdrop_url: sf.backdrop_url || undefined, trailer_url: sf.trailer_url || undefined,
        release_year: sf.release_year ? parseInt(sf.release_year) : undefined,
        language: sf.language || undefined, genre: sf.genre.length > 0 ? sf.genre : undefined,
        rating: sf.rating ? parseFloat(sf.rating) : undefined,
        is_published: sf.is_published, is_featured: sf.is_featured, is_trending: sf.is_trending,
      });
      closeSeriesEdit();
    } finally { setSSaving(false); }
  };

  const handleAddEp = async (seriesId: string) => {
    if (!newEp.title.trim()) return;
    setAddSaving(true);
    try {
      await createEp({
        movie_id: seriesId as Id<'movies'>,
        season_number: parseInt(newEp.season_number) || 1,
        episode_number: parseInt(newEp.episode_number) || 1,
        title: newEp.title, description: newEp.description || undefined,
        bunny_video_id: newEp.bunny_video_id || undefined,
        bunny_library_id: newEp.bunny_library_id || undefined,
        duration_minutes: newEp.duration_minutes ? parseInt(newEp.duration_minutes) : undefined,
        thumbnail_url: newEp.thumbnail_url || undefined,
      });
      setAddToId(null); setNewEp(DEFAULT_EP);
    } finally { setAddSaving(false); }
  };

  const handleEpSave = async () => {
    if (!editEp || !epf) return;
    setEpSaving(true);
    try {
      await updateEp({
        id: editEp.id as Id<'episodes'>,
        season_number: epf.season_number ? parseInt(epf.season_number) : undefined,
        episode_number: epf.episode_number ? parseInt(epf.episode_number) : undefined,
        title: epf.title || undefined, description: epf.description || undefined,
        bunny_video_id: epf.bunny_video_id || undefined,
        bunny_library_id: epf.bunny_library_id || undefined,
        duration_minutes: epf.duration_minutes ? parseInt(epf.duration_minutes) : undefined,
        thumbnail_url: epf.thumbnail_url || undefined,
      });
      setEditEp(null); setEpf(null);
    } finally { setEpSaving(false); }
  };

  // ── Render ─────────────────────────────────────────────────────────
  return (
    <div className="p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Manage Series</h1>
        <Link to="/admin/upload" className="flex items-center gap-2 px-4 py-2.5 bg-brand-500 hover:bg-brand-400 text-white font-semibold rounded-lg text-sm transition-all shadow-glow">
          <Plus size={16} />Add Series
        </Link>
      </div>

      <div className="relative mb-6">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search series..."
          className="w-full bg-surface-700 border border-surface-500 rounded-lg pl-10 pr-4 py-2.5 text-white placeholder-neutral-500 focus:outline-none focus:border-brand-500 text-sm" />
      </div>

      <div className="space-y-3">
        {loading ? Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="bg-surface-800 rounded-xl border border-surface-600 p-4 animate-pulse h-20" />
        )) : filtered.length === 0 ? (
          <div className="text-center py-16 text-neutral-500 bg-surface-800 rounded-xl border border-surface-600">
            <Tv size={40} className="mx-auto mb-3 text-neutral-700" />
            No series found.
          </div>
        ) : filtered.map((s) => {
          const eps = getEps(s.id);
          const seasons = [...new Set(eps.map((e) => e.season_number))].sort();
          const isExpanded = expanded === s.id;
          return (
            <div key={s.id} className="bg-surface-800 rounded-xl border border-surface-600 overflow-hidden">
              {/* ── Series header row ── */}
              <div className="flex items-center gap-4 p-4">
                {s.poster_url ? (
                  <img src={s.poster_url} alt={s.title} className="w-14 h-20 rounded-lg object-cover flex-shrink-0 border border-surface-600"
                    onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                ) : (
                  <div className="w-14 h-20 rounded-lg bg-surface-600 border border-surface-500 flex items-center justify-center flex-shrink-0">
                    <Tv size={20} className="text-neutral-500" />
                  </div>
                )}
                <div className="flex-1 min-w-0 cursor-pointer" onClick={() => setExpanded(isExpanded ? null : s.id)}>
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-white font-semibold truncate">{s.title}</p>
                    <span className={`px-2 py-0.5 rounded text-xs font-medium flex-shrink-0 ${s.is_published ? 'bg-success-500/20 text-success-400' : 'bg-neutral-700 text-neutral-400'}`}>
                      {s.is_published ? 'Published' : 'Draft'}
                    </span>
                  </div>
                  <p className="text-neutral-500 text-xs mt-0.5">
                    {eps.length} episode{eps.length !== 1 ? 's' : ''} · {seasons.length} season{seasons.length !== 1 ? 's' : ''}
                    {s.release_year ? ` · ${s.release_year}` : ''}
                    {s.rating ? ` · ★ ${s.rating}` : ''}
                  </p>
                  {s.genre && s.genre.length > 0 && (
                    <p className="text-neutral-600 text-xs mt-0.5">{s.genre.slice(0, 3).join(', ')}</p>
                  )}
                </div>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <button onClick={() => openSeriesEdit(s)} title="Edit series"
                    className="w-8 h-8 rounded-lg bg-surface-600 hover:bg-brand-500/20 border border-transparent hover:border-brand-500/40 flex items-center justify-center text-neutral-400 hover:text-brand-400 transition-all">
                    <Pencil size={13} />
                  </button>
                  <button onClick={() => togglePublish({ id: s.id as Id<'movies'>, is_published: !s.is_published })} title="Toggle publish"
                    className="w-8 h-8 rounded-lg bg-surface-600 hover:bg-surface-500 flex items-center justify-center text-neutral-400 hover:text-white transition-all">
                    {s.is_published ? <EyeOff size={13} /> : <Eye size={13} />}
                  </button>
                  <button onClick={() => { setAddToId(addToId === s.id ? null : s.id); setExpanded(s.id); }}
                    className="flex items-center gap-1 px-2.5 py-1.5 bg-brand-500/20 hover:bg-brand-500/30 border border-brand-500/30 text-brand-400 text-xs font-medium rounded-lg transition-all">
                    <Plus size={11} />Episode
                  </button>
                  <button onClick={() => setExpanded(isExpanded ? null : s.id)}
                    className="w-8 h-8 rounded-lg bg-surface-600 hover:bg-surface-500 flex items-center justify-center text-neutral-400 transition-all">
                    {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                  </button>
                  <button onClick={async () => { if (!window.confirm('Delete this series?')) return; setDeleting(s.id); await removeSeries({ id: s.id as Id<'movies'> }); setDeleting(null); }}
                    disabled={deleting === s.id}
                    className="w-8 h-8 rounded-lg bg-error-600/20 hover:bg-error-600/40 flex items-center justify-center text-error-400 transition-all">
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>

              {/* ── Expanded panel ── */}
              {isExpanded && (
                <div className="border-t border-surface-600">
                  {/* Add episode form */}
                  {addToId === s.id && (
                    <div className="p-4 bg-surface-700/40 border-b border-surface-600 space-y-3">
                      <p className="text-white text-sm font-semibold">Add New Episode</p>
                      <div className="grid grid-cols-2 gap-3">
                        <Field label="Season #" value={newEp.season_number} onChange={(v) => setNewEp((f) => ({ ...f, season_number: v }))} type="number" placeholder="1" />
                        <Field label="Episode #" value={newEp.episode_number} onChange={(v) => setNewEp((f) => ({ ...f, episode_number: v }))} type="number" placeholder="1" />
                      </div>
                      <Field label="Title *" value={newEp.title} onChange={(v) => setNewEp((f) => ({ ...f, title: v }))} placeholder="Episode title" />
                      <Field label="Description" value={newEp.description} onChange={(v) => setNewEp((f) => ({ ...f, description: v }))} rows={2} placeholder="Description..." />
                      <div className="grid grid-cols-2 gap-3">
                        <Field label="Duration (min)" value={newEp.duration_minutes} onChange={(v) => setNewEp((f) => ({ ...f, duration_minutes: v }))} type="number" placeholder="45" />
                        <Field label="Bunny Video ID" value={newEp.bunny_library_id === 'convex' ? '' : newEp.bunny_video_id} onChange={(v) => setNewEp((f) => ({ ...f, bunny_video_id: v }))} placeholder="abc123" />
                      </div>
                      <MediaInput label="Upload Video (MP4/WebM — max 1GB)"
                        value={newEp.bunny_library_id === 'convex' ? newEp.bunny_video_id : ''}
                        onChange={(url) => setNewEp((f) => url ? { ...f, bunny_video_id: url, bunny_library_id: 'convex' } : { ...f, bunny_video_id: '', bunny_library_id: '' })}
                        accept="video" />
                      <MediaInput label="Thumbnail" value={newEp.thumbnail_url}
                        onChange={(v) => setNewEp((f) => ({ ...f, thumbnail_url: v }))}
                        accept="image" preview />
                      <div className="flex gap-2">
                        <button onClick={() => handleAddEp(s.id)} disabled={addSaving || !newEp.title.trim()}
                          className="flex items-center gap-1.5 px-4 py-2 bg-brand-500 hover:bg-brand-400 disabled:bg-brand-700 text-white text-xs font-semibold rounded-lg transition-all shadow-glow">
                          <Save size={12} />{addSaving ? 'Saving...' : 'Save Episode'}
                        </button>
                        <button onClick={() => { setAddToId(null); setNewEp(DEFAULT_EP); }}
                          className="px-3 py-2 bg-surface-600 hover:bg-surface-500 text-neutral-400 hover:text-white text-xs rounded-lg transition-all">
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                  {/* Episode list */}
                  {eps.length === 0 ? (
                    <p className="text-neutral-500 text-sm p-5 text-center">No episodes yet. Click "Episode" to add one.</p>
                  ) : (
                    <div className="divide-y divide-surface-600/50">
                      {eps.map((ep) => (
                        <div key={ep.id} className="flex items-center gap-3 px-4 py-3 hover:bg-surface-700/30 transition-colors group">
                          {ep.thumbnail_url ? (
                            <img src={ep.thumbnail_url} alt="" className="w-16 h-10 rounded object-cover flex-shrink-0"
                              onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                          ) : (
                            <div className="w-10 h-10 rounded-lg bg-brand-500/15 flex items-center justify-center flex-shrink-0">
                              <span className="text-brand-400 text-xs font-bold">{ep.episode_number}</span>
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="text-white text-sm font-medium truncate">S{ep.season_number} E{ep.episode_number} — {ep.title}</p>
                            {ep.description && <p className="text-neutral-500 text-xs line-clamp-1 mt-0.5">{ep.description}</p>}
                          </div>
                          <div className="flex items-center gap-2 text-neutral-600 text-xs flex-shrink-0">
                            {ep.duration_minutes && <span>{ep.duration_minutes}m</span>}
                            {ep.bunny_video_id && <span className="px-1.5 py-0.5 bg-brand-500/15 text-brand-500 rounded">Video</span>}
                          </div>
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => { setEditEp(ep); setEpf(toEpForm(ep)); }}
                              className="w-7 h-7 rounded-lg bg-surface-600 hover:bg-brand-500/20 flex items-center justify-center text-neutral-400 hover:text-brand-400 transition-all">
                              <Pencil size={12} />
                            </button>
                            <button onClick={async () => { if (!window.confirm('Delete this episode?')) return; setDeleting(ep.id); await removeEp({ id: ep.id as Id<'episodes'> }); setDeleting(null); }}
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

      {/* ══ Edit Series Modal ══════════════════════════════════════ */}
      {editSeries && sf && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" onClick={closeSeriesEdit} />
          <div className="relative bg-surface-800 rounded-2xl border border-surface-600 w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-surface-600 flex-shrink-0">
              <div>
                <h2 className="text-white font-bold text-lg">Edit Series</h2>
                <p className="text-neutral-500 text-xs mt-0.5 truncate max-w-xs">{editSeries.title}</p>
              </div>
              <button onClick={closeSeriesEdit} className="w-8 h-8 rounded-lg bg-surface-700 hover:bg-surface-600 flex items-center justify-center text-neutral-400 hover:text-white transition-all">
                <X size={16} />
              </button>
            </div>
            <div className="flex gap-1 px-6 pt-4 flex-shrink-0">
              {([['basic', <FileText size={12} />, 'Basic Info'], ['media', <Image size={12} />, 'Images'], ['flags', <Settings size={12} />, 'Settings']] as const).map(([key, icon, label]) => (
                <button key={key} onClick={() => setSTab(key as any)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${sTab === key ? 'bg-brand-500 text-white' : 'text-neutral-400 hover:text-white hover:bg-surface-700'}`}>
                  {icon}{label}
                </button>
              ))}
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
              {sTab === 'basic' && (
                <>
                  <Field label="Title (English) *" value={sf.title} onChange={(v) => setSF('title', v)} placeholder="Series title" />
                  <div className="grid grid-cols-3 gap-3">
                    <Field label="Titre (FR)" value={sf.title_fr} onChange={(v) => setSF('title_fr', v)} placeholder="Titre" />
                    <Field label="Umutwe (RW)" value={sf.title_rw} onChange={(v) => setSF('title_rw', v)} placeholder="Umutwe" />
                    <Field label="Kichwa (SW)" value={sf.title_sw} onChange={(v) => setSF('title_sw', v)} placeholder="Kichwa" />
                  </div>
                  <Field label="Description" value={sf.description} onChange={(v) => setSF('description', v)} rows={3} placeholder="Series description..." />
                  <div className="grid grid-cols-3 gap-3">
                    <Field label="Year" value={sf.release_year} onChange={(v) => setSF('release_year', v)} type="number" placeholder="2024" />
                    <div>
                      <label className="block text-xs font-medium text-neutral-400 mb-1">Language</label>
                      <select value={sf.language} onChange={(e) => setSF('language', e.target.value)}
                        className="w-full bg-surface-700 border border-surface-500 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-brand-500 text-sm">
                        <option value="en">English</option><option value="fr">Français</option>
                        <option value="rw">Kinyarwanda</option><option value="sw">Kiswahili</option>
                      </select>
                    </div>
                    <Field label="Rating (0–10)" value={sf.rating} onChange={(v) => setSF('rating', v)} type="number" placeholder="8.5" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-neutral-400 mb-2">Genres</label>
                    <div className="flex flex-wrap gap-1.5">
                      {GENRES.map((g) => (
                        <button key={g} type="button" onClick={() => toggleGenre(g)}
                          className={`px-2.5 py-1 rounded-full text-xs font-medium transition-all ${sf.genre.includes(g) ? 'bg-brand-500 text-white' : 'bg-surface-600 text-neutral-400 hover:text-white'}`}>
                          {g}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
              {sTab === 'media' && (
                <>
                  <MediaInput label="Poster Image" value={sf.poster_url} onChange={(v) => setSF('poster_url', v)} accept="image" placeholder="https://..." preview />
                  <MediaInput label="Backdrop Image" value={sf.backdrop_url} onChange={(v) => setSF('backdrop_url', v)} accept="image" placeholder="https://..." preview />
                  <MediaInput label="Trailer URL (YouTube)" value={sf.trailer_url} onChange={(v) => setSF('trailer_url', v)} accept="any" placeholder="https://youtube.com/watch?v=..." />
                </>
              )}
              {sTab === 'flags' && (
                <div className="divide-y divide-surface-600">
                  <Toggle label="Published" desc="Visible to all users" value={sf.is_published} onChange={(v) => setSF('is_published', v)} />
                  <Toggle label="Featured" desc="Show on hero banner" value={sf.is_featured} onChange={(v) => setSF('is_featured', v)} />
                  <Toggle label="Trending" desc="Show in trending section" value={sf.is_trending} onChange={(v) => setSF('is_trending', v)} />
                </div>
              )}
            </div>
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-surface-600 flex-shrink-0">
              <button onClick={closeSeriesEdit} className="px-4 py-2 bg-surface-700 hover:bg-surface-600 border border-surface-500 text-neutral-300 text-sm rounded-lg transition-all">Cancel</button>
              <button onClick={handleSeriesSave} disabled={sSaving || !sf.title.trim()}
                className="flex items-center gap-2 px-5 py-2 bg-brand-500 hover:bg-brand-400 disabled:bg-brand-700 text-white text-sm font-semibold rounded-lg transition-all shadow-glow">
                <Save size={14} />{sSaving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══ Edit Episode Modal ════════════════════════════════════ */}
      {editEp && epf && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" onClick={() => { setEditEp(null); setEpf(null); }} />
          <div className="relative bg-surface-800 rounded-2xl border border-surface-600 w-full max-w-lg max-h-[90vh] flex flex-col shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-surface-600 flex-shrink-0">
              <h2 className="text-white font-bold">Edit Episode</h2>
              <button onClick={() => { setEditEp(null); setEpf(null); }} className="w-8 h-8 rounded-lg bg-surface-700 hover:bg-surface-600 flex items-center justify-center text-neutral-400 hover:text-white transition-all">
                <X size={16} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <Field label="Season #" value={epf.season_number} onChange={(v) => setEF('season_number', v)} type="number" />
                <Field label="Episode #" value={epf.episode_number} onChange={(v) => setEF('episode_number', v)} type="number" />
              </div>
              <Field label="Title *" value={epf.title} onChange={(v) => setEF('title', v)} placeholder="Episode title" />
              <Field label="Description" value={epf.description} onChange={(v) => setEF('description', v)} rows={2} placeholder="Description..." />
              <Field label="Duration (min)" value={epf.duration_minutes} onChange={(v) => setEF('duration_minutes', v)} type="number" placeholder="45" />
              <div className="pt-1">
                <Field label="Bunny Video ID" value={epf.bunny_library_id === 'convex' ? '' : epf.bunny_video_id} onChange={(v) => setEF('bunny_video_id', v)} placeholder="abc123..." />
                <div className="flex items-center gap-2 my-2">
                  <div className="flex-1 h-px bg-surface-600" /><span className="text-neutral-500 text-xs">OR</span><div className="flex-1 h-px bg-surface-600" />
                </div>
                <MediaInput label="Upload Video (MP4/WebM — max 1GB)"
                  value={epf.bunny_library_id === 'convex' ? epf.bunny_video_id : ''}
                  onChange={(url) => { if (url) { setEF('bunny_video_id', url); setEF('bunny_library_id', 'convex'); } else { setEF('bunny_video_id', ''); setEF('bunny_library_id', ''); } }}
                  accept="video" />
              </div>
              <MediaInput label="Thumbnail" value={epf.thumbnail_url} onChange={(v) => setEF('thumbnail_url', v)} accept="image" preview />
            </div>
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-surface-600 flex-shrink-0">
              <button onClick={() => { setEditEp(null); setEpf(null); }} className="px-4 py-2 bg-surface-700 hover:bg-surface-600 border border-surface-500 text-neutral-300 text-sm rounded-lg transition-all">Cancel</button>
              <button onClick={handleEpSave} disabled={epSaving}
                className="flex items-center gap-2 px-5 py-2 bg-brand-500 hover:bg-brand-400 disabled:bg-brand-700 text-white text-sm font-semibold rounded-lg transition-all shadow-glow">
                <Save size={14} />{epSaving ? 'Saving...' : 'Save Episode'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
