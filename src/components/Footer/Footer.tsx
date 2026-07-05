import { Link } from 'react-router-dom';
import { Facebook, Instagram, Twitter, Youtube, Music2, Mail, Phone } from 'lucide-react';

export function Footer() {
  const currentYear = new Date().getFullYear();

  const socialLinks = [
    { icon: Facebook, href: 'https://facebook.com', label: 'Facebook' },
    { icon: Instagram, href: 'https://instagram.com', label: 'Instagram' },
    { icon: Twitter, href: 'https://twitter.com', label: 'X (Twitter)' },
    { icon: Youtube, href: 'https://youtube.com', label: 'YouTube' },
    { icon: Music2, href: 'https://tiktok.com', label: 'TikTok' },
  ];

  return (
    <footer className="bg-surface-900 border-t border-surface-600 mt-auto">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-10">
        <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-8 mb-8">

          {/* Brand */}
          <div className="flex flex-col items-center md:items-start gap-3">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-lg bg-brand-500 flex items-center justify-center shadow-glow">
                <span className="text-white font-bold text-sm">S</span>
              </div>
              <span className="text-white font-bold text-xl">Streamoova</span>
            </Link>
            <p className="text-neutral-400 text-sm leading-relaxed max-w-xs text-center md:text-left">
              Your premier destination for movies and series — anytime, anywhere.
            </p>
          </div>

          {/* Contact */}
          <div className="flex flex-col items-center md:items-start gap-2">
            <h3 className="text-white font-semibold text-sm mb-1">Get in Touch</h3>
            <a href="mailto:info@streamoova.com" className="flex items-center gap-2 text-neutral-400 hover:text-white text-sm transition-colors">
              <Mail size={14} className="text-brand-400" />
              info@streamoova.com
            </a>
            <a href="tel:+250785487259" className="flex items-center gap-2 text-neutral-400 hover:text-white text-sm transition-colors">
              <Phone size={14} className="text-brand-400" />
              +250 785 487 259
            </a>
          </div>

          {/* Socials */}
          <div className="flex flex-col items-center md:items-start gap-3">
            <h3 className="text-white font-semibold text-sm">Follow Us</h3>
            <div className="flex items-center gap-2">
              {socialLinks.map(({ icon: Icon, href, label }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}
                  className="w-9 h-9 rounded-lg bg-surface-800 hover:bg-brand-500 border border-surface-600 hover:border-brand-500 flex items-center justify-center text-neutral-400 hover:text-white transition-all">
                  <Icon size={15} />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-6 border-t border-surface-700 flex flex-col md:flex-row items-center justify-between gap-3">
          <p className="text-neutral-500 text-xs text-center md:text-left">
            © {currentYear} Streamoova. All Rights Reserved.
          </p>
          <div className="flex items-center gap-5 text-neutral-500 text-xs">
            <Link to="/privacy" className="hover:text-white transition-colors">Privacy</Link>
            <Link to="/terms" className="hover:text-white transition-colors">Terms</Link>
            <Link to="/cookies" className="hover:text-white transition-colors">Cookies</Link>
            <Link to="/contact" className="hover:text-white transition-colors">Contact</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
