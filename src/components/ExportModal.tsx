import { Check, CheckCircle2, Copy, Download, ExternalLink, Rocket, X } from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { apiRequest } from '../lib/api.ts';
import {
  buildStandaloneHtml,
  downloadSiteZip,
  downloadTextFile,
} from '../lib/exportSite.ts';
import { composePageDocument, slugifyPageTitle } from '../lib/multiPage.ts';
import type { BrandKit, SitePage } from '../shared/types.ts';

interface ExportModalProps {
  open: boolean;
  siteId?: string;
  siteName: string;
  subdomain?: string;
  html: string;
  css: string;
  pages?: SitePage[];
  brandKit?: BrandKit | null;
  sharedHeaderHtml?: string;
  sharedFooterHtml?: string;
  syncNav?: boolean;
  initialTab?: 'html' | 'css' | 'deploy';
  onClose: () => void;
}

type Provider = 'github' | 'netlify' | 'vercel';

export function ExportModal({
  open,
  siteId,
  siteName,
  subdomain,
  html,
  css,
  pages,
  brandKit,
  sharedHeaderHtml,
  sharedFooterHtml,
  syncNav,
  initialTab = 'html',
  onClose,
}: ExportModalProps) {
  const [tab, setTab] = useState<'html' | 'css' | 'deploy'>(initialTab);
  const [copied, setCopied] = useState(false);
  const [selectedPageSlug, setSelectedPageSlug] = useState('index');

  const [provider, setProvider] = useState<Provider>('netlify');
  const [envStatus, setEnvStatus] = useState<Record<Provider, boolean>>({
    github: false,
    netlify: false,
    vercel: false,
  });
  const [projectName, setProjectName] = useState(subdomain || slugifyPageTitle(siteName));
  const [branch, setBranch] = useState('gh-pages');
  const [token, setToken] = useState('');
  const [deploying, setDeploying] = useState(false);
  const [deployError, setDeployError] = useState('');
  const [deployResult, setDeployResult] = useState<{
    provider: Provider;
    url?: string;
    repoUrl?: string;
    filesUploaded: number;
  } | null>(null);

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setSelectedPageSlug('index');
      setProjectName(subdomain || slugifyPageTitle(siteName));
      setDeployError('');
      setDeployResult(null);
      apiRequest<{ providers: Record<Provider, boolean> }>('/api/deploy/status')
        .then((res) => setEnvStatus(res.providers))
        .catch(() => {});
    }
  }, [open, initialTab, subdomain, siteName]);

  const effectivePages = useMemo<SitePage[]>(() => {
    if (pages && pages.length > 0) return pages;
    return [{ id: 'home', slug: 'index', title: 'Home', isHome: true, showInNav: true, html, css }];
  }, [pages, html, css]);

  const activePage = effectivePages.find((p) => p.slug === selectedPageSlug) || effectivePages[0];

  const composed = useMemo(() => {
    return composePageDocument({
      siteName,
      pages: effectivePages,
      page: activePage,
      brandKit,
      sharedHeaderHtml,
      sharedFooterHtml,
      syncNav,
      mode: 'export',
    });
  }, [siteName, effectivePages, activePage, brandKit, sharedHeaderHtml, sharedFooterHtml, syncNav]);

  const standalone = useMemo(
    () => buildStandaloneHtml(
      effectivePages.length > 1 ? `${activePage.title} — ${siteName}` : siteName,
      composed.html,
      composed.css,
      brandKit,
    ),
    [effectivePages.length, activePage.title, siteName, composed.html, composed.css, brandKit],
  );
  const slug = slugifyPageTitle(siteName);

  if (!open) return null;

  const currentCode = tab === 'html' ? standalone : composed.css;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const handleDeploy = async (e: FormEvent) => {
    e.preventDefault();
    if (!siteId) {
      setDeployError('Save your site before deploying.');
      return;
    }
    setDeploying(true);
    setDeployError('');
    setDeployResult(null);
    try {
      const payload: Record<string, string> = {
        siteId,
        ...(provider === 'github' ? { repoName: projectName.trim(), branch: branch.trim() || 'gh-pages' } : { projectName: projectName.trim() }),
      };
      if (token.trim()) payload.token = token.trim();
      const res = await apiRequest<{
        provider: Provider;
        url?: string;
        repoUrl?: string;
        filesUploaded: number;
      }>(`/api/deploy/${provider}`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setDeployResult(res);
      setToken(''); // clear request-scoped token immediately from UI state
    } catch (err) {
      setDeployError(err instanceof Error ? err.message : 'Deployment failed.');
    } finally {
      setDeploying(false);
    }
  };

  const providerConfigured = envStatus[provider];

  return (
    <div
      className="fixed inset-0 z-50 bg-[#111318]/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Export and deploy ${siteName}`}
    >
      <div className="bg-white w-full max-w-3xl max-h-[88vh] rounded-xl border border-[#E4E7EC] flex flex-col overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E4E7EC] flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#111318]">
              Export &amp; Deploy
            </h2>
            <p className="text-xs text-[#525866] mt-0.5">
              {effectivePages.length} {effectivePages.length === 1 ? 'page' : 'pages'} ready for ZIP download or direct hosting push.
            </p>
          </div>
          <button
            type="button"
            aria-label="Close export modal"
            onClick={onClose}
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-[#525866] hover:bg-[#F1F3F5] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 py-3 border-b border-[#E4E7EC] flex flex-wrap items-center justify-between gap-3 bg-[#F8F9FA]">
          <div className="flex items-center gap-1 p-1 bg-[#E9ECEF] rounded-lg">
            <button
              type="button"
              onClick={() => setTab('html')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap ${
                tab === 'html' ? 'bg-white text-[#111318] shadow-xs' : 'text-[#525866]'
              }`}
            >
              HTML ({effectivePages.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('css')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap ${
                tab === 'css' ? 'bg-white text-[#111318] shadow-xs' : 'text-[#525866]'
              }`}
            >
              CSS
            </button>
            <button
              type="button"
              onClick={() => setTab('deploy')}
              className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap ${
                tab === 'deploy' ? 'bg-white text-[#1D4ED8] shadow-xs' : 'text-[#525866]'
              }`}
            >
              <Rocket className="w-3.5 h-3.5" />
              Direct Deploy
            </button>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {tab !== 'deploy' && effectivePages.length > 1 && (
              <select
                value={activePage.slug}
                onChange={(e) => setSelectedPageSlug(e.target.value)}
                aria-label="Choose page to inspect"
                className="px-2.5 py-1.5 text-xs bg-white border border-[#CBD2DC] rounded-lg focus:outline-none"
              >
                {effectivePages.map((p) => (
                  <option key={p.id} value={p.slug}>
                    {p.title} ({p.isHome ? 'index.html' : `${p.slug}.html`})
                  </option>
                ))}
              </select>
            )}
            {tab !== 'deploy' && (
              <>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#111318] bg-white border border-[#CBD2DC] hover:bg-[#F1F3F5] rounded-lg cursor-pointer whitespace-nowrap"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    tab === 'html'
                      ? downloadTextFile(standalone, `${activePage.isHome ? 'index' : activePage.slug}.html`, 'text/html;charset=utf-8')
                      : downloadTextFile(composed.css, 'styles.css', 'text/css;charset=utf-8')
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#111318] bg-white border border-[#CBD2DC] hover:bg-[#F1F3F5] rounded-lg cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  {tab === 'html' ? 'HTML' : 'CSS'}
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() =>
                void downloadSiteZip(siteName, html, css, {
                  pages: effectivePages,
                  brandKit,
                  sharedHeaderHtml,
                  sharedFooterHtml,
                  syncNav,
                })
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              Download ZIP
            </button>
          </div>
        </div>

        {tab !== 'deploy' ? (
          <div className="flex-1 overflow-auto bg-[#0F172A] p-4">
            <pre className="text-xs font-mono text-[#E2E8F0] whitespace-pre-wrap break-words leading-relaxed">
              {currentCode}
            </pre>
          </div>
        ) : (
          <form onSubmit={handleDeploy} className="flex-1 overflow-auto p-6 space-y-5">
            <div className="grid sm:grid-cols-3 gap-3">
              {(
                [
                  { id: 'netlify', label: 'Netlify', desc: 'Instant static deploy with netlify.toml' },
                  { id: 'vercel', label: 'Vercel', desc: 'Edge deploy with cleanUrls routing' },
                  { id: 'github', label: 'GitHub Pages', desc: 'Push pages directly to gh-pages branch' },
                ] as const
              ).map((item) => {
                const active = provider === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setProvider(item.id);
                      setDeployError('');
                      setDeployResult(null);
                    }}
                    className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                      active ? 'border-[#1D4ED8] bg-[#EFF6FF]/60' : 'border-[#E4E7EC] hover:border-[#CBD2DC]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#111318]">{item.label}</span>
                      {envStatus[item.id] && (
                        <span className="text-[10px] font-medium text-[#16A34A]">Ready</span>
                      )}
                    </div>
                    <p className="text-xs text-[#525866] mt-1">{item.desc}</p>
                  </button>
                );
              })}
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#111318] mb-1">
                  {provider === 'github' ? 'Repository name (or owner/repo)' : 'Project / site name'}
                </label>
                <input
                  type="text"
                  required
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder={slug}
                  className="w-full px-3 py-2 text-sm font-mono border border-[#CBD2DC] rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>

              {provider === 'github' && (
                <div>
                  <label className="block text-xs font-medium text-[#111318] mb-1">
                    Branch
                  </label>
                  <input
                    type="text"
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    placeholder="gh-pages"
                    className="w-full px-3 py-2 text-sm font-mono border border-[#CBD2DC] rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                  />
                </div>
              )}
            </div>

            {!providerConfigured ? (
              <div>
                <label className="block text-xs font-medium text-[#111318] mb-1">
                  One-time {provider === 'github' ? 'GitHub' : provider === 'netlify' ? 'Netlify' : 'Vercel'} access token
                </label>
                <input
                  type="password"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder={
                    provider === 'github'
                      ? 'ghp_... (repo scope)'
                      : 'Paste token — used only for this deploy request'
                  }
                  className="w-full px-3 py-2 text-sm font-mono border border-[#CBD2DC] rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                />
                <p className="text-[11px] text-[#6B7280] mt-1">
                  Sent over HTTPS strictly to deploy this site; never stored or logged. You can also configure{' '}
                  <span className="font-mono">
                    {provider === 'github' ? 'GITHUB_TOKEN' : provider === 'netlify' ? 'NETLIFY_AUTH_TOKEN' : 'VERCEL_TOKEN'}
                  </span>{' '}
                  in server environment variables.
                </p>
              </div>
            ) : (
              <p className="text-xs text-[#166534] bg-[#F0FDF4] border border-[#BBF7D0] rounded-lg px-3.5 py-2.5">
                Server credential configured for {provider}. Click Deploy to push all {effectivePages.length} pages now.
              </p>
            )}

            {deployError && (
              <p className="text-xs text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-3.5 py-2.5">
                {deployError}
              </p>
            )}

            {deployResult && (
              <div className="p-4 bg-[#F0FDF4] border border-[#BBF7D0] rounded-xl flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-2 text-xs text-[#166534]">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <strong>Deployed {deployResult.filesUploaded} files to {deployResult.provider}.</strong>
                    {deployResult.repoUrl && (
                      <div className="mt-0.5">
                        Repo:{' '}
                        <a href={deployResult.repoUrl} target="_blank" rel="noopener noreferrer" className="underline">
                          {deployResult.repoUrl}
                        </a>
                      </div>
                    )}
                  </div>
                </div>
                {deployResult.url && (
                  <a
                    href={deployResult.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-lg"
                  >
                    Open Live Site
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            )}

            <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#E4E7EC]">
              <p className="text-[11px] text-[#6B7280]">
                ZIP downloads already include <span className="font-mono">netlify.toml</span>, <span className="font-mono">vercel.json</span>, and a GitHub Pages workflow.
              </p>
              <button
                type="submit"
                disabled={deploying}
                className="inline-flex items-center gap-1.5 px-5 py-2 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
              >
                <Rocket className="w-4 h-4" />
                {deploying ? 'Deploying…' : `Deploy to ${provider === 'github' ? 'GitHub Pages' : provider === 'netlify' ? 'Netlify' : 'Vercel'}`}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
