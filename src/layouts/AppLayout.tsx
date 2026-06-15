import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { Sidebar } from '../components/Sidebar/Sidebar';

export function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  return (
    <div className="flex h-screen bg-surface-900 overflow-hidden">
      <div className="hidden md:flex flex-shrink-0"><Sidebar /></div>
      {mobileOpen && <div className="fixed inset-0 z-40 bg-black/70 md:hidden" onClick={() => setMobileOpen(false)} />}
      <div className={`fixed inset-y-0 left-0 z-50 md:hidden transform transition-transform duration-300 ease-in-out ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <Sidebar mobile onClose={() => setMobileOpen(false)} />
      </div>
      <main className="flex-1 overflow-y-auto overflow-x-hidden">
        <div className="md:hidden flex items-center gap-4 px-4 py-3 bg-surface-800 border-b border-surface-600 sticky top-0 z-30">
          <button onClick={() => setMobileOpen(true)} className="text-neutral-400 hover:text-white transition-colors">
            <Menu size={22} />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-md bg-brand-500 flex items-center justify-center shadow-glow">
              <span className="text-white font-bold text-xs">S</span>
            </div>
            <span className="text-white font-bold text-sm">StreamVault</span>
          </div>
        </div>
        <Outlet />
      </main>
    </div>
  );
}
