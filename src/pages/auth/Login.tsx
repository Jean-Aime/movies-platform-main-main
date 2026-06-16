import { useState, FormEvent, useEffect } from 'react';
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
  const { login, isAuthenticated } = useAuth();
  const t = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname ?? '/';

  // Navigate once Convex confirms authentication
  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, from, navigate]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      // navigation handled by useEffect above
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message.toLowerCase() : '';
      if (msg.includes('invalid') || msg.includes('credentials') || msg.includes('password') || msg.includes('accountid')) {
        setError('Invalid email or password.');
      } else {
        setError('Login failed. Please try again.');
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
              {loading ? 'Signing in...' : t.auth.login}
            </button>
          </form>
          <p className="text-center text-neutral-500 text-sm mt-5">
            {t.auth.noAccount}{' '}
            <Link to="/auth/register" className="text-brand-400 hover:text-brand-300 font-medium">{t.auth.register}</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
