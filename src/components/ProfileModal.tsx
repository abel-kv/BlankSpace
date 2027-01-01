import { Check, Eye, EyeOff, Globe, Layers, LogOut, Shield, Sliders, User, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { apiRequest, setStoredToken } from '../lib/api.ts';
import { FEATURE_OPTIONS, WORK_AREAS, type AppView, type UserProfile } from '../shared/types.ts';

interface ProfileModalProps {
  open: boolean;
  user: UserProfile | null;
  sitesCount?: number;
  publishedCount?: number;
  capturedCount?: number;
  onNavigate?: (view: AppView) => void;
  onClose: () => void;
  onUpdated: (user: UserProfile) => void;
  onSignedOut: () => void;
}

type ProfileTab = 'profile' | 'preferences' | 'security';

export function ProfileModal({
  open,
  user,
  sitesCount = 0,
  publishedCount = 0,
  capturedCount = 0,
  onNavigate,
  onClose,
  onUpdated,
  onSignedOut,
}: ProfileModalProps) {
  const [tab, setTab] = useState<ProfileTab>('profile');
  const [name, setName] = useState(user?.name || '');
  const [workArea, setWorkArea] = useState(user?.workArea || 'Small Business');
  const [features, setFeatures] = useState<string[]>(user?.requiredFeatures || []);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open && user) {
      setTab('profile');
      setName(user.name || '');
      setWorkArea(user.workArea || 'Small Business');
      setFeatures(Array.isArray(user.requiredFeatures) ? user.requiredFeatures : []);
      setNewPassword('');
      setConfirmPassword('');
      setShowPassword(false);
      setStatusMsg('');
      setError('');
    }
  }, [open, user]);

  if (!open || !user) return null;

  const userInitial = user.name?.trim().charAt(0).toUpperCase() || 'U';

  const toggleFeature = (feat: string) => {
    setFeatures((prev) =>
      prev.includes(feat) ? prev.filter((f) => f !== feat) : [...prev, feat],
    );
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setStatusMsg('');

    if (newPassword && newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      setTab('security');
      return;
    }

    setBusy(true);
    try {
      const res = await apiRequest<{ user: UserProfile }>('/api/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify({
          name,
          workArea,
          requiredFeatures: features,
          ...(newPassword ? { newPassword } : {}),
        }),
      });
      onUpdated(res.user);
      setNewPassword('');
      setConfirmPassword('');
      setStatusMsg('Profile changes saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update profile.');
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } catch {
      // still clear locally
    }
    setStoredToken(null);
    onSignedOut();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F172A]/70 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Manage profile"
    >
      <div className="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#DCE3EE] shadow-[0_32px_70px_-20px_rgba(15,23,42,0.45)]">
        {/* Top Studio Account Banner */}
        <div
          className="p-6 sm:p-7 text-white relative overflow-hidden"
          style={{
            background: 'linear-gradient(135deg, #0F172A 0%, #1E1B4B 55%, #312E81 100%)',
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage: 'radial-gradient(#93C5FD 1px, transparent 1px)',
              backgroundSize: '20px 20px',
            }}
          />
          <div className="relative flex items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-bold text-white shadow-md shrink-0 border border-white/20"
                style={{
                  background: 'linear-gradient(135deg, #2563EB 0%, #7C3AED 100%)',
                }}
              >
                {userInitial}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                    {user.name}
                  </h2>
                  <span className="px-2 py-0.5 rounded-full bg-white/15 border border-white/15 text-[11px] font-medium text-[#93C5FD]">
                    {user.role === 'admin' ? 'Administrator' : 'Creator'}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#CBD5E1] mt-0.5">{user.email}</p>
              </div>
            </div>
            <button
              type="button"
              aria-label="Close profile dialog"
              onClick={onClose}
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-[#CBD5E1] hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Workspace Stats Strip */}
          <div className="relative grid grid-cols-3 gap-3 mt-6 pt-5 border-t border-white/10">
            <button
              type="button"
              onClick={() => {
                onNavigate?.('sites');
                onClose();
              }}
              className="text-left p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-1.5 text-[11px] text-[#94A3B8]">
                <Globe className="w-3.5 h-3.5 text-[#60A5FA]" />
                My Sites
              </div>
              <div className="font-display text-lg font-bold text-white mt-0.5 tabular-nums">
                {sitesCount}
              </div>
            </button>
            <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
              <div className="flex items-center gap-1.5 text-[11px] text-[#94A3B8]">
                <Check className="w-3.5 h-3.5 text-[#34D399]" />
                Published
              </div>
              <div className="font-display text-lg font-bold text-white mt-0.5 tabular-nums">
                {publishedCount}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                onNavigate?.('capture');
                onClose();
              }}
              className="text-left p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-1.5 text-[11px] text-[#94A3B8]">
                <Layers className="w-3.5 h-3.5 text-[#A78BFA]" />
                Captures
              </div>
              <div className="font-display text-lg font-bold text-white mt-0.5 tabular-nums">
                {capturedCount}
              </div>
            </button>
          </div>
        </div>

        {/* Section Tabs */}
        <div className="px-6 pt-4 border-b border-[#E4E7EC] flex items-center gap-2 bg-[#FAFBFD]">
          {(
            [
              { id: 'profile', label: 'Profile', Icon: User },
              { id: 'preferences', label: 'Preferences', Icon: Sliders },
              { id: 'security', label: 'Security', Icon: Shield },
            ] as const
          ).map(({ id, label, Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-sm font-medium border-b-2 transition-colors cursor-pointer ${
                  active
                    ? 'border-[#1D4ED8] text-[#111318]'
                    : 'border-transparent text-[#525866] hover:text-[#111318]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${active ? 'text-[#1D4ED8]' : 'text-[#6B7280]'}`} />
                {label}
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSave} className="p-6 space-y-5">
          {tab === 'profile' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#111318] mb-1.5">
                  Full name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#CBD2DC] rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#111318] mb-1.5">
                  Email address
                </label>
                <input
                  type="email"
                  disabled
                  value={user.email}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#E4E7EC] rounded-lg bg-[#F8FAFC] text-[#6B7280] cursor-not-allowed"
                />
              </div>
            </div>
          )}

          {tab === 'preferences' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#111318] mb-1.5">
                  Default area of work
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

              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <p className="text-sm font-medium text-[#111318]">
                    Default required features ({features.length})
                  </p>
                  {features.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setFeatures([])}
                      className="text-xs font-medium text-[#525866] hover:text-[#111318] cursor-pointer"
                    >
                      Clear all
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {FEATURE_OPTIONS.map((feat) => {
                    const selected = features.includes(feat);
                    return (
                      <button
                        key={feat}
                        type="button"
                        onClick={() => toggleFeature(feat)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#EFF6FF] border-[#1D4ED8] text-[#1D4ED8]'
                            : 'bg-white border-[#E4E7EC] text-[#525866] hover:border-[#CBD2DC]'
                        }`}
                      >
                        {feat}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === 'security' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#111318] mb-1.5">
                  New password (optional)
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full pl-3.5 pr-10 py-2.5 text-sm border border-[#CBD2DC] rounded-lg focus:border-[#1D4ED8] focus:outline-none"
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

              {newPassword && (
                <div>
                  <label className="block text-sm font-medium text-[#111318] mb-1.5">
                    Confirm new password
                  </label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full px-3.5 py-2.5 text-sm border border-[#CBD2DC] rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                  />
                </div>
              )}
            </div>
          )}

          {error && (
            <p className="text-sm text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-3 py-2">
              {error}
            </p>
          )}
          {statusMsg && (
            <p className="text-sm text-[#15803D] bg-[#F0FDF4] border border-[#BBF7D0] rounded-lg px-3 py-2">
              {statusMsg}
            </p>
          )}

          <div className="flex items-center justify-between pt-4 border-t border-[#E4E7EC]">
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-[#B91C1C] hover:bg-[#FEF2F2] rounded-lg transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
            <button
              type="submit"
              disabled={busy}
              className="px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60 rounded-lg transition-all cursor-pointer shadow-xs hover:opacity-95"
              style={{
                background: 'linear-gradient(135deg, #1D4ED8 0%, #4F46E5 100%)',
              }}
            >
              {busy ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
