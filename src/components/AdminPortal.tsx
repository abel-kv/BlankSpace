import { ArrowLeft, KeyRound, Lock, LogOut } from 'lucide-react';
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
  };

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
      <div className="min-h-screen bg-[#F8F9FA] flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md bg-white border border-[#E4E7EC] rounded-xl p-7 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
                {isSetup ? <KeyRound className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                {isSetup ? 'First-Run Setup' : 'Restricted Portal'}
              </div>
              <h1 className="font-display text-2xl font-bold text-[#111318]">
                {isSetup ? 'Create Admin Credentials' : 'Admin Sign In'}
              </h1>
              <p className="text-sm text-[#525866] leading-snug">
                {isSetup
                  ? 'Set your administrator username and password to claim and lock the dashboard.'
                  : 'Enter your administrator username and password to manage templates, categories, and users.'}
              </p>
            </div>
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
                placeholder="admin"
                className="w-full px-3.5 py-2.5 text-sm border border-[#CBD2DC] rounded-lg focus:border-[#1D4ED8] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#111318] mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                minLength={isSetup ? 8 : 1}
                autoComplete={isSetup ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isSetup ? 'Minimum 8 characters' : 'Enter admin password'}
                className="w-full px-3.5 py-2.5 text-sm border border-[#CBD2DC] rounded-lg focus:border-[#1D4ED8] focus:outline-none"
              />
            </div>

            {isSetup && (
              <div>
                <label className="block text-sm font-medium text-[#111318] mb-1.5">
                  Confirm password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full px-3.5 py-2.5 text-sm border border-[#CBD2DC] rounded-lg focus:border-[#1D4ED8] focus:outline-none"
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
              className="w-full py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
            >
              {busy
                ? 'Please wait…'
                : isSetup
                  ? 'Set Admin Credentials'
                  : 'Sign In to Dashboard'}
            </button>
          </form>

          <div className="pt-3 border-t border-[#E4E7EC] flex items-center justify-between text-xs text-[#6B7280]">
            <button
              type="button"
              onClick={onExitToSite}
              className="inline-flex items-center gap-1.5 text-[#525866] hover:text-[#111318] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to site
            </button>
            <span>BlankSpace Admin</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#111318] flex flex-col">
      <header className="sticky top-0 z-30 bg-white border-b border-[#E4E7EC]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <span className="font-display text-xl font-bold tracking-tight text-[#111318] whitespace-nowrap">
              BlankSpace
            </span>
            <span className="text-sm text-[#6B7280] whitespace-nowrap">
              Admin · <span className="font-mono text-[#111318]">{adminUsername}</span>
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
