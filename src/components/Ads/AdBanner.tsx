import { useState } from 'react';
import { X, ExternalLink } from 'lucide-react';
import type { Advertisement } from '../../types';

export function AdBanner({ ad }: { ad: Advertisement }) {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  return (
    <div className="relative rounded-xl overflow-hidden border border-surface-500 bg-surface-700">
      {ad.image_url ? (
        <a href={ad.click_url ?? '#'} target="_blank" rel="noopener noreferrer" className="block">
          <img src={ad.image_url} alt={ad.title} className="w-full h-24 md:h-32 object-cover" />
          <div className="absolute inset-0 flex items-center justify-between px-4 bg-gradient-to-r from-black/40 to-transparent">
            <div>
              <span className="text-xs bg-brand-500 text-white px-2 py-0.5 rounded font-medium">AD</span>
              <p className="text-white font-medium mt-1 text-sm">{ad.title}</p>
            </div>
            <ExternalLink size={14} className="text-white/70" />
          </div>
        </a>
      ) : (
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <span className="text-xs bg-brand-500 text-white px-2 py-0.5 rounded font-medium">AD</span>
            <p className="text-neutral-300 text-sm">{ad.title}</p>
          </div>
          {ad.click_url && (
            <a href={ad.click_url} target="_blank" rel="noopener noreferrer" className="text-brand-400 text-xs hover:text-brand-300">
              Learn more →
            </a>
          )}
        </div>
      )}
      <button onClick={() => setDismissed(true)} className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/60 flex items-center justify-center text-white hover:bg-black/80 transition-colors">
        <X size={12} />
      </button>
    </div>
  );
}
