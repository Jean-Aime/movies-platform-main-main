import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Film, Tv, Eye, EyeOff, Trash2, Search, Plus, Pencil, X, Save, FileText, Image, Video, Settings, CheckCircle, AlertCircle, Users } from 'lucide-react';
import { useQuery, useMutation } from 'convex/react';
import { api } from '@convex/_generated/api';
import type { Id } from '@convex/_generated/dataModel';
import type { Movie } from '../../types';
import { MediaInput } from '../../components/MediaInput/MediaInput';

const GENRES = ['Action', 'Adventure', 'Comedy', 'Drama', 'Horror', 'Thriller', 'Romance', 'Sci-Fi', 'Animation', 'Documentary', 'Fantasy', 'Crime'];

function toMovie(doc: any): Movie {
  return { ...doc, id: doc._id, created_at: new Date(doc._creationTime).toISOString(), updated_at: new Date(doc._creationTime).toISOString() };
}

type EditForm = {
  title: string; title_fr: string; title_rw: string; title_sw: string;
  description: string; description_fr: string; description_rw: string; description_sw: string;
  type: 'movie' | 'series';
  poster_url: string; backdrop_url: string; trailer_url: string;
  bunny_video_id: string; bunny_library_id: string;
  release_year: string; duration_minutes: string; language: string;
  genre: string[]; rating: string;
  interpreter_ids: string[];
  is_published: boolean; is_featured: boolean; is_trending: boolean; is_new: boolean;
};

type Notification = { type: 'success' | 'error'; message: string } | null;

function movieToForm(m: Movie): EditForm {
  return {
    title: m.title, title_fr: m.title_fr ?? '', title_rw: m.title_rw ?? '', title_sw: m.title_sw ?? '',
    description: m.description ?? '', description_fr: m.description_fr ?? '', 
    description_rw: m.description_rw ?? '', description_sw: m.description_sw ?? '',
    type: m.type,
    poster_url: m.poster_url ?? '', backdrop_url: m.backdrop_url ?? '', trailer_url: m.trailer_url ?? '',
    bunny_video_id: m.bunny_video_id ?? '', bunny_library_id: m.bunny_library_id ?? '',
    release_year: m.release_year ? String(m.release_year) : '',
    duration_minutes: m.duration_minutes ? String(m.duration_minutes) : '',
    language: m.language ?? 'en',
    genre: m.genre ?? [], rating: m.rating ? String(m.rating) : '',
    interpreter_ids: m.interpreter_ids?.map(id => String(id)) ?? [],
    is_published: m.is_published, is_featured: m.is_featured, is_trending: m.is_trending,
    is_new: m.is_new ?? false,
  };
}

