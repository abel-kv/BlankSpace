import { Menu, X } from 'lucide-react';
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

  const navItems: Array<{ view: AppView; label: string }> = [
    { view: 'discover', label: 'Templates' },
    { view: 'sites', label: 'My Sites' },
    { view: 'capture', label: 'Capture' },
  ];

  const handleSelect = (view: AppView) => {
    setMobileOpen(false);
    onNavigate(view);
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#E4E7EC]">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('discover')}
          className="font-display text-xl font-bold tracking-tight text-[#111318] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 rounded"
        >
          BlankSpace
        </button>

        {/* Zone 2: 4 concise single-line text nav links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
          {navItems.map((item) => {
            const isActive = activeView === item.view;
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => handleSelect(item.view)}
                className={`py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors border-b-2 ${isActive
                    ? 'text-[#111318] border-[#1D4ED8]'
                    : 'text-[#525866] border-transparent hover:text-[#111318] hover:border-[#CBD2DC]'
                  }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-2 shrink-0">
          {user ? (
            <button
              type="button"
              onClick={onOpenProfile}
              className="hidden sm:inline-flex items-center px-4 py-2 text-sm font-medium text-[#111318] bg-[#F1F3F5] hover:bg-[#E4E7EC] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {user.name.split(' ')[0]}
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="hidden sm:inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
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
          {navItems.map((item) => {
            const isActive = activeView === item.view;
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => handleSelect(item.view)}
                className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${isActive
                    ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                    : 'text-[#525866] hover:bg-[#F8F9FA] hover:text-[#111318]'
                  }`}
              >
                {item.label}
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
                className="w-full px-3 py-2.5 text-sm font-medium text-center text-white bg-[#1D4ED8] rounded-lg cursor-pointer"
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
