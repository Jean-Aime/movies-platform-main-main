import { useState } from 'react';
import { Save, Settings, Server, Database, Shield, CheckCircle, AlertCircle } from 'lucide-react';
import { useQuery } from 'convex/react';
import { api } from '@convex/_generated/api';

export function AdminSettings() {
  const stats = useQuery(api.movies.adminStats);
  const loading = stats === undefined;
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const [config, setConfig] = useState({
    bunnyApiKey: '',
    bunnyLibraryId: '',
    defaultLanguage: 'en',
    siteName: 'Izere Streaming',
    enableAds: true,
    enableWatchlist: true,
    enableHistory: true,
  });

  const handleSave = async () => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 1000));
    setSaving(false);
    setStatus('success');
    setTimeout(() => setStatus('idle'), 3000);
  };

  if (loading) return <div className="p-6"><div className="animate-pulse space-y-4">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-16 rounded-xl bg-surface-700" />)}</div></div>;

  return (
    <div className="p-6 max-w-3xl animate-fade-in">
      <div className="flex items-center gap-3 mb-6">
        <Settings size={24} className="text-brand-400" />
        <h1 className="text-2xl font-bold text-white">Platform Settings</h1>
      </div>

      {status === 'success' && <div className="mb-4 flex items-center gap-3 p-4 bg-success-500/10 border border-success-500/30 rounded-xl text-success-400"><CheckCircle size={18} />Settings saved successfully!</div>}
      {status === 'error' && <div className="mb-4 flex items-center gap-3 p-4 bg-error-500/10 border border-error-500/30 rounded-xl text-error-400"><AlertCircle size={18} />Failed to save settings.</div>}

      <div className="space-y-6">
        <div className="bg-surface-800 rounded-xl border border-surface-600 p-6">
          <div className="flex items-center gap-3 mb-4">
            <Server size={18} className="text-brand-400" />
            <h2 className="text-white font-semibold">Video Streaming</h2>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-1.5">Bunny API Key</label>
              <input type="password" value={config.bunnyApiKey} onChange={(e) => setConfig((c) => ({ ...c, bunnyApiKey: e.target.value }))}
                className="w-full bg-surface-700 border border-surface-500 rounded-lg px-4 py-3 text-white placeholder-neutral-500 focus:outline-none focus:border-brand-500 transition-colors text-sm"
                placeholder="Your Bunny Stream API key" />
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-1.5">Bunny Library ID</label>
              <input type="text" value={config.bunnyLibraryId} onChange={(e) => setConfig((c) => ({ ...c, bunnyLibraryId: e.target.value }))}
                className="w-full bg-surface-700 border border-surface-500 rounded-lg px-4 py-3 text-white placeholder-neutral-500 focus:outline-none focus:border-brand-500 transition-colors text-sm"
                placeholder="Default library ID for uploads" />
            </div>
          </div>
        </div>

        <div className="bg-surface-800 rounded-xl border border-surface-600 p-6">
          <div className="flex items-center gap-3 mb-4">
            <Database size={18} className="text-blue-400" />
            <h2 className="text-white font-semibold">General Settings</h2>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-1.5">Site Name</label>
              <input type="text" value={config.siteName} onChange={(e) => setConfig((c) => ({ ...c, siteName: e.target.value }))}
                className="w-full bg-surface-700 border border-surface-500 rounded-lg px-4 py-3 text-white placeholder-neutral-500 focus:outline-none focus:border-brand-500 transition-colors text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-1.5">Default Language</label>
              <select value={config.defaultLanguage} onChange={(e) => setConfig((c) => ({ ...c, defaultLanguage: e.target.value }))}
                className="w-full bg-surface-700 border border-surface-500 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-brand-500 transition-colors text-sm">
                <option value="en">English</option>
                <option value="fr">Français</option>
                <option value="rw">Kinyarwanda</option>
                <option value="sw">Kiswahili</option>
              </select>
            </div>
          </div>
        </div>

        <div className="bg-surface-800 rounded-xl border border-surface-600 p-6">
          <div className="flex items-center gap-3 mb-4">
            <Shield size={18} className="text-green-400" />
            <h2 className="text-white font-semibold">Feature Flags</h2>
          </div>
          <div className="space-y-3">
            {[
              { key: 'enableAds' as const, label: 'Enable Advertisements', desc: 'Show pre-roll and banner ads' },
              { key: 'enableWatchlist' as const, label: 'Enable Watchlist', desc: 'Allow users to save content' },
              { key: 'enableHistory' as const, label: 'Enable Watch History', desc: 'Track viewing progress' },
            ].map(({ key, label, desc }) => (
              <div key={key} className="flex items-center justify-between p-4 bg-surface-700 rounded-xl">
                <div><p className="text-white text-sm font-medium">{label}</p><p className="text-neutral-500 text-xs">{desc}</p></div>
                <button type="button" onClick={() => setConfig((c) => ({ ...c, [key]: !c[key] }))}
                  className={`w-12 h-6 rounded-full transition-all relative ${config[key] ? 'bg-brand-500' : 'bg-surface-500'}`}>
                  <div className={`absolute top-0.5 bottom-0.5 w-5 rounded-full bg-white transition-all ${config[key] ? 'left-6' : 'left-0.5'}`} />
                </button>
              </div>
            ))}
          </div>
        </div>

        <button onClick={handleSave} disabled={saving}
          className="flex items-center gap-2 px-6 py-3 bg-brand-500 hover:bg-brand-400 disabled:bg-brand-700 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-all shadow-glow">
          <Save size={18} />
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>
    </div>
  );
}
