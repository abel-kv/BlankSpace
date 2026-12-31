import type { Category, TemplateRecord } from './types.ts';
import { SEED_TEMPLATES_EXTRA_A } from './seedTemplatesExtraA.ts';
import { SEED_TEMPLATES_EXTRA_B } from './seedTemplatesExtraB.ts';
import { SEED_TEMPLATES_REPOS } from './seedTemplatesRepos.ts';
import { SEED_TEMPLATES_NOVPIX } from './seedTemplatesNovpix.ts';
import { SEED_TEMPLATES_SWEBSY } from './seedTemplatesSwebsy.ts';

export const SEED_CATEGORIES: Category[] = [
  {
    id: 'cat-small-biz',
    slug: 'small-business',
    name: 'Small Business',
    description: 'Service providers, clinics, trades, and local practices needing clear contact and booking details.',
  },
  {
    id: 'cat-creative',
    slug: 'freelancer-creative',
    name: 'Freelancer / Creative',
    description: 'Independent designers, agencies, and studios showcasing distinctive visual work.',
  },
  {
    id: 'cat-portfolio',
    slug: 'portfolio-photography',
    name: 'Portfolio & Photography',
    description: 'Editorial galleries and project showcases built around imagery and restraint.',
  },
  {
    id: 'cat-saas',
    slug: 'saas-startup',
    name: 'SaaS / Startup',
    description: 'Software products, waitlists, and launch sites with clear pricing and feature tiers.',
  },
  {
    id: 'cat-hospitality',
    slug: 'food-hospitality',
    name: 'Food & Hospitality',
    description: 'Bakeries, cafes, restaurants, and venues with menus, hours, and reservations.',
  },
  {
    id: 'cat-wellness',
    slug: 'health-wellness',
    name: 'Health & Wellness',
    description: 'Dental clinics, physio studios, and calm practices focused on trust and easy scheduling.',
  },
  {
    id: 'cat-student',
    slug: 'student-developer',
    name: 'Student / Developer',
    description: 'Concise engineering portfolios, class project showcases, and rapid prototypes.',
  },
  {
    id: 'cat-events',
    slug: 'events-community',
    name: 'Events & Community',
    description: 'Conferences, workshops, and meetups with schedules, speakers, and RSVP registration.',
  },
  {
    id: 'cat-admin',
    slug: 'admin-dashboards',
    name: 'Admin Dashboards',
    description: 'CRM consoles, analytics workspaces, and internal admin interfaces built with Bootstrap 6.',
  },
];

const now = '2026-12-20T10:00:00.000Z';

