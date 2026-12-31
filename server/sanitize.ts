import sanitizeHtml from 'sanitize-html';

export interface SanitizationReport {
  html: string;
  css: string;
  removedScripts: number;
  removedHandlers: number;
  strippedFormValues: number;
}

const ALLOWED_TAGS = [
  'div', 'span', 'p', 'br', 'hr',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'header', 'footer', 'main', 'section', 'article', 'aside', 'nav',
  'a', 'strong', 'b', 'em', 'i', 'u', 'small', 'mark', 'code', 'pre', 'blockquote', 'cite',
  'ul', 'ol', 'li', 'dl', 'dt', 'dd',
  'table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td',
  'img', 'figure', 'figcaption', 'picture', 'source', 'audio', 'video', 'iframe',
  'details', 'summary',
  'svg', 'path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon', 'g',
  'text', 'tspan', 'defs', 'lineargradient', 'stop', 'clippath',
  'form', 'label', 'input', 'textarea', 'select', 'option', 'button',
];

export function sanitizeCss(rawCss: string): string {
  if (!rawCss) return '';
  return rawCss
    .replace(/@import\s+[^;]+;?/gi, '')
    .replace(/expression\s*\([^)]*\)/gi, '')
    .replace(/javascript\s*:/gi, '')
    .replace(/vbscript\s*:/gi, '')
    .replace(/-moz-binding\s*:[^;]+;?/gi, '')
    .replace(/behavior\s*:[^;]+;?/gi, '')
    .replace(/<\/style>/gi, '')
    .trim();
}

export function sanitizeMarkup(rawHtml: string, rawCss = ''): SanitizationReport {
  const scriptMatches = rawHtml.match(/<script[\s\S]*?<\/script>|<script[^>]*\/?>/gi);
  const removedScripts = scriptMatches ? scriptMatches.length : 0;

  const handlerMatches = rawHtml.match(/\son[a-z]+\s*=/gi);
  const removedHandlers = handlerMatches ? handlerMatches.length : 0;

  const valueMatches = rawHtml.match(/<input[^>]*\svalue\s*=/gi);
  const strippedFormValues = valueMatches ? valueMatches.length : 0;

  const cleanedHtml = sanitizeHtml(rawHtml, {
    parser: {
      lowerCaseTags: true,
      lowerCaseAttributeNames: false,
    },
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: {
      '*': ['class', 'id', 'style', 'title', 'role', 'aria-label', 'aria-hidden', 'data-gjs-type', 'data-bs-framework', 'data-source-repo', 'data-bs-shared', 'data-bs-brand-accent'],
      a: ['href', 'target', 'rel'],
      img: ['src', 'alt', 'width', 'height', 'loading'],
      source: ['src', 'type', 'media'],
      audio: ['controls', 'preload', 'src'],
      video: ['controls', 'preload', 'poster', 'width', 'height', 'src'],
      iframe: ['src', 'title', 'loading', 'allow', 'allowfullscreen', 'width', 'height'],
      details: ['open'],
      label: ['for'],
      input: ['type', 'name', 'placeholder', 'required', 'aria-label', 'checked', 'min', 'max', 'step', 'maxlength'],
      textarea: ['name', 'placeholder', 'rows', 'required', 'maxlength'],
      select: ['name', 'aria-label'],
      option: ['value', 'selected'],
      button: ['type', 'disabled'],
      svg: ['viewBox', 'width', 'height', 'fill', 'stroke', 'stroke-width', 'xmlns', 'preserveAspectRatio'],
      path: ['d', 'fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'opacity'],
      rect: ['x', 'y', 'width', 'height', 'rx', 'ry', 'fill', 'stroke', 'opacity'],
      circle: ['cx', 'cy', 'r', 'fill', 'stroke', 'opacity'],
      ellipse: ['cx', 'cy', 'rx', 'ry', 'fill', 'stroke', 'opacity'],
      line: ['x1', 'y1', 'x2', 'y2', 'stroke', 'stroke-width'],
      polyline: ['points', 'fill', 'stroke', 'stroke-width'],
      polygon: ['points', 'fill', 'stroke'],
      text: ['x', 'y', 'fill', 'font-family', 'font-size', 'font-weight', 'text-anchor', 'opacity'],
      tspan: ['x', 'y', 'dx', 'dy'],
      lineargradient: ['id', 'x1', 'y1', 'x2', 'y2'],
      stop: ['offset', 'stop-color', 'stop-opacity'],
      clippath: ['id'],
    },
    allowedIframeHostnames: [
      'www.youtube-nocookie.com',
      'www.youtube.com',
      'player.vimeo.com',
      'www.openstreetmap.org',
    ],
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    allowedSchemesByTag: {
      img: ['http', 'https', 'data'],
      iframe: ['https'],
      a: ['http', 'https', 'mailto', 'tel', '#'],
    },
    disallowedTagsMode: 'discard',
    exclusiveFilter: (frame) => frame.tag === 'iframe' && !frame.attribs.src,
    transformTags: {
      input: (tagName, attribs) => {
        const next = { ...attribs };
        delete next.value;
        return { tagName, attribs: next };
      },
      a: (tagName, attribs) => {
        const next = { ...attribs };
        if (next.target === '_blank') {
          next.rel = 'noopener noreferrer';
        }
        return { tagName, attribs: next };
      },
    },
  });

  return {
    html: cleanedHtml.trim(),
    css: sanitizeCss(rawCss),
    removedScripts,
    removedHandlers,
    strippedFormValues,
  };
}

export function replaceWithPlaceholders(html: string): string {
  let out = html;

  // Replace images with clean inline SVG placeholders
  out = out.replace(/<img\b[^>]*>/gi, () => {
    const svgPlaceholder =
      'data:image/svg+xml;utf8,' +
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400"><rect width="640" height="400" fill="#E9ECEF"/><rect x="24" y="24" width="592" height="352" rx="8" fill="none" stroke="#CBD2DC" stroke-width="2" stroke-dasharray="8 8"/><text x="320" y="206" font-family="sans-serif" font-size="18" fill="#525866" text-anchor="middle">Image Placeholder</text></svg>`,
      );
    return `<img src="${svgPlaceholder}" alt="Image placeholder" style="max-width:100%;height:auto;border-radius:6px;" />`;
  });

  // Replace brand/logo links text
  out = out.replace(/(<(?:a|span|strong)[^>]*class="[^"]*(?:brand|logo)[^"]*"[^>]*>)([\s\S]*?)(<\/(?:a|span|strong)>)/gi, '$1YOUR BRAND$3');

  // Replace headings with editable placeholders while preserving structure
  let headingIdx = 0;
  out = out.replace(/(<h1[^>]*>)([\s\S]*?)(<\/h1>)/gi, '$1Your Main Headline Goes Here$3');
  out = out.replace(/(<h2[^>]*>)([\s\S]*?)(<\/h2>)/gi, () => {
    headingIdx += 1;
    return `<h2>Section Heading ${headingIdx}</h2>`;
  });

  // Replace longer paragraph copy with clean generic editable text
  out = out.replace(/(<p[^>]*>)([^<]{35,})(<\/p>)/gi, (_m, open, _body, close) => {
    return `${open}Replace this paragraph with your own concise description covering what you offer and why visitors should reach out.${close}`;
  });

  // Replace email addresses
  out = out.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, 'hello@yourbrand.example');

  // Replace phone numbers
  out = out.replace(/\(?\d{3}\)?[-.\s]\d{3}[-.\s]\d{4}/g, '(555) 010-0000');

  return out;
}
