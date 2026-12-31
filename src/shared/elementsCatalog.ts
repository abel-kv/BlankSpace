export type ElementCategoryId =
  | 'home'
  | 'text'
  | 'image'
  | 'button'
  | 'graphics'
  | 'bookings'
  | 'members'
  | 'box'
  | 'video-music'
  | 'form-contact'
  | 'menu-search'
  | 'popup'
  | 'list'
  | 'gallery'
  | 'social'
  | 'embed'
  | 'apps';

export interface ElementCategoryMeta {
  id: ElementCategoryId;
  label: string;
  dividerBefore?: boolean;
}

export interface ElementCatalogItem {
  id: string;
  label: string;
  category: Exclude<ElementCategoryId, 'home'>;
  description: string;
  keywords: string[];
  /** Basic inline elements append inside a selected container */
  isBasic?: boolean;
  /** Optional home showcase placement */
  featured?: 'hero' | 'button' | 'card' | 'app';
  /** Optional card width hint for home grid */
  span?: 1 | 2;
  /** Optional app metadata (shown in Apps / Widgets cards) */
  appMeta?: {
    color: string;
    glyph: string;
    rating: string;
    badge: string;
  };
  /** Visual preview HTML rendered inside a clean miniature preview frame */
  previewHtml: string;
  /** Clean, theme-aware responsive HTML inserted into the GrapesJS canvas */
  html: string;
}

export const ELEMENT_CATEGORIES: ElementCategoryMeta[] = [
  { id: 'home', label: 'Home' },
  { id: 'text', label: 'Text' },
  { id: 'image', label: 'Image' },
  { id: 'button', label: 'Button' },
  { id: 'graphics', label: 'Graphics' },
  { id: 'bookings', label: 'Bookings' },
  { id: 'members', label: 'Members' },
  { id: 'box', label: 'Box' },
  { id: 'video-music', label: 'Video & Music' },
  { id: 'form-contact', label: 'Form & Contact' },
  { id: 'menu-search', label: 'Menu & Search' },
  { id: 'popup', label: 'Popup' },
  { id: 'list', label: 'List' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'social', label: 'Social' },
  { id: 'embed', label: 'Embed' },
  { id: 'apps', label: 'Apps', dividerBefore: true },
];

function svgArt(label: string, bg: string, fg: string, accent: string, w = 800, h = 500): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="${bg}"/><circle cx="${Math.round(w * 0.72)}" cy="${Math.round(h * 0.28)}" r="${Math.round(Math.min(w, h) * 0.14)}" fill="${accent}" opacity="0.28"/><path d="M0 ${Math.round(h * 0.74)} L${Math.round(w * 0.28)} ${Math.round(h * 0.46)} L${Math.round(w * 0.56)} ${Math.round(h * 0.68)} L${Math.round(w * 0.8)} ${Math.round(h * 0.42)} L${w} ${Math.round(h * 0.64)} V${h} H0 Z" fill="${fg}" opacity="0.16"/><text x="50%" y="90%" text-anchor="middle" fill="${fg}" font-family="system-ui,sans-serif" font-size="22" font-weight="600" opacity="0.82">${label}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

function mapPreviewSvg(): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" width="640" height="400"><rect width="640" height="400" fill="#E8F1EC"/><path d="M460 0 H640 V400 H420 C440 280 510 180 460 0 Z" fill="#C7E3F5"/><path d="M0 90 H640 M0 210 H640 M0 320 H640 M140 0 V400 M300 0 V400 M430 0 V400" stroke="#FFFFFF" stroke-width="10"/><path d="M80 0 L240 400" stroke="#FFFFFF" stroke-width="6"/><rect x="165" y="110" width="110" height="75" rx="8" fill="#D2E8D8"/><rect x="320" y="230" width="90" height="70" rx="8" fill="#FDE6C4"/><circle cx="298" cy="192" r="24" fill="#DC2626" opacity="0.18"/><path d="M298 158 C283 158 272 169 272 184 C272 203 298 228 298 228 C298 228 324 203 324 184 C324 169 313 158 298 158 Z" fill="#DC2626"/><circle cx="298" cy="184" r="9" fill="#FFFFFF"/><text x="155" y="198" font-family="system-ui,sans-serif" font-size="14" font-weight="700" fill="#334155">DOWNTOWN</text><text x="330" y="272" font-family="system-ui,sans-serif" font-size="12" font-weight="600" fill="#92400E">ARTS DISTRICT</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const PHOTO_1 = svgArt('Editorial Photo', '#DCE5F2', '#1E293B', '#3B82F6', 900, 560);
const PHOTO_2 = svgArt('Studio Interior', '#ECE5DA', '#292524', '#D97706', 800, 520);
const PHOTO_3 = svgArt('Minimal Product', '#E3EAE7', '#134E4A', '#0F766E', 800, 520);
const AVATAR_1 = svgArt('MK', '#1D4ED8', '#FFFFFF', '#93C5FD', 240, 240);
const AVATAR_2 = svgArt('SR', '#0F766E', '#FFFFFF', '#5EEAD4', 240, 240);
const AVATAR_3 = svgArt('JL', '#9A3412', '#FFFFFF', '#FDBA74', 240, 240);
const MAP_IMG = mapPreviewSvg();

const card =
  'padding:24px;background:var(--bs-card,rgba(128,128,128,0.05));border:1px solid var(--bs-border,rgba(128,128,128,0.22));border-radius:12px;box-sizing:border-box;';

const sec = (inner: string, py = 56) =>
  `<section class="bs-block" style="padding:${py}px 24px;background:var(--bs-surface,transparent);color:var(--bs-ink,#111318);font-family:var(--bs-font-body,inherit);box-sizing:border-box;"><div style="max-width:1080px;margin:0 auto;">${inner}</div></section>`;

const btnP = (label: string, href = '#contact') =>
  `<a href="${href}" class="bs-btn-primary" style="display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:11px 22px;border-radius:8px;background:var(--bs-primary,#1D4ED8);color:var(--bs-on-primary,#FFFFFF);text-decoration:none;font-weight:600;font-size:14px;">${label}</a>`;

const btnO = (label: string, href = '#') =>
  `<a href="${href}" style="display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:11px 22px;border-radius:8px;background:transparent;color:var(--bs-ink,#111318);border:1px solid var(--bs-border,rgba(128,128,128,0.34));text-decoration:none;font-weight:600;font-size:14px;">${label}</a>`;

/** Build a safe embed HTML snippet for YouTube, Vimeo, or OpenStreetMap */
export function buildSafeVideoEmbedHtml(rawUrl: string): { html: string; label: string } | null {
  const input = rawUrl.trim();
  if (!input) return null;
  let parsed: URL;
  try {
    parsed = new URL(input);
  } catch {
    return null;
  }
  const host = parsed.hostname.replace(/^www\./, '').toLowerCase();

  let embedSrc = '';
  let label = 'Embedded Video';

  if (host === 'youtube.com' || host === 'm.youtube.com') {
    const id = parsed.searchParams.get('v') || parsed.pathname.match(/^\/(?:embed|shorts)\/([a-zA-Z0-9_-]{6,})/)?.[1];
    if (id && /^[a-zA-Z0-9_-]+$/.test(id)) {
      embedSrc = `https://www.youtube-nocookie.com/embed/${id}`;
      label = 'YouTube Video';
    }
  } else if (host === 'youtu.be') {
    const id = parsed.pathname.replace(/^\//, '').split('/')[0];
    if (id && /^[a-zA-Z0-9_-]+$/.test(id)) {
      embedSrc = `https://www.youtube-nocookie.com/embed/${id}`;
      label = 'YouTube Video';
    }
  } else if (host === 'youtube-nocookie.com') {
    const id = parsed.pathname.match(/^\/embed\/([a-zA-Z0-9_-]{6,})/)?.[1];
    if (id) {
      embedSrc = `https://www.youtube-nocookie.com/embed/${id}`;
      label = 'YouTube Video';
    }
  } else if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const id = parsed.pathname.match(/(\d{6,})/)?.[1];
    if (id) {
      embedSrc = `https://player.vimeo.com/video/${id}`;
      label = 'Vimeo Video';
    }
  }

  if (!embedSrc) return null;
  return {
    label,
    html: `<div class="bs-block" style="position:relative;width:100%;max-width:960px;margin:20px auto;aspect-ratio:16/9;border-radius:12px;overflow:hidden;border:1px solid var(--bs-border,rgba(128,128,128,0.2));background:#0F172A;">
  <iframe src="${embedSrc}" title="${label}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen style="position:absolute;inset:0;width:100%;height:100%;border:0;"></iframe>
</div>`,
  };
}

