export type BlockCategory =
  | 'Heroes'
  | 'Features'
  | 'Social & Pricing'
  | 'Content'
  | 'Forms & CTAs'
  | 'Layout'
  | 'Basic';

export interface EditorBlock {
  id: string;
  label: string;
  category: BlockCategory;
  description: string;
  keywords: string[];
  icon:
    | 'hero'
    | 'split'
    | 'banner'
    | 'grid3'
    | 'grid4'
    | 'steps'
    | 'stats'
    | 'pricing'
    | 'quote'
    | 'reviews'
    | 'logos'
    | 'team'
    | 'menu'
    | 'faq'
    | 'schedule'
    | 'case'
    | 'gallery'
    | 'blog'
    | 'form'
    | 'booking'
    | 'newsletter'
    | 'cta'
    | 'location'
    | 'header'
    | 'footer'
    | 'cols2'
    | 'cols3'
    | 'heading'
    | 'text'
    | 'button'
    | 'image'
    | 'divider'
    | 'spacer';
  /** Basic inline elements can be appended inside a selected container */
  isBasic?: boolean;
  html: string;
}

export const BLOCK_CATEGORIES: BlockCategory[] = [
  'Heroes',
  'Features',
  'Social & Pricing',
  'Content',
  'Forms & CTAs',
  'Layout',
  'Basic',
];

function svgPlaceholder(label: string, bg = '#E2E8F0', fg = '#475569', w = 800, h = 520): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="${bg}"/><circle cx="${Math.round(w * 0.24)}" cy="${Math.round(h * 0.34)}" r="${Math.round(Math.min(w, h) * 0.1)}" fill="${fg}" opacity="0.16"/><path d="M0 ${Math.round(h * 0.78)} L${Math.round(w * 0.32)} ${Math.round(h * 0.5)} L${Math.round(w * 0.58)} ${Math.round(h * 0.72)} L${Math.round(w * 0.8)} ${Math.round(h * 0.44)} L${w} ${Math.round(h * 0.68)} V${h} H0 Z" fill="${fg}" opacity="0.18"/><text x="50%" y="91%" text-anchor="middle" fill="${fg}" font-family="system-ui,sans-serif" font-size="22" font-weight="600" opacity="0.8">${label}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const IMG_HERO = svgPlaceholder('Replace with your photo', '#DDE5F0', '#334155', 960, 640);
const IMG_CARD_1 = svgPlaceholder('Project 01', '#E2E8F0', '#334155', 640, 440);
const IMG_CARD_2 = svgPlaceholder('Project 02', '#E4E4E7', '#3F3F46', 640, 440);
const IMG_CARD_3 = svgPlaceholder('Project 03', '#E7E5E4', '#44403C', 640, 440);
const IMG_AVATAR_1 = svgPlaceholder('MP', '#1D4ED8', '#FFFFFF', 240, 240);
const IMG_AVATAR_2 = svgPlaceholder('HB', '#0F766E', '#FFFFFF', 240, 240);
const IMG_AVATAR_3 = svgPlaceholder('AR', '#9A3412', '#FFFFFF', 240, 240);

const sec = (inner: string, padY = 64, bg = 'var(--bs-surface,transparent)') =>
  `<section class="bs-block" style="padding:${padY}px 24px;background:${bg};color:var(--bs-ink,#111318);font-family:var(--bs-font-body,inherit);box-sizing:border-box;">${inner}</section>`;

const container = (inner: string, maxW = 1120) =>
  `<div style="max-width:${maxW}px;margin:0 auto;box-sizing:border-box;">${inner}</div>`;

const kicker = (text: string) =>
  `<p data-bs-brand-accent="true" style="margin:0 0 10px;font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:var(--bs-primary,#1D4ED8);">${text}</p>`;

const h2 = (text: string, marginBottom = 12) =>
  `<h2 style="margin:0 0 ${marginBottom}px;font-size:clamp(26px,3.2vw,36px);line-height:1.15;color:var(--bs-ink,#111318);font-family:var(--bs-font-heading,inherit);">${text}</h2>`;

const sub = (text: string, maxW = 640, marginBottom = 32) =>
  `<p style="margin:0 0 ${marginBottom}px;max-width:${maxW}px;font-size:16px;line-height:1.6;color:var(--bs-muted,#525866);">${text}</p>`;

const btnPrimary = (label: string, href = '#contact') =>
  `<a href="${href}" class="bs-btn-primary" style="display:inline-flex;align-items:center;justify-content:center;padding:12px 22px;border-radius:8px;background:var(--bs-primary,#1D4ED8);color:var(--bs-on-primary,#FFFFFF);text-decoration:none;font-weight:600;font-size:14px;border:1px solid transparent;cursor:pointer;">${label}</a>`;

const btnOutline = (label: string, href = '#') =>
  `<a href="${href}" style="display:inline-flex;align-items:center;justify-content:center;padding:12px 22px;border-radius:8px;background:transparent;color:var(--bs-ink,#111318);text-decoration:none;font-weight:600;font-size:14px;border:1px solid var(--bs-border,rgba(128,128,128,0.32));cursor:pointer;">${label}</a>`;

const cardStyle =
  'padding:26px;background:var(--bs-card,rgba(128,128,128,0.05));border:1px solid var(--bs-border,rgba(128,128,128,0.22));border-radius:12px;box-sizing:border-box;';

