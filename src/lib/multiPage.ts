import type { BrandKit, SitePage, SiteRecord } from '../shared/types.ts';

export function slugifyPageTitle(raw: string): string {
  const s = raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);
  return s || `page-${Date.now().toString(36).slice(-4)}`;
}

export function ensureSitePages(site: Pick<SiteRecord, 'html' | 'css' | 'projectData' | 'pages'>): SitePage[] {
  if (Array.isArray(site.pages) && site.pages.length > 0) {
    return site.pages.map((p, idx) => ({
      ...p,
      slug: p.slug || (idx === 0 ? 'index' : slugifyPageTitle(p.title)),
      isHome: idx === 0 ? true : Boolean(p.isHome && idx === site.pages!.findIndex((x) => x.isHome)),
      showInNav: p.showInNav !== false,
    }));
  }
  return [
    {
      id: 'page-home',
      slug: 'index',
      title: 'Home',
      isHome: true,
      showInNav: true,
      html: site.html || '',
      css: site.css || '',
      projectData: site.projectData ?? null,
    },
  ];
}

export function googleFontsHrefForKit(kit?: BrandKit | null): string {
  const families = new Set<string>(['Bricolage Grotesque', 'DM Sans', 'JetBrains Mono']);
  if (kit?.headingFont) families.add(kit.headingFont.trim());
  if (kit?.bodyFont) families.add(kit.bodyFont.trim());
  const params = Array.from(families)
    .filter(Boolean)
    .map((f) => {
      const encoded = encodeURIComponent(f).replace(/%20/g, '+');
      if (f === 'JetBrains Mono') return `family=${encoded}:wght@400;500;600`;
      if (['Cormorant Garamond', 'Playfair Display', 'Fraunces', 'Source Serif 4', 'DM Serif Display'].includes(f)) {
        return `family=${encoded}:wght@400;500;600;700`;
      }
      return `family=${encoded}:wght@400;500;600;700`;
    })
    .join('&');
  return `https://fonts.googleapis.com/css2?${params}&display=swap`;
}

