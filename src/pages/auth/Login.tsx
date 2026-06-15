import { useState, FormEvent } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, Film } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useTranslation } from '../../hooks/useTranslation';

export function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const t = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname ?? '/';
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.toLowerCase().includes('invalid') || msg.toLowerCase().includes('password') || msg.toLowerCase().includes('not found')) {
        setError('No account found with those credentials. Please register first or check your details.');
      } else {
        setError(t.auth.errors.loginFailed);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-900 flex items-center justify-center px-4">
      <div className="w-full max-w-md animate-slide-up">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-brand-500 flex items-center justify-center shadow-glow">
              <Film size={20} className="text-white" />
            </div>
            <span className="text-2xl font-bold text-white">StreamVault</span>
          </div>
          <p className="text-neutral-500 text-sm mt-1">{t.auth.loginSubtitle}</p>
        </div>

        <div className="bg-surface-800 rounded-2xl p-8 border border-surface-600">
          <h1 className="text-xl font-bold text-white mb-6">{t.auth.login}</h1>
          {error && (
            <div className="mb-4 p-3 bg-error-500/10 border border-error-500/30 rounded-xl text-error-400 text-sm">{error}</div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-1.5">{t.auth.email}</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500" />
                <input
                  type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
                  className="w-full bg-surface-700 border border-surface-500 rounded-lg pl-10 pr-4 py-3 text-white placeholder-neutral-500 focus:outline-none focus:border-brand-500 transition-colors text-sm"
                  placeholder="you@example.com"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-1.5">{t.auth.password}</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500" />
                <input
                  type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} required
                  className="w-full bg-surface-700 border border-surface-500 rounded-lg pl-10 pr-11 py-3 text-white placeholder-neutral-500 focus:outline-none focus:border-brand-500 transition-colors text-sm"
                  placeholder="••••••••"
                />
                <button type="button" onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white transition-colors">
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading}
              className="w-full py-3 bg-brand-500 hover:bg-brand-400 disabled:bg-brand-700 text-white font-semibold rounded-lg transition-all shadow-glow mt-2">
              {loading ? t.common.loading : t.auth.login}
            </button>
          </form>
          <p className="text-center text-neutral-500 text-sm mt-5">
            {t.auth.noAccount}{' '}
            <Link to="/auth/register" className="text-brand-400 hover:text-brand-300 font-medium">{t.auth.register}</Link>
          </p>

          {/* Admin quick-fill hint */}
          <div className="mt-4 p-3 bg-surface-700 border border-surface-500 rounded-xl">
            <p className="text-neutral-400 text-xs font-medium mb-2">🔑 Admin credentials (register first if not done)</p>
            <button
              type="button"
              onClick={() => { setEmail('admin@streamvault.com'); setPassword('Admin@1234'); }}
              className="text-brand-400 hover:text-brand-300 text-xs underline"
            >
              Fill admin@streamvault.com / Admin@1234
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
