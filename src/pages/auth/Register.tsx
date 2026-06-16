import { useState, FormEvent, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, User, Film } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useTranslation } from '../../hooks/useTranslation';

export function Register() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register, isAuthenticated } = useAuth();
  const t = useTranslation();
  const navigate = useNavigate();

  // Navigate once Convex confirms authentication
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (password !== confirmPassword) { setError(t.auth.errors.passwordMismatch); return; }
    if (password.length < 8) { setError(t.auth.errors.passwordTooShort); return; }
    setLoading(true);
    try {
      await register(email, password, fullName);
      // navigation handled by useEffect above
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message.toLowerCase() : '';
      if (msg.includes('exists') || msg.includes('already')) {
        setError('An account with this email already exists. Please login instead.');
      } else {
        setError('Registration failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-900 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md animate-slide-up">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-brand-500 flex items-center justify-center shadow-glow">
              <Film size={20} className="text-white" />
            </div>
            <span className="text-2xl font-bold text-white">StreamVault</span>
          </div>
          <p className="text-neutral-500 text-sm mt-1">{t.auth.registerSubtitle}</p>
        </div>

        <div className="bg-surface-800 rounded-2xl p-8 border border-surface-600">
          <h1 className="text-xl font-bold text-white mb-6">{t.auth.register}</h1>
          {error && (
            <div className="mb-4 p-3 bg-error-500/10 border border-error-500/30 rounded-xl text-error-400 text-sm">{error}</div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-1.5">{t.auth.fullName}</label>
              <div className="relative">
                <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500" />
                <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-surface-700 border border-surface-500 rounded-lg pl-10 pr-4 py-3 text-white placeholder-neutral-500 focus:outline-none focus:border-brand-500 transition-colors text-sm"
                  placeholder="Your full name" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-1.5">{t.auth.email}</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500" />
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
                  className="w-full bg-surface-700 border border-surface-500 rounded-lg pl-10 pr-4 py-3 text-white placeholder-neutral-500 focus:outline-none focus:border-brand-500 transition-colors text-sm"
                  placeholder="you@example.com" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-1.5">{t.auth.password}</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500" />
                <input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} required
                  className="w-full bg-surface-700 border border-surface-500 rounded-lg pl-10 pr-11 py-3 text-white placeholder-neutral-500 focus:outline-none focus:border-brand-500 transition-colors text-sm"
                  placeholder="Min 8 characters" />
                <button type="button" onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white transition-colors">
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-1.5">{t.auth.confirmPassword}</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500" />
                <input type={showPassword ? 'text' : 'password'} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required
                  className="w-full bg-surface-700 border border-surface-500 rounded-lg pl-10 pr-4 py-3 text-white placeholder-neutral-500 focus:outline-none focus:border-brand-500 transition-colors text-sm"
                  placeholder="Confirm password" />
              </div>
            </div>
            <button type="submit" disabled={loading}
              className="w-full py-3 bg-brand-500 hover:bg-brand-400 disabled:bg-brand-700 text-white font-semibold rounded-lg transition-all shadow-glow mt-2">
              {loading ? 'Creating account...' : t.auth.register}
            </button>
          </form>
          <p className="text-center text-neutral-500 text-sm mt-5">
            {t.auth.hasAccount}{' '}
            <Link to="/auth/login" className="text-brand-400 hover:text-brand-300 font-medium">{t.auth.login}</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
