import { useState } from 'react';
import { Outlet, Link } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { Sidebar } from '../components/Sidebar/Sidebar';
import { GlobalSearch } from '../components/GlobalSearch/GlobalSearch';
import { Footer } from '../components/Footer/Footer';
import { ScrollToTop } from '../components/ScrollToTop';

export function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  return (
    <div className="flex h-screen bg-surface-900 overflow-hidden">
      <ScrollToTop />
      <div className="hidden md:flex flex-shrink-0"><Sidebar /></div>
      {mobileOpen && <div className="fixed inset-0 z-40 bg-black/70 md:hidden" onClick={() => setMobileOpen(false)} />}
      <div className={`fixed inset-y-0 left-0 z-50 md:hidden transform transition-transform duration-300 ease-in-out ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <Sidebar mobile onClose={() => setMobileOpen(false)} />
      </div>
      <main className="flex-1 overflow-y-auto overflow-x-hidden flex flex-col">
        <div className="md:hidden flex items-center gap-3 px-3 py-2.5 bg-surface-800 border-b border-surface-600 sticky top-0 z-[60]">
          <button onClick={() => setMobileOpen(true)} className="text-neutral-400 hover:text-white transition-colors flex-shrink-0">
            <Menu size={22} />
          </button>
          <Link to="/" className="flex items-center gap-2 flex-shrink-0 hover:opacity-80 transition-opacity">
            <div className="w-7 h-7 rounded-md bg-brand-500 flex items-center justify-center shadow-glow">
              <span className="text-white font-bold text-xs">S</span>
            </div>
          </Link>
          <div className="flex-1 min-w-0">
            <GlobalSearch />
          </div>
        </div>
        <div className="hidden md:flex items-center justify-center px-6 py-3 bg-surface-800/95 backdrop-blur-sm border-b border-surface-600 sticky top-0 z-[60]">
          <GlobalSearch />
        </div>
        <div className="flex-1">
          <Outlet />
        </div>
        <Footer />
      </main>
    </div>
  );
}
