import JSZip from 'jszip';
import { composePageDocument, googleFontsHrefForKit, slugifyPageTitle } from './multiPage.ts';
import type { BrandKit, SitePage } from '../shared/types.ts';

function detectFrameworkStylesheet(html: string): string {
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  if (html.includes('data-bs-framework="bootstrap6"')) {
    return `<link rel="stylesheet" href="${origin}/vendor/bootstrap6.min.css" />`;
  }
  if (html.includes('data-bs-framework="bootstrap3"')) {
    return `<link rel="stylesheet" href="${origin}/vendor/bootstrap3.min.css" />`;
  }
  return '';
}

export function buildStandaloneHtml(
  title: string,
  html: string,
  css: string,
  brandKit?: BrandKit | null,
): string {
  const safeTitle = title.replace(/[<>&"']/g, '');
  const vendorCss = detectFrameworkStylesheet(html);
  const fontsHref = googleFontsHrefForKit(brandKit);
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="${fontsHref}" rel="stylesheet" />
  ${vendorCss}
  <style>
${css}
  </style>
</head>
<body>
${html}
</body>
</html>`;
}

export function buildMultiFileHtml(
  title: string,
  html: string,
  brandKit?: BrandKit | null,
): string {
  const safeTitle = title.replace(/[<>&"']/g, '');
  const fontsHref = googleFontsHrefForKit(brandKit);
  const vendorCss = html.includes('data-bs-framework="bootstrap6"')
    ? '\n  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" />'
    : html.includes('data-bs-framework="bootstrap3"')
      ? '\n  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@3.4.1/dist/css/bootstrap.min.css" />'
      : '';
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="${fontsHref}" rel="stylesheet" />${vendorCss}
  <link rel="stylesheet" href="./styles.css" />
</head>
<body>
${html}
</body>
</html>`;
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadTextFile(content: string, filename: string, mime = 'text/plain;charset=utf-8'): void {
  triggerDownload(new Blob([content], { type: mime }), filename);
}

export async function downloadSiteZip(
  name: string,
  html: string,
  css: string,
  opts?: {
    pages?: SitePage[];
    brandKit?: BrandKit | null;
    sharedHeaderHtml?: string;
    sharedFooterHtml?: string;
    syncNav?: boolean;
  },
): Promise<void> {
  const zip = new JSZip();
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'blankspace-site';
  const pages = opts?.pages && opts.pages.length > 0 ? opts.pages : null;

  if (pages) {
    const home = pages.find((p) => p.isHome) || pages[0];
    const cssChunks: string[] = [];
    for (const page of pages) {
      const composed = composePageDocument({
        siteName: name,
        pages,
        page,
        brandKit: opts?.brandKit,
        sharedHeaderHtml: opts?.sharedHeaderHtml,
        sharedFooterHtml: opts?.sharedFooterHtml,
        syncNav: opts?.syncNav,
        mode: 'export',
      });
      const fileName = page.id === home.id ? 'index.html' : `${slugifyPageTitle(page.slug)}.html`;
      zip.file(fileName, buildMultiFileHtml(`${page.title} — ${name}`, composed.html, opts?.brandKit));
      cssChunks.push(`/* --- ${page.title} (${fileName}) --- */\n${composed.css}`);
    }
    zip.file('styles.css', cssChunks.join('\n\n'));
    zip.file('standalone.html', buildStandaloneHtml(name, html, css, opts?.brandKit));
  } else {
    zip.file('index.html', buildMultiFileHtml(name, html, opts?.brandKit));
    zip.file('styles.css', css);
    zip.file('standalone.html', buildStandaloneHtml(name, html, css, opts?.brandKit));
  }

  // Hosting configs for GitHub Pages, Netlify, and Vercel
  zip.file('.nojekyll', '');
  zip.file(
    'netlify.toml',
    `[build]\n  publish = "."\n\n[[headers]]\n  for = "/*"\n  [headers.values]\n    X-Content-Type-Options = "nosniff"\n`,
  );
  zip.file('vercel.json', JSON.stringify({ cleanUrls: true, trailingSlash: false }, null, 2));
  zip.file(
    '.github/workflows/pages.yml',
    `name: Deploy to GitHub Pages\non:\n  push:\n    branches: ["main"]\npermissions:\n  contents: read\n  pages: write\n  id-token: write\njobs:\n  deploy:\n    environment:\n      name: github-pages\n      url: \${{ steps.deployment.outputs.page_url }}\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/configure-pages@v5\n      - uses: actions/upload-pages-artifact@v3\n        with:\n          path: '.'\n      - id: deployment\n        uses: actions/deploy-pages@v4\n`,
  );
  zip.file(
    'README.txt',
    `${name}\nExported from BlankSpace.\n\nIncludes:\n- index.html (+ extra pages if multi-page)\n- styles.css (with Brand Kit variables)\n- netlify.toml (Netlify ready)\n- vercel.json (Vercel ready)\n- .github/workflows/pages.yml (GitHub Pages ready)\n`,
  );
  const blob = await zip.generateAsync({ type: 'blob' });
  triggerDownload(blob, `${slug}.zip`);
}

export async function downloadExtensionBundle(apiOrigin: string): Promise<void> {
  const zip = new JSZip();

  zip.file(
    'manifest.json',
    JSON.stringify(
      {
        manifest_version: 3,
        name: 'BlankSpace Design Capture',
        version: '1.1.0',
        description:
          'DesignMirror-inspired design DNA extractor and visual section capture for BlankSpace. Reads the active tab only on user click.',
        permissions: ['activeTab', 'scripting'],
        host_permissions: [`${apiOrigin}/*`],
        background: {
          service_worker: 'background.js',
        },
        action: {
          default_popup: 'popup.html',
          default_title: 'BlankSpace Capture',
        },
      },
      null,
      2,
    ),
  );

  zip.file(
    'popup.html',
    `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>BlankSpace Capture</title>
  <style>
    body { width: 320px; font-family: system-ui, sans-serif; margin: 0; padding: 16px; background: #F8F9FA; color: #111318; }
    h1 { font-size: 16px; margin: 0 0 6px; }
    p { font-size: 12px; color: #525866; margin: 0 0 12px; line-height: 1.4; }
    button { width: 100%; padding: 10px 12px; border: 0; border-radius: 6px; background: #1D4ED8; color: #fff; font-weight: 600; font-size: 13px; cursor: pointer; margin-bottom: 8px; }
    button.secondary { background: #fff; color: #111318; border: 1px solid #CBD2DC; }
    label { display: flex; gap: 8px; font-size: 11px; color: #525866; margin: 10px 0; align-items: flex-start; }
    #out { font-size: 11px; background: #fff; border: 1px solid #E4E7EC; border-radius: 6px; padding: 8px; max-height: 140px; overflow: auto; white-space: pre-wrap; }
  </style>
</head>
<body>
  <h1>BlankSpace Capture</h1>
  <p>Inspects the active page only when you click below. Never reads form input values.</p>
  <button id="analyze">Analyse Design DNA</button>
  <button id="interactive" class="secondary">Hover &amp; Pick Section on Page</button>
  <button id="pick" class="secondary">Capture Visible Section (1-Click)</button>
  <button id="fullpage" class="secondary">Capture Full Page</button>
  <label><input type="checkbox" id="placeholders" /> Replace text, images, and logos with placeholders</label>
  <div id="out">Ready. Click a button above to start.</div>
  <script src="popup.js"></script>
</body>
</html>`,
  );

  zip.file(
    'background.js',
    `const API_ORIGIN = ${JSON.stringify(apiOrigin)};

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.type !== 'BLANKSPACE_CAPTURE') return;
  fetch(API_ORIGIN + '/api/extension/capture', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(msg.payload),
  })
    .then(async (res) => {
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        sendResponse({ ok: false, error: data.error || 'HTTP ' + res.status });
      } else {
        sendResponse({ ok: true, template: data.template });
      }
    })
    .catch((err) => {
      sendResponse({ ok: false, error: 'Open BlankSpace and sign in first: ' + err.message });
    });
  return true;
});`,
  );

  zip.file(
    'popup.js',
    `const API_ORIGIN = ${JSON.stringify(apiOrigin)};
const out = document.getElementById('out');

function extractSectionScript(mode) {
  const target = mode === 'interactive' ? window.__blankspacePickedEl : null;
  let section = mode === 'fullpage' ? document.body : target;
  if (!section) {
    const candidates = Array.from(
      document.querySelectorAll('main section, section, main, [role="main"], main > div, header, footer'),
    );
    const vh = window.innerHeight || 800;
    const vw = window.innerWidth || 1200;
    let bestScore = 0;
    for (const el of candidates) {
      const r = el.getBoundingClientRect();
      if (r.width < 120 || r.height < 80) continue;
      const st = getComputedStyle(el);
      if (st.display === 'none' || st.visibility === 'hidden' || st.opacity === '0') continue;
      const xOverlap = Math.max(0, Math.min(r.right, vw) - Math.max(r.left, 0));
      const yOverlap = Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0));
      const area = xOverlap * yOverlap;
      // Prefer main/section content over thin top nav headers when both are visible
      const weight = el.tagName === 'HEADER' ? 0.35 : 1;
      const score = area * weight;
      if (score > bestScore) {
        bestScore = score;
        section = el;
      }
    }
  }
  if (!section) {
    section = document.querySelector('main, [role="main"], main section, section, header') || document.body;
  }

  const clone = section.cloneNode(true);
  clone.querySelectorAll('script, iframe, object, embed, noscript').forEach((n) => n.remove());
  clone.querySelectorAll('input').forEach((i) => i.removeAttribute('value'));

  // DesignMirror-inspired computed style + layout + motion snapshot
  const origEls = [section, ...Array.from(section.querySelectorAll('*'))];
  const cloneEls = [clone, ...Array.from(clone.querySelectorAll('*'))];
  const styleProps = [
    'display', 'position', 'top', 'right', 'bottom', 'left', 'z-index',
    'flex-direction', 'flex-wrap', 'justify-content', 'align-items', 'align-self', 'justify-self', 'flex', 'gap',
    'grid-template-columns', 'grid-template-rows', 'grid-column', 'grid-row',
    'width', 'min-width', 'max-width', 'height', 'min-height', 'aspect-ratio', 'box-sizing',
    'padding', 'margin', 'background-color', 'background-image', 'background-size', 'background-position', 'background-repeat',
    'background-clip', '-webkit-background-clip', '-webkit-text-fill-color',
    'color', 'font-family', 'font-size', 'font-weight', 'line-height', 'letter-spacing', 'text-align', 'text-decoration',
    'border-radius', 'border', 'box-shadow', 'object-fit', 'object-position', 'opacity', 'overflow', 'transform', 'transition',
  ];
  const limit = Math.min(origEls.length, cloneEls.length, 1500);
  const colors = new Map();
  const fonts = new Set();
  const toRemove = [];

  for (let i = 0; i < limit; i++) {
    const origEl = origEls[i];
    const cloneEl = cloneEls[i];
    const cs = getComputedStyle(origEl);

    // Strip hidden/inactive tab panels & invisible overlays so they don't stack in the editor
    if (
      i > 0 &&
      !origEl.closest('svg') &&
      (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0')
    ) {
      toRemove.push(cloneEl);
      continue;
    }

    if (cs.color) colors.set(cs.color, (colors.get(cs.color) || 0) + 1);
    if (cs.backgroundColor && cs.backgroundColor !== 'rgba(0, 0, 0, 0)') {
      colors.set(cs.backgroundColor, (colors.get(cs.backgroundColor) || 0) + 1);
    }
    const primaryFont = cs.fontFamily.split(',')[0].replace(/['"]/g, '').trim();
    if (primaryFont) fonts.add(primaryFont);

    const existingStyle = cloneEl.getAttribute('style') || '';
    const computedPairs = [];
    for (const prop of styleProps) {
      const val = cs.getPropertyValue(prop);
      if (!val || val === 'none' || val === 'normal' || val === 'auto' || val === 'rgba(0, 0, 0, 0)') continue;
      if (val === '0px' && prop !== 'top' && prop !== 'right' && prop !== 'bottom' && prop !== 'left' && prop !== 'margin' && prop !== 'padding') continue;
      if (origEl === section && (prop === 'width' || prop === 'height')) continue;
      if (prop === 'width' && origEl !== section && cs.display === 'block' && !origEl.style[prop]) continue;
      if ((prop === 'top' || prop === 'right' || prop === 'bottom' || prop === 'left') && cs.position === 'static') continue;
      if (prop === 'position' && val === 'fixed') {
        computedPairs.push('position:relative');
        continue;
      }
      computedPairs.push(prop + ':' + val);
    }
    if (origEl === section) {
      computedPairs.push('width:100%', 'max-width:100%', 'box-sizing:border-box');
    }
    if (computedPairs.length > 0) {
      cloneEl.setAttribute('style', computedPairs.join(';') + (existingStyle ? ';' + existingStyle : ''));
    }

    for (const attr of ['src', 'href', 'poster']) {
      const raw = cloneEl.getAttribute(attr);
      if (raw && !raw.startsWith('#') && !raw.startsWith('data:') && !raw.startsWith('mailto:') && !raw.startsWith('tel:')) {
        try { cloneEl.setAttribute(attr, new URL(raw, location.href).href); } catch {}
      }
    }
    if (cloneEl.tagName === 'IMG' && !cloneEl.getAttribute('src')) {
      const fallbackSrc = cloneEl.getAttribute('data-src') || (cloneEl.getAttribute('srcset') || '').split(',')[0].trim().split(' ')[0];
      if (fallbackSrc) {
        try { cloneEl.setAttribute('src', new URL(fallbackSrc, location.href).href); } catch {}
      }
    }
  }

  for (const el of toRemove) {
    el.remove();
  }

  // Inherit nearest non-transparent ancestor background onto root clone so light text stays visible
  const rootCs = getComputedStyle(section);
  if (rootCs.backgroundColor === 'rgba(0, 0, 0, 0)' && rootCs.backgroundImage === 'none') {
    let p = section.parentElement;
    while (p) {
      const pcs = getComputedStyle(p);
      if (pcs.backgroundColor !== 'rgba(0, 0, 0, 0)' || pcs.backgroundImage !== 'none') {
        const bgParts = [];
        if (pcs.backgroundColor !== 'rgba(0, 0, 0, 0)') bgParts.push('background-color:' + pcs.backgroundColor);
        if (pcs.backgroundImage !== 'none') bgParts.push('background-image:' + pcs.backgroundImage);
        const cur = clone.getAttribute('style') || '';
        clone.setAttribute('style', bgParts.join(';') + (cur ? ';' + cur : ''));
        break;
      }
      p = p.parentElement;
    }
  }

  // Collect @font-face, :root, @keyframes, :hover/:focus, and matching CSS rules
  const cssRules = [];
  for (const ss of Array.from(document.styleSheets)) {
    try {
      for (const rule of Array.from(ss.cssRules)) {
        const text = rule.cssText;
        if (!text) continue;
        if (text.startsWith('@font-face') || text.startsWith(':root') || text.startsWith('@keyframes')) {
          cssRules.push(text);
        } else if (rule.selectorText) {
          const baseSel = rule.selectorText.replace(/:(?:hover|focus|active|before|after)\b/g, '');
          try {
            if (!baseSel || section.matches(baseSel) || section.querySelector(baseSel)) {
              cssRules.push(text);
            }
          } catch {
            cssRules.push(text);
          }
        } else if (text.startsWith('@media')) {
          cssRules.push(text);
        }
        if (cssRules.length >= 1800) break;
      }
    } catch {}
    if (cssRules.length >= 1800) break;
  }

  return {
    title: document.title || 'Captured Section',
    sourceUrl: location.href,
    html: clone.outerHTML,
    css: cssRules.join('\\n'),
    fontPairing: Array.from(fonts).slice(0, 2).join(' + ') || 'DM Sans',
    accentColor: Array.from(colors.entries()).sort((a, b) => b[1] - a[1]).map((e) => e[0])[0] || '#1D4ED8',
  };
}

document.getElementById('analyze').addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return;
  const [{ result }] = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: () => {
      const colors = new Set();
      const fonts = new Set();
      const radii = new Set();
      const shadows = new Set();
      const transitions = new Set();
      const els = Array.from(document.querySelectorAll('body, header, section, h1, h2, h3, p, a, button, [class*="card"]')).slice(0, 180);
      for (const el of els) {
        const s = getComputedStyle(el);
        colors.add(s.color);
        if (s.backgroundColor !== 'rgba(0, 0, 0, 0)') colors.add(s.backgroundColor);
        fonts.add(s.fontFamily.split(',')[0].replace(/['"]/g, '').trim());
        if (s.borderRadius && s.borderRadius !== '0px') radii.add(s.borderRadius);
        if (s.boxShadow && s.boxShadow !== 'none') shadows.add(s.boxShadow);
        if (s.transition && !s.transition.startsWith('all 0s')) transitions.add(s.transition);
      }
      return {
        url: location.href,
        colors: Array.from(colors).slice(0, 14),
        fonts: Array.from(fonts).slice(0, 6),
        radii: Array.from(radii).slice(0, 6),
        shadows: Array.from(shadows).slice(0, 4),
        transitions: Array.from(transitions).slice(0, 6),
        buttons: document.querySelectorAll('button, a[role="button"]').length,
        forms: document.querySelectorAll('form').length,
      };
    }
  });
  out.textContent = JSON.stringify(result, null, 2);
});

document.getElementById('interactive').addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return;
  const replacePlaceholders = document.getElementById('placeholders').checked;
  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    args: [replacePlaceholders, extractSectionScript.toString()],
    func: (replacePlaceholdersArg, extractFnSource) => {
      if (window.__blankspaceCleanup) window.__blankspaceCleanup();
      const overlay = document.createElement('div');
      overlay.style.cssText = 'position:fixed;pointer-events:none;z-index:2147483647;border:2px solid #1D4ED8;background:rgba(29,78,216,0.08);border-radius:4px;transition:all 60ms ease;';
      document.body.appendChild(overlay);
      let current = null;

      const onMove = (e) => {
        const el = document.elementFromPoint(e.clientX, e.clientY);
        if (!el || el === overlay) return;
        const target = el.closest('section, main, [role="main"], header, footer, article, nav, main > div') || el;
        current = target;
        const r = target.getBoundingClientRect();
        overlay.style.left = r.left + 'px';
        overlay.style.top = r.top + 'px';
        overlay.style.width = r.width + 'px';
        overlay.style.height = r.height + 'px';
      };

      const cleanup = () => {
        document.removeEventListener('mousemove', onMove, true);
        document.removeEventListener('click', onClick, true);
        document.removeEventListener('keydown', onKey, true);
        overlay.remove();
        delete window.__blankspaceCleanup;
      };

      const onKey = (e) => { if (e.key === 'Escape') cleanup(); };

      const onClick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const picked = current;
        cleanup();
        if (!picked) return;
        window.__blankspacePickedEl = picked;
        const extract = new Function('return (' + extractFnSource + ')("interactive")')();
        delete window.__blankspacePickedEl;
        chrome.runtime.sendMessage({
          type: 'BLANKSPACE_CAPTURE',
          payload: {
            name: extract.title + ' Capture',
            sourceUrl: extract.sourceUrl,
            html: extract.html,
            css: extract.css,
            fontPairing: extract.fontPairing,
            replacePlaceholders: replacePlaceholdersArg,
            permissionConfirmed: true,
          },
        }, (resp) => {
          const toast = document.createElement('div');
          toast.style.cssText = 'position:fixed;bottom:20px;right:20px;z-index:2147483647;padding:10px 14px;border-radius:8px;font:600 13px system-ui,sans-serif;color:#fff;box-shadow:0 8px 24px rgba(0,0,0,0.2);background:' + (resp?.ok ? '#15803D' : '#B91C1C');
          toast.textContent = resp?.ok ? 'Saved to BlankSpace: ' + resp.template.name : (resp?.error || 'Capture failed');
          document.body.appendChild(toast);
          setTimeout(() => toast.remove(), 4000);
        });
      };

      window.__blankspaceCleanup = cleanup;
      document.addEventListener('mousemove', onMove, true);
      document.addEventListener('click', onClick, true);
      document.addEventListener('keydown', onKey, true);
    },
  });
  window.close();
});

async function runQuickCapture(mode) {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return;
  const replacePlaceholders = document.getElementById('placeholders').checked;
  const [{ result }] = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: extractSectionScript,
    args: [mode],
  });
  out.textContent = 'Sending capture to ' + API_ORIGIN + '/api/extension/capture ...';
  try {
    const res = await fetch(API_ORIGIN + '/api/extension/capture', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        name: result.title + ' Capture',
        sourceUrl: result.sourceUrl,
        html: result.html,
        css: result.css,
        fontPairing: result.fontPairing,
        replacePlaceholders,
        permissionConfirmed: true,
      })
    });
    const data = await res.json();
    out.textContent = res.ok ? 'Saved to BlankSpace library: ' + data.template.name : 'Error: ' + data.error;
  } catch (err) {
    out.textContent = 'Open BlankSpace and sign in first: ' + err.message;
  }
}

document.getElementById('pick').addEventListener('click', () => runQuickCapture('visible'));
document.getElementById('fullpage').addEventListener('click', () => runQuickCapture('fullpage'));`,
  );

  zip.file(
    'NOTICE-DesignMirror-MIT.txt',
    `BlankSpace Design Capture references the analysis methodology of DesignMirror:
https://github.com/kgarbacinski/design-mirror-ai

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the "Software"), to deal in
the Software without restriction, including without limitation the rights to
use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
the Software, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.
`,
  );

  const blob = await zip.generateAsync({ type: 'blob' });
  triggerDownload(blob, 'blankspace-chrome-extension-mv3.zip');
}
