import type { TemplateRecord } from './types.ts';

const now = '2026-12-30T12:00:00.000Z';

export const SEED_TEMPLATES_EXTRA_A: TemplateRecord[] = [
  // --- Small Business (+2) ---
  {
    id: 'tpl-copperline-plumbing',
    slug: 'copperline-plumbing',
    name: 'Copperline Home Services',
    categoryId: 'cat-small-biz',
    categoryName: 'Small Business',
    audience: 'Plumbers, electricians & home trades',
    description: 'High-trust local trade template highlighting rapid callouts, fixed-rate service cards, customer reviews, service area hours, and an urgent booking form.',
    tags: ['Services', 'Booking', 'Hours & Location', 'Testimonials', 'Contact Form', 'FAQ'],
    accentColor: '#B45309',
    fontPairing: 'Bricolage Grotesque + DM Sans',
    source: 'builtin',
    ownerId: null,
    status: 'published',
    createdAt: now,
    updatedAt: now,
    html: `<div class="cp-page">
  <header class="cp-header">
    <div class="cp-wrap cp-nav">
      <strong class="cp-brand">Copperline</strong>
      <nav class="cp-links">
        <a href="#services">Services</a>
        <a href="#reviews">Reviews</a>
        <a href="#book" class="cp-cta">Book Technician</a>
      </nav>
    </div>
  </header>
  <section class="cp-hero">
    <div class="cp-wrap cp-hero-grid">
      <div>
        <p class="cp-kicker">Licensed &amp; Insured · Denver Metro</p>
        <h1>Same-day plumbing, heating, and leak repair with upfront quotes.</h1>
        <p class="cp-lead">No surprise callout fees. Our local crew arrives in stocked vans and backs every repair with a two-year workmanship guarantee.</p>
        <div class="cp-actions">
          <a href="#book" class="cp-btn-primary">Request Service Visit</a>
          <a href="#services" class="cp-btn-ghost">View Rates</a>
        </div>
      </div>
      <div class="cp-dispatch">
        <h3>Dispatch Hours</h3>
        <div class="cp-row"><span>Emergency Line</span><strong>(303) 555-0182</strong></div>
        <div class="cp-row"><span>Standard Visits</span><strong>Mon–Sat, 7 AM – 7 PM</strong></div>
        <div class="cp-row"><span>Avg. Arrival</span><strong>Under 90 minutes</strong></div>
        <div class="cp-row"><span>License</span><strong>CO Master #MP-44218</strong></div>
      </div>
    </div>
  </section>
  <section id="services" class="cp-wrap cp-section">
    <h2>Common Repairs &amp; Installations</h2>
    <div class="cp-grid-3">
      <article class="cp-card"><h3>Leak Detection</h3><p>Pinpoint hidden slab, pipe, and fixture leaks before water damage spreads.</p></article>
      <article class="cp-card"><h3>Water Heaters</h3><p>Tank and tankless servicing, flush maintenance, and full replacement.</p></article>
      <article class="cp-card"><h3>Drain Clearing</h3><p>Camera inspection and hydro-jetting for stubborn kitchen and main lines.</p></article>
    </div>
  </section>
  <section id="reviews" class="cp-tinted">
    <div class="cp-wrap cp-section">
      <h2>Homeowner Feedback</h2>
      <blockquote class="cp-quote">"They replaced our shutoff valve and water heater in one afternoon, left the basement spotless, and matched the quote to the dollar." — Rachel N., Capitol Hill</blockquote>
    </div>
  </section>
  <section id="book" class="cp-wrap cp-section">
    <form class="cp-form">
      <h2>Book a Visit</h2>
      <div class="cp-form-grid">
        <input type="text" placeholder="Your name" />
        <input type="tel" placeholder="Phone number" />
        <input type="text" placeholder="ZIP code" />
        <select><option>Leak or Pipe Repair</option><option>Water Heater</option><option>Drain Clearing</option></select>
      </div>
      <button type="submit" class="cp-btn-primary">Confirm Callback</button>
    </form>
  </section>
</div>`,
    css: `*{box-sizing:border-box}
body{margin:0;background:#fff;color:#1c1917;font-family:'DM Sans',system-ui,sans-serif;line-height:1.55}
.cp-wrap{max-width:1120px;margin:0 auto;padding:0 24px}
.cp-header{border-bottom:1px solid #e7e5e4;background:#fff}
.cp-nav{display:flex;justify-content:space-between;align-items:center;height:68px;gap:16px}
.cp-brand{font-size:20px;color:#1c1917;letter-spacing:-0.02em}
.cp-links{display:flex;align-items:center;gap:22px;font-size:14px}
.cp-links a{color:#57534e;text-decoration:none}
.cp-cta{background:#b45309;color:#fff !important;padding:8px 14px;border-radius:6px;font-weight:600}
.cp-hero{padding:72px 0;background:#fafaf9;border-bottom:1px solid #e7e5e4}
.cp-hero-grid{display:grid;grid-template-columns:1.3fr 0.85fr;gap:40px;align-items:center}
.cp-kicker{font-size:13px;font-weight:600;color:#b45309;margin:0 0 12px}
.cp-hero h1{font-size:clamp(32px,4.5vw,50px);line-height:1.08;letter-spacing:-0.025em;margin:0 0 16px}
.cp-lead{color:#57534e;font-size:17px;margin:0 0 24px}
.cp-actions{display:flex;gap:12px;flex-wrap:wrap}
.cp-btn-primary{background:#b45309;color:#fff;border:0;padding:12px 22px;border-radius:7px;font-weight:600;text-decoration:none;cursor:pointer;font-size:14px}
.cp-btn-ghost{background:#fff;color:#1c1917;border:1px solid #d6d3d1;padding:12px 22px;border-radius:7px;font-weight:600;text-decoration:none;font-size:14px}
.cp-dispatch{background:#1c1917;color:#fafaf9;border-radius:12px;padding:24px}
.cp-dispatch h3{margin:0 0 12px;font-size:17px}
.cp-row{display:flex;justify-content:space-between;padding:11px 0;border-bottom:1px solid #3f3a36;font-size:13px;gap:12px}
.cp-row:last-child{border-bottom:0}
.cp-row span{color:#a8a29e}
.cp-section{padding:64px 24px}
.cp-section h2{font-size:28px;margin:0 0 24px}
.cp-grid-3{display:grid;grid-template-columns:repeat(3,1fr);gap:22px}
.cp-card{border:1px solid #e7e5e4;border-radius:10px;padding:24px;background:#fff}
.cp-card h3{margin:0 0 8px}
.cp-card p{margin:0;color:#57534e;font-size:14px}
.cp-tinted{background:#fef7ed;border-top:1px solid #f2e0c9;border-bottom:1px solid #f2e0c9}
.cp-quote{margin:0;font-size:20px;max-width:780px;color:#431407}
.cp-form{border:1px solid #e7e5e4;border-radius:12px;padding:28px;background:#fff}
.cp-form-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:12px;margin-bottom:16px}
.cp-form input,.cp-form select{padding:11px 12px;border:1px solid #d6d3d1;border-radius:6px;font-size:14px;font-family:inherit}
@media(max-width:768px){.cp-hero-grid,.cp-grid-3,.cp-form-grid{grid-template-columns:1fr}}`,
  },
  {
    id: 'tpl-elm-street-legal',
    slug: 'elm-street-legal',
    name: 'Elm Street Legal',
    categoryId: 'cat-small-biz',
    categoryName: 'Small Business',
    audience: 'Law practices, notaries & mediators',
    description: 'Measured, authoritative practice site with legal focus areas, partner bios, representative case outcomes, and consultation booking.',
    tags: ['Services', 'Team', 'Case Studies', 'Booking', 'Contact Form'],
    accentColor: '#1E293B',
    fontPairing: 'Source Serif 4 + DM Sans',
    source: 'builtin',
    ownerId: null,
    status: 'published',
    createdAt: now,
    updatedAt: now,
    html: `<div class="el-page">
  <header class="el-header">
    <div class="el-wrap el-nav">
      <strong>Elm Street Legal</strong>
      <nav>
        <a href="#areas">Practice Areas</a>
        <a href="#partners">Attorneys</a>
        <a href="#outcomes">Outcomes</a>
        <a href="#consult">Consultation</a>
      </nav>
    </div>
  </header>
  <section class="el-hero">
    <div class="el-wrap">
      <p class="el-kicker">Property, Estate &amp; Small Business Counsel · Established 2009</p>
      <h1>Practical legal guidance for families and independent businesses.</h1>
      <p class="el-lead">Clear counsel on commercial leases, wills and trusts, and business transitions without endless hourly uncertainty.</p>
      <a href="#consult" class="el-btn">Schedule Initial Review</a>
    </div>
  </section>
  <section id="areas" class="el-wrap el-section">
    <div class="el-grid-3">
      <article class="el-col"><h3>Real Estate &amp; Leases</h3><p>Commercial lease reviews, boundary disputes, and closing representation.</p></article>
      <article class="el-col"><h3>Estate Planning</h3><p>Plain-English wills, living trusts, and succession plans for business owners.</p></article>
      <article class="el-col"><h3>Corporate Counsel</h3><p>Formation agreements, partner buyouts, and vendor contract negotiations.</p></article>
    </div>
  </section>
  <section id="partners" class="el-surface">
    <div class="el-wrap el-section">
      <h2>Partners</h2>
      <div class="el-grid-2">
        <div class="el-bio"><strong>Catherine Hale, JD</strong><span>Managing Partner · Commercial &amp; Property Law</span></div>
        <div class="el-bio"><strong>David Osei, JD</strong><span>Senior Partner · Estates &amp; Business Succession</span></div>
      </div>
    </div>
  </section>
  <section id="consult" class="el-wrap el-section el-consult">
    <div>
      <h2>Request a Confidential Consultation</h2>
      <p>45 Elm Street, Suite 400 · counsel@elmstreet.example · (617) 555-0148</p>
    </div>
    <a href="#consult" class="el-btn">Book 30-Min Call</a>
  </section>
</div>`,
    css: `*{box-sizing:border-box}
body{margin:0;background:#fff;color:#111827;font-family:'DM Sans',system-ui,sans-serif;line-height:1.6}
.el-wrap{max-width:1100px;margin:0 auto;padding:0 24px}
.el-header{border-bottom:1px solid #e2e8f0}
.el-nav{display:flex;justify-content:space-between;align-items:center;height:70px;gap:16px}
.el-nav nav{display:flex;gap:24px;font-size:14px}
.el-nav a{color:#475569;text-decoration:none}
.el-hero{padding:84px 0 68px;background:#0f172a;color:#f8fafc}
.el-kicker{font-size:13px;color:#94a3b8;margin:0 0 14px}
.el-hero h1{font-size:clamp(32px,4.5vw,52px);line-height:1.08;letter-spacing:-0.025em;max-width:780px;margin:0 0 18px}
.el-lead{color:#cbd5e1;font-size:17px;max-width:600px;margin:0 0 28px}
.el-btn{display:inline-block;background:#f8fafc;color:#0f172a;padding:12px 22px;border-radius:6px;text-decoration:none;font-weight:600;font-size:14px}
.el-section{padding:64px 24px}
.el-grid-3{display:grid;grid-template-columns:repeat(3,1fr);gap:28px}
.el-col{border-top:2px solid #0f172a;padding-top:18px}
.el-col h3{margin:0 0 8px}
.el-col p{margin:0;color:#475569;font-size:14px}
.el-surface{background:#f8fafc;border-top:1px solid #e2e8f0;border-bottom:1px solid #e2e8f0}
.el-grid-2{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:20px}
.el-bio{background:#fff;border:1px solid #e2e8f0;border-radius:8px;padding:22px;display:grid;gap:4px}
.el-bio span{color:#64748b;font-size:13px}
.el-consult{display:flex;justify-content:space-between;align-items:center;gap:24px;flex-wrap:wrap}
.el-consult .el-btn{background:#0f172a;color:#fff}
.el-consult p{color:#475569;margin:6px 0 0}
@media(max-width:768px){.el-grid-3,.el-grid-2{grid-template-columns:1fr}}`,
  },

  // --- Freelancer / Creative (+2) ---
  {
    id: 'tpl-sora-illustration',
    slug: 'sora-illustration',
    name: 'Sora Visuals',
    categoryId: 'cat-creative',
    categoryName: 'Freelancer / Creative',
    audience: 'Illustrators, muralists & art directors',
    description: 'Expressive independent creative portfolio featuring curated artwork tiles, commission packages, client quotes, and inquiry form.',
    tags: ['Portfolio Grid', 'Services', 'Pricing', 'Testimonials', 'Contact Form'],
    accentColor: '#0F766E',
    fontPairing: 'Bricolage Grotesque + DM Sans',
    source: 'builtin',
    ownerId: null,
    status: 'published',
    createdAt: now,
    updatedAt: now,
    html: `<div class="sv-page">
  <header class="sv-header">
    <div class="sv-wrap sv-nav">
      <strong>Sora Tanaka</strong>
      <nav><a href="#work">Selected Art</a><a href="#rates">Commissions</a><a href="#contact">Inquire</a></nav>
    </div>
  </header>
  <section class="sv-hero">
    <div class="sv-wrap">
      <p class="sv-kicker">Editorial Illustration &amp; Packaging Art · Kyoto / Remote</p>
      <h1>Playful geometric illustration for magazines, books, and independent makers.</h1>
    </div>
  </section>
  <section id="work" class="sv-wrap sv-grid-3">
    <article class="sv-tile"><div class="sv-swatch sv-s1"></div><strong>Morning Press Cover</strong><span>Editorial · 2026</span></article>
    <article class="sv-tile"><div class="sv-swatch sv-s2"></div><strong>Kino Coffee Tins</strong><span>Packaging · 2026</span></article>
    <article class="sv-tile"><div class="sv-swatch sv-s3"></div><strong>Botanic Atlas</strong><span>Book Series · 2025</span></article>
  </section>
  <section id="rates" class="sv-wrap sv-section">
    <h2>Typical Commission Scopes</h2>
    <div class="sv-grid-3">
      <div class="sv-card"><h3>Spot Illustration</h3><div class="sv-price">$450+</div><p>Single editorial spot delivered as layered PSD and SVG.</p></div>
      <div class="sv-card"><h3>Full Feature / Cover</h3><div class="sv-price">$1,400+</div><p>Two concept sketches, revisions, and print-ready master.</p></div>
      <div class="sv-card"><h3>Brand Art Library</h3><div class="sv-price">$3,200+</div><p>Cohesive set of 8–10 custom illustrations for web and packaging.</p></div>
    </div>
  </section>
  <section id="contact" class="sv-wrap sv-footer-cta">
    <h2>Commission Availability</h2>
    <p>Booking February–March projects. Email hi@soratanaka.example with your deadline and usage scope.</p>
  </section>
</div>`,
    css: `*{box-sizing:border-box}
body{margin:0;background:#fcfcf9;color:#142220;font-family:'DM Sans',system-ui,sans-serif;line-height:1.55}
.sv-wrap{max-width:1120px;margin:0 auto;padding:0 24px}
.sv-header{border-bottom:1px solid #e3e7e2}
.sv-nav{display:flex;justify-content:space-between;align-items:center;height:66px}
.sv-nav nav{display:flex;gap:22px;font-size:14px}
.sv-nav a{color:#495c58;text-decoration:none}
.sv-hero{padding:76px 0 48px}
.sv-kicker{font-size:13px;color:#0f766e;font-weight:600;margin:0 0 12px}
.sv-hero h1{font-size:clamp(32px,4.8vw,54px);line-height:1.06;letter-spacing:-0.03em;max-width:820px;margin:0}
.sv-grid-3{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}
.sv-tile{display:grid;gap:6px;font-size:14px}
.sv-tile span{color:#64748b;font-size:12px}
.sv-swatch{aspect-ratio:4/3;border-radius:10px}
.sv-s1{background:linear-gradient(135deg,#0f766e 0%,#99f6e4 100%)}
.sv-s2{background:linear-gradient(135deg,#c2410c 0%,#fed7aa 100%)}
.sv-s3{background:linear-gradient(135deg,#1e3a8a 0%,#93c5fd 100%)}
.sv-section{padding:64px 24px}
.sv-section h2{font-size:28px;margin:0 0 24px}
.sv-card{background:#fff;border:1px solid #e3e7e2;border-radius:10px;padding:22px}
.sv-price{font-size:28px;font-weight:700;margin:8px 0;color:#0f766e}
.sv-card p{margin:0;color:#52605d;font-size:14px}
.sv-footer-cta{padding:48px 24px 72px;border-top:1px solid #e3e7e2}
@media(max-width:768px){.sv-grid-3{grid-template-columns:1fr}}`,
  },
  {
    id: 'tpl-linden-copywriting',
    slug: 'linden-copywriting',
    name: 'Linden Copy Desk',
    categoryId: 'cat-creative',
    categoryName: 'Freelancer / Creative',
    audience: 'Writers, strategists & independent consultants',
    description: 'Sharp typography-first consultant site with messaging services, before/after case studies, pricing retainers, and newsletter signup.',
    tags: ['Case Studies', 'Services', 'Pricing', 'Testimonials', 'Newsletter', 'Contact Form'],
    accentColor: '#1D4ED8',
    fontPairing: 'DM Sans + JetBrains Mono',
    source: 'builtin',
    ownerId: null,
    status: 'published',
    createdAt: now,
    updatedAt: now,
    html: `<div class="lc-page">
  <div class="lc-wrap">
    <header class="lc-header">
      <strong>Linden Copy Desk</strong>
      <nav><a href="#cases">Results</a><a href="#services">Packages</a><a href="#news">Newsletter</a></nav>
    </header>
    <section class="lc-hero">
      <h1>Web copy that explains what you built in plain English.</h1>
      <p>I help B2B software founders and independent studios rewrite homepages, pricing pages, and onboarding flows that convert qualified readers.</p>
      <a href="#services" class="lc-btn">See Working Packages</a>
    </section>
    <section id="cases" class="lc-section">
      <h2>Measured Outcomes</h2>
      <div class="lc-grid-2">
        <article class="lc-card"><span class="lc-mono">Metric · 60 days</span><h3>MetricFlow</h3><p>Homepage rewrite lifted demo bookings by 41% without changing ad spend.</p></article>
        <article class="lc-card"><span class="lc-mono">Relay · Launch</span><h3>Relay Legal</h3><p>Clarified positioning across three product tiers and cut sales intro calls in half.</p></article>
      </div>
    </section>
    <section id="services" class="lc-section">
      <h2>Engagements</h2>
      <div class="lc-rows">
        <div><strong>Homepage Teardown &amp; Rewrite</strong><span>$2,400 · 10 days</span></div>
        <div><strong>Full Marketing Site Copy (5 pages)</strong><span>$5,800 · 3 weeks</span></div>
        <div><strong>Monthly Editorial Retainer</strong><span>$2,900/mo</span></div>
      </div>
    </section>
    <section id="news" class="lc-news">
      <h2>Monthly Rewrite Note</h2>
      <p>One real landing page teardown sent every first Tuesday.</p>
      <form class="lc-form"><input type="email" placeholder="you@company.com" /><button type="submit">Subscribe</button></form>
    </section>
  </div>
</div>`,
    css: `*{box-sizing:border-box}
body{margin:0;background:#fff;color:#111318;font-family:'DM Sans',system-ui,sans-serif;line-height:1.6}
.lc-wrap{max-width:960px;margin:0 auto;padding:0 24px 72px}
.lc-header{display:flex;justify-content:space-between;align-items:center;height:70px;border-bottom:1px solid #e4e7ec}
.lc-header nav{display:flex;gap:22px;font-size:14px}
.lc-header a{color:#525866;text-decoration:none}
.lc-hero{padding:76px 0 56px;border-bottom:1px solid #e4e7ec}
.lc-hero h1{font-size:clamp(34px,5vw,56px);line-height:1.06;letter-spacing:-0.03em;margin:0 0 18px}
.lc-hero p{font-size:18px;color:#525866;max-width:640px;margin:0 0 28px}
.lc-btn{display:inline-block;background:#1d4ed8;color:#fff;padding:12px 22px;border-radius:7px;text-decoration:none;font-weight:600;font-size:14px}
.lc-section{padding:48px 0;border-bottom:1px solid #e4e7ec}
.lc-section h2{font-size:24px;margin:0 0 22px}
.lc-grid-2{display:grid;grid-template-columns:1fr 1fr;gap:20px}
.lc-card{border:1px solid #e4e7ec;border-radius:10px;padding:22px}
.lc-mono{font-family:'JetBrains Mono',monospace;font-size:12px;color:#1d4ed8}
.lc-card h3{margin:8px 0 6px}
.lc-card p{margin:0;color:#525866;font-size:14px}
.lc-rows div{display:flex;justify-content:space-between;padding:14px 0;border-top:1px solid #f1f3f5;gap:16px;font-size:15px}
.lc-rows span{font-family:'JetBrains Mono',monospace;font-size:13px;color:#525866}
.lc-news{padding:48px 0 0}
.lc-form{display:flex;gap:8px;max-width:460px;margin-top:14px;flex-wrap:wrap}
.lc-form input{flex:1;min-width:200px;padding:10px 14px;border:1px solid #cbd2dc;border-radius:6px;font-size:14px}
.lc-form button{background:#111318;color:#fff;border:0;padding:10px 18px;border-radius:6px;font-weight:600;cursor:pointer}
@media(max-width:700px){.lc-grid-2{grid-template-columns:1fr}}`,
  },

  // --- Portfolio & Photography (+2) ---
  {
    id: 'tpl-maren-films',
    slug: 'maren-solberg-films',
    name: 'Maren Solberg Films',
    categoryId: 'cat-portfolio',
    categoryName: 'Portfolio & Photography',
    audience: 'Filmmakers, cinematographers & directors',
    description: 'Dark-ground screening portfolio designed for showreels, selected film credits, crew roles, and representation booking.',
    tags: ['Portfolio Grid', 'Case Studies', 'Team', 'Booking', 'Contact Form'],
    accentColor: '#E2E8F0',
    fontPairing: 'Bricolage Grotesque + JetBrains Mono',
    source: 'builtin',
    ownerId: null,
    status: 'published',
    createdAt: now,
    updatedAt: now,
    html: `<div class="mf-page">
  <header class="mf-header">
    <div class="mf-wrap mf-nav">
      <strong>Maren Solberg</strong>
      <nav><a href="#reels">Selected Films</a><a href="#credits">About</a><a href="#book">Representation</a></nav>
    </div>
  </header>
  <section class="mf-hero">
    <div class="mf-wrap">
      <p class="mf-mono">Director of Photography · Oslo / Berlin</p>
      <h1>Atmospheric narrative and documentary cinematography on digital and 16mm.</h1>
    </div>
  </section>
  <section id="reels" class="mf-wrap mf-grid">
    <article class="mf-film"><div class="mf-frame mf-f1"><span>02:14</span></div><div><strong>Winter Ferry</strong><p>Short Documentary · Official Selection 2026</p></div></article>
    <article class="mf-film"><div class="mf-frame mf-f2"><span>01:30</span></div><div><strong>Nordic Craft</strong><p>Commercial Campaign · 35mm Anamorphic</p></div></article>
    <article class="mf-film"><div class="mf-frame mf-f3"><span>03:45</span></div><div><strong>Glass Meridian</strong><p>Architecture Film · Berlin Design Week</p></div></article>
    <article class="mf-film"><div class="mf-frame mf-f4"><span>00:55</span></div><div><strong>Studio Nocturne</strong><p>Title Sequence · 16mm Kodak</p></div></article>
  </section>
  <section id="book" class="mf-wrap mf-book">
    <div>
      <h2>Direct &amp; Agent Booking</h2>
      <p>Commercial: representation@solbergfilms.example · Narrative: maren@solbergfilms.example</p>
    </div>
  </section>
</div>`,
    css: `*{box-sizing:border-box}
body{margin:0;background:#0b0d10;color:#f1f5f9;font-family:'DM Sans',system-ui,sans-serif;line-height:1.55}
.mf-wrap{max-width:1180px;margin:0 auto;padding:0 24px}
.mf-header{border-bottom:1px solid #1e242e}
.mf-nav{display:flex;justify-content:space-between;align-items:center;height:68px}
.mf-nav nav{display:flex;gap:24px;font-size:14px}
.mf-nav a{color:#94a3b8;text-decoration:none}
.mf-hero{padding:76px 0 48px}
.mf-mono{font-family:'JetBrains Mono',monospace;font-size:12px;color:#94a3b8;margin:0 0 12px}
.mf-hero h1{font-size:clamp(32px,4.8vw,54px);line-height:1.06;letter-spacing:-0.03em;max-width:820px;margin:0}
.mf-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:28px;padding-bottom:64px}
.mf-frame{aspect-ratio:16/9;border-radius:6px;display:flex;align-items:flex-end;justify-content:flex-end;padding:14px;font-family:'JetBrains Mono',monospace;font-size:12px;color:#e2e8f0;margin-bottom:12px}
.mf-f1{background:linear-gradient(135deg,#111827,#334155)}
.mf-f2{background:linear-gradient(135deg,#1f2937,#4b5563)}
.mf-f3{background:linear-gradient(135deg,#0f172a,#1e3a5f)}
.mf-f4{background:linear-gradient(135deg,#18181b,#3f3f46)}
.mf-film p{margin:4px 0 0;font-size:13px;color:#94a3b8}
.mf-book{border-top:1px solid #1e242e;padding:48px 24px 72px;color:#94a3b8}
.mf-book h2{color:#f1f5f9;margin:0 0 8px}
@media(max-width:768px){.mf-grid{grid-template-columns:1fr}}`,
  },
  {
    id: 'tpl-archive-interiors',
    slug: 'archive-room-interiors',
    name: 'Archive Interiors',
    categoryId: 'cat-portfolio',
    categoryName: 'Portfolio & Photography',
    audience: 'Architects, interior studios & object makers',
    description: 'Airy gallery monograph for residential and hospitality interiors with spatial project index, studio services, and consultation contact.',
    tags: ['Portfolio Grid', 'Services', 'Testimonials', 'Contact Form', 'Hours & Location'],
    accentColor: '#57534E',
    fontPairing: 'Source Serif 4 + DM Sans',
    source: 'builtin',
    ownerId: null,
    status: 'published',
    createdAt: now,
    updatedAt: now,
    html: `<div class="ai-page">
  <header class="ai-header">
    <div class="ai-wrap ai-nav">
      <strong>Archive Room</strong>
      <nav><a href="#projects">Projects</a><a href="#process">Process</a><a href="#studio">Studio</a></nav>
    </div>
  </header>
  <section class="ai-hero">
    <div class="ai-wrap">
      <p class="ai-kicker">Interior Architecture &amp; Custom Millwork · Copenhagen</p>
      <h1>Spaces shaped around daylight, honest timber, and quiet longevity.</h1>
    </div>
  </section>
  <section id="projects" class="ai-wrap ai-gallery">
    <article class="ai-card"><div class="ai-box ai-b1"></div><h3>Bredgade Apartment</h3><p>Full renovation · 142 m² · 2026</p></article>
    <article class="ai-card"><div class="ai-box ai-b2"></div><h3>Vesterbro Bookshop</h3><p>Retail interior · 88 m² · 2025</p></article>
    <article class="ai-card"><div class="ai-box ai-b3"></div><h3>Linen Pavilion</h3><p>Hospitality · 210 m² · 2025</p></article>
  </section>
  <section id="studio" class="ai-wrap ai-studio">
    <div><h2>Studio</h2><p>Gammel Kongevej 88, 1850 Frederiksberg · Open by appointment Tue–Fri.</p></div>
    <div><h2>Inquiries</h2><p>studio@archiveroom.example · +45 31 55 01 90</p></div>
  </section>
</div>`,
    css: `*{box-sizing:border-box}
body{margin:0;background:#f7f6f3;color:#292524;font-family:'DM Sans',system-ui,sans-serif;line-height:1.55}
.ai-wrap{max-width:1140px;margin:0 auto;padding:0 24px}
.ai-header{border-bottom:1px solid #e7e5e4}
.ai-nav{display:flex;justify-content:space-between;align-items:center;height:68px}
.ai-nav nav{display:flex;gap:24px;font-size:14px}
.ai-nav a{color:#57534e;text-decoration:none}
.ai-hero{padding:80px 0 56px}
.ai-kicker{font-size:13px;color:#78716c;margin:0 0 12px}
.ai-hero h1{font-size:clamp(32px,4.8vw,54px);line-height:1.07;letter-spacing:-0.025em;max-width:780px;margin:0}
.ai-gallery{display:grid;grid-template-columns:repeat(3,1fr);gap:24px;padding-bottom:64px}
.ai-box{aspect-ratio:3/4;border-radius:4px;margin-bottom:12px}
.ai-b1{background:linear-gradient(160deg,#d6d3d1,#a8a29e)}
.ai-b2{background:linear-gradient(160deg,#c7c0b7,#8b8175)}
.ai-b3{background:linear-gradient(160deg,#e7e5e4,#b8b2aa)}
.ai-card h3{margin:0 0 4px;font-size:16px}
.ai-card p{margin:0;font-size:13px;color:#78716c}
.ai-studio{border-top:1px solid #e7e5e4;padding:48px 24px 72px;display:grid;grid-template-columns:1fr 1fr;gap:32px}
.ai-studio h2{font-size:20px;margin:0 0 8px}
.ai-studio p{margin:0;color:#57534e;font-size:14px}
@media(max-width:768px){.ai-gallery,.ai-studio{grid-template-columns:1fr}}`,
  },

  // --- SaaS / Startup (+2) ---
  {
    id: 'tpl-relayops-saas',
    slug: 'relayops-platform',
    name: 'RelayOps Cloud',
    categoryId: 'cat-saas',
    categoryName: 'SaaS / Startup',
    audience: 'DevTools, API & infrastructure startups',
    description: 'High-contrast dark developer product launch page featuring architecture pillars, pricing plans, enterprise case study, FAQ, and newsletter.',
    tags: ['Pricing', 'Case Studies', 'FAQ', 'Contact Form', 'Newsletter'],
    accentColor: '#3B82F6',
    fontPairing: 'Bricolage Grotesque + JetBrains Mono',
    source: 'builtin',
    ownerId: null,
    status: 'published',
    createdAt: now,
    updatedAt: now,
    html: `<div class="ro-page">
  <header class="ro-header">
    <div class="ro-wrap ro-nav">
      <strong>RelayOps</strong>
      <nav><a href="#arch">Platform</a><a href="#pricing">Pricing</a><a href="#faq">FAQ</a><a href="#demo" class="ro-cta">Deploy Free</a></nav>
    </div>
  </header>
  <section class="ro-hero">
    <div class="ro-wrap">
      <p class="ro-mono">Background jobs &amp; webhooks without cluster maintenance</p>
      <h1>Reliable async queues for teams shipping production APIs.</h1>
      <p class="ro-lead">Inspect every retry, dead-letter payload, and latency percentile from one clean dashboard with native TypeScript workers.</p>
      <a href="#demo" class="ro-btn">Create API Key</a>
    </div>
  </section>
  <section id="arch" class="ro-wrap ro-section">
    <div class="ro-grid-3">
      <div class="ro-card"><h3>Instant Retries</h3><p>Exponential backoff, jitter, and per-route concurrency limits out of the box.</p></div>
      <div class="ro-card"><h3>Payload Replay</h3><p>Fix a handler bug and replay failed events directly from the timeline.</p></div>
      <div class="ro-card"><h3>Multi-Region</h3><p>Automatic routing across US, EU, and Asia edge regions with low tail latency.</p></div>
    </div>
  </section>
  <section id="pricing" class="ro-wrap ro-section">
    <h2>Usage-Based Pricing</h2>
    <div class="ro-grid-3">
      <div class="ro-card"><h3>Hobby</h3><div class="ro-price">$0</div><p>100K jobs/month · 7-day log retention</p></div>
      <div class="ro-card ro-hi"><h3>Pro</h3><div class="ro-price">$39/mo</div><p>2M jobs/month · 30-day retention &amp; alerts</p></div>
      <div class="ro-card"><h3>Scale</h3><div class="ro-price">$199/mo</div><p>25M jobs/month · Dedicated VPC peering</p></div>
    </div>
  </section>
</div>`,
    css: `*{box-sizing:border-box}
body{margin:0;background:#090d16;color:#f1f5f9;font-family:'DM Sans',system-ui,sans-serif;line-height:1.55}
.ro-wrap{max-width:1120px;margin:0 auto;padding:0 24px}
.ro-header{border-bottom:1px solid #1e293b}
.ro-nav{display:flex;justify-content:space-between;align-items:center;height:66px;gap:16px}
.ro-nav nav{display:flex;align-items:center;gap:22px;font-size:14px}
.ro-nav a{color:#94a3b8;text-decoration:none}
.ro-cta{background:#2563eb;color:#fff !important;padding:8px 14px;border-radius:6px;font-weight:600}
.ro-hero{padding:84px 0 60px;border-bottom:1px solid #1e293b}
.ro-mono{font-family:'JetBrains Mono',monospace;font-size:12px;color:#60a5fa;margin:0 0 12px}
.ro-hero h1{font-size:clamp(34px,5vw,56px);line-height:1.06;letter-spacing:-0.03em;max-width:780px;margin:0 0 18px}
.ro-lead{font-size:17px;color:#94a3b8;max-width:600px;margin:0 0 28px}
.ro-btn{display:inline-block;background:#2563eb;color:#fff;padding:12px 22px;border-radius:7px;text-decoration:none;font-weight:600;font-size:14px}
.ro-section{padding:56px 24px}
.ro-section h2{font-size:26px;margin:0 0 22px}
.ro-grid-3{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
.ro-card{background:#111827;border:1px solid #1f2937;border-radius:10px;padding:24px}
.ro-hi{border-color:#3b82f6}
.ro-price{font-size:30px;font-weight:700;margin:8px 0;font-variant-numeric:tabular-nums}
.ro-card h3{margin:0 0 8px}
.ro-card p{margin:0;color:#94a3b8;font-size:14px}
@media(max-width:768px){.ro-grid-3{grid-template-columns:1fr}}`,
  },
  {
    id: 'tpl-ledgerly-saas',
    slug: 'ledgerly-app',
    name: 'Ledgerly Finance',
    categoryId: 'cat-saas',
    categoryName: 'SaaS / Startup',
    audience: 'Solo founders, freelancers & small SaaS apps',
    description: 'Clean light fintech landing page with invoicing overview, transparent monthly plans, customer quote, FAQ, and email waitlist.',
    tags: ['Pricing', 'Testimonials', 'FAQ', 'Services', 'Newsletter'],
    accentColor: '#15803D',
    fontPairing: 'Bricolage Grotesque + DM Sans',
    source: 'builtin',
    ownerId: null,
    status: 'published',
    createdAt: now,
    updatedAt: now,
    html: `<div class="lg-page">
  <header class="lg-header">
    <div class="lg-wrap lg-nav">
      <strong>Ledgerly</strong>
      <nav><a href="#features">Overview</a><a href="#pricing">Plans</a><a href="#faq">FAQ</a></nav>
    </div>
  </header>
  <section class="lg-hero">
    <div class="lg-wrap">
      <p class="lg-kicker">Cash-flow clarity for independent businesses</p>
      <h1>Invoices, tax estimates, and runway in one calm screen.</h1>
      <p class="lg-sub">Built for solo founders who want clean books without learning double-entry accounting.</p>
      <a href="#pricing" class="lg-btn">Start 30-Day Free Trial</a>
    </div>
  </section>
  <section id="features" class="lg-wrap lg-section">
    <div class="lg-grid-3">
      <div class="lg-box"><h3>One-Click Invoices</h3><p>Send clean branded PDFs with automatic payment reminders.</p></div>
      <div class="lg-box"><h3>Tax Buckets</h3><p>Set aside quarterly estimates automatically as income arrives.</p></div>
      <div class="lg-box"><h3>Clean Exports</h3><p>Share accountant-ready CSV summaries in seconds at year end.</p></div>
    </div>
  </section>
  <section id="pricing" class="lg-surface">
    <div class="lg-wrap lg-section">
      <h2>Simple Plans</h2>
      <div class="lg-grid-2">
        <div class="lg-plan"><h3>Solo</h3><div class="lg-price">$12<span>/month</span></div><p>Unlimited invoices, expense categorization, and quarterly tax view.</p></div>
        <div class="lg-plan"><h3>Studio</h3><div class="lg-price">$29<span>/month</span></div><p>Up to 5 team members, multi-currency clients, and accountant access.</p></div>
      </div>
    </div>
  </section>
</div>`,
    css: `*{box-sizing:border-box}
body{margin:0;background:#fff;color:#0f1f16;font-family:'DM Sans',system-ui,sans-serif;line-height:1.55}
.lg-wrap{max-width:1080px;margin:0 auto;padding:0 24px}
.lg-header{border-bottom:1px solid #e2e8e4}
.lg-nav{display:flex;justify-content:space-between;align-items:center;height:66px}
.lg-nav nav{display:flex;gap:22px;font-size:14px}
.lg-nav a{color:#4b5e52;text-decoration:none}
.lg-hero{padding:80px 0 60px;background:#f2f8f4}
.lg-kicker{font-size:13px;font-weight:600;color:#15803d;margin:0 0 12px}
.lg-hero h1{font-size:clamp(32px,4.8vw,54px);line-height:1.07;letter-spacing:-0.03em;max-width:740px;margin:0 0 16px}
.lg-sub{font-size:17px;color:#4b5e52;max-width:560px;margin:0 0 26px}
.lg-btn{display:inline-block;background:#15803d;color:#fff;padding:12px 22px;border-radius:7px;text-decoration:none;font-weight:600;font-size:14px}
.lg-section{padding:60px 24px}
.lg-section h2{font-size:28px;margin:0 0 24px}
.lg-grid-3{display:grid;grid-template-columns:repeat(3,1fr);gap:22px}
.lg-grid-2{display:grid;grid-template-columns:1fr 1fr;gap:24px}
.lg-box,.lg-plan{background:#fff;border:1px solid #dce5de;border-radius:10px;padding:24px}
.lg-price{font-size:32px;font-weight:700;margin:8px 0;font-variant-numeric:tabular-nums}
.lg-price span{font-size:14px;font-weight:400;color:#5c7063;margin-left:4px}
.lg-surface{background:#f7faf8;border-top:1px solid #e2e8e4;border-bottom:1px solid #e2e8e4}
.lg-box p,.lg-plan p{margin:0;color:#4b5e52;font-size:14px}
@media(max-width:768px){.lg-grid-3,.lg-grid-2{grid-template-columns:1fr}}`,
  },
];
