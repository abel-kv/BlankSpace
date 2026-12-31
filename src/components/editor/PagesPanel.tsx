import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  Home,
  Plus,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { slugifyPageTitle } from '../../lib/multiPage.ts';
import { getSuggestedPagesForArea } from '../../shared/themePresets.ts';
import type { SitePage } from '../../shared/types.ts';

interface PagesPanelProps {
  siteName: string;
  categoryName?: string;
  pages: SitePage[];
  activePageId: string;
  syncNav: boolean;
  onSelectPage: (pageId: string) => void;
  onAddPage: (title: string, slug: string, starterHtml: string, inheritChrome: boolean) => void;
  onDuplicatePage: (pageId: string) => void;
  onRenamePage: (pageId: string, title: string, slug: string) => void;
  onMovePage: (pageId: string, dir: 'up' | 'down') => void;
  onToggleNav: (pageId: string) => void;
  onDeletePage: (pageId: string) => void;
  onToggleSyncNav: (value: boolean) => void;
  onApplySharedChromeNow: () => void;
}

export function PagesPanel({
  siteName,
  categoryName,
  pages,
  activePageId,
  syncNav,
  onSelectPage,
  onAddPage,
  onDuplicatePage,
  onRenamePage,
  onMovePage,
  onToggleNav,
  onDeletePage,
  onToggleSyncNav,
  onApplySharedChromeNow,
}: PagesPanelProps) {
  const [customTitle, setCustomTitle] = useState('');
  const [inheritChrome, setInheritChrome] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState('');

  const existingSlugs = new Set(pages.map((p) => p.slug.toLowerCase()));
  const allAreaSuggestions = getSuggestedPagesForArea(categoryName);
  const suggestedPages = allAreaSuggestions.filter((tpl) => !existingSlugs.has(tpl.slug.toLowerCase()));

  const handleAddCustom = () => {
    const clean = customTitle.trim();
    if (!clean) return;
    onAddPage(
      clean,
      slugifyPageTitle(clean),
      `<section class="bs-inherited-section" style="padding:72px 24px;color:var(--bs-ink,#111318);font-family:var(--bs-font-body,inherit);"><div style="max-width:960px;margin:0 auto;"><h1 style="font-size:clamp(32px,4.5vw,44px);margin:0 0 12px;color:var(--bs-ink,#111318);font-family:var(--bs-font-heading,inherit);">${clean.replace(/[<>&]/g, '')}</h1><p style="font-size:16px;color:var(--bs-muted,#525866);line-height:1.6;">Add blocks from the Blocks tab to build out this page.</p></div></section>`,
      inheritChrome,
    );
    setCustomTitle('');
  };

  const commitRename = (page: SitePage) => {
    const next = draftTitle.trim();
    if (next) {
      onRenamePage(page.id, next, page.isHome ? 'index' : slugifyPageTitle(next));
    }
    setEditingId(null);
  };

  return (
    <div className="p-3.5 space-y-4">
      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold text-[#111318] uppercase tracking-wider">
            Site Pages
          </h3>
          <span className="text-[11px] font-mono text-[#6B7280] tabular-nums">
            {pages.length} {pages.length === 1 ? 'page' : 'pages'}
          </span>
        </div>
        <p className="text-[11px] text-[#6B7280] leading-snug">
          Switching saves your current canvas automatically.
        </p>
      </div>

      {/* Page List */}
      <div className="space-y-1.5">
        {pages.map((page, idx) => {
          const active = page.id === activePageId;
          const isEditing = editingId === page.id;
          return (
            <div
              key={page.id}
              className={`rounded-lg border transition-colors ${
                active
                  ? 'border-[#1D4ED8] bg-[#EFF6FF]/60'
                  : 'border-[#E4E7EC] bg-white hover:border-[#CBD2DC]'
              }`}
            >
              <div className="flex items-center gap-1.5 p-2">
                {isEditing ? (
                  <input
                    autoFocus
                    type="text"
                    value={draftTitle}
                    onChange={(e) => setDraftTitle(e.target.value)}
                    onBlur={() => commitRename(page)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') commitRename(page);
                      if (e.key === 'Escape') setEditingId(null);
                    }}
                    className="flex-1 min-w-0 px-2 py-1 text-xs font-medium bg-white border border-[#1D4ED8] rounded focus:outline-none"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => onSelectPage(page.id)}
                    onDoubleClick={() => {
                      setEditingId(page.id);
                      setDraftTitle(page.title);
                    }}
                    className="flex-1 min-w-0 text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-1.5">
                      {page.isHome && <Home className="w-3 h-3 text-[#1D4ED8] shrink-0" />}
                      <span className="text-xs font-semibold text-[#111318] truncate">
                        {page.title}
                      </span>
                    </div>
                    <div className="text-[10px] font-mono text-[#6B7280] truncate">
                      /{page.isHome ? '' : page.slug}
                    </div>
                  </button>
                )}

                <div className="flex items-center gap-0.5 shrink-0">
                  <button
                    type="button"
                    title="Move up"
                    aria-label={`Move ${page.title} up`}
                    disabled={idx === 0}
                    onClick={() => onMovePage(page.id, 'up')}
                    className="p-1 text-[#6B7280] hover:text-[#111318] disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    title="Move down"
                    aria-label={`Move ${page.title} down`}
                    disabled={idx === pages.length - 1}
                    onClick={() => onMovePage(page.id, 'down')}
                    className="p-1 text-[#6B7280] hover:text-[#111318] disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    title={page.showInNav === false ? 'Show in navigation' : 'Hide from navigation'}
                    aria-label={`Toggle nav visibility for ${page.title}`}
                    onClick={() => onToggleNav(page.id)}
                    className="p-1 text-[#6B7280] hover:text-[#111318] cursor-pointer"
                  >
                    {page.showInNav === false ? (
                      <EyeOff className="w-3 h-3" />
                    ) : (
                      <Eye className="w-3 h-3" />
                    )}
                  </button>
                  <button
                    type="button"
                    title="Duplicate page"
                    aria-label={`Duplicate ${page.title}`}
                    onClick={() => onDuplicatePage(page.id)}
                    className="p-1 text-[#6B7280] hover:text-[#111318] cursor-pointer"
                  >
                    <Copy className="w-3 h-3" />
                  </button>
                  {pages.length > 1 && !page.isHome && (
                    <button
                      type="button"
                      title="Delete page"
                      aria-label={`Delete ${page.title}`}
                      onClick={() => onDeletePage(page.id)}
                      className="p-1 text-[#6B7280] hover:text-[#B91C1C] cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Custom Page */}
      <div className="pt-3 border-t border-[#E4E7EC] space-y-2">
        <label className="block text-[11px] font-semibold text-[#111318]">
          Add new page
        </label>
        <div className="flex gap-1.5">
          <input
            type="text"
            value={customTitle}
            onChange={(e) => setCustomTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleAddCustom();
            }}
            placeholder="e.g. Pricing"
            className="flex-1 min-w-0 px-2.5 py-1.5 text-xs border border-[#CBD2DC] rounded-md focus:border-[#1D4ED8] focus:outline-none"
          />
          <button
            type="button"
            onClick={handleAddCustom}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-md whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add
          </button>
        </div>

        <label className="flex items-start gap-2 text-[11px] text-[#525866] cursor-pointer pt-0.5">
          <input
            type="checkbox"
            checked={inheritChrome}
            onChange={(e) => setInheritChrome(e.target.checked)}
            className="mt-0.5 accent-[#1D4ED8]"
          />
          <span>Inherit current page&apos;s header, footer &amp; color theme</span>
        </label>

        {/* Area-Specific Suggested Pages */}
        <div className="pt-1 space-y-1.5">
          <div className="text-[11px] font-medium text-[#525866]">
            {categoryName ? `Suggested for ${categoryName}` : 'Suggested pages'}
          </div>
          {suggestedPages.length > 0 ? (
            <div className="grid grid-cols-2 gap-1.5">
              {suggestedPages.map((tpl) => (
                <button
                  key={tpl.slug}
                  type="button"
                  onClick={() =>
                    onAddPage(tpl.title, tpl.slug, tpl.html(siteName || 'Your Brand'), inheritChrome)
                  }
                  className="text-left px-2.5 py-1.5 text-[11px] font-medium text-[#111318] hover:text-[#1D4ED8] bg-[#F8F9FA] hover:bg-[#EFF6FF] border border-[#E4E7EC] hover:border-[#BFDBFE] rounded-md cursor-pointer truncate"
                  title={tpl.description}
                >
                  + {tpl.title}
                </button>
              ))}
            </div>
          ) : (
            <p className="text-[11px] text-[#6B7280]">
              All suggested pages for this area are already added. Use the input above to create another.
            </p>
          )}
        </div>
      </div>

      {/* Shared Header & Footer Sync */}
      <div className="pt-3 border-t border-[#E4E7EC] space-y-2.5">
        <label className="flex items-start gap-2 text-xs text-[#111318] cursor-pointer">
          <input
            type="checkbox"
            checked={syncNav}
            onChange={(e) => onToggleSyncNav(e.target.checked)}
            className="mt-0.5 accent-[#1D4ED8]"
          />
          <span>
            Auto-sync shared header, footer &amp; navigation links across all pages
          </span>
        </label>
        <button
          type="button"
          onClick={onApplySharedChromeNow}
          className="w-full py-1.5 px-3 text-xs font-medium text-[#111318] bg-[#F1F3F5] hover:bg-[#E4E7EC] rounded-md cursor-pointer"
        >
          Sync Header &amp; Footer in Canvas
        </button>
        <p className="text-[11px] text-[#6B7280] leading-snug">
          Double-click any page title above to rename it. Published links resolve to <span className="font-mono">/s/subdomain/slug</span>.
        </p>
      </div>
    </div>
  );
}
