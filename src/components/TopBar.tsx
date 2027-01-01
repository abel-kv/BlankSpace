import { Globe, Home, Info, LayoutGrid, Menu, ScanEye, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import type { AppView, UserProfile } from '../shared/types.ts';

interface TopBarProps {
  activeView: AppView;
  user: UserProfile | null;
  onNavigate: (view: AppView) => void;
  onOpenAuth: () => void;
  onOpenProfile: () => void;
}

export function TopBar({
  activeView,
  user,
  onNavigate,
  onOpenAuth,
  onOpenProfile,
}: TopBarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: Array<{ view: AppView; label: string; Icon: typeof Home }> = [
    { view: 'landing', label: 'Home', Icon: Home },
    { view: 'discover', label: 'Templates', Icon: LayoutGrid },
    { view: 'sites', label: 'My Sites', Icon: Globe },
    { view: 'capture', label: 'Capture', Icon: ScanEye },
    { view: 'about', label: 'About', Icon: Info },
  ];

  const handleSelect = (view: AppView) => {
    setMobileOpen(false);
    onNavigate(view);
  };

  const userInitial = user?.name?.trim().charAt(0).toUpperCase() || 'U';

  return (
    <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-md border-b border-[#DCE3EE]">
      <div
        aria-hidden="true"
        className="h-[2px] w-full"
        style={{
          background: 'linear-gradient(90deg, #1D4ED8 0%, #4F46E5 50%, #10B981 100%)',
        }}
      />
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand Mark + Wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('landing')}
          className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 rounded-lg group"
        >
          <span
            className="w-8 h-8 rounded-lg flex items-center justify-center text-white shadow-xs transition-transform group-hover:scale-105"
            style={{
              background: 'linear-gradient(135deg, #1D4ED8 0%, #4F46E5 100%)',
            }}
          >
            <Sparkles className="w-4 h-4" />
          </span>
          <span className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#111318]">
            BlankSpace
          </span>
          <span className="hidden lg:inline-flex px-1.5 py-0.5 rounded bg-[#EFF6FF] border border-[#DBEAFE] font-mono text-[10px] font-semibold uppercase tracking-wider text-[#1D4ED8]">
            Studio
          </span>
        </button>

        {/* Segmented Pill Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-1 p-1 rounded-xl bg-[#F1F5F9]/90 border border-[#E2E8F0]"
        >
          {navItems.map(({ view, label, Icon }) => {
            const isActive = activeView === view;
            return (
              <button
                key={view}
                type="button"
                onClick={() => handleSelect(view)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                  isActive
                    ? 'bg-white text-[#111318] shadow-xs ring-1 ring-black/5'
                    : 'text-[#525866] hover:text-[#111318] hover:bg-white/60'
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 ${
                    isActive ? 'text-[#1D4ED8]' : 'text-[#64748B]'
                  }`}
                />
                {label}
              </button>
            );
          })}
        </nav>

        {/* Right Action Zone */}
        <div className="flex items-center gap-2 shrink-0">
          {user ? (
            <button
              type="button"
              onClick={onOpenProfile}
              className="hidden sm:inline-flex items-center gap-2 pl-1.5 pr-3.5 py-1.5 text-sm font-medium text-[#111318] bg-[#F8FAFC] hover:bg-[#EFF6FF] border border-[#E2E8F0] hover:border-[#BFDBFE] rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span
                className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white"
                style={{
                  background: 'linear-gradient(135deg, #1D4ED8 0%, #4F46E5 100%)',
                }}
              >
                {userInitial}
              </span>
              <span>{user.name.split(' ')[0]}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="hidden sm:inline-flex items-center px-4 py-2 text-sm font-semibold text-white rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer shadow-xs hover:opacity-95"
              style={{
                background: 'linear-gradient(135deg, #1D4ED8 0%, #4F46E5 100%)',
              }}
            >
              Sign In
            </button>
          )}

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#111318] hover:bg-[#F1F3F5] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#E4E7EC] bg-white px-4 py-3 space-y-1">
          {navItems.map(({ view, label, Icon }) => {
            const isActive = activeView === view;
            return (
              <button
                key={view}
                type="button"
                onClick={() => handleSelect(view)}
                className={`flex items-center gap-2.5 w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                    : 'text-[#525866] hover:bg-[#F8F9FA] hover:text-[#111318]'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            );
          })}
          <div className="pt-2 mt-2 border-t border-[#E4E7EC]">
            {user ? (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenProfile();
                }}
                className="w-full px-3 py-2.5 text-sm font-medium text-left text-[#111318] bg-[#F1F3F5] rounded-lg cursor-pointer"
              >
                Account · {user.name}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenAuth();
                }}
                className="w-full px-3 py-2.5 text-sm font-semibold text-center text-white rounded-lg cursor-pointer"
                style={{
                  background: 'linear-gradient(135deg, #1D4ED8 0%, #4F46E5 100%)',
                }}
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
