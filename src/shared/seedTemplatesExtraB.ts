import type { TemplateRecord } from './types.ts';

const now = '2026-12-30T12:00:00.000Z';

export const SEED_TEMPLATES_EXTRA_B: TemplateRecord[] = [
  // --- Food & Hospitality (+2) ---
  {
    id: 'tpl-osteria-verde',
    slug: 'osteria-verde',
    name: 'Osteria Verde',
    categoryId: 'cat-hospitality',
    categoryName: 'Food & Hospitality',
    audience: 'Restaurants, wine bars & bistros',
    description: 'Evening dining template featuring seasonal tasting plates, table reservation form, opening hours, address, and diner reviews.',
    tags: ['Menu', 'Booking', 'Hours & Location', 'Testimonials', 'Contact Form'],
    accentColor: '#166534',
    fontPairing: 'Source Serif 4 + DM Sans',
    source: 'builtin',
    ownerId: null,
    status: 'published',
    createdAt: now,
    updatedAt: now,
    html: `<div class="ov-page">
  <header class="ov-header">
    <div class="ov-wrap ov-nav">
      <strong>Osteria Verde</strong>
      <nav><a href="#menu">Dinner Menu</a><a href="#reserve">Reservations</a><a href="#hours">Hours</a></nav>
    </div>
  </header>
  <section class="ov-hero">
    <div class="ov-wrap">
      <p class="ov-kicker">Handmade Pasta &amp; Coastal Wine · South End</p>
      <h1>Seasonal Italian plates cooked over white oak every evening.</h1>
      <a href="#reserve" class="ov-btn">Reserve a Table</a>
    </div>
  </section>
  <section id="menu" class="ov-wrap ov-section">
    <h2>Evening Highlights</h2>
    <div class="ov-grid-2">
      <div class="ov-dish"><div><strong>Cacio e Pepe Tonnarelli</strong><p>Fresh eggless pasta, aged pecorino, toasted Kampot pepper</p></div><span>$24</span></div>
      <div class="ov-dish"><div><strong>Charred Octopus</strong><p>Fennel salad, Meyer lemon, green olive oil</p></div><span>$22</span></div>
      <div class="ov-dish"><div><strong>Ricotta Agnolotti</strong><p>Brown butter, crisp sage, roasted hazelnuts</p></div><span>$26</span></div>
      <div class="ov-dish"><div><strong>Olive Oil Cake</strong><p>Poached blood orange, whipped mascarpone</p></div><span>$13</span></div>
    </div>
  </section>
  <section id="reserve" class="ov-surface">
    <div class="ov-wrap ov-res-grid">
      <div id="hours">
        <h2>Hours &amp; Location</h2>
        <p>94 Tremont Ave · (617) 555-0166<br/>Tue – Thu: 5:00 PM – 10:00 PM<br/>Fri – Sun: 5:00 PM – 11:00 PM</p>
      </div>
      <form class="ov-form">
        <h3>Book a Table</h3>
        <input type="text" placeholder="Name" />
        <input type="number" placeholder="Party size" />
        <input type="text" placeholder="Preferred date &amp; time" />
        <button type="submit">Request Reservation</button>
      </form>
    </div>
  </section>
</div>`,
    css: `*{box-sizing:border-box}
body{margin:0;background:#fcfbf7;color:#1b241d;font-family:'DM Sans',system-ui,sans-serif;line-height:1.55}
.ov-wrap{max-width:1080px;margin:0 auto;padding:0 24px}
.ov-header{border-bottom:1px solid #e2e4db}
.ov-nav{display:flex;justify-content:space-between;align-items:center;height:68px}
.ov-nav nav{display:flex;gap:22px;font-size:14px}
.ov-nav a{color:#4d5c50;text-decoration:none}
.ov-hero{padding:84px 0;background:#143322;color:#f5f7f2}
.ov-kicker{font-size:13px;color:#bbf7d0;margin:0 0 12px}
.ov-hero h1{font-size:clamp(32px,4.8vw,54px);line-height:1.08;letter-spacing:-0.025em;max-width:740px;margin:0 0 26px}
.ov-btn{display:inline-block;background:#f5f7f2;color:#143322;padding:12px 22px;border-radius:6px;text-decoration:none;font-weight:600;font-size:14px}
.ov-section{padding:64px 24px}
.ov-section h2{font-size:28px;margin:0 0 26px}
.ov-grid-2{display:grid;grid-template-columns:1fr 1fr;gap:20px 44px}
.ov-dish{display:flex;justify-content:space-between;gap:16px;padding-bottom:14px;border-bottom:1px solid #e2e4db}
.ov-dish p{margin:4px 0 0;font-size:14px;color:#58665a}
.ov-dish span{font-weight:600;color:#166534}
.ov-surface{background:#f2f4ec;border-top:1px solid #e2e4db}
.ov-res-grid{display:grid;grid-template-columns:1fr 1fr;gap:40px;padding:60px 24px;align-items:start}
.ov-form{background:#fff;border:1px solid #dce0d3;border-radius:10px;padding:24px;display:grid;gap:10px}
.ov-form h3{margin:0 0 4px}
.ov-form input{padding:10px 12px;border:1px solid #cbd2c3;border-radius:6px;font-size:14px}
.ov-form button{background:#166534;color:#fff;border:0;padding:11px;border-radius:6px;font-weight:600;cursor:pointer}
@media(max-width:768px){.ov-grid-2,.ov-res-grid{grid-template-columns:1fr}}`,
  },
  {
    id: 'tpl-kiso-matcha',
    slug: 'kiso-matcha-bar',
    name: 'Kiso Tea Room',
    categoryId: 'cat-hospitality',
    categoryName: 'Food & Hospitality',
    audience: 'Tea rooms, dessert bars & specialty cafes',
    description: 'Serene minimalist hospitality layout showcasing drink menu, tasting notes, shop hours, team story, and seasonal newsletter.',
    tags: ['Menu', 'Hours & Location', 'Newsletter', 'Team'],
    accentColor: '#3F6212',
    fontPairing: 'DM Sans + JetBrains Mono',
    source: 'builtin',
    ownerId: null,
    status: 'published',
    createdAt: now,
    updatedAt: now,
    html: `<div class="kt-page">
  <header class="kt-header">
    <div class="kt-wrap kt-nav"><strong>Kiso Tea Room</strong><nav><a href="#drinks">Menu</a><a href="#visit">Visit</a><a href="#note">Notes</a></nav></div>
  </header>
  <section class="kt-hero">
    <div class="kt-wrap">
      <p class="kt-mono">Single-Cultivar Uji Matcha · Vancouver</p>
      <h1>Stone-milled green tea whisked to order in a quiet room.</h1>
    </div>
  </section>
  <section id="drinks" class="kt-wrap kt-section">
    <div class="kt-grid-3">
      <div class="kt-card"><h3>Usucha</h3><p>Lightly whisked ceremonial matcha with delicate sweet umami. $7</p></div>
      <div class="kt-card"><h3>Hojicha Latte</h3><p>Roasted green tea with oat milk and raw cane syrup. $6.50</p></div>
      <div class="kt-card"><h3>Yuzu Soda</h3><p>Cold-pressed citrus tonic over clear hand-cut ice. $6</p></div>
    </div>
  </section>
  <section id="visit" class="kt-wrap kt-visit">
    <div><h2>Hours</h2><p>Wednesday – Sunday · 9:00 AM – 6:00 PM<br/>312 Main Street, Vancouver</p></div>
    <form id="note" class="kt-news"><input type="email" placeholder="Email for harvest releases" /><button type="submit">Join List</button></form>
  </section>
</div>`,
    css: `*{box-sizing:border-box}
body{margin:0;background:#f9faf6;color:#22291b;font-family:'DM Sans',system-ui,sans-serif;line-height:1.55}
.kt-wrap{max-width:1040px;margin:0 auto;padding:0 24px}
.kt-header{border-bottom:1px solid #e1e5d8}
.kt-nav{display:flex;justify-content:space-between;align-items:center;height:66px}
.kt-nav nav{display:flex;gap:22px;font-size:14px}
.kt-nav a{color:#505c43;text-decoration:none}
.kt-hero{padding:84px 0 56px}
.kt-mono{font-family:'JetBrains Mono',monospace;font-size:12px;color:#3f6212;margin:0 0 12px}
.kt-hero h1{font-size:clamp(32px,4.8vw,52px);line-height:1.08;letter-spacing:-0.025em;max-width:740px;margin:0}
.kt-section{padding:36px 24px 64px}
.kt-grid-3{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
.kt-card{background:#fff;border:1px solid #e1e5d8;border-radius:10px;padding:24px}
.kt-card h3{margin:0 0 6px}
.kt-card p{margin:0;color:#55614a;font-size:14px}
.kt-visit{border-top:1px solid #e1e5d8;padding:48px 24px 72px;display:flex;justify-content:space-between;align-items:center;gap:24px;flex-wrap:wrap}
.kt-visit p{margin:6px 0 0;color:#55614a}
.kt-news{display:flex;gap:8px;flex-wrap:wrap}
.kt-news input{padding:10px 12px;border:1px solid #cbd2bf;border-radius:6px;min-width:220px;font-size:14px}
.kt-news button{background:#3f6212;color:#fff;border:0;padding:10px 18px;border-radius:6px;font-weight:600;cursor:pointer}
@media(max-width:768px){.kt-grid-3{grid-template-columns:1fr}}`,
  },

  // --- Health & Wellness (+2) ---
  {
    id: 'tpl-quiet-pilates',
    slug: 'quiet-form-pilates',
    name: 'Quiet Form Studio',
    categoryId: 'cat-wellness',
    categoryName: 'Health & Wellness',
    audience: 'Pilates, yoga & movement studios',
    description: 'Airy studio website with weekly class timetable, drop-in and membership pricing, instructor intros, and location details.',
    tags: ['Schedule', 'Pricing', 'Booking', 'Team', 'Hours & Location'],
    accentColor: '#4338CA',
    fontPairing: 'Bricolage Grotesque + DM Sans',
    source: 'builtin',
    ownerId: null,
    status: 'published',
    createdAt: now,
    updatedAt: now,
    html: `<div class="qf-page">
  <header class="qf-header">
    <div class="qf-wrap qf-nav"><strong>Quiet Form</strong><nav><a href="#schedule">Classes</a><a href="#pricing">Passes</a><a href="#studio">Studio</a></nav></div>
  </header>
  <section class="qf-hero">
    <div class="qf-wrap">
      <p class="qf-kicker">Small-Group Reformer &amp; Mat Pilates · Austin</p>
      <h1>Strength, mobility, and breathwork in classes capped at eight.</h1>
      <a href="#pricing" class="qf-btn">View Intro Pass</a>
    </div>
  </section>
  <section id="schedule" class="qf-wrap qf-section">
    <h2>Weekly Rhythm</h2>
    <div class="qf-rows">
      <div><span>Mon / Wed · 7:30 AM</span><strong>Morning Reformer Flow</strong><em>Maya Chen</em></div>
      <div><span>Tue / Thu · 12:00 PM</span><strong>Core &amp; Posture Reset</strong><em>Elena Soto</em></div>
      <div><span>Friday · 5:30 PM</span><strong>Stretch &amp; Breathwork</strong><em>Noor Haddad</em></div>
      <div><span>Saturday · 9:30 AM</span><strong>Open Level Mat</strong><em>Maya Chen</em></div>
    </div>
  </section>
  <section id="pricing" class="qf-surface">
    <div class="qf-wrap qf-section">
      <h2>Class Passes</h2>
      <div class="qf-grid-3">
        <div class="qf-card"><h3>Intro 3-Pack</h3><div class="qf-price">$55</div><p>Valid 30 days for first-time guests.</p></div>
        <div class="qf-card"><h3>Drop-In</h3><div class="qf-price">$28</div><p>Single reformer or mat session.</p></div>
        <div class="qf-card"><h3>Unlimited</h3><div class="qf-price">$165/mo</div><p>Book up to two weeks ahead with free mat storage.</p></div>
      </div>
    </div>
  </section>
</div>`,
    css: `*{box-sizing:border-box}
body{margin:0;background:#ffffff;color:#1e1b4b;font-family:'DM Sans',system-ui,sans-serif;line-height:1.55}
.qf-wrap{max-width:1080px;margin:0 auto;padding:0 24px}
.qf-header{border-bottom:1px solid #e5e7eb}
.qf-nav{display:flex;justify-content:space-between;align-items:center;height:66px}
.qf-nav nav{display:flex;gap:22px;font-size:14px}
.qf-nav a{color:#4b5563;text-decoration:none}
.qf-hero{padding:80px 0 60px;background:#eef2ff}
.qf-kicker{font-size:13px;font-weight:600;color:#4338ca;margin:0 0 12px}
.qf-hero h1{font-size:clamp(32px,4.8vw,52px);line-height:1.08;letter-spacing:-0.025em;max-width:740px;margin:0 0 26px}
.qf-btn{display:inline-block;background:#4338ca;color:#fff;padding:12px 22px;border-radius:7px;text-decoration:none;font-weight:600;font-size:14px}
.qf-section{padding:60px 24px}
.qf-section h2{font-size:28px;margin:0 0 24px}
.qf-rows div{display:grid;grid-template-columns:180px 1fr 140px;gap:16px;padding:14px 0;border-bottom:1px solid #e5e7eb;font-size:14px;align-items:center}
.qf-rows span{font-family:'JetBrains Mono',monospace;font-size:12px;color:#4338ca}
.qf-rows em{color:#6b7280;font-style:normal;text-align:right}
.qf-surface{background:#f9fafb;border-top:1px solid #e5e7eb}
.qf-grid-3{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
.qf-card{background:#fff;border:1px solid #e5e7eb;border-radius:10px;padding:24px}
.qf-price{font-size:30px;font-weight:700;margin:8px 0}
.qf-card p{margin:0;color:#4b5563;font-size:14px}
@media(max-width:768px){.qf-grid-3,.qf-rows div{grid-template-columns:1fr}.qf-rows em{text-align:left}}`,
  },
  {
    id: 'tpl-harborline-physio',
    slug: 'harborline-physio',
    name: 'Harborline Physio',
    categoryId: 'cat-wellness',
    categoryName: 'Health & Wellness',
    audience: 'Physiotherapists, chiropractors & sports recovery',
    description: 'Athletic recovery clinic template with injury programs, clinician directory, common questions, clinic hours, and intake booking.',
    tags: ['Services', 'Booking', 'Team', 'FAQ', 'Hours & Location', 'Contact Form'],
    accentColor: '#0284C7',
    fontPairing: 'Bricolage Grotesque + DM Sans',
    source: 'builtin',
    ownerId: null,
    status: 'published',
    createdAt: now,
    updatedAt: now,
    html: `<div class="hp-page">
  <header class="hp-header">
    <div class="hp-wrap hp-nav"><strong>Harborline Physio</strong><nav><a href="#programs">Programs</a><a href="#faq">FAQ</a><a href="#book" class="hp-cta">Book Assessment</a></nav></div>
  </header>
  <section class="hp-hero">
    <div class="hp-wrap">
      <p class="hp-kicker">One-on-One Sports Physical Therapy · San Diego</p>
      <h1>Return to running, lifting, and daily movement without recurring pain.</h1>
      <p class="hp-sub">Every session is a full 50 minutes directly with a licensed doctor of physical therapy.</p>
      <a href="#book" class="hp-btn">Book Initial Evaluation</a>
    </div>
  </section>
  <section id="programs" class="hp-wrap hp-section">
    <div class="hp-grid-3">
      <div class="hp-card"><h3>Running Gait Lab</h3><p>Video stride review and load progression plans for road and trail runners.</p></div>
      <div class="hp-card"><h3>Post-Op Rehab</h3><p>Structured ACL, meniscus, and shoulder recovery from week one onward.</p></div>
      <div class="hp-card"><h3>Manual Therapy</h3><p>Dry needling, joint mobilization, and guided mobility homework.</p></div>
    </div>
  </section>
  <section id="faq" class="hp-wrap hp-faq">
    <h2>Quick Answers</h2>
    <p><strong>Do I need a referral?</strong> No physician referral is required for your initial assessment.</p>
    <p><strong>Hours:</strong> Mon–Fri 7:00 AM – 6:30 PM · 502 Harbor Blvd, Suite 2B</p>
  </section>
</div>`,
    css: `*{box-sizing:border-box}
body{margin:0;background:#fff;color:#0f172a;font-family:'DM Sans',system-ui,sans-serif;line-height:1.55}
.hp-wrap{max-width:1100px;margin:0 auto;padding:0 24px}
.hp-header{border-bottom:1px solid #e2e8f0}
.hp-nav{display:flex;justify-content:space-between;align-items:center;height:66px}
.hp-nav nav{display:flex;align-items:center;gap:22px;font-size:14px}
.hp-nav a{color:#475569;text-decoration:none}
.hp-cta{background:#0284c7;color:#fff !important;padding:8px 14px;border-radius:6px;font-weight:600}
.hp-hero{padding:76px 0 60px;background:#f0f9ff;border-bottom:1px solid #e0f2fe}
.hp-kicker{font-size:13px;font-weight:600;color:#0369a1;margin:0 0 12px}
.hp-hero h1{font-size:clamp(32px,4.5vw,50px);line-height:1.08;letter-spacing:-0.025em;max-width:760px;margin:0 0 16px}
.hp-sub{font-size:17px;color:#334155;max-width:560px;margin:0 0 24px}
.hp-btn{display:inline-block;background:#0284c7;color:#fff;padding:12px 22px;border-radius:7px;text-decoration:none;font-weight:600;font-size:14px}
.hp-section{padding:60px 24px}
.hp-grid-3{display:grid;grid-template-columns:repeat(3,1fr);gap:22px}
.hp-card{border:1px solid #e2e8f0;border-radius:10px;padding:24px}
.hp-card h3{margin:0 0 8px}
.hp-card p{margin:0;color:#475569;font-size:14px}
.hp-faq{padding:0 24px 72px;border-top:1px solid #e2e8f0;padding-top:40px;color:#475569;font-size:15px}
.hp-faq h2{color:#0f172a;margin:0 0 12px}
@media(max-width:768px){.hp-grid-3{grid-template-columns:1fr}}`,
  },

  // --- Student / Developer (+2) ---
  {
    id: 'tpl-nadia-research',
    slug: 'nadia-okafor-lab',
    name: 'Nadia Research Log',
    categoryId: 'cat-student',
    categoryName: 'Student / Developer',
    audience: 'Grad students, researchers & ML engineers',
    description: 'Academic-clean research homepage highlighting papers, open-source datasets, project notes, newsletter, and collaboration contact.',
    tags: ['Portfolio Grid', 'Case Studies', 'Newsletter', 'Contact Form'],
    accentColor: '#1E40AF',
    fontPairing: 'Source Serif 4 + JetBrains Mono',
    source: 'builtin',
    ownerId: null,
    status: 'published',
    createdAt: now,
    updatedAt: now,
    html: `<div class="nr-page">
  <div class="nr-wrap">
    <header class="nr-header"><strong>Nadia Okafor</strong><nav><a href="#papers">Publications</a><a href="#code">Code</a><a href="#contact">Contact</a></nav></header>
    <section class="nr-hero">
      <p class="nr-mono">PhD Candidate · Distributed Systems &amp; Applied ML</p>
      <h1>Studying fast, verifiable inference on resource-constrained devices.</h1>
      <p>Currently researching quantization stability and edge scheduling at the Systems Lab. Open for summer 2027 research fellowships.</p>
    </section>
    <section id="papers" class="nr-section">
      <h2>Selected Publications</h2>
      <div class="nr-item"><strong>Adaptive KV Pruning for Long-Context Edge Agents</strong><span class="nr-mono">2026 · Workshop Paper</span></div>
      <div class="nr-item"><strong>Lightweight Telemetry Compression for Sensor Meshes</strong><span class="nr-mono">2025 · IEEE Short Paper</span></div>
      <div class="nr-item"><strong>Benchmarking Local WebAssembly Runtimes</strong><span class="nr-mono">2025 · Open Dataset</span></div>
    </section>
    <section id="contact" class="nr-section">
      <h2>Collaborate</h2>
      <p>Email: n.okafor@lab.example · Scholar &amp; GitHub links available on request.</p>
    </section>
  </div>
</div>`,
    css: `*{box-sizing:border-box}
body{margin:0;background:#fcfcfd;color:#111827;font-family:'DM Sans',system-ui,sans-serif;line-height:1.6}
.nr-wrap{max-width:820px;margin:0 auto;padding:0 24px 72px}
.nr-header{display:flex;justify-content:space-between;align-items:center;height:70px;border-bottom:1px solid #e5e7eb}
.nr-header nav{display:flex;gap:20px;font-size:14px}
.nr-header a{color:#4b5563;text-decoration:none}
.nr-hero{padding:64px 0 44px;border-bottom:1px solid #e5e7eb}
.nr-mono{font-family:'JetBrains Mono',monospace;font-size:12px;color:#1e40af}
.nr-hero h1{font-size:clamp(28px,4vw,42px);line-height:1.12;letter-spacing:-0.025em;margin:10px 0 14px}
.nr-hero p{color:#4b5563;font-size:16px;margin:0}
.nr-section{padding:40px 0;border-bottom:1px solid #e5e7eb}
.nr-section:last-child{border-bottom:0}
.nr-section h2{font-size:19px;margin:0 0 16px}
.nr-item{display:flex;justify-content:space-between;padding:12px 0;border-top:1px solid #f3f4f6;gap:16px;font-size:14px;flex-wrap:wrap}`,
  },
  {
    id: 'tpl-starter-hack',
    slug: 'starter-hack-microsite',
    name: 'Demo Day Prototype',
    categoryId: 'cat-student',
    categoryName: 'Student / Developer',
    audience: 'Hackathon teams, capstone projects & builders',
    description: 'Punchy project microsite tailored for demo days with problem/solution story, team credits, roadmap FAQ, and feedback link.',
    tags: ['Case Studies', 'Team', 'FAQ', 'Contact Form'],
    accentColor: '#1D4ED8',
    fontPairing: 'Bricolage Grotesque + DM Sans',
    source: 'builtin',
    ownerId: null,
    status: 'published',
    createdAt: now,
    updatedAt: now,
    html: `<div class="dd-page">
  <header class="dd-header"><div class="dd-wrap dd-nav"><strong>ShelfScan</strong><nav><a href="#how">How It Works</a><a href="#team">Team</a><a href="#try" class="dd-cta">Try Prototype</a></nav></div></header>
  <section class="dd-hero">
    <div class="dd-wrap">
      <p class="dd-kicker">Spring Capstone · Built in 48 Hours</p>
      <h1>Snap a pantry photo and track expiry dates automatically.</h1>
      <p>Zero manual barcode scanning. ShelfScan groups ingredients and nudges you two days before produce goes bad.</p>
      <a href="#try" class="dd-btn">Launch Live Demo</a>
    </div>
  </section>
  <section id="how" class="dd-wrap dd-section">
    <div class="dd-grid-3">
      <div class="dd-box"><h3>01. Capture</h3><p>Take one quick photo after unpacking groceries.</p></div>
      <div class="dd-box"><h3>02. Classify</h3><p>Vision model tags produce, dairy, and pantry staples with default shelf lives.</p></div>
      <div class="dd-box"><h3>03. Cook</h3><p>Simple dinner ideas prioritized by what needs to be used first.</p></div>
    </div>
  </section>
  <section id="team" class="dd-wrap dd-team">
    <h2>Built By</h2>
    <p>Samira Ali (ML) · Owen Chen (Frontend) · Priya Nair (Backend &amp; Mobile)</p>
  </section>
</div>`,
    css: `*{box-sizing:border-box}
body{margin:0;background:#fff;color:#0f172a;font-family:'DM Sans',system-ui,sans-serif;line-height:1.55}
.dd-wrap{max-width:1020px;margin:0 auto;padding:0 24px}
.dd-header{border-bottom:1px solid #e2e8f0}
.dd-nav{display:flex;justify-content:space-between;align-items:center;height:64px}
.dd-nav nav{display:flex;align-items:center;gap:20px;font-size:14px}
.dd-nav a{color:#475569;text-decoration:none}
.dd-cta{background:#1d4ed8;color:#fff !important;padding:8px 14px;border-radius:6px;font-weight:600}
.dd-hero{padding:76px 0 56px;background:#f8fafc;border-bottom:1px solid #e2e8f0}
.dd-kicker{font-size:13px;font-weight:600;color:#1d4ed8;margin:0 0 12px}
.dd-hero h1{font-size:clamp(32px,4.8vw,52px);line-height:1.08;letter-spacing:-0.03em;max-width:740px;margin:0 0 16px}
.dd-hero p{font-size:17px;color:#475569;max-width:560px;margin:0 0 24px}
.dd-btn{display:inline-block;background:#1d4ed8;color:#fff;padding:12px 22px;border-radius:7px;text-decoration:none;font-weight:600;font-size:14px}
.dd-section{padding:56px 24px}
.dd-grid-3{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
.dd-box{border:1px solid #e2e8f0;border-radius:10px;padding:22px}
.dd-box h3{margin:0 0 8px}
.dd-box p{margin:0;color:#475569;font-size:14px}
.dd-team{border-top:1px solid #e2e8f0;padding:40px 24px 68px;color:#475569}
.dd-team h2{color:#0f172a;margin:0 0 8px}
@media(max-width:768px){.dd-grid-3{grid-template-columns:1fr}}`,
  },

  // --- Events & Community (+2) ---
  {
    id: 'tpl-maker-night',
    slug: 'maker-night-series',
    name: 'Maker Night Meetup',
    categoryId: 'cat-events',
    categoryName: 'Events & Community',
    audience: 'Local meetups, clubs & workshops',
    description: 'Friendly community event page with next gathering date, lightning talk lineup, venue directions, FAQ, and free RSVP signup.',
    tags: ['Schedule', 'Hours & Location', 'Newsletter', 'FAQ', 'Booking'],
    accentColor: '#1D4ED8',
    fontPairing: 'Bricolage Grotesque + DM Sans',
    source: 'builtin',
    ownerId: null,
    status: 'published',
    createdAt: now,
    updatedAt: now,
    html: `<div class="mn-page">
  <header class="mn-header"><div class="mn-wrap mn-nav"><strong>Maker Night</strong><nav><a href="#next">Next Meetup</a><a href="#rsvp" class="mn-cta">Free RSVP</a></nav></div></header>
  <section id="next" class="mn-hero">
    <div class="mn-wrap">
      <p class="mn-mono">Issue 18 · Thursday, Jan 22 · 6:30 PM</p>
      <h1>Five short demos from builders, designers, and hardware tinkerers.</h1>
      <p>Free entry, pizza at 6:30, demos start sharp at 7:00 inside the Foundry Loft.</p>
      <a href="#rsvp" class="mn-btn">Save a Free Seat</a>
    </div>
  </section>
  <section class="mn-wrap mn-section">
    <h2>Evening Lineup</h2>
    <div class="mn-list">
      <div><span>19:00</span><strong>Building a solar e-ink weather display</strong></div>
      <div><span>19:20</span><strong>Accessible color tokens for small web apps</strong></div>
      <div><span>19:40</span><strong>Open show-and-tell tables &amp; coffee</strong></div>
    </div>
  </section>
  <section id="rsvp" class="mn-wrap mn-rsvp">
    <form class="mn-form">
      <h3>RSVP &amp; Monthly Invite</h3>
      <input type="text" placeholder="Your name" />
      <input type="email" placeholder="you@example.com" />
      <button type="submit">Count Me In</button>
    </form>
  </section>
</div>`,
    css: `*{box-sizing:border-box}
body{margin:0;background:#fff;color:#111318;font-family:'DM Sans',system-ui,sans-serif;line-height:1.55}
.mn-wrap{max-width:960px;margin:0 auto;padding:0 24px}
.mn-header{border-bottom:1px solid #e4e7ec}
.mn-nav{display:flex;justify-content:space-between;align-items:center;height:66px}
.mn-nav nav{display:flex;align-items:center;gap:20px;font-size:14px}
.mn-nav a{color:#525866;text-decoration:none}
.mn-cta{background:#1d4ed8;color:#fff !important;padding:8px 14px;border-radius:6px;font-weight:600}
.mn-hero{padding:76px 0 56px;background:#eff6ff;border-bottom:1px solid #dbeafe}
.mn-mono{font-family:'JetBrains Mono',monospace;font-size:12px;color:#1d4ed8;margin:0 0 12px}
.mn-hero h1{font-size:clamp(32px,4.8vw,50px);line-height:1.08;letter-spacing:-0.025em;max-width:740px;margin:0 0 16px}
.mn-hero p{font-size:17px;color:#334155;margin:0 0 24px}
.mn-btn{display:inline-block;background:#1d4ed8;color:#fff;padding:12px 22px;border-radius:7px;text-decoration:none;font-weight:600;font-size:14px}
.mn-section{padding:52px 24px}
.mn-section h2{font-size:24px;margin:0 0 20px}
.mn-list div{display:flex;gap:24px;padding:14px 0;border-bottom:1px solid #e4e7ec;font-size:15px}
.mn-list span{font-family:'JetBrains Mono',monospace;color:#1d4ed8;font-size:13px}
.mn-rsvp{padding:0 24px 72px}
.mn-form{background:#f8f9fa;border:1px solid #e4e7ec;border-radius:12px;padding:24px;display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.mn-form h3{width:100%;margin:0 0 6px}
.mn-form input{flex:1;min-width:180px;padding:10px 12px;border:1px solid #cbd2dc;border-radius:6px;font-size:14px}
.mn-form button{background:#111318;color:#fff;border:0;padding:10px 20px;border-radius:6px;font-weight:600;cursor:pointer}`,
  },
  {
    id: 'tpl-soundfield-fest',
    slug: 'soundfield-festival',
    name: 'Soundfield Weekend',
    categoryId: 'cat-events',
    categoryName: 'Events & Community',
    audience: 'Festivals, arts weekends & ticketed gatherings',
    description: 'High-impact festival site featuring stage schedule, lineup highlights, weekend pass tiers, venue map note, and artist credits.',
    tags: ['Schedule', 'Pricing', 'Booking', 'Hours & Location', 'Team'],
    accentColor: '#991B1B',
    fontPairing: 'Bricolage Grotesque + DM Sans',
    source: 'builtin',
    ownerId: null,
    status: 'published',
    createdAt: now,
    updatedAt: now,
    html: `<div class="sf-page">
  <header class="sf-header"><div class="sf-wrap sf-nav"><strong>Soundfield '27</strong><nav><a href="#lineup">Lineup</a><a href="#passes">Passes</a><a href="#info">Venue</a></nav></div></header>
  <section class="sf-hero">
    <div class="sf-wrap">
      <p class="sf-mono">August 21–23 · Waterfront Park · 24 Artists</p>
      <h1>Three open-air days of independent music, synth workshops, and local food.</h1>
      <a href="#passes" class="sf-btn">Get Weekend Passes</a>
    </div>
  </section>
  <section id="lineup" class="sf-wrap sf-section">
    <h2>Main Stage Highlights</h2>
    <div class="sf-grid-3">
      <div class="sf-card"><span>Friday</span><h3>Koda Ensemble</h3><p>Ambient brass and live tape loops at sunset.</p></div>
      <div class="sf-card"><span>Saturday</span><h3>The Glass Harbor</h3><p>Full-band headline set on the pier stage.</p></div>
      <div class="sf-card"><span>Sunday</span><h3>Maris &amp; Friends</h3><p>Closing acoustic session and open synth jam.</p></div>
    </div>
  </section>
  <section id="passes" class="sf-wrap sf-section">
    <h2>Tickets</h2>
    <div class="sf-grid-2">
      <div class="sf-pass"><strong>Single Day Pass</strong><span>$48</span></div>
      <div class="sf-pass"><strong>Full Weekend Pass</strong><span>$115</span></div>
    </div>
  </section>
</div>`,
    css: `*{box-sizing:border-box}
body{margin:0;background:#140f0f;color:#fafaf9;font-family:'DM Sans',system-ui,sans-serif;line-height:1.55}
.sf-wrap{max-width:1100px;margin:0 auto;padding:0 24px}
.sf-header{border-bottom:1px solid #2f2424}
.sf-nav{display:flex;justify-content:space-between;align-items:center;height:66px}
.sf-nav nav{display:flex;gap:22px;font-size:14px}
.sf-nav a{color:#d6d3d1;text-decoration:none}
.sf-hero{padding:84px 0 64px;background:linear-gradient(180deg,#2a1212 0%,#140f0f 100%)}
.sf-mono{font-family:'JetBrains Mono',monospace;font-size:12px;color:#fca5a5;margin:0 0 12px}
.sf-hero h1{font-size:clamp(34px,5vw,56px);line-height:1.06;letter-spacing:-0.03em;max-width:820px;margin:0 0 28px}
.sf-btn{display:inline-block;background:#dc2626;color:#fff;padding:12px 24px;border-radius:6px;text-decoration:none;font-weight:600;font-size:14px}
.sf-section{padding:56px 24px}
.sf-section h2{font-size:26px;margin:0 0 22px}
.sf-grid-3{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
.sf-grid-2{display:grid;grid-template-columns:1fr 1fr;gap:20px}
.sf-card,.sf-pass{background:#1f1818;border:1px solid #352828;border-radius:10px;padding:24px}
.sf-card span{font-family:'JetBrains Mono',monospace;font-size:12px;color:#fca5a5}
.sf-card h3{margin:8px 0 6px}
.sf-card p{margin:0;color:#d6d3d1;font-size:14px}
.sf-pass{display:flex;justify-content:space-between;align-items:center;font-size:18px}
.sf-pass span{font-weight:700;color:#fca5a5;font-variant-numeric:tabular-nums}
@media(max-width:768px){.sf-grid-3,.sf-grid-2{grid-template-columns:1fr}}`,
  },
];
