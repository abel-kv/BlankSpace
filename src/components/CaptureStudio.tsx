import {
  CheckCircle2,
  Download,
  Eye,
  Globe,
  Palette,
  RefreshCw,
  ScanSearch,
  ShieldCheck,
  Trash2,
  Wand2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { apiRequest } from '../lib/api.ts';
import { CAPTURE_SAMPLES } from '../lib/captureSamples.ts';
import { extractDesignFromMarkup } from '../lib/designExtractor.ts';
import { buildStandaloneHtml, downloadExtensionBundle } from '../lib/exportSite.ts';
import { TemplateThumb } from './TemplateThumb.tsx';
import type {
  DesignExtractionResult,
  RankedTemplate,
  TemplateRecord,
  UserProfile,
} from '../shared/types.ts';

interface CaptureStudioProps {
  user: UserProfile | null;
  capturedTemplates: RankedTemplate[];
  onRequireAuth: () => void;
  onPreview: (tpl: RankedTemplate) => void;
  onUseTemplate: (tpl: RankedTemplate) => void;
  onDeleteCaptured: (tpl: RankedTemplate) => void;
  onRefreshCaptured: () => void;
  onTemplateSaved: (tpl: TemplateRecord, openEditor: boolean) => void;
}

export function CaptureStudio({
  user,
  capturedTemplates,
  onRequireAuth,
  onPreview,
  onUseTemplate,
  onDeleteCaptured,
  onRefreshCaptured,
  onTemplateSaved,
}: CaptureStudioProps) {
  const [sourceMode, setSourceMode] = useState<'sample' | 'url' | 'paste'>('sample');
  const [selectedSampleId, setSelectedSampleId] = useState(CAPTURE_SAMPLES[0].id);
  const [targetUrl, setTargetUrl] = useState('https://');
  const [fetchingUrl, setFetchingUrl] = useState(false);
  const [customUrl, setCustomUrl] = useState('https://example.com/landing');
  const [customHtml, setCustomHtml] = useState(CAPTURE_SAMPLES[0].html);
  const [customCss, setCustomCss] = useState(CAPTURE_SAMPLES[0].css);

  const [extraction, setExtraction] = useState<DesignExtractionResult | null>(null);
  const [selectedSectionId, setSelectedSectionId] = useState<string>('');
  const [replacePlaceholders, setReplacePlaceholders] = useState(true);
  const [permissionConfirmed, setPermissionConfirmed] = useState(false);
  const [captureName, setCaptureName] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [savedResult, setSavedResult] = useState<{
    template: TemplateRecord;
    removedScripts: number;
    removedHandlers: number;
    strippedFormValues: number;
  } | null>(null);
  const [downloadingExt, setDownloadingExt] = useState(false);
  const [savingTheme, setSavingTheme] = useState(false);
  const [themeSavedMsg, setThemeSavedMsg] = useState('');

  const activeSample = useMemo(
    () => CAPTURE_SAMPLES.find((s) => s.id === selectedSampleId) ?? CAPTURE_SAMPLES[0],
    [selectedSampleId],
  );

  const activeSource = useMemo(() => {
    if (sourceMode === 'sample') {
      return {
        name: activeSample.name,
        url: activeSample.url,
        html: activeSample.html,
        css: activeSample.css,
      };
    }
    return {
      name: captureName || (sourceMode === 'url' ? 'Website URL Capture' : 'Custom Pasted Markup'),
      url: customUrl || 'https://custom-reference.local',
      html: customHtml,
      css: customCss,
    };
  }, [sourceMode, activeSample, customUrl, customHtml, customCss, captureName]);

  const handleFetchUrl = async () => {
    setError('');
    setSavedResult(null);
    const trimmed = targetUrl.trim();
    if (!trimmed || trimmed === 'https://' || trimmed === 'http://') {
      setError('Enter a valid website URL (e.g. https://example.com).');
      return;
    }
    setFetchingUrl(true);
    try {
      const res = await apiRequest<{
        title: string;
        url: string;
        html: string;
        css: string;
      }>('/api/extension/fetch-url', {
        method: 'POST',
        body: JSON.stringify({ url: trimmed }),
      });
      setCustomUrl(res.url);
      setCustomHtml(res.html);
      setCustomCss(res.css);
      const result = extractDesignFromMarkup(res.title, res.url, res.html, res.css);
      setExtraction(result);
      setSelectedSectionId(result.sections[0]?.id ?? '');
      setCaptureName(`${res.title} Capture`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not fetch website URL.');
    } finally {
      setFetchingUrl(false);
    }
  };

  // E1: Only analyze when the user explicitly clicks the button
  const handleAnalyze = () => {
    if (sourceMode === 'url') {
      void handleFetchUrl();
      return;
    }
    setError('');
    setSavedResult(null);
    if (!activeSource.html.trim()) {
      setError('Provide HTML markup before analysing.');
      return;
    }
    const result = extractDesignFromMarkup(
      activeSource.name,
      activeSource.url,
      activeSource.html,
      activeSource.css,
    );
    setExtraction(result);
    const first = result.sections[0];
    setSelectedSectionId(first?.id || '');
    setCaptureName(first ? `${first.label} Capture` : `${activeSource.name} Capture`);
  };

  const selectedSection = extraction?.sections.find((s) => s.id === selectedSectionId) ?? null;

  const previewSrcDoc = useMemo(() => {
    const html = selectedSection ? selectedSection.html : activeSource.html;
    const css = selectedSection ? selectedSection.css : activeSource.css;
    return buildStandaloneHtml(activeSource.name, html, css);
  }, [activeSource, selectedSection]);

  const handleSaveToLibrary = async (openInEditor: boolean) => {
    if (!user) {
      onRequireAuth();
      return;
    }
    if (!extraction || !selectedSection) {
      setError('Analyse the page and pick a section first.');
      return;
    }
    if (!permissionConfirmed) {
      setError('Confirm that you have permission to reuse this layout reference.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const res = await apiRequest<{
        template: TemplateRecord;
        sanitizationSummary: {
          removedScripts: number;
          removedHandlers: number;
          strippedFormValues: number;
        };
      }>('/api/extension/capture', {
        method: 'POST',
        body: JSON.stringify({
          name: captureName.trim() || `${selectedSection.label} Capture`,
          sourceUrl: extraction.sourceUrl,
          html: selectedSection.html,
          css: selectedSection.css,
          replacePlaceholders,
          permissionConfirmed,
          accentColor: extraction.palette[2]?.hex || '#1D4ED8',
          fontPairing: extraction.fonts.slice(0, 2).join(' + '),
          tags: ['Captured Section', ...extraction.components.slice(0, 3).map((c) => c.name)],
        }),
      });
      setSavedResult({
        template: res.template,
        ...res.sanitizationSummary,
      });
      onTemplateSaved(res.template, openInEditor);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save captured section.');
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadExtension = async () => {
    setDownloadingExt(true);
    try {
      await downloadExtensionBundle(window.location.origin);
    } finally {
      setDownloadingExt(false);
    }
  };

  const handleSaveAsTheme = async () => {
    if (!user) {
      onRequireAuth();
      return;
    }
    if (!extraction) return;
    setSavingTheme(true);
    setThemeSavedMsg('');
    setError('');
    try {
      const hexOf = (role: string, fallback: string) =>
        extraction.palette.find((c) => c.role.toLowerCase().includes(role))?.hex || fallback;
      const primary = hexOf('accent', extraction.palette[2]?.hex || extraction.palette[0]?.hex || '#1D4ED8');
      const surface = hexOf('background', hexOf('surface', '#FFFFFF'));
      const ink = hexOf('text', '#111318');
      const secondary = extraction.palette[1]?.hex || '#0F172A';
      const headingFont = (extraction.fonts[0] || 'Bricolage Grotesque').replace(/['"]/g, '').split(',')[0].trim();
      const bodyFont = (extraction.fonts[1] || extraction.fonts[0] || 'DM Sans').replace(/['"]/g, '').split(',')[0].trim();

      await apiRequest('/api/themes', {
        method: 'POST',
        body: JSON.stringify({
          name: `${extraction.sourceName} Theme`.slice(0, 56),
          source: 'captured',
          primary,
          secondary,
          surface,
          ink,
          muted: '#525866',
          headingFont,
          bodyFont,
        }),
      });
      setThemeSavedMsg('Saved to Brand Kit! Open any site editor and pick it under Brand > Theme Swapper.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save theme preset.');
    } finally {
      setSavingTheme(false);
    }
  };

  return (
    <main className="max-w-[1320px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div
        className="flex flex-col md:flex-row md:items-end justify-between gap-6 p-6 sm:p-8 rounded-2xl border border-[#DCE3EE]"
        style={{
          background:
            'linear-gradient(135deg, #EEF4FF 0%, #FFFFFF 55%, #ECFDF5 100%)',
        }}
      >
        <div className="space-y-2 max-w-2xl">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/85 border border-[#DBEAFE] text-xs font-semibold text-[#1D4ED8]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
            Chrome Extension Capture Studio
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111318]">
            Extract design tokens and convert sections into GrapesJS templates
          </h1>
          <p className="text-sm sm:text-base text-[#525866] leading-relaxed">
            Built on the DesignMirror analysis approach (MIT licensed). Runs only when you click Analyse, strips scripts, inline handlers, and form input values server-side, and optionally replaces copy and images with editable placeholders.
          </p>
        </div>

        <button
          type="button"
          disabled={downloadingExt}
          onClick={() => void handleDownloadExtension()}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white rounded-lg whitespace-nowrap shrink-0 cursor-pointer shadow-md hover:opacity-95 transition-all"
          style={{
            background: 'linear-gradient(135deg, #1D4ED8 0%, #4F46E5 100%)',
          }}
        >
          <Download className="w-4 h-4" />
          {downloadingExt ? 'Preparing ZIP…' : 'Download MV3 Extension'}
        </button>
      </div>

      {/* Interactive 3-Step Visual Pipeline Bar */}
      <div className="grid sm:grid-cols-3 gap-3">
        {[
          {
            step: '01',
            title: 'Pick or Paste Source',
            desc: 'Use the Chrome extension on any live page or paste HTML/CSS below.',
            active: true,
            color: '#1D4ED8',
          },
          {
            step: '02',
            title: 'Extract & Sanitize DNA',
            desc: 'Strips scripts & handlers while extracting palette, fonts & components.',
            active: Boolean(extraction),
            color: '#7C3AED',
          },
          {
            step: '03',
            title: 'Save & Edit in Studio',
            desc: 'Stores privately in your library ready for GrapesJS visual editing.',
            active: Boolean(savedResult) || capturedTemplates.length > 0,
            color: '#059669',
          },
        ].map((item) => (
          <div
            key={item.step}
            className={`p-4 rounded-xl border transition-colors ${
              item.active
                ? 'bg-white border-[#CBD2DC] shadow-xs'
                : 'bg-[#FAFBFD] border-[#E4E7EC]'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-1">
              <span
                className="font-mono text-xs font-bold"
                style={{ color: item.color }}
              >
                STEP {item.step}
              </span>
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: item.active ? item.color : '#CBD2DC' }}
              />
            </div>
            <div className="font-display text-sm font-bold text-[#111318]">{item.title}</div>
            <p className="text-xs text-[#525866] mt-0.5 leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>

      {/* Captured Templates Library */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#111318]">
              Your Captured Templates
            </h2>
            <p className="text-xs text-[#6B7280] mt-0.5">
              Sections captured via the Chrome extension or Capture Studio, privately linked to your account.
            </p>
          </div>
          {user && (
            <button
              type="button"
              onClick={onRefreshCaptured}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#111318] bg-white border border-[#CBD2DC] hover:bg-[#F1F3F5] rounded-lg cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Refresh
            </button>
          )}
        </div>

        {!user ? (
          <div className="bg-white border border-[#E4E7EC] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm text-[#525866]">
              Sign in to view and edit templates captured with the Chrome extension.
            </p>
            <button
              type="button"
              onClick={onRequireAuth}
              className="px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg whitespace-nowrap cursor-pointer"
            >
              Sign in
            </button>
          </div>
        ) : capturedTemplates.length === 0 ? (
          <div className="bg-white border border-dashed border-[#CBD2DC] rounded-xl p-6 text-sm text-[#6B7280]">
            No captured templates yet. Use the Chrome extension or Step 1 below to capture a section.
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {capturedTemplates.map((tpl) => (
              <article
                key={tpl.id}
                className="group bg-white border border-[#E4E7EC] hover:border-[#93C5FD] rounded-xl overflow-hidden flex flex-col transition-all hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-24px_rgba(17,19,24,0.22)]"
              >
                <button
                  type="button"
                  onClick={() => onPreview(tpl)}
                  className="block text-left w-full cursor-pointer relative overflow-hidden"
                  aria-label={`Preview ${tpl.name}`}
                >
                  <div className="bg-[#FAFBFD] border-b border-[#E4E7EC] px-3 py-1.5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-[#E4E7EC] group-hover:bg-[#F87171] transition-colors" />
                      <span className="w-2 h-2 rounded-full bg-[#E4E7EC] group-hover:bg-[#FBBF24] transition-colors" />
                      <span className="w-2 h-2 rounded-full bg-[#E4E7EC] group-hover:bg-[#34D399] transition-colors" />
                    </div>
                    <span className="font-mono text-[10px] text-[#6B7280] truncate">
                      captured-section.html
                    </span>
                  </div>
                  <TemplateThumb title={tpl.name} html={tpl.html} css={tpl.css} />
                </button>
                <div className="p-4 flex-1 flex flex-col">
                  <h3 className="font-display text-base font-semibold text-[#111318] truncate">
                    {tpl.name}
                  </h3>
                  <p className="text-xs text-[#6B7280] mt-1 truncate">
                    {tpl.audience || 'Private Capture'}
                  </p>
                  <div className="mt-auto pt-4 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onUseTemplate(tpl)}
                      className="flex-1 px-3 py-2 text-xs font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer"
                    >
                      Edit Template
                    </button>
                    <button
                      type="button"
                      onClick={() => onPreview(tpl)}
                      className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-[#111318] bg-white border border-[#CBD2DC] hover:bg-[#F1F3F5] rounded-lg transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Preview
                    </button>
                    <button
                      type="button"
                      title="Remove captured template"
                      aria-label={`Remove ${tpl.name}`}
                      onClick={() => onDeleteCaptured(tpl)}
                      className="inline-flex items-center justify-center p-2 text-xs font-medium text-[#B91C1C] bg-white border border-[#FECACA] hover:bg-[#FEF2F2] rounded-lg transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Step 1: Source Picker & Explicit User Trigger (E1) */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-white border border-[#E4E7EC] rounded-xl p-5 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-[#111318]">
              01. Choose source page
            </h2>
            <div className="flex items-center gap-1 p-1 bg-[#F1F3F5] rounded-lg">
              <button
                type="button"
                onClick={() => {
                  setSourceMode('sample');
                  setExtraction(null);
                  setSavedResult(null);
                }}
                className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  sourceMode === 'sample' ? 'bg-white text-[#111318] shadow-xs' : 'text-[#525866]'
                }`}
              >
                Sample
              </button>
              <button
                type="button"
                onClick={() => {
                  setSourceMode('url');
                  setCustomHtml('');
                  setCustomCss('');
                  setExtraction(null);
                  setSavedResult(null);
                }}
                className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  sourceMode === 'url' ? 'bg-white text-[#111318] shadow-xs' : 'text-[#525866]'
                }`}
              >
                Website URL
              </button>
              <button
                type="button"
                onClick={() => {
                  setSourceMode('paste');
                  setExtraction(null);
                  setSavedResult(null);
                }}
                className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  sourceMode === 'paste' ? 'bg-white text-[#111318] shadow-xs' : 'text-[#525866]'
                }`}
              >
                Paste HTML
              </button>
            </div>
          </div>

          {sourceMode === 'sample' ? (
            <div className="space-y-2.5">
              {CAPTURE_SAMPLES.map((sample) => {
                const active = sample.id === selectedSampleId;
                return (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => {
                      setSelectedSampleId(sample.id);
                      setExtraction(null);
                      setSavedResult(null);
                    }}
                    className={`w-full text-left p-3.5 rounded-lg border transition-colors cursor-pointer ${
                      active
                        ? 'border-[#1D4ED8] bg-[#EFF6FF]/60'
                        : 'border-[#E4E7EC] hover:border-[#CBD2DC] bg-white'
                    }`}
                  >
                    <div className="text-sm font-semibold text-[#111318]">{sample.name}</div>
                    <div className="text-xs text-[#525866] mt-0.5">{sample.description}</div>
                    <div className="text-[11px] font-mono text-[#6B7280] mt-1 truncate">
                      {sample.url}
                    </div>
                  </button>
                );
              })}
            </div>
          ) : sourceMode === 'url' ? (
            <div className="space-y-3">
              <div>
                <label htmlFor="capture-target-url" className="block text-xs font-medium text-[#111318] mb-1">
                  Enter website URL to extract template
                </label>
                <div className="flex gap-2">
                  <input
                    id="capture-target-url"
                    type="url"
                    value={targetUrl}
                    onChange={(e) => setTargetUrl(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        void handleFetchUrl();
                      }
                    }}
                    placeholder="https://example.com"
                    className="flex-1 px-3 py-2 text-xs font-mono border border-[#CBD2DC] rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={fetchingUrl}
                    onClick={() => void handleFetchUrl()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 rounded-lg whitespace-nowrap cursor-pointer"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    {fetchingUrl ? 'Fetching…' : 'Fetch'}
                  </button>
                </div>
                <p className="text-[11px] text-[#6B7280] mt-1.5">
                  Fetches public HTML &amp; stylesheets, strips scripts/handlers, and extracts design tokens.
                </p>
              </div>
              {extraction && (
                <div className="p-3 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-xs text-[#065F46]">
                  Extracted <strong>{captureName || extraction.sourceUrl}</strong> ({extraction.sections.length} section{extraction.sections.length === 1 ? '' : 's'}). Review Step 02 &amp; save in Step 03.
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-[#111318] mb-1">
                  Reference URL (optional)
                </label>
                <input
                  type="url"
                  value={customUrl}
                  onChange={(e) => setCustomUrl(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono border border-[#CBD2DC] rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#111318] mb-1">
                  HTML markup
                </label>
                <textarea
                  rows={6}
                  value={customHtml}
                  onChange={(e) => setCustomHtml(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono border border-[#CBD2DC] rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#111318] mb-1">
                  CSS stylesheet
                </label>
                <textarea
                  rows={4}
                  value={customCss}
                  onChange={(e) => setCustomCss(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono border border-[#CBD2DC] rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={handleAnalyze}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer"
          >
            <ScanSearch className="w-4 h-4" />
            Analyse Page
          </button>

          <p className="text-xs text-[#6B7280] flex items-start gap-2 leading-relaxed">
            <ShieldCheck className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
            Nothing is inspected until you click Analyse Page. Scripts, inline handlers, and input values are removed automatically.
          </p>
        </div>

        {/* Live Sandboxed Preview & Section Picker (E5) */}
        <div className="lg:col-span-7 bg-white border border-[#E4E7EC] rounded-xl overflow-hidden flex flex-col">
          <div className="px-5 py-3.5 border-b border-[#E4E7EC] flex flex-wrap items-center justify-between gap-2 bg-[#F8F9FA]">
            <span className="text-sm font-semibold text-[#111318]">
              {selectedSection ? `Selected section: ${selectedSection.label}` : 'Reference page preview'}
            </span>
            <span className="text-xs text-[#6B7280] font-mono truncate max-w-[260px]">
              {activeSource.url}
            </span>
          </div>
          <div className="h-[420px] bg-[#E9ECEF] p-3">
            <iframe
              title="Reference preview"
              srcDoc={previewSrcDoc}
              sandbox=""
              className="w-full h-full bg-white rounded-md border border-[#CBD2DC]"
            />
          </div>
        </div>
      </div>

      {/* Extracted Tokens, Components, Effects & Save Controls (E2–E8) */}
      {extraction && (
        <div className="space-y-6">
          <div className="grid md:grid-cols-3 gap-6">
            {/* E2: Palette, Fonts & Spacing */}
            <div className="bg-white border border-[#E4E7EC] rounded-xl p-5 space-y-4">
              <h3 className="font-display text-base font-semibold text-[#111318]">
                02. Colors &amp; Typography
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {extraction.palette.map((c) => (
                  <div
                    key={c.hex}
                    className="flex items-center gap-2.5 p-2 rounded-lg border border-[#F1F3F5]"
                  >
                    <span
                      className="w-7 h-7 rounded-md border border-[#E4E7EC] shrink-0"
                      style={{ backgroundColor: c.hex }}
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-mono text-[#111318]">{c.hex}</div>
                      <div className="text-[11px] text-[#6B7280] truncate">{c.role}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="pt-3 border-t border-[#E4E7EC] space-y-2.5">
                <div className="text-xs font-medium text-[#111318]">
                  Fonts: <span className="font-normal text-[#525866]">{extraction.fonts.join(', ')}</span>
                </div>
                <div className="text-xs text-[#525866] font-mono">
                  Spacing: {extraction.spacingScale.slice(0, 7).join(' · ')}
                </div>
                <button
                  type="button"
                  disabled={savingTheme}
                  onClick={() => void handleSaveAsTheme()}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] rounded-lg cursor-pointer disabled:opacity-60"
                >
                  <Palette className="w-3.5 h-3.5" />
                  {savingTheme ? 'Saving theme…' : 'Save as Theme Preset'}
                </button>
                {themeSavedMsg && (
                  <p className="text-[11px] text-[#166534] leading-snug">{themeSavedMsg}</p>
                )}
              </div>
            </div>

            {/* E3 & Type Scale */}
            <div className="bg-white border border-[#E4E7EC] rounded-xl p-5 space-y-4">
              <h3 className="font-display text-base font-semibold text-[#111318]">
                03. Type Scale &amp; Components
              </h3>
              <div className="divide-y divide-[#F1F3F5] text-xs">
                {extraction.typeScale.map((t) => (
                  <div key={t.tag} className="flex items-center justify-between py-1.5">
                    <span className="font-mono font-medium text-[#111318]">{t.tag}</span>
                    <span className="text-[#525866] tabular-nums">
                      {t.size} · weight {t.weight}
                    </span>
                  </div>
                ))}
              </div>
              <div className="pt-3 border-t border-[#E4E7EC] space-y-1.5">
                <div className="text-xs font-medium text-[#111318]">Detected UI components</div>
                <div className="divide-y divide-[#F1F3F5] text-xs">
                  {extraction.components.map((comp) => (
                    <div key={comp.name} className="flex items-center justify-between py-1">
                      <span className="text-[#525866]">{comp.name}</span>
                      <span className="font-mono tabular-nums text-[#111318]">{comp.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* E4: Shadows, Radius, Hover & Security */}
            <div className="bg-white border border-[#E4E7EC] rounded-xl p-5 space-y-4">
              <h3 className="font-display text-base font-semibold text-[#111318]">
                04. Effects &amp; Sanitization
              </h3>
              <div className="space-y-2.5 text-xs">
                <div>
                  <span className="font-medium text-[#111318]">Corner radii: </span>
                  <span className="font-mono text-[#525866]">{extraction.effects.borderRadii.join(', ')}</span>
                </div>
                <div>
                  <span className="font-medium text-[#111318]">Transitions: </span>
                  <span className="font-mono text-[#525866]">{extraction.effects.transitions.join('; ')}</span>
                </div>
                <div>
                  <span className="font-medium text-[#111318]">Shadows: </span>
                  <span className="font-mono text-[#525866] break-words">{extraction.effects.boxShadows[0]}</span>
                </div>
                <div>
                  <span className="font-medium text-[#111318]">Hover rules: </span>
                  <span className="font-mono text-[#525866] break-words">{extraction.effects.hoverStates[0]}</span>
                </div>
              </div>
              <div className="pt-3 border-t border-[#E4E7EC] space-y-1 text-xs">
                <div className="font-medium text-[#111318]">Pre-capture security scan</div>
                <p className="text-[#525866] tabular-nums">
                  {extraction.sanitizationSummary.removedScripts} scripts ·{' '}
                  {extraction.sanitizationSummary.removedHandlers} event handlers ·{' '}
                  {extraction.sanitizationSummary.strippedFormValues} form input values flagged for stripping
                </p>
              </div>
            </div>
          </div>

          {/* E5, E6, E7, E8: Pick Section & Convert to GrapesJS */}
          <div className="bg-white border border-[#E4E7EC] rounded-xl p-6 space-y-5">
            <h3 className="font-display text-lg font-semibold text-[#111318]">
              05. Pick a section &amp; save to your BlankSpace library
            </h3>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {extraction.sections.map((sec) => {
                const active = sec.id === selectedSectionId;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => {
                      setSelectedSectionId(sec.id);
                      setCaptureName(`${sec.label} Capture`);
                      setSavedResult(null);
                    }}
                    className={`text-left p-3.5 rounded-lg border transition-colors cursor-pointer ${
                      active
                        ? 'border-[#1D4ED8] bg-[#EFF6FF]/60'
                        : 'border-[#E4E7EC] hover:border-[#CBD2DC]'
                    }`}
                  >
                    <div className="text-xs font-mono text-[#6B7280]">&lt;{sec.tag}&gt;</div>
                    <div className="text-sm font-semibold text-[#111318] mt-0.5 truncate">
                      {sec.label}
                    </div>
                    <div className="text-xs text-[#525866] mt-1 line-clamp-2">
                      {sec.textSummary || 'Visual layout block'}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="grid md:grid-cols-2 gap-6 pt-4 border-t border-[#E4E7EC]">
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-[#111318] mb-1">
                    Template name in your library
                  </label>
                  <input
                    type="text"
                    value={captureName}
                    onChange={(e) => setCaptureName(e.target.value)}
                    placeholder="Hero Section Capture"
                    className="w-full px-3.5 py-2 text-sm border border-[#CBD2DC] rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                  />
                </div>
                <label className="flex items-start gap-2.5 text-sm text-[#111318] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={replacePlaceholders}
                    onChange={(e) => setReplacePlaceholders(e.target.checked)}
                    className="mt-1 accent-[#1D4ED8]"
                  />
                  <span>
                    Replace captured text, images, and logos with editable placeholders
                  </span>
                </label>
                <label className="flex items-start gap-2.5 text-sm text-[#525866] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={permissionConfirmed}
                    onChange={(e) => setPermissionConfirmed(e.target.checked)}
                    className="mt-1 accent-[#1D4ED8]"
                  />
                  <span>
                    I confirm I have permission to use this design as a private starting reference.
                  </span>
                </label>
              </div>

              <div className="flex flex-col justify-end gap-3">
                {error && (
                  <p className="text-sm text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-3 py-2">
                    {error}
                  </p>
                )}
                {savedResult && (
                  <div className="p-3 bg-[#F0FDF4] border border-[#BBF7D0] rounded-lg text-xs text-[#166534] flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <strong>Saved to private library:</strong> {savedResult.template.name}.
                      Server sanitized {savedResult.removedScripts} scripts,{' '}
                      {savedResult.removedHandlers} handlers, and {savedResult.strippedFormValues}{' '}
                      input values.
                    </div>
                  </div>
                )}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void handleSaveToLibrary(false)}
                    className="flex-1 px-4 py-2.5 text-sm font-medium text-[#111318] bg-[#F1F3F5] hover:bg-[#E4E7EC] disabled:opacity-60 rounded-lg cursor-pointer whitespace-nowrap"
                  >
                    Save to Library
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void handleSaveToLibrary(true)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 rounded-lg cursor-pointer whitespace-nowrap"
                  >
                    <Wand2 className="w-4 h-4" />
                    {saving ? 'Converting…' : 'Open in GrapesJS'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