export const EDITOR_BLOCKS: EditorBlock[] = [
  // ================= HEROES =================
  {
    id: 'bs-hero-centered',
    label: 'Centered Hero',
    category: 'Heroes',
    description: 'Headline, intro copy, and dual action buttons.',
    keywords: ['hero', 'banner', 'intro', 'headline', 'cta'],
    icon: 'hero',
    html: sec(
      container(
        `<div style="max-width:760px;margin:0 auto;text-align:center;">
          ${kicker('Now Accepting Projects')}
          <h1 style="margin:0 0 18px;font-size:clamp(34px,5vw,54px);line-height:1.08;letter-spacing:-0.02em;color:var(--bs-ink,#111318);font-family:var(--bs-font-heading,inherit);">Write a clear headline that explains what you do</h1>
          <p style="margin:0 auto 28px;max-width:600px;font-size:18px;line-height:1.6;color:var(--bs-muted,#525866);">Summarize your core promise in one or two direct sentences so visitors immediately understand the value you deliver.</p>
          <div style="display:flex;align-items:center;justify-content:center;gap:12px;flex-wrap:wrap;">
            ${btnPrimary('Get Started', '#contact')}
            ${btnOutline('See Our Work', '#work')}
          </div>
        </div>`,
      ),
      88,
    ),
  },
  {
    id: 'bs-hero-split',
    label: 'Split Hero + Image',
    category: 'Heroes',
    description: 'Two-column hero with headline left and photo right.',
    keywords: ['hero', 'split', 'image', 'photo', 'header'],
    icon: 'split',
    html: sec(
      container(
        `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:40px;align-items:center;">
          <div>
            ${kicker('Built for Growth')}
            <h1 style="margin:0 0 16px;font-size:clamp(32px,4.5vw,48px);line-height:1.08;color:var(--bs-ink,#111318);font-family:var(--bs-font-heading,inherit);">Stand out with calm, modern design</h1>
            <p style="margin:0 0 28px;font-size:17px;line-height:1.6;color:var(--bs-muted,#525866);">Pair a focused message with a strong visual. Double-click the image to swap in a photo from your Media Library.</p>
            <div style="display:flex;gap:12px;flex-wrap:wrap;">
              ${btnPrimary('Book a Call', '#contact')}
              ${btnOutline('Learn More', '#about')}
            </div>
          </div>
          <div>
            <img src="${IMG_HERO}" alt="Featured showcase" style="width:100%;height:auto;display:block;border-radius:14px;border:1px solid var(--bs-border,rgba(128,128,128,0.2));object-fit:cover;" />
          </div>
        </div>`,
      ),
      72,
    ),
  },
  {
    id: 'bs-hero-accent',
    label: 'Dark Contrast Banner',
    category: 'Heroes',
    description: 'High-contrast dark band for dramatic introductions.',
    keywords: ['hero', 'dark', 'banner', 'cover'],
    icon: 'banner',
    html: `<section class="bs-block" style="padding:84px 24px;background:linear-gradient(135deg,#0F172A 0%,#1E293B 100%);color:#F8FAFC;font-family:var(--bs-font-body,inherit);text-align:center;">
      ${container(
        `<div style="max-width:740px;margin:0 auto;">
          <p style="margin:0 0 12px;font-size:12px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#93C5FD;">Featured Launch</p>
          <h1 style="margin:0 0 16px;font-size:clamp(32px,4.8vw,50px);line-height:1.1;color:#FFFFFF;font-family:var(--bs-font-heading,inherit);">Make a bold first impression</h1>
          <p style="margin:0 auto 28px;max-width:580px;font-size:17px;line-height:1.6;color:#CBD5E1;">Use a deep contrast section to spotlight a seasonal offer, keynote event, or flagship product launch.</p>
          ${btnPrimary('Explore Offer', '#contact')}
        </div>`,
      )}
    </section>`,
  },
  {
    id: 'bs-announcement-bar',
    label: 'Announcement Strip',
    category: 'Heroes',
    description: 'Compact top promo strip with action link.',
    keywords: ['announcement', 'bar', 'promo', 'notice', 'top'],
    icon: 'banner',
    html: `<div class="bs-block" style="padding:10px 20px;background:var(--bs-primary,#1D4ED8);color:var(--bs-on-primary,#FFFFFF);font-family:var(--bs-font-body,inherit);font-size:13px;text-align:center;">
      <span>Spring schedule is now open — reserve your spot before Friday.</span>
      <a href="#contact" style="color:var(--bs-on-primary,#FFFFFF);font-weight:700;text-decoration:underline;margin-left:10px;">Book now →</a>
    </div>`,
  },
  {
    id: 'bs-page-title',
    label: 'Page Title Header',
    category: 'Heroes',
    description: 'Clean interior page header with divider.',
    keywords: ['title', 'header', 'subpage', 'intro'],
    icon: 'hero',
    html: `<section class="bs-block" style="padding:56px 24px 36px;background:var(--bs-surface,transparent);border-bottom:1px solid var(--bs-border,rgba(128,128,128,0.2));color:var(--bs-ink,#111318);font-family:var(--bs-font-body,inherit);">
      ${container(
        `${kicker('Overview')}<h1 style="margin:0 0 12px;font-size:clamp(30px,4vw,44px);line-height:1.12;color:var(--bs-ink,#111318);font-family:var(--bs-font-heading,inherit);">Section or Page Heading</h1><p style="margin:0;max-width:640px;font-size:16px;line-height:1.6;color:var(--bs-muted,#525866);">Introduce what visitors will find on this page in one concise sentence.</p>`,
      )}
    </section>`,
  },

  // ================= FEATURES =================
  {
    id: 'bs-features-3',
    label: '3-Column Services',
    category: 'Features',
    description: 'Three balanced cards for core offerings.',
    keywords: ['services', 'features', 'cards', 'grid', 'columns'],
    icon: 'grid3',
    html: sec(
      container(
        `${kicker('Capabilities')}${h2('What we do')}${sub('Highlight your three most important offerings or strengths.')}
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:20px;">
          <article style="${cardStyle}">
            <div style="font-size:12px;font-weight:700;color:var(--bs-primary,#1D4ED8);margin:0 0 10px;">01</div>
            <h3 style="margin:0 0 8px;font-size:19px;color:var(--bs-ink,#111318);font-family:var(--bs-font-heading,inherit);">Discovery &amp; Strategy</h3>
            <p style="margin:0;font-size:14px;line-height:1.6;color:var(--bs-muted,#525866);">Align goals, scope, and priorities before investing time into execution.</p>
          </article>
          <article style="${cardStyle}">
            <div style="font-size:12px;font-weight:700;color:var(--bs-primary,#1D4ED8);margin:0 0 10px;">02</div>
            <h3 style="margin:0 0 8px;font-size:19px;color:var(--bs-ink,#111318);font-family:var(--bs-font-heading,inherit);">Design &amp; Delivery</h3>
            <p style="margin:0;font-size:14px;line-height:1.6;color:var(--bs-muted,#525866);">Hands-on build with clear milestones, honest feedback, and fast iteration.</p>
          </article>
          <article style="${cardStyle}">
            <div style="font-size:12px;font-weight:700;color:var(--bs-primary,#1D4ED8);margin:0 0 10px;">03</div>
            <h3 style="margin:0 0 8px;font-size:19px;color:var(--bs-ink,#111318);font-family:var(--bs-font-heading,inherit);">Launch &amp; Support</h3>
            <p style="margin:0;font-size:14px;line-height:1.6;color:var(--bs-muted,#525866);">Ongoing improvements and attentive care long after your launch day.</p>
          </article>
        </div>`,
      ),
    ),
  },
  {
    id: 'bs-features-4',
    label: '4-Column Highlights',
    category: 'Features',
    description: 'Compact four-up grid for benefits or specs.',
    keywords: ['features', 'benefits', '4 column', 'grid'],
    icon: 'grid4',
    html: sec(
      container(
        `${h2('Why teams choose us', 28)}
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:18px;">
          <div style="${cardStyle}"><h3 style="margin:0 0 6px;font-size:16px;color:var(--bs-ink,#111318);">Fast Turnaround</h3><p style="margin:0;font-size:13px;line-height:1.55;color:var(--bs-muted,#525866);">Predictable weekly milestones without dragging timelines.</p></div>
          <div style="${cardStyle}"><h3 style="margin:0 0 6px;font-size:16px;color:var(--bs-ink,#111318);">Clear Pricing</h3><p style="margin:0;font-size:13px;line-height:1.55;color:var(--bs-muted,#525866);">Upfront estimates so there are zero surprises later.</p></div>
          <div style="${cardStyle}"><h3 style="margin:0 0 6px;font-size:16px;color:var(--bs-ink,#111318);">Built Responsive</h3><p style="margin:0;font-size:13px;line-height:1.55;color:var(--bs-muted,#525866);">Looks crisp on desktop, tablet, and phone screens.</p></div>
          <div style="${cardStyle}"><h3 style="margin:0 0 6px;font-size:16px;color:var(--bs-ink,#111318);">Direct Support</h3><p style="margin:0;font-size:13px;line-height:1.55;color:var(--bs-muted,#525866);">Talk straight with the people doing the actual work.</p></div>
        </div>`,
      ),
    ),
  },
  {
    id: 'bs-split-img-left',
    label: 'Feature (Image Left)',
    category: 'Features',
    description: 'Alternating image-left story or product detail.',
    keywords: ['split', 'image', 'feature', 'story', 'about'],
    icon: 'split',
    html: sec(
      container(
        `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:40px;align-items:center;">
          <div>
            <img src="${IMG_CARD_1}" alt="Feature illustration" style="width:100%;height:auto;display:block;border-radius:12px;border:1px solid var(--bs-border,rgba(128,128,128,0.2));" />
          </div>
          <div>
            ${kicker('Crafted Approach')}
            ${h2('Thoughtful details built around real workflows')}
            <p style="margin:0 0 18px;font-size:15px;line-height:1.65;color:var(--bs-muted,#525866);">Replace this paragraph with the story behind your process, product, or favorite client collaboration.</p>
            <ul style="margin:0 0 24px;padding-left:18px;font-size:14px;line-height:1.9;color:var(--bs-ink,#111318);">
              <li>Tailored scope aligned to your exact priorities</li>
              <li>Clean, maintainable structure you fully own</li>
              <li>Verified quality across modern browsers</li>
            </ul>
            ${btnPrimary('Learn More', '#contact')}
          </div>
        </div>`,
      ),
    ),
  },
  {
    id: 'bs-split-img-right',
    label: 'Feature (Image Right)',
    category: 'Features',
    description: 'Alternating copy-left, image-right highlight.',
    keywords: ['split', 'image', 'feature', 'story'],
    icon: 'split',
    html: sec(
      container(
        `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:40px;align-items:center;">
          <div>
            ${kicker('Built to Last')}
            ${h2('Designed to stay simple as you grow')}
            <p style="margin:0 0 24px;font-size:15px;line-height:1.65;color:var(--bs-muted,#525866);">Keep your story readable and focused with generous whitespace, legible typography, and one clear next step for readers.</p>
            ${btnOutline('View Details', '#contact')}
          </div>
          <div>
            <img src="${IMG_CARD_2}" alt="Feature detail" style="width:100%;height:auto;display:block;border-radius:12px;border:1px solid var(--bs-border,rgba(128,128,128,0.2));" />
          </div>
        </div>`,
      ),
    ),
  },
  {
    id: 'bs-process-steps',
    label: 'Step-by-Step Process',
    category: 'Features',
    description: 'Numbered 4-stage workflow band.',
    keywords: ['steps', 'process', 'workflow', 'how it works'],
    icon: 'steps',
    html: sec(
      container(
        `${kicker('How It Works')}${h2('Four simple steps from hello to launch', 32)}
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:20px;">
          <div style="padding-top:16px;border-top:2px solid var(--bs-primary,#1D4ED8);"><div style="font-size:12px;font-weight:700;color:var(--bs-primary,#1D4ED8);margin-bottom:6px;">STEP 01</div><h3 style="margin:0 0 6px;font-size:17px;color:var(--bs-ink,#111318);">Share Your Goal</h3><p style="margin:0;font-size:14px;color:var(--bs-muted,#525866);line-height:1.55;">Tell us what you are building and when you hope to launch.</p></div>
          <div style="padding-top:16px;border-top:2px solid var(--bs-border,rgba(128,128,128,0.35));"><div style="font-size:12px;font-weight:700;color:var(--bs-muted,#525866);margin-bottom:6px;">STEP 02</div><h3 style="margin:0 0 6px;font-size:17px;color:var(--bs-ink,#111318);">Review the Plan</h3><p style="margin:0;font-size:14px;color:var(--bs-muted,#525866);line-height:1.55;">Approve a clear schedule, visual direction, and quote.</p></div>
          <div style="padding-top:16px;border-top:2px solid var(--bs-border,rgba(128,128,128,0.35));"><div style="font-size:12px;font-weight:700;color:var(--bs-muted,#525866);margin-bottom:6px;">STEP 03</div><h3 style="margin:0 0 6px;font-size:17px;color:var(--bs-ink,#111318);">Build Together</h3><p style="margin:0;font-size:14px;color:var(--bs-muted,#525866);line-height:1.55;">Track live progress and refine details in weekly check-ins.</p></div>
          <div style="padding-top:16px;border-top:2px solid var(--bs-border,rgba(128,128,128,0.35));"><div style="font-size:12px;font-weight:700;color:var(--bs-muted,#525866);margin-bottom:6px;">STEP 04</div><h3 style="margin:0 0 6px;font-size:17px;color:var(--bs-ink,#111318);">Go Live</h3><p style="margin:0;font-size:14px;color:var(--bs-muted,#525866);line-height:1.55;">Publish smoothly with clean handoff documentation.</p></div>
        </div>`,
      ),
    ),
  },
  {
    id: 'bs-stats-row',
    label: 'Stats & Metrics',
    category: 'Features',
    description: 'Four bold KPI figures in a balanced band.',
    keywords: ['stats', 'numbers', 'metrics', 'kpi'],
    icon: 'stats',
    html: `<section class="bs-block" style="padding:52px 24px;border-top:1px solid var(--bs-border,rgba(128,128,128,0.2));border-bottom:1px solid var(--bs-border,rgba(128,128,128,0.2));background:var(--bs-card,rgba(128,128,128,0.04));color:var(--bs-ink,#111318);font-family:var(--bs-font-body,inherit);">
      ${container(
        `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:24px;text-align:center;">
          <div><div style="font-size:clamp(30px,4vw,42px);font-weight:700;color:var(--bs-primary,#1D4ED8);font-family:var(--bs-font-heading,inherit);">120+</div><div style="font-size:13px;color:var(--bs-muted,#525866);margin-top:4px;">Projects shipped</div></div>
          <div><div style="font-size:clamp(30px,4vw,42px);font-weight:700;color:var(--bs-ink,#111318);font-family:var(--bs-font-heading,inherit);">98%</div><div style="font-size:13px;color:var(--bs-muted,#525866);margin-top:4px;">Client satisfaction</div></div>
          <div><div style="font-size:clamp(30px,4vw,42px);font-weight:700;color:var(--bs-ink,#111318);font-family:var(--bs-font-heading,inherit);">24h</div><div style="font-size:13px;color:var(--bs-muted,#525866);margin-top:4px;">Typical response time</div></div>
          <div><div style="font-size:clamp(30px,4vw,42px);font-weight:700;color:var(--bs-ink,#111318);font-family:var(--bs-font-heading,inherit);">8 yrs</div><div style="font-size:13px;color:var(--bs-muted,#525866);margin-top:4px;">Hands-on experience</div></div>
        </div>`,
      )}
    </section>`,
  },

  // ================= SOCIAL & PRICING =================
  {
    id: 'bs-pricing-3',
    label: '3-Tier Pricing',
    category: 'Social & Pricing',
    description: 'Clear plan comparison with highlighted middle tier.',
    keywords: ['pricing', 'plans', 'rates', 'packages', 'tiers'],
    icon: 'pricing',
    html: sec(
      container(
        `<div style="text-align:center;max-width:620px;margin:0 auto 40px;">${kicker('Pricing')}${h2('Simple, transparent plans')}<p style="margin:0;font-size:16px;color:var(--bs-muted,#525866);">Choose the level that fits today. Upgrade or pause anytime.</p></div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:20px;align-items:stretch;">
          <div style="${cardStyle}display:flex;flex-direction:column;">
            <div style="font-size:13px;font-weight:600;color:var(--bs-muted,#525866);">Starter</div>
            <div style="font-size:34px;font-weight:700;margin:8px 0 12px;color:var(--bs-ink,#111318);font-family:var(--bs-font-heading,inherit);">$29<span style="font-size:14px;font-weight:400;color:var(--bs-muted,#525866);">/mo</span></div>
            <ul style="margin:0 0 24px;padding-left:18px;font-size:14px;line-height:1.9;color:var(--bs-muted,#525866);flex:1;"><li>Core essentials included</li><li>Standard email support</li><li>Monthly summary report</li></ul>
            ${btnOutline('Choose Starter', '#contact')}
          </div>
          <div style="padding:26px;background:var(--bs-card,rgba(128,128,128,0.06));border:2px solid var(--bs-primary,#1D4ED8);border-radius:12px;display:flex;flex-direction:column;">
            <div style="font-size:13px;font-weight:700;color:var(--bs-primary,#1D4ED8);">Growth · Most Popular</div>
            <div style="font-size:34px;font-weight:700;margin:8px 0 12px;color:var(--bs-ink,#111318);font-family:var(--bs-font-heading,inherit);">$79<span style="font-size:14px;font-weight:400;color:var(--bs-muted,#525866);">/mo</span></div>
            <ul style="margin:0 0 24px;padding-left:18px;font-size:14px;line-height:1.9;color:var(--bs-ink,#111318);flex:1;"><li>Everything in Starter</li><li>Priority turnaround</li><li>Dedicated collaboration</li></ul>
            ${btnPrimary('Choose Growth', '#contact')}
          </div>
          <div style="${cardStyle}display:flex;flex-direction:column;">
            <div style="font-size:13px;font-weight:600;color:var(--bs-muted,#525866);">Custom</div>
            <div style="font-size:34px;font-weight:700;margin:8px 0 12px;color:var(--bs-ink,#111318);font-family:var(--bs-font-heading,inherit);">Quote</div>
            <ul style="margin:0 0 24px;padding-left:18px;font-size:14px;line-height:1.9;color:var(--bs-muted,#525866);flex:1;"><li>Tailored scope &amp; SLA</li><li>Onboarding workshop</li><li>Direct team access</li></ul>
            ${btnOutline('Contact Us', '#contact')}
          </div>
        </div>`,
      ),
    ),
  },
  {
    id: 'bs-testimonial',
    label: 'Testimonial Quote',
    category: 'Social & Pricing',
    description: 'Clean pull-quote callout with attribution.',
    keywords: ['testimonial', 'quote', 'review', 'feedback'],
    icon: 'quote',
    html: sec(
      container(
        `<blockquote style="margin:0 auto;max-width:780px;padding:34px;${cardStyle}font-size:clamp(18px,2.4vw,23px);line-height:1.5;color:var(--bs-ink,#111318);font-family:var(--bs-font-heading,inherit);">
          “Working together felt effortless from day one. Every milestone arrived on time and the finished site immediately lifted client inquiries.”
          <footer style="margin-top:16px;font-size:13px;font-weight:500;color:var(--bs-muted,#525866);font-family:var(--bs-font-body,inherit);">— Jordan Rivera, Operations Lead at Northwind Studio</footer>
        </blockquote>`,
        920,
      ),
    ),
  },
  {
    id: 'bs-reviews-grid',
    label: 'Reviews Grid (3)',
    category: 'Social & Pricing',
    description: 'Three customer review cards with star ratings.',
    keywords: ['reviews', 'testimonials', 'ratings', 'proof'],
    icon: 'reviews',
    html: sec(
      container(
        `${kicker('Testimonials')}${h2('Loved by customers', 28)}
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:20px;">
          <article style="${cardStyle}"><div style="color:#F59E0B;font-size:14px;letter-spacing:2px;margin-bottom:10px;">★★★★★</div><p style="margin:0 0 14px;font-size:14px;line-height:1.6;color:var(--bs-ink,#111318);">“Clear communication, sharp attention to detail, and zero guesswork throughout.”</p><strong style="font-size:13px;color:var(--bs-muted,#525866);">Priya M. · Founder</strong></article>
          <article style="${cardStyle}"><div style="color:#F59E0B;font-size:14px;letter-spacing:2px;margin-bottom:10px;">★★★★★</div><p style="margin:0 0 14px;font-size:14px;line-height:1.6;color:var(--bs-ink,#111318);">“Our bookings jumped right after launch. Couldn’t be happier with the result.”</p><strong style="font-size:13px;color:var(--bs-muted,#525866);">Daniel K. · Studio Owner</strong></article>
          <article style="${cardStyle}"><div style="color:#F59E0B;font-size:14px;letter-spacing:2px;margin-bottom:10px;">★★★★★</div><p style="margin:0 0 14px;font-size:14px;line-height:1.6;color:var(--bs-ink,#111318);">“Fast, friendly, and easy to work with. We already booked our next project.”</p><strong style="font-size:13px;color:var(--bs-muted,#525866);">Elena T. · Director</strong></article>
        </div>`,
      ),
    ),
  },
  {
    id: 'bs-logo-strip',
    label: 'Partner Logo Strip',
    category: 'Social & Pricing',
    description: 'Minimal partner or press wordmark row.',
    keywords: ['logos', 'partners', 'clients', 'press', 'trust'],
    icon: 'logos',
    html: `<section class="bs-block" style="padding:36px 24px;border-top:1px solid var(--bs-border,rgba(128,128,128,0.18));border-bottom:1px solid var(--bs-border,rgba(128,128,128,0.18));background:var(--bs-surface,transparent);font-family:var(--bs-font-body,inherit);">
      ${container(
        `<p style="margin:0 0 18px;text-align:center;font-size:12px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:var(--bs-muted,#525866);">Trusted by teams at</p>
        <div style="display:flex;align-items:center;justify-content:space-around;gap:28px;flex-wrap:wrap;font-size:18px;font-weight:700;color:var(--bs-muted,#525866);font-family:var(--bs-font-heading,inherit);opacity:0.85;">
          <span>Northwind</span><span>Harbor Labs</span><span>Alder &amp; Co</span><span>Kestrel</span><span>Fieldnote</span>
        </div>`,
      )}
    </section>`,
  },
  {
    id: 'bs-team-grid',
    label: 'Team Members',
    category: 'Social & Pricing',
    description: 'Three portrait cards with roles and bios.',
    keywords: ['team', 'people', 'about', 'staff', 'founders'],
    icon: 'team',
    html: sec(
      container(
        `${kicker('Team')}${h2('Meet the people behind the work', 28)}
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:22px;">
          <div style="${cardStyle}text-align:center;"><img src="${IMG_AVATAR_1}" alt="Maya Patel" style="width:76px;height:76px;border-radius:50%;object-fit:cover;margin:0 auto 14px;display:block;" /><h3 style="margin:0 0 4px;font-size:17px;color:var(--bs-ink,#111318);">Maya Patel</h3><div style="font-size:12px;font-weight:600;color:var(--bs-primary,#1D4ED8);margin-bottom:8px;">Founder &amp; Lead</div><p style="margin:0;font-size:13px;color:var(--bs-muted,#525866);line-height:1.5;">Guides strategy, direction, and client partnerships.</p></div>
          <div style="${cardStyle}text-align:center;"><img src="${IMG_AVATAR_2}" alt="Hannah Brooks" style="width:76px;height:76px;border-radius:50%;object-fit:cover;margin:0 auto 14px;display:block;" /><h3 style="margin:0 0 4px;font-size:17px;color:var(--bs-ink,#111318);">Hannah Brooks</h3><div style="font-size:12px;font-weight:600;color:var(--bs-primary,#1D4ED8);margin-bottom:8px;">Design Director</div><p style="margin:0;font-size:13px;color:var(--bs-muted,#525866);line-height:1.5;">Turns complex stories into clear, inviting layouts.</p></div>
          <div style="${cardStyle}text-align:center;"><img src="${IMG_AVATAR_3}" alt="Alex Rivera" style="width:76px;height:76px;border-radius:50%;object-fit:cover;margin:0 auto 14px;display:block;" /><h3 style="margin:0 0 4px;font-size:17px;color:var(--bs-ink,#111318);">Alex Rivera</h3><div style="font-size:12px;font-weight:600;color:var(--bs-primary,#1D4ED8);margin-bottom:8px;">Engineering</div><p style="margin:0;font-size:13px;color:var(--bs-muted,#525866);line-height:1.5;">Builds fast, reliable experiences across every screen.</p></div>
        </div>`,
      ),
    ),
  },

  // ================= CONTENT =================
  {
    id: 'bs-menu-list',
    label: 'Menu / Price List',
    category: 'Content',
    description: 'Categorized items with descriptions and prices.',
    keywords: ['menu', 'restaurant', 'services', 'prices', 'list'],
    icon: 'menu',
    html: sec(
      container(
        `${kicker('Menu')}${h2('Seasonal Selections', 28)}
        <div style="display:grid;gap:16px;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:16px;padding-bottom:14px;border-bottom:1px solid var(--bs-border,rgba(128,128,128,0.2));"><div><strong style="font-size:16px;color:var(--bs-ink,#111318);">House Sourdough Toast</strong><p style="margin:4px 0 0;font-size:14px;color:var(--bs-muted,#525866);">Whipped cultured butter, flaky sea salt, seasonal fruit jam.</p></div><strong style="color:var(--bs-primary,#1D4ED8);font-size:15px;white-space:nowrap;">$9</strong></div>
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:16px;padding-bottom:14px;border-bottom:1px solid var(--bs-border,rgba(128,128,128,0.2));"><div><strong style="font-size:16px;color:var(--bs-ink,#111318);">Charred Citrus Salad</strong><p style="margin:4px 0 0;font-size:14px;color:var(--bs-muted,#525866);">Shaved fennel, pecorino, toasted hazelnuts, herb vinaigrette.</p></div><strong style="color:var(--bs-primary,#1D4ED8);font-size:15px;white-space:nowrap;">$15</strong></div>
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:16px;padding-bottom:14px;border-bottom:1px solid var(--bs-border,rgba(128,128,128,0.2));"><div><strong style="font-size:16px;color:var(--bs-ink,#111318);">Wood-Fired Mushroom Flatbread</strong><p style="margin:4px 0 0;font-size:14px;color:var(--bs-muted,#525866);">Roasted garlic, wild mushrooms, fresh thyme, aged mozzarella.</p></div><strong style="color:var(--bs-primary,#1D4ED8);font-size:15px;white-space:nowrap;">$19</strong></div>
        </div>`,
        840,
      ),
    ),
  },
  {
    id: 'bs-faq-accordion',
    label: 'FAQ Accordion',
    category: 'Content',
    description: 'Interactive expandable Q&A items (zero JS needed).',
    keywords: ['faq', 'questions', 'accordion', 'help', 'toggle'],
    icon: 'faq',
    html: sec(
      container(
        `${kicker('FAQ')}${h2('Frequently asked questions', 28)}
        <div style="display:grid;gap:12px;">
          <details open style="${cardStyle}padding:18px 22px;"><summary style="font-weight:600;font-size:16px;color:var(--bs-ink,#111318);cursor:pointer;">How quickly do you respond to inquiries?</summary><p style="margin:10px 0 0;font-size:14px;line-height:1.6;color:var(--bs-muted,#525866);">Most messages receive a thoughtful reply within one business day.</p></details>
          <details style="${cardStyle}padding:18px 22px;"><summary style="font-weight:600;font-size:16px;color:var(--bs-ink,#111318);cursor:pointer;">Can we customize a package for our needs?</summary><p style="margin:10px 0 0;font-size:14px;line-height:1.6;color:var(--bs-muted,#525866);">Yes — share your timeline and goals and we will put together a tailored estimate.</p></details>
          <details style="${cardStyle}padding:18px 22px;"><summary style="font-weight:600;font-size:16px;color:var(--bs-ink,#111318);cursor:pointer;">Do you offer ongoing updates after launch?</summary><p style="margin:10px 0 0;font-size:14px;line-height:1.6;color:var(--bs-muted,#525866);">Monthly care plans are optional and can be paused or canceled anytime.</p></details>
        </div>`,
        840,
      ),
    ),
  },
  {
    id: 'bs-schedule-list',
    label: 'Schedule / Timeline',
    category: 'Content',
    description: 'Event agenda or project milestone timeline.',
    keywords: ['schedule', 'agenda', 'timeline', 'event', 'dates'],
    icon: 'schedule',
    html: sec(
      container(
        `${kicker('Schedule')}${h2('Upcoming Agenda', 28)}
        <div style="display:grid;gap:14px;">
          <div style="display:grid;grid-template-columns:110px 1fr;gap:18px;padding:18px 20px;${cardStyle}"><div style="font-weight:700;font-size:14px;color:var(--bs-primary,#1D4ED8);">09:00 AM</div><div><strong style="font-size:16px;color:var(--bs-ink,#111318);">Doors Open &amp; Coffee</strong><p style="margin:4px 0 0;font-size:14px;color:var(--bs-muted,#525866);">Check in at the lobby and meet fellow attendees.</p></div></div>
          <div style="display:grid;grid-template-columns:110px 1fr;gap:18px;padding:18px 20px;${cardStyle}"><div style="font-weight:700;font-size:14px;color:var(--bs-primary,#1D4ED8);">10:30 AM</div><div><strong style="font-size:16px;color:var(--bs-ink,#111318);">Opening Session</strong><p style="margin:4px 0 0;font-size:14px;color:var(--bs-muted,#525866);">Main stage keynote followed by audience Q&amp;A.</p></div></div>
          <div style="display:grid;grid-template-columns:110px 1fr;gap:18px;padding:18px 20px;${cardStyle}"><div style="font-weight:700;font-size:14px;color:var(--bs-primary,#1D4ED8);">02:00 PM</div><div><strong style="font-size:16px;color:var(--bs-ink,#111318);">Hands-On Workshops</strong><p style="margin:4px 0 0;font-size:14px;color:var(--bs-muted,#525866);">Small-group sessions covering practical tools and workflows.</p></div></div>
        </div>`,
        860,
      ),
    ),
  },
  {
    id: 'bs-gallery-grid',
    label: 'Portfolio Gallery',
    category: 'Content',
    description: 'Three visual showcase cards with captions.',
    keywords: ['gallery', 'portfolio', 'photos', 'work', 'projects'],
    icon: 'gallery',
    html: sec(
      container(
        `${kicker('Selected Work')}${h2('Recent Projects', 28)}
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:22px;">
          <figure style="margin:0;"><img src="${IMG_CARD_1}" alt="Project 01" style="width:100%;height:auto;display:block;border-radius:10px;border:1px solid var(--bs-border,rgba(128,128,128,0.2));" /><figcaption style="margin-top:10px;"><strong style="font-size:15px;color:var(--bs-ink,#111318);display:block;">Alder Roasters</strong><span style="font-size:13px;color:var(--bs-muted,#525866);">Brand identity &amp; website</span></figcaption></figure>
          <figure style="margin:0;"><img src="${IMG_CARD_2}" alt="Project 02" style="width:100%;height:auto;display:block;border-radius:10px;border:1px solid var(--bs-border,rgba(128,128,128,0.2));" /><figcaption style="margin-top:10px;"><strong style="font-size:15px;color:var(--bs-ink,#111318);display:block;">Quiet Interiors</strong><span style="font-size:13px;color:var(--bs-muted,#525866);">Editorial photo series</span></figcaption></figure>
          <figure style="margin:0;"><img src="${IMG_CARD_3}" alt="Project 03" style="width:100%;height:auto;display:block;border-radius:10px;border:1px solid var(--bs-border,rgba(128,128,128,0.2));" /><figcaption style="margin-top:10px;"><strong style="font-size:15px;color:var(--bs-ink,#111318);display:block;">Harbor Studio</strong><span style="font-size:13px;color:var(--bs-muted,#525866);">Product design system</span></figcaption></figure>
        </div>`,
      ),
    ),
  },
  {
    id: 'bs-case-study',
    label: 'Case Study Trio',
    category: 'Content',
    description: 'Challenge, approach, and outcome summary.',
    keywords: ['case study', 'project', 'results', 'story'],
    icon: 'case',
    html: sec(
      container(
        `${kicker('Case Study')}${h2('Turning complexity into clear results', 28)}
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:20px;">
          <div style="${cardStyle}"><div style="font-size:12px;font-weight:700;color:var(--bs-primary,#1D4ED8);margin-bottom:8px;">CHALLENGE</div><p style="margin:0;font-size:14px;line-height:1.6;color:var(--bs-muted,#525866);">Describe the original bottleneck or user problem before your work began.</p></div>
          <div style="${cardStyle}"><div style="font-size:12px;font-weight:700;color:var(--bs-primary,#1D4ED8);margin-bottom:8px;">APPROACH</div><p style="margin:0;font-size:14px;line-height:1.6;color:var(--bs-muted,#525866);">Outline the key choices, prototypes, and iterations that unlocked progress.</p></div>
          <div style="${cardStyle}"><div style="font-size:12px;font-weight:700;color:var(--bs-primary,#1D4ED8);margin-bottom:8px;">OUTCOME</div><p style="margin:0;font-size:14px;line-height:1.6;color:var(--bs-ink,#111318);"><strong>+42% qualified leads</strong> and faster onboarding in the first 60 days.</p></div>
        </div>`,
      ),
    ),
  },
  {
    id: 'bs-blog-list',
    label: 'Articles / Notes List',
    category: 'Content',
    description: 'Editorial list of posts, news, or changelog entries.',
    keywords: ['blog', 'articles', 'posts', 'news', 'changelog', 'writing'],
    icon: 'blog',
    html: sec(
      container(
        `${kicker('Writing')}${h2('Latest Notes', 24)}
        <div style="display:grid;gap:14px;">
          <a href="#" style="display:flex;justify-content:space-between;align-items:baseline;gap:16px;padding:18px 0;border-bottom:1px solid var(--bs-border,rgba(128,128,128,0.2));text-decoration:none;color:var(--bs-ink,#111318);flex-wrap:wrap;"><strong style="font-size:17px;">Designing calm, durable web layouts</strong><span style="font-size:13px;color:var(--bs-muted,#525866);">Mar 2026</span></a>
          <a href="#" style="display:flex;justify-content:space-between;align-items:baseline;gap:16px;padding:18px 0;border-bottom:1px solid var(--bs-border,rgba(128,128,128,0.2));text-decoration:none;color:var(--bs-ink,#111318);flex-wrap:wrap;"><strong style="font-size:17px;">Why fast static exports still win for small businesses</strong><span style="font-size:13px;color:var(--bs-muted,#525866);">Feb 2026</span></a>
          <a href="#" style="display:flex;justify-content:space-between;align-items:baseline;gap:16px;padding:18px 0;border-bottom:1px solid var(--bs-border,rgba(128,128,128,0.2));text-decoration:none;color:var(--bs-ink,#111318);flex-wrap:wrap;"><strong style="font-size:17px;">Our practical checklist before launching any site</strong><span style="font-size:13px;color:var(--bs-muted,#525866);">Jan 2026</span></a>
        </div>`,
        860,
      ),
    ),
  },

  // ================= FORMS & CTAS =================
  {
    id: 'bs-contact-form',
    label: 'Contact Form',
    category: 'Forms & CTAs',
    description: 'Inquiry form paired with email, hours, and address.',
    keywords: ['contact', 'form', 'email', 'message', 'inquiry'],
    icon: 'form',
    html: sec(
      container(
        `<div id="contact" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:36px;align-items:start;">
          <div>
            ${kicker('Contact')}
            ${h2('Get in touch')}
            <p style="margin:0 0 22px;font-size:15px;line-height:1.65;color:var(--bs-muted,#525866);">Send a quick note and we will reply within one business day.</p>
            <div style="display:grid;gap:8px;font-size:14px;color:var(--bs-ink,#111318);">
              <div><strong>Email:</strong> hello@yourbrand.example</div>
              <div><strong>Hours:</strong> Mon–Fri, 9:00 AM – 6:00 PM</div>
              <div><strong>Location:</strong> 240 Market Street, Suite 4B</div>
            </div>
          </div>
          <form style="display:grid;gap:12px;${cardStyle}">
            <input type="text" placeholder="Full name" style="padding:11px 14px;background:transparent;color:var(--bs-ink,#111318);border:1px solid var(--bs-border,rgba(128,128,128,0.32));border-radius:8px;font-size:14px;font-family:inherit;" />
            <input type="email" placeholder="Email address" style="padding:11px 14px;background:transparent;color:var(--bs-ink,#111318);border:1px solid var(--bs-border,rgba(128,128,128,0.32));border-radius:8px;font-size:14px;font-family:inherit;" />
            <textarea rows="4" placeholder="How can we help?" style="padding:11px 14px;background:transparent;color:var(--bs-ink,#111318);border:1px solid var(--bs-border,rgba(128,128,128,0.32));border-radius:8px;font-size:14px;font-family:inherit;"></textarea>
            <button type="submit" class="bs-btn-primary" style="padding:12px 20px;border:0;border-radius:8px;background:var(--bs-primary,#1D4ED8);color:var(--bs-on-primary,#FFFFFF);font-weight:600;font-size:14px;cursor:pointer;">Send Message</button>
          </form>
        </div>`,
        980,
      ),
    ),
  },
  {
    id: 'bs-booking-form',
    label: 'Booking / RSVP Form',
    category: 'Forms & CTAs',
    description: 'Date picker form for appointments or tables.',
    keywords: ['booking', 'reservation', 'appointment', 'rsvp', 'schedule'],
    icon: 'booking',
    html: sec(
      container(
        `<div style="max-width:620px;margin:0 auto;${cardStyle}">
          ${kicker('Reservations')}
          ${h2('Request a date', 8)}
          <p style="margin:0 0 22px;font-size:14px;color:var(--bs-muted,#525866);">Pick a preferred date and we will confirm availability right away.</p>
          <form style="display:grid;gap:12px;">
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;">
              <input type="text" placeholder="Your name" style="padding:11px 14px;background:transparent;color:var(--bs-ink,#111318);border:1px solid var(--bs-border,rgba(128,128,128,0.32));border-radius:8px;font-size:14px;font-family:inherit;" />
              <input type="email" placeholder="Email address" style="padding:11px 14px;background:transparent;color:var(--bs-ink,#111318);border:1px solid var(--bs-border,rgba(128,128,128,0.32));border-radius:8px;font-size:14px;font-family:inherit;" />
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;">
              <input type="date" style="padding:11px 14px;background:transparent;color:var(--bs-ink,#111318);border:1px solid var(--bs-border,rgba(128,128,128,0.32));border-radius:8px;font-size:14px;font-family:inherit;" />
              <input type="text" placeholder="Guests / Service type" style="padding:11px 14px;background:transparent;color:var(--bs-ink,#111318);border:1px solid var(--bs-border,rgba(128,128,128,0.32));border-radius:8px;font-size:14px;font-family:inherit;" />
            </div>
            <button type="submit" class="bs-btn-primary" style="padding:12px 20px;border:0;border-radius:8px;background:var(--bs-primary,#1D4ED8);color:var(--bs-on-primary,#FFFFFF);font-weight:600;font-size:14px;cursor:pointer;">Confirm Request</button>
          </form>
        </div>`,
      ),
    ),
  },
  {
    id: 'bs-newsletter',
    label: 'Newsletter Signup',
    category: 'Forms & CTAs',
    description: 'Compact horizontal email capture strip.',
    keywords: ['newsletter', 'subscribe', 'email', 'signup', 'waitlist'],
    icon: 'newsletter',
    html: sec(
      container(
        `<div style="${cardStyle}display:flex;align-items:center;justify-content:space-between;gap:24px;flex-wrap:wrap;">
          <div style="max-width:440px;">
            <h3 style="margin:0 0 6px;font-size:21px;color:var(--bs-ink,#111318);font-family:var(--bs-font-heading,inherit);">Stay in the loop</h3>
            <p style="margin:0;font-size:14px;color:var(--bs-muted,#525866);">Monthly updates, new releases, and zero spam.</p>
          </div>
          <form style="display:flex;gap:10px;flex-wrap:wrap;flex:1;min-width:260px;max-width:420px;">
            <input type="email" placeholder="you@example.com" style="flex:1;min-width:170px;padding:11px 14px;background:transparent;color:var(--bs-ink,#111318);border:1px solid var(--bs-border,rgba(128,128,128,0.32));border-radius:8px;font-size:14px;font-family:inherit;" />
            <button type="submit" class="bs-btn-primary" style="padding:11px 20px;border:0;border-radius:8px;background:var(--bs-primary,#1D4ED8);color:var(--bs-on-primary,#FFFFFF);font-weight:600;font-size:14px;cursor:pointer;white-space:nowrap;">Subscribe</button>
          </form>
        </div>`,
      ),
      44,
    ),
  },
  {
    id: 'bs-cta-band',
    label: 'Call to Action Band',
    category: 'Forms & CTAs',
    description: 'Bold full-width conversion strip.',
    keywords: ['cta', 'action', 'banner', 'convert', 'button'],
    icon: 'cta',
    html: `<section class="bs-block" style="padding:60px 24px;background:var(--bs-primary,#1D4ED8);color:var(--bs-on-primary,#FFFFFF);font-family:var(--bs-font-body,inherit);text-align:center;">
      ${container(
        `<h2 style="margin:0 0 12px;font-size:clamp(26px,3.6vw,38px);line-height:1.15;color:var(--bs-on-primary,#FFFFFF);font-family:var(--bs-font-heading,inherit);">Ready to start your next project?</h2>
        <p style="margin:0 auto 24px;max-width:560px;font-size:16px;line-height:1.6;color:var(--bs-on-primary,#FFFFFF);opacity:0.9;">Reach out today for a free 15-minute intro call and clear next steps.</p>
        <a href="#contact" style="display:inline-flex;align-items:center;justify-content:center;padding:12px 24px;border-radius:8px;background:#FFFFFF;color:#111318;text-decoration:none;font-weight:700;font-size:14px;">Get in Touch →</a>`,
      )}
    </section>`,
  },
  {
    id: 'bs-location-hours',
    label: 'Hours & Location',
    category: 'Forms & CTAs',
    description: 'Address, opening hours, and phone cards.',
    keywords: ['hours', 'location', 'map', 'address', 'visit', 'phone'],
    icon: 'location',
    html: sec(
      container(
        `${kicker('Visit Us')}${h2('Hours & Location', 28)}
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:20px;">
          <div style="${cardStyle}"><div style="font-size:12px;font-weight:700;color:var(--bs-primary,#1D4ED8);margin-bottom:6px;">ADDRESS</div><strong style="display:block;font-size:16px;color:var(--bs-ink,#111318);margin-bottom:4px;">240 Market Street</strong><p style="margin:0;font-size:14px;color:var(--bs-muted,#525866);">Suite 4B, Downtown District</p></div>
          <div style="${cardStyle}"><div style="font-size:12px;font-weight:700;color:var(--bs-primary,#1D4ED8);margin-bottom:6px;">HOURS</div><strong style="display:block;font-size:16px;color:var(--bs-ink,#111318);margin-bottom:4px;">Tue – Sun</strong><p style="margin:0;font-size:14px;color:var(--bs-muted,#525866);">9:00 AM – 6:00 PM · Closed Mon</p></div>
          <div style="${cardStyle}"><div style="font-size:12px;font-weight:700;color:var(--bs-primary,#1D4ED8);margin-bottom:6px;">CONTACT</div><strong style="display:block;font-size:16px;color:var(--bs-ink,#111318);margin-bottom:4px;">(555) 234-5678</strong><p style="margin:0;font-size:14px;color:var(--bs-muted,#525866);">hello@yourbrand.example</p></div>
        </div>`,
      ),
    ),
  },

  // ================= LAYOUT =================
  {
    id: 'bs-navbar',
    label: 'Header Navbar',
    category: 'Layout',
    description: 'Brand wordmark, nav links, and CTA button.',
    keywords: ['header', 'navbar', 'nav', 'menu', 'top'],
    icon: 'header',
    html: `<header class="bs-block" style="padding:16px 24px;background:var(--bs-surface,#FFFFFF);border-bottom:1px solid var(--bs-border,rgba(128,128,128,0.2));font-family:var(--bs-font-body,inherit);">
      <div style="max-width:1120px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;gap:20px;flex-wrap:wrap;">
        <a href="#" style="font-weight:700;font-size:18px;color:var(--bs-ink,#111318);text-decoration:none;font-family:var(--bs-font-heading,inherit);">Your Brand</a>
        <nav style="display:flex;align-items:center;gap:22px;flex-wrap:wrap;font-size:14px;">
          <a href="#about" style="color:var(--bs-muted,#525866);text-decoration:none;">About</a>
          <a href="#services" style="color:var(--bs-muted,#525866);text-decoration:none;">Services</a>
          <a href="#work" style="color:var(--bs-muted,#525866);text-decoration:none;">Work</a>
          <a href="#contact" class="bs-btn-primary" style="padding:8px 16px;border-radius:7px;background:var(--bs-primary,#1D4ED8);color:var(--bs-on-primary,#FFFFFF);text-decoration:none;font-weight:600;font-size:13px;">Contact</a>
        </nav>
      </div>
    </header>`,
  },
  {
    id: 'bs-footer',
    label: 'Multi-Column Footer',
    category: 'Layout',
    description: 'Brand summary, quick links, and contact info.',
    keywords: ['footer', 'bottom', 'links', 'copyright'],
    icon: 'footer',
    html: `<footer class="bs-block" style="padding:48px 24px 28px;background:var(--bs-surface,transparent);border-top:1px solid var(--bs-border,rgba(128,128,128,0.2));color:var(--bs-muted,#525866);font-family:var(--bs-font-body,inherit);font-size:14px;">
      ${container(
        `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:28px;margin-bottom:32px;">
          <div><strong style="display:block;font-size:17px;color:var(--bs-ink,#111318);margin-bottom:8px;font-family:var(--bs-font-heading,inherit);">Your Brand</strong><p style="margin:0;line-height:1.6;">Thoughtful products and clear service tailored to the people you serve.</p></div>
          <div><strong style="display:block;font-size:13px;color:var(--bs-ink,#111318);margin-bottom:10px;text-transform:uppercase;letter-spacing:0.05em;">Links</strong><div style="display:grid;gap:6px;"><a href="#about" style="color:inherit;text-decoration:none;">About</a><a href="#services" style="color:inherit;text-decoration:none;">Services</a><a href="#contact" style="color:inherit;text-decoration:none;">Contact</a></div></div>
          <div><strong style="display:block;font-size:13px;color:var(--bs-ink,#111318);margin-bottom:10px;text-transform:uppercase;letter-spacing:0.05em;">Contact</strong><div style="display:grid;gap:6px;"><span>hello@yourbrand.example</span><span>(555) 234-5678</span><span>240 Market Street</span></div></div>
        </div>
        <div style="padding-top:18px;border-top:1px solid var(--bs-border,rgba(128,128,128,0.16));display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px;font-size:12px;">
          <span>© 2026 Your Brand. All rights reserved.</span>
          <span>Privacy · Terms</span>
        </div>`,
      )}
    </footer>`,
  },
  {
    id: 'bs-cols-2',
    label: '2-Column Row',
    category: 'Layout',
    description: 'Equal two-column layout ready for custom blocks.',
    keywords: ['columns', 'two', 'grid', 'row', 'layout'],
    icon: 'cols2',
    html: sec(
      container(
        `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:24px;">
          <div style="${cardStyle}"><h3 style="margin:0 0 8px;color:var(--bs-ink,#111318);">Column One</h3><p style="margin:0;font-size:14px;color:var(--bs-muted,#525866);">Click here or drop basic blocks to customize this column.</p></div>
          <div style="${cardStyle}"><h3 style="margin:0 0 8px;color:var(--bs-ink,#111318);">Column Two</h3><p style="margin:0;font-size:14px;color:var(--bs-muted,#525866);">Click here or drop basic blocks to customize this column.</p></div>
        </div>`,
      ),
      40,
    ),
  },
  {
    id: 'bs-cols-3',
    label: '3-Column Row',
    category: 'Layout',
    description: 'Equal three-column grid container.',
    keywords: ['columns', 'three', 'grid', 'row', 'layout'],
    icon: 'cols3',
    html: sec(
      container(
        `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:20px;">
          <div style="${cardStyle}"><h3 style="margin:0 0 8px;color:var(--bs-ink,#111318);">Column One</h3><p style="margin:0;font-size:14px;color:var(--bs-muted,#525866);">Add copy, metrics, or a button.</p></div>
          <div style="${cardStyle}"><h3 style="margin:0 0 8px;color:var(--bs-ink,#111318);">Column Two</h3><p style="margin:0;font-size:14px;color:var(--bs-muted,#525866);">Add copy, metrics, or a button.</p></div>
          <div style="${cardStyle}"><h3 style="margin:0 0 8px;color:var(--bs-ink,#111318);">Column Three</h3><p style="margin:0;font-size:14px;color:var(--bs-muted,#525866);">Add copy, metrics, or a button.</p></div>
        </div>`,
      ),
      40,
    ),
  },

  // ================= BASIC ELEMENTS =================
  {
    id: 'bs-heading',
    label: 'Heading',
    category: 'Basic',
    description: 'Editable section heading.',
    keywords: ['heading', 'h2', 'title', 'text'],
    icon: 'heading',
    isBasic: true,
    html: `<h2 style="margin:16px 0 10px;font-size:28px;font-weight:700;line-height:1.2;color:var(--bs-ink,#111318);font-family:var(--bs-font-heading,inherit);">Double-click to edit heading</h2>`,
  },
  {
    id: 'bs-text',
    label: 'Paragraph',
    category: 'Basic',
    description: 'Readable body text block.',
    keywords: ['text', 'paragraph', 'copy', 'body'],
    icon: 'text',
    isBasic: true,
    html: `<p style="margin:10px 0 14px;font-size:15px;line-height:1.65;color:var(--bs-muted,#525866);font-family:var(--bs-font-body,inherit);">Double-click to edit this paragraph text directly on the canvas.</p>`,
  },
  {
    id: 'bs-button',
    label: 'Primary Button',
    category: 'Basic',
    description: 'Themed action button.',
    keywords: ['button', 'cta', 'link', 'primary'],
    icon: 'button',
    isBasic: true,
    html: btnPrimary('Click Here', '#'),
  },
  {
    id: 'bs-button-outline',
    label: 'Outline Button',
    category: 'Basic',
    description: 'Secondary bordered link button.',
    keywords: ['button', 'secondary', 'outline', 'link'],
    icon: 'button',
    isBasic: true,
    html: btnOutline('Learn More', '#'),
  },
  {
    id: 'bs-image',
    label: 'Image Frame',
    category: 'Basic',
    description: 'Responsive image ready to swap via Media.',
    keywords: ['image', 'photo', 'picture', 'media'],
    icon: 'image',
    isBasic: true,
    html: `<img src="${IMG_CARD_1}" alt="Placeholder image" style="width:100%;max-width:640px;height:auto;display:block;border-radius:10px;border:1px solid var(--bs-border,rgba(128,128,128,0.2));margin:12px 0;" />`,
  },
  {
    id: 'bs-divider',
    label: 'Divider Line',
    category: 'Basic',
    description: 'Subtle horizontal rule separator.',
    keywords: ['divider', 'line', 'hr', 'separator'],
    icon: 'divider',
    isBasic: true,
    html: `<hr style="border:0;border-top:1px solid var(--bs-border,rgba(128,128,128,0.24));margin:28px 0;" />`,
  },
  {
    id: 'bs-spacer',
    label: 'Vertical Spacer',
    category: 'Basic',
    description: 'Clean 48px breathing room block.',
    keywords: ['spacer', 'space', 'gap', 'padding'],
    icon: 'spacer',
    isBasic: true,
    html: `<div aria-hidden="true" style="height:48px;width:100%;"></div>`,
  },
];
