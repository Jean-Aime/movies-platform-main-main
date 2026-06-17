import { useState } from 'react';
import { Tv, Trash2, Plus, Search, Pencil, X, Save, ChevronDown, ChevronRight, Eye, EyeOff, Star, FileText, Image, Video, Settings } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation } from 'convex/react';
import { api } from '@convex/_generated/api';
import type { Id } from '@convex/_generated/dataModel';
import type { Episode, Movie } from '../../types';
import { MediaInput } from '../../components/MediaInput/MediaInput';

const GENRES = ['Action', 'Adventure', 'Comedy', 'Drama', 'Horror', 'Thriller', 'Romance', 'Sci-Fi', 'Animation', 'Documentary', 'Fantasy', 'Crime'];

function toMovie(doc: any): Movie {
  return { ...doc, id: doc._id, created_at: new Date(doc._creationTime).toISOString(), updated_at: new Date(doc._creationTime).toISOString() };
}
function toEpisode(doc: any): Episode {
  return { ...doc, id: doc._id, movie_id: doc.movie_id, created_at: new Date(doc._creationTime).toISOString() };
}

/* ── shared small field ─────────────────────────────────────── */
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
    <div className="flex items-center justify-between py-2">
      <div><p className="text-white text-sm font-medium">{label}</p><p className="text-neutral-500 text-xs">{desc}</p></div>
      <button type="button" onClick={() => onChange(!value)}
        className={`w-11 h-6 rounded-full transition-all relative flex-shrink-0 ${value ? 'bg-brand-500' : 'bg-surface-500'}`}>
        <div className={`absolute top-0.5 bottom-0.5 w-5 rounded-full bg-white transition-all ${value ? 'left-5' : 'left-0.5'}`} />
      </button>
    </div>
  );
}

/* ── Series edit form types ─────────────────────────────────── */
type SeriesForm = {
  title: string; title_fr: string; title_rw: string; title_sw: string;
  description: string;
  poster_url: string; backdrop_url: string; trailer_url: string;
  release_year: string; language: string; genre: string[]; rating: string;
  is_published: boolean; is_featured: boolean; is_trending: boolean;
};

function seriesToForm(s: Movie): SeriesForm {
  return {
    title: s.title, title_fr: s.title_fr ?? '', title_rw: s.title_rw ?? '', title_sw: s.title_sw ?? '',
    description: s.description ?? '',
    poster_url: s.poster_url ?? '', backdrop_url: s.backdrop_url ?? '', trailer_url: s.trailer_url ?? '',
    release_year: s.release_year ? String(s.release_year) : '',
    language: s.language ?? 'en', genre: s.genre ?? [], rating: s.rating ? String(s.rating) : '',
    is_published: s.is_published, is_featured: s.is_featured, is_trending: s.is_trending,
  };
}

/* ── Episode form type ──────────────────────────────────────── */
type EpForm = {
  season_number: string; episode_number: string;
  title: string; description: string;
  bunny_video_id: string; bunny_library_id: string;
  duration_minutes: string; thumbnail_url: string;
};

const defaultEpForm: EpForm = {
  season_number: '1', episode_number: '1', title: '', description: '',
  bunny_video_id: '', bunny_library_id: '', duration_minutes: '', thumbnail_url: '',
};

function epToForm(ep: Episode): EpForm {
  return {
    season_number: String(ep.season_number), episode_number: String(ep.episode_number),
    title: ep.title, description: ep.description ?? '',
    bunny_video_id: ep.bunny_library_id === 'convex' ? ep.bunny_video_id ?? '' : ep.bunny_video_id ?? '',
    bunny_library_id: ep.bunny_library_id ?? '',
    duration_minutes: ep.duration_minutes ? String(ep.duration_minutes) : '',
    thumbnail_url: ep.thumbnail_url ?? '',
  };
}

