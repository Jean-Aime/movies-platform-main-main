import { useState, FormEvent } from 'react';
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Tv, CheckCircle, AlertCircle, Save, FileText, Image, Settings, Plus, Trash2, Film } from 'lucide-react';
import { useMutation } from 'convex/react';
import { api } from '@convex/_generated/api';
import type { Id } from '@convex/_generated/dataModel';
import { MediaInput } from '../../components/MediaInput/MediaInput';

const GENRES = ['Action','Adventure','Comedy','Drama','Horror','Thriller','Romance','Sci-Fi','Animation','Documentary','Fantasy','Crime'];
type Tab = 'basic' | 'media' | 'episodes' | 'settings';

type EpDraft = {
  id: string; season: number; episode: number;
  title: string; title_fr: string; title_rw: string; title_sw: string;
  description: string; description_fr: string; description_rw: string; description_sw: string;
  thumbnail_url: string; bunny_video_id: string; bunny_library_id: string;
  duration_minutes: string;
};

const mkEp = (season: number, episode: number): EpDraft => ({
  id: `${Date.now()}-${Math.random()}`, season, episode,
  title: '', title_fr: '', title_rw: '', title_sw: '',
  description: '', description_fr: '', description_rw: '', description_sw: '',
  thumbnail_url: '', bunny_video_id: '', bunny_library_id: '', duration_minutes: '',
});

function Field({ label, value, onChange, type = 'text', placeholder, rows }: {
  label: string; value: string; onChange: (v: string) => void;
  type?: string; placeholder?: string; rows?: number;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-neutral-300 mb-1.5">{label}</label>
      {rows
        ? <textarea value={value} onChange={e => onChange(e.target.value)} rows={rows} placeholder={placeholder}
            className="w-full bg-surface-700 border border-surface-500 rounded-lg px-4 py-3 text-white placeholder-neutral-500 focus:outline-none focus:border-brand-500 text-sm resize-none" />
        : <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
            className="w-full bg-surface-700 border border-surface-500 rounded-lg px-4 py-3 text-white placeholder-neutral-500 focus:outline-none focus:border-brand-500 text-sm" />
      }
    </div>
  );
}

function Toggle({ label, desc, value, onChange }: { label: string; desc: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between p-4 bg-surface-700 rounded-xl">
      <div><p className="text-white text-sm font-medium">{label}</p><p className="text-neutral-500 text-xs">{desc}</p></div>
      <button type="button" onClick={() => onChange(!value)}
        className={`w-12 h-6 rounded-full transition-all relative ${value ? 'bg-brand-500' : 'bg-surface-500'}`}>
        <div className={`absolute top-0.5 bottom-0.5 w-5 rounded-full bg-white transition-all ${value ? 'left-6' : 'left-0.5'}`} />
      </button>
    </div>
  );
}

