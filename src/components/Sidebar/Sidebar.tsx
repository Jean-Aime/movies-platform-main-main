import { NavLink, Link, useNavigate } from 'react-router-dom';
import { Home, Film, Tv, Bookmark, User, LayoutDashboard, LogOut, LogIn, Globe, X } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useAppStore } from '../../store/appStore';
import { useTranslation } from '../../hooks/useTranslation';
import { useAuth } from '../../hooks/useAuth';
import type { Language } from '../../types';

const LANGS: { code: Language; label: string }[] = [
  { code: 'en', label: 'EN' }, { code: 'fr', label: 'FR' },
  { code: 'rw', label: 'RW' }, { code: 'sw', label: 'SW' },
];

export function Sidebar({ mobile = false, onClose }: { mobile?: boolean; onClose?: () => void }) {
  const { profile } = useAuthStore();
  const { language, setLanguage } = useAppStore();
  const t = useTranslation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const navItems = [
    { to: '/', icon: Home, label: t.nav.home, end: true },
    { to: '/movies', icon: Film, label: t.nav.movies },
    { to: '/series', icon: Tv, label: t.nav.series },
    { to: '/my-list', icon: Bookmark, label: t.nav.myList },
    { to: '/profile', icon: User, label: t.nav.profile },
  ];

  const handleLogout = async () => { await logout(); navigate('/'); onClose?.(); };

  return (
    <aside className={`flex flex-col h-full bg-surface-800 border-r border-surface-600 ${mobile ? 'w-64 p-4' : 'w-16 hover:w-56 transition-all duration-300 overflow-hidden group'}`}>
      <Link to="/" className={`flex items-center gap-3 mb-8 hover:opacity-80 transition-opacity ${mobile ? '' : 'px-3 py-4'}`} onClick={onClose}>
        <div className="w-9 h-9 rounded-lg bg-brand-500 flex items-center justify-center flex-shrink-0 shadow-glow">
          <span className="text-white font-bold text-sm">S</span>
        </div>
        <span className={`font-bold text-white text-sm tracking-wide whitespace-nowrap ${mobile ? '' : 'opacity-0 group-hover:opacity-100 transition-opacity duration-200'}`}>
          StreamVault
        </span>
        {mobile && onClose && (
          <button onClick={(e) => { e.preventDefault(); onClose(); }} className="ml-auto text-neutral-400 hover:text-white"><X size={20} /></button>
        )}
      </Link>

      <nav className="flex-1 flex flex-col gap-1">
        {navItems.map(({ to, icon: Icon, label, end }) => (
          <NavLink key={to} to={to} end={end} onClick={onClose}
            className={({ isActive }) => `flex items-center gap-3 rounded-lg transition-all duration-150 ${mobile ? 'px-3 py-2.5' : 'px-3 py-3'} ${isActive ? 'bg-brand-500 text-white shadow-glow' : 'text-neutral-400 hover:text-white hover:bg-surface-600'}`}>
            <Icon size={20} className="flex-shrink-0" />
            <span className={`text-sm font-medium whitespace-nowrap ${mobile ? '' : 'opacity-0 group-hover:opacity-100 transition-opacity duration-200'}`}>{label}</span>
          </NavLink>
        ))}
        {profile?.role === 'admin' && (
          <NavLink to="/admin" onClick={onClose}
            className={({ isActive }) => `flex items-center gap-3 rounded-lg transition-all duration-150 ${mobile ? 'px-3 py-2.5' : 'px-3 py-3'} ${isActive ? 'bg-brand-500 text-white shadow-glow' : 'text-neutral-400 hover:text-white hover:bg-surface-600'}`}>
            <LayoutDashboard size={20} className="flex-shrink-0" />
            <span className={`text-sm font-medium whitespace-nowrap ${mobile ? '' : 'opacity-0 group-hover:opacity-100 transition-opacity duration-200'}`}>{t.nav.admin}</span>
          </NavLink>
        )}
      </nav>

      <div className="mt-auto flex flex-col gap-2 pt-4 border-t border-surface-600">
        <div className={`flex items-center gap-2 ${mobile ? 'flex-wrap' : 'px-2 overflow-hidden'}`}>
          <Globe size={16} className="text-neutral-500 flex-shrink-0" />
          <div className={`flex gap-1 ${mobile ? '' : 'opacity-0 group-hover:opacity-100 transition-opacity duration-200'}`}>
            {LANGS.map((lang) => (
              <button key={lang.code} onClick={() => setLanguage(lang.code)}
                className={`px-1.5 py-0.5 rounded text-xs font-medium transition-colors ${language === lang.code ? 'bg-brand-500 text-white' : 'text-neutral-400 hover:text-white'}`}>
                {lang.label}
              </button>
            ))}
          </div>
        </div>
        {profile ? (
          <button onClick={handleLogout} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-neutral-400 hover:text-white hover:bg-surface-600 transition-all">
            <LogOut size={20} className="flex-shrink-0" />
            <span className={`text-sm font-medium whitespace-nowrap ${mobile ? '' : 'opacity-0 group-hover:opacity-100 transition-opacity duration-200'}`}>{t.nav.logout}</span>
          </button>
        ) : (
          <NavLink to="/auth/login" onClick={onClose} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-neutral-400 hover:text-white hover:bg-surface-600 transition-all">
            <LogIn size={20} className="flex-shrink-0" />
            <span className={`text-sm font-medium whitespace-nowrap ${mobile ? '' : 'opacity-0 group-hover:opacity-100 transition-opacity duration-200'}`}>{t.nav.login}</span>
          </NavLink>
        )}
      </div>
    </aside>
  );
}
