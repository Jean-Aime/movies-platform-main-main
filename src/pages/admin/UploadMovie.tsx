import { useState, FormEvent } from 'react';
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, Film, Tv, CheckCircle, AlertCircle, Info, FileText, Image, Video, Settings, Users, Plus, Trash2 } from 'lucide-react';
import { useMutation, useQuery } from 'convex/react';
import { api } from '@convex/_generated/api';
import type { Id } from '@convex/_generated/dataModel';
import { createBunnyVideo, uploadVideoToBunny } from '../../services/bunny';
import { MediaInput } from '../../components/MediaInput/MediaInput';

const GENRES = ['Action', 'Adventure', 'Comedy', 'Drama', 'Horror', 'Thriller', 'Romance', 'Sci-Fi', 'Animation', 'Documentary', 'Fantasy', 'Crime'];
type Tab = 'basic' | 'translations' | 'media' | 'video' | 'episodes' | 'settings';

type EpisodeDraft = {
  id: string; season: number; episode: number;
  title: string; title_fr: string; title_rw: string; title_sw: string;
  description: string; description_fr: string; description_rw: string; description_sw: string;
  thumbnail_url: string; bunny_video_id: string; bunny_library_id: string;
  duration_minutes: string;
};

const mkEpisode = (season: number, episode: number): EpisodeDraft => ({
  id: `${Date.now()}-${Math.random()}`, season, episode,
  title: '', title_fr: '', title_rw: '', title_sw: '',
  description: '', description_fr: '', description_rw: '', description_sw: '',
  thumbnail_url: '', bunny_video_id: '', bunny_library_id: '', duration_minutes: '',
});

const defaultForm = {
  title: '', title_fr: '', title_rw: '', title_sw: '',
  description: '', description_fr: '', description_rw: '', description_sw: '',
  type: 'movie' as 'movie' | 'series', poster_url: '', backdrop_url: '', trailer_url: '',
  bunny_video_id: '', bunny_library_id: '', release_year: String(new Date().getFullYear()),
  duration_minutes: '', language: 'en', genre: [] as string[], rating: '',
  interpreter_ids: [] as string[],
  is_published: true, is_featured: false, is_trending: false, is_new: false,
};

