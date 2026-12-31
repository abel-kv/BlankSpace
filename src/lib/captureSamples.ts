export interface CaptureSample {
  id: string;
  name: string;
  url: string;
  description: string;
  html: string;
  css: string;
}

export const CAPTURE_SAMPLES: CaptureSample[] = [
  {
    id: 'sample-bento-saas',
    name: 'Linear-Style Feature Page',
    url: 'https://reference.blankspace.example/metrics-app',
    description: 'Clean dark-accent hero, 3-card feature row, pricing block, and newsletter form.',
    html: `<header class="ref-nav">
  <div class="ref-inner ref-row">
    <a href="#" class="ref-brand">Chronicle</a>
    <nav class="ref-links"><a href="#features">Features</a><a href="#pricing">Pricing</a><a href="#waitlist" class="ref-pill">Join Waitlist</a></nav>
  </div>
</header>
<section class="ref-hero">
  <div class="ref-inner">
    <h1 class="ref-h1">Weekly engineering updates written automatically from shipped work.</h1>
    <p class="ref-sub">Connect repositories, review concise drafts, and keep leadership informed without status meetings.</p>
    <div class="ref-cta-row">
      <button type="button" class="ref-btn-primary" onclick="alert('removed-by-sanitizer')">Start Free Workspace</button>
      <a href="#features" class="ref-btn-secondary">Read Sample Digest</a>
    </div>
  </div>
</section>
<section id="features" class="ref-section">
  <div class="ref-inner ref-grid-3">
    <article class="ref-card">
      <h3>Smart Summaries</h3>
      <p>Turns pull requests and closed tickets into plain-English Friday updates.</p>
    </article>
    <article class="ref-card">
      <h3>Role Views</h3>
      <p>Share technical detail with engineers and high-level milestones with founders.</p>
    </article>
    <article class="ref-card">
      <h3>Slack &amp; Email</h3>
      <p>Publish digests directly where your team already reads updates.</p>
    </article>
  </div>
</section>
<section id="waitlist" class="ref-section ref-tinted">
  <div class="ref-inner">
    <form class="ref-form">
      <h2>Request Team Access</h2>
      <input type="email" value="private-user@example.com" placeholder="you@company.com" />
      <button type="submit" class="ref-btn-primary">Join Beta</button>
    </form>
  </div>
</section>
<script>console.log('malicious script stripped by server');</script>`,
    css: `*{box-sizing:border-box}
body{margin:0;font-family:'DM Sans',sans-serif;background:#FFFFFF;color:#0F172A;line-height:1.55}
.ref-inner{max-width:1080px;margin:0 auto;padding:0 24px}
.ref-nav{border-bottom:1px solid #E2E8F0;background:#FFFFFF}
.ref-row{display:flex;justify-content:space-between;align-items:center;height:66px}
.ref-brand{font-family:'Bricolage Grotesque',sans-serif;font-weight:700;font-size:19px;color:#0F172A;text-decoration:none}
.ref-links{display:flex;gap:24px;align-items:center;font-size:14px}
.ref-links a{color:#475569;text-decoration:none}
.ref-pill{background:#1D4ED8;color:#FFFFFF !important;padding:8px 14px;border-radius:6px;font-weight:600}
.ref-hero{padding:76px 0 60px;background:#F8FAFC;border-bottom:1px solid #E2E8F0}
.ref-h1{font-family:'Bricolage Grotesque',sans-serif;font-size:48px;line-height:1.08;letter-spacing:-0.03em;margin:0 0 18px;max-width:740px}
.ref-sub{font-size:18px;color:#475569;max-width:580px;margin:0 0 28px}
.ref-cta-row{display:flex;gap:12px;flex-wrap:wrap}
.ref-btn-primary{background:#1D4ED8;color:#FFFFFF;border:0;padding:12px 22px;border-radius:8px;font-weight:600;font-size:14px;cursor:pointer;transition:background-color 180ms ease}
.ref-btn-primary:hover{background:#1E40AF}
.ref-btn-secondary{background:#FFFFFF;color:#0F172A;border:1px solid #CBD5E1;padding:12px 22px;border-radius:8px;font-weight:600;font-size:14px;text-decoration:none}
.ref-section{padding:64px 0}
.ref-tinted{background:#F1F5F9}
.ref-grid-3{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}
.ref-card{background:#FFFFFF;border:1px solid #E2E8F0;border-radius:12px;padding:24px;box-shadow:0 8px 24px -16px rgba(15,23,42,0.18);transition:transform 180ms ease}
.ref-card:hover{transform:translateY(-2px)}
.ref-card h3{margin:0 0 8px;font-size:18px}
.ref-card p{margin:0;color:#475569;font-size:14px}
.ref-form{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:12px;padding:28px}
.ref-form h2{margin:0;font-size:22px}
.ref-form input{flex:1;min-width:220px;border:1px solid #CBD5E1;border-radius:8px;padding:11px 14px;font-size:14px}
@media(max-width:768px){.ref-grid-3{grid-template-columns:1fr}.ref-h1{font-size:34px}}`,
  },
  {
    id: 'sample-local-coffee',
    name: 'Neighborhood Roastery Hero',
    url: 'https://reference.blankspace.example/harbor-roasters',
    description: 'Warm hospitality palette with hours panel, tasting flight list, and footer.',
    html: `<header class="hr-head">
  <div class="hr-wrap hr-bar">
    <span class="hr-logo">Harbor Roasters</span>
    <nav class="hr-nav"><a href="#menu">Menu</a><a href="#visit">Visit Us</a></nav>
  </div>
</header>
<section class="hr-hero">
  <div class="hr-wrap hr-split">
    <div>
      <h1 class="hr-title">Small-batch espresso roasted every Tuesday on the waterfront.</h1>
      <p class="hr-copy">Single-origin pour overs, house syrups, and morning croissants baked by our friends next door.</p>
      <a href="#visit" class="hr-btn">Hours &amp; Directions</a>
    </div>
    <div class="hr-panel">
      <h3>Roastery Hours</h3>
      <p>Mon – Fri: 7:00 AM – 4:00 PM</p>
      <p>Sat – Sun: 8:00 AM – 5:00 PM</p>
      <p>18 Pier Way · (206) 555-0142</p>
    </div>
  </div>
</section>
<section id="menu" class="hr-wrap hr-menu">
  <h2>Current Tasting Flight</h2>
  <div class="hr-list">
    <article class="hr-tile"><h3>Ethiopia Guji</h3><p>Bergamot, peach, crisp floral finish</p></article>
    <article class="hr-tile"><h3>Colombia Huila</h3><p>Brown sugar, roasted almond, cocoa</p></article>
  </div>
</section>`,
    css: `*{box-sizing:border-box}
body{margin:0;font-family:'DM Sans',sans-serif;background:#FFFDF9;color:#271E19;line-height:1.55}
.hr-wrap{max-width:1040px;margin:0 auto;padding:0 24px}
.hr-head{border-bottom:1px solid #EAE0D5}
.hr-bar{display:flex;justify-content:space-between;align-items:center;height:64px}
.hr-logo{font-weight:700;font-size:19px;color:#442312}
.hr-nav{display:flex;gap:20px;font-size:14px}
.hr-nav a{color:#6B4F3E;text-decoration:none}
.hr-hero{padding:68px 0;background:#F7EFE5}
.hr-split{display:grid;grid-template-columns:1.3fr 0.7fr;gap:36px;align-items:center}
.hr-title{font-size:44px;line-height:1.08;margin:0 0 16px;color:#2A1509}
.hr-copy{font-size:17px;color:#5D4435;margin:0 0 24px}
.hr-btn{display:inline-block;background:#7C2D12;color:#FFFFFF;padding:12px 22px;border-radius:6px;text-decoration:none;font-weight:600;font-size:14px}
.hr-panel{background:#FFFFFF;border:1px solid #E2D2C2;border-radius:10px;padding:24px;box-shadow:0 6px 18px -12px rgba(68,35,18,0.2)}
.hr-panel h3{margin:0 0 12px}
.hr-panel p{margin:6px 0;font-size:14px;color:#5D4435}
.hr-menu{padding:56px 24px}
.hr-list{display:grid;grid-template-columns:1fr 1fr;gap:20px}
.hr-tile{border:1px solid #EAE0D5;border-radius:8px;padding:20px;background:#FFFFFF}
.hr-tile h3{margin:0 0 6px}
.hr-tile p{margin:0;color:#6B4F3E;font-size:14px}
@media(max-width:768px){.hr-split,.hr-list{grid-template-columns:1fr}}`,
  },
];
