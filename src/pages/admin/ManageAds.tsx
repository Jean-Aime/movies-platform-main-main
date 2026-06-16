import { useState } from 'react';
import { Megaphone, Trash2, Eye, EyeOff, ExternalLink, Pencil, X, Save, Plus } from 'lucide-react';
import { useQuery, useMutation } from 'convex/react';
import { api } from '@convex/_generated/api';
import type { Id } from '@convex/_generated/dataModel';
import { MediaInput } from '../../components/MediaInput/MediaInput';

type AdType = 'preroll' | 'banner' | 'midroll';

type AdForm = {
  title: string; type: AdType;
  media_url: string; click_url: string; image_url: string;
  duration_seconds: string; is_active: boolean;
  skip_after_seconds: string; position: string;
};

const defaultForm: AdForm = {
  title: '', type: 'banner', media_url: '', click_url: '', image_url: '',
  duration_seconds: '0', is_active: true, skip_after_seconds: '0', position: '',
};

function adToForm(ad: any): AdForm {
  return {
    title: ad.title ?? '', type: ad.type ?? 'banner',
    media_url: ad.media_url ?? '', click_url: ad.click_url ?? '', image_url: ad.image_url ?? '',
    duration_seconds: ad.duration_seconds != null ? String(ad.duration_seconds) : '0',
    is_active: ad.is_active ?? true,
    skip_after_seconds: ad.skip_after_seconds != null ? String(ad.skip_after_seconds) : '0',
    position: ad.position ?? '',
  };
}

function Field({ label, value, onChange, type = 'text', placeholder }: {
  label: string; value: string; onChange: (v: string) => void; type?: string; placeholder?: string;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-neutral-400 mb-1">{label}</label>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)}
        className="w-full bg-surface-700 border border-surface-500 rounded-lg px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-brand-500 text-sm" placeholder={placeholder} />
    </div>
  );
}

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm font-medium text-white">{label}</span>
      <button type="button" onClick={() => onChange(!value)}
        className={`w-11 h-6 rounded-full transition-all relative ${value ? 'bg-brand-500' : 'bg-surface-500'}`}>
        <div className={`absolute top-0.5 bottom-0.5 w-5 rounded-full bg-white transition-all ${value ? 'left-5' : 'left-0.5'}`} />
      </button>
    </div>
  );
}

const TYPE_COLORS: Record<AdType, string> = {
  preroll: 'bg-purple-500/20 text-purple-400',
  banner: 'bg-blue-500/20 text-blue-400',
  midroll: 'bg-green-500/20 text-green-400',
};

