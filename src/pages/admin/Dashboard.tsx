import { Film, Tv, Users, Eye, TrendingUp, Upload, Plus, BarChart2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useQuery } from 'convex/react';
import { api } from '@convex/_generated/api';

export function AdminDashboard() {
  const statsRaw = useQuery(api.movies.adminStats);
  const loading = statsRaw === undefined;
  const stats = statsRaw ?? { movies: 0, series: 0, users: 0, views: 0, genreViews: [], recent: [] };

  const statCards = [
    { label: 'Total Movies', value: stats.movies, icon: Film, color: 'text-brand-400', bg: 'bg-brand-500/10' },
    { label: 'Total Series', value: stats.series, icon: Tv, color: 'text-blue-400', bg: 'bg-blue-500/10' },
    { label: 'Total Users', value: stats.users, icon: Users, color: 'text-green-400', bg: 'bg-green-500/10' },
    { label: 'Total Views', value: stats.views.toLocaleString(), icon: Eye, color: 'text-purple-400', bg: 'bg-purple-500/10' },
  ];

  return (
    <div className="p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-neutral-500 text-sm mt-1">Manage your streaming platform</p>
        </div>
        <Link to="/admin/upload"
          className="flex items-center gap-2 px-4 py-2.5 bg-brand-500 hover:bg-brand-400 text-white font-semibold rounded-lg transition-all shadow-glow text-sm">
          <Plus size={16} />Upload Content
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="bg-surface-800 rounded-xl p-5 border border-surface-600">
            <div className={`w-10 h-10 rounded-lg ${bg} flex items-center justify-center mb-3`}><Icon size={20} className={color} /></div>
            <p className="text-2xl font-bold text-white">{loading ? '—' : value}</p>
            <p className="text-neutral-500 text-sm mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        {[
          { to: '/admin/upload', icon: Upload, color: 'text-brand-400', bg: 'bg-brand-500/10', hbg: 'group-hover:bg-brand-500/20', label: 'Upload Movie', desc: 'Add new content' },
          { to: '/admin/movies', icon: Film, color: 'text-blue-400', bg: 'bg-blue-500/10', hbg: 'group-hover:bg-blue-500/20', label: 'Manage Movies', desc: 'Edit & publish' },
        ].map(({ to, icon: Icon, color, bg, hbg, label, desc }) => (
          <Link key={to} to={to}
            className="flex items-center gap-4 p-5 bg-surface-800 hover:bg-surface-700 rounded-xl border border-surface-600 transition-all group">
            <div className={`w-12 h-12 rounded-xl ${bg} ${hbg} flex items-center justify-center transition-colors`}><Icon size={20} className={color} /></div>
            <div><p className="text-white font-semibold">{label}</p><p className="text-neutral-500 text-sm">{desc}</p></div>
          </Link>
        ))}
      </div>

      <div className="bg-surface-800 rounded-xl border border-surface-600 mb-8">
        <div className="p-5 border-b border-surface-600 flex items-center gap-2">
          <BarChart2 size={18} className="text-brand-400" />
          <h2 className="text-white font-semibold">Views by Category</h2>
        </div>
        <div className="p-5">
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="space-y-1.5">
                  <div className="h-3 rounded skeleton w-1/4" />
                  <div className="h-2.5 rounded-full skeleton" />
                </div>
              ))}
            </div>
          ) : stats.genreViews.length === 0 ? (
            <p className="text-neutral-500 text-sm text-center py-4">No views recorded yet.</p>
          ) : (
            <div className="space-y-3">
              {stats.genreViews.map(({ genre, views }) => {
                const maxViews = stats.genreViews[0]?.views || 1;
                const pct = Math.round((views / maxViews) * 100);
                return (
                  <div key={genre}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-neutral-300 text-sm font-medium">{genre}</span>
                      <span className="text-neutral-400 text-xs">{views.toLocaleString()} views</span>
                    </div>
                    <div className="h-2 bg-surface-600 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-brand-500 rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="bg-surface-800 rounded-xl border border-surface-600">
        <div className="p-5 border-b border-surface-600"><h2 className="text-white font-semibold">Recent Uploads</h2></div>
        <div className="divide-y divide-surface-600">
          {loading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="p-4 flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg skeleton" />
                <div className="flex-1 space-y-1.5"><div className="h-3 rounded skeleton w-1/2" /><div className="h-3 rounded skeleton w-1/3" /></div>
              </div>
            ))
          ) : stats.recent.length === 0 ? (
            <p className="text-neutral-500 text-sm p-6 text-center">No content uploaded yet.</p>
          ) : stats.recent.map((m) => (
            <div key={m._id} className="flex items-center gap-4 p-4 hover:bg-surface-700 transition-colors">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${m.type === 'series' ? 'bg-blue-500/20' : 'bg-brand-500/20'}`}>
                {m.type === 'series' ? <Tv size={14} className="text-blue-400" /> : <Film size={14} className="text-brand-400" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-medium truncate">{m.title}</p>
                <p className="text-neutral-500 text-xs">{new Date(m._creationTime).toLocaleDateString()}</p>
              </div>
              <span className={`px-2 py-0.5 rounded text-xs font-medium ${m.is_published ? 'bg-success-500/20 text-success-400' : 'bg-neutral-700 text-neutral-400'}`}>
                {m.is_published ? 'Published' : 'Draft'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
