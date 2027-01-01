import { ArrowLeft, Eye, EyeOff, KeyRound, Layers, Lock, LogOut, Shield, Sparkles, Users } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { apiRequest } from '../lib/api.ts';
import type { Category, RankedTemplate } from '../shared/types.ts';
import { AdminView } from './AdminView.tsx';

interface AdminPortalProps {
  onExitToSite: () => void;
}

interface AdminAuthStatus {
  configured: boolean;
  needsSetup: boolean;
  envManaged: boolean;
  authenticated: boolean;
  username: string | null;
}

export function AdminPortal({ onExitToSite }: AdminPortalProps) {
  const [status, setStatus] = useState<AdminAuthStatus | null>(null);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminUsername, setAdminUsername] = useState<string | null>(null);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const [templates, setTemplates] = useState<RankedTemplate[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const loadStatus = useCallback(async () => {
    try {
      const res = await apiRequest<AdminAuthStatus>('/api/admin/auth/status', {
        tokenOverride: adminToken,
      });
      setStatus(res);
      if (res.authenticated && res.username) {
        setAdminUsername(res.username);
      } else {
        setAdminUsername(null);
      }
    } catch {
      setStatus({
        configured: true,
        needsSetup: false,
        envManaged: false,
        authenticated: false,
        username: null,
      });
    }
  }, [adminToken]);

  const loadDashboardData = useCallback(async (token: string | null) => {
    try {
      const [tplRes, catRes] = await Promise.all([
        apiRequest<{ templates: RankedTemplate[] }>('/api/templates?scope=all', {
          tokenOverride: token,
        }),
        apiRequest<{ categories: Category[] }>('/api/categories', {
          tokenOverride: token,
        }),
      ]);
      setTemplates(tplRes.templates);
      setCategories(catRes.categories);
    } catch {
      // keep existing state on transient error
    }
  }, []);

  useEffect(() => {
    void loadStatus();
  }, [loadStatus]);

  useEffect(() => {
    if (adminUsername) {
      void loadDashboardData(adminToken);
    }
  }, [adminUsername, adminToken, loadDashboardData]);

  const handleSetup = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      const res = await apiRequest<{ token: string; admin: { username: string } }>(
        '/api/admin/auth/setup',
        {
          method: 'POST',
          tokenOverride: null,
          body: JSON.stringify({ username: username.trim(), password }),
        },
      );
      setAdminToken(res.token);
      setAdminUsername(res.admin.username);
      setPassword('');
      setConfirmPassword('');
      setStatus({
        configured: true,
        needsSetup: false,
        envManaged: false,
        authenticated: true,
        username: res.admin.username,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not set up admin account.');
    } finally {
      setBusy(false);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await apiRequest<{ token: string; admin: { username: string } }>(
        '/api/admin/auth/login',
        {
          method: 'POST',
          tokenOverride: null,
          body: JSON.stringify({ username: username.trim(), password }),
        },
      );
      setAdminToken(res.token);
      setAdminUsername(res.admin.username);
      setPassword('');
      setStatus((prev) =>
        prev ? { ...prev, authenticated: true, username: res.admin.username } : prev,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid username or password.');
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    try {
      await apiRequest('/api/admin/auth/logout', {
        method: 'POST',
        tokenOverride: adminToken,
      });
    } catch {
      // clear in-memory session regardless
    }
    setAdminToken(null);
    setAdminUsername(null);
    setTemplates([]);
    setCategories([]);
    setPassword('');
    setStatus((prev) => (prev ? { ...prev, authenticated: false, username: null } : prev));
    onExitToSite();
  };

  useEffect(() => {
    if (status && !status.needsSetup && !adminUsername) {
      onExitToSite();
    }
  }, [status, adminUsername, onExitToSite]);

  if (!status) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center p-6">
        <p className="text-sm text-[#525866]">Loading admin portal…</p>
      </div>
    );
  }

  if (!adminUsername) {
    const isSetup = status.needsSetup;
    return (
      <div
        className="min-h-screen flex items-center justify-center p-4 sm:p-6 relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #0F172A 0%, #1E1B4B 52%, #0F172A 100%)',
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage: 'radial-gradient(#93C5FD 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />
        <div className="relative w-full max-w-4xl bg-white rounded-2xl border border-white/15 overflow-hidden shadow-[0_32px_80px_-20px_rgba(0,0,0,0.6)] grid md:grid-cols-12">
          {/* Left Visual Security Panel */}
          <div
            className="hidden md:flex md:col-span-5 p-8 text-white flex-col justify-between relative overflow-hidden"
            style={{
              background: 'linear-gradient(155deg, #1E293B 0%, #1E1B4B 55%, #312E81 100%)',
            }}
          >
            <div className="space-y-4">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-semibold uppercase tracking-wider text-[#93C5FD]">
                <Shield className="w-3.5 h-3.5" />
                BlankSpace Admin
              </span>
              <h2 className="font-display text-2xl font-bold leading-tight">
                Manage templates, categories, and creator accounts.
              </h2>
              <p className="text-xs text-[#CBD5E1] leading-relaxed">
                Dedicated administrator portal with isolated session tokens and rate-limited authentication.
              </p>
            </div>

            <div className="space-y-3 pt-6 border-t border-white/10 text-xs text-[#E2E8F0]">
              <div className="flex items-center gap-2.5">
                <Layers className="w-4 h-4 text-[#60A5FA] shrink-0" />
                <span>Curate &amp; publish template catalog</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Sparkles className="w-4 h-4 text-[#A78BFA] shrink-0" />
                <span>Organize work areas &amp; feature tags</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Users className="w-4 h-4 text-[#34D399] shrink-0" />
                <span>Monitor registered accounts &amp; captures</span>
              </div>
            </div>
          </div>

          {/* Right Form Card */}
          <div className="md:col-span-7 p-7 sm:p-9 space-y-5">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
                {isSetup ? <KeyRound className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                {isSetup ? 'First-Run Setup' : 'Restricted Portal'}
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#111318]">
                {isSetup ? 'Create Admin Credentials' : 'Admin Sign In'}
              </h1>
              <p className="text-sm text-[#525866] leading-snug">
                {isSetup
                  ? 'Set your administrator username and password to claim and lock the dashboard.'
                  : 'Enter your administrator username and password to access the console.'}
              </p>
            </div>

            <form onSubmit={isSetup ? handleSetup : handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#111318] mb-1.5">
                  Admin username
                </label>
                <input
                  type="text"
                  required
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin100@gmail.com"
                  className="w-full px-3.5 py-2.5 text-sm border border-[#CBD2DC] rounded-lg bg-[#F8FAFC] focus:bg-white focus:border-[#1D4ED8] focus:outline-none"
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
                    minLength={isSetup ? 8 : 1}
                    autoComplete={isSetup ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={isSetup ? 'Minimum 8 characters' : 'Enter admin password'}
                    className="w-full pl-3.5 pr-10 py-2.5 text-sm border border-[#CBD2DC] rounded-lg bg-[#F8FAFC] focus:bg-white focus:border-[#1D4ED8] focus:outline-none"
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

              {isSetup && (
                <div>
                  <label className="block text-sm font-medium text-[#111318] mb-1.5">
                    Confirm password
                  </label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full px-3.5 py-2.5 text-sm border border-[#CBD2DC] rounded-lg bg-[#F8FAFC] focus:bg-white focus:border-[#1D4ED8] focus:outline-none"
                  />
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
                {busy
                  ? 'Please wait…'
                  : isSetup
                    ? 'Set Admin Credentials'
                    : 'Sign In to Dashboard'}
              </button>
            </form>

            <div className="pt-4 border-t border-[#E4E7EC] flex items-center justify-between text-xs text-[#6B7280]">
              <button
                type="button"
                onClick={onExitToSite}
                className="inline-flex items-center gap-1.5 text-[#525866] hover:text-[#111318] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to site
              </button>
              <span className="font-mono">BlankSpace Admin</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F7FB] text-[#111318] flex flex-col">
      <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-md border-b border-[#DCE3EE]">
        <div
          aria-hidden="true"
          className="h-[2px] w-full"
          style={{
            background: 'linear-gradient(90deg, #1D4ED8 0%, #4F46E5 50%, #10B981 100%)',
          }}
        />
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="w-8 h-8 rounded-lg flex items-center justify-center text-white shadow-xs shrink-0"
              style={{
                background: 'linear-gradient(135deg, #1D4ED8 0%, #4F46E5 100%)',
              }}
            >
              <Shield className="w-4 h-4" />
            </span>
            <span className="font-display text-xl font-bold tracking-tight text-[#111318] whitespace-nowrap">
              BlankSpace
            </span>
            <span className="px-2 py-0.5 rounded bg-[#EFF6FF] border border-[#DBEAFE] font-mono text-[10px] font-semibold uppercase tracking-wider text-[#1D4ED8]">
              Admin
            </span>
            <span className="hidden sm:inline text-xs font-mono text-[#6B7280] truncate">
              {adminUsername}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onExitToSite}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#525866] hover:text-[#111318] hover:bg-[#F1F3F5] rounded-lg whitespace-nowrap cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Public Site
            </button>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#B91C1C] bg-[#FEF2F2] hover:bg-[#FEE2E2] rounded-lg whitespace-nowrap cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1">
        <AdminView
          adminToken={adminToken}
          templates={templates}
          categories={categories}
          onRefreshData={() => void loadDashboardData(adminToken)}
        />
      </div>
    </div>
  );
}
