import { Eye, EyeOff, Globe, History, Layers, Sparkles, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { apiRequest, setStoredToken } from '../lib/api.ts';
import { WORK_AREAS, type UserProfile } from '../shared/types.ts';

interface AuthModalProps {
  open: boolean;
  initialMode?: 'login' | 'register';
  defaultWorkArea?: string;
  defaultFeatures?: string[];
  onClose: () => void;
  onAuthenticated: (user: UserProfile) => void;
  onAdminAuthenticated?: (username: string, token: string) => void;
}

export function AuthModal({
  open,
  initialMode = 'login',
  defaultWorkArea = 'Small Business',
  defaultFeatures = ['Services', 'Contact Form'],
  onClose,
  onAuthenticated,
  onAdminAuthenticated,
}: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [workArea, setWorkArea] = useState(defaultWorkArea);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (!open) return null;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'login') {
        try {
          const res = await apiRequest<{ user: UserProfile; token: string }>('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
          });
          setStoredToken(res.token);
          onAuthenticated(res.user);
          onClose();
          return;
        } catch (userErr) {
          if (onAdminAuthenticated) {
            try {
              const adminRes = await apiRequest<{ token: string; admin: { username: string } }>(
                '/api/admin/auth/login',
                {
                  method: 'POST',
                  body: JSON.stringify({ username: email, password }),
                },
              );
              onAdminAuthenticated(adminRes.admin.username, adminRes.token);
              onClose();
              return;
            } catch {
              // Fall through to report the login error
            }
          }
          throw userErr;
        }
      }

      const res = await apiRequest<{ user: UserProfile; token: string }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password, workArea, requiredFeatures: defaultFeatures }),
      });
      setStoredToken(res.token);
      onAuthenticated(res.user);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setBusy(false);
    }
  };

  const fillDemoUser = () => {
    setMode('login');
    setError('');
    setEmail('maya@studio.example');
    setPassword('blankspace123');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F172A]/70 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'login' ? 'Sign in to BlankSpace' : 'Create BlankSpace account'}
    >
      <div className="bg-white w-full max-w-3xl rounded-2xl border border-[#DCE3EE] overflow-hidden shadow-[0_32px_70px_-20px_rgba(15,23,42,0.45)] grid md:grid-cols-12">
        {/* Left Studio Brand Panel */}
        <div
          className="hidden md:flex md:col-span-5 p-7 text-white flex-col justify-between relative overflow-hidden"
          style={{
            background: 'linear-gradient(155deg, #0F172A 0%, #1E1B4B 55%, #312E81 100%)',
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-25"
            style={{
              backgroundImage: 'radial-gradient(#93C5FD 1px, transparent 1px)',
              backgroundSize: '20px 20px',
            }}
          />
          <div className="relative space-y-4">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-medium text-[#93C5FD]">
              <Sparkles className="w-3 h-3" />
              BlankSpace Studio
            </div>
            <h3 className="font-display text-2xl font-bold leading-tight">
              Design, capture, and ship from one workspace.
            </h3>
            <p className="text-xs text-[#CBD5E1] leading-relaxed">
              Every template, captured section, and multi-page draft stays synced to your account.
            </p>
          </div>

          <div className="relative space-y-3 pt-6 border-t border-white/10 text-xs">
            <div className="flex items-center gap-2.5 text-[#E2E8F0]">
              <History className="w-4 h-4 text-[#60A5FA] shrink-0" />
              <span>Automatic version history &amp; rollback</span>
            </div>
            <div className="flex items-center gap-2.5 text-[#E2E8F0]">
              <Layers className="w-4 h-4 text-[#A78BFA] shrink-0" />
              <span>Private Chrome extension captures</span>
            </div>
            <div className="flex items-center gap-2.5 text-[#E2E8F0]">
              <Globe className="w-4 h-4 text-[#34D399] shrink-0" />
              <span>Subdomain &amp; static host publishing</span>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="md:col-span-7 p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4 mb-5">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#111318]">
                {mode === 'login' ? 'Welcome back' : 'Create your account'}
              </h2>
              <p className="text-sm text-[#525866] mt-1">
                {mode === 'login'
                  ? 'Sign in with your Creator or Admin account to continue.'
                  : 'Start building and publishing responsive websites without code.'}
              </p>
            </div>
            <button
              type="button"
              aria-label="Close sign in dialog"
              onClick={onClose}
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-[#525866] hover:bg-[#F1F3F5] cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

        <div className="flex items-center gap-1 p-1 bg-[#F1F3F5] rounded-lg mb-5">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-colors cursor-pointer ${
              mode === 'login' ? 'bg-white text-[#111318] shadow-xs' : 'text-[#525866]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-colors cursor-pointer ${
              mode === 'register' ? 'bg-white text-[#111318] shadow-xs' : 'text-[#525866]'
            }`}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={submit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label className="block text-sm font-medium text-[#111318] mb-1.5">
                Full name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jordan Ellis"
                className="w-full px-3.5 py-2.5 text-sm border border-[#CBD2DC] rounded-lg bg-white focus:border-[#1D4ED8] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-[#111318] mb-1.5">
              {mode === 'login' ? 'Email or admin username' : 'Email address'}
            </label>
            <input
              type={mode === 'login' ? 'text' : 'email'}
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={mode === 'login' ? 'you@example.com or admin100@gmail.com' : 'you@example.com'}
              className="w-full px-3.5 py-2.5 text-sm border border-[#CBD2DC] rounded-lg bg-white focus:border-[#1D4ED8] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#111318] mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full pl-3.5 pr-10 py-2.5 text-sm border border-[#CBD2DC] rounded-lg bg-white focus:border-[#1D4ED8] focus:outline-none"
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((p) => !p)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#6B7280] hover:text-[#111318] cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {mode === 'register' && (
            <div>
              <label className="block text-sm font-medium text-[#111318] mb-1.5">
                Primary area of work
              </label>
              <select
                value={workArea}
                onChange={(e) => setWorkArea(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-[#CBD2DC] rounded-lg bg-white focus:border-[#1D4ED8] focus:outline-none"
              >
                {WORK_AREAS.map((area) => (
                  <option key={area} value={area}>
                    {area}
                  </option>
                ))}
              </select>
            </div>
          )}

          {error && (
            <p className="text-sm text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full py-2.5 text-sm font-semibold text-white disabled:opacity-60 rounded-lg transition-all cursor-pointer shadow-sm hover:opacity-95"
            style={{
              background: 'linear-gradient(135deg, #1D4ED8 0%, #4F46E5 100%)',
            }}
          >
            {busy ? 'Please wait…' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-[#E4E7EC] flex items-center justify-between gap-3">
          <span className="text-xs text-[#525866]">Want to explore first?</span>
          <button
            type="button"
            onClick={fillDemoUser}
            className="px-3 py-1.5 text-xs font-semibold text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-lg transition-colors cursor-pointer"
          >
            Fill Demo Account (Maya)
          </button>
        </div>
        </div>
      </div>
    </div>
  );
}