export function CreateSeries() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>('basic');
  const [status, setStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  // Series meta
  const [title, setTitle] = useState('');
  const [titleFr, setTitleFr] = useState('');
  const [titleRw, setTitleRw] = useState('');
  const [titleSw, setTitleSw] = useState('');
  const [description, setDescription] = useState('');
  const [posterUrl, setPosterUrl] = useState('');
  const [backdropUrl, setBackdropUrl] = useState('');
  const [trailerUrl, setTrailerUrl] = useState('');
  const [releaseYear, setReleaseYear] = useState(String(new Date().getFullYear()));
  const [language, setLanguage] = useState('en');
  const [genre, setGenre] = useState<string[]>([]);
  const [rating, setRating] = useState('');
  const [isPublished, setIsPublished] = useState(false);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isTrending, setIsTrending] = useState(false);
  const [isNew, setIsNew] = useState(false);

  // Episodes
  const [episodes, setEpisodes] = useState<EpDraft[]>([mkEp(1, 1)]);

  const createSeries = useMutation(api.movies.create);
  const createEpisode = useMutation(api.episodes.create);

  const toggleGenre = (g: string) =>
    setGenre(prev => prev.includes(g) ? prev.filter(x => x !== g) : [...prev, g]);

  const addEpisode = (season: number) => {
    const sameSeasonEps = episodes.filter(e => e.season === season);
    const nextEp = sameSeasonEps.length > 0 ? Math.max(...sameSeasonEps.map(e => e.episode)) + 1 : 1;
    setEpisodes(prev => [...prev, mkEp(season, nextEp)]);
  };

  const addSeason = () => {
    const maxSeason = episodes.length > 0 ? Math.max(...episodes.map(e => e.season)) : 0;
    setEpisodes(prev => [...prev, mkEp(maxSeason + 1, 1)]);
  };

  const removeEpisode = (id: string) => setEpisodes(prev => prev.filter(e => e.id !== id));

  const updateEp = (id: string, patch: Partial<EpDraft>) =>
    setEpisodes(prev => prev.map(e => e.id === id ? { ...e, ...patch } : e));

  const seasons = [...new Set(episodes.map(e => e.season))].sort((a, b) => a - b);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) { setErrorMsg('Title is required.'); setTab('basic'); return; }
    setErrorMsg('');
    setStatus('saving');
    try {
      const seriesId = await createSeries({
        title, title_fr: titleFr || undefined, title_rw: titleRw || undefined, title_sw: titleSw || undefined,
        description: description || undefined, type: 'series',
        poster_url: posterUrl || undefined, backdrop_url: backdropUrl || undefined, trailer_url: trailerUrl || undefined,
        release_year: releaseYear ? parseInt(releaseYear) : undefined,
        language: language || undefined, genre: genre.length > 0 ? genre : undefined,
        rating: rating ? parseFloat(rating) : undefined,
        is_published: isPublished, is_featured: isFeatured, is_trending: isTrending, is_new: isNew,
      });

      // Create all episodes
      for (const ep of episodes) {
        if (!ep.title.trim()) continue;
        await createEpisode({
          movie_id: seriesId as Id<'movies'>,
          season_number: ep.season, episode_number: ep.episode,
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

      setStatus('success');
      setTimeout(() => navigate('/admin/series'), 1500);
    } catch (err) {
      setStatus('error');
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save series.');
    }
  };

  const tabs: { key: Tab; icon: React.ReactNode; label: string }[] = [
    { key: 'basic', icon: <FileText size={13} />, label: 'Series Info' },
    { key: 'media', icon: <Image size={13} />, label: 'Images' },
    { key: 'episodes', icon: <Film size={13} />, label: `Episodes (${episodes.length})` },
    { key: 'settings', icon: <Settings size={13} />, label: 'Settings' },
  ];

  // need React import for JSX ReactNode type
  return (
    <div className="p-6 max-w-4xl animate-fade-in">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-9 h-9 rounded-xl bg-brand-500/20 border border-brand-500/30 flex items-center justify-center">
          <Tv size={18} className="text-brand-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Create New Series</h1>
          <p className="text-neutral-500 text-sm">Fill in series details, add images, then add episodes.</p>
        </div>
      </div>

      {status === 'success' && (
        <div className="my-4 flex items-center gap-3 p-4 bg-success-500/10 border border-success-500/30 rounded-xl text-success-400">
          <CheckCircle size={18} />Series saved! Redirecting to series list...
        </div>
      )}
      {status === 'error' && (
        <div className="my-4 flex items-center gap-3 p-4 bg-error-500/10 border border-error-500/30 rounded-xl text-error-400">
          <AlertCircle size={18} />{errorMsg}
        </div>
      )}
      {errorMsg && status !== 'error' && (
        <div className="my-4 p-3 bg-error-500/10 border border-error-500/30 rounded-xl text-error-400 text-sm">{errorMsg}</div>
      )}

      <form onSubmit={handleSubmit} className="mt-4">
        {/* Tab bar */}
        <div className="flex gap-1 bg-surface-800 rounded-xl p-1 mb-6 border border-surface-600">
          {tabs.map(({ key, icon, label }) => (
            <button key={key} type="button" onClick={() => setTab(key)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-sm font-medium rounded-lg transition-all ${tab === key ? 'bg-brand-500 text-white shadow-glow' : 'text-neutral-400 hover:text-white'}`}>
              {icon}<span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>

        {/* ── Basic Info ─────────────────────────────────────────── */}
        {tab === 'basic' && (
          <div className="space-y-4 bg-surface-800 rounded-xl p-6 border border-surface-600">
            <Field label="Series Title (English) *" value={title} onChange={setTitle} placeholder="e.g. Breaking Bad" />
            <div className="grid grid-cols-3 gap-3">
              <Field label="Titre (FR)" value={titleFr} onChange={setTitleFr} placeholder="Titre" />
              <Field label="Umutwe (RW)" value={titleRw} onChange={setTitleRw} placeholder="Umutwe" />
              <Field label="Kichwa (SW)" value={titleSw} onChange={setTitleSw} placeholder="Kichwa" />
            </div>
            <Field label="Description" value={description} onChange={setDescription} placeholder="What is this series about?" rows={3} />
            <div className="grid grid-cols-3 gap-4">
              <Field label="Year" value={releaseYear} onChange={setReleaseYear} type="number" placeholder="2024" />
              <Field label="Rating (0–10)" value={rating} onChange={setRating} type="number" placeholder="8.5" />
              <div>
                <label className="block text-sm font-medium text-neutral-300 mb-1.5">Language</label>
                <select value={language} onChange={e => setLanguage(e.target.value)}
                  className="w-full bg-surface-700 border border-surface-500 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-brand-500 text-sm">
                  <option value="en">English</option>
                  <option value="fr">Français</option>
                  <option value="rw">Kinyarwanda</option>
                  <option value="sw">Kiswahili</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-2">Genres</label>
              <div className="flex flex-wrap gap-2">
                {GENRES.map(g => (
                  <button key={g} type="button" onClick={() => toggleGenre(g)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${genre.includes(g) ? 'bg-brand-500 text-white shadow-glow' : 'bg-surface-600 text-neutral-400 hover:text-white'}`}>
                    {g}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── Images ─────────────────────────────────────────────── */}
        {tab === 'media' && (
          <div className="space-y-5 bg-surface-800 rounded-xl p-6 border border-surface-600">
            <MediaInput label="Poster Image" value={posterUrl} onChange={setPosterUrl} accept="image" placeholder="https://image.tmdb.org/..." preview />
            <MediaInput label="Backdrop Image" value={backdropUrl} onChange={setBackdropUrl} accept="image" placeholder="https://..." preview />
            <MediaInput label="Trailer URL (YouTube)" value={trailerUrl} onChange={setTrailerUrl} accept="any" placeholder="https://youtube.com/watch?v=..." />
          </div>
        )}

        {/* ── Episodes ───────────────────────────────────────────── */}
        {tab === 'episodes' && (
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
                    {seasonEps.map((ep, idx) => (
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
                            <Field label="Season #" value={String(ep.season)} onChange={(v) => updateEp(ep.id, { season: parseInt(v) || 1 })} type="number" />
                            <Field label="Episode #" value={String(ep.episode)} onChange={(v) => updateEp(ep.id, { episode: parseInt(v) || 1 })} type="number" />
                          </div>
                          <Field label="Duration (min)" value={ep.duration_minutes} onChange={(v) => updateEp(ep.id, { duration_minutes: v })} type="number" placeholder="45" />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                          <Field label="Episode Title (EN) *" value={ep.title} onChange={(v) => updateEp(ep.id, { title: v })} placeholder={`S${ep.season}E${ep.episode} title`} />
                          <Field label="Description (EN)" value={ep.description} onChange={(v) => updateEp(ep.id, { description: v })} placeholder="Brief description..." />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
                          <Field label="Titre (FR)" value={ep.title_fr} onChange={(v) => updateEp(ep.id, { title_fr: v })} placeholder="Titre" />
                          <Field label="Umutwe (RW)" value={ep.title_rw} onChange={(v) => updateEp(ep.id, { title_rw: v })} placeholder="Umutwe" />
                          <Field label="Kichwa (SW)" value={ep.title_sw} onChange={(v) => updateEp(ep.id, { title_sw: v })} placeholder="Kichwa" />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <MediaInput
                            label="Thumbnail"
                            value={ep.thumbnail_url}
                            onChange={(v) => updateEp(ep.id, { thumbnail_url: v })}
                            accept="image" placeholder="https://..." preview
                          />
                          <MediaInput
                            label="Video File (MP4/WebM — max 1GB)"
                            value={ep.bunny_library_id === 'convex' ? ep.bunny_video_id : ''}
                            onChange={(url) => updateEp(ep.id, url
                              ? { bunny_video_id: url, bunny_library_id: 'convex' }
                              : { bunny_video_id: '', bunny_library_id: '' }
                            )}
                            accept="video" placeholder="https://..."
                          />
                        </div>
                        {ep.bunny_video_id && ep.bunny_library_id !== 'convex' && (
                          <div className="mt-2 grid grid-cols-2 gap-2">
                            <Field label="Bunny Library ID" value={ep.bunny_library_id} onChange={(v) => updateEp(ep.id, { bunny_library_id: v })} placeholder="123456" />
                            <Field label="Bunny Video ID" value={ep.bunny_video_id} onChange={(v) => updateEp(ep.id, { bunny_video_id: v })} placeholder="abc..." />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ── Settings ───────────────────────────────────────────── */}
        {tab === 'settings' && (
          <div className="space-y-3 bg-surface-800 rounded-xl p-6 border border-surface-600">
            <Toggle label="Published" desc="Visible to all users on the platform" value={isPublished} onChange={setIsPublished} />
            <Toggle label="Featured" desc="Show on the hero banner on homepage" value={isFeatured} onChange={setIsFeatured} />
            <Toggle label="Trending" desc="Show in the trending section" value={isTrending} onChange={setIsTrending} />
            <Toggle label="New Release" desc="Mark as new content" value={isNew} onChange={setIsNew} />
          </div>
        )}

        {/* Action buttons */}
        <div className="flex gap-3 mt-6">
          <button type="submit" disabled={status === 'saving'}
            className="flex items-center gap-2 px-6 py-3 bg-brand-500 hover:bg-brand-400 disabled:bg-brand-700 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-all shadow-glow">
            <Save size={18} />{status === 'saving' ? 'Saving...' : 'Create Series'}
          </button>
          <button type="button" onClick={() => navigate('/admin/series')}
            className="px-6 py-3 bg-surface-700 hover:bg-surface-600 border border-surface-500 text-neutral-300 hover:text-white font-medium rounded-lg transition-all">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
