import { X } from 'lucide-react';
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
}

export function AuthModal({
  open,
  initialMode = 'login',
  defaultWorkArea = 'Small Business',
  defaultFeatures = ['Services', 'Contact Form'],
  onClose,
  onAuthenticated,
}: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [workArea, setWorkArea] = useState(defaultWorkArea);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (!open) return null;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload =
        mode === 'login'
          ? { email, password }
          : { name, email, password, workArea, requiredFeatures: defaultFeatures };
      const res = await apiRequest<{ user: UserProfile; token: string }>(endpoint, {
        method: 'POST',
        body: JSON.stringify(payload),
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
      className="fixed inset-0 z-50 bg-[#111318]/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'login' ? 'Sign in to BlankSpace' : 'Create BlankSpace account'}
    >
      <div className="bg-white w-full max-w-md rounded-xl border border-[#E4E7EC] p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#111318]">
              {mode === 'login' ? 'Sign in' : 'Create your account'}
            </h2>
            <p className="text-sm text-[#525866] mt-1">
              {mode === 'login'
                ? 'Access your saved drafts, version history, and captured templates.'
                : 'Start building and publishing responsive websites without code.'}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close sign in dialog"
            onClick={onClose}
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-[#525866] hover:bg-[#F1F3F5] cursor-pointer"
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
              Email address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 text-sm border border-[#CBD2DC] rounded-lg bg-white focus:border-[#1D4ED8] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#111318] mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full px-3.5 py-2.5 text-sm border border-[#CBD2DC] rounded-lg bg-white focus:border-[#1D4ED8] focus:outline-none"
            />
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
            className="w-full py-2.5 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
          >
            {busy ? 'Please wait…' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-[#E4E7EC]">
          <p className="text-xs text-[#525866] mb-2">Quick-fill demo account</p>
          <button
            type="button"
            onClick={fillDemoUser}
            className="w-full py-2 text-xs font-medium text-[#111318] bg-[#F1F3F5] hover:bg-[#E4E7EC] rounded-lg transition-colors cursor-pointer"
          >
            Creator Demo (Maya)
          </button>
        </div>
      </div>
    </div>
  );
}