export function buildBrandKitCss(kit?: BrandKit | null): string {
  if (!kit) return '';
  const heading = `'${kit.headingFont.replace(/'/g, '')}', system-ui, sans-serif`;
  const body = `'${kit.bodyFont.replace(/'/g, '')}', system-ui, sans-serif`;
  const lines = [
    `:root {`,
    `  --bs-primary: ${kit.primary};`,
    `  --bs-secondary: ${kit.secondary};`,
    `  --bs-surface: ${kit.surface};`,
    `  --bs-ink: ${kit.ink};`,
    `  --bs-muted: ${kit.muted};`,
    `  --bs-font-heading: ${heading};`,
    `  --bs-font-body: ${body};`,
    `}`,
    `body, .bs-site { background-color: ${kit.surface} !important; color: ${kit.ink} !important; font-family: ${body} !important; }`,
    `h1, h2, h3, h4, .font-display { font-family: ${heading} !important; color: ${kit.ink}; }`,
    `.bs-shared-header { background: ${kit.surface}; border-bottom: 1px solid color-mix(in srgb, ${kit.ink} 12%, transparent); }`,
    `.bs-shared-header a.bs-nav-link { color: ${kit.muted}; text-decoration: none; font-size: 14px; font-weight: 500; transition: color 0.15s ease; }`,
    `.bs-shared-header a.bs-nav-link:hover, .bs-shared-header a.bs-nav-link.is-active { color: ${kit.primary}; }`,
    `.bs-shared-brand { color: ${kit.ink}; text-decoration: none; font-family: ${heading}; font-weight: 700; font-size: 17px; display: inline-flex; align-items: center; gap: 10px; }`,
    `.bs-shared-footer { background: ${kit.surface}; border-top: 1px solid color-mix(in srgb, ${kit.ink} 12%, transparent); color: ${kit.muted}; }`,
    `.bs-btn-primary, a[class*="cta"], button[type="submit"] { background-color: ${kit.primary} !important; color: #ffffff !important; border-color: ${kit.primary} !important; }`,
    `[data-bs-brand-accent] { color: ${kit.primary} !important; }`,
  ];
  return lines.join('\n');
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function buildSharedHeaderHtml(opts: {
  siteName: string;
  pages: SitePage[];
  activeSlug: string;
  mode: 'editor' | 'published' | 'export';
  subdomain?: string;
  logoUrl?: string;
  logoAlt?: string;
  syncNav?: boolean;
}): string {
  const navPages = opts.pages.filter((p) => p.showInNav !== false);
  const homePage = opts.pages.find((p) => p.isHome) || opts.pages[0];
  const hrefFor = (p: SitePage) => {
    if (opts.mode === 'published' && opts.subdomain) {
      return p.id === homePage?.id ? `/s/${opts.subdomain}` : `/s/${opts.subdomain}/${p.slug}`;
    }
    if (opts.mode === 'export') {
      return p.id === homePage?.id ? './index.html' : `./${p.slug}.html`;
    }
    return `#page-${p.slug}`;
  };

  const brandInner = opts.logoUrl
    ? `<img src="${escapeHtml(opts.logoUrl)}" alt="${escapeHtml(opts.logoAlt || opts.siteName)}" style="height:30px;width:auto;object-fit:contain;display:block;" /><span>${escapeHtml(opts.siteName)}</span>`
    : `<span>${escapeHtml(opts.siteName)}</span>`;

  const links = opts.syncNav === false
    ? ''
    : navPages
        .map(
          (p) =>
            `<a href="${escapeHtml(hrefFor(p))}" class="bs-nav-link${p.slug === opts.activeSlug ? ' is-active' : ''}">${escapeHtml(p.title)}</a>`,
        )
        .join('');

  return `<header class="bs-shared-header" data-bs-shared="header" style="padding:14px 24px;">
  <div style="max-width:1180px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;gap:20px;flex-wrap:wrap;">
    <a href="${escapeHtml(homePage ? hrefFor(homePage) : '#')}" class="bs-shared-brand">${brandInner}</a>
    <nav aria-label="Primary navigation" style="display:flex;align-items:center;gap:22px;flex-wrap:wrap;">${links}</nav>
  </div>
</header>`;
}

export function buildSharedFooterHtml(opts: {
  siteName: string;
  pages: SitePage[];
  mode: 'editor' | 'published' | 'export';
  subdomain?: string;
}): string {
  const navPages = opts.pages.filter((p) => p.showInNav !== false);
  const homePage = opts.pages.find((p) => p.isHome) || opts.pages[0];
  const hrefFor = (p: SitePage) => {
    if (opts.mode === 'published' && opts.subdomain) {
      return p.id === homePage?.id ? `/s/${opts.subdomain}` : `/s/${opts.subdomain}/${p.slug}`;
    }
    if (opts.mode === 'export') {
      return p.id === homePage?.id ? './index.html' : `./${p.slug}.html`;
    }
    return `#page-${p.slug}`;
  };
  const links = navPages
    .map(
      (p) =>
        `<a href="${escapeHtml(hrefFor(p))}" style="color:inherit;text-decoration:none;font-size:13px;">${escapeHtml(p.title)}</a>`,
    )
    .join('');

  return `<footer class="bs-shared-footer" data-bs-shared="footer" style="padding:28px 24px;font-size:13px;">
  <div style="max-width:1180px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;">
    <span>© ${new Date().getFullYear()} ${escapeHtml(opts.siteName)}</span>
    <div style="display:flex;align-items:center;gap:18px;flex-wrap:wrap;">${links}</div>
  </div>
</footer>`;
}

export function composePageDocument(opts: {
  siteName: string;
  pages: SitePage[];
  page: SitePage;
  brandKit?: BrandKit | null;
  sharedHeaderHtml?: string;
  sharedFooterHtml?: string;
  syncNav?: boolean;
  mode: 'editor' | 'published' | 'export';
  subdomain?: string;
}): { html: string; css: string; fontsHref: string } {
  let bodyHtml = opts.page.html || '';
  const hasSharedHeader = /data-bs-shared=["']header["']/i.test(bodyHtml);
  const hasSharedFooter = /data-bs-shared=["']footer["']/i.test(bodyHtml);
  const hasNativeHeader = /<header\b/i.test(bodyHtml);
  const hasNativeFooter = /<footer\b/i.test(bodyHtml);

  const shouldInjectHeader =
    opts.syncNav !== false &&
    (hasSharedHeader || (!hasNativeHeader && (opts.pages.length > 1 || Boolean(opts.sharedHeaderHtml) || Boolean(opts.brandKit?.logoUrl))));
  const shouldInjectFooter =
    opts.syncNav !== false &&
    (hasSharedFooter || (!hasNativeFooter && (opts.pages.length > 1 || Boolean(opts.sharedFooterHtml))));

  if (shouldInjectHeader) {
    const header =
      opts.sharedHeaderHtml && opts.sharedHeaderHtml.trim()
        ? opts.sharedHeaderHtml
        : buildSharedHeaderHtml({
            siteName: opts.siteName,
            pages: opts.pages,
            activeSlug: opts.page.slug,
            mode: opts.mode,
            subdomain: opts.subdomain,
            logoUrl: opts.brandKit?.logoUrl,
            logoAlt: opts.brandKit?.logoAlt,
            syncNav: opts.syncNav,
          });
    if (hasSharedHeader) {
      bodyHtml = bodyHtml.replace(/<header[^>]*data-bs-shared=["']header["'][\s\S]*?<\/header>/i, header);
    } else {
      bodyHtml = `${header}\n${bodyHtml}`;
    }
  } else if (opts.syncNav !== false && hasNativeHeader && opts.pages.length > 1) {
    bodyHtml = updateNativeHeaderHrefLinks(bodyHtml, opts);
  }

  if (shouldInjectFooter) {
    const footer =
      opts.sharedFooterHtml && opts.sharedFooterHtml.trim()
        ? opts.sharedFooterHtml
        : buildSharedFooterHtml({
            siteName: opts.siteName,
            pages: opts.pages,
            mode: opts.mode,
            subdomain: opts.subdomain,
          });
    if (hasSharedFooter) {
      bodyHtml = bodyHtml.replace(/<footer[^>]*data-bs-shared=["']footer["'][\s\S]*?<\/footer>/i, footer);
    } else {
      bodyHtml = `${bodyHtml}\n${footer}`;
    }
  }

  const brandCss = buildBrandKitCss(opts.brandKit);
  let fallbackVarsCss = '';
  if (!opts.brandKit && /bs-block|bs-inherited-section/.test(bodyHtml) && !/--bs-surface\s*:/.test(opts.page.css || '')) {
    const theme = extractThemeFromPage(bodyHtml, opts.page.css || '', null);
    fallbackVarsCss = `:root {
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
  }
  const combinedCss = [fallbackVarsCss, opts.page.css || '', brandCss].filter(Boolean).join('\n\n');
  return {
    html: bodyHtml,
    css: combinedCss,
    fontsHref: googleFontsHrefForKit(opts.brandKit),
  };
}

export interface InheritedTheme {
  surface: string;
  ink: string;
  muted: string;
  primary: string;
  onPrimary: string;
  card: string;
  border: string;
  headingFont: string;
  bodyFont: string;
  isDark: boolean;
}

export interface ExtractedChrome {
  wrapperOpen: string;
  wrapperClose: string;
  headerHtml: string;
  footerHtml: string;
  framework?: 'bootstrap3' | 'bootstrap6';
}

function parseColorRgb(raw: string): [number, number, number] | null {
  const s = raw.trim().toLowerCase();
  if (!s || s === 'transparent' || s === 'inherit' || s === 'initial' || s === 'none') return null;
  if (s === 'white') return [255, 255, 255];
  if (s === 'black') return [0, 0, 0];
  const hex3 = s.match(/^#([0-9a-f]{3})$/i);
  if (hex3) {
    const [r, g, b] = hex3[1].split('').map((c) => parseInt(c + c, 16));
    return [r, g, b];
  }
  const hex6 = s.match(/^#([0-9a-f]{6})([0-9a-f]{2})?$/i);
  if (hex6) {
    const h = hex6[1];
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  const rgb = s.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/);
  if (rgb) {
    return [Math.round(Number(rgb[1])), Math.round(Number(rgb[2])), Math.round(Number(rgb[3]))];
  }
  return null;
}

function colorLuminance(raw: string): number | null {
  const rgb = parseColorRgb(raw);
  if (!rgb) return null;
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function collectCssVars(css: string): Map<string, string> {
  const vars = new Map<string, string>();
  // Prefer :root / html / body custom properties
  const re = /(--[a-zA-Z0-9_-]+)\s*:\s*([^;{}]+?)(?:!important)?\s*(?:;|$)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(css)) !== null) {
    const key = m[1].toLowerCase();
    const val = m[2].trim();
    if (!vars.has(key) && val && !val.includes('gradient(')) {
      vars.set(key, val);
    }
  }
  return vars;
}

function resolveVar(val: string | undefined, vars: Map<string, string>, depth = 0): string | null {
  if (!val || depth > 4) return null;
  const trimmed = val.trim();
  const varMatch = trimmed.match(/^var\(\s*(--[a-zA-Z0-9_-]+)(?:\s*,\s*([^)]+))?\)$/);
  if (varMatch) {
    const looked = vars.get(varMatch[1].toLowerCase());
    if (looked) return resolveVar(looked, vars, depth + 1);
    return varMatch[2] ? resolveVar(varMatch[2], vars, depth + 1) : null;
  }
  return trimmed;
}

function pickRuleProp(css: string, selectorRegex: RegExp, propRegex: RegExp): string | null {
  let m: RegExpExecArray | null;
  const globalSel = new RegExp(selectorRegex.source, 'gi');
  while ((m = globalSel.exec(css)) !== null) {
    const block = m[1] || '';
    const pm = block.match(propRegex);
    if (pm?.[1]) {
      const val = pm[1].replace(/!important/gi, '').trim();
      if (val && val !== 'transparent' && val !== 'inherit') return val;
    }
  }
  return null;
}

function cleanColorCandidate(raw: string | null, vars: Map<string, string>): string | null {
  const resolved = resolveVar(raw ?? undefined, vars);
  if (!resolved) return null;
  if (parseColorRgb(resolved)) return resolved;
  return null;
}

function isValidFontCandidate(raw: string | null, vars: Map<string, string>): string | null {
  const resolved = resolveVar(raw ?? undefined, vars);
  if (!resolved) return null;
  const cleaned = resolved.replace(/!important/gi, '').trim();
  if (!cleaned || cleaned === 'inherit' || cleaned.length > 140) return null;
  return cleaned;
}

export function extractThemeFromPage(
  html: string,
  css: string,
  brandKit?: BrandKit | null,
): InheritedTheme {
  if (brandKit) {
    const sLum = colorLuminance(brandKit.surface);
    const isDark = sLum !== null ? sLum < 0.35 : false;
    const pLum = colorLuminance(brandKit.primary);
    return {
      surface: brandKit.surface,
      ink: brandKit.ink,
      muted: brandKit.muted,
      primary: brandKit.primary,
      onPrimary: pLum !== null && pLum > 0.55 ? '#0F172A' : '#FFFFFF',
      card: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(15,23,42,0.03)',
      border: isDark ? 'rgba(255,255,255,0.16)' : 'rgba(15,23,42,0.14)',
      headingFont: `'${brandKit.headingFont.replace(/'/g, '')}', system-ui, sans-serif`,
      bodyFont: `'${brandKit.bodyFont.replace(/'/g, '')}', system-ui, sans-serif`,
      isDark,
    };
  }

  const vars = collectCssVars(css);
  const pickVarColor = (keys: string[]) => {
    for (const k of keys) {
      const c = cleanColorCandidate(vars.get(k) ?? null, vars);
      if (c) return c;
    }
    return null;
  };
  const pickVarFont = (keys: string[]) => {
    for (const k of keys) {
      const f = isValidFontCandidate(vars.get(k) ?? null, vars);
      if (f) return f;
    }
    return null;
  };

  // Look for explicit dark mode cue in HTML or root background
  const bodyBg =
    cleanColorCandidate(
      pickRuleProp(css, /(?:^|[\s,}])(?:body|html|\.bs-site)\s*\{([^}]*)\}/, /background(?:-color)?\s*:\s*([^;]+)/i),
      vars,
    ) ||
    pickVarColor([
      '--bg-color-page',
      '--bs-body-bg',
      '--bg',
      '--surface',
      '--color-bg',
      '--background',
      '--paper',
      '--canvas',
      '--cream',
      '--ivory',
    ]);

  const inlineRootBg = html.match(/style=["'][^"']*background(?:-color)?\s*:\s*(#[0-9a-f]{3,6}|rgba?\([^)]+\))/i)?.[1] || null;
  const surface = bodyBg || inlineRootBg || '#FFFFFF';
  const surfaceLum = colorLuminance(surface);
  const isDark = surfaceLum !== null ? surfaceLum < 0.35 : false;

  let ink =
    cleanColorCandidate(
      pickRuleProp(css, /(?:^|[\s,}])(?:body|html)\s*\{([^}]*)\}/, /(?:^|;|\s)color\s*:\s*([^;]+)/i),
      vars,
    ) ||
    pickVarColor([
      '--text-color-default',
      '--bs-body-color',
      '--ink',
      '--fg',
      '--text',
      '--color-text',
      '--text-color-emphasis',
      '--charcoal',
    ]) ||
    (isDark ? '#F3F4F6' : '#111318');

  // Guard against invisible text if extracted ink clashes with surface luminance
  const inkLum = colorLuminance(ink);
  if (surfaceLum !== null && inkLum !== null && Math.abs(surfaceLum - inkLum) < 0.28) {
    ink = isDark ? '#F3F4F6' : '#111318';
  }

  const muted =
    pickVarColor([
      '--text-color-muted',
      '--text-color-subtle',
      '--muted',
      '--color-muted',
      '--bs-secondary-color',
      '--slate',
    ]) || (isDark ? 'rgba(243,244,246,0.72)' : 'rgba(17,19,24,0.65)');

  const rawPrimary =
    pickVarColor([
      '--color-primary',
      '--bs-primary-base',
      '--bs-primary',
      '--primary',
      '--accent',
      '--brand',
      '--color-accent',
      '--color-secondary',
    ]) ||
    cleanColorCandidate(
      pickRuleProp(css, /(?:^|[\s,}])(?:a\.btn-primary|\.btn-primary|a\.cta|\.cta|\.btn-accent|\.[a-z0-9_-]+-(?:cta|btn|btn-primary))\s*\{([^}]*)\}/, /background(?:-color)?\s*:\s*([^;]+)/i),
      vars,
    );
  const rawPrimaryLum = rawPrimary ? colorLuminance(rawPrimary) : null;
  const primary =
    rawPrimary && (surfaceLum === null || rawPrimaryLum === null || Math.abs(rawPrimaryLum - surfaceLum) > 0.12)
      ? rawPrimary
      : isDark
        ? '#60A5FA'
        : '#1D4ED8';

  const pLum = colorLuminance(primary);
  const onPrimary = pLum !== null && pLum > 0.55 ? '#0F172A' : '#FFFFFF';

  const bodyFont =
    isValidFontCandidate(
      pickRuleProp(css, /(?:^|[\s,}])body\s*\{([^}]*)\}/, /font-family\s*:\s*([^;]+)/i),
      vars,
    ) ||
    pickVarFont(['--font-body', '--font-sans', '--bs-body-font-family', '--font-primary']) ||
    'system-ui, -apple-system, sans-serif';

  const headingFont =
    isValidFontCandidate(
      pickRuleProp(css, /(?:^|[\s,}])h1(?:\s*,\s*h[2-6])*\s*\{([^}]*)\}/, /font-family\s*:\s*([^;]+)/i),
      vars,
    ) ||
    pickVarFont(['--font-heading', '--font-display', '--font-serif']) ||
    bodyFont;

  return {
    surface,
    ink,
    muted,
    primary,
    onPrimary,
    card: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(15,23,42,0.03)',
    border: isDark ? 'rgba(255,255,255,0.16)' : 'rgba(15,23,42,0.15)',
    headingFont,
    bodyFont,
    isDark,
  };
}

