import { useState, FormEvent } from 'react';
import { User, Globe, LogOut, Film, Bookmark, Clock } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQuery } from 'convex/react';
import { api } from '@convex/_generated/api';
import { useAuth } from '../hooks/useAuth';
import { useAppStore } from '../store/appStore';
import { useTranslation } from '../hooks/useTranslation';
import type { Language } from '../types';

const LANGUAGES: { code: Language; label: string }[] = [
  { code: 'en', label: 'English' }, { code: 'fr', label: 'Français' },
  { code: 'rw', label: 'Kinyarwanda' }, { code: 'sw', label: 'Kiswahili' },
];

export function Profile() {
  const { profile, logout } = useAuth();
  const { language, setLanguage } = useAppStore();
  const t = useTranslation();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState(profile?.full_name ?? '');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const updateProfile = useMutation(api.profiles.updateProfile);
  const watchCount = useQuery(api.watchHistory.getWatchCount);
  const listCount = useQuery(api.watchlist.getWatchlistCount);

  if (!profile) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-4">
        <User size={56} className="text-neutral-700 mb-4" />
        <p className="text-neutral-500 mb-6">Sign in to view your profile</p>
        <Link to="/auth/login" className="px-6 py-3 bg-brand-500 text-white font-semibold rounded-lg hover:bg-brand-400 transition-all shadow-glow">
          {t.auth.login}
        </Link>
      </div>
    );
  }

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await updateProfile({ full_name: fullName, preferred_language: language });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const initials = (profile.full_name ?? profile.email).slice(0, 2).toUpperCase();

  return (
    <div className="px-4 md:px-6 py-8 max-w-2xl mx-auto animate-fade-in">
      <h1 className="text-2xl font-bold text-white mb-8">{t.nav.profile}</h1>
      <div className="bg-surface-800 rounded-2xl p-6 border border-surface-600 mb-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-glow">
            <span className="text-white font-bold text-xl">{initials}</span>
          </div>
          <div>
            <p className="text-white font-semibold text-lg">{profile.full_name || 'Viewer'}</p>
            <p className="text-neutral-500 text-sm">{profile.email}</p>
            <span className="inline-block mt-1 px-2 py-0.5 rounded bg-brand-500/20 text-brand-400 text-xs font-medium capitalize">{profile.role}</span>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4 pt-4 border-t border-surface-600">
          {[
            { icon: Clock, val: watchCount ?? 0, label: 'Watched' },
            { icon: Bookmark, val: listCount ?? 0, label: 'In List' },
            { icon: Film, val: language.toUpperCase(), label: 'Language' },
          ].map(({ icon: Icon, val, label }) => (
            <div key={label} className="text-center">
              <div className="flex items-center justify-center mb-1"><Icon size={16} className="text-brand-400" /></div>
              <p className="text-2xl font-bold text-white">{val}</p>
              <p className="text-neutral-500 text-xs">{label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-surface-800 rounded-2xl p-6 border border-surface-600 mb-4">
        <h3 className="text-white font-semibold mb-4">Edit Profile</h3>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-neutral-300 mb-1.5">{t.auth.fullName}</label>
            <div className="relative">
              <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500" />
              <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)}
                className="w-full bg-surface-700 border border-surface-500 rounded-lg pl-10 pr-4 py-3 text-white placeholder-neutral-500 focus:outline-none focus:border-brand-500 transition-colors text-sm"
                placeholder="Your name" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-300 mb-1.5">
              <Globe size={14} className="inline mr-1.5 text-neutral-400" />Language
            </label>
            <div className="grid grid-cols-2 gap-2">
              {LANGUAGES.map((lang) => (
                <button key={lang.code} type="button" onClick={() => setLanguage(lang.code)}
                  className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${language === lang.code ? 'bg-brand-500 text-white shadow-glow' : 'bg-surface-700 text-neutral-400 hover:text-white hover:bg-surface-600'}`}>
                  {lang.label}
                </button>
              ))}
            </div>
          </div>
          <button type="submit" disabled={saving}
            className="w-full py-3 bg-brand-500 hover:bg-brand-400 disabled:bg-brand-700 text-white font-semibold rounded-lg transition-all shadow-glow">
            {saving ? t.common.loading : saved ? 'Saved!' : t.common.save}
          </button>
        </form>
      </div>

      <button onClick={async () => { await logout(); navigate('/'); }}
        className="w-full flex items-center justify-center gap-2 py-3 bg-surface-700 hover:bg-surface-600 border border-surface-500 text-neutral-400 hover:text-white font-medium rounded-xl transition-all">
        <LogOut size={18} />{t.nav.logout}
      </button>
    </div>
  );
}
