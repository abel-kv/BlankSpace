/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { AdminPortal } from './components/AdminPortal.tsx';
import { AuthModal } from './components/AuthModal.tsx';
import { CaptureStudio } from './components/CaptureStudio.tsx';
import { DiscoverView } from './components/DiscoverView.tsx';
import { GrapesEditor } from './components/GrapesEditor.tsx';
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
  const [activeView, setActiveView] = useState<AppView>('discover');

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
            onRefreshCaptured={() => void loadAllTemplates()}
            onTemplateSaved={(tpl, openEditor) => void handleCaptureSaved(tpl, openEditor)}
          />
        )}
      </div>

      <footer className="border-t border-[#E4E7EC] bg-white mt-16">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#6B7280]">
          <span>BlankSpace · Visual website builder with GrapesJS &amp; DesignMirror-based section capture</span>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setActiveView('discover')}
              className="hover:text-[#111318] cursor-pointer"
            >
              Templates
            </button>
            <button
              type="button"
              onClick={() => setActiveView('capture')}
              className="hover:text-[#111318] cursor-pointer"
            >
              Extension Studio
            </button>
            <button
              type="button"
              onClick={() => setActiveView('sites')}
              className="hover:text-[#111318] cursor-pointer"
            >
              My Sites
            </button>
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
      />

      <ProfileModal
        open={profileOpen}
        user={user}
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