export function ManageAds() {
  const [deleting, setDeleting] = useState<string | null>(null);
  const [editingAd, setEditingAd] = useState<any | null>(null);
  const [form, setForm] = useState<AdForm>(defaultForm);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);

  const adsRaw = useQuery(api.advertisements.adminList);
  const toggleActiveMutation = useMutation(api.advertisements.toggleActive);
  const removeMutation = useMutation(api.advertisements.remove);
  const updateMutation = useMutation(api.advertisements.update);
  const createMutation = useMutation(api.advertisements.create);

  const ads = (adsRaw ?? []) as any[];
  const loading = adsRaw === undefined;

  const openEdit = (ad: any) => { setEditingAd(ad); setForm(adToForm(ad)); setIsNew(false); };
  const openNew = () => { setEditingAd({}); setForm(defaultForm); setIsNew(true); };
  const closeModal = () => { setEditingAd(null); };

  const setField = (key: keyof AdForm, value: unknown) => setForm((f) => ({ ...f, [key]: value }));

  const handleSave = async () => {
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      const payload = {
        title: form.title,
        type: form.type,
        media_url: form.media_url || undefined,
        click_url: form.click_url || undefined,
        image_url: form.image_url || undefined,
        duration_seconds: parseInt(form.duration_seconds) || 0,
        is_active: form.is_active,
        skip_after_seconds: parseInt(form.skip_after_seconds) || 0,
        position: form.position || undefined,
      };
      if (isNew) {
        await createMutation(payload);
      } else {
        await updateMutation({ id: editingAd._id as Id<'advertisements'>, ...payload });
      }
      closeModal();
    } finally { setSaving(false); }
  };

  return (
    <div className="p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Manage Advertisements</h1>
        <button onClick={openNew}
          className="flex items-center gap-2 px-4 py-2.5 bg-brand-500 hover:bg-brand-400 text-white font-semibold rounded-lg transition-all shadow-glow text-sm">
          <Plus size={16} />New Ad
        </button>
      </div>

      <div className="bg-surface-800 rounded-xl border border-surface-600 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-surface-600 bg-surface-750">
                {['Ad', 'Type', 'Position', 'Status', 'Actions'].map((h, i) => (
                  <th key={h} className={`py-3 px-4 text-neutral-400 font-medium ${i === 4 ? 'text-right' : 'text-left'}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-600/50">
              {loading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <tr key={i}>{Array.from({ length: 5 }).map((_, j) => <td key={j} className="px-4 py-4"><div className="h-4 rounded skeleton" /></td>)}</tr>
                ))
              ) : ads.length === 0 ? (
                <tr><td colSpan={5} className="text-center text-neutral-500 py-12">No ads yet. Click "New Ad" to create one.</td></tr>
              ) : ads.map((ad) => (
                <tr key={ad._id} className="hover:bg-surface-700/50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {ad.image_url ? (
                        <img src={ad.image_url} alt={ad.title} className="w-14 h-9 rounded object-cover flex-shrink-0" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                      ) : (
                        <div className="w-14 h-9 rounded bg-surface-600 flex items-center justify-center flex-shrink-0"><Megaphone size={14} className="text-neutral-500" /></div>
                      )}
                      <p className="text-white font-medium line-clamp-1">{ad.title}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${TYPE_COLORS[ad.type as AdType] ?? 'bg-neutral-700 text-neutral-400'}`}>{ad.type}</span>
                  </td>
                  <td className="px-4 py-3 text-neutral-400 text-xs">{ad.position || '—'}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${ad.is_active ? 'bg-success-500/20 text-success-400' : 'bg-neutral-700 text-neutral-400'}`}>
                      {ad.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      {ad.click_url && (
                        <a href={ad.click_url} target="_blank" rel="noopener noreferrer"
                          className="w-8 h-8 rounded-lg bg-surface-600 hover:bg-surface-500 flex items-center justify-center text-neutral-400 hover:text-white transition-all">
                          <ExternalLink size={13} />
                        </a>
                      )}
                      <button onClick={() => openEdit(ad)} title="Edit"
                        className="w-8 h-8 rounded-lg bg-surface-600 hover:bg-brand-500/20 border border-transparent hover:border-brand-500/40 flex items-center justify-center text-neutral-400 hover:text-brand-400 transition-all">
                        <Pencil size={13} />
                      </button>
                      <button onClick={() => toggleActiveMutation({ id: ad._id as Id<'advertisements'>, is_active: !ad.is_active })}
                        className="w-8 h-8 rounded-lg bg-surface-600 hover:bg-surface-500 flex items-center justify-center text-neutral-400 hover:text-white transition-all">
                        {ad.is_active ? <EyeOff size={13} /> : <Eye size={13} />}
                      </button>
                      <button onClick={async () => { if (!window.confirm('Delete this ad?')) return; setDeleting(ad._id); await removeMutation({ id: ad._id as Id<'advertisements'> }); setDeleting(null); }}
                        disabled={deleting === ad._id}
                        className="w-8 h-8 rounded-lg bg-error-600/20 hover:bg-error-600/40 flex items-center justify-center text-error-400 transition-all">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit / Create Modal */}
      {editingAd !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={closeModal} />
          <div className="relative bg-surface-800 rounded-2xl border border-surface-600 w-full max-w-lg shadow-2xl max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-surface-600 flex-shrink-0">
              <h2 className="text-white font-bold">{isNew ? 'Create Advertisement' : 'Edit Advertisement'}</h2>
              <button onClick={closeModal} className="w-8 h-8 rounded-lg bg-surface-700 hover:bg-surface-600 flex items-center justify-center text-neutral-400 hover:text-white transition-all">
                <X size={16} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
              <Field label="Title *" value={form.title} onChange={(v) => setField('title', v)} placeholder="Ad title" />

              <div>
                <label className="block text-xs font-medium text-neutral-400 mb-1">Type</label>
                <div className="flex gap-2">
                  {(['banner', 'preroll', 'midroll'] as AdType[]).map((t) => (
                    <button key={t} type="button" onClick={() => setField('type', t)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all capitalize ${form.type === t ? 'bg-brand-500 text-white' : 'bg-surface-700 text-neutral-400 hover:text-white'}`}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <MediaInput
                label="Image / Banner"
                value={form.image_url}
                onChange={(v) => setField('image_url', v)}
                accept="image"
                placeholder="https://..."
                preview
              />

              {(form.type === 'preroll' || form.type === 'midroll') && (
                <MediaInput
                  label="Video File (mp4)"
                  value={form.media_url}
                  onChange={(v) => setField('media_url', v)}
                  accept="video"
                  placeholder="https://.../video.mp4"
                />
              )}

              <Field label="Click URL (landing page)" value={form.click_url} onChange={(v) => setField('click_url', v)} placeholder="https://..." />
              <Field label="Position (e.g. top, pre-video)" value={form.position} onChange={(v) => setField('position', v)} placeholder="top" />

              <div className="grid grid-cols-2 gap-3">
                <Field label="Duration (seconds)" value={form.duration_seconds} onChange={(v) => setField('duration_seconds', v)} type="number" placeholder="15" />
                {(form.type === 'preroll' || form.type === 'midroll') && (
                  <Field label="Skip after (seconds)" value={form.skip_after_seconds} onChange={(v) => setField('skip_after_seconds', v)} type="number" placeholder="5" />
                )}
              </div>

              <Toggle label="Active" value={form.is_active} onChange={(v) => setField('is_active', v)} />
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-surface-600 flex-shrink-0">
              <button onClick={closeModal} className="px-4 py-2 bg-surface-700 hover:bg-surface-600 border border-surface-500 text-neutral-300 text-sm rounded-lg transition-all">Cancel</button>
              <button onClick={handleSave} disabled={saving || !form.title.trim()}
                className="flex items-center gap-2 px-5 py-2 bg-brand-500 hover:bg-brand-400 disabled:bg-brand-700 text-white text-sm font-semibold rounded-lg transition-all shadow-glow">
                <Save size={14} />{saving ? 'Saving...' : isNew ? 'Create Ad' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