/* ═══════════════════════════════════════════════════════════════
   Main Component
═══════════════════════════════════════════════════════════════ */
export function ManageSeries() {
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  /* series edit */
  const [editingSeries, setEditingSeries] = useState<Movie | null>(null);
  const [seriesForm, setSeriesForm] = useState<SeriesForm | null>(null);
  const [seriesTab, setSeriesTab] = useState<'basic' | 'media' | 'flags'>('basic');
  const [seriesSaving, setSeriesSaving] = useState(false);

  /* episode edit */
  const [editingEp, setEditingEp] = useState<Episode | null>(null);
  const [epForm, setEpForm] = useState<EpForm | null>(null);
  const [epSaving, setEpSaving] = useState(false);

  /* add episode */
  const [addingEpTo, setAddingEpTo] = useState<string | null>(null);
  const [newEpForm, setNewEpForm] = useState<EpForm>(defaultEpForm);
  const [addEpSaving, setAddEpSaving] = useState(false);

  /* queries */
  const moviesRaw = useQuery(api.movies.adminList);
  const episodesRaw = useQuery(api.episodes.getAllForAdmin);

  /* mutations */
  const updateSeriesMutation = useMutation(api.movies.update);
  const removeSeriesMutation = useMutation(api.movies.remove);
  const togglePublishMutation = useMutation(api.movies.togglePublish);
  const updateEpMutation = useMutation(api.episodes.update);
  const removeEpMutation = useMutation(api.episodes.remove);
  const createEpMutation = useMutation(api.episodes.create);

  const seriesList = (moviesRaw ?? []).filter((m) => m.type === 'series').map(toMovie);
  const episodes = (episodesRaw ?? []).map(toEpisode);
  const loading = moviesRaw === undefined;

  const filtered = seriesList.filter((s) => !search || s.title.toLowerCase().includes(search.toLowerCase()));
  const getEps = (sid: string) => episodes.filter((e) => e.movie_id === sid).sort((a, b) => a.season_number - b.season_number || a.episode_number - b.episode_number);

  /* ── series handlers ──────────────────────────────────────── */
  const openSeriesEdit = (s: Movie) => { setEditingSeries(s); setSeriesForm(seriesToForm(s)); setSeriesTab('basic'); };
  const closeSeriesEdit = () => { setEditingSeries(null); setSeriesForm(null); };
  const setSF = (key: keyof SeriesForm, val: unknown) => setSeriesForm((f) => f ? { ...f, [key]: val } : f);
  const toggleGenre = (g: string) => {
    if (!seriesForm) return;
    setSF('genre', seriesForm.genre.includes(g) ? seriesForm.genre.filter((x) => x !== g) : [...seriesForm.genre, g]);
  };

  const handleSeriesSave = async () => {
    if (!editingSeries || !seriesForm || !seriesForm.title.trim()) return;
    setSeriesSaving(true);
    try {
      await updateSeriesMutation({
        id: editingSeries.id as Id<'movies'>,
        title: seriesForm.title,
        title_fr: seriesForm.title_fr || undefined,
        title_rw: seriesForm.title_rw || undefined,
        title_sw: seriesForm.title_sw || undefined,
        description: seriesForm.description || undefined,
        type: 'series',
        poster_url: seriesForm.poster_url || undefined,
        backdrop_url: seriesForm.backdrop_url || undefined,
        trailer_url: seriesForm.trailer_url || undefined,
        release_year: seriesForm.release_year ? parseInt(seriesForm.release_year) : undefined,
        language: seriesForm.language || undefined,
        genre: seriesForm.genre.length > 0 ? seriesForm.genre : undefined,
        rating: seriesForm.rating ? parseFloat(seriesForm.rating) : undefined,
        is_published: seriesForm.is_published,
        is_featured: seriesForm.is_featured,
        is_trending: seriesForm.is_trending,
      });
      closeSeriesEdit();
    } finally { setSeriesSaving(false); }
  };

  /* ── episode handlers ─────────────────────────────────────── */
  const openEpEdit = (ep: Episode) => { setEditingEp(ep); setEpForm(epToForm(ep)); };
  const closeEpEdit = () => { setEditingEp(null); setEpForm(null); };

  const handleEpSave = async () => {
    if (!editingEp || !epForm) return;
    setEpSaving(true);
    try {
      await updateEpMutation({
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
      closeEpEdit();
    } finally { setEpSaving(false); }
  };

  const handleAddEp = async (seriesId: string) => {
    if (!newEpForm.title.trim()) return;
    setAddEpSaving(true);
    try {
      await createEpMutation({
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
      setNewEpForm(defaultEpForm);
    } finally { setAddEpSaving(false); }
  };

  return (
    <div className="p-6 animate-fade-in">

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Manage Series</h1>
        <Link to="/admin/series/create" className="flex items-center gap-2 px-4 py-2.5 bg-brand-500 hover:bg-brand-400 text-white font-semibold rounded-lg shadow-glow text-sm transition-all">
          <Plus size={16} />Add Series
        </Link>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search series..."
          className="w-full bg-surface-700 border border-surface-500 rounded-lg pl-10 pr-4 py-2.5 text-white placeholder-neutral-500 focus:outline-none focus:border-brand-500 text-sm" />
      </div>

      {/* Series list */}
      <div className="space-y-3">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-surface-800 rounded-xl border border-surface-600 p-4 animate-pulse">
              <div className="h-4 rounded bg-surface-700 w-1/3 mb-2" /><div className="h-3 rounded bg-surface-700 w-1/2" />
            </div>
          ))
        ) : filtered.length === 0 ? (
          <div className="text-center text-neutral-500 py-16 bg-surface-800 rounded-xl border border-surface-600">
            <Tv size={40} className="mx-auto mb-3 opacity-30" />
            <p>No series found. <Link to="/admin/series/create" className="text-brand-400 hover:underline">Add one →</Link></p>
          </div>
        ) : filtered.map((s) => {
          const eps = getEps(s.id);
          const seasons = [...new Set(eps.map((e) => e.season_number))].sort();
          const isOpen = expanded === s.id;

          return (
            <div key={s.id} className="bg-surface-800 rounded-xl border border-surface-600 overflow-hidden">

              {/* Series row */}
              <div className="flex items-center gap-4 p-4">
                {/* Poster */}
                <div className="w-14 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-surface-700 cursor-pointer" onClick={() => setExpanded(isOpen ? null : s.id)}>
                  {s.poster_url
                    ? <img src={s.poster_url} alt={s.title} className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                    : <div className="w-full h-full flex items-center justify-center"><Tv size={18} className="text-neutral-500" /></div>
                  }
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0 cursor-pointer" onClick={() => setExpanded(isOpen ? null : s.id)}>
                  <p className="text-white font-semibold truncate">{s.title}</p>
                  <div className="flex items-center gap-3 mt-0.5 flex-wrap">
                    <span className="text-neutral-500 text-xs">{eps.length} episodes · {seasons.length} season{seasons.length !== 1 ? 's' : ''}</span>
                    {s.release_year && <span className="text-neutral-500 text-xs">{s.release_year}</span>}
                    {s.rating && <span className="text-warning-400 text-xs flex items-center gap-0.5"><Star size={10} fill="currentColor" />{s.rating}</span>}
                    {s.genre?.slice(0, 2).map(g => <span key={g} className="text-neutral-600 text-xs">{g}</span>)}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${s.is_published ? 'bg-success-500/20 text-success-400' : 'bg-neutral-700 text-neutral-400'}`}>
                    {s.is_published ? 'Live' : 'Draft'}
                  </span>
                  <button onClick={() => openSeriesEdit(s)} title="Edit series details"
                    className="w-8 h-8 rounded-lg bg-surface-600 hover:bg-brand-500/20 border border-transparent hover:border-brand-500/40 flex items-center justify-center text-neutral-400 hover:text-brand-400 transition-all">
                    <Pencil size={13} />
                  </button>
                  <button onClick={() => togglePublishMutation({ id: s.id as Id<'movies'>, is_published: !s.is_published })} title={s.is_published ? 'Unpublish' : 'Publish'}
                    className="w-8 h-8 rounded-lg bg-surface-600 hover:bg-surface-500 flex items-center justify-center text-neutral-400 hover:text-white transition-all">
                    {s.is_published ? <EyeOff size={13} /> : <Eye size={13} />}
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); setAddingEpTo(addingEpTo === s.id ? null : s.id); setExpanded(s.id); }}
                    className="flex items-center gap-1 px-2.5 py-1.5 bg-brand-500/15 hover:bg-brand-500/25 border border-brand-500/30 text-brand-400 text-xs font-medium rounded-lg transition-all">
                    <Plus size={11} />Episode
                  </button>
                  <button onClick={async () => { if (!window.confirm(`Delete "${s.title}" and all its episodes?`)) return; setDeleting(s.id); await removeSeriesMutation({ id: s.id as Id<'movies'> }); setDeleting(null); }}
                    disabled={deleting === s.id}
                    className="w-8 h-8 rounded-lg bg-error-600/20 hover:bg-error-600/40 flex items-center justify-center text-error-400 transition-all">
                    <Trash2 size={13} />
                  </button>
                  <button onClick={() => setExpanded(isOpen ? null : s.id)}
                    className="w-8 h-8 rounded-lg bg-surface-600 flex items-center justify-center text-neutral-400 transition-all">
                    {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                  </button>
                </div>
              </div>

              {/* Expanded: add episode + episode list */}
              {isOpen && (
                <div className="border-t border-surface-600">

                  {/* Add episode inline form */}
                  {addingEpTo === s.id && (
                    <div className="p-4 bg-surface-750/30 border-b border-surface-600">
                      <p className="text-white text-sm font-semibold mb-3 flex items-center gap-2"><Plus size={14} className="text-brand-400" />New Episode</p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
                        <Field label="Season #" value={newEpForm.season_number} onChange={(v) => setNewEpForm((f) => ({ ...f, season_number: v }))} type="number" placeholder="1" />
                        <Field label="Episode #" value={newEpForm.episode_number} onChange={(v) => setNewEpForm((f) => ({ ...f, episode_number: v }))} type="number" placeholder="1" />
                        <Field label="Duration (min)" value={newEpForm.duration_minutes} onChange={(v) => setNewEpForm((f) => ({ ...f, duration_minutes: v }))} type="number" placeholder="45" />
                        <div className="flex items-end">
                          <div className="w-full h-9 bg-surface-700 rounded-lg border border-surface-500 flex items-center px-3 text-neutral-500 text-xs">auto-number</div>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                        <Field label="Title *" value={newEpForm.title} onChange={(v) => setNewEpForm((f) => ({ ...f, title: v }))} placeholder="Episode title" />
                        <Field label="Description" value={newEpForm.description} onChange={(v) => setNewEpForm((f) => ({ ...f, description: v }))} placeholder="Short description..." />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                        <MediaInput label="Thumbnail" value={newEpForm.thumbnail_url} onChange={(v) => setNewEpForm((f) => ({ ...f, thumbnail_url: v }))} accept="image" placeholder="https://..." preview />
                        <MediaInput
                          label="Episode Video"
                          value={newEpForm.bunny_library_id === 'convex' ? newEpForm.bunny_video_id : ''}
                          onChange={(url) => setNewEpForm((f) => url ? { ...f, bunny_video_id: url, bunny_library_id: 'convex' } : { ...f, bunny_video_id: '', bunny_library_id: '' })}
                          accept="video"
                          placeholder="https://..."
                        />
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => handleAddEp(s.id)} disabled={addEpSaving || !newEpForm.title.trim()}
                          className="flex items-center gap-1.5 px-4 py-2 bg-brand-500 hover:bg-brand-400 disabled:bg-brand-700 text-white text-xs font-semibold rounded-lg transition-all">
                          <Save size={12} />{addEpSaving ? 'Saving...' : 'Save Episode'}
                        </button>
                        <button onClick={() => { setAddingEpTo(null); setNewEpForm(defaultEpForm); }}
                          className="px-3 py-2 bg-surface-700 hover:bg-surface-600 text-neutral-400 text-xs rounded-lg transition-all">Cancel</button>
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
                          {ep.thumbnail_url
                            ? <img src={ep.thumbnail_url} alt="" className="w-16 h-9 rounded object-cover flex-shrink-0" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                            : <div className="w-16 h-9 rounded bg-surface-700 flex items-center justify-center flex-shrink-0"><span className="text-neutral-500 text-xs font-bold">E{ep.episode_number}</span></div>
                          }
                          <div className="flex-1 min-w-0">
                            <p className="text-white text-sm font-medium truncate">S{ep.season_number} E{ep.episode_number} — {ep.title}</p>
                            {ep.description && <p className="text-neutral-500 text-xs line-clamp-1 mt-0.5">{ep.description}</p>}
                          </div>
                          <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                            {ep.duration_minutes && <span className="text-neutral-500 text-xs">{ep.duration_minutes}m</span>}
                            {ep.bunny_video_id && <span className="w-2 h-2 rounded-full bg-green-500 flex-shrink-0" title="Has video" />}
                            <button onClick={() => openEpEdit(ep)} className="w-7 h-7 rounded-lg bg-surface-600 hover:bg-brand-500/20 flex items-center justify-center text-neutral-400 hover:text-brand-400 transition-all">
                              <Pencil size={12} />
                            </button>
                            <button onClick={async () => { if (!window.confirm('Delete episode?')) return; setDeleting(ep.id); await removeEpMutation({ id: ep.id as Id<'episodes'> }); setDeleting(null); }}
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

      {/* ══════════════════════════════════════════════════════
          Edit Series Modal — full metadata form
      ══════════════════════════════════════════════════════ */}
      {editingSeries && seriesForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={closeSeriesEdit} />
          <div className="relative bg-surface-800 rounded-2xl border border-surface-600 w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl">

            {/* Modal header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-surface-600 flex-shrink-0">
              <div className="flex items-center gap-3">
                {editingSeries.poster_url && <img src={editingSeries.poster_url} alt="" className="w-8 h-11 rounded object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />}
                <div>
                  <h2 className="text-white font-bold">Edit Series</h2>
                  <p className="text-neutral-500 text-xs truncate max-w-xs">{editingSeries.title}</p>
                </div>
              </div>
              <button onClick={closeSeriesEdit} className="w-8 h-8 rounded-lg bg-surface-700 hover:bg-surface-600 flex items-center justify-center text-neutral-400 hover:text-white transition-all">
                <X size={16} />
              </button>
            </div>

            {/* Tab bar */}
            <div className="flex gap-1 px-6 pt-4 pb-0 flex-shrink-0">
              {([
                { key: 'basic' as const, icon: <FileText size={12} />, label: 'Basic Info' },
                { key: 'media' as const, icon: <Image size={12} />, label: 'Images' },
                { key: 'flags' as const, icon: <Settings size={12} />, label: 'Settings' },
              ]).map(({ key, icon, label }) => (
                <button key={key} onClick={() => setSeriesTab(key)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${seriesTab === key ? 'bg-brand-500 text-white' : 'text-neutral-400 hover:text-white hover:bg-surface-700'}`}>
                  {icon}{label}
                </button>
              ))}
            </div>

            {/* Scrollable body */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">

              {seriesTab === 'basic' && (
                <>
                  <Field label="Title (EN) *" value={seriesForm.title} onChange={(v) => setSF('title', v)} placeholder="Series title" />
                  <div className="grid grid-cols-3 gap-3">
                    <Field label="Titre (FR)" value={seriesForm.title_fr} onChange={(v) => setSF('title_fr', v)} placeholder="Titre" />
                    <Field label="Umutwe (RW)" value={seriesForm.title_rw} onChange={(v) => setSF('title_rw', v)} placeholder="Umutwe" />
                    <Field label="Kichwa (SW)" value={seriesForm.title_sw} onChange={(v) => setSF('title_sw', v)} placeholder="Kichwa" />
                  </div>
                  <Field label="Description" value={seriesForm.description} onChange={(v) => setSF('description', v)} placeholder="Series description..." rows={3} />
                  <div className="grid grid-cols-3 gap-3">
                    <Field label="Year" value={seriesForm.release_year} onChange={(v) => setSF('release_year', v)} type="number" placeholder="2024" />
                    <Field label="Rating (0–10)" value={seriesForm.rating} onChange={(v) => setSF('rating', v)} type="number" placeholder="8.5" />
                    <div>
                      <label className="block text-xs font-medium text-neutral-400 mb-1">Language</label>
                      <select value={seriesForm.language} onChange={(e) => setSF('language', e.target.value)}
                        className="w-full bg-surface-700 border border-surface-500 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-brand-500 text-sm">
                        <option value="en">English</option>
                        <option value="fr">Français</option>
                        <option value="rw">Kinyarwanda</option>
                        <option value="sw">Kiswahili</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-neutral-400 mb-2">Genres</label>
                    <div className="flex flex-wrap gap-1.5">
                      {GENRES.map((g) => (
                        <button key={g} type="button" onClick={() => toggleGenre(g)}
                          className={`px-2.5 py-1 rounded-full text-xs font-medium transition-all ${seriesForm.genre.includes(g) ? 'bg-brand-500 text-white' : 'bg-surface-600 text-neutral-400 hover:text-white'}`}>
                          {g}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {seriesTab === 'media' && (
                <>
                  <MediaInput label="Poster Image" value={seriesForm.poster_url} onChange={(v) => setSF('poster_url', v)} accept="image" placeholder="https://..." preview />
                  <MediaInput label="Backdrop Image" value={seriesForm.backdrop_url} onChange={(v) => setSF('backdrop_url', v)} accept="image" placeholder="https://..." preview />
                  <MediaInput label="Trailer URL (YouTube)" value={seriesForm.trailer_url} onChange={(v) => setSF('trailer_url', v)} accept="any" placeholder="https://youtube.com/watch?v=..." />
                </>
              )}

              {seriesTab === 'flags' && (
                <div className="divide-y divide-surface-600">
                  <Toggle label="Published" desc="Visible to all users" value={seriesForm.is_published} onChange={(v) => setSF('is_published', v)} />
                  <Toggle label="Featured" desc="Show on hero banner" value={seriesForm.is_featured} onChange={(v) => setSF('is_featured', v)} />
                  <Toggle label="Trending" desc="Show in trending section" value={seriesForm.is_trending} onChange={(v) => setSF('is_trending', v)} />
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between px-6 py-4 border-t border-surface-600 flex-shrink-0">
              <button onClick={closeSeriesEdit} className="px-4 py-2 bg-surface-700 hover:bg-surface-600 border border-surface-500 text-neutral-300 text-sm rounded-lg transition-all">Cancel</button>
              <button onClick={handleSeriesSave} disabled={seriesSaving || !seriesForm.title.trim()}
                className="flex items-center gap-2 px-5 py-2 bg-brand-500 hover:bg-brand-400 disabled:bg-brand-700 text-white text-sm font-semibold rounded-lg shadow-glow transition-all">
                <Save size={14} />{seriesSaving ? 'Saving...' : 'Save Series'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════
          Edit Episode Modal
      ══════════════════════════════════════════════════════ */}
      {editingEp && epForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={closeEpEdit} />
          <div className="relative bg-surface-800 rounded-2xl border border-surface-600 w-full max-w-lg max-h-[90vh] flex flex-col shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-surface-600 flex-shrink-0">
              <h2 className="text-white font-bold">Edit Episode</h2>
              <button onClick={closeEpEdit} className="w-8 h-8 rounded-lg bg-surface-700 hover:bg-surface-600 flex items-center justify-center text-neutral-400 hover:text-white transition-all">
                <X size={16} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <Field label="Season #" value={epForm.season_number} onChange={(v) => setEpForm((f) => f ? { ...f, season_number: v } : f)} type="number" />
                <Field label="Episode #" value={epForm.episode_number} onChange={(v) => setEpForm((f) => f ? { ...f, episode_number: v } : f)} type="number" />
              </div>
              <Field label="Title *" value={epForm.title} onChange={(v) => setEpForm((f) => f ? { ...f, title: v } : f)} placeholder="Episode title" />
              <Field label="Description" value={epForm.description} onChange={(v) => setEpForm((f) => f ? { ...f, description: v } : f)} rows={2} placeholder="Brief description..." />
              <Field label="Duration (min)" value={epForm.duration_minutes} onChange={(v) => setEpForm((f) => f ? { ...f, duration_minutes: v } : f)} type="number" />
              <MediaInput
                label="Thumbnail"
                value={epForm.thumbnail_url}
                onChange={(v) => setEpForm((f) => f ? { ...f, thumbnail_url: v } : f)}
                accept="image" placeholder="https://..." preview
              />
              <div className="pt-1">
                <p className="text-xs font-medium text-neutral-400 mb-2">Episode Video</p>
                <div className="space-y-2">
                  <Field label="Bunny Library ID" value={epForm.bunny_library_id === 'convex' ? '' : epForm.bunny_library_id} onChange={(v) => setEpForm((f) => f ? { ...f, bunny_library_id: v } : f)} placeholder="123456" />
                  <Field label="Bunny Video ID" value={epForm.bunny_library_id === 'convex' ? '' : epForm.bunny_video_id} onChange={(v) => setEpForm((f) => f ? { ...f, bunny_video_id: v } : f)} placeholder="abc123..." />
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-px bg-surface-600" /><span className="text-neutral-500 text-xs">OR upload directly</span><div className="flex-1 h-px bg-surface-600" />
                  </div>
                  <MediaInput
                    label="Upload Video (MP4/WebM — max 1GB)"
                    value={epForm.bunny_library_id === 'convex' ? epForm.bunny_video_id : ''}
                    onChange={(url) => setEpForm((f) => f ? url ? { ...f, bunny_video_id: url, bunny_library_id: 'convex' } : { ...f, bunny_video_id: '', bunny_library_id: '' } : f)}
                    accept="video" placeholder="https://..."
                  />
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-surface-600 flex-shrink-0">
              <button onClick={closeEpEdit} className="px-4 py-2 bg-surface-700 hover:bg-surface-600 border border-surface-500 text-neutral-300 text-sm rounded-lg transition-all">Cancel</button>
              <button onClick={handleEpSave} disabled={epSaving}
                className="flex items-center gap-2 px-5 py-2 bg-brand-500 hover:bg-brand-400 disabled:bg-brand-700 text-white text-sm font-semibold rounded-lg shadow-glow transition-all">
                <Save size={14} />{epSaving ? 'Saving...' : 'Save Episode'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
