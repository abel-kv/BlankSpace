import grapesjs, { type Editor } from 'grapesjs';
import {
  ArrowLeft,
  Clock,
  Download,
  ExternalLink,
  FileStack,
  Globe,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  Monitor,
  Paintbrush,
  Palette,
  Plus,
  Redo2,
  Rocket,
  RotateCcw,
  Save,
  Sliders,
  Smartphone,
  Tablet,
  Undo2,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { apiRequest } from '../lib/api.ts';
import {
  buildBrandKitCss,
  buildInheritedPage,
  buildSharedFooterHtml,
  buildSharedHeaderHtml,
  ensureSitePages,
  extractThemeFromPage,
  googleFontsHrefForKit,
  slugifyPageTitle,
} from '../lib/multiPage.ts';
import { EDITOR_BLOCKS } from '../shared/blocksLibrary.ts';
import { ELEMENTS_CATALOG } from '../shared/elementsCatalog.ts';
import { BUILTIN_THEME_PRESETS } from '../shared/themePresets.ts';
import type {
  BrandKit,
  MediaAsset,
  SitePage,
  SiteRecord,
  SiteVersionRecord,
  ThemePreset,
} from '../shared/types.ts';
import { AddElementsDrawer, type InsertableElement } from './editor/AddElementsDrawer.tsx';
import { BlocksPanel } from './editor/BlocksPanel.tsx';
import { BrandKitPanel } from './editor/BrandKitPanel.tsx';
import { MediaPanel } from './editor/MediaPanel.tsx';
import { PagesPanel } from './editor/PagesPanel.tsx';
import { ExportModal } from './ExportModal.tsx';

interface GrapesEditorProps {
  site: SiteRecord;
  initialVersions: SiteVersionRecord[];
  onBack: () => void;
  onSiteUpdated: (site: SiteRecord) => void;
}

type LeftTab = 'blocks' | 'pages' | 'brand' | 'media' | 'styles' | 'traits' | 'layers';
type DeviceMode = 'Desktop' | 'Tablet' | 'Mobile';

const DEFAULT_BRAND_KIT: BrandKit = {
  themeId: BUILTIN_THEME_PRESETS[0].id,
  primary: BUILTIN_THEME_PRESETS[0].primary,
  secondary: BUILTIN_THEME_PRESETS[0].secondary,
  surface: BUILTIN_THEME_PRESETS[0].surface,
  ink: BUILTIN_THEME_PRESETS[0].ink,
  muted: BUILTIN_THEME_PRESETS[0].muted,
  headingFont: BUILTIN_THEME_PRESETS[0].headingFont,
  bodyFont: BUILTIN_THEME_PRESETS[0].bodyFont,
  applyToAllPages: true,
};

function registerCustomBlocks(editor: Editor) {
  const bm = editor.BlockManager;
  for (const block of EDITOR_BLOCKS) {
    bm.add(block.id, {
      label: block.label,
      category: block.category,
      content: block.html,
    });
  }
}

function injectTemplateThemeVars(editor: Editor | null, html: string, css: string) {
  if (!editor) return;
  const doc = editor.Canvas.getDocument();
  if (!doc?.head) return;
  const theme = extractThemeFromPage(html, css, null);
  const varsCss = `:root {
  --bs-surface: ${theme.surface};
  --bs-ink: ${theme.ink};
  --bs-muted: ${theme.muted};
  --bs-primary: ${theme.primary};
  --bs-on-primary: ${theme.onPrimary};
  --bs-card: ${theme.card};
  --bs-border: ${theme.border};
  --bs-font-heading: ${theme.headingFont};
  --bs-font-body: ${theme.bodyFont};
}`;
  const existing = doc.getElementById('bs-template-vars');
  if (existing) {
    existing.textContent = varsCss;
  } else {
    const style = doc.createElement('style');
    style.id = 'bs-template-vars';
    style.textContent = varsCss;
    doc.head.insertBefore(style, doc.head.firstChild);
  }

  // Preserve raw CSS rules (e.g. :root, @media (prefers-color-scheme: dark), body theme, @layer, :where, @font-face)
  // and boost `body` selectors to `html > body` so they beat GrapesJS's default `body { background-color: #fff }` reset.
  const boostedCss = (css || '').replace(/(^|[},;\s])body(?=\s*[{,:])/gm, '$1html > body');
  const existingRaw = doc.getElementById('bs-raw-page-css');
  if (existingRaw) {
    existingRaw.textContent = boostedCss;
  } else if (boostedCss) {
    const rawStyle = doc.createElement('style');
    rawStyle.id = 'bs-raw-page-css';
    rawStyle.textContent = boostedCss;
    const brandStyle = doc.getElementById('bs-brand-kit');
    if (brandStyle) {
      doc.head.insertBefore(rawStyle, brandStyle);
    } else {
      doc.head.appendChild(rawStyle);
    }
  }
}

function injectBrandKitIntoCanvas(editor: Editor | null, kit: BrandKit | null) {
  if (!editor) return;
  const doc = editor.Canvas.getDocument();
  if (!doc?.head) return;

  const existingStyle = doc.getElementById('bs-brand-kit');
  const existingLink = doc.getElementById('bs-brand-fonts') as HTMLLinkElement | null;

  if (!kit) {
    existingStyle?.remove();
    return;
  }

  const fontsHref = googleFontsHrefForKit(kit);
  if (existingLink) {
    if (existingLink.href !== fontsHref) existingLink.href = fontsHref;
  } else {
    const link = doc.createElement('link');
    link.id = 'bs-brand-fonts';
    link.rel = 'stylesheet';
    link.href = fontsHref;
    doc.head.appendChild(link);
  }

  const cssText = buildBrandKitCss(kit);
  if (existingStyle) {
    existingStyle.textContent = cssText;
  } else {
    const style = doc.createElement('style');
    style.id = 'bs-brand-kit';
    style.textContent = cssText;
    doc.head.appendChild(style);
  }
}

export function GrapesEditor({
  site,
  initialVersions,
  onBack,
  onSiteUpdated,
}: GrapesEditorProps) {
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const blocksRef = useRef<HTMLDivElement | null>(null);
  const stylesRef = useRef<HTMLDivElement | null>(null);
  const traitsRef = useRef<HTMLDivElement | null>(null);
  const layersRef = useRef<HTMLDivElement | null>(null);
  const editorRef = useRef<Editor | null>(null);

  const initialPages = ensureSitePages(site);
  const [pages, setPages] = useState<SitePage[]>(initialPages);
  const [activePageId, setActivePageId] = useState<string>(initialPages[0].id);
  const [syncNav, setSyncNav] = useState<boolean>(site.syncNav !== false);

  const [brandKit, setBrandKit] = useState<BrandKit | null>(site.brandKit ?? null);
  const [themes, setThemes] = useState<ThemePreset[]>(BUILTIN_THEME_PRESETS);
  const [media, setMedia] = useState<MediaAsset[]>([]);

  const [leftTab, setLeftTab] = useState<LeftTab>('blocks');
  const [device, setDevice] = useState<DeviceMode>('Desktop');
  const [siteName, setSiteName] = useState(site.name);
  const [status, setStatus] = useState<'draft' | 'published'>(site.status);
  const [subdomain, setSubdomain] = useState(site.subdomain);
  const [versions, setVersions] = useState<SiteVersionRecord[]>(initialVersions);
  const [versionsOpen, setVersionsOpen] = useState(false);
  const [publishOpen, setPublishOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [exportInitialTab, setExportInitialTab] = useState<'html' | 'css' | 'deploy'>('html');
  const [exportPayload, setExportPayload] = useState<{
    html: string;
    css: string;
    pages: SitePage[];
  }>({ html: site.html, css: site.css, pages: initialPages });

  const [toast, setToast] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [publishSubdomain, setPublishSubdomain] = useState(site.subdomain);
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const [mobilePanelOpen, setMobilePanelOpen] = useState(false);
  const [hasSelection, setHasSelection] = useState(false);
  const [isDraggingBlock, setIsDraggingBlock] = useState(false);
  const [addElementsOpen, setAddElementsOpen] = useState(false);
  const [uploadingElementMedia, setUploadingElementMedia] = useState(false);
  const draggingBlockRef = useRef<InsertableElement | null>(null);

  const showToast = useCallback((text: string, kind: 'ok' | 'err' = 'ok') => {
    setToast({ text, kind });
    setTimeout(() => setToast(null), 3200);
  }, []);

  // Load Theme Presets (incl. Capture Studio themes) & Media Library
  useEffect(() => {
    apiRequest<{ themes: ThemePreset[] }>('/api/themes')
      .then((res) => setThemes(res.themes))
      .catch(() => {});
    apiRequest<{ media: MediaAsset[] }>('/api/media')
      .then((res) => setMedia(res.media))
      .catch(() => {});
  }, []);

  // Initialize GrapesJS once per site
  useEffect(() => {
    if (!canvasHostRef.current || !blocksRef.current || !stylesRef.current || !traitsRef.current || !layersRef.current) {
      return;
    }

    const allSitePages = ensureSitePages(site);
    const firstPage = allSitePages[0];
    const canvasStyles = [
      googleFontsHrefForKit(site.brandKit),
    ];
    if (allSitePages.some((p) => p.html.includes('data-bs-framework="bootstrap6"'))) {
      canvasStyles.push(`${window.location.origin}/vendor/bootstrap6.min.css`);
    } else if (allSitePages.some((p) => p.html.includes('data-bs-framework="bootstrap3"'))) {
      canvasStyles.push(`${window.location.origin}/vendor/bootstrap3.min.css`);
    }

    const editor = grapesjs.init({
      container: canvasHostRef.current,
      height: '100%',
      width: '100%',
      storageManager: false,
      fromElement: false,
      noticeOnUnload: false,
      canvas: { styles: canvasStyles },
      blockManager: { appendTo: blocksRef.current },
      styleManager: {
        appendTo: stylesRef.current,
        sectors: [
          {
            name: 'Typography',
            open: true,
            buildProps: ['font-family', 'font-size', 'font-weight', 'line-height', 'letter-spacing', 'color', 'text-align'],
            properties: [
              {
                property: 'font-family',
                options: [
                  { id: "'DM Sans', sans-serif", label: 'DM Sans' },
                  { id: "'Bricolage Grotesque', sans-serif", label: 'Bricolage Grotesque' },
                  { id: "'Inter', sans-serif", label: 'Inter' },
                  { id: "'Fraunces', serif", label: 'Fraunces' },
                  { id: "'Playfair Display', serif", label: 'Playfair Display' },
                  { id: "'Space Grotesk', sans-serif", label: 'Space Grotesk' },
                  { id: "'JetBrains Mono', monospace", label: 'JetBrains Mono' },
                  { id: 'Georgia, serif', label: 'Georgia Serif' },
                ],
              },
            ],
          },
          {
            name: 'Colors & Borders',
            open: true,
            buildProps: ['background-color', 'border-radius', 'border', 'box-shadow', 'opacity'],
          },
          {
            name: 'Spacing & Size',
            open: false,
            buildProps: ['width', 'max-width', 'min-height', 'padding', 'margin'],
          },
          {
            name: 'Layout',
            open: false,
            buildProps: ['display', 'flex-direction', 'justify-content', 'align-items', 'gap'],
          },
        ],
      },
      traitManager: { appendTo: traitsRef.current },
      layerManager: { appendTo: layersRef.current },
      deviceManager: {
        devices: [
          { name: 'Desktop', width: '' },
          { name: 'Tablet', width: '768px', widthMedia: '992px' },
          { name: 'Mobile', width: '375px', widthMedia: '480px' },
        ],
      },
      panels: { defaults: [] },
    });

    registerCustomBlocks(editor);

    if (firstPage.projectData && Object.keys(firstPage.projectData).length > 0) {
      editor.loadProjectData(firstPage.projectData);
    } else {
      editor.setStyle(firstPage.css);
      editor.setComponents(firstPage.html);
    }

    editor.on('component:selected', () => setHasSelection(true));
    editor.on('component:deselected', () => {
      setTimeout(() => setHasSelection(Boolean(editor.getSelected())), 0);
    });

    editor.on('load', () => {
      injectTemplateThemeVars(editor, firstPage.html || '', firstPage.css || '');
      injectBrandKitIntoCanvas(editor, site.brandKit ?? null);
      const doc = editor.Canvas.getDocument();
      if (doc) {
        const handleFrameDragOver = (ev: DragEvent) => {
          if (
            draggingBlockRef.current ||
            ev.dataTransfer?.types.includes('text/bs-block-id') ||
            ev.dataTransfer?.types.includes('text/bs-element-id')
          ) {
            ev.preventDefault();
            if (ev.dataTransfer) ev.dataTransfer.dropEffect = 'copy';
          }
        };
        const handleFrameDrop = (ev: DragEvent) => {
          const blockId = ev.dataTransfer?.getData('text/bs-block-id');
          const elId = ev.dataTransfer?.getData('text/bs-element-id');
          const item: InsertableElement | null =
            draggingBlockRef.current ||
            (blockId ? EDITOR_BLOCKS.find((b) => b.id === blockId) || null : null) ||
            (elId ? ELEMENTS_CATALOG.find((x) => x.id === elId) || null : null);
          if (!item) return;
          ev.preventDefault();
          ev.stopPropagation();
          draggingBlockRef.current = null;
          setIsDraggingBlock(false);
          setAddElementsOpen(false);
          insertBlockRef.current(item);
        };
        doc.addEventListener('dragover', handleFrameDragOver);
        doc.addEventListener('drop', handleFrameDrop);
      }
    });

    editorRef.current = editor;

    return () => {
      editor.destroy();
      editorRef.current = null;
    };
  }, [site.id]);

  // Live-update Brand Kit CSS & Google Fonts inside the canvas iframe
  useEffect(() => {
    injectBrandKitIntoCanvas(editorRef.current, brandKit);
  }, [brandKit]);

  const snapshotActivePage = useCallback(
    (sourcePages: SitePage[]): SitePage[] => {
      const ed = editorRef.current;
      if (!ed) return sourcePages;
      const html = ed.getHtml() || '';
      const css = ed.getCss() || '';
      const projectData = ed.getProjectData() as Record<string, unknown>;
      return sourcePages.map((p) =>
        p.id === activePageId ? { ...p, html, css, projectData } : p,
      );
    },
    [activePageId],
  );

  const loadPageIntoCanvas = useCallback(
    (page: SitePage) => {
      const ed = editorRef.current;
      if (!ed) return;
      if (page.projectData && Object.keys(page.projectData).length > 0) {
        ed.loadProjectData(page.projectData);
      } else {
        ed.setStyle(page.css || '');
        ed.setComponents(page.html || '');
      }
      setTimeout(() => {
        injectTemplateThemeVars(ed, page.html || '', page.css || '');
        injectBrandKitIntoCanvas(ed, brandKit);
      }, 40);
    },
    [brandKit],
  );

  const handleInsertBlock = useCallback(
    (block: InsertableElement) => {
      const ed = editorRef.current;
      if (!ed) return;
      const wrapper = ed.getWrapper();
      if (!wrapper) return;

      const selected = ed.getSelected();
      let inserted: ReturnType<Editor['addComponents']> | undefined;

      const findSectionContainer = () => {
        const directMain = wrapper.find('main')[0];
        if (directMain) return directMain;
        const firstDiv = wrapper.components().at(0);
        if (
          firstDiv &&
          ['div', 'main'].includes((firstDiv.get('tagName') || '').toLowerCase()) &&
          wrapper.components().length === 1
        ) {
          return firstDiv;
        }
        return wrapper;
      };

      const containerTags = new Set(['div', 'section', 'article', 'main', 'form', 'blockquote', 'header', 'footer', 'aside']);

      if (block.id === 'bs-navbar') {
        const root = findSectionContainer();
        inserted = root.append(block.html, { at: 0 });
      } else if (block.id === 'bs-footer') {
        const root = findSectionContainer();
        inserted = root.append(block.html);
      } else if (selected && selected !== wrapper) {
        const tag = (selected.get('tagName') || '').toLowerCase();
        if (block.isBasic && containerTags.has(tag)) {
          inserted = selected.append(block.html);
        } else {
          // For full-width section blocks, walk up from deep text nodes to the enclosing section row
          let anchor = selected;
          if (!block.isBasic) {
            let cur = anchor.parent();
            while (cur && cur !== wrapper) {
              const pTag = (cur.get('tagName') || '').toLowerCase();
              if (pTag === 'main' || (cur === wrapper.components().at(0) && wrapper.components().length === 1)) {
                break;
              }
              anchor = cur;
              cur = cur.parent();
            }
          }
          const parent = anchor.parent() || wrapper;
          const idx = parent.components().indexOf(anchor);
          inserted = parent.append(block.html, { at: idx >= 0 ? idx + 1 : undefined });
        }
      } else {
        const root = findSectionContainer();
        const children = root.components();
        let footerIdx = -1;
        for (let i = 0; i < children.length; i++) {
          const item = children.at(i);
          if (item && (item.get('tagName') || '').toLowerCase() === 'footer') {
            footerIdx = i;
            break;
          }
        }
        if (footerIdx > -1) {
          inserted = root.append(block.html, { at: footerIdx });
        } else {
          inserted = root.append(block.html);
        }
      }

      const comp = Array.isArray(inserted) ? inserted[0] : inserted;
      if (comp) {
        ed.select(comp);
        setTimeout(() => {
          const el = comp.getEl();
          if (el && typeof el.scrollIntoView === 'function') {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }, 60);
      }

      showToast(
        block.id === 'bs-image'
          ? 'Added image frame — swap it anytime from the Media tab.'
          : `Added "${block.label}" to your page.`,
      );
      setMobilePanelOpen(false);
    },
    [showToast],
  );

  const insertBlockRef = useRef(handleInsertBlock);
  useEffect(() => {
    insertBlockRef.current = handleInsertBlock;
  }, [handleInsertBlock]);

  const handleSelectPage = (nextPageId: string) => {
    if (nextPageId === activePageId) return;
    const saved = snapshotActivePage(pages);
    setPages(saved);
    const target = saved.find((p) => p.id === nextPageId);
    if (target) {
      setActivePageId(target.id);
      loadPageIntoCanvas(target);
    }
  };

  const handleAddPage = (
    title: string,
    baseSlug: string,
    starterHtml: string,
    inheritChrome = true,
  ) => {
    const saved = snapshotActivePage(pages);
    const sourcePage = saved.find((p) => p.id === activePageId) || saved[0];
    let slug = slugifyPageTitle(baseSlug);
    const used = new Set(saved.map((p) => p.slug));
    let n = 2;
    while (used.has(slug)) {
      slug = `${slugifyPageTitle(baseSlug)}-${n++}`;
    }

    const newPage: SitePage = {
      id: `page-${Date.now().toString(36)}`,
      slug,
      title,
      isHome: false,
      showInNav: true,
      html: starterHtml,
      css: '',
      projectData: null,
    };
    const nextPages: SitePage[] = [...saved, newPage];

    if (inheritChrome && sourcePage) {
      const inherited = buildInheritedPage({
        siteName,
        sourceHtml: sourcePage.html || '',
        sourceCss: sourcePage.css || '',
        pages: nextPages,
        newPageSlug: slug,
        newPageTitle: title,
        sectionHtml: starterHtml,
        brandKit,
        syncNav,
        mode: 'editor',
      });
      newPage.html = inherited.html;
      newPage.css = inherited.css;
    } else if (syncNav) {
      const header = buildSharedHeaderHtml({
        siteName,
        pages: nextPages,
        activeSlug: slug,
        mode: 'editor',
        logoUrl: brandKit?.logoUrl,
        logoAlt: brandKit?.logoAlt,
        syncNav,
      });
      const footer = buildSharedFooterHtml({ siteName, pages: nextPages, mode: 'editor' });
      newPage.html = `${header}\n${starterHtml}\n${footer}`;
    }

    setPages(nextPages);
    setActivePageId(newPage.id);
    loadPageIntoCanvas(newPage);
    showToast(
      inheritChrome
        ? `Added "${title}" using the current page theme, header & footer.`
        : `Added "${title}" page.`,
    );
  };

  const handleDuplicatePage = (pageId: string) => {
    const saved = snapshotActivePage(pages);
    const src = saved.find((p) => p.id === pageId);
    if (!src) return;
    let slug = `${src.slug}-copy`;
    const used = new Set(saved.map((p) => p.slug));
    let n = 2;
    while (used.has(slug)) slug = `${src.slug}-copy-${n++}`;
    const copy: SitePage = {
      ...src,
      id: `page-${Date.now().toString(36)}`,
      slug,
      title: `${src.title} Copy`,
      isHome: false,
      projectData: src.projectData ? JSON.parse(JSON.stringify(src.projectData)) : null,
    };
    const next = [...saved, copy];
    setPages(next);
    setActivePageId(copy.id);
    loadPageIntoCanvas(copy);
    showToast(`Duplicated "${src.title}".`);
  };

  const handleRenamePage = (pageId: string, title: string, slug: string) => {
    setPages((prev) =>
      prev.map((p) => (p.id === pageId ? { ...p, title, slug: p.isHome ? 'index' : slug } : p)),
    );
  };

  const handleMovePage = (pageId: string, dir: 'up' | 'down') => {
    setPages((prev) => {
      const idx = prev.findIndex((p) => p.id === pageId);
      if (idx === -1) return prev;
      const targetIdx = dir === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= prev.length) return prev;
      const next = [...prev];
      const [moved] = next.splice(idx, 1);
      next.splice(targetIdx, 0, moved);
      return next;
    });
  };

  const handleToggleNav = (pageId: string) => {
    setPages((prev) =>
      prev.map((p) => (p.id === pageId ? { ...p, showInNav: p.showInNav === false } : p)),
    );
  };

  const handleDeletePage = (pageId: string) => {
    const saved = snapshotActivePage(pages);
    if (saved.length <= 1) return;
    const next = saved.filter((p) => p.id !== pageId);
    setPages(next);
    if (activePageId === pageId) {
      setActivePageId(next[0].id);
      loadPageIntoCanvas(next[0]);
    }
    showToast('Page deleted.');
  };

  const handleApplySharedChromeNow = () => {
    const ed = editorRef.current;
    const activePage = pages.find((p) => p.id === activePageId) || pages[0];
    if (!ed || !activePage) return;

    const headerHtml = buildSharedHeaderHtml({
      siteName,
      pages,
      activeSlug: activePage.slug,
      mode: 'editor',
      logoUrl: brandKit?.logoUrl,
      logoAlt: brandKit?.logoAlt,
      syncNav,
    });
    const footerHtml = buildSharedFooterHtml({ siteName, pages, mode: 'editor' });

    let html = ed.getHtml() || '';
    const hasSharedHeader = /data-bs-shared=["']header["']/i.test(html);
    const hasNativeHeader = /<header\b/i.test(html);
    const hasSharedFooter = /data-bs-shared=["']footer["']/i.test(html);
    const hasNativeFooter = /<footer\b/i.test(html);

    if (hasSharedHeader) {
      html = html.replace(/<header[^>]*data-bs-shared=["']header["'][\s\S]*?<\/header>/i, headerHtml);
    } else if (!hasNativeHeader) {
      html = `${headerHtml}\n${html}`;
    } else {
      // Keep the template's native header styling and update matching nav links
      for (const p of pages) {
        const escapedTitle = p.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const re = new RegExp(`(<a\\b[^>]*?href=["'])([^"']*)(["'][^>]*>\\s*${escapedTitle}\\s*<\\/a>)`, 'i');
        if (re.test(html)) html = html.replace(re, `$1#page-${p.slug}$3`);
      }
    }

    if (hasSharedFooter) {
      html = html.replace(/<footer[^>]*data-bs-shared=["']footer["'][\s\S]*?<\/footer>/i, footerHtml);
    } else if (!hasNativeFooter) {
      html = `${html}\n${footerHtml}`;
    }

    const css = ed.getCss() || '';
    ed.setStyle(css);
    ed.setComponents(html);
    injectBrandKitIntoCanvas(ed, brandKit);
    showToast('Synced header, footer & nav links while keeping template styling.');
  };

  const handleDevice = (next: DeviceMode) => {
    setDevice(next);
    editorRef.current?.setDevice(next);
  };

  const handleSave = async (note?: string): Promise<SiteRecord | null> => {
    setSaving(true);
    try {
      const nextPages = snapshotActivePage(pages);
      setPages(nextPages);
      const home = nextPages.find((p) => p.isHome) || nextPages[0];
      const res = await apiRequest<{ site: SiteRecord; versions: SiteVersionRecord[] }>(
        `/api/sites/${site.id}`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            name: siteName,
            html: home.html,
            css: home.css,
            projectData: home.projectData,
            pages: nextPages,
            syncNav,
            brandKit,
            versionNote: note || 'Saved draft',
          }),
        },
      );
      setVersions(res.versions);
      onSiteUpdated(res.site);
      showToast('Draft saved with all pages & Brand Kit.');
      return res.site;
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save draft.', 'err');
      return null;
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async (e: FormEvent) => {
    e.preventDefault();
    setPublishing(true);
    try {
      const nextPages = snapshotActivePage(pages);
      setPages(nextPages);
      const home = nextPages.find((p) => p.isHome) || nextPages[0];
      const res = await apiRequest<{ site: SiteRecord; versions: SiteVersionRecord[] }>(
        `/api/sites/${site.id}/publish`,
        {
          method: 'POST',
          body: JSON.stringify({
            subdomain: publishSubdomain.trim(),
            html: home.html,
            css: home.css,
            projectData: home.projectData,
            pages: nextPages,
            syncNav,
            brandKit,
          }),
        },
      );
      setStatus(res.site.status);
      setSubdomain(res.site.subdomain);
      setPublishSubdomain(res.site.subdomain);
      setVersions(res.versions);
      onSiteUpdated(res.site);
      setPublishOpen(false);
      showToast(`Published live at /s/${res.site.subdomain}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not publish site.', 'err');
    } finally {
      setPublishing(false);
    }
  };

  const handleRestore = async (versionId: string) => {
    setRestoringId(versionId);
    try {
      const res = await apiRequest<{ site: SiteRecord; versions: SiteVersionRecord[] }>(
        `/api/sites/${site.id}/versions/${versionId}/restore`,
        { method: 'POST' },
      );
      setVersions(res.versions);
      const restoredPages = ensureSitePages(res.site);
      setPages(restoredPages);
      setActivePageId(restoredPages[0].id);
      if (res.site.brandKit !== undefined) setBrandKit(res.site.brandKit);
      onSiteUpdated(res.site);
      loadPageIntoCanvas(restoredPages[0]);
      showToast('Restored selected version into the canvas.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not restore version.', 'err');
    } finally {
      setRestoringId(null);
    }
  };

  const handleInsertMedia = (asset: MediaAsset) => {
    const ed = editorRef.current;
    if (!ed) return;
    const widthStyle = asset.width ? `width:${asset.width}px;max-width:100%;` : 'max-width:100%;';
    const html = `<img src="${asset.url}" alt="${(asset.alt || asset.name).replace(/"/g, '&quot;')}" style="${widthStyle}height:auto;display:block;" />`;
    const selected = ed.getSelected();
    if (selected) {
      selected.append(html);
    } else {
      ed.addComponents(html);
    }
    showToast(`Inserted "${asset.name}" into canvas.`);
  };

  const handleUploadFromElementsDrawer = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      showToast('Only image files (PNG, JPG, WebP, GIF, SVG) are allowed.', 'err');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('Image must be smaller than 5 MB.', 'err');
      return;
    }
    setUploadingElementMedia(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read file.'));
        reader.readAsDataURL(file);
      });
      const res = await apiRequest<{ asset: MediaAsset }>('/api/media', {
        method: 'POST',
        body: JSON.stringify({
          name: file.name.replace(/\.[^.]+$/, ''),
          dataUrl,
          alt: file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '),
        }),
      });
      setMedia((prev) => [res.asset, ...prev]);
      handleInsertMedia(res.asset);
      setAddElementsOpen(false);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Upload failed.', 'err');
    } finally {
      setUploadingElementMedia(false);
    }
  };

  const handleSetSiteLogo = (asset: MediaAsset) => {
    const base = brandKit || DEFAULT_BRAND_KIT;
    setBrandKit({ ...base, logoUrl: asset.url, logoAlt: asset.alt || asset.name });
    showToast(`Set "${asset.name}" as your site logo.`);
  };

  const handleDeleteTheme = async (themeId: string) => {
    try {
      await apiRequest(`/api/themes/${themeId}`, { method: 'DELETE' });
      setThemes((prev) => prev.filter((t) => t.id !== themeId));
      showToast('Removed saved theme.');
    } catch {
      showToast('Could not delete theme.', 'err');
    }
  };

  const openExport = async (initial: 'html' | 'css' | 'deploy') => {
    const nextPages = snapshotActivePage(pages);
    setPages(nextPages);
    const home = nextPages.find((p) => p.isHome) || nextPages[0];
    setExportPayload({ html: home.html, css: home.css, pages: nextPages });
    setExportInitialTab(initial);
    if (initial === 'deploy') {
      await handleSave('Snapshot before direct deploy');
    }
    setExportOpen(true);
  };

  const activePage = pages.find((p) => p.id === activePageId) || pages[0];

  return (
    <div className="blankspace-gjs-root fixed inset-0 z-40 flex flex-col bg-[#F8F9FA]">
      {/* Editor Top Toolbar */}
      <header className="h-14 bg-white border-b border-[#E4E7EC] px-3 sm:px-4 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#525866] hover:text-[#111318] hover:bg-[#F1F3F5] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">My Sites</span>
          </button>
          <input
            type="text"
            aria-label="Site name"
            value={siteName}
            onChange={(e) => setSiteName(e.target.value)}
            className="text-sm font-semibold text-[#111318] bg-transparent hover:bg-[#F8F9FA] focus:bg-white border border-transparent focus:border-[#CBD2DC] rounded-md px-2 py-1 min-w-[100px] max-w-[170px] truncate focus:outline-none"
          />
          {pages.length > 1 && (
            <select
              value={activePageId}
              onChange={(e) => handleSelectPage(e.target.value)}
              aria-label="Active page"
              className="hidden sm:block text-xs font-medium bg-[#F1F3F5] text-[#111318] px-2 py-1 rounded-md focus:outline-none cursor-pointer"
            >
              {pages.map((p) => (
                <option key={p.id} value={p.id}>
                  Page: {p.title}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Center Device Switcher + Undo/Redo */}
        <div className="hidden md:flex items-center gap-2">
          <div className="flex items-center gap-0.5 p-1 bg-[#F1F3F5] rounded-lg">
            {(
              [
                { id: 'Desktop', Icon: Monitor },
                { id: 'Tablet', Icon: Tablet },
                { id: 'Mobile', Icon: Smartphone },
              ] as const
            ).map(({ id, Icon }) => (
              <button
                key={id}
                type="button"
                title={`${id} view`}
                aria-label={`${id} view`}
                onClick={() => handleDevice(id)}
                className={`p-1.5 rounded-md cursor-pointer transition-colors ${
                  device === id ? 'bg-white text-[#1D4ED8] shadow-xs' : 'text-[#525866] hover:text-[#111318]'
                }`}
              >
                <Icon className="w-4 h-4" />
              </button>
            ))}
          </div>

          <div className="flex items-center gap-0.5 border-l border-[#E4E7EC] pl-2">
            <button
              type="button"
              title="Undo"
              aria-label="Undo"
              onClick={() => editorRef.current?.UndoManager.undo()}
              className="p-1.5 rounded-md text-[#525866] hover:text-[#111318] hover:bg-[#F1F3F5] cursor-pointer"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              title="Redo"
              aria-label="Redo"
              onClick={() => editorRef.current?.UndoManager.redo()}
              className="p-1.5 rounded-md text-[#525866] hover:text-[#111318] hover:bg-[#F1F3F5] cursor-pointer"
            >
              <Redo2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setAddElementsOpen(true)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Add Elements</span>
            <span className="sm:hidden">Add</span>
          </button>
          <button
            type="button"
            onClick={() => setMobilePanelOpen((p) => !p)}
            className="lg:hidden inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#111318] bg-[#F1F3F5] rounded-lg cursor-pointer"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            Tools
          </button>
          <button
            type="button"
            onClick={() => setVersionsOpen(true)}
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#525866] hover:text-[#111318] hover:bg-[#F1F3F5] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Clock className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">History</span>
          </button>
          <button
            type="button"
            onClick={() => void openExport('html')}
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#525866] hover:text-[#111318] hover:bg-[#F1F3F5] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">Export</span>
          </button>
          <button
            type="button"
            onClick={() => void openExport('deploy')}
            className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Rocket className="w-3.5 h-3.5" />
            Deploy
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSave()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#111318] bg-[#F1F3F5] hover:bg-[#E4E7EC] disabled:opacity-60 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Saving…' : 'Save'}
          </button>
          <button
            type="button"
            onClick={() => setPublishOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5" />
            Publish
          </button>
        </div>
      </header>

      {/* Main Editor Workspace */}
      <div className="flex-1 flex min-h-0 relative">
        {/* Left Sidebar: Site Structure + GrapesJS Inspector */}
        <aside
          className={`${
            mobilePanelOpen ? 'flex absolute inset-y-0 left-0 z-30 shadow-xl' : 'hidden'
          } lg:flex w-80 bg-white border-r border-[#E4E7EC] flex-col shrink-0 min-h-0`}
        >
          {/* Row 1: Builder & Site Tools */}
          <div className="grid grid-cols-4 border-b border-[#E4E7EC] shrink-0">
            {(
              [
                { id: 'blocks', label: 'Blocks', Icon: LayoutGrid },
                { id: 'pages', label: 'Pages', Icon: FileStack },
                { id: 'brand', label: 'Brand', Icon: Palette },
                { id: 'media', label: 'Media', Icon: ImageIcon },
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = leftTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setLeftTab(id)}
                  className={`flex flex-col items-center justify-center py-2.5 text-[11px] font-medium border-b-2 transition-colors cursor-pointer ${
                    active
                      ? 'text-[#1D4ED8] border-[#1D4ED8] bg-[#EFF6FF]/60'
                      : 'text-[#525866] border-transparent hover:text-[#111318]'
                  }`}
                >
                  <Icon className="w-4 h-4 mb-0.5" />
                  {label}
                </button>
              );
            })}
          </div>

          {/* Row 2: Element Inspector */}
          <div className="grid grid-cols-3 border-b border-[#E4E7EC] bg-[#F8F9FA] shrink-0">
            {(
              [
                { id: 'styles', label: 'Style', Icon: Paintbrush },
                { id: 'traits', label: 'Props', Icon: Sliders },
                { id: 'layers', label: 'Layers', Icon: Layers },
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = leftTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setLeftTab(id)}
                  className={`flex items-center justify-center gap-1 py-2 text-[11px] font-medium border-b-2 transition-colors cursor-pointer ${
                    active
                      ? 'text-[#1D4ED8] border-[#1D4ED8] bg-white'
                      : 'text-[#525866] border-transparent hover:text-[#111318]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </button>
              );
            })}
          </div>

          <div className="flex-1 overflow-y-auto min-h-0 flex flex-col">
            <div ref={blocksRef} className="hidden" />
            {leftTab === 'blocks' && (
              <BlocksPanel
                hasSelection={hasSelection}
                onInsertBlock={handleInsertBlock}
                onDragBlockStart={(block) => {
                  draggingBlockRef.current = block;
                  setIsDraggingBlock(Boolean(block));
                }}
                onOpenAddElements={() => setAddElementsOpen(true)}
              />
            )}
            <div ref={stylesRef} className={leftTab === 'styles' ? 'block' : 'hidden'} />
            <div ref={traitsRef} className={leftTab === 'traits' ? 'block' : 'hidden'} />
            <div ref={layersRef} className={leftTab === 'layers' ? 'block' : 'hidden'} />

            {leftTab === 'pages' && (
              <PagesPanel
                siteName={siteName}
                categoryName={site.categoryName}
                pages={pages}
                activePageId={activePageId}
                syncNav={syncNav}
                onSelectPage={handleSelectPage}
                onAddPage={handleAddPage}
                onDuplicatePage={handleDuplicatePage}
                onRenamePage={handleRenamePage}
                onMovePage={handleMovePage}
                onToggleNav={handleToggleNav}
                onDeletePage={handleDeletePage}
                onToggleSyncNav={setSyncNav}
                onApplySharedChromeNow={handleApplySharedChromeNow}
              />
            )}

            {leftTab === 'brand' && (
              <BrandKitPanel
                brandKit={brandKit || DEFAULT_BRAND_KIT}
                themes={themes}
                media={media}
                onChange={(next) => setBrandKit(next)}
                onApplyPreset={(preset) => {
                  setBrandKit({
                    themeId: preset.id,
                    primary: preset.primary,
                    secondary: preset.secondary,
                    surface: preset.surface,
                    ink: preset.ink,
                    muted: preset.muted,
                    headingFont: preset.headingFont,
                    bodyFont: preset.bodyFont,
                    logoUrl: brandKit?.logoUrl,
                    logoAlt: brandKit?.logoAlt,
                    applyToAllPages: true,
                  });
                  showToast(`Applied "${preset.name}" across all pages.`);
                }}
                onReset={() => {
                  setBrandKit(null);
                  showToast('Reset to original template colors & fonts.');
                }}
                onDeleteTheme={(id) => void handleDeleteTheme(id)}
              />
            )}

            {leftTab === 'media' && (
              <MediaPanel
                media={media}
                currentLogoUrl={brandKit?.logoUrl}
                onMediaChanged={setMedia}
                onInsertImage={handleInsertMedia}
                onSetSiteLogo={handleSetSiteLogo}
                onNotify={showToast}
              />
            )}
          </div>

          {status === 'published' && (
            <div className="p-3 border-t border-[#E4E7EC] bg-[#F8F9FA]">
              <a
                href={activePage && !activePage.isHome ? `/s/${subdomain}/${activePage.slug}` : `/s/${subdomain}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between text-xs font-medium text-[#1D4ED8] hover:underline"
              >
                <span className="truncate">
                  /s/{subdomain}{activePage && !activePage.isHome ? `/${activePage.slug}` : ''}
                </span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0 ml-2" />
              </a>
            </div>
          )}
        </aside>

        {/* GrapesJS Live Visual Canvas */}
        <div
          className={`flex-1 min-w-0 min-h-0 relative bg-[#E9ECEF] ${
            isDraggingBlock ? 'ring-2 ring-inset ring-[#1D4ED8]' : ''
          }`}
          onDragOver={(e) => {
            if (
              draggingBlockRef.current ||
              e.dataTransfer.types.includes('text/bs-block-id') ||
              e.dataTransfer.types.includes('text/bs-element-id')
            ) {
              e.preventDefault();
              e.dataTransfer.dropEffect = 'copy';
            }
          }}
          onDrop={(e) => {
            const blockId = e.dataTransfer.getData('text/bs-block-id');
            const elId = e.dataTransfer.getData('text/bs-element-id');
            const item: InsertableElement | null =
              draggingBlockRef.current ||
              (blockId ? EDITOR_BLOCKS.find((b) => b.id === blockId) || null : null) ||
              (elId ? ELEMENTS_CATALOG.find((x) => x.id === elId) || null : null);
            if (!item) return;
            e.preventDefault();
            draggingBlockRef.current = null;
            setIsDraggingBlock(false);
            setAddElementsOpen(false);
            handleInsertBlock(item);
          }}
        >
          <div ref={canvasHostRef} className="w-full h-full" />
        </div>

        {/* Version History Slide-Over Drawer (F8) */}
        {versionsOpen && (
          <div className="w-80 bg-white border-l border-[#E4E7EC] flex flex-col shrink-0 z-20 absolute inset-y-0 right-0 lg:static shadow-lg lg:shadow-none">
            <div className="px-4 py-3.5 border-b border-[#E4E7EC] flex items-center justify-between">
              <h2 className="font-display text-sm font-semibold text-[#111318]">
                Version History
              </h2>
              <button
                type="button"
                aria-label="Close history"
                onClick={() => setVersionsOpen(false)}
                className="p-1 rounded-md text-[#525866] hover:bg-[#F1F3F5] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto divide-y divide-[#F1F3F5]">
              {versions.length === 0 ? (
                <p className="p-4 text-xs text-[#6B7280]">No snapshots saved yet.</p>
              ) : (
                versions.map((ver, idx) => (
                  <div key={ver.id} className="p-4 space-y-2">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xs font-semibold text-[#111318] font-mono tabular-nums">
                        Version {ver.versionNumber}
                      </span>
                      <span className="text-[11px] text-[#6B7280] tabular-nums">
                        {new Date(ver.createdAt).toLocaleString([], {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <p className="text-xs text-[#525866] leading-snug">{ver.note}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-[#6B7280]">{ver.createdBy}</span>
                      {idx > 0 ? (
                        <button
                          type="button"
                          disabled={restoringId === ver.id}
                          onClick={() => void handleRestore(ver.id)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#1D4ED8] hover:underline cursor-pointer disabled:opacity-60"
                        >
                          <RotateCcw className="w-3 h-3" />
                          {restoringId === ver.id ? 'Restoring…' : 'Restore'}
                        </button>
                      ) : (
                        <span className="text-[11px] text-[#16A34A] font-medium">Current</span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-lg text-sm font-medium border shadow-sm ${
            toast.kind === 'ok'
              ? 'bg-white text-[#111318] border-[#CBD2DC]'
              : 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]'
          }`}
        >
          {toast.text}
        </div>
      )}

      {/* Publish Subdomain Modal (F6) */}
      {publishOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#111318]/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Publish site"
        >
          <form
            onSubmit={handlePublish}
            className="bg-white w-full max-w-md rounded-xl border border-[#E4E7EC] p-6 space-y-4"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#111318]">
                  Publish site
                </h2>
                <p className="text-sm text-[#525866] mt-1">
                  All {pages.length} {pages.length === 1 ? 'page' : 'pages'} and your Brand Kit will go live immediately.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close publish dialog"
                onClick={() => setPublishOpen(false)}
                className="p-1.5 rounded-lg text-[#525866] hover:bg-[#F1F3F5] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#111318] mb-1.5">
                Subdomain
              </label>
              <div className="flex items-center border border-[#CBD2DC] rounded-lg overflow-hidden focus-within:border-[#1D4ED8]">
                <input
                  type="text"
                  required
                  value={publishSubdomain}
                  onChange={(e) =>
                    setPublishSubdomain(
                      e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'),
                    )
                  }
                  className="flex-1 px-3 py-2.5 text-sm font-mono focus:outline-none"
                />
                <span className="px-3 py-2.5 bg-[#F1F3F5] text-xs font-mono text-[#525866] border-l border-[#E4E7EC]">
                  .blankspace.app
                </span>
              </div>
              <p className="text-xs text-[#6B7280] mt-1.5">
                Live route: <span className="font-mono">/s/{publishSubdomain || 'your-site'}</span>
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPublishOpen(false)}
                className="px-4 py-2 text-sm font-medium text-[#525866] hover:bg-[#F1F3F5] rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={publishing}
                className="px-5 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 rounded-lg cursor-pointer"
              >
                {publishing ? 'Publishing…' : 'Publish Now'}
              </button>
            </div>
          </form>
        </div>
      )}

      <AddElementsDrawer
        open={addElementsOpen}
        onClose={() => setAddElementsOpen(false)}
        onInsertElement={(el) => {
          handleInsertBlock(el);
          setAddElementsOpen(false);
        }}
        onDragElementStart={(el) => {
          draggingBlockRef.current = el;
          setIsDraggingBlock(Boolean(el));
        }}
        onUploadFile={handleUploadFromElementsDrawer}
        uploading={uploadingElementMedia}
      />

      <ExportModal
        open={exportOpen}
        siteId={site.id}
        siteName={siteName}
        subdomain={subdomain}
        html={exportPayload.html}
        css={exportPayload.css}
        pages={exportPayload.pages}
        brandKit={brandKit}
        syncNav={syncNav}
        initialTab={exportInitialTab}
        onClose={() => setExportOpen(false)}
      />
    </div>
  );
}
