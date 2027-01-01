/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { AboutContactView } from './components/AboutContactView.tsx';
import { AdminPortal } from './components/AdminPortal.tsx';
import { AuthModal } from './components/AuthModal.tsx';
import { CaptureStudio } from './components/CaptureStudio.tsx';
import { DiscoverView } from './components/DiscoverView.tsx';
import { GrapesEditor } from './components/GrapesEditor.tsx';
import { LandingView } from './components/LandingView.tsx';
import { ProfileModal } from './components/ProfileModal.tsx';
import { SitesView, type SiteListItem } from './components/SitesView.tsx';
import { TemplatePreviewModal } from './components/TemplatePreviewModal.tsx';
import { TopBar } from './components/TopBar.tsx';
import { apiRequest } from './lib/api.ts';
import {
  FEATURE_OPTIONS,
  type AppView,
  type Category,
  type RankedTemplate,
  type SiteRecord,
  type SiteVersionRecord,
  type TemplateRecord,
  type UserProfile,
} from './shared/types.ts';

export default function App() {
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(
    () => typeof window !== 'undefined' && /^\/admin\/?$/.test(window.location.pathname),
  );
  const [user, setUser] = useState<UserProfile | null>(null);
  const [activeView, setActiveView] = useState<AppView>('landing');

  useEffect(() => {
    const onPop = () => {
      setIsAdminRoute(/^\/admin\/?$/.test(window.location.pathname));
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const [categories, setCategories] = useState<Category[]>([]);
  const [templates, setTemplates] = useState<RankedTemplate[]>([]);
  const [allTemplates, setAllTemplates] = useState<RankedTemplate[]>([]);
  const [areaCounts, setAreaCounts] = useState<Record<string, number>>({});
  const [totalCount, setTotalCount] = useState(0);
  const [templatesLoading, setTemplatesLoading] = useState(true);

  const [workArea, setWorkArea] = useState('');
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);
  const [includeRelated, setIncludeRelated] = useState(false);
  const [search, setSearch] = useState('');
  const [aiOverrides, setAiOverrides] = useState<
    Record<string, { score: number; reason: string }>
  >({});
  const [aiSummary, setAiSummary] = useState<string | null>(null);

  const [sites, setSites] = useState<SiteListItem[]>([]);
  const [sitesLoading, setSitesLoading] = useState(false);

  const [previewTemplate, setPreviewTemplate] = useState<RankedTemplate | null>(null);
  const [creatingFromTemplate, setCreatingFromTemplate] = useState(false);
  const [pendingTemplate, setPendingTemplate] = useState<TemplateRecord | null>(null);

  const [editingSite, setEditingSite] = useState<SiteRecord | null>(null);
  const [editingVersions, setEditingVersions] = useState<SiteVersionRecord[]>([]);

  const [authOpen, setAuthOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [appNotice, setAppNotice] = useState<string | null>(null);

  const notify = useCallback((msg: string) => {
    setAppNotice(msg);
    setTimeout(() => setAppNotice(null), 3200);
  }, []);

  const loadTemplates = useCallback(async () => {
    setTemplatesLoading(true);
    try {
      const params = new URLSearchParams();
      if (workArea) params.set('workArea', workArea);
      if (selectedFeatures.length > 0) params.set('features', selectedFeatures.join(','));
      if (search.trim()) params.set('search', search.trim());
      if (includeRelated && workArea && selectedFeatures.length > 0) {
        params.set('includeRelated', 'true');
      }
      const res = await apiRequest<{
        templates: RankedTemplate[];
        areaCounts?: Record<string, number>;
        totalCount?: number;
      }>(`/api/templates?${params.toString()}`);
      setTemplates(res.templates);
      if (res.areaCounts) setAreaCounts(res.areaCounts);
      if (typeof res.totalCount === 'number') setTotalCount(res.totalCount);
    } catch {
      // keep previous state on transient error
    } finally {
      setTemplatesLoading(false);
    }
  }, [workArea, selectedFeatures, search, includeRelated]);

  const loadAllTemplates = useCallback(async () => {
    try {
      const res = await apiRequest<{
        templates: RankedTemplate[];
        areaCounts?: Record<string, number>;
        totalCount?: number;
      }>('/api/templates?scope=all');
      setAllTemplates(res.templates);
      if (res.areaCounts) setAreaCounts(res.areaCounts);
      if (typeof res.totalCount === 'number') setTotalCount(res.totalCount);
    } catch {
      // ignore
    }
  }, []);

  const loadCategories = useCallback(async () => {
    try {
      const res = await apiRequest<{ categories: Category[] }>('/api/categories');
      setCategories(res.categories);
    } catch {
      // ignore
    }
  }, []);

  const loadSites = useCallback(async () => {
    if (!user) {
      setSites([]);
      return;
    }
    setSitesLoading(true);
    try {
      const res = await apiRequest<{ sites: SiteListItem[] }>('/api/sites');
      setSites(res.sites);
    } catch {
      setSites([]);
    } finally {
      setSitesLoading(false);
    }
  }, [user]);

  // Initial session + catalog boot
  useEffect(() => {
    apiRequest<{ user: UserProfile | null }>('/api/auth/me')
      .then((res) => {
        if (res.user) {
          setUser(res.user);
          if (res.user.workArea) setWorkArea(res.user.workArea);
          if (res.user.requiredFeatures?.length) {
            setSelectedFeatures(res.user.requiredFeatures);
          }
        }
      })
      .catch(() => setUser(null));
    void loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    void loadTemplates();
  }, [loadTemplates, user?.id, user?.role]);

  useEffect(() => {
    void loadAllTemplates();
  }, [loadAllTemplates, user?.id, user?.role]);

  useEffect(() => {
    if (activeView !== 'capture') return;
    void loadAllTemplates();
    const onFocusOrVisible = () => {
      if (document.visibilityState === 'visible') {
        void loadAllTemplates();
      }
    };
    window.addEventListener('focus', onFocusOrVisible);
    document.addEventListener('visibilitychange', onFocusOrVisible);
    return () => {
      window.removeEventListener('focus', onFocusOrVisible);
      document.removeEventListener('visibilitychange', onFocusOrVisible);
    };
  }, [activeView, loadAllTemplates]);

  useEffect(() => {
    void loadSites();
  }, [loadSites]);

  const displayTemplates = useMemo(() => {
    const builtinOnly = templates.filter((tpl) => tpl.source !== 'captured');
    const keys = Object.keys(aiOverrides);
    if (keys.length === 0) return builtinOnly;
    const pool = (allTemplates.length > 0 ? allTemplates : templates).filter(
      (tpl) => tpl.source !== 'captured',
    );
    const matched = pool
      .filter((tpl) => Boolean(aiOverrides[tpl.id]))
      .map((tpl) => {
        const hit = aiOverrides[tpl.id];
        return {
          ...tpl,
          matchScore: Math.min(100, Math.round(hit.score)),
          aiReason: hit.reason,
        };
      })
      .sort((a, b) => b.matchScore - a.matchScore);
    return matched.length > 0 ? matched : builtinOnly;
  }, [templates, allTemplates, aiOverrides]);

  const capturedTemplates = useMemo(
    () => allTemplates.filter((tpl) => tpl.source === 'captured'),
    [allTemplates],
  );

  const landingTemplates = useMemo(
    () =>
      (allTemplates.length > 0 ? allTemplates : templates).filter(
        (tpl) => tpl.source !== 'captured',
      ),
    [allTemplates, templates],
  );

  const openSiteInEditor = useCallback(async (site: SiteRecord) => {
    try {
      const res = await apiRequest<{ site: SiteRecord; versions: SiteVersionRecord[] }>(
        `/api/sites/${site.id}`,
      );
      setEditingSite(res.site);
      setEditingVersions(res.versions);
      setActiveView('editor');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not load site.');
    }
  }, [notify]);

  const createSiteFromTemplate = useCallback(
    async (template: TemplateRecord) => {
      if (!user) {
        setPendingTemplate(template);
        setPreviewTemplate(null);
        setAuthOpen(true);
        return;
      }
      setCreatingFromTemplate(true);
      try {
        const res = await apiRequest<{ site: SiteRecord }>('/api/sites', {
          method: 'POST',
          body: JSON.stringify({
            templateId: template.id,
            name: template.name,
          }),
        });
        setPreviewTemplate(null);
        void loadSites();
        await openSiteInEditor(res.site);
      } catch (err) {
        notify(err instanceof Error ? err.message : 'Could not create site from template.');
      } finally {
        setCreatingFromTemplate(false);
      }
    },
    [user, loadSites, openSiteInEditor, notify],
  );

  const handleCreateBlankSite = async () => {
    if (!user) {
      setAuthOpen(true);
      return;
    }
    try {
      const res = await apiRequest<{ site: SiteRecord }>('/api/sites', {
        method: 'POST',
        body: JSON.stringify({ name: 'Untitled Site' }),
      });
      void loadSites();
      await openSiteInEditor(res.site);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not create site.');
    }
  };

  const handleAuthenticated = async (authedUser: UserProfile) => {
    setUser(authedUser);
    if (authedUser.workArea && !workArea) setWorkArea(authedUser.workArea);
    if (authedUser.requiredFeatures?.length && selectedFeatures.length === 0) {
      setSelectedFeatures(authedUser.requiredFeatures);
    }
    notify(`Signed in as ${authedUser.name}.`);

    if (pendingTemplate) {
      const tpl = pendingTemplate;
      setPendingTemplate(null);
      try {
        const res = await apiRequest<{ site: SiteRecord }>('/api/sites', {
          method: 'POST',
          body: JSON.stringify({ templateId: tpl.id, name: tpl.name }),
        });
        void loadSites();
        await openSiteInEditor(res.site);
      } catch {
        // leave user logged in on current screen
      }
    }
  };

  const handleToggleFeature = (feature: string) => {
    setAiOverrides({});
    setAiSummary(null);
    setSelectedFeatures((prev) =>
      prev.includes(feature) ? prev.filter((f) => f !== feature) : [...prev, feature],
    );
  };

  const handleApplyAiResults = (
    suggestedWorkArea: string,
    suggestedFeatures: string[],
    rankings: Array<{ templateId: string; score: number; reason: string }>,
  ) => {
    setIncludeRelated(false);
    if (suggestedWorkArea) setWorkArea(suggestedWorkArea);
    const validFeatures = suggestedFeatures.filter((f) =>
      FEATURE_OPTIONS.some((opt) => opt.toLowerCase() === f.trim().toLowerCase()),
    );
    setSelectedFeatures(
      validFeatures.map(
        (f) => FEATURE_OPTIONS.find((opt) => opt.toLowerCase() === f.trim().toLowerCase()) || f,
      ),
    );
    const map: Record<string, { score: number; reason: string }> = {};
    for (const r of rankings) {
      map[r.templateId] = { score: r.score, reason: r.reason };
    }
    setAiOverrides(map);
    setAiSummary(
      rankings.length > 0
        ? `Showing ${rankings.length} recommended template${rankings.length === 1 ? '' : 's'} for your description.`
        : null,
    );
  };

  const handleDeleteCaptured = async (tpl: RankedTemplate) => {
    try {
      await apiRequest(`/api/templates/${tpl.id}`, { method: 'DELETE' });
      await loadAllTemplates();
      notify(`Removed "${tpl.name}".`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not remove captured template.');
    }
  };

  const handleCaptureSaved = async (tpl: TemplateRecord, openEditor: boolean) => {
    void loadTemplates();
    void loadAllTemplates();
    if (openEditor) {
      await createSiteFromTemplate(tpl);
    } else {
      notify(`Saved "${tpl.name}" to your private library.`);
    }
  };

  const exitAdminPortal = useCallback(() => {
    window.history.pushState({}, '', '/');
    setIsAdminRoute(false);
    void loadTemplates();
    void loadAllTemplates();
    void loadCategories();
  }, [loadTemplates, loadAllTemplates, loadCategories]);

  if (isAdminRoute) {
    return <AdminPortal onExitToSite={exitAdminPortal} />;
  }

  if (activeView === 'editor' && editingSite) {
    return (
      <GrapesEditor
        site={editingSite}
        initialVersions={editingVersions}
        onBack={() => {
          setEditingSite(null);
          setActiveView('sites');
          void loadSites();
        }}
        onSiteUpdated={(updated) => {
          setEditingSite(updated);
          void loadSites();
        }}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] text-[#111318]">
      <TopBar
        activeView={activeView}
        user={user}
        onNavigate={(v) => setActiveView(v)}
        onOpenAuth={() => setAuthOpen(true)}
        onOpenProfile={() => setProfileOpen(true)}
      />

      <div className="flex-1">
        {activeView === 'landing' && (
          <LandingView
            templates={landingTemplates}
            areaCounts={areaCounts}
            totalCount={totalCount}
            loading={templatesLoading}
            onBrowseTemplates={(preset) => {
              setAiOverrides({});
              setAiSummary(null);
              setIncludeRelated(false);
              if (preset?.workArea !== undefined) {
                setWorkArea(preset.workArea);
              }
              if (preset?.features !== undefined) {
                setSelectedFeatures(preset.features);
              }
              setActiveView('discover');
            }}
            onCreateBlank={() => void handleCreateBlankSite()}
            onOpenCapture={() => setActiveView('capture')}
            onOpenSites={() => setActiveView('sites')}
            onPreviewTemplate={(tpl) => setPreviewTemplate(tpl)}
            onUseTemplate={(tpl) => void createSiteFromTemplate(tpl)}
          />
        )}

        {activeView === 'discover' && (
          <DiscoverView
            templates={displayTemplates}
            areaCounts={areaCounts}
            totalCount={totalCount}
            loading={templatesLoading}
            workArea={workArea}
            selectedFeatures={selectedFeatures}
            includeRelated={includeRelated}
            search={search}
            onWorkAreaChange={(area) => {
              setAiOverrides({});
              setAiSummary(null);
              setIncludeRelated(false);
              setWorkArea(area);
            }}
            onToggleFeature={handleToggleFeature}
            onToggleIncludeRelated={(value) => {
              setAiOverrides({});
              setAiSummary(null);
              setIncludeRelated(value);
            }}
            onClearFilters={() => {
              setWorkArea('');
              setSelectedFeatures([]);
              setIncludeRelated(false);
              setSearch('');
              setAiOverrides({});
              setAiSummary(null);
            }}
            onSearchChange={(q) => {
              if (q.trim()) {
                setAiOverrides({});
                setAiSummary(null);
              }
              setSearch(q);
            }}
            onPreview={(tpl) => setPreviewTemplate(tpl)}
            onUseTemplate={(tpl) => void createSiteFromTemplate(tpl)}
            onOpenCapture={() => setActiveView('capture')}
            onApplyAiResults={handleApplyAiResults}
            aiSummary={aiSummary}
            onClearAi={() => {
              setAiOverrides({});
              setAiSummary(null);
            }}
          />
        )}

        {activeView === 'sites' && (
          <SitesView
            user={user}
            sites={sites}
            loading={sitesLoading}
            onRequireAuth={() => setAuthOpen(true)}
            onCreateBlank={() => void handleCreateBlankSite()}
            onOpenEditor={(site) => void openSiteInEditor(site)}
            onSitesChanged={() => void loadSites()}
            onBrowseTemplates={() => setActiveView('discover')}
          />
        )}

        {activeView === 'capture' && (
          <CaptureStudio
            user={user}
            capturedTemplates={capturedTemplates}
            onRequireAuth={() => setAuthOpen(true)}
            onPreview={(tpl) => setPreviewTemplate(tpl)}
            onUseTemplate={(tpl) => void createSiteFromTemplate(tpl)}
            onDeleteCaptured={(tpl) => void handleDeleteCaptured(tpl)}
            onRefreshCaptured={() => void loadAllTemplates()}
            onTemplateSaved={(tpl, openEditor) => void handleCaptureSaved(tpl, openEditor)}
          />
        )}

        {activeView === 'about' && (
          <AboutContactView
            totalTemplates={totalCount || landingTemplates.length}
            onBrowseTemplates={() => setActiveView('discover')}
            onOpenCapture={() => setActiveView('capture')}
          />
        )}
      </div>

      <footer className="bg-[#0D1016] text-white border-t border-[#1E293B]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-14">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-10 border-b border-white/10">
            <div className="lg:col-span-5 space-y-3">
              <button
                type="button"
                onClick={() => setActiveView('landing')}
                className="font-display text-xl font-bold tracking-tight text-white hover:text-[#93C5FD] transition-colors cursor-pointer"
              >
                BlankSpace
              </button>
              <p className="text-sm text-[#94A3B8] leading-relaxed max-w-sm">
                Visual website builder powered by GrapesJS, DesignMirror section capture, global Brand Kits, and instant static hosting exports.
              </p>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] font-mono text-[#CBD5E1]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#34D399]" />
                {totalCount > 0 ? `${totalCount} templates ready` : 'Studio ready'}
              </div>
            </div>

            <div className="lg:col-span-2 space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#94A3B8]">
                Workspace
              </h3>
              <ul className="space-y-2 text-sm text-[#CBD5E1]">
                <li>
                  <button type="button" onClick={() => setActiveView('landing')} className="hover:text-white cursor-pointer">
                    Home
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => setActiveView('discover')} className="hover:text-white cursor-pointer">
                    Templates
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => setActiveView('sites')} className="hover:text-white cursor-pointer">
                    My Sites
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => setActiveView('capture')} className="hover:text-white cursor-pointer">
                    Capture Studio
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => setActiveView('about')} className="hover:text-white cursor-pointer">
                    About &amp; Contact
                  </button>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-3 space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#94A3B8]">
                Capabilities
              </h3>
              <ul className="space-y-2 text-sm text-[#94A3B8]">
                <li>GrapesJS Drag &amp; Drop Canvas</li>
                <li>DesignMirror Chrome Capture</li>
                <li>Global Brand Kit &amp; Themes</li>
                <li>GitHub Pages, Netlify &amp; Vercel</li>
              </ul>
            </div>

            <div className="lg:col-span-2 space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#94A3B8]">
                Start Building
              </h3>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => setActiveView('discover')}
                  className="px-3.5 py-2 text-xs font-semibold text-white rounded-lg text-center cursor-pointer hover:opacity-95 transition-opacity"
                  style={{ background: 'linear-gradient(135deg, #2563EB 0%, #4F46E5 100%)' }}
                >
                  Explore Templates
                </button>
                <button
                  type="button"
                  onClick={() => void handleCreateBlankSite()}
                  className="px-3.5 py-2 text-xs font-semibold text-[#E2E8F0] bg-white/10 hover:bg-white/15 border border-white/10 rounded-lg text-center cursor-pointer transition-colors"
                >
                  New Blank Site
                </button>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#64748B]">
            <span>© {new Date().getFullYear()} BlankSpace Studio</span>
            <span className="font-mono">HTML5 · CSS3 · GrapesJS · DesignMirror</span>
          </div>
        </div>
      </footer>

      {appNotice && (
        <div className="fixed bottom-5 right-5 z-50 bg-white border border-[#CBD2DC] text-[#111318] px-4 py-2.5 rounded-lg text-sm font-medium shadow-sm">
          {appNotice}
        </div>
      )}

      <TemplatePreviewModal
        template={previewTemplate}
        creating={creatingFromTemplate}
        onClose={() => setPreviewTemplate(null)}
        onUseTemplate={(tpl) => void createSiteFromTemplate(tpl)}
      />

      <AuthModal
        open={authOpen}
        defaultWorkArea={workArea || 'Small Business'}
        defaultFeatures={selectedFeatures.length > 0 ? selectedFeatures : ['Services', 'Contact Form']}
        onClose={() => {
          setAuthOpen(false);
          setPendingTemplate(null);
        }}
        onAuthenticated={(u) => void handleAuthenticated(u)}
        onAdminAuthenticated={() => {
          setAuthOpen(false);
          setPendingTemplate(null);
          window.history.pushState({}, '', '/admin');
          setIsAdminRoute(true);
        }}
      />

      <ProfileModal
        open={profileOpen}
        user={user}
        sitesCount={sites.length}
        publishedCount={sites.filter((s) => s.status === 'published').length}
        capturedCount={capturedTemplates.length}
        onNavigate={(view) => setActiveView(view)}
        onClose={() => setProfileOpen(false)}
        onUpdated={(u) => {
          setUser(u);
          notify('Profile updated.');
        }}
        onSignedOut={() => {
          setUser(null);
          setSites([]);
          setEditingSite(null);
          if (activeView === 'editor') setActiveView('discover');
          notify('Signed out.');
        }}
      />
    </div>
  );
}