export const SEED_TEMPLATES: TemplateRecord[] = [
  {
    id: 'tpl-northgate-wellness',
    slug: 'northgate-dental-wellness',
    name: 'Northgate Clinic',
    categoryId: 'cat-wellness',
    categoryName: 'Health & Wellness',
    audience: 'Clinics & small healthcare practices',
    description: 'Calm, trustworthy clinic website featuring treatment cards, practitioner profiles, clinic hours, and an appointment booking form.',
    tags: ['Services', 'Booking', 'Contact Form', 'Team', 'Hours & Location', 'Testimonials'],
    accentColor: '#0F766E',
    fontPairing: 'DM Serif Display + Plus Jakarta Sans',
    source: 'builtin',
    ownerId: null,
    status: 'published',
    createdAt: now,
    updatedAt: now,
    html: `<div class="bs-site">
  <header class="ng-header">
    <div class="ng-container ng-nav">
      <a href="#top" class="ng-brand">Northgate Clinic</a>
      <nav class="ng-links">
        <a href="#services">Services</a>
        <a href="#team">Practitioners</a>
        <a href="#hours">Hours</a>
        <a href="#book" class="ng-nav-cta">Book Visit</a>
      </nav>
    </div>
  </header>
  <section id="top" class="ng-hero">
    <div class="ng-container ng-hero-grid">
      <div>
        <p class="ng-kicker">Portland · Accepting New Patients</p>
        <h1 class="ng-h1">Gentle, preventive dental care designed around your schedule.</h1>
        <p class="ng-lead">Routine checkups, restorative care, and same-week urgent appointments with transparent pricing before we begin.</p>
        <div class="ng-actions">
          <a href="#book" class="ng-btn-primary">Book an Appointment</a>
          <a href="#services" class="ng-btn-secondary">Explore Services</a>
        </div>
      </div>
      <div class="ng-hero-card">
        <div class="ng-card-row"><span>Next Available</span><strong>Thu, 10:30 AM</strong></div>
        <div class="ng-card-row"><span>Phone</span><strong>(503) 555-0194</strong></div>
        <div class="ng-card-row"><span>Location</span><strong>412 NW 11th Ave, Suite 3</strong></div>
        <div class="ng-card-row"><span>Direct Billing</span><strong>Most PPO Plans Accepted</strong></div>
      </div>
    </div>
  </section>
  <section id="services" class="ng-section">
    <div class="ng-container">
      <h2 class="ng-h2">Treatments &amp; Care</h2>
      <div class="ng-grid-3">
        <article class="ng-card">
          <h3>Preventive Cleanings</h3>
          <p>Thorough exams, digital imaging, and gentle ultrasonic scaling twice a year.</p>
        </article>
        <article class="ng-card">
          <h3>Restorative Dentistry</h3>
          <p>Tooth-colored fillings, custom crowns, and implants crafted for long-term comfort.</p>
        </article>
        <article class="ng-card">
          <h3>Emergency Visits</h3>
          <p>Dedicated daily slots for sudden tooth pain, chipped enamel, or urgent repairs.</p>
        </article>
      </div>
    </div>
  </section>
  <section id="team" class="ng-section ng-tinted">
    <div class="ng-container">
      <h2 class="ng-h2">Meet the Team</h2>
      <div class="ng-grid-3">
        <article class="ng-card">
          <div class="ng-avatar">HR</div>
          <h3>Dr. Hannah Reid</h3>
          <p>Lead Dentist · 14 years in restorative and preventive family care.</p>
        </article>
        <article class="ng-card">
          <div class="ng-avatar">MO</div>
          <h3>Dr. Mateo Ortiz</h3>
          <p>Endodontics · Specialist in calm, low-discomfort root therapy.</p>
        </article>
        <article class="ng-card">
          <div class="ng-avatar">CL</div>
          <h3>Claire Lindstrom</h3>
          <p>Lead Hygienist · Patient education and periodontal health.</p>
        </article>
      </div>
    </div>
  </section>
  <section id="book" class="ng-section">
    <div class="ng-container ng-book-grid">
      <div id="hours">
        <h2 class="ng-h2">Clinic Hours &amp; Location</h2>
        <p class="ng-muted">412 NW 11th Ave, Suite 3, Portland, OR 97209</p>
        <ul class="ng-hours">
          <li><span>Mon – Thu</span><span>8:00 AM – 6:00 PM</span></li>
          <li><span>Friday</span><span>8:00 AM – 3:00 PM</span></li>
          <li><span>Saturday</span><span>9:00 AM – 1:00 PM</span></li>
          <li><span>Sunday</span><span>Closed</span></li>
        </ul>
        <blockquote class="ng-quote">"The first dental clinic where everything is explained clearly and appointments always start on time." — Nadia P., patient since 2022</blockquote>
      </div>
      <form class="ng-form">
        <h3>Request an Appointment</h3>
        <label>Full Name<input type="text" placeholder="Alex Morgan" /></label>
        <label>Email<input type="email" placeholder="alex@example.com" /></label>
        <label>Preferred Service<select><option>Routine Cleaning</option><option>New Patient Exam</option><option>Urgent Care</option></select></label>
        <label>Notes<textarea rows="3" placeholder="Preferred days or questions"></textarea></label>
        <button type="submit" class="ng-btn-primary ng-full">Send Request</button>
      </form>
    </div>
  </section>
  <footer class="ng-footer">
    <div class="ng-container ng-footer-inner">
      <span>Northgate Clinic</span>
      <span>(503) 555-0194 · hello@northgateclinic.example</span>
    </div>
  </footer>
</div>`,
    css: `*{box-sizing:border-box}
body{margin:0;font-family:'DM Sans',system-ui,sans-serif;color:#142220;background:#ffffff;line-height:1.6}
.ng-container{max-width:1120px;margin:0 auto;padding:0 24px}
.ng-header{border-bottom:1px solid #e5ebe9;background:#fff;position:sticky;top:0;z-index:10}
.ng-nav{display:flex;align-items:center;justify-content:space-between;height:68px;gap:20px;flex-wrap:wrap}
.ng-brand{font-weight:700;font-size:19px;color:#0f3a36;text-decoration:none}
.ng-links{display:flex;align-items:center;gap:24px;font-size:14px}
.ng-links a{color:#415552;text-decoration:none}
.ng-links .ng-nav-cta{background:#0f766e;color:#fff;padding:8px 16px;border-radius:6px;font-weight:500}
.ng-hero{padding:72px 0;background:linear-gradient(180deg,#f3faf8 0%,#ffffff 100%)}
.ng-hero-grid{display:grid;grid-template-columns:1.35fr 0.85fr;gap:48px;align-items:center}
.ng-kicker{font-size:13px;font-weight:600;color:#0f766e;margin:0 0 12px}
.ng-h1{font-size:clamp(32px,4.5vw,50px);line-height:1.08;letter-spacing:-0.025em;margin:0 0 18px;color:#0d2624}
.ng-h2{font-size:30px;letter-spacing:-0.02em;margin:0 0 28px;color:#0d2624}
.ng-lead{font-size:17px;color:#475a57;margin:0 0 28px;max-width:560px}
.ng-actions{display:flex;gap:12px;flex-wrap:wrap}
.ng-btn-primary{background:#0f766e;color:#fff;border:0;padding:12px 22px;border-radius:7px;font-weight:600;font-size:14px;text-decoration:none;cursor:pointer;display:inline-block}
.ng-btn-secondary{background:#fff;color:#0f3a36;border:1px solid #c9dcd9;padding:12px 22px;border-radius:7px;font-weight:600;font-size:14px;text-decoration:none}
.ng-hero-card{background:#fff;border:1px solid #d9e6e3;border-radius:12px;padding:24px}
.ng-card-row{display:flex;justify-content:space-between;padding:12px 0;border-bottom:1px solid #edf3f2;font-size:14px;gap:12px}
.ng-card-row:last-child{border-bottom:0}
.ng-card-row span{color:#5a6e6b}
.ng-section{padding:72px 0}
.ng-tinted{background:#f4f8f7}
.ng-grid-3{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}
.ng-card{background:#fff;border:1px solid #e2eae8;border-radius:10px;padding:24px}
.ng-card h3{margin:0 0 8px;font-size:18px;color:#0f3a36}
.ng-card p{margin:0;color:#4c615e;font-size:14px}
.ng-avatar{width:44px;height:44px;border-radius:8px;background:#e6f4f1;color:#0f766e;font-weight:700;display:flex;align-items:center;justify-content:center;margin-bottom:14px;font-size:14px}
.ng-book-grid{display:grid;grid-template-columns:1fr 1fr;gap:48px;align-items:start}
.ng-hours{list-style:none;padding:0;margin:20px 0 28px}
.ng-hours li{display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid #e6eceb;font-size:14px}
.ng-quote{margin:0;padding:18px 20px;background:#f4f8f7;border-radius:8px;color:#2e4542;font-size:14px;font-style:italic}
.ng-muted{color:#536865;font-size:15px}
.ng-form{background:#fff;border:1px solid #dde6e4;border-radius:12px;padding:28px;display:grid;gap:14px}
.ng-form h3{margin:0 0 4px;font-size:20px}
.ng-form label{display:grid;gap:6px;font-size:13px;font-weight:500;color:#2d403d}
.ng-form input,.ng-form select,.ng-form textarea{border:1px solid #cbd7d5;border-radius:6px;padding:10px 12px;font-size:14px;font-family:inherit}
.ng-full{width:100%}
.ng-footer{border-top:1px solid #e5ebe9;padding:28px 0;font-size:13px;color:#556b68}
.ng-footer-inner{display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px}
@media(max-width:768px){.ng-hero-grid,.ng-grid-3,.ng-book-grid{grid-template-columns:1fr}.ng-links{gap:14px}}`,
  },
  {
    id: 'tpl-tessa-photo',
    slug: 'tessa-morales-photography',
    name: 'Tessa Morales Studio',
    categoryId: 'cat-portfolio',
    categoryName: 'Portfolio & Photography',
    audience: 'Photographers, directors & visual creatives',
    description: 'Editorial portfolio with a quiet monograph aesthetic, curated project gallery, client notes, and booking inquiry section.',
    tags: ['Portfolio Grid', 'Testimonials', 'Booking', 'Contact Form'],
    accentColor: '#18181B',
    fontPairing: 'Bricolage Grotesque + DM Sans',
    source: 'builtin',
    ownerId: null,
    status: 'published',
    createdAt: now,
    updatedAt: now,
    html: `<div class="tm-page">
  <header class="tm-header">
    <div class="tm-wrap tm-nav">
      <a href="#work" class="tm-brand">Tessa Morales</a>
      <nav class="tm-nav-links">
        <a href="#work">Selected Work</a>
        <a href="#notes">Clients</a>
        <a href="#inquire">Commission</a>
      </nav>
    </div>
  </header>
  <section class="tm-hero">
    <div class="tm-wrap">
      <p class="tm-kicker">Editorial &amp; Architectural Photography · Lisbon &amp; London</p>
      <h1 class="tm-title">Quiet photographs of built spaces, objects, and the people who make them.</h1>
    </div>
  </section>
  <section id="work" class="tm-wrap tm-gallery">
    <article class="tm-work">
      <div class="tm-frame tm-tone-1"><span>01</span></div>
      <div class="tm-meta"><strong>Casa de Pedra</strong><span>Architecture · 2026</span></div>
    </article>
    <article class="tm-work">
      <div class="tm-frame tm-tone-2"><span>02</span></div>
      <div class="tm-meta"><strong>Alder Ceramics</strong><span>Still Life · 2026</span></div>
    </article>
    <article class="tm-work">
      <div class="tm-frame tm-tone-3"><span>03</span></div>
      <div class="tm-meta"><strong>Nordic Transit Hall</strong><span>Spatial Essay · 2025</span></div>
    </article>
    <article class="tm-work">
      <div class="tm-frame tm-tone-4"><span>04</span></div>
      <div class="tm-meta"><strong>Studio Verve Issue 9</strong><span>Editorial · 2025</span></div>
    </article>
  </section>
  <section id="notes" class="tm-wrap tm-notes">
    <blockquote class="tm-quote">"Tessa reads natural light faster than anyone we have hired. Every frame arrived ready for print."<cite>— Martin Lind, Partner at Koda Architects</cite></blockquote>
    <div class="tm-services">
      <div><strong>Architectural Commissions</strong><span>Full-day exterior &amp; interior series</span></div>
      <div><strong>Product Monographs</strong><span>Studio lighting for print &amp; web</span></div>
      <div><strong>Editorial Portraits</strong><span>On-location 35mm and digital</span></div>
    </div>
  </section>
  <section id="inquire" class="tm-inquire">
    <div class="tm-wrap tm-inq-grid">
      <div>
        <h2>Book a Commission</h2>
        <p>Available for Q1–Q2 assignments across Europe and North America. Replies within two business days.</p>
      </div>
      <form class="tm-form">
        <input type="text" placeholder="Your name or publication" />
        <input type="email" placeholder="Email address" />
        <textarea rows="3" placeholder="Project scope, city, and preferred window"></textarea>
        <button type="submit">Send Inquiry</button>
      </form>
    </div>
  </section>
</div>`,
    css: `*{box-sizing:border-box}
body{margin:0;background:#fafaf9;color:#18181b;font-family:'DM Sans',system-ui,sans-serif;line-height:1.55}
.tm-wrap{max-width:1160px;margin:0 auto;padding:0 28px}
.tm-header{border-bottom:1px solid #e7e5e4;background:#fafaf9}
.tm-nav{display:flex;justify-content:space-between;align-items:center;height:68px}
.tm-brand{font-weight:700;font-size:18px;color:#18181b;text-decoration:none;letter-spacing:-0.02em}
.tm-nav-links{display:flex;gap:24px;font-size:14px}
.tm-nav-links a{color:#52525b;text-decoration:none}
.tm-hero{padding:80px 0 56px}
.tm-kicker{font-size:13px;color:#71717a;margin:0 0 16px}
.tm-title{font-size:clamp(32px,5vw,58px);font-weight:600;line-height:1.06;letter-spacing:-0.03em;max-width:820px;margin:0}
.tm-gallery{display:grid;grid-template-columns:repeat(2,1fr);gap:28px;padding-bottom:72px}
.tm-frame{aspect-ratio:4/3;border-radius:4px;display:flex;align-items:flex-end;justify-content:flex-start;padding:20px;font-family:monospace;font-size:13px;color:rgba(255,255,255,0.85)}
.tm-tone-1{background:linear-gradient(135deg,#27272a,#52525b)}
.tm-tone-2{background:linear-gradient(135deg,#57534e,#a8a29e)}
.tm-tone-3{background:linear-gradient(135deg,#1e293b,#475569)}
.tm-tone-4{background:linear-gradient(135deg,#3f3f46,#71717a)}
.tm-meta{display:flex;justify-content:space-between;padding-top:12px;font-size:14px}
.tm-meta span{color:#71717a}
.tm-notes{display:grid;grid-template-columns:1.1fr 0.9fr;gap:48px;padding:56px 28px;border-top:1px solid #e7e5e4}
.tm-quote{margin:0;font-size:20px;line-height:1.45;color:#27272a}
.tm-quote cite{display:block;margin-top:16px;font-size:13px;color:#71717a;font-style:normal}
.tm-services{display:grid;gap:16px}
.tm-services div{display:flex;justify-content:space-between;border-bottom:1px solid #e7e5e4;padding-bottom:12px;font-size:14px;gap:16px}
.tm-services span{color:#71717a;text-align:right}
.tm-inquire{background:#18181b;color:#fafaf9;padding:72px 0}
.tm-inq-grid{display:grid;grid-template-columns:1fr 1fr;gap:48px;align-items:start}
.tm-inquire h2{font-size:32px;margin:0 0 12px;letter-spacing:-0.02em}
.tm-inquire p{color:#a1a1aa;max-width:420px}
.tm-form{display:grid;gap:12px}
.tm-form input,.tm-form textarea{background:#27272a;border:1px solid #3f3f46;color:#fff;padding:12px 14px;border-radius:6px;font-family:inherit;font-size:14px}
.tm-form button{background:#fafaf9;color:#18181b;border:0;padding:12px 20px;border-radius:6px;font-weight:600;cursor:pointer;justify-self:start}
@media(max-width:768px){.tm-gallery,.tm-notes,.tm-inq-grid{grid-template-columns:1fr}}`,
  },
  {
    id: 'tpl-cedar-bakery',
    slug: 'cedar-hearth-bakery',
    name: 'Cedar & Hearth',
    categoryId: 'cat-hospitality',
    categoryName: 'Food & Hospitality',
    audience: 'Bakeries, cafes & neighbourhood kitchens',
    description: 'Warm, structured hospitality layout highlighting the daily bake menu, opening hours, catering inquiries, and newsletter.',
    tags: ['Menu', 'Hours & Location', 'Contact Form', 'Newsletter'],
    accentColor: '#9A3412',
    fontPairing: 'Fraunces + DM Sans',
    source: 'builtin',
    ownerId: null,
    status: 'published',
    createdAt: now,
    updatedAt: now,
    html: `<div class="ch-page">
  <header class="ch-header">
    <div class="ch-wrap ch-nav">
      <span class="ch-brand">Cedar &amp; Hearth</span>
      <nav class="ch-links">
        <a href="#menu">Daily Menu</a>
        <a href="#visit">Visit</a>
        <a href="#news">Newsletter</a>
      </nav>
    </div>
  </header>
  <section class="ch-hero">
    <div class="ch-wrap">
      <p class="ch-kicker">Wood-Fired Sourdough &amp; Morning Pastry · Open Wed – Sun</p>
      <h1 class="ch-h1">Naturally leavened loaves baked before dawn on Maple Street.</h1>
      <a href="#menu" class="ch-btn">See Today's Menu</a>
    </div>
  </section>
  <section id="menu" class="ch-wrap ch-section">
    <h2 class="ch-h2">From the Oven</h2>
    <div class="ch-menu-grid">
      <div class="ch-item"><div><strong>Country Levain</strong><p>48-hour cold ferment, stone-milled wheat</p></div><span>$9</span></div>
      <div class="ch-item"><div><strong>Rosemary Sea Salt Focaccia</strong><p>Extra-virgin olive oil, crisp golden base</p></div><span>$11</span></div>
      <div class="ch-item"><div><strong>Cardamom Knot</strong><p>Laminated brioche, freshly cracked pods</p></div><span>$5.50</span></div>
      <div class="ch-item"><div><strong>Roasted Pear Galette</strong><p>All-butter rye crust, thyme honey</p></div><span>$7</span></div>
      <div class="ch-item"><div><strong>Seeded Spelt Loaf</strong><p>Flax, toasted sunflower, pumpkin seeds</p></div><span>$10.50</span></div>
      <div class="ch-item"><div><strong>Batch Brew Coffee</strong><p>Single-origin light roast, bottomless</p></div><span>$4</span></div>
    </div>
  </section>
  <section id="visit" class="ch-tinted ch-section">
    <div class="ch-wrap ch-visit-grid">
      <div>
        <h2 class="ch-h2">Visit the Bakery</h2>
        <p>218 Maple Street, Seattle, WA</p>
        <p>Wednesday – Friday: 7:00 AM – 3:00 PM<br/>Saturday – Sunday: 7:30 AM – 2:00 PM</p>
      </div>
      <form id="news" class="ch-news">
        <h3>Weekly Bake Note</h3>
        <p>Get Friday's seasonal loaf list straight to your inbox.</p>
        <div class="ch-news-row">
          <input type="email" placeholder="you@example.com" />
          <button type="submit">Subscribe</button>
        </div>
      </form>
    </div>
  </section>
</div>`,
    css: `*{box-sizing:border-box}
body{margin:0;background:#fffbf7;color:#291a12;font-family:'DM Sans',system-ui,sans-serif;line-height:1.55}
.ch-wrap{max-width:1080px;margin:0 auto;padding:0 24px}
.ch-header{border-bottom:1px solid #eadfd4}
.ch-nav{display:flex;justify-content:space-between;align-items:center;height:66px}
.ch-brand{font-weight:700;font-size:20px;color:#431407}
.ch-links{display:flex;gap:24px;font-size:14px}
.ch-links a{color:#6b4634;text-decoration:none}
.ch-hero{padding:80px 0;background:#f7ece1}
.ch-kicker{font-size:13px;color:#9a3412;font-weight:600;margin:0 0 14px}
.ch-h1{font-size:clamp(32px,4.5vw,52px);line-height:1.08;letter-spacing:-0.025em;max-width:740px;margin:0 0 28px;color:#29140a}
.ch-h2{font-size:28px;margin:0 0 28px;color:#29140a}
.ch-btn{display:inline-block;background:#9a3412;color:#fff;padding:12px 22px;border-radius:6px;text-decoration:none;font-weight:600;font-size:14px}
.ch-section{padding:64px 24px}
.ch-menu-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:18px 40px}
.ch-item{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:1px solid #e7d8ca;padding-bottom:14px;gap:16px}
.ch-item p{margin:4px 0 0;font-size:14px;color:#6c5344}
.ch-item span{font-weight:600;color:#9a3412;white-space:nowrap}
.ch-tinted{background:#f5ebe0}
.ch-visit-grid{display:grid;grid-template-columns:1fr 1fr;gap:48px;align-items:center}
.ch-news{background:#fff;border:1px solid #e3d1c1;border-radius:10px;padding:24px}
.ch-news h3{margin:0 0 6px}
.ch-news p{margin:0 0 14px;font-size:14px;color:#6c5344}
.ch-news-row{display:flex;gap:8px;flex-wrap:wrap}
.ch-news-row input{flex:1;min-width:180px;border:1px solid #d5bfa9;border-radius:6px;padding:10px 12px;font-size:14px}
.ch-news-row button{background:#431407;color:#fff;border:0;padding:10px 18px;border-radius:6px;font-weight:600;cursor:pointer}
@media(max-width:768px){.ch-menu-grid,.ch-visit-grid{grid-template-columns:1fr}}`,
  },
  {
    id: 'tpl-fieldnote-saas',
    slug: 'fieldnote-workspace',
    name: 'Fieldnote Launch',
    categoryId: 'cat-saas',
    categoryName: 'SaaS / Startup',
    audience: 'Software founders & product teams',
    description: 'High-clarity software product landing page with feature overview, transparent pricing tiers, testimonials, FAQ, and newsletter.',
    tags: ['Pricing', 'Testimonials', 'FAQ', 'Newsletter', 'Services'],
    accentColor: '#1D4ED8',
    fontPairing: 'Bricolage Grotesque + DM Sans',
    source: 'builtin',
    ownerId: null,
    status: 'published',
    createdAt: now,
    updatedAt: now,
    html: `<div class="fn-page">
  <header class="fn-header">
    <div class="fn-wrap fn-nav">
      <span class="fn-brand">Fieldnote</span>
      <nav class="fn-links">
        <a href="#features">Features</a>
        <a href="#pricing">Pricing</a>
        <a href="#faq">FAQ</a>
        <a href="#signup" class="fn-cta">Start Free</a>
      </nav>
    </div>
  </header>
  <section class="fn-hero">
    <div class="fn-wrap">
      <p class="fn-kicker">Release notes, customer feedback, and specs in one place</p>
      <h1 class="fn-h1">Keep product decisions readable across your entire team.</h1>
      <p class="fn-sub">Fieldnote turns scattered threads and call summaries into structured docs anyone can link to a roadmap item.</p>
      <div class="fn-actions">
        <a href="#signup" class="fn-btn-primary">Create Workspace</a>
        <a href="#pricing" class="fn-btn-ghost">Compare Plans</a>
      </div>
    </div>
  </section>
  <section id="features" class="fn-wrap fn-section">
    <div class="fn-grid-3">
      <div class="fn-feature"><h3>Shared Briefs</h3><p>Write clean specifications with inline decisions, owners, and due dates.</p></div>
      <div class="fn-feature"><h3>Feedback Inbox</h3><p>Tag customer requests directly to active roadmap projects in one click.</p></div>
      <div class="fn-feature"><h3>Weekly Digest</h3><p>Automatically send concise progress summaries to stakeholders every Friday.</p></div>
    </div>
  </section>
  <section id="pricing" class="fn-section fn-surface">
    <div class="fn-wrap">
      <h2 class="fn-h2">Simple Pricing</h2>
      <div class="fn-grid-3">
        <div class="fn-plan">
          <h3>Starter</h3>
          <div class="fn-price">$0<span>/month</span></div>
          <p>For solo builders and early prototypes. Up to 3 active projects.</p>
          <a href="#signup" class="fn-btn-ghost fn-block">Get Started</a>
        </div>
        <div class="fn-plan fn-plan-active">
          <h3>Team</h3>
          <div class="fn-price">$24<span>/seat</span></div>
          <p>For growing product teams. Unlimited projects, feedback tagging, and SSO.</p>
          <a href="#signup" class="fn-btn-primary fn-block">Start 14-Day Trial</a>
        </div>
        <div class="fn-plan">
          <h3>Organization</h3>
          <div class="fn-price">Custom</div>
          <p>Dedicated onboarding, audit logs, and custom data retention terms.</p>
          <a href="#signup" class="fn-btn-ghost fn-block">Talk to Sales</a>
        </div>
      </div>
    </div>
  </section>
  <section id="faq" class="fn-wrap fn-section">
    <h2 class="fn-h2">Frequently Asked Questions</h2>
    <div class="fn-faq">
      <div><h3>Can we export our notes anytime?</h3><p>Yes, export any workspace to clean Markdown or HTML with zero lock-in.</p></div>
      <div><h3>Do guests need paid seats?</h3><p>Read-only stakeholders and external reviewers are always free.</p></div>
    </div>
  </section>
  <section id="signup" class="fn-band">
    <div class="fn-wrap fn-band-inner">
      <div><h2>Try Fieldnote with your team.</h2><p>Launch your first structured roadmap in under five minutes.</p></div>
      <form class="fn-inline-form">
        <input type="email" placeholder="Work email address" />
        <button type="submit">Join Early Access</button>
      </form>
    </div>
  </section>
</div>`,
    css: `*{box-sizing:border-box}
body{margin:0;background:#ffffff;color:#0f172a;font-family:'DM Sans',system-ui,sans-serif;line-height:1.55}
.fn-wrap{max-width:1120px;margin:0 auto;padding:0 24px}
.fn-header{border-bottom:1px solid #e2e8f0}
.fn-nav{display:flex;justify-content:space-between;align-items:center;height:66px;gap:16px}
.fn-brand{font-weight:700;font-size:19px;letter-spacing:-0.02em}
.fn-links{display:flex;align-items:center;gap:24px;font-size:14px}
.fn-links a{color:#475569;text-decoration:none}
.fn-cta{background:#1d4ed8;color:#fff !important;padding:8px 14px;border-radius:6px;font-weight:600}
.fn-hero{padding:84px 0 64px;background:#f8fafc;border-bottom:1px solid #e2e8f0}
.fn-kicker{font-size:13px;font-weight:600;color:#1d4ed8;margin:0 0 12px}
.fn-h1{font-size:clamp(34px,5vw,56px);letter-spacing:-0.03em;line-height:1.06;margin:0 0 18px;max-width:780px}
.fn-h2{font-size:30px;letter-spacing:-0.02em;margin:0 0 28px}
.fn-sub{font-size:18px;color:#475569;max-width:600px;margin:0 0 28px}
.fn-actions{display:flex;gap:12px;flex-wrap:wrap}
.fn-btn-primary{background:#1d4ed8;color:#fff;padding:12px 20px;border-radius:7px;font-weight:600;text-decoration:none;font-size:14px;display:inline-block}
.fn-btn-ghost{background:#fff;color:#0f172a;border:1px solid #cbd5e1;padding:12px 20px;border-radius:7px;font-weight:600;text-decoration:none;font-size:14px;display:inline-block}
.fn-block{display:block;text-align:center;margin-top:20px}
.fn-section{padding:68px 24px}
.fn-surface{background:#f8fafc;border-top:1px solid #e2e8f0;border-bottom:1px solid #e2e8f0}
.fn-grid-3{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}
.fn-feature h3,.fn-plan h3,.fn-faq h3{margin:0 0 8px;font-size:18px}
.fn-feature p,.fn-plan p,.fn-faq p{margin:0;color:#475569;font-size:14px}
.fn-plan{background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:24px}
.fn-plan-active{border-color:#1d4ed8}
.fn-price{font-size:34px;font-weight:700;margin:10px 0;font-variant-numeric:tabular-nums}
.fn-price span{font-size:14px;font-weight:400;color:#64748b;margin-left:4px}
.fn-faq{display:grid;grid-template-columns:1fr 1fr;gap:32px}
.fn-band{background:#0f172a;color:#fff;padding:56px 0}
.fn-band-inner{display:flex;justify-content:space-between;align-items:center;gap:28px;flex-wrap:wrap}
.fn-band p{color:#94a3b8;margin:6px 0 0}
.fn-inline-form{display:flex;gap:8px;flex-wrap:wrap}
.fn-inline-form input{padding:11px 14px;border-radius:6px;border:1px solid #334155;background:#1e293b;color:#fff;min-width:240px;font-size:14px}
.fn-inline-form button{background:#3b82f6;color:#fff;border:0;padding:11px 18px;border-radius:6px;font-weight:600;cursor:pointer}
@media(max-width:768px){.fn-grid-3,.fn-faq{grid-template-columns:1fr}}`,
  },
  {
    id: 'tpl-devon-dev',
    slug: 'devon-park-developer',
    name: 'Devon Park Dev',
    categoryId: 'cat-student',
    categoryName: 'Student / Developer',
    audience: 'Students, software engineers & prototypers',
    description: 'Clean single-page developer portfolio with project case studies, technical stack summary, writing index, and contact link.',
    tags: ['Portfolio Grid', 'Case Studies', 'Contact Form', 'Newsletter'],
    accentColor: '#111827',
    fontPairing: 'Bricolage Grotesque + JetBrains Mono',
    source: 'builtin',
    ownerId: null,
    status: 'published',
    createdAt: now,
    updatedAt: now,
    html: `<div class="dp-page">
  <div class="dp-wrap">
    <header class="dp-header">
      <strong>Devon Park</strong>
      <nav>
        <a href="#projects">Projects</a>
        <a href="#stack">Skills</a>
        <a href="#contact">Contact</a>
      </nav>
    </header>
    <section class="dp-hero">
      <p class="dp-mono">Computer Science Senior · Full-Stack Systems</p>
      <h1>I build fast web tools, compilers, and accessible interfaces.</h1>
      <p class="dp-lead">Currently looking for 2027 graduate software engineering roles. Previously interned on developer tooling and real-time analytics pipelines.</p>
    </section>
    <section id="projects" class="dp-section">
      <h2>Selected Projects</h2>
      <div class="dp-list">
        <article class="dp-project">
          <div>
            <h3>QueryTrace</h3>
            <p>Visual SQL execution plan explorer built with TypeScript, React, and PostgreSQL.</p>
          </div>
          <span class="dp-mono">2026</span>
        </article>
        <article class="dp-project">
          <div>
            <h3>Campus Transit Live</h3>
            <p>GTFS real-time arrival map serving 2,400 weekly student commuters.</p>
          </div>
          <span class="dp-mono">2025</span>
        </article>
        <article class="dp-project">
          <div>
            <h3>TinyKV</h3>
            <p>Embedded log-structured merge-tree key-value store implemented in Rust.</p>
          </div>
          <span class="dp-mono">2025</span>
        </article>
      </div>
    </section>
    <section id="stack" class="dp-section dp-grid">
      <div>
        <h2>Core Stack</h2>
        <p class="dp-mono">TypeScript · React · Node.js · PostgreSQL · Rust · Docker</p>
      </div>
      <div id="contact">
        <h2>Get in Touch</h2>
        <p>Email: devon.park@university.example<br/>GitHub: github.com/devonpark</p>
      </div>
    </section>
  </div>
</div>`,
    css: `*{box-sizing:border-box}
body{margin:0;background:#ffffff;color:#111827;font-family:'DM Sans',system-ui,sans-serif;line-height:1.6}
.dp-wrap{max-width:860px;margin:0 auto;padding:0 24px 72px}
.dp-header{display:flex;justify-content:space-between;align-items:center;height:72px;border-bottom:1px solid #e5e7eb}
.dp-header nav{display:flex;gap:22px;font-size:14px}
.dp-header a{color:#4b5563;text-decoration:none}
.dp-hero{padding:68px 0 48px;border-bottom:1px solid #e5e7eb}
.dp-hero h1{font-size:clamp(30px,4.5vw,46px);line-height:1.1;letter-spacing:-0.03em;margin:10px 0 16px}
.dp-lead{color:#4b5563;font-size:17px;max-width:620px;margin:0}
.dp-mono{font-family:'JetBrains Mono',monospace;font-size:12px;color:#6b7280}
.dp-section{padding:44px 0;border-bottom:1px solid #e5e7eb}
.dp-section h2{font-size:20px;margin:0 0 20px;letter-spacing:-0.015em}
.dp-project{display:flex;justify-content:space-between;align-items:flex-start;padding:18px 0;border-top:1px solid #f3f4f6;gap:24px}
.dp-project h3{margin:0 0 4px;font-size:17px}
.dp-project p{margin:0;color:#4b5563;font-size:14px}
.dp-grid{display:grid;grid-template-columns:1fr 1fr;gap:32px;border-bottom:0}
@media(max-width:640px){.dp-grid{grid-template-columns:1fr}}`,
  },
  {
    id: 'tpl-kestrel-brand',
    slug: 'kestrel-brand-studio',
    name: 'Kestrel Agency',
    categoryId: 'cat-creative',
    categoryName: 'Freelancer / Creative',
    audience: 'Design studios, agencies & consultants',
    description: 'Confident creative studio showcase pairing bold editorial typography with services, case studies, team, and FAQ.',
    tags: ['Portfolio Grid', 'Services', 'Case Studies', 'Team', 'FAQ', 'Contact Form'],
    accentColor: '#0F172A',
    fontPairing: 'Bricolage Grotesque + DM Sans',
    source: 'builtin',
    ownerId: null,
    status: 'published',
    createdAt: now,
    updatedAt: now,
    html: `<div class="kb-page">
  <header class="kb-header">
    <div class="kb-wrap kb-nav">
      <strong>Kestrel Studio</strong>
      <nav>
        <a href="#work">Work</a>
        <a href="#services">Services</a>
        <a href="#contact">Start Project</a>
      </nav>
    </div>
  </header>
  <section class="kb-hero">
    <div class="kb-wrap">
      <h1>Identity systems and websites built for growing independent brands.</h1>
      <p>Strategy, art direction, and production web engineering from a senior team of four.</p>
      <a href="#contact" class="kb-btn">Book a Discovery Call</a>
    </div>
  </section>
  <section id="services" class="kb-wrap kb-section">
    <h2>Capabilities</h2>
    <div class="kb-grid-2">
      <div class="kb-card"><span>01</span><h3>Brand Identity</h3><p>Wordmarks, typography systems, color palettes, and usable guidelines.</p></div>
      <div class="kb-card"><span>02</span><h3>Web Design &amp; Build</h3><p>Responsive marketing sites engineered for speed and clarity.</p></div>
      <div class="kb-card"><span>03</span><h3>Design Systems</h3><p>Reusable component libraries that keep product teams consistent.</p></div>
      <div class="kb-card"><span>04</span><h3>Launch Campaigns</h3><p>Editorial landing pages and assets ready for product announcements.</p></div>
    </div>
  </section>
  <section id="work" class="kb-dark">
    <div class="kb-wrap kb-section">
      <h2>Recent Case Studies</h2>
      <div class="kb-grid-2">
        <div class="kb-case"><strong>Meridian Audio</strong><p>+64% direct studio inquiries within 90 days of relaunch.</p></div>
        <div class="kb-case"><strong>Harbor Roasters</strong><p>Unified wholesale catalog and retail site across 14 cafes.</p></div>
      </div>
    </div>
  </section>
  <section id="contact" class="kb-wrap kb-section">
    <h2>Tell us about your project</h2>
    <p>Booking Q2 engagements. Email studio@kestrel.example to reserve a 30-minute intro.</p>
  </section>
</div>`,
    css: `*{box-sizing:border-box}
body{margin:0;background:#fff;color:#0f172a;font-family:'DM Sans',system-ui,sans-serif;line-height:1.55}
.kb-wrap{max-width:1120px;margin:0 auto;padding:0 24px}
.kb-header{border-bottom:1px solid #e2e8f0}
.kb-nav{display:flex;justify-content:space-between;align-items:center;height:68px}
.kb-nav nav{display:flex;gap:24px;font-size:14px}
.kb-nav a{color:#475569;text-decoration:none}
.kb-hero{padding:92px 0 72px}
.kb-hero h1{font-size:clamp(34px,5.2vw,60px);line-height:1.05;letter-spacing:-0.03em;max-width:860px;margin:0 0 20px}
.kb-hero p{font-size:18px;color:#475569;margin:0 0 28px}
.kb-btn{display:inline-block;background:#0f172a;color:#fff;padding:13px 24px;border-radius:6px;text-decoration:none;font-weight:600;font-size:14px}
.kb-section{padding:64px 24px}
.kb-section h2{font-size:28px;margin:0 0 28px;letter-spacing:-0.02em}
.kb-grid-2{display:grid;grid-template-columns:repeat(2,1fr);gap:24px}
.kb-card{border:1px solid #e2e8f0;border-radius:10px;padding:24px}
.kb-card span{font-family:monospace;font-size:12px;color:#64748b}
.kb-card h3{margin:8px 0 6px;font-size:20px}
.kb-card p{margin:0;color:#475569;font-size:14px}
.kb-dark{background:#0f172a;color:#f8fafc}
.kb-case{border-top:1px solid #334155;padding-top:20px}
.kb-case p{color:#94a3b8;margin:8px 0 0}
@media(max-width:768px){.kb-grid-2{grid-template-columns:1fr}}`,
  },
  {
    id: 'tpl-civic-summit',
    slug: 'civic-design-summit',
    name: 'Civic Summit',
    categoryId: 'cat-events',
    categoryName: 'Events & Community',
    audience: 'Conferences, workshops & meetups',
    description: 'Event microsite with full day schedule, speaker lineup, ticket pricing tiers, RSVP booking, and venue FAQ.',
    tags: ['Schedule', 'Team', 'Pricing', 'Booking', 'FAQ', 'Hours & Location'],
    accentColor: '#B45309',
    fontPairing: 'Bricolage Grotesque + DM Sans',
    source: 'builtin',
    ownerId: null,
    status: 'published',
    createdAt: now,
    updatedAt: now,
    html: `<div class="cs-page">
  <header class="cs-header">
    <div class="cs-wrap cs-nav">
      <strong>Civic Summit 2027</strong>
      <nav>
        <a href="#schedule">Schedule</a>
        <a href="#tickets">Tickets</a>
        <a href="#venue">Venue</a>
      </nav>
    </div>
  </header>
  <section class="cs-hero">
    <div class="cs-wrap">
      <p class="cs-kicker">May 14–15, 2027 · Town Hall Auditorium, Chicago</p>
      <h1>A two-day gathering on accessible civic software and public design.</h1>
      <a href="#tickets" class="cs-btn">Reserve Your Seat</a>
    </div>
  </section>
  <section id="schedule" class="cs-wrap cs-section">
    <h2>Program Schedule</h2>
    <div class="cs-rows">
      <div class="cs-row"><span>09:30</span><div><strong>Opening Keynote: Designing for Public Trust</strong><p>Maya Osei, Civic Labs</p></div></div>
      <div class="cs-row"><span>11:00</span><div><strong>Accessible Forms at Scale</strong><p>Tomasz Kowalski, GovUX Group</p></div></div>
      <div class="cs-row"><span>14:00</span><div><strong>Workshop: Rapid Prototyping with Open Data</strong><p>Studio Room B</p></div></div>
      <div class="cs-row"><span>16:30</span><div><strong>Closing Panel: Municipal AI &amp; Privacy</strong><p>Main Hall</p></div></div>
    </div>
  </section>
  <section id="tickets" class="cs-tinted">
    <div class="cs-wrap cs-section">
      <h2>Registration</h2>
      <div class="cs-grid-3">
        <div class="cs-ticket"><h3>Student</h3><div class="cs-price">$35</div><p>Full two-day pass with valid student ID.</p></div>
        <div class="cs-ticket"><h3>Standard</h3><div class="cs-price">$145</div><p>All sessions, workshops, and lunch included.</p></div>
        <div class="cs-ticket"><h3>Team of 4</h3><div class="cs-price">$480</div><p>Four reserved passes for agencies or city departments.</p></div>
      </div>
    </div>
  </section>
  <section id="venue" class="cs-wrap cs-section">
    <h2>Venue &amp; Access</h2>
    <p>Town Hall Auditorium, 640 W Adams St, Chicago. Wheelchair-accessible entrances, live captioning in all halls, and transit access two blocks away.</p>
  </section>
</div>`,
    css: `*{box-sizing:border-box}
body{margin:0;background:#fff;color:#1c1917;font-family:'DM Sans',system-ui,sans-serif;line-height:1.55}
.cs-wrap{max-width:1060px;margin:0 auto;padding:0 24px}
.cs-header{border-bottom:1px solid #e7e5e4}
.cs-nav{display:flex;justify-content:space-between;align-items:center;height:66px}
.cs-nav nav{display:flex;gap:22px;font-size:14px}
.cs-nav a{color:#57534e;text-decoration:none}
.cs-hero{padding:80px 0;background:#fef3c7}
.cs-kicker{font-size:13px;font-weight:600;color:#92400e;margin:0 0 14px}
.cs-hero h1{font-size:clamp(32px,4.8vw,52px);line-height:1.08;letter-spacing:-0.025em;max-width:780px;margin:0 0 28px}
.cs-btn{display:inline-block;background:#b45309;color:#fff;padding:12px 22px;border-radius:6px;text-decoration:none;font-weight:600;font-size:14px}
.cs-section{padding:64px 24px}
.cs-section h2{font-size:28px;margin:0 0 24px}
.cs-row{display:grid;grid-template-columns:80px 1fr;gap:20px;padding:16px 0;border-bottom:1px solid #e7e5e4}
.cs-row span{font-family:monospace;font-weight:600;color:#b45309}
.cs-row p{margin:4px 0 0;font-size:14px;color:#57534e}
.cs-tinted{background:#fafaf9;border-top:1px solid #e7e5e4;border-bottom:1px solid #e7e5e4}
.cs-grid-3{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
.cs-ticket{background:#fff;border:1px solid #e7e5e4;border-radius:10px;padding:24px}
.cs-price{font-size:32px;font-weight:700;margin:8px 0;font-variant-numeric:tabular-nums}
.cs-ticket p{margin:0;color:#57534e;font-size:14px}
@media(max-width:768px){.cs-grid-3{grid-template-columns:1fr}}`,
  },
  {
    id: 'tpl-halstead-advisory',
    slug: 'halstead-advisory',
    name: 'Halstead Advisory',
    categoryId: 'cat-small-biz',
    categoryName: 'Small Business',
    audience: 'Accountants, lawyers & business consultants',
    description: 'Clean professional services firm template built around service clarity, team expertise, client testimonials, and consultation booking.',
    tags: ['Services', 'Booking', 'Contact Form', 'Team', 'Testimonials', 'Hours & Location'],
    accentColor: '#1E3A5F',
    fontPairing: 'DM Sans + Source Serif 4',
    source: 'builtin',
    ownerId: null,
    status: 'published',
    createdAt: now,
    updatedAt: now,
    html: `<div class="ha-page">
  <header class="ha-header">
    <div class="ha-wrap ha-nav">
      <strong>Halstead Advisory</strong>
      <nav>
        <a href="#practice">Practice Areas</a>
        <a href="#about">About</a>
        <a href="#book">Consultation</a>
      </nav>
    </div>
  </header>
  <section class="ha-hero">
    <div class="ha-wrap">
      <p class="ha-kicker">Independent Financial &amp; Operations Advisory</p>
      <h1>Straightforward financial guidance for owner-led businesses.</h1>
      <p>Quarterly planning, tax preparation, and cash-flow clarity without unnecessary jargon.</p>
      <a href="#book" class="ha-btn">Schedule a Consultation</a>
    </div>
  </section>
  <section id="practice" class="ha-wrap ha-section">
    <h2>Practice Areas</h2>
    <div class="ha-grid-3">
      <div class="ha-card"><h3>Tax Strategy</h3><p>Year-round filing, compliance, and entity structure reviews.</p></div>
      <div class="ha-card"><h3>Fractional CFO</h3><p>Board-ready monthly reporting, forecasting, and hiring models.</p></div>
      <div class="ha-card"><h3>Bookkeeping</h3><p>Clean ledgers closed by the fifth business day each month.</p></div>
    </div>
  </section>
  <section id="about" class="ha-tinted">
    <div class="ha-wrap ha-section">
      <blockquote>"Halstead turned our scattered spreadsheets into a calm monthly cadence we actually trust." — Graham Holt, Founder at Northshore Marine</blockquote>
    </div>
  </section>
  <section id="book" class="ha-wrap ha-section">
    <h2>Book a 20-Minute Intro</h2>
    <p>Boston office: 120 High Street, Floor 8 · Mon–Fri, 9:00 AM – 5:30 PM · advisory@halstead.example</p>
  </section>
</div>`,
    css: `*{box-sizing:border-box}
body{margin:0;background:#fff;color:#111827;font-family:'DM Sans',system-ui,sans-serif;line-height:1.6}
.ha-wrap{max-width:1100px;margin:0 auto;padding:0 24px}
.ha-header{border-bottom:1px solid #e2e8f0}
.ha-nav{display:flex;justify-content:space-between;align-items:center;height:68px}
.ha-nav nav{display:flex;gap:24px;font-size:14px}
.ha-nav a{color:#475569;text-decoration:none}
.ha-hero{padding:84px 0;background:#f1f5f9}
.ha-kicker{font-size:13px;font-weight:600;color:#1e3a5f;margin:0 0 12px}
.ha-hero h1{font-size:clamp(32px,4.5vw,52px);line-height:1.08;letter-spacing:-0.025em;max-width:760px;margin:0 0 18px}
.ha-hero p{font-size:17px;color:#475569;max-width:560px;margin:0 0 28px}
.ha-btn{display:inline-block;background:#1e3a5f;color:#fff;padding:12px 22px;border-radius:6px;text-decoration:none;font-weight:600;font-size:14px}
.ha-section{padding:64px 24px}
.ha-section h2{font-size:28px;margin:0 0 24px}
.ha-grid-3{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}
.ha-card{border:1px solid #e2e8f0;border-radius:8px;padding:24px}
.ha-card h3{margin:0 0 8px}
.ha-card p{margin:0;color:#475569;font-size:14px}
.ha-tinted{background:#f8fafc;border-top:1px solid #e2e8f0;border-bottom:1px solid #e2e8f0}
blockquote{margin:0;font-size:22px;max-width:760px;color:#1e293b}
@media(max-width:768px){.ha-grid-3{grid-template-columns:1fr}}`,
  },
  ...SEED_TEMPLATES_EXTRA_A,
  ...SEED_TEMPLATES_EXTRA_B,
  ...SEED_TEMPLATES_REPOS,
  ...SEED_TEMPLATES_NOVPIX,
  ...SEED_TEMPLATES_SWEBSY,
];