function extractBalancedTagBlock(html: string, tagName: string, preferLast = false): string {
  const lower = html.toLowerCase();
  const openToken = `<${tagName}`;
  const closeToken = `</${tagName}>`;
  const candidates: string[] = [];
  let cursor = 0;

  while (cursor < lower.length) {
    const start = lower.indexOf(openToken, cursor);
    if (start === -1) break;
    const afterChar = lower[start + openToken.length];
    if (afterChar && !/[\s>]/.test(afterChar)) {
      cursor = start + openToken.length;
      continue;
    }

    let depth = 0;
    let pos = start;
    let end = -1;
    while (pos < lower.length) {
      const nextOpen = lower.indexOf(openToken, pos + 1);
      const nextClose = lower.indexOf(closeToken, pos);
      if (nextClose === -1) break;
      if (nextOpen !== -1 && nextOpen < nextClose && /[\s>]/.test(lower[nextOpen + openToken.length] || '')) {
        depth++;
        pos = nextOpen + openToken.length;
      } else {
        if (depth === 0) {
          end = nextClose + closeToken.length;
          break;
        }
        depth--;
        pos = nextClose + closeToken.length;
      }
    }
    if (end !== -1) {
      candidates.push(html.slice(start, end));
      cursor = end;
    } else {
      break;
    }
  }

  if (candidates.length === 0) return '';
  return preferLast ? candidates[candidates.length - 1] : candidates[0];
}