function Field({ label, value, onChange, type = 'text', placeholder, rows, required, error, helpText }: {
  label: string; value: string; onChange: (v: string) => void;
  type?: string; placeholder?: string; rows?: number; required?: boolean; error?: string; helpText?: string;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-neutral-400 mb-1">
        {label}{required && <span className="text-error-400 ml-0.5">*</span>}
      </label>
      {rows ? (
        <textarea value={value} onChange={(e) => onChange(e.target.value)} rows={rows}
          className={`w-full bg-surface-700 border rounded-lg px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-brand-500 text-sm resize-none ${error ? 'border-error-500' : 'border-surface-500'}`} 
          placeholder={placeholder} required={required} />
      ) : (
        <input type={type} value={value} onChange={(e) => onChange(e.target.value)}
          className={`w-full bg-surface-700 border rounded-lg px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-brand-500 text-sm ${error ? 'border-error-500' : 'border-surface-500'}`} 
          placeholder={placeholder} required={required} />
      )}
      {error && <p className="text-error-400 text-xs mt-1">{error}</p>}
      {helpText && !error && <p className="text-neutral-500 text-xs mt-1">{helpText}</p>}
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

export function ManageMovies() {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'movie' | 'series'>('all');
  const [deleting, setDeleting] = useState<string | null>(null);
  const [editingMovie, setEditingMovie] = useState<Movie | null>(null);
  const [editForm, setEditForm] = useState<EditForm | null>(null);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'basic' | 'translations' | 'media' | 'bunny' | 'flags'>('basic');
  const [notification, setNotification] = useState<Notification>(null);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const moviesRaw = useQuery(api.movies.adminList);
  const interpretersRaw = useQuery(api.interpreters.list);
  const togglePublishMutation = useMutation(api.movies.togglePublish);
  const removeMutation = useMutation(api.movies.remove);
  const updateMutation = useMutation(api.movies.update);

  const movies = (moviesRaw ?? []).map(toMovie);
  const interpreters = interpretersRaw ?? [];
  const loading = moviesRaw === undefined;

  const filtered = movies.filter(
    (m) => (filter === 'all' || m.type === filter) && (!search || m.title.toLowerCase().includes(search.toLowerCase()))
  );

  const openEdit = (movie: Movie) => {
    setEditingMovie(movie);
    setEditForm(movieToForm(movie));
    setActiveTab('basic');
  };

  const closeEdit = () => { setEditingMovie(null); setEditForm(null); };

  const setField = (key: keyof EditForm, value: unknown) =>
    setEditForm((f) => f ? { ...f, [key]: value } : f);

  const toggleGenre = (g: string) => {
    if (!editForm) return;
    setField('genre', editForm.genre.includes(g) ? editForm.genre.filter((x) => x !== g) : [...editForm.genre, g]);
  };

  const toggleInterpreter = (id: string) => {
    if (!editForm) return;
    setField('interpreter_ids', editForm.interpreter_ids.includes(id) ? editForm.interpreter_ids.filter((x) => x !== id) : [...editForm.interpreter_ids, id]);
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};
    if (!editForm?.title.trim()) errors.title = 'Title is required';
    if (editForm?.rating && (parseFloat(editForm.rating) < 0 || parseFloat(editForm.rating) > 10)) {
      errors.rating = 'Rating must be between 0 and 10';
    }
    if (editForm?.release_year && parseInt(editForm.release_year) < 1800) {
      errors.release_year = 'Invalid year';
    }
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async () => {
    if (!editingMovie || !editForm) return;
    if (!validateForm()) {
      setNotification({ type: 'error', message: 'Please fix validation errors' });
      return;
    }
    setSaving(true);
    try {
      await updateMutation({
        id: editingMovie.id as Id<'movies'>,
        title: editForm.title,
        title_fr: editForm.title_fr || undefined,
        title_rw: editForm.title_rw || undefined,
        title_sw: editForm.title_sw || undefined,
        description: editForm.description || undefined,
        description_fr: editForm.description_fr || undefined,
        description_rw: editForm.description_rw || undefined,
        description_sw: editForm.description_sw || undefined,
        type: editForm.type,
        poster_url: editForm.poster_url || undefined,
        backdrop_url: editForm.backdrop_url || undefined,
        trailer_url: editForm.trailer_url || undefined,
        bunny_video_id: editForm.bunny_video_id || undefined,
        bunny_library_id: editForm.bunny_library_id || undefined,
        release_year: editForm.release_year ? parseInt(editForm.release_year) : undefined,
        duration_minutes: editForm.duration_minutes ? parseInt(editForm.duration_minutes) : undefined,
        language: editForm.language || undefined,
        genre: editForm.genre.length > 0 ? editForm.genre : undefined,
        rating: editForm.rating ? parseFloat(editForm.rating) : undefined,
        interpreter_ids: editForm.interpreter_ids.length > 0 ? editForm.interpreter_ids.map(id => id as Id<'interpreters'>) : undefined,
        is_published: editForm.is_published,
        is_featured: editForm.is_featured,
        is_trending: editForm.is_trending,
        is_new: editForm.is_new,
      });
      setNotification({ type: 'success', message: `"${editForm.title}" updated successfully!` });
      closeEdit();
    } catch (error) {
      setNotification({ type: 'error', message: error instanceof Error ? error.message : 'Failed to update' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!window.confirm(`Delete "${title}" permanently? This action cannot be undone.`)) return;
    setDeleting(id);
    try {
      await removeMutation({ id: id as Id<'movies'> });
      setNotification({ type: 'success', message: `"${title}" deleted successfully` });
    } catch (error) {
      setNotification({ type: 'error', message: 'Failed to delete content' });
    } finally {
      setDeleting(null);
    }
  };

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  return (
    <div className="p-6 animate-fade-in">
      {/* Notification */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl border animate-fade-in ${
          notification.type === 'success' 
            ? 'bg-success-500/10 border-success-500/30 text-success-400'
            : 'bg-error-500/10 border-error-500/30 text-error-400'
        }`}>
          {notification.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
          <span className="text-sm font-medium">{notification.message}</span>
          <button onClick={() => setNotification(null)} className="ml-2 hover:opacity-70">
            <X size={14} />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Manage Content</h1>
        <Link to="/admin/upload"
          className="flex items-center gap-2 px-4 py-2.5 bg-brand-500 hover:bg-brand-400 text-white font-semibold rounded-lg transition-all shadow-glow text-sm">
          <Plus size={16} />Upload New
        </Link>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-6 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search content..."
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

      {/* Table */}
      <div className="bg-surface-800 rounded-xl border border-surface-600 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-surface-600 bg-surface-750">
                {['Title', 'Type', 'Year', 'Views', 'Status', 'Actions'].map((h, i) => (
                  <th key={h} className={`py-3 px-4 text-neutral-400 font-medium ${i === 5 ? 'text-right' : 'text-left'}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-600/50">
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i}>{Array.from({ length: 6 }).map((_, j) => <td key={j} className="px-4 py-4"><div className="h-4 rounded skeleton" /></td>)}</tr>
                ))
              ) : filtered.length === 0 ? (
                <tr><td colSpan={6} className="text-center text-neutral-500 py-12">No content found.</td></tr>
              ) : filtered.map((m) => (
                <tr key={m.id} className="hover:bg-surface-700/50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {m.poster_url ? (
                        <img src={m.poster_url} alt={m.title} className="w-8 h-11 rounded object-cover flex-shrink-0" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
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
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <button onClick={() => openEdit(m)} title="Edit"
                        className="w-8 h-8 rounded-lg bg-surface-600 hover:bg-brand-500/20 hover:border-brand-500/40 border border-transparent flex items-center justify-center text-neutral-400 hover:text-brand-400 transition-all">
                        <Pencil size={13} />
                      </button>
                      <button onClick={() => togglePublishMutation({ id: m.id as Id<'movies'>, is_published: !m.is_published })} title={m.is_published ? 'Unpublish' : 'Publish'}
                        className="w-8 h-8 rounded-lg bg-surface-600 hover:bg-surface-500 flex items-center justify-center text-neutral-400 hover:text-white transition-all">
                        {m.is_published ? <EyeOff size={13} /> : <Eye size={13} />}
                      </button>
                      <button onClick={() => handleDelete(m.id, m.title)} disabled={deleting === m.id} title="Delete"
                        className="w-8 h-8 rounded-lg bg-error-600/20 hover:bg-error-600/40 flex items-center justify-center text-error-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!loading && (
          <div className="px-4 py-2.5 border-t border-surface-600 text-neutral-500 text-xs">{filtered.length} of {movies.length} items</div>
        )}
      </div>

      {/* ── Edit Modal ─────────────────────────────────────────────── */}
      {editingMovie && editForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={closeEdit} />
          <div className="relative bg-surface-800 rounded-2xl border border-surface-600 w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl">
            {/* Modal header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-surface-600 flex-shrink-0">
              <div>
                <h2 className="text-white font-bold text-lg">Edit Content</h2>
                <p className="text-neutral-500 text-xs mt-0.5 truncate">{editingMovie.title}</p>
              </div>
              <button onClick={closeEdit} className="w-8 h-8 rounded-lg bg-surface-700 hover:bg-surface-600 flex items-center justify-center text-neutral-400 hover:text-white transition-all">
                <X size={16} />
              </button>
            </div>

            {/* Tab bar */}
            <div className="flex gap-1 px-6 pt-4 pb-0 flex-shrink-0 overflow-x-auto">
              {([
                { key: 'basic' as const, label: 'Basic', icon: <FileText size={12} /> },
                { key: 'translations' as const, label: 'Translations', icon: <FileText size={12} /> },
                { key: 'media' as const, label: 'Images', icon: <Image size={12} /> },
                { key: 'bunny' as const, label: 'Video', icon: <Video size={12} /> },
                { key: 'flags' as const, label: 'Settings', icon: <Settings size={12} /> },
              ]).map(({ key, label, icon }) => (
                <button key={key} onClick={() => setActiveTab(key)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${activeTab === key ? 'bg-brand-500 text-white' : 'text-neutral-400 hover:text-white hover:bg-surface-700'}`}>
                  {icon}{label}
                </button>
              ))}
            </div>

            {/* Scrollable form body */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
              {activeTab === 'basic' && (
                <>
                  <div className="flex gap-3 mb-1">
                    {(['movie', 'series'] as const).map((t) => (
                      <button key={t} type="button" onClick={() => setField('type', t)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${editForm.type === t ? 'bg-brand-500 text-white' : 'bg-surface-700 text-neutral-400 hover:text-white'}`}>
                        {t === 'movie' ? <Film size={12} /> : <Tv size={12} />}{t.charAt(0).toUpperCase() + t.slice(1)}
                      </button>
                    ))}
                  </div>
                  <Field label="Title (EN)" value={editForm.title} onChange={(v) => setField('title', v)} 
                    placeholder="Enter title" required error={validationErrors.title} 
                    helpText="Primary title displayed to users" />
                  <Field label="Description (EN)" value={editForm.description} onChange={(v) => setField('description', v)} 
                    placeholder="Enter description..." rows={3} helpText="Brief overview of the content" />
                  <div className="grid grid-cols-3 gap-3">
                    <Field label="Year" value={editForm.release_year} onChange={(v) => setField('release_year', v)} 
                      type="number" placeholder="2024" error={validationErrors.release_year} />
                    <Field label="Duration (min)" value={editForm.duration_minutes} onChange={(v) => setField('duration_minutes', v)} 
                      type="number" placeholder="120" helpText="Runtime in minutes" />
                    <div>
                      <label className="block text-xs font-medium text-neutral-400 mb-1">Language</label>
                      <select value={editForm.language} onChange={(e) => setField('language', e.target.value)}
                        className="w-full bg-surface-700 border border-surface-500 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-brand-500 text-sm">
                        <option value="en">English</option><option value="fr">Français</option>
                        <option value="rw">Kinyarwanda</option><option value="sw">Kiswahili</option>
                      </select>
                    </div>
                  </div>
                  <Field label="Rating (0–10)" value={editForm.rating} onChange={(v) => setField('rating', v)} 
                    type="number" placeholder="7.5" error={validationErrors.rating} helpText="Score out of 10" />
                  <div>
                    <label className="block text-xs font-medium text-neutral-400 mb-2">Genres</label>
                    <div className="flex flex-wrap gap-1.5">
                      {GENRES.map((g) => (
                        <button key={g} type="button" onClick={() => toggleGenre(g)}
                          className={`px-2.5 py-1 rounded-full text-xs font-medium transition-all ${editForm.genre.includes(g) ? 'bg-brand-500 text-white' : 'bg-surface-600 text-neutral-400 hover:text-white'}`}>
                          {g}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-neutral-400 mb-2 flex items-center gap-1.5">
                      <Users size={13} />Interpreters / Abasobanuzi
                    </label>
                    {interpreters.length === 0 ? (
                      <p className="text-neutral-500 text-xs">No interpreters available. <a href="/admin/interpreters" className="text-brand-400 underline" target="_blank">Add interpreters first</a>.</p>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {interpreters.map((i) => (
                          <button key={i._id} type="button" onClick={() => toggleInterpreter(i._id)}
                            className={`px-2.5 py-1 rounded-full text-xs font-medium transition-all ${editForm.interpreter_ids.includes(i._id) ? 'bg-brand-500 text-white' : 'bg-surface-600 text-neutral-400 hover:text-white'}`}>
                            {i.name}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}

              {activeTab === 'translations' && (
                <>
                  <div className="p-3 bg-blue-500/10 border border-blue-500/30 rounded-xl mb-3">
                    <p className="text-blue-300 text-xs">Add translations for multi-language support. These are optional but recommended for international audiences.</p>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <Field label="Titre (FR)" value={editForm.title_fr} onChange={(v) => setField('title_fr', v)} placeholder="Titre français" />
                    <Field label="Umutwe (RW)" value={editForm.title_rw} onChange={(v) => setField('title_rw', v)} placeholder="Umutwe" />
                    <Field label="Kichwa (SW)" value={editForm.title_sw} onChange={(v) => setField('title_sw', v)} placeholder="Kichwa" />
                  </div>
                  <Field label="Description (FR)" value={editForm.description_fr} onChange={(v) => setField('description_fr', v)} placeholder="Description en français..." rows={2} />
                  <Field label="Description (RW)" value={editForm.description_rw} onChange={(v) => setField('description_rw', v)} placeholder="Ibisobanuro..." rows={2} />
                  <Field label="Description (SW)" value={editForm.description_sw} onChange={(v) => setField('description_sw', v)} placeholder="Maelezo..." rows={2} />
                </>
              )}

              {activeTab === 'media' && (
                <>
                  <MediaInput
                    label="Poster Image"
                    value={editForm.poster_url}
                    onChange={(v) => setField('poster_url', v)}
                    accept="image"
                    placeholder="https://..."
                    preview
                  />
                  <MediaInput
                    label="Backdrop Image"
                    value={editForm.backdrop_url}
                    onChange={(v) => setField('backdrop_url', v)}
                    accept="image"
                    placeholder="https://..."
                    preview
                  />
                  <MediaInput
                    label="Trailer URL (YouTube)"
                    value={editForm.trailer_url}
                    onChange={(v) => setField('trailer_url', v)}
                    accept="any"
                    placeholder="https://youtube.com/watch?v=..."
                  />
                </>
              )}

              {activeTab === 'bunny' && (
                <>
                  <div className="p-3 bg-surface-700 rounded-xl border border-surface-600">
                    <p className="text-white text-xs font-semibold mb-2 flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-full bg-brand-500 flex items-center justify-center text-white text-xs font-bold">A</span>
                      Direct Video Upload
                    </p>
                    <MediaInput
                      label="Upload video file (MP4/WebM — max 50MB)"
                      value={editForm.bunny_library_id === 'convex' ? editForm.bunny_video_id : ''}
                      onChange={(url) => {
                        if (url) {
                          setField('bunny_video_id', url);
                          setField('bunny_library_id', 'convex');
                        } else {
                          setField('bunny_video_id', '');
                          setField('bunny_library_id', '');
                        }
                      }}
                      accept="video"
                      placeholder="https://..."
                      preview
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-px bg-surface-600" />
                    <span className="text-neutral-500 text-xs">OR</span>
                    <div className="flex-1 h-px bg-surface-600" />
                  </div>
                  <div className="p-3 bg-surface-700 rounded-xl border border-surface-600 space-y-3">
                    <p className="text-white text-xs font-semibold flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-full bg-orange-500 flex items-center justify-center text-white text-xs font-bold">B</span>
                      Bunny Stream IDs
                    </p>
                    <Field label="Bunny Library ID" value={editForm.bunny_library_id === 'convex' ? '' : editForm.bunny_library_id} onChange={(v) => setField('bunny_library_id', v)} placeholder="697682" helpText="Your Bunny library ID" />
                    <Field
                      label="Bunny Video ID (GUID only)"
                      value={editForm.bunny_library_id === 'convex' ? '' : editForm.bunny_video_id}
                      onChange={(v) => {
                        // Strip full URLs — keep only the GUID
                        const guid = v.replace(/.*\/([0-9a-f-]{36}).*/i, '$1').trim();
                        setField('bunny_video_id', guid);
                      }}
                      placeholder="e.g. 7e80421e-03b7-447b-a7d4-a69a549a1f63"
                      helpText="Paste the GUID from Bunny dashboard — URLs will be stripped automatically"
                    />
                  </div>
                </>
              )}

              {activeTab === 'flags' && (
                <div className="divide-y divide-surface-600">
                  <Toggle label="Published" desc="Visible to all users on the platform" value={editForm.is_published} onChange={(v) => setField('is_published', v)} />
                  <Toggle label="Featured" desc="Display prominently on hero banner" value={editForm.is_featured} onChange={(v) => setField('is_featured', v)} />
                  <Toggle label="Trending" desc="Show in trending section" value={editForm.is_trending} onChange={(v) => setField('is_trending', v)} />
                  <Toggle label="New Release" desc="Mark as new content" value={editForm.is_new} onChange={(v) => setField('is_new', v)} />
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-surface-600 flex-shrink-0">
              <button onClick={closeEdit} className="px-4 py-2 bg-surface-700 hover:bg-surface-600 border border-surface-500 text-neutral-300 hover:text-white text-sm font-medium rounded-lg transition-all">
                Cancel
              </button>
              <button onClick={handleSave} disabled={saving || !editForm.title.trim()}
                className="flex items-center gap-2 px-5 py-2 bg-brand-500 hover:bg-brand-400 disabled:bg-brand-700 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-lg transition-all shadow-glow">
                <Save size={14} />{saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
