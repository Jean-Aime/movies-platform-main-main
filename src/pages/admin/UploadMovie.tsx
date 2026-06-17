import { useState, FormEvent } from 'react';
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, Film, Tv, CheckCircle, AlertCircle, Info, FileText, Image, Video, Settings } from 'lucide-react';
import { useMutation } from 'convex/react';
import { api } from '@convex/_generated/api';
import { createBunnyVideo, uploadVideoToBunny } from '../../services/bunny';
import { MediaInput } from '../../components/MediaInput/MediaInput';

const GENRES = ['Action', 'Adventure', 'Comedy', 'Drama', 'Horror', 'Thriller', 'Romance', 'Sci-Fi', 'Animation', 'Documentary', 'Fantasy', 'Crime'];
type Tab = 'basic' | 'media' | 'bunny' | 'flags';

const defaultForm = {
  title: '', title_fr: '', title_rw: '', title_sw: '', description: '',
  type: 'movie' as 'movie' | 'series', poster_url: '', backdrop_url: '', trailer_url: '',
  bunny_video_id: '', bunny_library_id: '', release_year: String(new Date().getFullYear()),
  duration_minutes: '', language: 'en', genre: [] as string[], rating: '',
  is_published: false, is_featured: false, is_trending: false,
};

export function UploadMovie() {
  const [form, setForm] = useState(defaultForm);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [status, setStatus] = useState<'idle' | 'uploading' | 'saving' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [bunnyApiKey, setBunnyApiKey] = useState('');
  const [activeTab, setActiveTab] = useState<Tab>('basic');
  const createMovie = useMutation(api.movies.create);
  const navigate = useNavigate();

  const set = (key: keyof typeof defaultForm, value: unknown) => setForm((f) => ({ ...f, [key]: value }));
  const toggleGenre = (g: string) => set('genre', form.genre.includes(g) ? form.genre.filter((x) => x !== g) : [...form.genre, g]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) { setErrorMsg('Title is required.'); return; }
    setErrorMsg(''); setStatus('idle');
    let videoId = form.bunny_video_id.trim();
    let libraryId = form.bunny_library_id.trim();

    // Option A: Convex Storage — URL already stored clean, library_id = 'convex'
    if (libraryId === 'convex') {
      // Nothing to do — videoId is already the full URL
    }
    // Option B: Bunny Stream file upload
    else if (videoFile && bunnyApiKey && libraryId) {
      setStatus('uploading');
      const created = await createBunnyVideo(bunnyApiKey, libraryId, form.title);
      if (!created) { setStatus('error'); setErrorMsg('Failed to create Bunny video.'); return; }
      videoId = created.guid;
      const uploaded = await uploadVideoToBunny(bunnyApiKey, libraryId, videoId, videoFile, setUploadProgress);
      if (!uploaded) { setStatus('error'); setErrorMsg('Failed to upload video to Bunny.'); return; }
    }

    setStatus('saving');
    try {
      await createMovie({
        title: form.title,
        title_fr: form.title_fr || undefined,
        title_rw: form.title_rw || undefined,
        title_sw: form.title_sw || undefined,
        description: form.description || undefined,
        type: form.type,
        poster_url: form.poster_url || undefined,
        backdrop_url: form.backdrop_url || undefined,
        trailer_url: form.trailer_url || undefined,
        bunny_video_id: videoId || undefined,
        bunny_library_id: libraryId || undefined,
        release_year: form.release_year ? parseInt(form.release_year) : undefined,
        duration_minutes: form.duration_minutes ? parseInt(form.duration_minutes) : undefined,
        language: form.language || undefined,
        genre: form.genre.length > 0 ? form.genre : undefined,
        rating: form.rating ? parseFloat(form.rating) : undefined,
        is_published: form.is_published,
        is_featured: form.is_featured,
        is_trending: form.is_trending,
      });
      setStatus('success');
      setTimeout(() => navigate('/admin/movies'), 1500);
    } catch (err: unknown) {
      setStatus('error');
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save movie.');
    }
  };

  const tabs: { key: Tab; label: string; icon: React.ReactNode }[] = [
    { key: 'basic', label: 'Basic Info', icon: <FileText size={13} /> },
    { key: 'media', label: 'Images', icon: <Image size={13} /> },
    { key: 'bunny', label: 'Video', icon: <Video size={13} /> },
    { key: 'flags', label: 'Settings', icon: <Settings size={13} /> },
  ];

  return (
    <div className="p-6 max-w-3xl animate-fade-in">
      <h1 className="text-2xl font-bold text-white mb-2">Upload Content</h1>
      <p className="text-neutral-500 text-sm mb-6">Fill in the tabs below. At minimum: <span className="text-white">Basic Info</span> is required. Add images in <span className="text-white">Images</span>, upload the video in <span className="text-white">Video</span>.</p>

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
              <label className="block text-sm font-medium text-neutral-300 mb-1.5">Description</label>
              <textarea value={form.description} onChange={(e) => set('description', e.target.value)} rows={3}
                className="w-full bg-surface-700 border border-surface-500 rounded-lg px-4 py-3 text-white placeholder-neutral-500 focus:outline-none focus:border-brand-500 transition-colors text-sm resize-none"
                placeholder="Movie description..." />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <F label="Year" value={form.release_year} onChange={(v) => set('release_year', v)} type="number" placeholder="2024" />
              <F label="Duration (min)" value={form.duration_minutes} onChange={(v) => set('duration_minutes', v)} type="number" placeholder="120" />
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

        {activeTab === 'bunny' && (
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
                <F label="Bunny Library ID" value={form.bunny_library_id === 'convex' ? '' : form.bunny_library_id} onChange={(v) => set('bunny_library_id', v)} placeholder="123456" />
                <F label="Bunny Video ID (paste existing ID)" value={form.bunny_library_id === 'convex' ? '' : form.bunny_video_id} onChange={(v) => set('bunny_video_id', v)} placeholder="abc123-def456..." />
                <div>
                  <label className="block text-sm font-medium text-neutral-300 mb-1.5">Or Upload via Bunny API</label>
                  <input type="file" accept="video/*" onChange={(e) => setVideoFile(e.target.files?.[0] ?? null)}
                    className="w-full text-sm text-neutral-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-orange-500 file:text-white hover:file:bg-orange-400 file:cursor-pointer cursor-pointer" />
                  {videoFile && <p className="text-orange-400 text-xs mt-1.5 flex items-center gap-1">📎 {videoFile.name}</p>}
                </div>
                {videoFile && (
                  <F label="Bunny API Key (required for upload)" value={bunnyApiKey} onChange={setBunnyApiKey} placeholder="••••••••" />
                )}
              </div>
            </div>

          </div>
        )}

        {activeTab === 'flags' && (
          <div className="space-y-4 bg-surface-800 rounded-xl p-6 border border-surface-600">
            {[
              { key: 'is_published' as const, label: 'Published', desc: 'Make visible to users' },
              { key: 'is_featured' as const, label: 'Featured', desc: 'Show on hero banner' },
              { key: 'is_trending' as const, label: 'Trending', desc: 'Show in trending section' },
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
