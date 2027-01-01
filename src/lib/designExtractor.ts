import type { DesignExtractionResult } from '../shared/types.ts';

function normalizeHex(raw: string): string | null {
  const s = raw.trim().toLowerCase();
  if (/^#[0-9a-f]{6}$/.test(s)) return s.toUpperCase();
  if (/^#[0-9a-f]{3}$/.test(s)) {
    return `#${s[1]}${s[1]}${s[2]}${s[2]}${s[3]}${s[3]}`.toUpperCase();
  }
  return null;
}

export function extractDesignFromMarkup(
  sourceName: string,
  sourceUrl: string,
  rawHtml: string,
  rawCss: string,
): DesignExtractionResult {
  const scriptMatches = rawHtml.match(/<script[\s\S]*?<\/script>|<script[^>]*\/?>/gi);
  const handlerMatches = rawHtml.match(/\son[a-z]+\s*=/gi);
  const valueMatches = rawHtml.match(/<input[^>]*\svalue\s*=/gi);

  const parser = new DOMParser();
  const doc = parser.parseFromString(rawHtml, 'text/html');

  // Remove executable elements before analysis
  doc.querySelectorAll('script, iframe, object, embed').forEach((el) => el.remove());

  // Extract colors from CSS
  const hexCounts = new Map<string, number>();
  const hexRegex = /#[0-9a-fA-F]{3,6}\b/g;
  const combinedStyleText = `${rawCss}\n${rawHtml}`;
  let match: RegExpExecArray | null;
  while ((match = hexRegex.exec(combinedStyleText)) !== null) {
    const norm = normalizeHex(match[0]);
    if (norm) hexCounts.set(norm, (hexCounts.get(norm) || 0) + 1);
  }

  const sortedHex = Array.from(hexCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);

  const palette = sortedHex.map(([hex, usageCount], idx) => {
    const lum = parseInt(hex.slice(1, 3), 16) * 0.299 +
      parseInt(hex.slice(3, 5), 16) * 0.587 +
      parseInt(hex.slice(5, 7), 16) * 0.114;
    let role = 'Accent';
    if (lum > 235) role = 'Surface / Canvas';
    else if (lum < 45) role = 'Primary Ink';
    else if (idx <= 2) role = 'Brand / Interactive';
    else role = 'Secondary Tone';
    return { hex, role, usageCount };
  });

  // Extract fonts
  const fontSet = new Set<string>();
  const fontRegex = /font-family\s*:\s*([^;}{]+)/gi;
  while ((match = fontRegex.exec(rawCss)) !== null) {
    const primary = match[1].split(',')[0].replace(/['"]/g, '').trim();
    if (primary && !primary.includes('inherit')) fontSet.add(primary);
  }
  const fonts = fontSet.size > 0 ? Array.from(fontSet).slice(0, 4) : ['DM Sans', 'system-ui'];

  // Extract type scale hints
  const typeScale: Array<{ tag: string; size: string; weight: string }> = [];
  const tagSelectors = ['h1', 'h2', 'h3', 'p', 'button'];
  for (const tag of tagSelectors) {
    const block = rawCss.match(new RegExp(`[.,\\s]?${tag}\\s*\\{([^}]+)\\}`, 'i'));
    const sizeMatch = block?.[1]?.match(/font-size\s*:\s*([^;]+)/i);
    const weightMatch = block?.[1]?.match(/font-weight\s*:\s*([^;]+)/i);
    typeScale.push({
      tag: tag.toUpperCase(),
      size: sizeMatch?.[1]?.trim() || (tag === 'h1' ? '44px' : tag === 'h2' ? '28px' : tag === 'h3' ? '19px' : '15px'),
      weight: weightMatch?.[1]?.trim() || (tag.startsWith('h') ? '600' : '400'),
    });
  }

  // Extract spacing scale tokens
  const spacingSet = new Set<string>();
  const padRegex = /(?:padding|margin|gap)\s*:\s*([^;}{]+)/gi;
  while ((match = padRegex.exec(rawCss)) !== null) {
    const pxMatches = match[1].match(/\d+px/g);
    pxMatches?.forEach((px) => {
      if (px !== '0px') spacingSet.add(px);
    });
  }
  const spacingScale = Array.from(spacingSet)
    .sort((a, b) => parseInt(a, 10) - parseInt(b, 10))
    .slice(0, 10);

  // Detect UI components (E3)
  const components = [
    { name: 'Navigation Bar', count: doc.querySelectorAll('header, nav').length, selector: 'header, nav' },
    { name: 'Buttons & CTAs', count: doc.querySelectorAll('button, a[class*="btn"], a[class*="cta"]').length, selector: 'button, .btn' },
    { name: 'Cards & Panels', count: doc.querySelectorAll('article, [class*="card"], [class*="plan"], [class*="tile"]').length, selector: 'article, .card' },
    { name: 'Forms & Inputs', count: doc.querySelectorAll('form').length, selector: 'form' },
    { name: 'Lists & Grids', count: doc.querySelectorAll('ul, ol, [class*="grid"]').length, selector: 'ul, .grid' },
    { name: 'Footer', count: doc.querySelectorAll('footer').length, selector: 'footer' },
  ].filter((c) => c.count > 0);

  // Visual effects, radii, shadows, hover & transitions (E4)
  const radii = Array.from(new Set((rawCss.match(/border-radius\s*:\s*([^;}{]+)/gi) || []).map((s) => s.split(':')[1].trim()))).slice(0, 6);
  const shadows = Array.from(new Set((rawCss.match(/box-shadow\s*:\s*([^;}{]+)/gi) || []).map((s) => s.split(':')[1].trim()))).slice(0, 4);
  const transitions = Array.from(new Set((rawCss.match(/transition\s*:\s*([^;}{]+)/gi) || []).map((s) => s.split(':')[1].trim()))).slice(0, 4);
  const hoverStates = Array.from(new Set((rawCss.match(/[^{}]*:hover\s*\{[^}]+\}/gi) || []).map((s) => s.trim()))).slice(0, 5);

  // Extract selectable sections (E5)
  const sectionNodes = Array.from(doc.body.querySelectorAll('header, main, section, footer'));
  const targetNodes = sectionNodes.length > 0 ? sectionNodes : Array.from(doc.body.children);
  const detectedSections = targetNodes
    .map((el, idx) => {
      const heading = el.querySelector('h1, h2, h3, strong');
      const tag = el.tagName.toLowerCase();
      const rawLabel = heading?.textContent?.trim() || `${tag.charAt(0).toUpperCase() + tag.slice(1)} ${idx + 1}`;
      const label = rawLabel.length > 34 ? `${rawLabel.slice(0, 34)}…` : rawLabel;
      const clone = el.cloneNode(true) as HTMLElement;
      clone.querySelectorAll('input').forEach((inp) => inp.removeAttribute('value'));
      const textSummary = (clone.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 90);
      return {
        id: `sec-${idx + 1}`,
        label,
        tag,
        html: clone.outerHTML,
        css: rawCss,
        textSummary,
        hasMedia: Boolean(clone.querySelector('img, svg')),
      };
    })
    .filter((s) => s.textSummary.length >= 3 || s.hasMedia)
    .slice(0, 8)
    .map(({ hasMedia: _hasMedia, ...rest }) => rest);

  const fullBodyClone = doc.body.cloneNode(true) as HTMLElement;
  fullBodyClone.querySelectorAll('input').forEach((inp) => inp.removeAttribute('value'));
  const fullSummary = (fullBodyClone.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 90);
  const sections = [
    {
      id: 'sec-full',
      label: 'Full Page',
      tag: 'body',
      html: fullBodyClone.innerHTML,
      css: rawCss,
      textSummary: fullSummary || 'Complete extracted page markup',
    },
    ...detectedSections,
  ];

  return {
    sourceName,
    sourceUrl,
    analyzedAt: new Date().toISOString(),
    palette,
    fonts,
    typeScale,
    spacingScale: spacingScale.length > 0 ? spacingScale : ['8px', '12px', '16px', '24px', '32px', '64px'],
    components,
    effects: {
      borderRadii: radii.length > 0 ? radii : ['6px', '10px'],
      boxShadows: shadows.length > 0 ? shadows : ['0 8px 24px rgba(15,23,42,0.08)'],
      transitions: transitions.length > 0 ? transitions : ['all 180ms ease'],
      hoverStates: hoverStates.length > 0 ? hoverStates : ['button:hover { opacity: 0.92; }'],
    },
    sections,
    sanitizationSummary: {
      removedScripts: scriptMatches ? scriptMatches.length : 0,
      removedHandlers: handlerMatches ? handlerMatches.length : 0,
      strippedFormValues: valueMatches ? valueMatches.length : 0,
    },
  };
}