export function UploadMovie() {
  const [form, setForm] = useState(defaultForm);
  const [episodes, setEpisodes] = useState<EpisodeDraft[]>([mkEpisode(1, 1)]);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [status, setStatus] = useState<'idle' | 'uploading' | 'saving' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [bunnyApiKey] = useState(import.meta.env.VITE_BUNNY_API_KEY ?? '');
  const [bunnyLibraryId] = useState(import.meta.env.VITE_BUNNY_LIBRARY_ID ?? '');
  const [activeTab, setActiveTab] = useState<Tab>('basic');
  const createMovie = useMutation(api.movies.create);
  const createEpisode = useMutation(api.episodes.create);
  const interpretersRaw = useQuery(api.interpreters.list);
  const navigate = useNavigate();

  const interpreters = interpretersRaw ?? [];

  const set = (key: keyof typeof defaultForm, value: unknown) => setForm((f) => ({ ...f, [key]: value }));
  const toggleGenre = (g: string) => set('genre', form.genre.includes(g) ? form.genre.filter((x) => x !== g) : [...form.genre, g]);
  const toggleInterpreter = (id: string) => set('interpreter_ids', form.interpreter_ids.includes(id) ? form.interpreter_ids.filter((x) => x !== id) : [...form.interpreter_ids, id]);

  const addEpisode = (season: number) => {
    const sameSeasonEps = episodes.filter(e => e.season === season);
    const nextEp = sameSeasonEps.length > 0 ? Math.max(...sameSeasonEps.map(e => e.episode)) + 1 : 1;
    setEpisodes(prev => [...prev, mkEpisode(season, nextEp)]);
  };

  const addSeason = () => {
    const maxSeason = episodes.length > 0 ? Math.max(...episodes.map(e => e.season)) : 0;
    setEpisodes(prev => [...prev, mkEpisode(maxSeason + 1, 1)]);
  };

  const removeEpisode = (id: string) => setEpisodes(prev => prev.filter(e => e.id !== id));

  const updateEpisode = (id: string, patch: Partial<EpisodeDraft>) =>
    setEpisodes(prev => prev.map(e => e.id === id ? { ...e, ...patch } : e));

  const seasons = [...new Set(episodes.map(e => e.season))].sort((a, b) => a - b);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) { setErrorMsg('Title is required.'); setActiveTab('basic'); return; }
    if (form.type === 'series' && episodes.filter(ep => ep.title.trim()).length === 0) {
      setErrorMsg('Please add at least one episode with a title.');
      setActiveTab('episodes');
      return;
    }
    setErrorMsg(''); setStatus('idle');
    let videoId = form.bunny_video_id.trim();
    let libraryId = form.bunny_library_id.trim();

    if (form.type === 'movie') {
      if (libraryId === 'convex') {
      } else if (videoFile && bunnyApiKey && (libraryId || bunnyLibraryId)) {
        const libId = libraryId || bunnyLibraryId;
        setStatus('uploading');
        const created = await createBunnyVideo(bunnyApiKey, libId, form.title);
        if (!created) { setStatus('error'); setErrorMsg('Failed to create Bunny video.'); return; }
        videoId = created.guid;
        libraryId = libId;
        const uploaded = await uploadVideoToBunny(bunnyApiKey, libId, videoId, videoFile, setUploadProgress);
        if (!uploaded) { setStatus('error'); setErrorMsg('Failed to upload video to Bunny.'); return; }
      }
    }

    setStatus('saving');
    try {
      const contentId = await createMovie({
        title: form.title,
        title_fr: form.title_fr || undefined,
        title_rw: form.title_rw || undefined,
        title_sw: form.title_sw || undefined,
        description: form.description || undefined,
        description_fr: form.description_fr || undefined,
        description_rw: form.description_rw || undefined,
        description_sw: form.description_sw || undefined,
        type: form.type,
        poster_url: form.poster_url || undefined,
        backdrop_url: form.backdrop_url || undefined,
        trailer_url: form.trailer_url || undefined,
        bunny_video_id: form.type === 'movie' ? (videoId || undefined) : undefined,
        bunny_library_id: form.type === 'movie' ? (libraryId || undefined) : undefined,
        release_year: form.release_year ? parseInt(form.release_year) : undefined,
        duration_minutes: form.type === 'movie' && form.duration_minutes ? parseInt(form.duration_minutes) : undefined,
        language: form.language || undefined,
        genre: form.genre.length > 0 ? form.genre : undefined,
        rating: form.rating ? parseFloat(form.rating) : undefined,
        interpreter_ids: form.interpreter_ids.length > 0 ? form.interpreter_ids.map(id => id as Id<'interpreters'>) : undefined,
        is_published: form.is_published,
        is_featured: form.is_featured,
        is_trending: form.is_trending,
        is_new: form.is_new,
      });

      if (form.type === 'series') {
        for (const ep of episodes) {
          if (!ep.title.trim()) continue;
          await createEpisode({
            movie_id: contentId as Id<'movies'>,
            season_number: ep.season,
            episode_number: ep.episode,
            title: ep.title,
            title_fr: ep.title_fr || undefined,
            title_rw: ep.title_rw || undefined,
            title_sw: ep.title_sw || undefined,
            description: ep.description || undefined,
            description_fr: ep.description_fr || undefined,
            description_rw: ep.description_rw || undefined,
            description_sw: ep.description_sw || undefined,
            thumbnail_url: ep.thumbnail_url || undefined,
            bunny_video_id: ep.bunny_video_id || undefined,
            bunny_library_id: ep.bunny_library_id || undefined,
            duration_minutes: ep.duration_minutes ? parseInt(ep.duration_minutes) : undefined,
          });
        }
      }

      setStatus('success');
      setTimeout(() => navigate(form.type === 'movie' ? '/admin/movies' : '/admin/series'), 1500);
    } catch (err: unknown) {
      setStatus('error');
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save content.');
    }
  };

  const tabs: { key: Tab; label: string; icon: React.ReactNode }[] = [
    { key: 'basic', label: 'Basic Info', icon: <FileText size={13} /> },
    { key: 'translations', label: 'Translations', icon: <FileText size={13} /> },
    { key: 'media', label: 'Images', icon: <Image size={13} /> },
    { key: 'video', label: form.type === 'movie' ? 'Video' : 'N/A', icon: <Video size={13} /> },
    { key: 'episodes', label: form.type === 'series' ? `Episodes (${episodes.length})` : 'N/A', icon: <Tv size={13} /> },
    { key: 'settings', label: 'Settings', icon: <Settings size={13} /> },
  ].filter(t => {
    if (form.type === 'movie' && t.key === 'episodes') return false;
    if (form.type === 'series' && t.key === 'video') return false;
    return true;
  });

  return (
    <div className="p-6 max-w-3xl animate-fade-in">
      <h1 className="text-2xl font-bold text-white mb-2">Upload Content</h1>
      <p className="text-neutral-500 text-sm mb-6">Create movies or series with full multi-language support and episode management.</p>

      {status === 'success' && <div className="mb-4 flex items-center gap-3 p-4 bg-success-500/10 border border-success-500/30 rounded-xl text-success-400"><CheckCircle size={18} />Saved! Redirecting...</div>}
      {status === 'error' && <div className="mb-4 flex items-center gap-3 p-4 bg-error-500/10 border border-error-500/30 rounded-xl text-error-400"><AlertCircle size={18} />{errorMsg}</div>}
      {status === 'uploading' && (
        <div className="mb-4 p-4 bg-surface-700 rounded-xl border border-surface-500">
          <div className="flex items-center justify-between mb-2">
            <span className="text-white text-sm font-medium">Uploading to Bunny Stream...</span>
            <span className="text-brand-400 text-sm font-bold">{uploadProgress}%</span>
          </div>
          <div className="w-full bg-surface-600 rounded-full h-2">
            <div className="bg-brand-500 h-2 rounded-full transition-all" style={{ width: `${uploadProgress}%` }} />
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="flex gap-1 bg-surface-800 rounded-xl p-1 mb-6 border border-surface-600">
          {tabs.map(({ key, label, icon }) => (
            <button key={key} type="button" onClick={() => setActiveTab(key)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-sm font-medium rounded-lg transition-all ${activeTab === key ? 'bg-brand-500 text-white shadow-glow' : 'text-neutral-400 hover:text-white'}`}>
              {icon}{label}
            </button>
          ))}
        </div>

        {activeTab === 'basic' && (
          <div className="space-y-4 bg-surface-800 rounded-xl p-6 border border-surface-600">
            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-2">Type</label>
              <div className="flex gap-3">
                {(['movie', 'series'] as const).map((t) => (
                  <button key={t} type="button" onClick={() => set('type', t)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${form.type === t ? 'bg-brand-500 text-white shadow-glow' : 'bg-surface-700 text-neutral-400 hover:text-white'}`}>
                    {t === 'movie' ? <Film size={16} /> : <Tv size={16} />}{t.charAt(0).toUpperCase() + t.slice(1)}
                  </button>
                ))}
              </div>
            </div>
            <F label="Title (English) *" value={form.title} onChange={(v) => set('title', v)} placeholder="Movie title" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <F label="Titre (FR)" value={form.title_fr} onChange={(v) => set('title_fr', v)} placeholder="Titre" />
              <F label="Umutwe (RW)" value={form.title_rw} onChange={(v) => set('title_rw', v)} placeholder="Umutwe" />
              <F label="Kichwa (SW)" value={form.title_sw} onChange={(v) => set('title_sw', v)} placeholder="Kichwa" />
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-2">Description (English)</label>
              <textarea value={form.description} onChange={(e) => set('description', e.target.value)} rows={3}
                className="w-full bg-surface-700 border border-surface-500 rounded-lg px-4 py-3 text-white placeholder-neutral-500 focus:outline-none focus:border-brand-500 transition-colors text-sm resize-none"
                placeholder="Brief description..." />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <F label="Year" value={form.release_year} onChange={(v) => set('release_year', v)} type="number" placeholder="2024" />
              {form.type === 'movie' && (
                <F label="Duration (min)" value={form.duration_minutes} onChange={(v) => set('duration_minutes', v)} type="number" placeholder="120" />
              )}
              <div>
                <label className="block text-sm font-medium text-neutral-300 mb-1.5">Language</label>
                <select value={form.language} onChange={(e) => set('language', e.target.value)}
                  className="w-full bg-surface-700 border border-surface-500 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-brand-500 transition-colors text-sm">
                  <option value="en">English</option><option value="fr">Français</option>
                  <option value="rw">Kinyarwanda</option><option value="sw">Kiswahili</option>
                </select>
              </div>
            </div>
            <F label="Rating (0-10)" value={form.rating} onChange={(v) => set('rating', v)} type="number" placeholder="7.5" />
            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-2">Genres</label>
              <div className="flex flex-wrap gap-2">
                {GENRES.map((g) => (
                  <button key={g} type="button" onClick={() => toggleGenre(g)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${form.genre.includes(g) ? 'bg-brand-500 text-white shadow-glow' : 'bg-surface-600 text-neutral-400 hover:text-white'}`}>
                    {g}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-2 flex items-center gap-2">
                <Users size={16} />Interpreters / Abasobanuzi
              </label>
              {interpreters.length === 0 ? (
                <p className="text-neutral-500 text-xs">No interpreters available. <a href="/admin/interpreters" className="text-brand-400 underline">Add interpreters first</a>.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {interpreters.map((i) => (
                    <button key={i._id} type="button" onClick={() => toggleInterpreter(i._id)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${form.interpreter_ids.includes(i._id) ? 'bg-brand-500 text-white shadow-glow' : 'bg-surface-600 text-neutral-400 hover:text-white'}`}>
                      {i.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'translations' && (
          <div className="space-y-4 bg-surface-800 rounded-xl p-6 border border-surface-600">
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-sm font-medium text-neutral-300 mb-1.5">Description (FR)</label>
                <textarea value={form.description_fr} onChange={(e) => set('description_fr', e.target.value)} rows={3}
                  className="w-full bg-surface-700 border border-surface-500 rounded-lg px-4 py-3 text-white placeholder-neutral-500 focus:outline-none focus:border-brand-500 text-sm resize-none"
                  placeholder="Description en français..." />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-300 mb-1.5">Description (RW)</label>
                <textarea value={form.description_rw} onChange={(e) => set('description_rw', e.target.value)} rows={3}
                  className="w-full bg-surface-700 border border-surface-500 rounded-lg px-4 py-3 text-white placeholder-neutral-500 focus:outline-none focus:border-brand-500 text-sm resize-none"
                  placeholder="Ibisobanuro mu Kinyarwanda..." />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-300 mb-1.5">Description (SW)</label>
                <textarea value={form.description_sw} onChange={(e) => set('description_sw', e.target.value)} rows={3}
                  className="w-full bg-surface-700 border border-surface-500 rounded-lg px-4 py-3 text-white placeholder-neutral-500 focus:outline-none focus:border-brand-500 text-sm resize-none"
                  placeholder="Maelezo kwa Kiswahili..." />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'media' && (
          <div className="space-y-5 bg-surface-800 rounded-xl p-6 border border-surface-600">
            <MediaInput
              label="Poster Image"
              value={form.poster_url}
              onChange={(v) => set('poster_url', v)}
              accept="image"
              placeholder="https://image.tmdb.org/..."
              preview
            />
            <MediaInput
              label="Backdrop Image"
              value={form.backdrop_url}
              onChange={(v) => set('backdrop_url', v)}
              accept="image"
              placeholder="https://..."
              preview
            />
            <MediaInput
              label="Trailer URL (YouTube link)"
              value={form.trailer_url}
              onChange={(v) => set('trailer_url', v)}
              accept="any"
              placeholder="https://youtube.com/watch?v=..."
            />
          </div>
        )}

        {activeTab === 'video' && form.type === 'movie' && (
          <div className="space-y-4 bg-surface-800 rounded-xl p-6 border border-surface-600">

            {/* Option A: Direct upload to Convex Storage */}
            <div className="p-4 bg-surface-700 rounded-xl border border-surface-500">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-6 h-6 rounded-full bg-brand-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">A</div>
                <p className="text-white text-sm font-semibold">Upload Video Directly</p>
                <span className="ml-auto text-xs bg-green-500/20 text-green-400 border border-green-500/30 px-2 py-0.5 rounded-full">Recommended for testing</span>
              </div>
              <MediaInput
                label="Video File (MP4, WebM, MOV — max 50MB)"
                value={form.bunny_library_id === 'convex' ? form.bunny_video_id : ''}
                onChange={(url) => {
                  if (url) {
                    set('bunny_video_id', url);
                    set('bunny_library_id', 'convex');
                  } else {
                    set('bunny_video_id', '');
                    set('bunny_library_id', '');
                  }
                }}
                accept="video"
                placeholder="https://..."
                preview
              />
            </div>

            {/* Divider */}
            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-surface-600" />
              <span className="text-neutral-500 text-xs font-medium">OR</span>
              <div className="flex-1 h-px bg-surface-600" />
            </div>

            {/* Option B: Bunny Stream */}
            <div className="p-4 bg-surface-700 rounded-xl border border-surface-500">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-6 h-6 rounded-full bg-orange-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">B</div>
                <p className="text-white text-sm font-semibold">Bunny Stream</p>
                <span className="ml-auto text-xs bg-orange-500/20 text-orange-400 border border-orange-500/30 px-2 py-0.5 rounded-full">For production / large files</span>
              </div>
              <div className="flex items-start gap-3 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg mb-4">
                <Info size={14} className="text-blue-400 flex-shrink-0 mt-0.5" />
                <p className="text-blue-300 text-xs">Bunny Stream provides HLS adaptive streaming for large video files. Get your Library ID and API Key from <a href="https://dash.bunny.net" target="_blank" rel="noopener noreferrer" className="underline">dash.bunny.net</a>.</p>
              </div>
              <div className="space-y-3">
                <F label="Bunny Library ID" value={form.bunny_library_id === 'convex' ? '' : (form.bunny_library_id || bunnyLibraryId)} onChange={(v) => set('bunny_library_id', v)} placeholder={bunnyLibraryId || '697682'} />
                <F label="Bunny Video ID (paste existing ID)" value={form.bunny_library_id === 'convex' ? '' : form.bunny_video_id} onChange={(v) => set('bunny_video_id', v)} placeholder="abc123-def456..." />
                <div>
                  <label className="block text-sm font-medium text-neutral-300 mb-1.5">Or Upload via Bunny API</label>
                  <input type="file" accept="video/*" onChange={(e) => setVideoFile(e.target.files?.[0] ?? null)}
                    className="w-full text-sm text-neutral-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-orange-500 file:text-white hover:file:bg-orange-400 file:cursor-pointer cursor-pointer" />
                  {videoFile && <p className="text-orange-400 text-xs mt-1.5 flex items-center gap-1">📎 {videoFile.name}</p>}
                </div>
                {videoFile && (
                  <p className="text-green-400 text-xs flex items-center gap-1">✓ API key loaded from environment</p>
                )}
              </div>
            </div>

          </div>
        )}

        {activeTab === 'episodes' && form.type === 'series' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-neutral-400 text-sm">{episodes.length} episode{episodes.length !== 1 ? 's' : ''} across {seasons.length} season{seasons.length !== 1 ? 's' : ''}</p>
              <button type="button" onClick={addSeason}
                className="flex items-center gap-1.5 px-3 py-2 bg-surface-700 hover:bg-surface-600 border border-surface-500 text-neutral-300 hover:text-white text-xs font-medium rounded-lg transition-all">
                <Plus size={12} />Add Season {seasons.length > 0 ? Math.max(...seasons) + 1 : 1}
              </button>
            </div>

            {seasons.map(season => {
              const seasonEps = episodes.filter(e => e.season === season).sort((a, b) => a.episode - b.episode);
              return (
                <div key={season} className="bg-surface-800 rounded-xl border border-surface-600 overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-3 bg-surface-700/50 border-b border-surface-600">
                    <h3 className="text-white font-semibold text-sm flex items-center gap-2">
                      <span className="w-6 h-6 rounded bg-brand-500/20 text-brand-400 text-xs flex items-center justify-center font-bold">{season}</span>
                      Season {season}
                      <span className="text-neutral-500 text-xs font-normal">{seasonEps.length} episode{seasonEps.length !== 1 ? 's' : ''}</span>
                    </h3>
                    <button type="button" onClick={() => addEpisode(season)}
                      className="flex items-center gap-1 px-2.5 py-1.5 bg-brand-500/15 hover:bg-brand-500/25 border border-brand-500/30 text-brand-400 text-xs font-medium rounded-lg transition-all">
                      <Plus size={11} />Episode
                    </button>
                  </div>

                  <div className="divide-y divide-surface-600/50">
                    {seasonEps.map((ep) => (
                      <div key={ep.id} className="p-4">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-brand-400 text-xs font-bold">S{ep.season} E{ep.episode}</span>
                          <button type="button" onClick={() => removeEpisode(ep.id)} disabled={episodes.length === 1}
                            className="w-6 h-6 rounded flex items-center justify-center text-neutral-500 hover:text-error-400 disabled:opacity-30 transition-colors">
                            <Trash2 size={12} />
                          </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                          <div className="grid grid-cols-2 gap-2">
                            <F label="Season #" value={String(ep.season)} onChange={(v) => updateEpisode(ep.id, { season: parseInt(v) || 1 })} type="number" />
                            <F label="Episode #" value={String(ep.episode)} onChange={(v) => updateEpisode(ep.id, { episode: parseInt(v) || 1 })} type="number" />
                          </div>
                          <F label="Duration (min)" value={ep.duration_minutes} onChange={(v) => updateEpisode(ep.id, { duration_minutes: v })} type="number" placeholder="45" />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                          <F label="Episode Title (EN) *" value={ep.title} onChange={(v) => updateEpisode(ep.id, { title: v })} placeholder={`S${ep.season}E${ep.episode} title`} />
                          <F label="Description (EN)" value={ep.description} onChange={(v) => updateEpisode(ep.id, { description: v })} placeholder="Brief description..." />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
                          <F label="Titre (FR)" value={ep.title_fr} onChange={(v) => updateEpisode(ep.id, { title_fr: v })} placeholder="Titre" />
                          <F label="Umutwe (RW)" value={ep.title_rw} onChange={(v) => updateEpisode(ep.id, { title_rw: v })} placeholder="Umutwe" />
                          <F label="Kichwa (SW)" value={ep.title_sw} onChange={(v) => updateEpisode(ep.id, { title_sw: v })} placeholder="Kichwa" />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
                          <div>
                            <label className="block text-sm font-medium text-neutral-300 mb-1.5">Description (FR)</label>
                            <textarea value={ep.description_fr} onChange={(e) => updateEpisode(ep.id, { description_fr: e.target.value })} rows={2}
                              className="w-full bg-surface-700 border border-surface-500 rounded-lg px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-brand-500 text-sm resize-none"
                              placeholder="Description..." />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-neutral-300 mb-1.5">Description (RW)</label>
                            <textarea value={ep.description_rw} onChange={(e) => updateEpisode(ep.id, { description_rw: e.target.value })} rows={2}
                              className="w-full bg-surface-700 border border-surface-500 rounded-lg px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-brand-500 text-sm resize-none"
                              placeholder="Ibisobanuro..." />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-neutral-300 mb-1.5">Description (SW)</label>
                            <textarea value={ep.description_sw} onChange={(e) => updateEpisode(ep.id, { description_sw: e.target.value })} rows={2}
                              className="w-full bg-surface-700 border border-surface-500 rounded-lg px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-brand-500 text-sm resize-none"
                              placeholder="Maelezo..." />
                          </div>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <MediaInput
                            label="Thumbnail"
                            value={ep.thumbnail_url}
                            onChange={(v) => updateEpisode(ep.id, { thumbnail_url: v })}
                            accept="image" placeholder="https://..." preview
                          />
                          <MediaInput
                            label="Video File (MP4/WebM)"
                            value={ep.bunny_library_id === 'convex' ? ep.bunny_video_id : ''}
                            onChange={(url) => updateEpisode(ep.id, url
                              ? { bunny_video_id: url, bunny_library_id: 'convex' }
                              : { bunny_video_id: '', bunny_library_id: '' }
                            )}
                            accept="video" placeholder="https://..."
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="space-y-4 bg-surface-800 rounded-xl p-6 border border-surface-600">
            {[
              { key: 'is_published' as const, label: 'Published', desc: 'Make visible to users' },
              { key: 'is_featured' as const, label: 'Featured', desc: 'Show on hero banner' },
              { key: 'is_trending' as const, label: 'Trending', desc: 'Show in trending section' },
              { key: 'is_new' as const, label: 'New Release', desc: 'Mark as new content' },
            ].map(({ key, label, desc }) => (
              <div key={key} className="flex items-center justify-between p-4 bg-surface-700 rounded-xl">
                <div><p className="text-white text-sm font-medium">{label}</p><p className="text-neutral-500 text-xs">{desc}</p></div>
                <button type="button" onClick={() => set(key, !form[key])}
                  className={`w-12 h-6 rounded-full transition-all relative ${form[key] ? 'bg-brand-500' : 'bg-surface-500'}`}>
                  <div className={`absolute top-0.5 bottom-0.5 w-5 rounded-full bg-white transition-all ${form[key] ? 'left-6' : 'left-0.5'}`} />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="flex gap-3 mt-6">
          <button type="submit" disabled={status === 'uploading' || status === 'saving'}
            className="flex items-center gap-2 px-6 py-3 bg-brand-500 hover:bg-brand-400 disabled:bg-brand-700 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-all shadow-glow">
            <Upload size={18} />
            {status === 'uploading' ? `Uploading ${uploadProgress}%` : status === 'saving' ? 'Saving...' : 'Save Content'}
          </button>
          <button type="button" onClick={() => navigate('/admin')}
            className="px-6 py-3 bg-surface-700 hover:bg-surface-600 border border-surface-500 text-neutral-300 hover:text-white font-medium rounded-lg transition-all">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

function F({ label, value, onChange, type = 'text', placeholder }: { label: string; value: string; onChange: (v: string) => void; type?: string; placeholder?: string }) {
  return (
    <div>
      <label className="block text-sm font-medium text-neutral-300 mb-1.5">{label}</label>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)}
        className="w-full bg-surface-700 border border-surface-500 rounded-lg px-4 py-3 text-white placeholder-neutral-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-colors text-sm"
        placeholder={placeholder} />
    </div>
  );
}
