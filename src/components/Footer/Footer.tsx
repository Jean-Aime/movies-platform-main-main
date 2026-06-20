import { Link } from 'react-router-dom';
import { Facebook, Instagram, Twitter, Youtube, Music2, Mail, Phone, MapPin } from 'lucide-react';

export function Footer() {
  const currentYear = new Date().getFullYear();

  const companyLinks = [
    { label: 'About Us', href: '/about' },
    { label: 'Contact Us', href: '/contact' },
    { label: 'Privacy Policy', href: '/privacy' },
    { label: 'Terms of Service', href: '/terms' },
  ];

  const supportLinks = [
    { label: 'Help Center', href: '/help' },
    { label: 'Report Issue', href: '/report' },
    { label: 'FAQ', href: '/faq' },
  ];

  const socialLinks = [
    { icon: Facebook, href: 'https://facebook.com', label: 'Facebook' },
    { icon: Instagram, href: 'https://instagram.com', label: 'Instagram' },
    { icon: Twitter, href: 'https://twitter.com', label: 'X (Twitter)' },
    { icon: Youtube, href: 'https://youtube.com', label: 'YouTube' },
    { icon: Music2, href: 'https://tiktok.com', label: 'TikTok' },
  ];

  return (
    <footer className="bg-surface-900 border-t border-surface-600 mt-auto">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          <div>
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-lg bg-brand-500 flex items-center justify-center shadow-glow">
                <span className="text-white font-bold text-sm">S</span>
              </div>
              <span className="text-white font-bold text-lg">StreamVault</span>
            </Link>
            <p className="text-neutral-400 text-sm leading-relaxed mb-4">
              Your premier destination for streaming entertainment. Watch unlimited movies and series anytime, anywhere.
            </p>
            <div className="flex items-center gap-3">
              {socialLinks.map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-9 h-9 rounded-lg bg-surface-800 hover:bg-brand-500 border border-surface-600 hover:border-brand-500 flex items-center justify-center text-neutral-400 hover:text-white transition-all"
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-white font-semibold text-sm mb-4">Company</h3>
            <ul className="space-y-2.5">
              {companyLinks.map(({ label, href }) => (
                <li key={label}>
                  <Link to={href} className="text-neutral-400 hover:text-white text-sm transition-colors inline-block">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold text-sm mb-4">Support</h3>
            <ul className="space-y-2.5">
              {supportLinks.map(({ label, href }) => (
                <li key={label}>
                  <Link to={href} className="text-neutral-400 hover:text-white text-sm transition-colors inline-block">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold text-sm mb-4">Contact</h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-2.5">
                <Mail size={16} className="text-brand-400 mt-0.5 flex-shrink-0" />
                <a href="mailto:support@streamvault.com" className="text-neutral-400 hover:text-white text-sm transition-colors">
                  support@streamvault.com
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone size={16} className="text-brand-400 mt-0.5 flex-shrink-0" />
                <a href="tel:+1234567890" className="text-neutral-400 hover:text-white text-sm transition-colors">
                  +1 (234) 567-890
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin size={16} className="text-brand-400 mt-0.5 flex-shrink-0" />
                <span className="text-neutral-400 text-sm leading-relaxed">
                  123 Streaming Ave<br />
                  Los Angeles, CA 90001
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-surface-700">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-neutral-500 text-sm text-center md:text-left">
              © {currentYear} StreamVault. All Rights Reserved.
            </p>
            <div className="flex items-center gap-6 text-neutral-500 text-xs">
              <Link to="/privacy" className="hover:text-white transition-colors">Privacy</Link>
              <Link to="/terms" className="hover:text-white transition-colors">Terms</Link>
              <Link to="/cookies" className="hover:text-white transition-colors">Cookies</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
