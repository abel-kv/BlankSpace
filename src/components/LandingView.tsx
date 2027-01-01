import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  Code2,
  Copy,
  Eye,
  EyeOff,
  Layers,
  Link2,
  Monitor,
  Palette,
  Plus,
  RotateCcw,
  ScanEye,
  Shuffle,
  Smartphone,
  Tablet,
  Trash2,
  Unlink2,
  Upload,
} from 'lucide-react';
import { EDITOR_BLOCKS } from '../shared/blocksLibrary.ts';
import {
  ELEMENT_CATEGORIES,
  ELEMENTS_CATALOG,
  type ElementCategoryId,
} from '../shared/elementsCatalog.ts';
import { BUILTIN_THEME_PRESETS } from '../shared/themePresets.ts';
import {
  FEATURE_OPTIONS,
  WORK_AREAS,
  type RankedTemplate,
  type TemplateRecord,
  type ThemePreset,
} from '../shared/types.ts';
import { TemplateThumb } from './TemplateThumb.tsx';

interface LandingViewProps {
  templates: RankedTemplate[];
  areaCounts: Record<string, number>;
  totalCount: number;
  loading: boolean;
  onBrowseTemplates: (preset?: { workArea?: string; features?: string[] }) => void;
  onCreateBlank: () => void;
  onOpenCapture: () => void;
  onOpenSites: () => void;
  onPreviewTemplate: (tpl: RankedTemplate) => void;
  onUseTemplate: (tpl: TemplateRecord) => void;
}

type ViewportMode = 'desktop' | 'tablet' | 'mobile';
type MiniPageId = 'home' | 'about' | 'contact';
type MiniSectionId = 'services' | 'pricing' | 'faq' | 'location';
type ChapterId = 'discover' | 'compose' | 'capture' | 'deploy';
type DeployTargetId = 'blankspace' | 'github' | 'netlify' | 'vercel' | 'zip';
type CornerStyle = 'sharp' | 'soft' | 'round';
type WorkbenchInspectorTab = 'style' | 'layers' | 'code';

function isDarkHex(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 < 145;
}

function getContrastText(bgHex: string): string {
  return isDarkHex(bgHex) ? '#FFFFFF' : '#111318';
}

function buildElementPreviewDoc(previewHtml: string): string {
  return `<!doctype html><html><head><meta charset="utf-8"><style>*{box-sizing:border-box}html,body{margin:0;padding:0;width:100%;height:100%;background:#fff;font-family:"DM Sans",-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;display:flex;align-items:center;justify-content:center;overflow:hidden}.stage{width:100%;padding:12px 14px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}img,svg{max-width:100%;height:auto}</style></head><body><div class="stage">${previewHtml}</div></body></html>`;
}

function useReveal<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -32px 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return { ref, visible };
}

const DEFAULT_MINI_SECTIONS: MiniSectionId[] = ['services', 'pricing'];

const MINI_SECTION_META: Record<MiniSectionId, { label: string; shortDesc: string }> = {
  services: { label: 'Services', shortDesc: '3-column grid' },
  pricing: { label: 'Pricing', shortDesc: 'Plan cards' },
  faq: { label: 'FAQ', shortDesc: 'Quick answers' },
  location: { label: 'Location', shortDesc: 'Address & hours' },
};

const CORNER_RADIUS_MAP: Record<CornerStyle, { card: string; button: string; label: string }> = {
  sharp: { card: '2px', button: '2px', label: 'Sharp' },
  soft: { card: '10px', button: '7px', label: 'Soft' },
  round: { card: '18px', button: '999px', label: 'Pill' },
};

const CAPTURE_SAMPLE_TOKENS = [
  { hex: '#1D4ED8', role: 'Primary Action', usage: 14 },
  { hex: '#111318', role: 'Display Ink', usage: 28 },
  { hex: '#525866', role: 'Body Muted', usage: 19 },
  { hex: '#F8F9FA', role: 'Page Canvas', usage: 6 },
  { hex: '#E4E7EC', role: 'Hairline Rule', usage: 22 },
  { hex: '#0F766E', role: 'Highlight Accent', usage: 4 },
];

const CAPTURE_TYPE_SCALE = [
  { tag: 'H1', size: '56px', weight: '700', sample: 'Design systems in one click' },
  { tag: 'H2', size: '34px', weight: '700', sample: 'Clean sanitized structure' },
  { tag: 'Body', size: '16px', weight: '400', sample: 'Readable measure tuned for desktop and mobile.' },
];

const DEPLOY_TARGETS: Array<{
  id: DeployTargetId;
  name: string;
  endpoint: string;
  summary: string;
  files: Array<{ name: string; size: string; note: string }>;
}> = [
  {
    id: 'blankspace',
    name: 'BlankSpace Hosting',
    endpoint: '/s/alder-studio',
    summary: 'Publish instantly to a sandboxed URL with CSP headers and one-click version rollback.',
    files: [
      { name: 'index.html', size: '14 KB', note: 'Home page · synced header & footer' },
      { name: 'about.html', size: '11 KB', note: 'About page · shared Brand Kit CSS' },
      { name: 'contact.html', size: '12 KB', note: 'Contact form · validated fields' },
      { name: 'snapshot.json', size: '4 KB', note: 'Version restore point' },
    ],
  },
  {
    id: 'github',
    name: 'GitHub Pages',
    endpoint: 'gh-pages branch',
    summary: 'Creates or updates your gh-pages branch directly through the GitHub REST API.',
    files: [
      { name: 'index.html', size: '14 KB', note: 'Root entry with framework CDN' },
      { name: 'about.html', size: '11 KB', note: 'Multi-page links rewritten' },
      { name: 'styles.css', size: '6 KB', note: 'Scoped Brand Kit tokens' },
      { name: '.nojekyll', size: '0 KB', note: 'Direct static asset serving' },
    ],
  },
  {
    id: 'netlify',
    name: 'Netlify',
    endpoint: 'netlify.toml',
    summary: 'Exports static HTML with routing rules ready for instant edge deploys.',
    files: [
      { name: 'index.html', size: '14 KB', note: 'Semantic HTML5 output' },
      { name: 'about.html', size: '11 KB', note: 'Relative multi-page links' },
      { name: 'styles.css', size: '6 KB', note: 'Extracted page & theme rules' },
      { name: 'netlify.toml', size: '1 KB', note: 'Publish directory & headers' },
    ],
  },
  {
    id: 'vercel',
    name: 'Vercel',
    endpoint: 'vercel.json',
    summary: 'Ships static files and cleanUrls configuration with zero build step required.',
    files: [
      { name: 'index.html', size: '14 KB', note: 'Production HTML + Google Fonts' },
      { name: 'about.html', size: '11 KB', note: 'Shared header & footer intact' },
      { name: 'styles.css', size: '6 KB', note: 'Global palette & spacing scale' },
      { name: 'vercel.json', size: '1 KB', note: 'cleanUrls & security policy' },
    ],
  },
  {
    id: 'zip',
    name: 'ZIP Export',
    endpoint: 'site-export.zip',
    summary: 'Download clean standalone or multi-page files with zero platform lock-in.',
    files: [
      { name: 'index.html', size: '14 KB', note: 'Standalone or multi-file mode' },
      { name: 'about.html', size: '11 KB', note: 'Optional individual page HTML' },
      { name: 'styles.css', size: '6 KB', note: 'Readable formatted stylesheet' },
      { name: 'README.txt', size: '1 KB', note: 'Local preview & deploy guide' },
    ],
  },
];

const FEATURED_ELEMENT_CATEGORIES: ElementCategoryId[] = [
  'text',
  'image',
  'button',
  'bookings',
  'form-contact',
  'video-music',
  'gallery',
  'embed',
];

const PRESET_FONT_LINK =
  'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=DM+Serif+Display&family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Inter:wght@400;500;600&family=Outfit:wght@600;700&family=Playfair+Display:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600&family=Space+Grotesk:wght@600;700&display=swap';

