import { Megaphone, Trash2, Eye, EyeOff, ExternalLink } from 'lucide-react';
import { useQuery, useMutation } from 'convex/react';
import { api } from '@convex/_generated/api';
import type { Id } from '@convex/_generated/dataModel';
import { useState } from 'react';
import type { Advertisement } from '../../types';

export function ManageAds() {
  const [deleting, setDeleting] = useState<string | null>(null);

  const adsRaw = useQuery(api.advertisements.adminList);
  const toggleActiveMutation = useMutation(api.advertisements.toggleActive);
  const removeMutation = useMutation(api.advertisements.remove);

  const ads = (adsRaw ?? []) as (Advertisement & { _id: string })[];
  const loading = adsRaw === undefined;

  const toggleActive = async (ad: Advertisement & { _id: string }) => {
    await toggleActiveMutation({ id: ad._id as Id<'advertisements'>, is_active: !ad.is_active });
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this advertisement?')) return;
    setDeleting(id);
    await removeMutation({ id: id as Id<'advertisements'> });
    setDeleting(null);
  };

  return (
    <div className="p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Manage Advertisements</h1>
      </div>

      <div className="bg-surface-800 rounded-xl border border-surface-600 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-surface-600 bg-surface-700">
                {['Title', 'Type', 'Position', 'Status', 'Clicks', 'Actions'].map((h, i) => (
                  <th key={h} className={`py-3 px-4 text-neutral-400 font-medium ${i === 5 ? 'text-right' : 'text-left'}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-600">
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i}>{Array.from({ length: 6 }).map((_, j) => <td key={j} className="px-4 py-4"><div className="h-4 rounded skeleton" /></td>)}</tr>
                ))
              ) : ads.length === 0 ? (
                <tr><td colSpan={6} className="text-center text-neutral-500 py-10">No advertisements found.</td></tr>
              ) : ads.map((ad) => (
                <tr key={ad._id} className="hover:bg-surface-700 transition-colors">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      {ad.image_url ? (
                        <img src={ad.image_url} alt={ad.title} className="w-12 h-8 rounded object-cover flex-shrink-0" />
                      ) : (
                        <div className="w-12 h-8 rounded bg-surface-600 flex items-center justify-center flex-shrink-0">
                          <Megaphone size={12} className="text-neutral-500" />
                        </div>
                      )}
                      <p className="text-white font-medium">{ad.title}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${ad.type === 'preroll' ? 'bg-purple-500/20 text-purple-400' : ad.type === 'banner' ? 'bg-blue-500/20 text-blue-400' : 'bg-green-500/20 text-green-400'}`}>
                      {ad.type}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-neutral-400 text-xs">{ad.position ?? '—'}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${ad.is_active ? 'bg-success-500/20 text-success-400' : 'bg-neutral-700 text-neutral-400'}`}>
                      {ad.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-neutral-400">{(ad.clicks_count ?? 0).toLocaleString()}</td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-2">
                      {ad.click_url && (
                        <a href={ad.click_url} target="_blank" rel="noopener noreferrer"
                          className="w-8 h-8 rounded-lg bg-surface-600 hover:bg-surface-500 flex items-center justify-center text-neutral-400 hover:text-white transition-all">
                          <ExternalLink size={14} />
                        </a>
                      )}
                      <button onClick={() => toggleActive(ad)}
                        className="w-8 h-8 rounded-lg bg-surface-600 hover:bg-surface-500 flex items-center justify-center text-neutral-400 hover:text-white transition-all">
                        {ad.is_active ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                      <button onClick={() => handleDelete(ad._id)} disabled={deleting === ad._id}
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
      </div>
    </div>
  );
}
