import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Film, Tv, Megaphone, Settings, ArrowLeft, Upload, PlusCircle } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useTranslation } from '../hooks/useTranslation';

export function AdminLayout() {
  const { profile } = useAuthStore();
  const t = useTranslation();
  const navigate = useNavigate();

  const navItems = [
    { to: '/admin', icon: LayoutDashboard, label: t.admin.dashboard, end: true },
    { to: '/admin/upload', icon: Upload, label: t.admin.uploadMovie },
    { to: '/admin/movies', icon: Film, label: t.admin.manageMovies },
    { to: '/admin/series', icon: Tv, label: t.admin.manageSeries, end: true },
    { to: '/admin/series/create', icon: PlusCircle, label: 'Create Series' },
    { to: '/admin/ads', icon: Megaphone, label: t.admin.manageAds },
    { to: '/admin/settings', icon: Settings, label: t.admin.settings },
  ];

  return (
    <div className="flex h-screen bg-surface-900 overflow-hidden">
      <aside className="w-56 flex-shrink-0 bg-surface-800 border-r border-surface-600 flex flex-col">
        <div className="p-4 border-b border-surface-600">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center shadow-glow">
              <span className="text-white font-bold text-xs">S</span>
            </div>
            <span className="text-white font-bold text-sm">StreamVault</span>
          </div>
          <p className="text-neutral-500 text-xs">Admin Panel</p>
        </div>
        <nav className="flex-1 p-3 flex flex-col gap-1">
          {navItems.map(({ to, icon: Icon, label, end }) => (
            <NavLink key={to} to={to} end={end}
              className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${isActive ? 'bg-brand-500 text-white shadow-glow' : 'text-neutral-400 hover:text-white hover:bg-surface-600'}`}>
              <Icon size={18} />{label}
            </NavLink>
          ))}
        </nav>
        <div className="p-3 border-t border-surface-600 space-y-1">
          <div className="px-3 py-2">
            <p className="text-xs text-neutral-500 truncate">{profile?.email}</p>
            <p className="text-xs font-medium text-brand-400 capitalize">{profile?.role}</p>
          </div>
          <button onClick={() => navigate('/')} className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm text-neutral-400 hover:text-white hover:bg-surface-600 transition-all">
            <ArrowLeft size={18} />Back to Site
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-y-auto overflow-x-hidden bg-surface-900"><Outlet /></main>
    </div>
  );
}