export function LandingView({
  templates,
  areaCounts,
  totalCount,
  loading,
  onBrowseTemplates,
  onCreateBlank,
  onOpenCapture,
  onOpenSites,
  onPreviewTemplate,
  onUseTemplate,
}: LandingViewProps) {
  useEffect(() => {
    const id = 'blankspace-landing-theme-fonts';
    if (document.getElementById(id)) return;
    const link = document.createElement('link');
    link.id = id;
    link.rel = 'stylesheet';
    link.href = PRESET_FONT_LINK;
    document.head.appendChild(link);
  }, []);

  // Scroll-reveal sections
  const workflowReveal = useReveal<HTMLElement>();
  const showcaseReveal = useReveal<HTMLElement>();
  const brandKitReveal = useReveal<HTMLElement>();

  // Interactive Hero Mini-Studio state
  const [activeTheme, setActiveTheme] = useState<ThemePreset>(BUILTIN_THEME_PRESETS[0]);
  const [viewport, setViewport] = useState<ViewportMode>('desktop');
  const [miniPage, setMiniPage] = useState<MiniPageId>('home');
  const [cornerStyle, setCornerStyle] = useState<CornerStyle>('soft');
  const [miniBrand, setMiniBrand] = useState('Alder Studio');
  const [miniHeadline, setMiniHeadline] = useState('Thoughtful spaces built to last.');
  const [miniSections, setMiniSections] = useState<MiniSectionId[]>(DEFAULT_MINI_SECTIONS);
  const [selectedLayer, setSelectedLayer] = useState<'h1' | 'services' | 'pricing' | 'header' | null>('h1');
  const [inspectorTab, setInspectorTab] = useState<WorkbenchInspectorTab>('style');
  const [copiedCode, setCopiedCode] = useState(false);
  const [editingHeadline, setEditingHeadline] = useState(false);
  const [themeBanner, setThemeBanner] = useState<string | null>(null);
  const heroWorkbenchRef = useRef<HTMLDivElement | null>(null);

  // Interactive Workflow Chapter state
  const [activeChapter, setActiveChapter] = useState<ChapterId>('discover');
  const [finderArea, setFinderArea] = useState<string>('Small Business');
  const [finderFeatures, setFinderFeatures] = useState<string[]>(['Services', 'Contact Form']);
  const [activeElemCategory, setActiveElemCategory] = useState<ElementCategoryId>('form-contact');
  const [selectedElemId, setSelectedElemId] = useState<string | null>(null);
  const [captureView, setCaptureView] = useState<'tokens' | 'type' | 'code'>('tokens');
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [deployTarget, setDeployTarget] = useState<DeployTargetId>('github');
  const [syncHeaderFooter, setSyncHeaderFooter] = useState(true);

  // Live Template Catalog Showcase state
  const [showcaseArea, setShowcaseArea] = useState<string>('All');

  const displayTotal = totalCount > 0 ? totalCount : templates.length;
  const activeWorkAreaCount = Object.keys(areaCounts).length || WORK_AREAS.length;

  const isDarkTheme = isDarkHex(activeTheme.surface);
  const cardBg = isDarkTheme ? 'rgba(255,255,255,0.05)' : '#FFFFFF';
  const borderCol = isDarkTheme ? 'rgba(255,255,255,0.14)' : 'rgba(17,19,24,0.10)';
  const onPrimary = getContrastText(activeTheme.primary);
  const radii = CORNER_RADIUS_MAP[cornerStyle];

  const toggleMiniSection = (id: MiniSectionId) => {
    setMiniSections((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id],
    );
  };

  const resetMiniStudio = () => {
    setActiveTheme(BUILTIN_THEME_PRESETS[0]);
    setViewport('desktop');
    setMiniPage('home');
    setCornerStyle('soft');
    setMiniBrand('Alder Studio');
    setMiniHeadline('Thoughtful spaces built to last.');
    setMiniSections(DEFAULT_MINI_SECTIONS);
    setSelectedLayer('h1');
    setEditingHeadline(false);
  };

  const applyThemeWithBanner = (preset: ThemePreset, showJumpBanner = false) => {
    setActiveTheme(preset);
    if (showJumpBanner) {
      setThemeBanner(preset.name);
      window.setTimeout(() => {
        setThemeBanner((cur) => (cur === preset.name ? null : cur));
      }, 4500);
    }
  };

  const copyHex = (hex: string) => {
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(hex);
    }
    setCopiedHex(hex);
    window.setTimeout(() => {
      setCopiedHex((cur) => (cur === hex ? null : cur));
    }, 1600);
  };

  const finderMatches = useMemo(() => {
    if (templates.length === 0) return [];
    return templates.filter((tpl) => {
      const matchesArea =
        !finderArea || tpl.categoryName.toLowerCase() === finderArea.toLowerCase();
      if (!matchesArea) return false;
      if (finderFeatures.length === 0) return true;
      const haystack = `${tpl.name} ${tpl.description} ${tpl.tags.join(' ')}`.toLowerCase();
      return finderFeatures.some((f) =>
        haystack.includes(f.toLowerCase().split(' ')[0]),
      );
    });
  }, [templates, finderArea, finderFeatures]);

  const finderAreaTotal = areaCounts[finderArea] ?? 0;

  const activeCategoryElements = useMemo(
    () => ELEMENTS_CATALOG.filter((el) => el.category === activeElemCategory),
    [activeElemCategory],
  );

  const selectedElement = useMemo(
    () => activeCategoryElements.find((el) => el.id === selectedElemId) ?? activeCategoryElements[0] ?? null,
    [activeCategoryElements, selectedElemId],
  );

  const showcaseTemplates = useMemo(() => {
    const pool =
      showcaseArea === 'All'
        ? templates
        : templates.filter(
            (t) => t.categoryName.toLowerCase() === showcaseArea.toLowerCase(),
          );
    if (showcaseArea === 'All') {
      const seen = new Set<string>();
      const diverse: RankedTemplate[] = [];
      for (const tpl of pool) {
        if (!seen.has(tpl.categoryName)) {
          seen.add(tpl.categoryName);
          diverse.push(tpl);
        }
        if (diverse.length >= 6) break;
      }
      return diverse.length > 0 ? diverse : pool.slice(0, 6);
    }
    return pool.slice(0, 6);
  }, [templates, showcaseArea]);

  const activeDeploy = DEPLOY_TARGETS.find((d) => d.id === deployTarget) ?? DEPLOY_TARGETS[0];

  const viewportWidthLabel =
    viewport === 'mobile' ? '375px' : viewport === 'tablet' ? '768px' : '1280px';
  const miniFrameWidth =
    viewport === 'mobile' ? '320px' : viewport === 'tablet' ? '500px' : '100%';

  const maxTokenUsage = Math.max(...CAPTURE_SAMPLE_TOKENS.map((t) => t.usage));

  const generatedMiniHtml = useMemo(() => {
    const sectionsHtml = miniSections
      .map((s) => `  <section data-section="${s}">${MINI_SECTION_META[s].label}</section>`)
      .join('\n');
    return `<header class="site-header">${miniBrand}</header>\n<main style="background:${activeTheme.surface};color:${activeTheme.ink}">\n  <h1>${miniHeadline}</h1>\n${sectionsHtml ? sectionsHtml + '\n' : ''}</main>\n<footer>© ${miniBrand}</footer>`;
  }, [miniBrand, miniHeadline, miniSections, activeTheme.surface, activeTheme.ink]);

  const copyMiniCode = () => {
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(generatedMiniHtml);
    }
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 1600);
  };

  return (
    <main className="bg-[#F4F7FB] text-[#111318] overflow-x-clip">
      {/* ================= HERO: ARCHITECTURAL DRAFTING STUDIO ================= */}
      <section
        className="relative border-b border-[#DCE3EE] overflow-hidden transition-colors duration-500"
        style={{
          background: `radial-gradient(120% 90% at 85% 10%, ${activeTheme.primary}18 0%, transparent 55%), radial-gradient(90% 80% at 10% 90%, ${activeTheme.secondary}16 0%, transparent 55%), linear-gradient(135deg, #F5F7FF 0%, #FFFFFF 52%, #F6F4FF 100%)`,
        }}
      >
        {/* Subtle drafting dot-grid masked softly at edges */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: 'radial-gradient(#94A3B8 1px, transparent 1px)',
            backgroundSize: '24px 24px',
            maskImage: 'radial-gradient(ellipse 80% 70% at 65% 40%, #000 35%, transparent 100%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 80% 70% at 65% 40%, #000 35%, transparent 100%)',
            opacity: 0.35,
          }}
        />
        {/* Dual ambient studio color washes */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-[-8%] w-[620px] h-[520px] rounded-full blur-[110px]"
          style={{
            background: `radial-gradient(circle, ${activeTheme.primary}38 0%, transparent 70%)`,
            transition: 'background 400ms ease',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 left-[-8%] w-[520px] h-[440px] rounded-full blur-[120px]"
          style={{
            background: 'radial-gradient(circle, rgba(124, 58, 237, 0.18) 0%, transparent 70%)',
          }}
        />

        <div className="relative max-w-[1320px] mx-auto px-4 sm:px-6 pt-12 pb-16 lg:pt-16 lg:pb-24">
          {/* Top Centered / Editorial Split Composition */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5 lg:pt-8 space-y-7">
              <div
                className="inline-flex items-center gap-2.5 px-3 py-1 rounded-full bg-white/85 border shadow-xs transition-colors duration-300"
                style={{ borderColor: `${activeTheme.primary}33` }}
              >
                <span
                  className="w-2 h-2 rounded-full transition-colors duration-300"
                  style={{ backgroundColor: activeTheme.primary }}
                />
                <span
                  className="text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors duration-300"
                  style={{ color: activeTheme.primary }}
                >
                  Visual Builder &amp; Capture Studio
                </span>
              </div>

              <h1
                className="font-display font-bold tracking-[-0.038em] leading-[1.01] text-[#111318]"
                style={{ fontSize: 'clamp(2.6rem, 4.9vw, 4.15rem)' }}
              >
                Build real websites
                <span className="block text-[#525866] font-semibold">
                  without fighting{' '}
                  <span className="relative inline-block text-[#111318]">
                    the grid.
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 -bottom-1 h-[6px] rounded-full opacity-35 transition-colors duration-300"
                      style={{ backgroundColor: activeTheme.primary }}
                    />
                  </span>
                </span>
              </h1>

              <p className="text-[17px] leading-[1.65] text-[#525866] max-w-[44ch]">
                Start from curated templates matched to your field, drag in blocks and elements,
                capture styles from existing pages, and ship clean HTML anywhere.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={() => onBrowseTemplates()}
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer shadow-md hover:opacity-95"
                  style={{
                    background: `linear-gradient(135deg, ${activeTheme.primary} 0%, ${activeTheme.secondary} 100%)`,
                    color: onPrimary,
                  }}
                >
                  Explore {displayTotal > 0 ? `${displayTotal} ` : ''}Templates
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onCreateBlank}
                  className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-semibold text-[#111318] bg-white/85 border border-[#CBD2DC] hover:border-[#1D4ED8] hover:text-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Start blank canvas
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>

              {/* Quiet typographic ledger */}
              <div className="pt-8 mt-6 border-t border-[#DCE3EE] flex flex-wrap gap-x-8 gap-y-4 tabular-nums">
                <div>
                  <div
                    className="font-display text-[28px] font-bold leading-none transition-colors duration-300"
                    style={{ color: activeTheme.primary }}
                  >
                    {displayTotal || 73}
                  </div>
                  <div className="text-xs text-[#525866] mt-1.5">
                    Templates · {activeWorkAreaCount} areas
                  </div>
                </div>
                <div>
                  <div
                    className="font-display text-[28px] font-bold leading-none transition-colors duration-300"
                    style={{ color: activeTheme.secondary }}
                  >
                    {EDITOR_BLOCKS.length + ELEMENTS_CATALOG.length}
                  </div>
                  <div className="text-xs text-[#525866] mt-1.5">
                    Blocks &amp; elements
                  </div>
                </div>
                <div>
                  <div className="font-display text-[28px] font-bold leading-none text-[#0D9488]">
                    {BUILTIN_THEME_PRESETS.length}
                  </div>
                  <div className="text-xs text-[#525866] mt-1.5">
                    Brand Kit themes
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Floating Interactive Studio Workbench */}
            <div ref={heroWorkbenchRef} className="lg:col-span-7 min-w-0">
              <div className="rounded-2xl border border-[#CBD2DC]/90 bg-white overflow-hidden shadow-[0_32px_70px_-30px_rgba(17,19,24,0.28),0_2px_6px_rgba(17,19,24,0.04)]">
                {/* Minimal Studio Chrome */}
                <div className="bg-[#FAFBFD] border-b border-[#E4E7EC] px-3 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
                  {/* Page tabs */}
                  <div className="flex items-center gap-1 bg-[#F1F3F5] p-0.5 rounded-lg">
                    {(
                      [
                        { id: 'home', label: 'Home' },
                        { id: 'about', label: 'About' },
                        { id: 'contact', label: 'Contact' },
                      ] as const
                    ).map((pg) => (
                      <button
                        key={pg.id}
                        type="button"
                        onClick={() => setMiniPage(pg.id)}
                        className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all cursor-pointer whitespace-nowrap ${
                          miniPage === pg.id
                            ? 'bg-white text-[#111318] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                            : 'text-[#525866] hover:text-[#111318]'
                        }`}
                      >
                        {pg.label}
                      </button>
                    ))}
                  </div>

                  {/* Center live viewport readout */}
                  <div className="hidden sm:flex items-center gap-1.5 font-mono text-[11px] text-[#6B7280] tabular-nums">
                    <span>{miniPage === 'home' ? 'index.html' : `${miniPage}.html`}</span>
                    <span className="text-[#CBD2DC]">·</span>
                    <span>{viewportWidthLabel}</span>
                  </div>

                  {/* Viewport & Reset */}
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        const idx = BUILTIN_THEME_PRESETS.findIndex((p) => p.id === activeTheme.id);
                        const next = BUILTIN_THEME_PRESETS[(idx + 1) % BUILTIN_THEME_PRESETS.length];
                        applyThemeWithBanner(next);
                      }}
                      title="Shuffle Brand Kit theme"
                      className="hidden sm:inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-[#525866] hover:text-[#111318] bg-[#F1F3F5] hover:bg-[#E4E7EC] rounded-md transition-colors cursor-pointer"
                    >
                      <Shuffle className="w-3 h-3" />
                      Shuffle
                    </button>
                    <div className="flex items-center gap-0.5 bg-[#F1F3F5] p-0.5 rounded-lg">
                      {(
                        [
                          { id: 'desktop', label: 'Desktop preview', Icon: Monitor },
                          { id: 'tablet', label: 'Tablet preview', Icon: Tablet },
                          { id: 'mobile', label: 'Mobile preview', Icon: Smartphone },
                        ] as const
                      ).map(({ id, label, Icon }) => (
                        <button
                          key={id}
                          type="button"
                          aria-label={label}
                          onClick={() => setViewport(id)}
                          className={`p-1.5 rounded-md transition-all cursor-pointer ${
                            viewport === id
                              ? 'bg-white text-[#1D4ED8] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                              : 'text-[#6B7280] hover:text-[#111318]'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={resetMiniStudio}
                      title="Reset live preview"
                      className="p-1.5 text-[#6B7280] hover:text-[#111318] rounded-md hover:bg-[#F1F3F5] transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Canvas Mat with live subtle drafting grid */}
                <div
                  className="relative p-4 sm:p-6 flex justify-center overflow-hidden min-h-[410px]"
                  style={{
                    backgroundColor: '#EEF0F4',
                    backgroundImage:
                      'linear-gradient(to right, rgba(17,19,24,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(17,19,24,0.035) 1px, transparent 1px)',
                    backgroundSize: '20px 20px',
                  }}
                >
                  {/* Studio coordinate badge */}
                  <div className="hidden sm:flex items-center gap-2 absolute bottom-2.5 right-3.5 px-2 py-0.5 rounded bg-white/85 backdrop-blur-xs border border-[#CBD2DC]/70 font-mono text-[10px] text-[#525866] pointer-events-none">
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: activeTheme.primary }}
                    />
                    <span>layer: {selectedLayer ?? 'canvas'}</span>
                    <span className="text-[#CBD2DC]">|</span>
                    <span>{activeTheme.headingFont}</span>
                  </div>
                  <div
                    className="rounded-lg overflow-hidden border transition-[width,background-color,color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] shadow-[0_18px_40px_-24px_rgba(17,19,24,0.35)] flex flex-col max-w-full"
                    style={{
                      width: miniFrameWidth,
                      backgroundColor: activeTheme.surface,
                      color: activeTheme.ink,
                      borderColor: borderCol,
                      fontFamily: `"${activeTheme.bodyFont}", "DM Sans", sans-serif`,
                    }}
                  >
                    {/* Shared Header */}
                    <div
                      onClick={() => setSelectedLayer('header')}
                      className={`px-4 py-3 flex items-center justify-between gap-3 border-b relative transition-shadow cursor-pointer ${
                        selectedLayer === 'header' ? 'ring-1 ring-inset ring-[#1D4ED8]' : ''
                      }`}
                      style={{ borderColor: borderCol }}
                    >
                      {selectedLayer === 'header' && (
                        <span className="absolute -top-0 left-3 translate-y-full -mt-[2px] bg-[#1D4ED8] text-white font-mono text-[9px] font-medium px-1.5 py-0.5 rounded-b z-10 pointer-events-none">
                          header · synced
                        </span>
                      )}
                      <span
                        className="font-bold text-sm tracking-tight whitespace-nowrap"
                        style={{
                          fontFamily: `"${activeTheme.headingFont}", "Bricolage Grotesque", sans-serif`,
                          color: activeTheme.ink,
                        }}
                      >
                        {miniBrand}
                      </span>
                      <div className="flex items-center gap-3 text-[11px]">
                        {(['home', 'about', 'contact'] as const).map((pg) => (
                          <button
                            key={pg}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setMiniPage(pg);
                            }}
                            className="capitalize cursor-pointer transition-colors whitespace-nowrap"
                            style={{
                              color: miniPage === pg ? activeTheme.primary : activeTheme.muted,
                              fontWeight: miniPage === pg ? 600 : 500,
                            }}
                          >
                            {pg}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Canvas Page Body */}
                    <div className="p-5 sm:p-6 flex-1 space-y-5">
                      {miniPage === 'home' && (
                        <>
                          <div className="space-y-3.5">
                            <p
                              className="text-[10px] font-semibold uppercase tracking-[0.12em]"
                              style={{ color: activeTheme.primary }}
                            >
                              {activeTheme.name}
                            </p>

                            {/* Interactive Builder-Selected Headline */}
                            <div
                              className={`relative rounded transition-all ${
                                selectedLayer === 'h1' && !editingHeadline
                                  ? 'outline-1 outline-[#1D4ED8] outline-offset-4'
                                  : ''
                              }`}
                            >
                              {selectedLayer === 'h1' && !editingHeadline && (
                                <span className="absolute -top-[21px] -left-1 bg-[#1D4ED8] text-white font-mono text-[9px] font-medium px-1.5 py-0.5 rounded-t pointer-events-none">
                                  h1 · click to edit
                                </span>
                              )}
                              {editingHeadline ? (
                                <input
                                  type="text"
                                  autoFocus
                                  value={miniHeadline}
                                  onChange={(e) => setMiniHeadline(e.target.value)}
                                  onBlur={() => setEditingHeadline(false)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === 'Escape') {
                                      setEditingHeadline(false);
                                    }
                                  }}
                                  aria-label="Edit preview headline"
                                  className="w-full px-2 py-1 rounded border text-2xl sm:text-[29px] font-bold leading-tight bg-transparent focus:outline-none"
                                  style={{
                                    borderColor: activeTheme.primary,
                                    color: activeTheme.ink,
                                    fontFamily: `"${activeTheme.headingFont}", "Bricolage Grotesque", sans-serif`,
                                  }}
                                />
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedLayer('h1');
                                    setEditingHeadline(true);
                                  }}
                                  className="text-left block w-full cursor-text focus:outline-none"
                                  style={{
                                    color: activeTheme.ink,
                                    fontFamily: `"${activeTheme.headingFont}", "Bricolage Grotesque", sans-serif`,
                                  }}
                                >
                                  <span className="text-2xl sm:text-[29px] font-bold leading-[1.08] tracking-tight block">
                                    {miniHeadline || 'Your headline goes here.'}
                                  </span>
                                </button>
                              )}
                            </div>

                            <p
                              className="text-xs sm:text-[13px] leading-relaxed max-w-[44ch]"
                              style={{ color: activeTheme.muted }}
                            >
                              Swap palettes, adjust corner radius, or toggle sections below. Changes
                              sync automatically across every page.
                            </p>

                            <div className="flex flex-wrap items-center gap-2 pt-0.5">
                              <span
                                className="inline-flex items-center px-3.5 py-2 text-xs font-semibold transition-all"
                                style={{
                                  backgroundColor: activeTheme.primary,
                                  color: onPrimary,
                                  borderRadius: radii.button,
                                }}
                              >
                                Book a consultation
                              </span>
                              <span
                                className="inline-flex items-center px-3.5 py-2 text-xs font-semibold border transition-all"
                                style={{
                                  borderColor: borderCol,
                                  color: activeTheme.ink,
                                  borderRadius: radii.button,
                                }}
                              >
                                See pricing
                              </span>
                            </div>
                          </div>

                          {/* Dynamic Sections */}
                          {miniSections.includes('services') && (
                            <div
                              onClick={() => setSelectedLayer('services')}
                              className={`grid gap-2.5 pt-4 border-t relative cursor-pointer ${
                                selectedLayer === 'services'
                                  ? 'outline-1 outline-dashed outline-[#1D4ED8] outline-offset-4 rounded'
                                  : ''
                              }`}
                              style={{
                                borderColor: borderCol,
                                gridTemplateColumns:
                                  viewport === 'mobile' ? '1fr' : 'repeat(3, minmax(0, 1fr))',
                              }}
                            >
                              {[
                                { n: '01', t: 'Brand Strategy', d: 'Positioning & direction' },
                                { n: '02', t: 'Web Design', d: 'Responsive grid layouts' },
                                { n: '03', t: 'Static Deploy', d: 'Fast clean HTML launch' },
                              ].map((card) => (
                                <div
                                  key={card.n}
                                  className="p-3 border transition-[border-radius,background-color]"
                                  style={{
                                    backgroundColor: cardBg,
                                    borderColor: borderCol,
                                    borderRadius: radii.card,
                                  }}
                                >
                                  <div
                                    className="text-[10px] font-mono font-medium mb-1"
                                    style={{ color: activeTheme.primary }}
                                  >
                                    {card.n}
                                  </div>
                                  <div
                                    className="text-xs font-bold leading-snug"
                                    style={{
                                      fontFamily: `"${activeTheme.headingFont}", "Bricolage Grotesque", sans-serif`,
                                    }}
                                  >
                                    {card.t}
                                  </div>
                                  <div
                                    className="text-[11px] mt-0.5 leading-snug"
                                    style={{ color: activeTheme.muted }}
                                  >
                                    {card.d}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}

                          {miniSections.includes('pricing') && (
                            <div
                              onClick={() => setSelectedLayer('pricing')}
                              className={`grid gap-2.5 pt-4 border-t cursor-pointer ${
                                selectedLayer === 'pricing'
                                  ? 'outline-1 outline-dashed outline-[#1D4ED8] outline-offset-4 rounded'
                                  : ''
                              }`}
                              style={{
                                borderColor: borderCol,
                                gridTemplateColumns:
                                  viewport === 'mobile' ? '1fr' : 'repeat(2, minmax(0, 1fr))',
                              }}
                            >
                              {[
                                { plan: 'Starter', price: '$1,200', note: 'Single landing page' },
                                { plan: 'Multi-Page', price: '$2,800', note: 'Up to 6 synced pages' },
                              ].map((tier) => (
                                <div
                                  key={tier.plan}
                                  className="p-3 border flex items-baseline justify-between gap-2 transition-[border-radius]"
                                  style={{
                                    backgroundColor: cardBg,
                                    borderColor: borderCol,
                                    borderRadius: radii.card,
                                  }}
                                >
                                  <div>
                                    <div className="text-xs font-semibold">{tier.plan}</div>
                                    <div className="text-[11px]" style={{ color: activeTheme.muted }}>
                                      {tier.note}
                                    </div>
                                  </div>
                                  <div
                                    className="text-sm font-bold tabular-nums"
                                    style={{ color: activeTheme.primary }}
                                  >
                                    {tier.price}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}

                          {miniSections.includes('faq') && (
                            <div
                              className="pt-4 border-t space-y-2"
                              style={{ borderColor: borderCol }}
                            >
                              {[
                                'Shared headers, footers, and Brand Kit variables stay linked across every page.',
                                'Export clean standalone HTML or push straight to GitHub Pages, Netlify, or Vercel.',
                              ].map((row) => (
                                <div
                                  key={row}
                                  className="px-3 py-2 border text-[11px] leading-relaxed"
                                  style={{
                                    backgroundColor: cardBg,
                                    borderColor: borderCol,
                                    color: activeTheme.muted,
                                    borderRadius: radii.card,
                                  }}
                                >
                                  {row}
                                </div>
                              ))}
                            </div>
                          )}

                          {miniSections.includes('location') && (
                            <div
                              className="pt-4 border-t flex flex-wrap items-center justify-between gap-3 text-[11px]"
                              style={{ borderColor: borderCol }}
                            >
                              <div>
                                <div className="font-semibold">240 Market Street, Suite 4B</div>
                                <div style={{ color: activeTheme.muted }}>
                                  Mon–Fri · 9:00 AM – 6:00 PM
                                </div>
                              </div>
                              <span
                                className="font-mono text-[10px]"
                                style={{ color: activeTheme.primary }}
                              >
                                37.7749° N, 122.4194° W
                              </span>
                            </div>
                          )}

                          {miniSections.length === 0 && (
                            <div
                              className="border border-dashed py-6 text-center text-xs"
                              style={{
                                borderColor: borderCol,
                                color: activeTheme.muted,
                                borderRadius: radii.card,
                              }}
                            >
                              Toggle a section below to populate this page.
                            </div>
                          )}
                        </>
                      )}

                      {miniPage === 'about' && (
                        <div className="space-y-4 py-2">
                          <p
                            className="text-[10px] font-semibold uppercase tracking-[0.12em]"
                            style={{ color: activeTheme.primary }}
                          >
                            About · Inherited theme &amp; navigation
                          </p>
                          <h3
                            className="text-xl sm:text-2xl font-bold leading-tight"
                            style={{
                              fontFamily: `"${activeTheme.headingFont}", "Bricolage Grotesque", sans-serif`,
                            }}
                          >
                            Every new page inherits {miniBrand}&apos;s colors and type.
                          </h3>
                          <p className="text-xs leading-relaxed" style={{ color: activeTheme.muted }}>
                            Edit the brand name below and switch back to Home or Contact — the
                            header and footer stay synchronized everywhere.
                          </p>
                          <div className="max-w-xs pt-1">
                            <label
                              htmlFor="mini-brand-input"
                              className="block text-[11px] font-medium mb-1.5"
                              style={{ color: activeTheme.muted }}
                            >
                              Live brand name
                            </label>
                            <input
                              id="mini-brand-input"
                              type="text"
                              value={miniBrand}
                              onChange={(e) => setMiniBrand(e.target.value)}
                              className="w-full px-3 py-2 border text-xs bg-transparent focus:outline-none"
                              style={{
                                borderColor: borderCol,
                                color: activeTheme.ink,
                                borderRadius: radii.button,
                              }}
                            />
                          </div>
                        </div>
                      )}

                      {miniPage === 'contact' && (
                        <div className="space-y-3 py-1">
                          <p
                            className="text-[10px] font-semibold uppercase tracking-[0.12em]"
                            style={{ color: activeTheme.primary }}
                          >
                            Contact · Same shared layout
                          </p>
                          <h3
                            className="text-xl font-bold"
                            style={{
                              fontFamily: `"${activeTheme.headingFont}", "Bricolage Grotesque", sans-serif`,
                            }}
                          >
                            Send a note to {miniBrand}
                          </h3>
                          <div className="grid gap-2.5 pt-1">
                            <div
                              className="px-3 py-2 border text-xs"
                              style={{
                                borderColor: borderCol,
                                color: activeTheme.muted,
                                borderRadius: radii.button,
                              }}
                            >
                              hello@yourbrand.example
                            </div>
                            <div
                              className="px-3 py-4 border text-xs"
                              style={{
                                borderColor: borderCol,
                                color: activeTheme.muted,
                                borderRadius: radii.button,
                              }}
                            >
                              Project timeline and goals...
                            </div>
                            <span
                              className="inline-flex w-fit px-4 py-2 text-xs font-semibold"
                              style={{
                                backgroundColor: activeTheme.primary,
                                color: onPrimary,
                                borderRadius: radii.button,
                              }}
                            >
                              Send Message
                            </span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Shared Footer */}
                    <div
                      className="px-4 py-2.5 border-t flex items-center justify-between text-[10px]"
                      style={{ borderColor: borderCol, color: activeTheme.muted }}
                    >
                      <span>© {miniBrand}</span>
                      <span className="font-mono">
                        {activeTheme.headingFont} / {activeTheme.bodyFont}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Workbench Inspector Controls (Style | Layers | Code) */}
                <div className="bg-[#FAFBFD] border-t border-[#E4E7EC] px-4 py-3.5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#E4E7EC]/80">
                    <div className="flex items-center gap-1 bg-[#F1F3F5] p-0.5 rounded-lg">
                      {(
                        [
                          { id: 'style', label: 'Style', Icon: Palette },
                          { id: 'layers', label: 'Layers', Icon: Layers },
                          { id: 'code', label: 'Code', Icon: Code2 },
                        ] as const
                      ).map(({ id, label, Icon }) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setInspectorTab(id)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
                            inspectorTab === id
                              ? 'bg-white text-[#111318] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                              : 'text-[#525866] hover:text-[#111318]'
                          }`}
                        >
                          <Icon className="w-3 h-3" />
                          {label}
                        </button>
                      ))}
                    </div>
                    <span className="font-mono text-[11px] text-[#6B7280]">
                      {inspectorTab === 'style'
                        ? `${activeTheme.name} · ${activeTheme.primary}`
                        : inspectorTab === 'layers'
                          ? `Selected: ${selectedLayer ?? 'body'}`
                          : 'Live HTML output'}
                    </span>
                  </div>

                  {inspectorTab === 'style' && (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <Palette className="w-3.5 h-3.5 text-[#525866]" />
                          <span className="text-xs font-semibold text-[#111318]">
                            {activeTheme.name}
                          </span>
                          <span className="font-mono text-[11px] text-[#6B7280] uppercase">
                            {activeTheme.primary}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          {BUILTIN_THEME_PRESETS.map((preset) => {
                            const selected = preset.id === activeTheme.id;
                            return (
                              <button
                                key={preset.id}
                                type="button"
                                title={`${preset.name} (${preset.headingFont})`}
                                aria-label={`Apply ${preset.name} theme`}
                                onClick={() => applyThemeWithBanner(preset)}
                                className={`w-6 h-6 rounded-full border-2 transition-transform cursor-pointer flex items-center justify-center ${
                                  selected
                                    ? 'scale-110 border-[#111318]'
                                    : 'border-white ring-1 ring-[#CBD2DC] hover:scale-105'
                                }`}
                                style={{ backgroundColor: preset.primary }}
                              >
                                {selected && (
                                  <Check
                                    className="w-3 h-3"
                                    style={{ color: getContrastText(preset.primary) }}
                                  />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-[#E4E7EC]/80">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {(Object.keys(MINI_SECTION_META) as MiniSectionId[]).map((secId) => {
                            const active = miniSections.includes(secId);
                            return (
                              <button
                                key={secId}
                                type="button"
                                onClick={() => {
                                  setMiniPage('home');
                                  toggleMiniSection(secId);
                                }}
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                                  active
                                    ? 'bg-[#EFF6FF] border-[#BFDBFE] text-[#1D4ED8]'
                                    : 'bg-white border-[#E4E7EC] text-[#525866] hover:border-[#CBD2DC] hover:text-[#111318]'
                                }`}
                              >
                                {active ? (
                                  <Trash2 className="w-3 h-3" />
                                ) : (
                                  <Plus className="w-3 h-3" />
                                )}
                                {MINI_SECTION_META[secId].label}
                              </button>
                            );
                          })}
                        </div>

                        <div className="flex items-center gap-1 bg-[#F1F3F5] p-0.5 rounded-md">
                          {(['sharp', 'soft', 'round'] as const).map((style) => (
                            <button
                              key={style}
                              type="button"
                              onClick={() => setCornerStyle(style)}
                              className={`px-2 py-0.5 text-[11px] font-medium rounded transition-all cursor-pointer ${
                                cornerStyle === style
                                  ? 'bg-white text-[#111318] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                                  : 'text-[#6B7280] hover:text-[#111318]'
                              }`}
                            >
                              {CORNER_RADIUS_MAP[style].label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </>
                  )}

                  {inspectorTab === 'layers' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 font-mono text-xs">
                      <button
                        type="button"
                        onClick={() => setSelectedLayer('header')}
                        className={`flex items-center justify-between px-2.5 py-1.5 rounded-md border text-left cursor-pointer ${
                          selectedLayer === 'header'
                            ? 'bg-[#EFF6FF] border-[#BFDBFE] text-[#1D4ED8]'
                            : 'bg-white border-[#E4E7EC] text-[#111318]'
                        }`}
                      >
                        <span>&lt;header&gt; · {miniBrand}</span>
                        <span className="text-[10px] text-[#6B7280]">synced</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMiniPage('home');
                          setSelectedLayer('h1');
                        }}
                        className={`flex items-center justify-between px-2.5 py-1.5 rounded-md border text-left cursor-pointer ${
                          selectedLayer === 'h1'
                            ? 'bg-[#EFF6FF] border-[#BFDBFE] text-[#1D4ED8]'
                            : 'bg-white border-[#E4E7EC] text-[#111318]'
                        }`}
                      >
                        <span className="truncate">&lt;h1&gt; · {miniHeadline}</span>
                        <span className="text-[10px] text-[#6B7280]">text</span>
                      </button>
                      {(['services', 'pricing'] as const).map((secId) => {
                        const visible = miniSections.includes(secId);
                        return (
                          <div
                            key={secId}
                            className={`flex items-center justify-between px-2.5 py-1.5 rounded-md border ${
                              selectedLayer === secId && visible
                                ? 'bg-[#EFF6FF] border-[#BFDBFE] text-[#1D4ED8]'
                                : 'bg-white border-[#E4E7EC] text-[#111318]'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setMiniPage('home');
                                setSelectedLayer(secId);
                              }}
                              className="flex-1 text-left cursor-pointer"
                            >
                              &lt;section.{secId}&gt;
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setMiniPage('home');
                                toggleMiniSection(secId);
                              }}
                              title={visible ? 'Hide section' : 'Show section'}
                              className="p-0.5 text-[#525866] hover:text-[#111318] cursor-pointer"
                            >
                              {visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {inspectorTab === 'code' && (
                    <div className="relative rounded-lg bg-[#111318] text-[#E6EDF3] p-3 font-mono text-[11px] leading-relaxed overflow-x-auto">
                      <button
                        type="button"
                        onClick={copyMiniCode}
                        className="absolute top-2 right-2 inline-flex items-center gap-1 px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-[10px] text-white cursor-pointer"
                      >
                        {copiedCode ? <Check className="w-3 h-3 text-[#4ADE80]" /> : <Copy className="w-3 h-3" />}
                        {copiedCode ? 'Copied' : 'Copy'}
                      </button>
                      <pre className="m-0 pr-16 whitespace-pre-wrap">{generatedMiniHtml}</pre>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= ARCHITECTURAL CAPABILITIES STRIP ================= */}
      <div className="border-b border-[#1E293B] bg-gradient-to-r from-[#0F172A] via-[#1E1B4B] to-[#0F172A] text-[#CBD5E1]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-[0.12em]">
          <span className="inline-flex items-center gap-2 text-white font-semibold">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: activeTheme.primary }}
            />
            Studio Pipeline
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#60A5FA]" />
            01 · Ranked Templates
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#A78BFA]" />
            02 · GrapesJS Visual Canvas
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#34D399]" />
            03 · DesignMirror Capture
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FBBF24]" />
            04 · GitHub / Netlify / Vercel
          </span>
        </div>
      </div>

      {/* ================= GRAPESJS CORE STUDIO MODULES ================= */}
      <section className="border-b border-[#DCE3EE] bg-gradient-to-b from-white to-[#F4F7FB]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              {
                Icon: Plus,
                title: 'Block Manager',
                desc: `Drag ${EDITOR_BLOCKS.length} full sections & ${ELEMENTS_CATALOG.length} elements straight onto the canvas.`,
                iconBg: '#EFF6FF',
                iconColor: '#1D4ED8',
                cardBorder: 'hover:border-[#93C5FD]',
              },
              {
                Icon: Palette,
                title: 'Style Manager',
                desc: 'Edit typography, colors, spacing, and borders visually per component.',
                iconBg: '#F5F3FF',
                iconColor: '#7C3AED',
                cardBorder: 'hover:border-[#C4B5FD]',
              },
              {
                Icon: Layers,
                title: 'Layer Tree',
                desc: 'Inspect, select, reorder, and toggle nested DOM elements with ease.',
                iconBg: '#ECFDF5',
                iconColor: '#059669',
                cardBorder: 'hover:border-[#6EE7B7]',
              },
              {
                Icon: Monitor,
                title: 'Responsive Views',
                desc: 'Switch Desktop, Tablet, and Mobile breakpoints in one click.',
                iconBg: '#FFFBEB',
                iconColor: '#D97706',
                cardBorder: 'hover:border-[#FCD34D]',
              },
              {
                Icon: Code2,
                title: 'Clean Code Output',
                desc: 'Inspect live HTML & CSS and export production-ready bundles anywhere.',
                iconBg: '#FFF1F2',
                iconColor: '#E11D48',
                cardBorder: 'hover:border-[#FDA4AF]',
              },
            ].map(({ Icon, title, desc, iconBg, iconColor, cardBorder }) => (
              <div
                key={title}
                className={`p-4 rounded-xl border border-[#E4E7EC] bg-white ${cardBorder} transition-all hover:shadow-sm space-y-2.5`}
              >
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: iconBg, color: iconColor }}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="font-display text-sm font-bold text-[#111318]">{title}</div>
                <p className="text-xs text-[#525866] leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= SECTION 2: INTERACTIVE WORKFLOW CHAPTERS ================= */}
      <section
        ref={workflowReveal.ref}
        className={`max-w-[1320px] mx-auto px-4 sm:px-6 py-18 lg:py-24 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          workflowReveal.visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}
      >
        <div className="flex flex-wrap items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1D4ED8] mb-2">
              How BlankSpace Works
            </p>
            <h2 className="font-display text-3xl sm:text-[40px] font-bold tracking-[-0.03em] leading-[1.08] text-[#111318]">
              One workspace from first layout to live deployment.
            </h2>
          </div>
          <span className="font-mono text-xs text-[#6B7280]">
            Interactive demos — click to try
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Numbered Editorial Chapter Nav */}
          <div className="lg:col-span-4 divide-y divide-[#E4E7EC] border-t border-b border-[#E4E7EC]">
            {(
              [
                {
                  id: 'discover',
                  num: '01',
                  title: 'Match templates to your work',
                  desc: 'Filter by industry and required features instead of scrolling through generic layouts.',
                },
                {
                  id: 'compose',
                  num: '02',
                  title: 'Compose visually with elements',
                  desc: 'Drag full section blocks or miniature HTML elements straight onto the canvas.',
                },
                {
                  id: 'capture',
                  num: '03',
                  title: 'Capture & sanitize any section',
                  desc: 'Extract palette tokens, type scales, and reusable themes with scripts stripped.',
                },
                {
                  id: 'deploy',
                  num: '04',
                  title: 'Sync pages & deploy anywhere',
                  desc: 'Keep headers linked across every page and inspect generated bundles per host.',
                },
              ] as const
            ).map((ch) => {
              const active = activeChapter === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setActiveChapter(ch.id)}
                  className={`w-full text-left py-5 px-3 transition-colors cursor-pointer group ${
                    active ? 'bg-white' : 'hover:bg-white/60'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <span
                      className={`font-mono text-xs font-medium mt-1 tabular-nums transition-colors ${
                        active ? 'text-[#1D4ED8]' : 'text-[#6B7280]'
                      }`}
                    >
                      {ch.num}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div
                        className={`font-display text-lg font-bold leading-snug transition-colors ${
                          active
                            ? 'text-[#111318]'
                            : 'text-[#525866] group-hover:text-[#111318]'
                        }`}
                      >
                        {ch.title}
                      </div>
                      <p className="text-sm text-[#525866] leading-relaxed mt-1.5">{ch.desc}</p>
                      <div
                        className={`h-[2px] bg-[#1D4ED8] mt-3.5 transition-all duration-300 ${
                          active ? 'w-14 opacity-100' : 'w-0 opacity-0'
                        }`}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Interactive Stage Panel */}
          <div className="lg:col-span-8 bg-white border border-[#E4E7EC] rounded-2xl p-6 sm:p-8 min-h-[460px] shadow-[0_14px_40px_-28px_rgba(17,19,24,0.16)]">
            {activeChapter === 'discover' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-baseline justify-between gap-3 pb-4 border-b border-[#E4E7EC]">
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#111318]">
                      Live work-area matcher
                    </h3>
                    <p className="text-sm text-[#525866] mt-0.5">
                      Count real templates in the catalog as you toggle features.
                    </p>
                  </div>
                  <span className="font-mono text-sm font-medium text-[#1D4ED8] tabular-nums">
                    {finderMatches.length} of {finderAreaTotal || finderMatches.length} matched
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                  <div className="md:col-span-4">
                    <label
                      htmlFor="landing-area-select"
                      className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#6B7280] mb-2"
                    >
                      Work area
                    </label>
                    <select
                      id="landing-area-select"
                      value={finderArea}
                      onChange={(e) => setFinderArea(e.target.value)}
                      className="w-full px-3 py-2.5 text-sm font-medium text-[#111318] bg-[#F8F9FA] border border-[#CBD2DC] rounded-lg cursor-pointer"
                    >
                      {WORK_AREAS.map((area) => (
                        <option key={area} value={area}>
                          {area} ({areaCounts[area] ?? 0})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="md:col-span-8">
                    <span className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#6B7280] mb-2">
                      Required features
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {FEATURE_OPTIONS.slice(0, 10).map((feat) => {
                        const checked = finderFeatures.includes(feat);
                        return (
                          <button
                            key={feat}
                            type="button"
                            onClick={() =>
                              setFinderFeatures((prev) =>
                                prev.includes(feat)
                                  ? prev.filter((f) => f !== feat)
                                  : [...prev, feat],
                              )
                            }
                            className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                              checked
                                ? 'bg-[#111318] border-[#111318] text-white'
                                : 'bg-white border-[#E4E7EC] text-[#525866] hover:border-[#CBD2DC] hover:text-[#111318]'
                            }`}
                          >
                            {feat}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E4E7EC] space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {finderMatches.slice(0, 3).map((tpl) => (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => onPreviewTemplate(tpl)}
                        className="text-left rounded-xl border border-[#E4E7EC] hover:border-[#1D4ED8] overflow-hidden bg-[#F8F9FA] transition-all cursor-pointer group hover:-translate-y-0.5"
                      >
                        <TemplateThumb
                          title={tpl.name}
                          html={tpl.html}
                          css={tpl.css}
                          heightClass="h-28"
                        />
                        <div className="p-3 bg-white">
                          <div className="text-xs font-semibold text-[#111318] group-hover:text-[#1D4ED8] truncate">
                            {tpl.name}
                          </div>
                          <div className="text-[11px] text-[#6B7280] truncate mt-0.5">
                            {tpl.fontPairing}
                          </div>
                        </div>
                      </button>
                    ))}
                    {finderMatches.length === 0 && (
                      <div className="sm:col-span-3 py-10 text-center text-sm text-[#6B7280] bg-[#F8F9FA] rounded-xl border border-dashed border-[#CBD2DC]">
                        No exact overlap for every selected feature — try removing a filter or open
                        all {finderArea} templates.
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onBrowseTemplates({ workArea: finderArea, features: finderFeatures })
                    }
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer"
                  >
                    Open matched {finderArea} templates
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {activeChapter === 'compose' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-baseline justify-between gap-3 pb-4 border-b border-[#E4E7EC]">
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#111318]">
                      Real Add Elements previews
                    </h3>
                    <p className="text-sm text-[#525866] mt-0.5">
                      {ELEMENTS_CATALOG.length} categorized drag-and-drop elements plus{' '}
                      {EDITOR_BLOCKS.length} full section blocks.
                    </p>
                  </div>
                  <Layers className="w-5 h-5 text-[#1D4ED8]" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-5">
                  <div className="sm:col-span-4 space-y-0.5 border-b sm:border-b-0 sm:border-r border-[#E4E7EC] pb-4 sm:pb-0 sm:pr-4">
                    {FEATURED_ELEMENT_CATEGORIES.map((catId) => {
                      const meta = ELEMENT_CATEGORIES.find((c) => c.id === catId);
                      const count = ELEMENTS_CATALOG.filter((e) => e.category === catId).length;
                      if (!meta) return null;
                      const active = activeElemCategory === catId;
                      return (
                        <button
                          key={catId}
                          type="button"
                          onClick={() => {
                            setActiveElemCategory(catId);
                            setSelectedElemId(null);
                          }}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                              : 'text-[#525866] hover:bg-[#F8F9FA] hover:text-[#111318]'
                          }`}
                        >
                          <span>{meta.label}</span>
                          <span className="font-mono text-xs tabular-nums opacity-75">{count}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="sm:col-span-8 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {activeCategoryElements.slice(0, 4).map((el) => {
                        const isSelected = selectedElement?.id === el.id;
                        return (
                          <button
                            key={el.id}
                            type="button"
                            onClick={() => setSelectedElemId(el.id)}
                            className={`text-left rounded-xl border overflow-hidden flex flex-col transition-all cursor-pointer ${
                              isSelected
                                ? 'border-[#1D4ED8] ring-1 ring-[#1D4ED8] bg-white'
                                : 'border-[#E4E7EC] hover:border-[#CBD2DC] bg-[#F8F9FA]'
                            }`}
                          >
                            <div className="h-[104px] w-full bg-white border-b border-[#E4E7EC] overflow-hidden pointer-events-none select-none">
                              <iframe
                                title={`${el.label} miniature preview`}
                                srcDoc={buildElementPreviewDoc(el.previewHtml)}
                                sandbox=""
                                loading="lazy"
                                className="w-full h-full border-0 block"
                              />
                            </div>
                            <div className="p-3 bg-white flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-semibold text-[#111318] truncate">
                                  {el.label}
                                </span>
                                <span className="font-mono text-[10px] text-[#6B7280] shrink-0">
                                  {el.isBasic ? 'inline' : 'block'}
                                </span>
                              </div>
                              <p className="text-[11px] text-[#6B7280] leading-snug mt-0.5 line-clamp-1">
                                {el.description}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {selectedElement && (
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E4E7EC] text-xs">
                        <div className="min-w-0">
                          <span className="font-semibold text-[#111318]">
                            {selectedElement.label}
                          </span>
                          <span className="text-[#6B7280] ml-2">
                            {selectedElement.description}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={onCreateBlank}
                          className="font-semibold text-[#1D4ED8] hover:text-[#1E40AF] whitespace-nowrap cursor-pointer"
                        >
                          Open canvas →
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeChapter === 'capture' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E4E7EC]">
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#111318]">
                      DesignMirror capture inspector
                    </h3>
                    <p className="text-sm text-[#525866] mt-0.5">
                      Inspect how raw webpage markup turns into clean tokens and reusable themes.
                    </p>
                  </div>
                  <div className="flex items-center gap-0.5 bg-[#F1F3F5] p-0.5 rounded-lg">
                    {(
                      [
                        { id: 'tokens', label: 'Palette' },
                        { id: 'type', label: 'Type Scale' },
                        { id: 'code', label: 'Sanitized HTML' },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setCaptureView(tab.id)}
                        className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                          captureView === tab.id
                            ? 'bg-white text-[#111318] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                            : 'text-[#525866] hover:text-[#111318]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                {captureView === 'tokens' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-xs text-[#6B7280]">
                      <span>Click any swatch to copy its hex value</span>
                      <span className="font-mono text-[#1D4ED8]">
                        {copiedHex ? `Copied ${copiedHex}` : 'CSS custom properties'}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {CAPTURE_SAMPLE_TOKENS.map((tok) => (
                        <button
                          key={tok.hex}
                          type="button"
                          onClick={() => copyHex(tok.hex)}
                          className="flex items-center gap-3 p-3 rounded-xl border border-[#E4E7EC] hover:border-[#1D4ED8] bg-[#F8F9FA] text-left transition-colors cursor-pointer"
                        >
                          <span
                            className="w-10 h-10 rounded-lg shrink-0 border border-black/10"
                            style={{ backgroundColor: tok.hex }}
                          />
                          <div className="min-w-0 flex-1 space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-xs font-semibold text-[#111318] inline-flex items-center gap-1.5">
                                {tok.hex}
                                {copiedHex === tok.hex ? (
                                  <Check className="w-3 h-3 text-[#16A34A]" />
                                ) : (
                                  <Copy className="w-3 h-3 text-[#6B7280]" />
                                )}
                              </span>
                              <span className="text-[11px] text-[#6B7280]">{tok.role}</span>
                            </div>
                            <div className="h-1.5 w-full rounded-full bg-[#E4E7EC] overflow-hidden">
                              <div
                                className="h-full rounded-full"
                                style={{
                                  width: `${Math.round((tok.usage / maxTokenUsage) * 100)}%`,
                                  backgroundColor:
                                    tok.hex === '#F8F9FA' || tok.hex === '#E4E7EC'
                                      ? '#94A3B8'
                                      : tok.hex,
                                }}
                              />
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {captureView === 'type' && (
                  <div className="divide-y divide-[#E4E7EC] border border-[#E4E7EC] rounded-xl bg-[#FAFBFD]">
                    {CAPTURE_TYPE_SCALE.map((row) => (
                      <div key={row.tag} className="p-4 flex flex-col sm:flex-row sm:items-baseline gap-3">
                        <div className="sm:w-28 shrink-0 flex items-baseline gap-2 font-mono text-xs text-[#6B7280]">
                          <span className="font-semibold text-[#1D4ED8]">{row.tag}</span>
                          <span>{row.size}</span>
                          <span>w{row.weight}</span>
                        </div>
                        <div
                          className="font-display text-[#111318] leading-tight truncate"
                          style={{
                            fontSize: row.tag === 'H1' ? '28px' : row.tag === 'H2' ? '20px' : '14px',
                            fontWeight: Number(row.weight),
                          }}
                        >
                          {row.sample}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {captureView === 'code' && (
                  <div className="rounded-xl bg-[#111318] text-[#E6EDF3] p-5 font-mono text-xs leading-relaxed overflow-x-auto space-y-1">
                    <div className="text-[#94A3B8]">{'<!-- Sanitized output: scripts & inline handlers stripped -->'}</div>
                    <div>
                      <span className="text-[#93C5FD]">&lt;section</span>{' '}
                      <span className="text-[#FDE68A]">class</span>=
                      <span className="text-[#86EFAC]">&quot;captured-hero&quot;</span>
                      <span className="text-[#93C5FD]">&gt;</span>
                    </div>
                    <div className="pl-5">
                      <span className="text-[#93C5FD]">&lt;h1&gt;</span>Thoughtful craft for modern teams
                      <span className="text-[#93C5FD]">&lt;/h1&gt;</span>
                    </div>
                    <div className="pl-5">
                      <span className="text-[#93C5FD]">&lt;a</span>{' '}
                      <span className="text-[#FDE68A]">href</span>=
                      <span className="text-[#86EFAC]">&quot;#contact&quot;</span>{' '}
                      <span className="text-[#FDE68A]">class</span>=
                      <span className="text-[#86EFAC]">&quot;bs-btn-primary&quot;</span>
                      <span className="text-[#93C5FD]">&gt;</span>Start Project
                      <span className="text-[#93C5FD]">&lt;/a&gt;</span>
                    </div>
                    <div>
                      <span className="text-[#93C5FD]">&lt;/section&gt;</span>
                    </div>
                    <div className="pt-3 mt-3 border-t border-white/10 text-[#94A3B8] flex flex-wrap gap-4">
                      <span>Removed scripts: 2</span>
                      <span>Stripped handlers: 5</span>
                      <span>Chrome MV3 ready</span>
                    </div>
                  </div>
                )}

                <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={onOpenCapture}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer"
                  >
                    <ScanEye className="w-4 h-4" />
                    Open Capture Studio
                  </button>
                  <span className="text-xs text-[#6B7280]">
                    Download the Chrome extension directly inside Capture Studio.
                  </span>
                </div>
              </div>
            )}

            {activeChapter === 'deploy' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-baseline justify-between gap-3 pb-4 border-b border-[#E4E7EC]">
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#111318]">
                      Multi-page sync &amp; export bundles
                    </h3>
                    <p className="text-sm text-[#525866] mt-0.5">
                      Toggle shared navigation sync or preview the output for each hosting target.
                    </p>
                  </div>
                  <Upload className="w-5 h-5 text-[#1D4ED8]" />
                </div>

                {/* Visual Multi-Page Sync Architecture Diagram */}
                <div className="rounded-xl border border-[#E4E7EC] bg-[#FAFBFD] p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <button
                      type="button"
                      onClick={() => setSyncHeaderFooter((prev) => !prev)}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                        syncHeaderFooter
                          ? 'bg-[#EFF6FF] border-[#BFDBFE] text-[#1D4ED8]'
                          : 'bg-white border-[#CBD2DC] text-[#525866]'
                      }`}
                    >
                      {syncHeaderFooter ? (
                        <Link2 className="w-3.5 h-3.5" />
                      ) : (
                        <Unlink2 className="w-3.5 h-3.5" />
                      )}
                      {syncHeaderFooter ? 'Shared Header & Footer Linked' : 'Pages Independent'}
                    </button>
                    <span className="font-mono text-[11px] text-[#6B7280]">
                      Brand Kit · {activeTheme.name}
                    </span>
                  </div>

                  <div className="flex flex-col items-center">
                    <div
                      className={`px-4 py-2 rounded-lg border text-xs font-semibold transition-colors ${
                        syncHeaderFooter
                          ? 'bg-[#111318] border-[#111318] text-white'
                          : 'bg-white border-dashed border-[#CBD2DC] text-[#6B7280]'
                      }`}
                    >
                      Shared Header · Footer · Nav Links
                    </div>

                    <div className="w-full max-w-md grid grid-cols-3 h-6">
                      <div
                        className={`border-r transition-colors ${
                          syncHeaderFooter ? 'border-[#1D4ED8]' : 'border-dashed border-[#CBD2DC]'
                        }`}
                      />
                      <div
                        className={`border-r transition-colors ${
                          syncHeaderFooter ? 'border-[#1D4ED8]' : 'border-dashed border-[#CBD2DC]'
                        }`}
                      />
                      <div />
                    </div>

                    <div className="w-full max-w-lg grid grid-cols-3 gap-2.5">
                      {['index.html', 'about.html', 'contact.html'].map((pageFile) => (
                        <div
                          key={pageFile}
                          className={`rounded-lg border px-3 py-2.5 text-center transition-colors ${
                            syncHeaderFooter
                              ? 'bg-white border-[#BFDBFE]'
                              : 'bg-white border-[#E4E7EC]'
                          }`}
                        >
                          <div className="font-mono text-[11px] font-semibold text-[#111318]">
                            {pageFile}
                          </div>
                          <div className="text-[10px] text-[#6B7280] mt-0.5">
                            {syncHeaderFooter ? 'Synced nav' : 'Local nav'}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Hosting Target Tabs */}
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-1.5">
                    {DEPLOY_TARGETS.map((target) => {
                      const active = target.id === deployTarget;
                      return (
                        <button
                          key={target.id}
                          type="button"
                          onClick={() => setDeployTarget(target.id)}
                          className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                            active
                              ? 'bg-[#111318] border-[#111318] text-white'
                              : 'bg-white border-[#E4E7EC] text-[#525866] hover:border-[#CBD2DC] hover:text-[#111318]'
                          }`}
                        >
                          {target.name}
                        </button>
                      );
                    })}
                  </div>

                  <div className="rounded-xl border border-[#E4E7EC] overflow-hidden">
                    <div className="px-4 py-3 bg-[#F8F9FA] border-b border-[#E4E7EC] flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs text-[#525866]">{activeDeploy.summary}</span>
                      <span className="font-mono text-xs text-[#1D4ED8]">{activeDeploy.endpoint}</span>
                    </div>
                    <div className="divide-y divide-[#E4E7EC] bg-white">
                      {activeDeploy.files.map((f) => (
                        <div
                          key={f.name}
                          className="px-4 py-2.5 flex items-center justify-between gap-4 text-xs"
                        >
                          <span className="font-mono font-medium text-[#111318]">{f.name}</span>
                          <span className="text-[#6B7280] flex-1 text-right hidden sm:block">
                            {f.note}
                          </span>
                          <span className="font-mono text-[11px] text-[#6B7280] w-12 text-right tabular-nums">
                            {f.size}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ================= SECTION 3: ASYMMETRIC TEMPLATE SHOWCASE ================= */}
      <section
        ref={showcaseReveal.ref}
        className={`border-t border-[#DCE3EE] bg-gradient-to-b from-white via-[#F5F8FF] to-white transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          showcaseReveal.visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}
      >
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-18 lg:py-24">
          <div className="flex flex-wrap items-end justify-between gap-6 mb-8">
            <div className="max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1D4ED8] mb-2">
                Template Library
              </p>
              <h2 className="font-display text-3xl sm:text-[40px] font-bold tracking-[-0.03em] leading-[1.08] text-[#111318]">
                Real HTML &amp; CSS templates you can edit today.
              </h2>
            </div>
            <button
              type="button"
              onClick={() =>
                onBrowseTemplates(showcaseArea === 'All' ? undefined : { workArea: showcaseArea })
              }
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:text-[#1E40AF] whitespace-nowrap cursor-pointer"
            >
              Browse all {displayTotal || 73} templates
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Underline Category Filter Tabs */}
          <div className="flex items-center gap-5 overflow-x-auto border-b border-[#E4E7EC] mb-8 pb-px">
            {['All', ...WORK_AREAS].map((area) => {
              const active = showcaseArea === area;
              const count = area === 'All' ? displayTotal : areaCounts[area] ?? 0;
              return (
                <button
                  key={area}
                  type="button"
                  onClick={() => setShowcaseArea(area)}
                  className={`pb-3 text-sm font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                    active
                      ? 'text-[#111318] border-[#1D4ED8]'
                      : 'text-[#525866] border-transparent hover:text-[#111318]'
                  }`}
                >
                  {area}
                  {count > 0 && (
                    <span className="ml-1.5 font-mono text-xs text-[#6B7280] tabular-nums">
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {loading && showcaseTemplates.length === 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="rounded-xl border border-[#E4E7EC] overflow-hidden bg-[#F8F9FA] animate-pulse"
                >
                  <div className="h-56 bg-[#E4E7EC]" />
                  <div className="p-5 space-y-2">
                    <div className="h-4 w-2/3 bg-[#E4E7EC] rounded" />
                    <div className="h-3 w-full bg-[#E4E7EC] rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {showcaseTemplates.map((tpl, idx) => {
                const isFeatured = idx === 0 && showcaseTemplates.length >= 4;
                return (
                  <article
                    key={tpl.id}
                    className={`group rounded-2xl border border-[#E4E7EC] hover:border-[#CBD2DC] bg-white overflow-hidden flex flex-col transition-all hover:shadow-[0_20px_44px_-28px_rgba(17,19,24,0.22)] ${
                      isFeatured ? 'lg:col-span-2' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onPreviewTemplate(tpl)}
                      className="block w-full text-left cursor-pointer focus-visible:outline-2 overflow-hidden"
                    >
                      <div className="bg-[#FAFBFD] border-b border-[#E4E7EC] px-3.5 py-2 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-[#E4E7EC] group-hover:bg-[#F87171] transition-colors" />
                          <span className="w-2 h-2 rounded-full bg-[#E4E7EC] group-hover:bg-[#FBBF24] transition-colors" />
                          <span className="w-2 h-2 rounded-full bg-[#E4E7EC] group-hover:bg-[#34D399] transition-colors" />
                        </div>
                        <span className="font-mono text-[10px] text-[#6B7280] truncate">
                          {tpl.slug}.html
                        </span>
                      </div>
                      <div className="transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.015]">
                        <TemplateThumb
                          title={tpl.name}
                          html={tpl.html}
                          css={tpl.css}
                          heightClass={isFeatured ? 'h-64 sm:h-72' : 'h-56 sm:h-72 lg:h-72'}
                        />
                      </div>
                    </button>
                    <div className="p-5 flex-1 flex flex-col">
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-[11px] font-medium text-[#6B7280]">
                          {tpl.categoryName}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-[11px] text-[#6B7280] font-mono">
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-black/10"
                            style={{ backgroundColor: tpl.accentColor || '#1D4ED8' }}
                          />
                          {tpl.fontPairing.split('+')[0].trim()}
                        </span>
                      </div>
                      <h3
                        className={`font-display font-bold text-[#111318] leading-snug ${
                          isFeatured ? 'text-2xl' : 'text-lg'
                        }`}
                      >
                        {tpl.name}
                      </h3>
                      <p className="text-sm text-[#525866] leading-relaxed mt-1.5 line-clamp-2 flex-1 max-w-[62ch]">
                        {tpl.description}
                      </p>
                      <div className="pt-4 mt-4 border-t border-[#F1F3F5] flex items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => onPreviewTemplate(tpl)}
                          className="text-xs font-semibold text-[#525866] hover:text-[#111318] cursor-pointer"
                        >
                          Live preview
                        </button>
                        <button
                          type="button"
                          onClick={() => onUseTemplate(tpl)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:text-[#1E40AF] cursor-pointer"
                        >
                          Use template
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ================= SECTION 4: BRAND KIT POSTER SPECIMEN WALL ================= */}
      <section
        ref={brandKitReveal.ref}
        className={`border-t border-[#E4E7EC] bg-[#0D1016] text-white transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          brandKitReveal.visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}
      >
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-18 lg:py-24">
          <div className="flex flex-wrap items-end justify-between gap-6 mb-10">
            <div className="max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#93C5FD] mb-2">
                Global Brand Kit
              </p>
              <h2 className="font-display text-3xl sm:text-[40px] font-bold tracking-[-0.03em] leading-[1.08] text-white">
                Restyle an entire site in one click.
              </h2>
              <p className="text-sm sm:text-base text-[#CBD2DC] mt-3 leading-relaxed">
                Select any theme specimen to update the live studio preview above — palette,
                surface tone, and Google Font pairing switch together.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                heroWorkbenchRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
              }
              className="inline-flex items-center gap-1.5 text-xs font-mono text-[#93C5FD] hover:text-white cursor-pointer transition-colors"
            >
              Active: {activeTheme.name}
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {BUILTIN_THEME_PRESETS.map((preset) => {
              const selected = preset.id === activeTheme.id;
              const darkCard = isDarkHex(preset.surface);
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyThemeWithBanner(preset, true)}
                  className={`group text-left rounded-2xl overflow-hidden border transition-all cursor-pointer flex flex-col justify-between min-h-[212px] hover:-translate-y-0.5 ${
                    selected
                      ? 'ring-2 ring-[#93C5FD] border-transparent'
                      : 'border-white/15 hover:border-white/40'
                  }`}
                  style={{
                    backgroundColor: preset.surface,
                    color: preset.ink,
                  }}
                >
                  <div className="relative p-5 flex-1 flex flex-col justify-between overflow-hidden">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none select-none absolute -right-2 -bottom-4 text-[96px] font-bold leading-none opacity-[0.06] group-hover:opacity-[0.11] transition-opacity"
                      style={{
                        fontFamily: `"${preset.headingFont}", "Bricolage Grotesque", sans-serif`,
                        color: preset.ink,
                      }}
                    >
                      Aa
                    </span>
                    <div className="relative">
                      <div className="flex items-center justify-between gap-2 mb-4">
                        <span
                          className="text-[10px] font-semibold uppercase tracking-[0.1em]"
                          style={{ color: preset.primary }}
                        >
                          {selected ? 'Active theme' : preset.name}
                        </span>
                        {selected && (
                          <Check className="w-3.5 h-3.5" style={{ color: preset.primary }} />
                        )}
                      </div>
                      <div
                        className="text-[26px] font-bold leading-[1.06] tracking-tight"
                        style={{
                          fontFamily: `"${preset.headingFont}", "Bricolage Grotesque", sans-serif`,
                        }}
                      >
                        Make it yours.
                      </div>
                      <p
                        className="text-[11px] mt-1.5 leading-snug"
                        style={{
                          color: preset.muted,
                          fontFamily: `"${preset.bodyFont}", "DM Sans", sans-serif`,
                        }}
                      >
                        {preset.headingFont} + {preset.bodyFont}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between">
                      <span
                        className="inline-flex px-2.5 py-1 rounded text-[10px] font-semibold"
                        style={{
                          backgroundColor: preset.primary,
                          color: getContrastText(preset.primary),
                        }}
                      >
                        Preview
                      </span>
                      <span
                        className="font-mono text-[10px] uppercase"
                        style={{ color: preset.muted }}
                      >
                        {preset.primary}
                      </span>
                    </div>
                  </div>

                  {/* Tactile bottom palette strip */}
                  <div
                    className="grid grid-cols-4 h-2.5 border-t"
                    style={{
                      borderColor: darkCard ? 'rgba(255,255,255,0.1)' : 'rgba(17,19,24,0.08)',
                    }}
                  >
                    <span style={{ backgroundColor: preset.primary }} />
                    <span style={{ backgroundColor: preset.secondary }} />
                    <span style={{ backgroundColor: preset.ink }} />
                    <span style={{ backgroundColor: preset.muted }} />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= SECTION 5: ARCHITECTURAL QUICK-START CTA ================= */}
      <section
        className="relative border-t border-[#1E293B] text-white overflow-hidden"
        style={{
          background:
            'linear-gradient(135deg, #0F172A 0%, #1E1B4B 52%, #0F172A 100%)',
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: 'radial-gradient(rgba(148,163,184,0.28) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
            maskImage: 'radial-gradient(ellipse 70% 80% at 50% 50%, #000 10%, transparent 100%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 70% 80% at 50% 50%, #000 10%, transparent 100%)',
          }}
        />
        <div className="relative max-w-[1320px] mx-auto px-4 sm:px-6 py-20 lg:py-26 text-center">
          <div className="max-w-2xl mx-auto space-y-5">
            <h2
              className="font-display font-bold tracking-[-0.035em] leading-[1.05] text-white"
              style={{ fontSize: 'clamp(2.1rem, 4vw, 3.25rem)' }}
            >
              Start from a real template or a blank canvas.
            </h2>
            <p className="text-base sm:text-[17px] text-[#CBD5E1] leading-relaxed max-w-[50ch] mx-auto">
              Open any template in the visual studio, capture fresh inspiration with the Chrome
              extension, or pick up where you left off in your saved drafts.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
              <button
                type="button"
                onClick={() => onBrowseTemplates()}
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold rounded-lg transition-all whitespace-nowrap cursor-pointer shadow-md hover:opacity-95"
                style={{
                  background: `linear-gradient(135deg, ${activeTheme.primary} 0%, ${activeTheme.secondary} 100%)`,
                  color: onPrimary,
                }}
              >
                Explore {displayTotal || 73} Templates
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onOpenCapture}
                className="inline-flex items-center px-5 py-3.5 text-sm font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/15 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                Open Capture Studio
              </button>
              <button
                type="button"
                onClick={onOpenSites}
                className="inline-flex items-center px-3 py-3 text-sm font-semibold text-[#93C5FD] hover:text-white transition-colors whitespace-nowrap cursor-pointer"
              >
                My Sites →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Non-intrusive Theme Applied Toast with jump-to-preview action */}
      {themeBanner && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 flex items-center gap-3 px-4 py-2.5 rounded-full bg-[#111318] text-white text-xs font-medium shadow-lg border border-white/10">
          <span
            className="w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: activeTheme.primary }}
          />
          <span>Applied {themeBanner} to live preview</span>
          <button
            type="button"
            onClick={() => {
              setThemeBanner(null);
              heroWorkbenchRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }}
            className="inline-flex items-center gap-1 text-[#93C5FD] hover:text-white cursor-pointer pl-1 border-l border-white/20"
          >
            View
            <ArrowUp className="w-3 h-3" />
          </button>
        </div>
      )}
    </main>
  );
}
