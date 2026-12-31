import { LogOut, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { apiRequest, setStoredToken } from '../lib/api.ts';
import { FEATURE_OPTIONS, WORK_AREAS, type UserProfile } from '../shared/types.ts';

interface ProfileModalProps {
  open: boolean;
  user: UserProfile | null;
  onClose: () => void;
  onUpdated: (user: UserProfile) => void;
  onSignedOut: () => void;
}

export function ProfileModal({
  open,
  user,
  onClose,
  onUpdated,
  onSignedOut,
}: ProfileModalProps) {
  const [name, setName] = useState(user?.name || '');
  const [workArea, setWorkArea] = useState(user?.workArea || 'Small Business');
  const [features, setFeatures] = useState<string[]>(user?.requiredFeatures || []);
  const [newPassword, setNewPassword] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open && user) {
      setName(user.name || '');
      setWorkArea(user.workArea || 'Small Business');
      setFeatures(Array.isArray(user.requiredFeatures) ? user.requiredFeatures : []);
      setNewPassword('');
      setStatusMsg('');
      setError('');
    }
  }, [open, user]);

  if (!open || !user) return null;

  const toggleFeature = (feat: string) => {
    setFeatures((prev) =>
      prev.includes(feat) ? prev.filter((f) => f !== feat) : [...prev, feat],
    );
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setStatusMsg('');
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
      setStatusMsg('Profile saved.');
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
      className="fixed inset-0 z-50 bg-[#111318]/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Manage profile"
    >
      <div className="bg-white w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-xl border border-[#E4E7EC] p-6">
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#111318]">
              Profile settings
            </h2>
            <p className="text-xs text-[#525866] mt-1">
              {user.email} · {user.role === 'admin' ? 'Administrator' : 'Creator account'}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close profile dialog"
            onClick={onClose}
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-[#525866] hover:bg-[#F1F3F5] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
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
            <p className="text-sm font-medium text-[#111318] mb-2">
              Default required features
            </p>
            <div className="flex flex-wrap gap-1.5">
              {FEATURE_OPTIONS.map((feat) => {
                const selected = features.includes(feat);
                return (
                  <button
                    key={feat}
                    type="button"
                    onClick={() => toggleFeature(feat)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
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

          <div>
            <label className="block text-sm font-medium text-[#111318] mb-1.5">
              New password (optional)
            </label>
            <input
              type="password"
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Leave blank to keep current password"
              className="w-full px-3.5 py-2.5 text-sm border border-[#CBD2DC] rounded-lg focus:border-[#1D4ED8] focus:outline-none"
            />
          </div>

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

          <div className="flex items-center justify-between pt-3 border-t border-[#E4E7EC]">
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
              className="px-5 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
            >
              {busy ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