export function extractPageChrome(html: string): ExtractedChrome {
  const fwMatch = html.match(/data-bs-framework=["'](bootstrap3|bootstrap6)["']/i);
  const framework = fwMatch ? (fwMatch[1].toLowerCase() as 'bootstrap3' | 'bootstrap6') : undefined;

  let wrapperOpen = '<div class="bs-inherited-page">';
  let wrapperClose = '</div>';
  const outerMatch = html.trimStart().match(/^<(div|main)\b([^>]*)>/i);
  if (outerMatch) {
    const tag = outerMatch[1];
    const attrs = outerMatch[2];
    if (/data-bs-framework|data-source-repo|data-theme|class=["'][^"']*site|page|wrapper/i.test(attrs)) {
      wrapperOpen = `<${tag}${attrs}>`;
      wrapperClose = `</${tag}>`;
    }
  }

  // Prefer shared header/footer if present
  const sharedHeader = html.match(/<header[^>]*data-bs-shared=["']header["'][\s\S]*?<\/header>/i)?.[0] || '';
  const sharedFooter = html.match(/<footer[^>]*data-bs-shared=["']footer["'][\s\S]*?<\/footer>/i)?.[0] || '';

  const headerHtml =
    sharedHeader ||
    extractBalancedTagBlock(html, 'header', false) ||
    extractBalancedTagBlock(html, 'nav', false);
  const footerHtml = sharedFooter || extractBalancedTagBlock(html, 'footer', true);

  return { wrapperOpen, wrapperClose, headerHtml, footerHtml, framework };
}

function pageHref(
  p: SitePage,
  homePage: SitePage | undefined,
  mode: 'editor' | 'published' | 'export',
  subdomain?: string,
): string {
  if (mode === 'published' && subdomain) {
    return p.id === homePage?.id ? `/s/${subdomain}` : `/s/${subdomain}/${p.slug}`;
  }
  if (mode === 'export') {
    return p.id === homePage?.id ? './index.html' : `./${p.slug}.html`;
  }
  return `#page-${p.slug}`;
}

function updateNativeHeaderHrefLinks(
  html: string,
  opts: {
    pages: SitePage[];
    mode: 'editor' | 'published' | 'export';
    subdomain?: string;
  },
): string {
  const homePage = opts.pages.find((p) => p.isHome) || opts.pages[0];
  const header = extractBalancedTagBlock(html, 'header', false) || extractBalancedTagBlock(html, 'nav', false);
  if (!header) return html;

  let nextHeader = header;
  for (const p of opts.pages) {
    const escapedTitle = p.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const href = pageHref(p, homePage, opts.mode, opts.subdomain);
    // Point matching label links (e.g. "About", "Menu", "Contact") at the real page route
    const re = new RegExp(`(<a\\b[^>]*?href=["'])([^"']*)(["'][^>]*>\\s*${escapedTitle}\\s*<\\/a>)`, 'i');
    if (re.test(nextHeader)) {
      nextHeader = nextHeader.replace(re, `$1${href}$3`);
    }
  }
  return html.replace(header, nextHeader);
}

export function buildInheritedPage(opts: {
  siteName: string;
  sourceHtml: string;
  sourceCss: string;
  pages: SitePage[];
  newPageSlug: string;
  newPageTitle: string;
  sectionHtml: string;
  brandKit?: BrandKit | null;
  syncNav: boolean;
  mode?: 'editor' | 'published' | 'export';
  subdomain?: string;
}): { html: string; css: string } {
  const mode = opts.mode || 'editor';
  const theme = extractThemeFromPage(opts.sourceHtml, opts.sourceCss, opts.brandKit);
  const chrome = extractPageChrome(opts.sourceHtml);
  const homePage = opts.pages.find((p) => p.isHome) || opts.pages[0];

  let header = chrome.headerHtml;
  if (!header) {
    header = buildSharedHeaderHtml({
      siteName: opts.siteName,
      pages: opts.pages,
      activeSlug: opts.newPageSlug,
      mode,
      subdomain: opts.subdomain,
      logoUrl: opts.brandKit?.logoUrl,
      logoAlt: opts.brandKit?.logoAlt,
      syncNav: opts.syncNav,
    });
  } else if (/data-bs-shared=["']header["']/i.test(header)) {
    header = buildSharedHeaderHtml({
      siteName: opts.siteName,
      pages: opts.pages,
      activeSlug: opts.newPageSlug,
      mode,
      subdomain: opts.subdomain,
      logoUrl: opts.brandKit?.logoUrl,
      logoAlt: opts.brandKit?.logoAlt,
      syncNav: opts.syncNav,
    });
  } else if (opts.syncNav) {
    // Update existing links inside the native header when labels match pages
    header = updateNativeHeaderHrefLinks(header, {
      pages: opts.pages,
      mode,
      subdomain: opts.subdomain,
    });
    // Also ensure Home link points back to home
    const homeHref = pageHref(homePage, homePage, mode, opts.subdomain);
    header = header.replace(/href=["']index\.html["']/gi, `href="${homeHref}"`);
  }

  let footer = chrome.footerHtml;
  if (!footer) {
    footer = buildSharedFooterHtml({
      siteName: opts.siteName,
      pages: opts.pages,
      mode,
      subdomain: opts.subdomain,
    });
  } else if (/data-bs-shared=["']footer["']/i.test(footer)) {
    footer = buildSharedFooterHtml({
      siteName: opts.siteName,
      pages: opts.pages,
      mode,
      subdomain: opts.subdomain,
    });
  }

  const backHomeStrip =
    opts.syncNav && !/data-bs-shared=["']header["']/i.test(header) && !header.toLowerCase().includes(opts.newPageTitle.toLowerCase())
      ? `<nav aria-label="Page navigation" style="max-width:1120px;margin:0 auto;padding:18px 24px 0;display:flex;align-items:center;gap:18px;flex-wrap:wrap;font-size:13px;font-family:${theme.bodyFont};border-bottom:1px solid ${theme.border};padding-bottom:14px;">${opts.pages
          .filter((p) => p.showInNav !== false)
          .map((p) => {
            const active = p.slug === opts.newPageSlug;
            const href = pageHref(p, homePage, mode, opts.subdomain);
            return `<a href="${escapeHtml(href)}" style="text-decoration:none;font-weight:${active ? '600' : '500'};color:${active ? theme.primary : theme.muted};">${escapeHtml(p.title)}</a>`;
          })
          .join('')}</nav>`
      : '';

  const themeVarsCss = `:root {
  --bs-surface: ${theme.surface};
  --bs-ink: ${theme.ink};
  --bs-muted: ${theme.muted};
  --bs-primary: ${theme.primary};
  --bs-on-primary: ${theme.onPrimary};
  --bs-card: ${theme.card};
  --bs-border: ${theme.border};
  --bs-font-heading: ${theme.headingFont};
  --bs-font-body: ${theme.bodyFont};
}
body, .bs-inherited-main {
  background-color: ${theme.surface};
  color: ${theme.ink};
  font-family: ${theme.bodyFont};
}
.bs-inherited-main {
  min-height: 60vh;
}
.bs-inherited-main h1, .bs-inherited-main h2, .bs-inherited-main h3 {
  font-family: ${theme.headingFont};
  color: ${theme.ink};
}`;

  const composedHtml = `${chrome.wrapperOpen}\n${header}\n${backHomeStrip}\n<main class="bs-inherited-main">\n${opts.sectionHtml}\n</main>\n${footer}\n${chrome.wrapperClose}`;
  const composedCss = [opts.sourceCss || '', themeVarsCss].filter(Boolean).join('\n\n');

  return { html: composedHtml, css: composedCss };
}
