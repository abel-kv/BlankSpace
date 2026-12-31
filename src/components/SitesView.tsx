import {
  Clock,
  Download,
  ExternalLink,
  PenLine,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { apiRequest } from '../lib/api.ts';
import type { SiteRecord, SiteVersionRecord, UserProfile } from '../shared/types.ts';
import { ExportModal } from './ExportModal.tsx';
import { TemplateThumb } from './TemplateThumb.tsx';

export interface SiteListItem extends SiteRecord {
  versionCount?: number;
}

interface SitesViewProps {
  user: UserProfile | null;
  sites: SiteListItem[];
  loading: boolean;
  onRequireAuth: () => void;
  onCreateBlank: () => void;
  onOpenEditor: (site: SiteRecord) => void;
  onSitesChanged: () => void;
  onBrowseTemplates: () => void;
}

export function SitesView({
  user,
  sites,
  loading,
  onRequireAuth,
  onCreateBlank,
  onOpenEditor,
  onSitesChanged,
  onBrowseTemplates,
}: SitesViewProps) {
  const [exportSite, setExportSite] = useState<SiteRecord | null>(null);
  const [historySite, setHistorySite] = useState<SiteRecord | null>(null);
  const [versions, setVersions] = useState<SiteVersionRecord[]>([]);
  const [versionsLoading, setVersionsLoading] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);

  if (!user) {
    return (
      <main className="max-w-[1320px] mx-auto px-4 sm:px-6 py-20">
        <div className="max-w-lg mx-auto bg-white border border-[#E4E7EC] rounded-xl p-8 text-center space-y-4">
          <h1 className="font-display text-2xl font-semibold text-[#111318]">
            Sign in to manage your sites
          </h1>
          <p className="text-sm text-[#525866] leading-relaxed">
            Save drafts, restore earlier versions, publish to a subdomain, and keep captured templates privately linked to your account.
          </p>
          <button
            type="button"
            onClick={onRequireAuth}
            className="px-5 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer"
          >
            Sign In or Create Account
          </button>
        </div>
      </main>
    );
  }

  const openHistory = async (site: SiteRecord) => {
    setHistorySite(site);
    setVersionsLoading(true);
    try {
      const res = await apiRequest<{ versions: SiteVersionRecord[] }>(
        `/api/sites/${site.id}/versions`,
      );
      setVersions(res.versions);
    } finally {
      setVersionsLoading(false);
    }
  };

  const handleRestore = async (verId: string) => {
    if (!historySite) return;
    setRestoringId(verId);
    try {
      const res = await apiRequest<{ site: SiteRecord; versions: SiteVersionRecord[] }>(
        `/api/sites/${historySite.id}/versions/${verId}/restore`,
        { method: 'POST' },
      );
      setVersions(res.versions);
      onSitesChanged();
    } finally {
      setRestoringId(null);
    }
  };

  const handleDelete = async (siteId: string) => {
    setDeleting(true);
    try {
      await apiRequest(`/api/sites/${siteId}`, { method: 'DELETE' });
      setConfirmDeleteId(null);
      onSitesChanged();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <main className="max-w-[1320px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-[#E4E7EC]">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#111318]">
            My Sites
          </h1>
          <p className="text-sm text-[#525866] mt-1">
            Copies created from templates stay independent so the originals are never modified.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBrowseTemplates}
            className="px-4 py-2 text-sm font-medium text-[#111318] bg-white border border-[#CBD2DC] hover:bg-[#F1F3F5] rounded-lg cursor-pointer whitespace-nowrap"
          >
            Browse Templates
          </button>
          <button
            type="button"
            onClick={onCreateBlank}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            New Blank Site
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="bg-white border border-[#E4E7EC] rounded-xl overflow-hidden animate-pulse h-80"
            />
          ))}
        </div>
      ) : sites.length === 0 ? (
        <div className="bg-white border border-[#E4E7EC] rounded-xl p-12 text-center space-y-4">
          <h2 className="font-display text-xl font-semibold text-[#111318]">
            No sites yet
          </h2>
          <p className="text-sm text-[#525866] max-w-md mx-auto">
            Pick a recommended template or start with a blank canvas to build your first site.
          </p>
          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={onBrowseTemplates}
              className="px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer"
            >
              Choose a Template
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sites.map((site) => (
            <article
              key={site.id}
              className="bg-white border border-[#E4E7EC] rounded-xl overflow-hidden flex flex-col"
            >
              <TemplateThumb
                title={site.name}
                html={site.html}
                css={site.css}
                heightClass="h-48"
              />
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="font-display text-lg font-semibold text-[#111318] truncate">
                    {site.name}
                  </h2>
                  <span
                    className={`text-xs font-medium whitespace-nowrap shrink-0 ${
                      site.status === 'published' ? 'text-[#16A34A]' : 'text-[#6B7280]'
                    }`}
                  >
                    {site.status === 'published' ? 'Published' : 'Draft'}
                  </span>
                </div>

                <p className="text-xs text-[#6B7280] mt-1 font-mono truncate">
                  {site.subdomain}.blankspace.app
                </p>

                <p className="text-xs text-[#525866] mt-2 tabular-nums">
                  {site.categoryName} · {site.versionCount ?? 1} version
                  {(site.versionCount ?? 1) === 1 ? '' : 's'} · Updated{' '}
                  {new Date(site.updatedAt).toLocaleDateString()}
                </p>

                {site.status === 'published' && (
                  <a
                    href={`/s/${site.subdomain}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#1D4ED8] hover:underline mt-2"
                  >
                    View live site
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}

                <div className="mt-auto pt-4 flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() => onOpenEditor(site)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer whitespace-nowrap"
                  >
                    <PenLine className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    title="Version history"
                    aria-label="Version history"
                    onClick={() => void openHistory(site)}
                    className="p-2 text-[#525866] hover:text-[#111318] bg-[#F1F3F5] hover:bg-[#E4E7EC] rounded-lg cursor-pointer"
                  >
                    <Clock className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    title="Export HTML & CSS"
                    aria-label="Export HTML & CSS"
                    onClick={() => setExportSite(site)}
                    className="p-2 text-[#525866] hover:text-[#111318] bg-[#F1F3F5] hover:bg-[#E4E7EC] rounded-lg cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    title="Delete site"
                    aria-label="Delete site"
                    onClick={() => setConfirmDeleteId(site.id)}
                    className="p-2 text-[#B91C1C] bg-[#F1F3F5] hover:bg-[#FEF2F2] rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {confirmDeleteId === site.id && (
                  <div className="mt-3 pt-3 border-t border-[#E4E7EC] flex items-center justify-between gap-2 text-xs">
                    <span className="text-[#B91C1C]">Delete this site permanently?</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2.5 py-1 text-[#525866] hover:bg-[#F1F3F5] rounded cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={deleting}
                        onClick={() => void handleDelete(site.id)}
                        className="px-2.5 py-1 text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Version History Modal */}
      {historySite && (
        <div
          className="fixed inset-0 z-50 bg-[#111318]/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Version history for ${historySite.name}`}
        >
          <div className="bg-white w-full max-w-lg max-h-[85vh] rounded-xl border border-[#E4E7EC] flex flex-col overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E4E7EC] flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#111318]">
                  Version history
                </h2>
                <p className="text-xs text-[#525866]">{historySite.name}</p>
              </div>
              <button
                type="button"
                aria-label="Close history modal"
                onClick={() => setHistorySite(null)}
                className="p-1.5 rounded-lg text-[#525866] hover:bg-[#F1F3F5] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto divide-y divide-[#F1F3F5]">
              {versionsLoading ? (
                <p className="p-6 text-sm text-[#525866]">Loading versions…</p>
              ) : (
                versions.map((ver, idx) => (
                  <div key={ver.id} className="p-4 flex items-start justify-between gap-4">
                    <div>
                      <div className="text-sm font-semibold text-[#111318] font-mono tabular-nums">
                        Version {ver.versionNumber}
                      </div>
                      <p className="text-xs text-[#525866] mt-0.5">{ver.note}</p>
                      <p className="text-[11px] text-[#6B7280] mt-1 tabular-nums">
                        {ver.createdBy} · {new Date(ver.createdAt).toLocaleString()}
                      </p>
                    </div>
                    {idx > 0 ? (
                      <button
                        type="button"
                        disabled={restoringId === ver.id}
                        onClick={() => void handleRestore(ver.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-md cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <RotateCcw className="w-3 h-3" />
                        Restore
                      </button>
                    ) : (
                      <span className="text-xs font-medium text-[#16A34A]">Current</span>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {exportSite && (
        <ExportModal
          open={Boolean(exportSite)}
          siteId={exportSite.id}
          siteName={exportSite.name}
          subdomain={exportSite.subdomain}
          html={exportSite.html}
          css={exportSite.css}
          pages={exportSite.pages}
          brandKit={exportSite.brandKit}
          syncNav={exportSite.syncNav}
          onClose={() => setExportSite(null)}
        />
      )}
    </main>
  );
}