export function buildSafeMapEmbedHtml(rawQuery: string): { html: string; label: string } | null {
  const q = rawQuery.trim();
  if (!q) return null;
  const coords = q.match(/^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/);
  const lat = coords ? Math.max(-85, Math.min(85, Number(coords[1]))) : 37.7705;
  const lng = coords ? Math.max(-180, Math.min(180, Number(coords[2]))) : -122.3905;
  const delta = 0.015;
  const bbox = `${(lng - delta).toFixed(4)},${(lat - delta).toFixed(4)},${(lng + delta).toFixed(4)},${(lat + delta).toFixed(4)}`;
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik&marker=${lat.toFixed(5)},${lng.toFixed(5)}`;
  const safeLabel = q.replace(/[<>&"']/g, '');
  return {
    label: coords ? 'Map Pin' : `Map: ${safeLabel}`,
    html: `<figure class="bs-block" style="margin:20px auto;max-width:960px;border-radius:12px;overflow:hidden;border:1px solid var(--bs-border,rgba(128,128,128,0.22));background:var(--bs-card,rgba(128,128,128,0.04));">
  <iframe src="${src}" title="Location map: ${safeLabel}" loading="lazy" style="width:100%;height:340px;border:0;display:block;"></iframe>
  <figcaption style="padding:10px 14px;font-size:13px;color:var(--bs-muted,#525866);font-family:var(--bs-font-body,inherit);">Location: ${safeLabel}</figcaption>
</figure>`,
  };
}

export function sanitizeCustomEmbedHtml(raw: string): string {
  return raw
    .replace(/<script[\s\S]*?<\/script>|<script[^>]*\/?>/gi, '')
    .replace(/<style[\s\S]*?<\/style>|<style[^>]*\/?>/gi, '')
    .replace(/<(object|embed|applet)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<\/?(?:object|embed|applet)\b[^>]*>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\s(href|src)\s*=\s*(?:(["'])\s*javascript:[\s\S]*?\2|javascript:[^\s>]+)/gi, '')
    .replace(/\ssrcdoc\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/<iframe\b([^>]*)>/gi, (_match, attrs: string) => {
      const srcMatch = attrs.match(/\bsrc\s*=\s*["']([^"']+)["']/i);
      const src = srcMatch?.[1] || '';
      const allowed = /^https:\/\/(?:www\.youtube-nocookie\.com|www\.youtube\.com|player\.vimeo\.com|www\.openstreetmap\.org)\//i.test(src);
      return allowed ? `<iframe src="${src}" loading="lazy" style="border:0;width:100%;min-height:280px;">` : '';
    })
    .trim();
}

export const ELEMENTS_CATALOG: ElementCatalogItem[] = [
  // ================= TEXT =================
  {
    id: 'el-display-h1',
    label: 'Display Title (H1)',
    category: 'text',
    description: 'Large hero headline with balanced tracking.',
    keywords: ['h1', 'title', 'headline', 'heading', 'display', 'text'],
    isBasic: true,
    previewHtml: `<div style="font-weight:800;font-size:24px;line-height:1.1;color:#111318;letter-spacing:-0.02em;">Big Display Title</div>`,
    html: `<h1 style="margin:12px 0 16px;font-size:clamp(34px,5vw,56px);line-height:1.06;letter-spacing:-0.025em;font-weight:700;color:var(--bs-ink,#111318);font-family:var(--bs-font-heading,inherit);">Big Display Title</h1>`,
  },
  {
    id: 'el-h2',
    label: 'Section Heading (H2)',
    category: 'text',
    description: 'Clear secondary heading for content bands.',
    keywords: ['h2', 'heading', 'subtitle', 'title'],
    isBasic: true,
    previewHtml: `<div style="font-weight:700;font-size:19px;color:#111318;">Section Heading</div><div style="height:2px;width:44px;background:#1D4ED8;margin-top:6px;"></div>`,
    html: `<h2 style="margin:16px 0 10px;font-size:clamp(26px,3.2vw,36px);line-height:1.15;font-weight:700;color:var(--bs-ink,#111318);font-family:var(--bs-font-heading,inherit);">Section Heading</h2>`,
  },
  {
    id: 'el-h3',
    label: 'Subheading (H3)',
    category: 'text',
    description: 'Compact heading for cards and subsections.',
    keywords: ['h3', 'heading', 'card title'],
    isBasic: true,
    previewHtml: `<div style="font-weight:600;font-size:15px;color:#111318;">Card Subheading</div><div style="font-size:11px;color:#6B7280;margin-top:3px;">Supporting detail text</div>`,
    html: `<h3 style="margin:12px 0 8px;font-size:20px;line-height:1.25;font-weight:600;color:var(--bs-ink,#111318);font-family:var(--bs-font-heading,inherit);">Subheading Title</h3>`,
  },
  {
    id: 'el-lead-paragraph',
    label: 'Lead Paragraph',
    category: 'text',
    description: 'Larger intro paragraph with airy line height.',
    keywords: ['lead', 'intro', 'paragraph', 'copy'],
    isBasic: true,
    previewHtml: `<div style="font-size:12px;line-height:1.5;color:#374151;text-align:left;">Introduce a page or feature with comfortable reading width and generous leading.</div>`,
    html: `<p style="margin:10px 0 18px;max-width:680px;font-size:18px;line-height:1.65;color:var(--bs-muted,#525866);font-family:var(--bs-font-body,inherit);">Write a clear opening sentence explaining what matters most to your readers right here.</p>`,
  },
  {
    id: 'el-body-text',
    label: 'Body Paragraph',
    category: 'text',
    description: 'Standard editable text block.',
    keywords: ['text', 'paragraph', 'copy', 'body'],
    isBasic: true,
    previewHtml: `<div style="display:grid;gap:5px;width:100%;"><div style="height:6px;background:#CBD2DC;border-radius:3px;"></div><div style="height:6px;background:#CBD2DC;border-radius:3px;width:92%;"></div><div style="height:6px;background:#CBD2DC;border-radius:3px;width:70%;"></div></div>`,
    html: `<p style="margin:10px 0 14px;font-size:15px;line-height:1.65;color:var(--bs-muted,#525866);font-family:var(--bs-font-body,inherit);">Double-click to edit this paragraph directly on the canvas.</p>`,
  },
  {
    id: 'el-blockquote',
    label: 'Pull Quote',
    category: 'text',
    description: 'Editorial blockquote with left accent rule.',
    keywords: ['quote', 'blockquote', 'citation', 'callout'],
    isBasic: true,
    previewHtml: `<div style="border-left:3px solid #1D4ED8;padding-left:10px;text-align:left;font-size:12px;font-style:italic;color:#111318;">“Simplicity makes every message stronger.”</div>`,
    html: `<blockquote style="margin:24px 0;padding:16px 24px;border-left:4px solid var(--bs-primary,#1D4ED8);background:var(--bs-card,rgba(128,128,128,0.04));border-radius:0 10px 10px 0;font-size:19px;line-height:1.55;color:var(--bs-ink,#111318);font-family:var(--bs-font-heading,inherit);">“Replace this quote with a line that captures your philosophy or a favorite client remark.”<footer style="margin-top:8px;font-size:13px;font-family:var(--bs-font-body,inherit);color:var(--bs-muted,#525866);">— Attribution Name</footer></blockquote>`,
  },
  {
    id: 'el-kicker-label',
    label: 'Kicker / Eyebrow',
    category: 'text',
    description: 'Uppercase accent label above headings.',
    keywords: ['kicker', 'eyebrow', 'label', 'tag', 'badge'],
    isBasic: true,
    previewHtml: `<div style="font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#1D4ED8;">NEW RELEASE</div>`,
    html: `<p data-bs-brand-accent="true" style="margin:0 0 8px;font-size:12px;font-weight:700;letter-spacing:0.09em;text-transform:uppercase;color:var(--bs-primary,#1D4ED8);font-family:var(--bs-font-body,inherit);">Section Label</p>`,
  },
  {
    id: 'el-bullet-list',
    label: 'Bullet List',
    category: 'text',
    description: 'Clean unordered list with spacing.',
    keywords: ['list', 'bullets', 'ul', 'points'],
    isBasic: true,
    previewHtml: `<ul style="margin:0;padding-left:16px;font-size:11px;color:#374151;text-align:left;line-height:1.7;"><li>First clear point</li><li>Second clear point</li><li>Third clear point</li></ul>`,
    html: `<ul style="margin:12px 0 18px;padding-left:20px;font-size:15px;line-height:1.9;color:var(--bs-ink,#111318);font-family:var(--bs-font-body,inherit);"><li>First concise benefit or takeaway</li><li>Second concise benefit or takeaway</li><li>Third concise benefit or takeaway</li></ul>`,
  },

  // ================= IMAGE =================
  {
    id: 'el-img-single',
    label: 'Image Frame',
    category: 'image',
    description: 'Responsive rounded photo ready to swap via Media.',
    keywords: ['image', 'photo', 'picture', 'media'],
    isBasic: true,
    previewHtml: `<img src="${PHOTO_1}" alt="Preview" style="width:100%;height:78px;object-fit:cover;border-radius:6px;display:block;" />`,
    html: `<img src="${PHOTO_1}" alt="Featured image" style="width:100%;max-width:720px;height:auto;display:block;border-radius:12px;border:1px solid var(--bs-border,rgba(128,128,128,0.2));margin:14px 0;" />`,
  },
  {
    id: 'el-img-figure',
    label: 'Image + Caption',
    category: 'image',
    description: 'Editorial figure wrapper with caption below.',
    keywords: ['figure', 'caption', 'photo', 'image'],
    previewHtml: `<div style="width:100%;"><img src="${PHOTO_2}" alt="Preview" style="width:100%;height:62px;object-fit:cover;border-radius:5px;display:block;" /><div style="font-size:10px;color:#6B7280;margin-top:4px;text-align:left;">Studio daylight study, 2026</div></div>`,
    html: `<figure class="bs-block" style="margin:24px auto;max-width:760px;"><img src="${PHOTO_2}" alt="Studio photograph" style="width:100%;height:auto;display:block;border-radius:12px;border:1px solid var(--bs-border,rgba(128,128,128,0.2));" /><figcaption style="margin-top:10px;font-size:13px;color:var(--bs-muted,#525866);font-family:var(--bs-font-body,inherit);">Add a short credit or caption explaining this photograph.</figcaption></figure>`,
  },
  {
    id: 'el-img-avatar',
    label: 'Portrait Avatar',
    category: 'image',
    description: 'Circular profile headshot frame.',
    keywords: ['avatar', 'headshot', 'circle', 'profile', 'photo'],
    isBasic: true,
    previewHtml: `<img src="${AVATAR_1}" alt="Avatar" style="width:54px;height:54px;border-radius:999px;object-fit:cover;border:2px solid #FFFFFF;box-shadow:0 2px 8px rgba(0,0,0,0.12);" />`,
    html: `<img src="${AVATAR_1}" alt="Portrait avatar" style="width:96px;height:96px;border-radius:999px;object-fit:cover;display:block;border:2px solid var(--bs-border,rgba(128,128,128,0.2));" />`,
  },
  {
    id: 'el-img-hero-card',
    label: 'Image Overlay Card',
    category: 'image',
    description: 'Full-bleed image with readable bottom caption.',
    keywords: ['cover', 'overlay', 'banner', 'image card'],
    previewHtml: `<div style="position:relative;width:100%;height:78px;border-radius:7px;overflow:hidden;"><img src="${PHOTO_3}" alt="" style="width:100%;height:100%;object-fit:cover;display:block;" /><div style="position:absolute;inset:0;background:linear-gradient(to top,rgba(15,23,42,0.8),transparent);display:flex;align-items:flex-end;padding:8px;color:#fff;font-size:11px;font-weight:600;">Featured Story</div></div>`,
    html: `<div class="bs-block" style="position:relative;max-width:960px;margin:24px auto;border-radius:14px;overflow:hidden;border:1px solid var(--bs-border,rgba(128,128,128,0.2));"><img src="${PHOTO_3}" alt="Featured story" style="width:100%;height:340px;object-fit:cover;display:block;" /><div style="position:absolute;inset:0;background:linear-gradient(to top,rgba(15,23,42,0.82) 0%,rgba(15,23,42,0.12) 55%,transparent 100%);display:flex;flex-direction:column;justify-content:flex-end;padding:28px;color:#FFFFFF;"><h3 style="margin:0 0 6px;font-size:26px;font-family:var(--bs-font-heading,inherit);color:#FFFFFF;">Featured Story Title</h3><p style="margin:0;font-size:15px;color:#E2E8F0;max-width:520px;">Short subtitle layered over a gentle dark scrim for clean readability.</p></div></div>`,
  },

  // ================= BUTTON =================
  {
    id: 'el-btn-primary',
    label: 'Primary Button',
    category: 'button',
    description: 'Solid brand-accent action button.',
    keywords: ['button', 'cta', 'primary', 'link'],
    isBasic: true,
    featured: 'button',
    previewHtml: `<span style="display:inline-flex;padding:8px 18px;border-radius:8px;background:#1D4ED8;color:#FFFFFF;font-weight:600;font-size:12px;">Get Started</span>`,
    html: btnP('Get Started', '#contact'),
  },
  {
    id: 'el-btn-outline',
    label: 'Outline Button',
    category: 'button',
    description: 'Clean secondary button with subtle border.',
    keywords: ['button', 'outline', 'secondary'],
    isBasic: true,
    previewHtml: `<span style="display:inline-flex;padding:8px 18px;border-radius:8px;border:1.5px solid #111318;color:#111318;font-weight:600;font-size:12px;">Learn More</span>`,
    html: btnO('Learn More', '#'),
  },
  {
    id: 'el-btn-pill',
    label: 'Shop Now Pill',
    category: 'button',
    description: 'Rounded teal/accent button like modern storefronts.',
    keywords: ['pill', 'button', 'shop', 'buy'],
    isBasic: true,
    featured: 'button',
    previewHtml: `<span style="display:inline-flex;padding:9px 24px;border-radius:999px;background:#0F766E;color:#FFFFFF;font-weight:600;font-size:12px;">Shop Now</span>`,
    html: `<a href="#shop" style="display:inline-flex;align-items:center;justify-content:center;padding:12px 28px;border-radius:999px;background:var(--bs-primary,#0F766E);color:var(--bs-on-primary,#FFFFFF);text-decoration:none;font-weight:600;font-size:14px;">Shop Now</a>`,
  },
  {
    id: 'el-btn-pair',
    label: 'Dual Action Buttons',
    category: 'button',
    description: 'Primary + secondary button group.',
    keywords: ['buttons', 'pair', 'cta group'],
    isBasic: true,
    previewHtml: `<div style="display:flex;gap:6px;"><span style="padding:6px 12px;border-radius:6px;background:#1D4ED8;color:#fff;font-size:10px;font-weight:600;">Start</span><span style="padding:6px 12px;border-radius:6px;border:1px solid #CBD2DC;color:#111318;font-size:10px;font-weight:600;">Demo</span></div>`,
    html: `<div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:14px 0;">${btnP('Start Free', '#contact')}${btnO('View Demo', '#')}</div>`,
  },
  {
    id: 'el-btn-arrow',
    label: 'Text Arrow Link',
    category: 'button',
    description: 'Minimal editorial link with trailing arrow.',
    keywords: ['link', 'arrow', 'read more'],
    isBasic: true,
    previewHtml: `<span style="font-size:12px;font-weight:600;color:#1D4ED8;border-bottom:1px solid #93C5FD;padding-bottom:2px;">Read case study →</span>`,
    html: `<a href="#" data-bs-brand-accent="true" style="display:inline-flex;align-items:center;gap:6px;font-size:14px;font-weight:600;color:var(--bs-primary,#1D4ED8);text-decoration:none;border-bottom:1px solid currentColor;padding-bottom:2px;">Read more →</a>`,
  },

  // ================= GRAPHICS =================
  {
    id: 'el-wave-divider',
    label: 'Wave Divider',
    category: 'graphics',
    description: 'Smooth SVG wave transition between bands.',
    keywords: ['wave', 'svg', 'divider', 'shape', 'transition'],
    previewHtml: `<svg viewBox="0 0 240 48" style="width:100%;height:42px;display:block;"><path d="M0 24 C60 4, 120 44, 240 16 V48 H0 Z" fill="#1D4ED8" opacity="0.2"/></svg>`,
    html: `<div class="bs-block" aria-hidden="true" style="width:100%;line-height:0;overflow:hidden;"><svg viewBox="0 0 1440 80" preserveAspectRatio="none" style="width:100%;height:56px;display:block;"><path d="M0,40 C240,80 480,0 720,40 C960,80 1200,0 1440,40 L1440,80 L0,80 Z" fill="var(--bs-primary,#1D4ED8)" opacity="0.14"/></svg></div>`,
  },
  {
    id: 'el-stars',
    label: 'Star Rating Row',
    category: 'graphics',
    description: 'Five-star rating strip with review count.',
    keywords: ['stars', 'rating', 'reviews', 'score'],
    isBasic: true,
    previewHtml: `<div style="text-align:center;"><div style="color:#F59E0B;font-size:16px;letter-spacing:2px;">★★★★★</div><div style="font-size:10px;color:#6B7280;">4.9 from 120+ reviews</div></div>`,
    html: `<div style="display:inline-flex;align-items:center;gap:8px;margin:8px 0;font-family:var(--bs-font-body,inherit);"><span style="color:#F59E0B;font-size:18px;letter-spacing:2px;">★★★★★</span><span style="font-size:13px;font-weight:600;color:var(--bs-ink,#111318);">4.9</span><span style="font-size:13px;color:var(--bs-muted,#525866);">(120+ reviews)</span></div>`,
  },
  {
    id: 'el-progress-bar',
    label: 'Progress Bar',
    category: 'graphics',
    description: 'Clean horizontal completion or skill meter.',
    keywords: ['progress', 'bar', 'meter', 'percentage', 'skill'],
    isBasic: true,
    previewHtml: `<div style="width:100%;"><div style="display:flex;justify-content:space-between;font-size:10px;color:#374151;margin-bottom:4px;"><span>Completion</span><strong>78%</strong></div><div style="height:8px;background:#E4E7EC;border-radius:999px;overflow:hidden;"><div style="width:78%;height:100%;background:#1D4ED8;border-radius:999px;"></div></div></div>`,
    html: `<div style="max-width:480px;margin:14px 0;font-family:var(--bs-font-body,inherit);"><div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:6px;color:var(--bs-ink,#111318);"><strong>Project Progress</strong><span>78%</span></div><div style="height:10px;background:var(--bs-border,rgba(128,128,128,0.22));border-radius:999px;overflow:hidden;"><div style="width:78%;height:100%;background:var(--bs-primary,#1D4ED8);border-radius:999px;"></div></div></div>`,
  },
  {
    id: 'el-hr-divider',
    label: 'Horizontal Rule',
    category: 'graphics',
    description: 'Crisp hairline section separator.',
    keywords: ['divider', 'line', 'hr', 'separator'],
    isBasic: true,
    previewHtml: `<div style="width:100%;height:1px;background:#CBD2DC;"></div>`,
    html: `<hr style="border:0;border-top:1px solid var(--bs-border,rgba(128,128,128,0.26));margin:28px 0;" />`,
  },
  {
    id: 'el-spacer',
    label: 'Vertical Spacer',
    category: 'graphics',
    description: 'Clean 56px empty breathing room block.',
    keywords: ['spacer', 'gap', 'padding', 'space'],
    isBasic: true,
    previewHtml: `<div style="width:100%;height:28px;border:1px dashed #CBD2DC;border-radius:4px;display:flex;align-items:center;justify-content:center;font-size:10px;color:#6B7280;">56px spacer</div>`,
    html: `<div aria-hidden="true" style="height:56px;width:100%;"></div>`,
  },
  {
    id: 'el-alert-strip',
    label: 'Info Callout Banner',
    category: 'graphics',
    description: 'Highlight note box inspired by Bootstrap alerts.',
    keywords: ['alert', 'callout', 'note', 'notice', 'banner'],
    isBasic: true,
    previewHtml: `<div style="width:100%;padding:8px 10px;background:#EFF6FF;border:1px solid #BFDBFE;border-radius:6px;font-size:10px;color:#1E40AF;text-align:left;">Tip: Highlight key dates or updates here.</div>`,
    html: `<div role="note" style="margin:16px 0;padding:14px 18px;border-radius:10px;background:var(--bs-card,rgba(29,78,216,0.08));border-left:4px solid var(--bs-primary,#1D4ED8);color:var(--bs-ink,#111318);font-size:14px;line-height:1.55;font-family:var(--bs-font-body,inherit);"><strong>Heads up:</strong> Share an important update, deadline, or tip right inside your page.</div>`,
  },

  // ================= BOOKINGS =================
  {
    id: 'el-booking-slots',
    label: 'Appointment Slot Card',
    category: 'bookings',
    description: 'Service booking card with date picker & times.',
    keywords: ['booking', 'appointment', 'calendar', 'schedule', 'slots'],
    previewHtml: `<div style="width:100%;background:#fff;border:1px solid #E4E7EC;border-radius:8px;padding:8px;text-align:left;"><div style="font-size:11px;font-weight:700;color:#111318;">Consultation · 45 min</div><div style="display:flex;gap:4px;margin-top:6px;"><span style="padding:3px 6px;border-radius:4px;background:#EFF6FF;color:#1D4ED8;font-size:9px;font-weight:600;">10:00</span><span style="padding:3px 6px;border-radius:4px;background:#F1F3F5;color:#374151;font-size:9px;">13:30</span><span style="padding:3px 6px;border-radius:4px;background:#F1F3F5;color:#374151;font-size:9px;">15:00</span></div></div>`,
    html: sec(
      `<div style="max-width:680px;margin:0 auto;${card}">
        <p style="margin:0 0 6px;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:var(--bs-primary,#1D4ED8);">Book Online</p>
        <h2 style="margin:0 0 8px;font-size:28px;color:var(--bs-ink,#111318);font-family:var(--bs-font-heading,inherit);">Schedule a Consultation</h2>
        <p style="margin:0 0 20px;font-size:14px;color:var(--bs-muted,#525866);">45-minute session · $90 · Free rescheduling up to 24 hours before.</p>
        <form style="display:grid;gap:12px;">
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;">
            <input type="text" placeholder="Full name" style="padding:10px 12px;background:transparent;color:var(--bs-ink,#111318);border:1px solid var(--bs-border,rgba(128,128,128,0.3));border-radius:8px;font-size:14px;" />
            <input type="email" placeholder="Email address" style="padding:10px 12px;background:transparent;color:var(--bs-ink,#111318);border:1px solid var(--bs-border,rgba(128,128,128,0.3));border-radius:8px;font-size:14px;" />
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;">
            <input type="date" style="padding:10px 12px;background:transparent;color:var(--bs-ink,#111318);border:1px solid var(--bs-border,rgba(128,128,128,0.3));border-radius:8px;font-size:14px;" />
            <select style="padding:10px 12px;background:transparent;color:var(--bs-ink,#111318);border:1px solid var(--bs-border,rgba(128,128,128,0.3));border-radius:8px;font-size:14px;"><option>10:00 AM</option><option>11:30 AM</option><option>02:00 PM</option><option>04:00 PM</option></select>
          </div>
          <button type="submit" class="bs-btn-primary" style="padding:12px 20px;border:0;border-radius:8px;background:var(--bs-primary,#1D4ED8);color:var(--bs-on-primary,#FFFFFF);font-weight:600;font-size:14px;cursor:pointer;">Request Booking</button>
        </form>
      </div>`,
    ),
  },
  {
    id: 'el-service-menu-booking',
    label: 'Service Booking Grid',
    category: 'bookings',
    description: 'Three bookable services with durations & prices.',
    keywords: ['services', 'booking', 'packages', 'appointments'],
    previewHtml: `<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;width:100%;"><div style="padding:7px;background:#fff;border:1px solid #E4E7EC;border-radius:6px;font-size:9px;text-align:left;"><strong>Intro Call</strong><div style="color:#1D4ED8;margin-top:2px;">Free</div></div><div style="padding:7px;background:#fff;border:1px solid #E4E7EC;border-radius:6px;font-size:9px;text-align:left;"><strong>Full Session</strong><div style="color:#1D4ED8;margin-top:2px;">$140</div></div></div>`,
    html: sec(
      `<h2 style="margin:0 0 24px;font-size:30px;color:var(--bs-ink,#111318);font-family:var(--bs-font-heading,inherit);">Book a Service</h2>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:18px;">
        <article style="${card}"><h3 style="margin:0 0 6px;font-size:18px;color:var(--bs-ink,#111318);">Intro Call</h3><p style="margin:0 0 14px;font-size:13px;color:var(--bs-muted,#525866);">20 min · Online video</p><div style="display:flex;justify-content:space-between;align-items:center;"><strong>Free</strong>${btnP('Book', '#contact')}</div></article>
        <article style="${card}"><h3 style="margin:0 0 6px;font-size:18px;color:var(--bs-ink,#111318);">Standard Session</h3><p style="margin:0 0 14px;font-size:13px;color:var(--bs-muted,#525866);">60 min · In-person or video</p><div style="display:flex;justify-content:space-between;align-items:center;"><strong>$120</strong>${btnP('Book', '#contact')}</div></article>
        <article style="${card}"><h3 style="margin:0 0 6px;font-size:18px;color:var(--bs-ink,#111318);">Deep-Dive Package</h3><p style="margin:0 0 14px;font-size:13px;color:var(--bs-muted,#525866);">3 sessions · Priority scheduling</p><div style="display:flex;justify-content:space-between;align-items:center;"><strong>$320</strong>${btnP('Book', '#contact')}</div></article>
      </div>`,
    ),
  },

  // ================= MEMBERS =================
  {
    id: 'el-member-login',
    label: 'Member Sign-In Card',
    category: 'members',
    description: 'Clean login form with email, password & link.',
    keywords: ['login', 'sign in', 'member', 'account', 'auth'],
    previewHtml: `<div style="width:100%;max-width:170px;padding:10px;background:#fff;border:1px solid #E4E7EC;border-radius:8px;"><div style="font-size:11px;font-weight:700;margin-bottom:6px;color:#111318;">Sign in</div><div style="height:14px;border:1px solid #CBD2DC;border-radius:4px;margin-bottom:4px;"></div><div style="height:14px;border:1px solid #CBD2DC;border-radius:4px;margin-bottom:6px;"></div><div style="height:16px;background:#1D4ED8;border-radius:4px;"></div></div>`,
    html: sec(
      `<form style="max-width:400px;margin:0 auto;${card}display:grid;gap:12px;">
        <h2 style="margin:0;font-size:24px;color:var(--bs-ink,#111318);font-family:var(--bs-font-heading,inherit);">Member Sign In</h2>
        <p style="margin:0 0 6px;font-size:13px;color:var(--bs-muted,#525866);">Access your account, downloads, and private updates.</p>
        <input type="email" placeholder="Email address" style="padding:10px 12px;background:transparent;color:var(--bs-ink,#111318);border:1px solid var(--bs-border,rgba(128,128,128,0.32));border-radius:8px;font-size:14px;" />
        <input type="password" placeholder="Password" style="padding:10px 12px;background:transparent;color:var(--bs-ink,#111318);border:1px solid var(--bs-border,rgba(128,128,128,0.32));border-radius:8px;font-size:14px;" />
        <button type="submit" class="bs-btn-primary" style="padding:11px 18px;border:0;border-radius:8px;background:var(--bs-primary,#1D4ED8);color:var(--bs-on-primary,#FFFFFF);font-weight:600;font-size:14px;cursor:pointer;">Sign In</button>
      </form>`,
    ),
  },
  {
    id: 'el-member-profile',
    label: 'Member Profile Card',
    category: 'members',
    description: 'Avatar, bio, role, and quick contact link.',
    keywords: ['profile', 'member', 'bio', 'author', 'card'],
    previewHtml: `<div style="display:flex;align-items:center;gap:8px;padding:8px;background:#fff;border:1px solid #E4E7EC;border-radius:8px;width:100%;"><img src="${AVATAR_2}" alt="" style="width:32px;height:32px;border-radius:999px;" /><div style="text-align:left;"><div style="font-size:11px;font-weight:700;color:#111318;">Samira Reyes</div><div style="font-size:9px;color:#6B7280;">Member since 2024</div></div></div>`,
    html: `<article class="bs-block" style="max-width:440px;margin:20px auto;${card}display:flex;align-items:center;gap:18px;flex-wrap:wrap;"><img src="${AVATAR_2}" alt="Member avatar" style="width:68px;height:68px;border-radius:999px;object-fit:cover;display:block;" /><div style="flex:1;min-width:180px;"><h3 style="margin:0 0 4px;font-size:18px;color:var(--bs-ink,#111318);font-family:var(--bs-font-heading,inherit);">Samira Reyes</h3><p style="margin:0 0 8px;font-size:13px;color:var(--bs-primary,#1D4ED8);font-weight:600;">Community Lead · Pro Member</p><p style="margin:0;font-size:13px;color:var(--bs-muted,#525866);line-height:1.5;">Short bio or specialty note goes right here.</p></div></article>`,
  },

  // ================= BOX =================
  {
    id: 'el-box-card',
    label: 'Bordered Card Box',
    category: 'box',
    description: 'Clean container box ready for any nested elements.',
    keywords: ['box', 'card', 'container', 'frame'],
    isBasic: true,
    previewHtml: `<div style="width:100%;padding:14px;background:#fff;border:1px solid #CBD2DC;border-radius:8px;text-align:left;"><div style="font-size:11px;font-weight:700;color:#111318;">Card Box</div><div style="font-size:10px;color:#6B7280;margin-top:2px;">Drop text or buttons inside</div></div>`,
    html: `<div class="bs-block" style="${card}margin:16px 0;"><h3 style="margin:0 0 8px;font-size:19px;color:var(--bs-ink,#111318);font-family:var(--bs-font-heading,inherit);">Content Card</h3><p style="margin:0;font-size:14px;line-height:1.6;color:var(--bs-muted,#525866);">Drop headings, text, buttons, or images inside this bordered box.</p></div>`,
  },
  {
    id: 'el-box-cols-2',
    label: '2-Column Split Grid',
    category: 'box',
    description: 'Equal two-column responsive row.',
    keywords: ['columns', '2 col', 'grid', 'split', 'layout'],
    previewHtml: `<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;width:100%;"><div style="height:56px;background:#fff;border:1px solid #CBD2DC;border-radius:6px;"></div><div style="height:56px;background:#fff;border:1px solid #CBD2DC;border-radius:6px;"></div></div>`,
    html: sec(
      `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:22px;"><div style="${card}"><h3 style="margin:0 0 8px;color:var(--bs-ink,#111318);">Column One</h3><p style="margin:0;font-size:14px;color:var(--bs-muted,#525866);">Add any content here.</p></div><div style="${card}"><h3 style="margin:0 0 8px;color:var(--bs-ink,#111318);">Column Two</h3><p style="margin:0;font-size:14px;color:var(--bs-muted,#525866);">Add any content here.</p></div></div>`,
      40,
    ),
  },
  {
    id: 'el-box-cols-3',
    label: '3-Column Grid',
    category: 'box',
    description: 'Balanced three-column responsive layout.',
    keywords: ['columns', '3 col', 'grid', 'cards'],
    previewHtml: `<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:5px;width:100%;"><div style="height:56px;background:#fff;border:1px solid #CBD2DC;border-radius:6px;"></div><div style="height:56px;background:#fff;border:1px solid #CBD2DC;border-radius:6px;"></div><div style="height:56px;background:#fff;border:1px solid #CBD2DC;border-radius:6px;"></div></div>`,
    html: sec(
      `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:20px;"><div style="${card}"><h3 style="margin:0 0 8px;color:var(--bs-ink,#111318);">One</h3><p style="margin:0;font-size:14px;color:var(--bs-muted,#525866);">Customize this column.</p></div><div style="${card}"><h3 style="margin:0 0 8px;color:var(--bs-ink,#111318);">Two</h3><p style="margin:0;font-size:14px;color:var(--bs-muted,#525866);">Customize this column.</p></div><div style="${card}"><h3 style="margin:0 0 8px;color:var(--bs-ink,#111318);">Three</h3><p style="margin:0;font-size:14px;color:var(--bs-muted,#525866);">Customize this column.</p></div></div>`,
      40,
    ),
  },
  {
    id: 'el-box-dark-feature',
    label: 'Dark Spotlight Box',
    category: 'box',
    description: 'High-contrast dark showcase panel.',
    keywords: ['dark', 'box', 'spotlight', 'highlight'],
    featured: 'card',
    previewHtml: `<div style="width:100%;padding:12px;background:#0F172A;border-radius:8px;color:#fff;text-align:left;"><div style="font-size:11px;font-weight:700;">Featured Spotlight</div><div style="font-size:9px;color:#CBD5E1;margin-top:3px;">Bold dark accent panel</div></div>`,
    html: `<section class="bs-block" style="padding:52px 24px;"><div style="max-width:1040px;margin:0 auto;padding:44px 36px;border-radius:16px;background:linear-gradient(135deg,#0F172A 0%,#1E293B 100%);color:#F8FAFC;font-family:var(--bs-font-body,inherit);display:flex;justify-content:space-between;align-items:center;gap:28px;flex-wrap:wrap;"><div style="max-width:560px;"><h2 style="margin:0 0 10px;font-size:clamp(26px,3.5vw,36px);color:#FFFFFF;font-family:var(--bs-font-heading,inherit);">Put your best work front and center</h2><p style="margin:0;font-size:15px;color:#CBD5E1;line-height:1.6;">A high-contrast dark container breaks up long scrolling pages and focuses attention on one key action.</p></div>${btnP('Explore Now', '#contact')}</div></section>`,
  },

  // ================= VIDEO & MUSIC =================
  {
    id: 'el-video-youtube',
    label: 'YouTube Video Frame',
    category: 'video-music',
    description: 'Responsive 16:9 YouTube player embed.',
    keywords: ['video', 'youtube', 'embed', 'player', 'media'],
    featured: 'hero',
    span: 2,
    previewHtml: `<div style="position:relative;width:100%;height:112px;border-radius:8px;background:#ECEEEF;display:flex;align-items:center;justify-content:center;flex-direction:column;overflow:hidden;"><div style="font-weight:800;font-size:18px;color:#111318;line-height:1.15;letter-spacing:-0.02em;text-align:center;">Watch our latest<br/>feature walkthrough</div><div style="position:absolute;width:48px;height:34px;border-radius:9px;background:#FF0000;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 18px rgba(0,0,0,0.22);"><div style="width:0;height:0;border-top:7px solid transparent;border-bottom:7px solid transparent;border-left:12px solid #FFFFFF;margin-left:3px;"></div></div></div>`,
    html: `<div class="bs-block" style="position:relative;width:100%;max-width:960px;margin:24px auto;aspect-ratio:16/9;border-radius:14px;overflow:hidden;border:1px solid var(--bs-border,rgba(128,128,128,0.2));background:#0F172A;"><iframe src="https://www.youtube-nocookie.com/embed/ysz5S6PUM-U" title="Featured Video" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen style="position:absolute;inset:0;width:100%;height:100%;border:0;"></iframe></div>`,
  },
  {
    id: 'el-audio-player',
    label: 'Podcast / Audio Card',
    category: 'video-music',
    description: 'Clean HTML5 audio episode card.',
    keywords: ['audio', 'music', 'podcast', 'player', 'mp3'],
    previewHtml: `<div style="width:100%;padding:10px;background:#fff;border:1px solid #E4E7EC;border-radius:8px;text-align:left;"><div style="font-size:11px;font-weight:700;color:#111318;">Episode 12 · Audio</div><div style="margin-top:6px;height:18px;border-radius:999px;background:#F1F3F5;display:flex;align-items:center;padding:0 8px;gap:6px;"><span style="width:10px;height:10px;border-radius:999px;background:#1D4ED8;"></span><span style="flex:1;height:3px;background:#CBD2DC;border-radius:2px;"></span></div></div>`,
    html: `<article class="bs-block" style="max-width:640px;margin:24px auto;${card}"><div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:var(--bs-primary,#1D4ED8);margin-bottom:6px;">Latest Episode</div><h3 style="margin:0 0 6px;font-size:20px;color:var(--bs-ink,#111318);font-family:var(--bs-font-heading,inherit);">Episode 12: Building Calm Products</h3><p style="margin:0 0 14px;font-size:14px;color:var(--bs-muted,#525866);">Replace the audio source URL with your hosted MP3 file.</p><audio controls style="width:100%;"><source src="" type="audio/mpeg" />Your browser does not support the audio element.</audio></article>`,
  },

  // ================= FORM & CONTACT =================
  {
    id: 'el-newsletter-split',
    label: 'Newsletter Split Card',
    category: 'form-contact',
    description: 'Editorial split image + email subscribe card.',
    keywords: ['newsletter', 'subscribe', 'email', 'signup', 'form'],
    featured: 'hero',
    span: 2,
    previewHtml: `<div style="display:grid;grid-template-columns:1fr 1.35fr;width:100%;height:112px;border-radius:8px;overflow:hidden;border:1px solid #E4E7EC;"><img src="${PHOTO_2}" alt="" style="width:100%;height:100%;object-fit:cover;display:block;" /><div style="background:#F3EED3;padding:10px 12px;display:flex;flex-direction:column;justify-content:center;text-align:center;"><div style="font-size:12px;font-weight:700;color:#5C2D16;line-height:1.2;">Weekly Drops Of<br/>Ideas &amp; Updates</div><div style="margin-top:8px;height:14px;border:1px solid #9A7B56;border-radius:2px;background:#FBF9EE;"></div><div style="margin-top:5px;height:15px;background:#6B341C;color:#fff;font-size:8px;display:flex;align-items:center;justify-content:center;border-radius:2px;">Submit</div></div></div>`,
    html: sec(
      `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));border-radius:14px;overflow:hidden;border:1px solid var(--bs-border,rgba(128,128,128,0.22));background:var(--bs-card,rgba(128,128,128,0.05));">
        <img src="${PHOTO_2}" alt="Newsletter visual" style="width:100%;height:100%;min-height:260px;object-fit:cover;display:block;" />
        <div style="padding:38px 34px;display:flex;flex-direction:column;justify-content:center;">
          <h2 style="margin:0 0 8px;font-size:clamp(24px,3vw,32px);color:var(--bs-ink,#111318);font-family:var(--bs-font-heading,inherit);">Weekly notes on ideas, design &amp; craft</h2>
          <p style="margin:0 0 20px;font-size:14px;color:var(--bs-muted,#525866);">Short, thoughtful dispatches. No spam, unsubscribe anytime.</p>
          <form style="display:grid;gap:10px;">
            <input type="email" placeholder="Enter your email" style="padding:11px 14px;background:transparent;color:var(--bs-ink,#111318);border:1px solid var(--bs-border,rgba(128,128,128,0.34));border-radius:6px;font-size:14px;" />
            <label style="display:flex;align-items:center;gap:8px;font-size:12px;color:var(--bs-muted,#525866);"><input type="checkbox" /> Yes, subscribe me to the newsletter.</label>
            <button type="submit" class="bs-btn-primary" style="padding:12px 20px;border:0;border-radius:6px;background:var(--bs-primary,#1D4ED8);color:var(--bs-on-primary,#FFFFFF);font-weight:600;font-size:14px;cursor:pointer;">Subscribe</button>
          </form>
        </div>
      </div>`,
    ),
  },
  {
    id: 'el-contact-full',
    label: 'Contact & Inquiry Form',
    category: 'form-contact',
    description: 'Name, email, message form paired with info.',
    keywords: ['contact', 'form', 'message', 'email', 'inquiry'],
    previewHtml: `<div style="width:100%;padding:8px;background:#fff;border:1px solid #E4E7EC;border-radius:8px;display:grid;gap:4px;"><div style="height:12px;border:1px solid #CBD2DC;border-radius:3px;"></div><div style="height:12px;border:1px solid #CBD2DC;border-radius:3px;"></div><div style="height:22px;border:1px solid #CBD2DC;border-radius:3px;"></div><div style="height:14px;background:#1D4ED8;border-radius:3px;"></div></div>`,
    html: sec(
      `<div id="contact" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:36px;align-items:start;"><div><h2 style="margin:0 0 10px;font-size:32px;color:var(--bs-ink,#111318);font-family:var(--bs-font-heading,inherit);">Get in touch</h2><p style="margin:0 0 20px;font-size:15px;color:var(--bs-muted,#525866);line-height:1.6;">Have a question or ready to collaborate? Send a note and we will reply within one business day.</p><p style="margin:0 0 6px;font-size:14px;"><strong>Email:</strong> hello@yourbrand.example</p><p style="margin:0;font-size:14px;"><strong>Hours:</strong> Mon–Fri, 9:00 AM – 6:00 PM</p></div><form style="${card}display:grid;gap:12px;"><input type="text" placeholder="Full name" style="padding:10px 12px;background:transparent;color:var(--bs-ink,#111318);border:1px solid var(--bs-border,rgba(128,128,128,0.34));border-radius:8px;font-size:14px;" /><input type="email" placeholder="Email address" style="padding:10px 12px;background:transparent;color:var(--bs-ink,#111318);border:1px solid var(--bs-border,rgba(128,128,128,0.34));border-radius:8px;font-size:14px;" /><textarea rows="4" placeholder="How can we help?" style="padding:10px 12px;background:transparent;color:var(--bs-ink,#111318);border:1px solid var(--bs-border,rgba(128,128,128,0.34));border-radius:8px;font-size:14px;"></textarea><button type="submit" class="bs-btn-primary" style="padding:12px 20px;border:0;border-radius:8px;background:var(--bs-primary,#1D4ED8);color:var(--bs-on-primary,#FFFFFF);font-weight:600;font-size:14px;cursor:pointer;">Send Message</button></form></div>`,
    ),
  },

  // ================= MENU & SEARCH =================
  {
    id: 'el-navbar-std',
    label: 'Primary Navbar',
    category: 'menu-search',
    description: 'Clean logo, navigation links, and CTA.',
    keywords: ['navbar', 'menu', 'header', 'navigation'],
    previewHtml: `<div style="width:100%;padding:8px 10px;background:#fff;border:1px solid #E4E7EC;border-radius:6px;display:flex;align-items:center;justify-content:space-between;"><strong style="font-size:11px;color:#111318;">Brand</strong><div style="display:flex;gap:6px;font-size:9px;color:#525866;"><span>Work</span><span>About</span><span style="padding:2px 6px;background:#1D4ED8;color:#fff;border-radius:3px;">Contact</span></div></div>`,
    html: `<header class="bs-block" style="padding:16px 24px;background:var(--bs-surface,#FFFFFF);border-bottom:1px solid var(--bs-border,rgba(128,128,128,0.22));font-family:var(--bs-font-body,inherit);"><div style="max-width:1120px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;gap:18px;flex-wrap:wrap;"><a href="#" style="font-weight:700;font-size:18px;color:var(--bs-ink,#111318);text-decoration:none;font-family:var(--bs-font-heading,inherit);">Your Brand</a><nav style="display:flex;align-items:center;gap:22px;flex-wrap:wrap;font-size:14px;"><a href="#about" style="color:var(--bs-muted,#525866);text-decoration:none;">About</a><a href="#services" style="color:var(--bs-muted,#525866);text-decoration:none;">Services</a><a href="#work" style="color:var(--bs-muted,#525866);text-decoration:none;">Work</a>${btnP('Contact', '#contact')}</nav></div></header>`,
  },
  {
    id: 'el-search-bar',
    label: 'Search Bar Strip',
    category: 'menu-search',
    description: 'Accessible search input with submit button.',
    keywords: ['search', 'bar', 'filter', 'find'],
    isBasic: true,
    previewHtml: `<div style="width:100%;display:flex;gap:5px;"><div style="flex:1;height:24px;background:#F8F9FA;border:1px solid #CBD2DC;border-radius:6px;padding:0 8px;display:flex;align-items:center;font-size:10px;color:#6B7280;">Search…</div><div style="padding:0 10px;background:#1D4ED8;color:#fff;border-radius:6px;display:flex;align-items:center;font-size:10px;font-weight:600;">Go</div></div>`,
    html: `<form role="search" style="display:flex;gap:8px;max-width:520px;margin:16px 0;font-family:var(--bs-font-body,inherit);"><input type="search" placeholder="Search articles, products, or FAQs…" style="flex:1;min-width:180px;padding:11px 14px;background:transparent;color:var(--bs-ink,#111318);border:1px solid var(--bs-border,rgba(128,128,128,0.34));border-radius:8px;font-size:14px;" /><button type="submit" class="bs-btn-primary" style="padding:11px 18px;border:0;border-radius:8px;background:var(--bs-primary,#1D4ED8);color:var(--bs-on-primary,#FFFFFF);font-weight:600;font-size:14px;cursor:pointer;">Search</button></form>`,
  },
  {
    id: 'el-breadcrumbs',
    label: 'Breadcrumbs Trail',
    category: 'menu-search',
    description: 'Hierarchical navigation path links.',
    keywords: ['breadcrumb', 'path', 'navigation', 'nav'],
    isBasic: true,
    previewHtml: `<div style="font-size:11px;color:#6B7280;">Home &nbsp;/&nbsp; Services &nbsp;/&nbsp; <strong style="color:#111318;">Design</strong></div>`,
    html: `<nav aria-label="Breadcrumb" style="font-size:13px;color:var(--bs-muted,#525866);margin:12px 0;font-family:var(--bs-font-body,inherit);"><a href="#" style="color:inherit;text-decoration:none;">Home</a><span style="margin:0 8px;opacity:0.5;">/</span><a href="#" style="color:inherit;text-decoration:none;">Services</a><span style="margin:0 8px;opacity:0.5;">/</span><strong style="color:var(--bs-ink,#111318);">Current Page</strong></nav>`,
  },

  // ================= POPUP =================
  {
    id: 'el-announcement-popup',
    label: 'Announcement Banner',
    category: 'popup',
    description: 'Full-width top promo strip with CTA link.',
    keywords: ['popup', 'announcement', 'banner', 'promo', 'notice'],
    previewHtml: `<div style="width:100%;padding:10px;background:#1D4ED8;color:#fff;border-radius:6px;font-size:10px;text-align:center;">Spring seats open — <u>Reserve now →</u></div>`,
    html: `<div class="bs-block" role="region" aria-label="Announcement" style="padding:12px 20px;background:var(--bs-primary,#1D4ED8);color:var(--bs-on-primary,#FFFFFF);font-family:var(--bs-font-body,inherit);font-size:13px;text-align:center;"><span>Limited spring bookings are open — save your date before Friday.</span><a href="#contact" style="color:var(--bs-on-primary,#FFFFFF);font-weight:700;text-decoration:underline;margin-left:10px;">Reserve now →</a></div>`,
  },
  {
    id: 'el-promo-modal-card',
    label: 'Promo Notice Box',
    category: 'popup',
    description: 'Centered popup-style offer card (zero JS).',
    keywords: ['modal', 'popup', 'offer', 'dialog', 'promo'],
    previewHtml: `<div style="width:100%;max-width:170px;padding:10px;background:#fff;border:1px solid #CBD2DC;border-radius:8px;box-shadow:0 8px 20px -10px rgba(0,0,0,0.2);text-align:center;"><div style="font-size:11px;font-weight:700;color:#111318;">15% Off First Visit</div><div style="margin-top:6px;padding:4px 10px;background:#1D4ED8;color:#fff;border-radius:5px;font-size:9px;font-weight:600;">Claim Offer</div></div>`,
    html: `<div class="bs-block" role="dialog" aria-label="Special Offer" style="max-width:440px;margin:28px auto;padding:30px;border-radius:14px;background:var(--bs-card,rgba(128,128,128,0.06));border:1px solid var(--bs-border,rgba(128,128,128,0.24));box-shadow:0 18px 40px -24px rgba(15,23,42,0.28);text-align:center;font-family:var(--bs-font-body,inherit);"><p style="margin:0 0 8px;font-size:11px;font-weight:700;letter-spacing:0.09em;text-transform:uppercase;color:var(--bs-primary,#1D4ED8);">Welcome Offer</p><h3 style="margin:0 0 8px;font-size:24px;color:var(--bs-ink,#111318);font-family:var(--bs-font-heading,inherit);">Take 15% off your first booking</h3><p style="margin:0 0 18px;font-size:14px;color:var(--bs-muted,#525866);">Mention code WELCOME15 when reaching out this month.</p>${btnP('Claim Offer', '#contact')}</div>`,
  },

  // ================= LIST =================
  {
    id: 'el-faq-accordion',
    label: 'FAQ Accordion',
    category: 'list',
    description: 'Native expandable Q&A accordion.',
    keywords: ['faq', 'accordion', 'questions', 'list'],
    previewHtml: `<div style="width:100%;display:grid;gap:4px;"><div style="padding:6px 8px;background:#fff;border:1px solid #E4E7EC;border-radius:5px;font-size:10px;font-weight:600;color:#111318;text-align:left;">+ How fast is delivery?</div><div style="padding:6px 8px;background:#fff;border:1px solid #E4E7EC;border-radius:5px;font-size:10px;font-weight:600;color:#111318;text-align:left;">+ Can I customize plans?</div></div>`,
    html: sec(
      `<h2 style="margin:0 0 22px;font-size:30px;color:var(--bs-ink,#111318);font-family:var(--bs-font-heading,inherit);">Frequently asked questions</h2>
      <div style="display:grid;gap:12px;">
        <details open style="${card}padding:18px 22px;"><summary style="font-weight:600;font-size:16px;color:var(--bs-ink,#111318);cursor:pointer;">How quickly do you respond?</summary><p style="margin:10px 0 0;font-size:14px;color:var(--bs-muted,#525866);line-height:1.6;">Most messages receive a clear reply within one business day.</p></details>
        <details style="${card}padding:18px 22px;"><summary style="font-weight:600;font-size:16px;color:var(--bs-ink,#111318);cursor:pointer;">Can we customize a package?</summary><p style="margin:10px 0 0;font-size:14px;color:var(--bs-muted,#525866);line-height:1.6;">Yes — share your timeline and scope for a tailored estimate.</p></details>
      </div>`,
    ),
  },
  {
    id: 'el-price-list',
    label: 'Menu / Service List',
    category: 'list',
    description: 'Clean two-column rows with right-aligned prices.',
    keywords: ['menu', 'price', 'list', 'rates', 'services'],
    previewHtml: `<div style="width:100%;display:grid;gap:6px;font-size:10px;"><div style="display:flex;justify-content:space-between;border-bottom:1px solid #E4E7EC;padding-bottom:4px;"><strong>Sourdough Toast</strong><span style="color:#1D4ED8;font-weight:700;">$9</span></div><div style="display:flex;justify-content:space-between;border-bottom:1px solid #E4E7EC;padding-bottom:4px;"><strong>Citrus Salad</strong><span style="color:#1D4ED8;font-weight:700;">$15</span></div></div>`,
    html: sec(
      `<h2 style="margin:0 0 22px;font-size:30px;color:var(--bs-ink,#111318);font-family:var(--bs-font-heading,inherit);">Menu &amp; Rates</h2>
      <div style="display:grid;gap:14px;max-width:780px;">
        <div style="display:flex;justify-content:space-between;gap:16px;padding-bottom:12px;border-bottom:1px solid var(--bs-border,rgba(128,128,128,0.2));"><div><strong>House Signature</strong><p style="margin:4px 0 0;font-size:13px;color:var(--bs-muted,#525866);">Short description of the item or service.</p></div><strong style="color:var(--bs-primary,#1D4ED8);white-space:nowrap;">$18</strong></div>
        <div style="display:flex;justify-content:space-between;gap:16px;padding-bottom:12px;border-bottom:1px solid var(--bs-border,rgba(128,128,128,0.2));"><div><strong>Seasonal Special</strong><p style="margin:4px 0 0;font-size:13px;color:var(--bs-muted,#525866);">Short description of the item or service.</p></div><strong style="color:var(--bs-primary,#1D4ED8);white-space:nowrap;">$24</strong></div>
      </div>`,
    ),
  },

  // ================= GALLERY =================
  {
    id: 'el-gallery-3',
    label: '3-Up Photo Gallery',
    category: 'gallery',
    description: 'Responsive three-card showcase grid.',
    keywords: ['gallery', 'portfolio', 'photos', 'grid'],
    previewHtml: `<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px;width:100%;"><img src="${PHOTO_1}" alt="" style="width:100%;height:56px;object-fit:cover;border-radius:4px;" /><img src="${PHOTO_2}" alt="" style="width:100%;height:56px;object-fit:cover;border-radius:4px;" /><img src="${PHOTO_3}" alt="" style="width:100%;height:56px;object-fit:cover;border-radius:4px;" /></div>`,
    html: sec(
      `<h2 style="margin:0 0 24px;font-size:30px;color:var(--bs-ink,#111318);font-family:var(--bs-font-heading,inherit);">Gallery</h2>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:18px;">
        <img src="${PHOTO_1}" alt="Gallery item 1" style="width:100%;height:240px;object-fit:cover;border-radius:10px;display:block;" />
        <img src="${PHOTO_2}" alt="Gallery item 2" style="width:100%;height:240px;object-fit:cover;border-radius:10px;display:block;" />
        <img src="${PHOTO_3}" alt="Gallery item 3" style="width:100%;height:240px;object-fit:cover;border-radius:10px;display:block;" />
      </div>`,
    ),
  },

  // ================= SOCIAL =================
  {
    id: 'el-social-bar',
    label: 'Social Links Row',
    category: 'social',
    description: 'Crisp icon/text links to your profiles.',
    keywords: ['social', 'instagram', 'linkedin', 'x', 'youtube', 'links'],
    isBasic: true,
    previewHtml: `<div style="display:flex;gap:8px;font-size:11px;font-weight:600;color:#111318;"><span>IG</span><span>·</span><span>X</span><span>·</span><span>LinkedIn</span><span>·</span><span>YouTube</span></div>`,
    html: `<nav aria-label="Social links" style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin:16px 0;font-size:14px;font-weight:600;font-family:var(--bs-font-body,inherit);"><a href="#" style="color:var(--bs-ink,#111318);text-decoration:none;padding:7px 14px;border:1px solid var(--bs-border,rgba(128,128,128,0.28));border-radius:999px;">Instagram</a><a href="#" style="color:var(--bs-ink,#111318);text-decoration:none;padding:7px 14px;border:1px solid var(--bs-border,rgba(128,128,128,0.28));border-radius:999px;">LinkedIn</a><a href="#" style="color:var(--bs-ink,#111318);text-decoration:none;padding:7px 14px;border:1px solid var(--bs-border,rgba(128,128,128,0.28));border-radius:999px;">YouTube</a><a href="#" style="color:var(--bs-ink,#111318);text-decoration:none;padding:7px 14px;border:1px solid var(--bs-border,rgba(128,128,128,0.28));border-radius:999px;">X</a></nav>`,
  },
  {
    id: 'el-social-testimonials',
    label: 'Reviews & Social Proof',
    category: 'social',
    description: 'Three customer quote cards with star ratings.',
    keywords: ['testimonials', 'reviews', 'social proof', 'quotes'],
    previewHtml: `<div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;width:100%;"><div style="padding:6px;background:#fff;border:1px solid #E4E7EC;border-radius:6px;font-size:9px;text-align:left;"><div style="color:#F59E0B;">★★★★★</div>“Loved working with them!”</div><div style="padding:6px;background:#fff;border:1px solid #E4E7EC;border-radius:6px;font-size:9px;text-align:left;"><div style="color:#F59E0B;">★★★★★</div>“Fast &amp; thoughtful.”</div></div>`,
    html: sec(
      `<h2 style="margin:0 0 24px;font-size:30px;color:var(--bs-ink,#111318);font-family:var(--bs-font-heading,inherit);">What Clients Say</h2>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:18px;">
        <article style="${card}"><div style="color:#F59E0B;margin-bottom:8px;">★★★★★</div><p style="margin:0 0 12px;font-size:14px;line-height:1.6;">“Dependable, clear, and easy to collaborate with from kickoff to launch.”</p><strong style="font-size:13px;color:var(--bs-muted,#525866);">Jordan R.</strong></article>
        <article style="${card}"><div style="color:#F59E0B;margin-bottom:8px;">★★★★★</div><p style="margin:0 0 12px;font-size:14px;line-height:1.6;">“Our inquiries went up right away after publishing the new site.”</p><strong style="font-size:13px;color:var(--bs-muted,#525866);">Priya M.</strong></article>
        <article style="${card}"><div style="color:#F59E0B;margin-bottom:8px;">★★★★★</div><p style="margin:0 0 12px;font-size:14px;line-height:1.6;">“Sharp eye for detail and zero surprises along the way.”</p><strong style="font-size:13px;color:var(--bs-muted,#525866);">Alex T.</strong></article>
      </div>`,
    ),
  },

  // ================= EMBED =================
  {
    id: 'el-embed-map',
    label: 'Interactive Map',
    category: 'embed',
    description: 'OpenStreetMap location pin iframe (no API key needed).',
    keywords: ['map', 'location', 'embed', 'openstreetmap', 'directions'],
    featured: 'hero',
    span: 1,
    previewHtml: `<img src="${MAP_IMG}" alt="Map preview" style="width:100%;height:112px;object-fit:cover;border-radius:8px;display:block;border:1px solid #E4E7EC;" />`,
    html: buildSafeMapEmbedHtml('240 Market Street, San Francisco')!.html,
  },
  {
    id: 'el-embed-table',
    label: 'Responsive Data Table',
    category: 'embed',
    description: 'Clean styled HTML table for schedules or specs.',
    keywords: ['table', 'data', 'grid', 'specs', 'comparison'],
    previewHtml: `<table style="width:100%;font-size:9px;border-collapse:collapse;background:#fff;"><thead><tr style="background:#F1F3F5;"><th style="text-align:left;padding:4px;border:1px solid #E4E7EC;">Plan</th><th style="text-align:right;padding:4px;border:1px solid #E4E7EC;">Price</th></tr></thead><tbody><tr><td style="padding:4px;border:1px solid #E4E7EC;">Starter</td><td style="text-align:right;padding:4px;border:1px solid #E4E7EC;">$29</td></tr><tr><td style="padding:4px;border:1px solid #E4E7EC;">Growth</td><td style="text-align:right;padding:4px;border:1px solid #E4E7EC;">$79</td></tr></tbody></table>`,
    html: sec(
      `<div style="overflow-x:auto;border:1px solid var(--bs-border,rgba(128,128,128,0.22));border-radius:12px;">
        <table style="width:100%;border-collapse:collapse;font-size:14px;text-align:left;font-family:var(--bs-font-body,inherit);">
          <thead style="background:var(--bs-card,rgba(128,128,128,0.06));"><tr><th style="padding:12px 16px;border-bottom:1px solid var(--bs-border,rgba(128,128,128,0.2));">Item</th><th style="padding:12px 16px;border-bottom:1px solid var(--bs-border,rgba(128,128,128,0.2));">Details</th><th style="padding:12px 16px;border-bottom:1px solid var(--bs-border,rgba(128,128,128,0.2));text-align:right;">Rate</th></tr></thead>
          <tbody>
            <tr><td style="padding:12px 16px;border-bottom:1px solid var(--bs-border,rgba(128,128,128,0.14));"><strong>Starter</strong></td><td style="padding:12px 16px;border-bottom:1px solid var(--bs-border,rgba(128,128,128,0.14));color:var(--bs-muted,#525866);">Essentials for individuals</td><td style="padding:12px 16px;border-bottom:1px solid var(--bs-border,rgba(128,128,128,0.14));text-align:right;">$29/mo</td></tr>
            <tr><td style="padding:12px 16px;"><strong>Growth</strong></td><td style="padding:12px 16px;color:var(--bs-muted,#525866);">Full toolkit for growing teams</td><td style="padding:12px 16px;text-align:right;">$79/mo</td></tr>
          </tbody>
        </table>
      </div>`,
      40,
    ),
  },
  {
    id: 'el-embed-code',
    label: 'Code Block',
    category: 'embed',
    description: 'Monospace syntax-styled code snippet.',
    keywords: ['code', 'snippet', 'pre', 'terminal', 'dev'],
    previewHtml: `<div style="width:100%;padding:8px 10px;background:#0F172A;color:#A5F3FC;border-radius:6px;font-family:monospace;font-size:10px;text-align:left;">$ npm run build</div>`,
    html: `<pre class="bs-block" style="max-width:780px;margin:20px auto;padding:18px 22px;border-radius:10px;background:#0F172A;color:#E2E8F0;font-family:'JetBrains Mono',ui-monospace,monospace;font-size:13px;line-height:1.6;overflow-x:auto;"><code>npm install
npm run build</code></pre>`,
  },

  // ================= APPS & WIDGETS =================
  {
    id: 'el-app-blog',
    label: 'Blog Feed',
    category: 'apps',
    description: 'Share expertise and drive organic traffic with a clean editorial index.',
    keywords: ['blog', 'articles', 'news', 'posts', 'app'],
    featured: 'app',
    appMeta: { color: '#0F172A', glyph: 'B', rating: '4.8', badge: 'Free to add' },
    previewHtml: '',
    html: sec(
      `<h2 style="margin:0 0 24px;font-size:30px;color:var(--bs-ink,#111318);font-family:var(--bs-font-heading,inherit);">Latest Articles</h2>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:20px;">
        <article style="${card}"><div style="font-size:12px;color:var(--bs-primary,#1D4ED8);font-weight:600;margin-bottom:6px;">Mar 2026</div><h3 style="margin:0 0 8px;font-size:19px;">Designing calm, durable sites</h3><p style="margin:0;font-size:14px;color:var(--bs-muted,#525866);line-height:1.6;">Practical lessons from stripping clutter and sharpening hierarchy.</p></article>
        <article style="${card}"><div style="font-size:12px;color:var(--bs-primary,#1D4ED8);font-weight:600;margin-bottom:6px;">Feb 2026</div><h3 style="margin:0 0 8px;font-size:19px;">Launching fast with static exports</h3><p style="margin:0;font-size:14px;color:var(--bs-muted,#525866);line-height:1.6;">How lightweight HTML and CSS keep pages snappy on any phone.</p></article>
        <article style="${card}"><div style="font-size:12px;color:var(--bs-primary,#1D4ED8);font-weight:600;margin-bottom:6px;">Jan 2026</div><h3 style="margin:0 0 8px;font-size:19px;">Pre-launch quality checklist</h3><p style="margin:0;font-size:14px;color:var(--bs-muted,#525866);line-height:1.6;">Every check to run before sharing your live subdomain.</p></article>
      </div>`,
    ),
  },
  {
    id: 'el-app-store',
    label: 'Product Grid',
    category: 'apps',
    description: 'Clean storefront catalog to showcase products and pricing.',
    keywords: ['store', 'shop', 'ecommerce', 'products', 'app'],
    featured: 'app',
    appMeta: { color: '#1D4ED8', glyph: 'S', rating: '4.9', badge: 'Free to add' },
    previewHtml: '',
    html: sec(
      `<h2 style="margin:0 0 24px;font-size:30px;color:var(--bs-ink,#111318);font-family:var(--bs-font-heading,inherit);">Featured Products</h2>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:20px;">
        <article style="${card}padding:16px;"><img src="${PHOTO_3}" alt="Product 1" style="width:100%;height:190px;object-fit:cover;border-radius:8px;display:block;margin-bottom:14px;" /><h3 style="margin:0 0 4px;font-size:17px;">Ceramic Pour-Over</h3><p style="margin:0 0 12px;font-size:14px;color:var(--bs-muted,#525866);">$48.00</p>${btnP('Add to Bag', '#contact')}</article>
        <article style="${card}padding:16px;"><img src="${PHOTO_2}" alt="Product 2" style="width:100%;height:190px;object-fit:cover;border-radius:8px;display:block;margin-bottom:14px;" /><h3 style="margin:0 0 4px;font-size:17px;">Linen Table Runner</h3><p style="margin:0 0 12px;font-size:14px;color:var(--bs-muted,#525866);">$64.00</p>${btnP('Add to Bag', '#contact')}</article>
        <article style="${card}padding:16px;"><img src="${PHOTO_1}" alt="Product 3" style="width:100%;height:190px;object-fit:cover;border-radius:8px;display:block;margin-bottom:14px;" /><h3 style="margin:0 0 4px;font-size:17px;">Edition Art Print</h3><p style="margin:0 0 12px;font-size:14px;color:var(--bs-muted,#525866);">$85.00</p>${btnP('Add to Bag', '#contact')}</article>
      </div>`,
    ),
  },
  {
    id: 'el-app-pricing',
    label: 'Pricing Plans',
    category: 'apps',
    description: 'Ready-made three-tier comparison cards with featured highlight.',
    keywords: ['pricing', 'plans', 'subscriptions', 'app'],
    featured: 'app',
    appMeta: { color: '#0F766E', glyph: '$', rating: '4.7', badge: 'Free to add' },
    previewHtml: '',
    html: sec(
      `<h2 style="margin:0 0 28px;text-align:center;font-size:32px;color:var(--bs-ink,#111318);font-family:var(--bs-font-heading,inherit);">Choose Your Plan</h2>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:20px;">
        <div style="${card}"><strong>Starter</strong><div style="font-size:32px;font-weight:700;margin:8px 0 12px;">$29<span style="font-size:14px;font-weight:400;color:var(--bs-muted,#525866);">/mo</span></div><p style="font-size:14px;color:var(--bs-muted,#525866);margin:0 0 18px;">Essential features for individuals.</p>${btnO('Get Started', '#contact')}</div>
        <div style="${card}border:2px solid var(--bs-primary,#1D4ED8);"><strong style="color:var(--bs-primary,#1D4ED8);">Growth</strong><div style="font-size:32px;font-weight:700;margin:8px 0 12px;">$79<span style="font-size:14px;font-weight:400;color:var(--bs-muted,#525866);">/mo</span></div><p style="font-size:14px;color:var(--bs-muted,#525866);margin:0 0 18px;">Full toolkit and priority support.</p>${btnP('Choose Growth', '#contact')}</div>
        <div style="${card}"><strong>Enterprise</strong><div style="font-size:32px;font-weight:700;margin:8px 0 12px;">Custom</div><p style="font-size:14px;color:var(--bs-muted,#525866);margin:0 0 18px;">Dedicated onboarding and SLA.</p>${btnO('Contact Sales', '#contact')}</div>
      </div>`,
    ),
  },
  {
    id: 'el-app-kpi',
    label: 'KPI Metrics Bar',
    category: 'apps',
    description: 'Compact executive summary counters for dashboards and launches.',
    keywords: ['kpi', 'stats', 'analytics', 'metrics', 'app'],
    featured: 'app',
    appMeta: { color: '#7C2D12', glyph: '%', rating: '4.6', badge: 'Free to add' },
    previewHtml: '',
    html: sec(
      `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:18px;">
        <div style="${card}"><div style="font-size:12px;color:var(--bs-muted,#525866);margin-bottom:4px;">Monthly Revenue</div><div style="font-size:30px;font-weight:700;color:var(--bs-ink,#111318);">$48,290</div><div style="font-size:12px;color:#16A34A;margin-top:4px;">+12.4% this month</div></div>
        <div style="${card}"><div style="font-size:12px;color:var(--bs-muted,#525866);margin-bottom:4px;">Active Customers</div><div style="font-size:30px;font-weight:700;color:var(--bs-ink,#111318);">3,418</div><div style="font-size:12px;color:#16A34A;margin-top:4px;">+8.1% this month</div></div>
        <div style="${card}"><div style="font-size:12px;color:var(--bs-muted,#525866);margin-bottom:4px;">Conversion Rate</div><div style="font-size:30px;font-weight:700;color:var(--bs-ink,#111318);">4.6%</div><div style="font-size:12px;color:var(--bs-primary,#1D4ED8);margin-top:4px;">Steady growth</div></div>
      </div>`,
      44,
    ),
  },
];
