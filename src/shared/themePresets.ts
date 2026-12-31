import type { ThemePreset } from './types.ts';

export const FONT_OPTIONS = [
  'Bricolage Grotesque',
  'DM Sans',
  'Inter',
  'Plus Jakarta Sans',
  'Space Grotesk',
  'Outfit',
  'Playfair Display',
  'Fraunces',
  'Cormorant Garamond',
  'DM Serif Display',
  'Source Serif 4',
  'JetBrains Mono',
] as const;

export interface PageTemplateSpec {
  title: string;
  slug: string;
  description: string;
  html: (brand: string) => string;
}

const wrap = (inner: string, maxW = 1040) =>
  `<section class="bs-inherited-section" style="padding:72px 24px;color:var(--bs-ink,#111318);font-family:var(--bs-font-body,inherit);"><div style="max-width:${maxW}px;margin:0 auto;">${inner}</div></section>`;

const kicker = (text: string) =>
  `<p data-bs-brand-accent="true" style="font-size:13px;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;color:var(--bs-primary,#1D4ED8);margin:0 0 10px;">${text}</p>`;

const heading = (text: string) =>
  `<h1 style="font-size:clamp(32px,4.5vw,46px);line-height:1.1;margin:0 0 14px;color:var(--bs-ink,#111318);font-family:var(--bs-font-heading,inherit);">${text}</h1>`;

const lead = (text: string) =>
  `<p style="font-size:17px;line-height:1.65;color:var(--bs-muted,#525866);max-width:660px;margin:0 0 40px;">${text}</p>`;

const cardGrid = (items: Array<{ meta?: string; title: string; body: string; foot?: string }>, minW = 250) =>
  `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(${minW}px,1fr));gap:20px;">${items
    .map(
      (item) => `<article style="padding:26px;background:var(--bs-card,rgba(128,128,128,0.06));border:1px solid var(--bs-border,rgba(128,128,128,0.22));border-radius:12px;">
  ${item.meta ? `<div style="font-size:12px;font-weight:600;color:var(--bs-primary,#1D4ED8);margin:0 0 8px;">${item.meta}</div>` : ''}
  <h3 style="margin:0 0 8px;font-size:19px;line-height:1.25;color:var(--bs-ink,#111318);font-family:var(--bs-font-heading,inherit);">${item.title}</h3>
  <p style="margin:0${item.foot ? ' 0 16px' : ''};color:var(--bs-muted,#525866);font-size:14px;line-height:1.6;">${item.body}</p>
  ${item.foot ? `<strong style="color:var(--bs-primary,#1D4ED8);font-size:14px;">${item.foot}</strong>` : ''}
</article>`,
    )
    .join('')}</div>`;

const rowList = (groups: Array<{ heading: string; rows: Array<{ title: string; desc: string; right: string }> }>) =>
  groups
    .map(
      (g) => `<div style="margin-bottom:36px;">
  <h2 style="font-size:22px;margin:0 0 16px;padding-bottom:10px;border-bottom:1px solid var(--bs-border,rgba(128,128,128,0.22));color:var(--bs-ink,#111318);font-family:var(--bs-font-heading,inherit);">${g.heading}</h2>
  <div style="display:grid;gap:18px;">${g.rows
    .map(
      (r) => `<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:16px;padding-bottom:14px;border-bottom:1px solid var(--bs-border,rgba(128,128,128,0.12));">
    <div><strong style="color:var(--bs-ink,#111318);font-size:15px;">${r.title}</strong><p style="margin:4px 0 0;font-size:14px;color:var(--bs-muted,#525866);line-height:1.5;">${r.desc}</p></div>
    <strong style="color:var(--bs-primary,#1D4ED8);font-size:14px;white-space:nowrap;">${r.right}</strong>
  </div>`,
    )
    .join('')}</div>
</div>`,
    )
    .join('');

const formSection = (title: string, subtitle: string, details: Array<[string, string]>, buttonLabel: string, fields: string[]) =>
  wrap(
    `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:40px;align-items:start;">
  <div>
    ${kicker(title)}
    ${heading(title)}
    ${lead(subtitle)}
    <div style="display:grid;gap:10px;font-size:14px;color:var(--bs-ink,#111318);">${details
      .map(([k, v]) => `<p style="margin:0;"><strong>${k}:</strong> <span style="color:var(--bs-muted,#525866);">${v}</span></p>`)
      .join('')}</div>
  </div>
  <form style="display:grid;gap:12px;padding:28px;background:var(--bs-card,rgba(128,128,128,0.06));border:1px solid var(--bs-border,rgba(128,128,128,0.22));border-radius:12px;">
    ${fields
      .map((f) =>
        f.toLowerCase().includes('message') || f.toLowerCase().includes('details') || f.toLowerCase().includes('notes')
          ? `<textarea rows="4" placeholder="${f}" style="padding:11px 14px;background:transparent;color:var(--bs-ink,#111318);border:1px solid var(--bs-border,rgba(128,128,128,0.32));border-radius:8px;font-size:14px;font-family:inherit;"></textarea>`
          : `<input type="${f.toLowerCase().includes('email') ? 'email' : f.toLowerCase().includes('date') ? 'date' : 'text'}" placeholder="${f}" style="padding:11px 14px;background:transparent;color:var(--bs-ink,#111318);border:1px solid var(--bs-border,rgba(128,128,128,0.32));border-radius:8px;font-size:14px;font-family:inherit;" />`,
      )
      .join('')}
    <button type="submit" class="bs-btn-primary" style="padding:12px 20px;border:0;border-radius:8px;background:var(--bs-primary,#1D4ED8);color:var(--bs-on-primary,#FFFFFF);font-weight:600;font-size:14px;cursor:pointer;">${buttonLabel}</button>
  </form>
</div>`,
    980,
  );

const faqSection = (brand: string, subtitle: string, items: Array<[string, string]>) =>
  wrap(
    `${kicker('FAQ')}${heading('Frequently asked questions')}${lead(subtitle.replaceAll('{brand}', brand))}<div style="display:grid;gap:14px;">${items
      .map(
        ([q, a]) => `<article style="padding:22px;background:var(--bs-card,rgba(128,128,128,0.06));border:1px solid var(--bs-border,rgba(128,128,128,0.22));border-radius:10px;">
  <h3 style="margin:0 0 6px;font-size:17px;color:var(--bs-ink,#111318);font-family:var(--bs-font-heading,inherit);">${q}</h3>
  <p style="margin:0;color:var(--bs-muted,#525866);font-size:14px;line-height:1.6;">${a}</p>
</article>`,
      )
      .join('')}</div>`,
    840,
  );

export const PAGE_TEMPLATES: PageTemplateSpec[] = [
  {
    title: 'About',
    slug: 'about',
    description: 'Story, mission, and team highlights.',
    html: (brand) =>
      wrap(
        `${kicker('About')}${heading(`Built to make ${brand} easy to trust and work with.`)}${lead('Share your origin story, values, and what makes your approach different from everyone else in your field.')}${cardGrid([
          { title: 'Clarity First', body: 'Straightforward communication and transparent timelines on every project.' },
          { title: 'Crafted Details', body: 'Thoughtful execution designed to last well beyond launch day.' },
          { title: 'Real Results', body: 'Focused on outcomes that actually help your audience and business grow.' },
        ])}`,
      ),
  },
  {
    title: 'Services',
    slug: 'services',
    description: 'Offerings grid with pricing callout.',
    html: (brand) =>
      wrap(
        `${kicker('Services')}${heading('What we offer')}${lead(`Explore how ${brand} can support your next milestone.`)}${cardGrid([
          { meta: '01', title: 'Discovery & Strategy', body: 'Define goals, scope, and priorities before investing in build time.', foot: 'Starting at $600' },
          { meta: '02', title: 'Core Delivery', body: 'End-to-end execution with weekly check-ins and review checkpoints.', foot: 'Starting at $1,800' },
          { meta: '03', title: 'Ongoing Support', body: 'Dedicated monthly improvements, updates, and priority help.', foot: '$450 / month' },
        ])}`,
      ),
  },
  {
    title: 'Pricing',
    slug: 'pricing',
    description: 'Three-tier pricing comparison.',
    html: (brand) =>
      wrap(
        `${kicker('Pricing')}${heading('Simple, transparent plans')}${lead(`Choose the right level of support from ${brand}. Upgrade or pause anytime.`)}${cardGrid([
          { meta: 'Starter', title: '$29 / month', body: 'Essential features and email support for individuals and small teams.', foot: 'Get Started' },
          { meta: 'Growth', title: '$79 / month', body: 'Full capabilities, collaboration tools, and priority response times.', foot: 'Most Popular' },
          { meta: 'Enterprise', title: 'Custom', body: 'Dedicated onboarding, custom SLA, and tailored security reviews.', foot: 'Talk to Sales' },
        ])}`,
      ),
  },
  {
    title: 'Contact',
    slug: 'contact',
    description: 'Inquiry form, email, and hours.',
    html: (brand) =>
      formSection(
        'Get in touch',
        `Have a question or ready to work with ${brand}? Send a note and we will reply within one business day.`,
        [
          ['Email', 'hello@yourbrand.example'],
          ['Hours', 'Mon–Fri, 9:00 AM – 6:00 PM'],
          ['Location', '240 Market Street, Suite 4B'],
        ],
        'Send Message',
        ['Full name', 'Email address', 'How can we help? (message)'],
      ),
  },
  {
    title: 'FAQ',
    slug: 'faq',
    description: 'Common questions & answers layout.',
    html: (brand) =>
      faqSection(brand, 'Quick answers before you get started with {brand}.', [
        ['How quickly do you respond?', 'Most inquiries receive a reply within one business day.'],
        ['Can we customize a package?', 'Yes — share your timeline and scope and we will tailor an estimate.'],
        ['Do you offer ongoing updates?', 'Every client can add monthly support after launch with no long-term lock-in.'],
      ]),
  },
];

export const SUGGESTED_PAGES_BY_AREA: Record<string, PageTemplateSpec[]> = {
  'Small Business': [
    PAGE_TEMPLATES[1], // Services
    PAGE_TEMPLATES[0], // About
    PAGE_TEMPLATES[2], // Pricing
    {
      title: 'Testimonials',
      slug: 'testimonials',
      description: 'Customer reviews and local proof.',
      html: (brand) =>
        wrap(
          `${kicker('Reviews')}${heading(`Trusted by ${brand} customers`)}${lead('Real feedback from clients who chose us for dependable service.')}${cardGrid([
            { meta: '5 / 5 Rating', title: '“Fast, honest, and easy to book.”', body: 'They explained every option clearly and finished ahead of schedule.', foot: 'Jordan R. · Homeowner' },
            { meta: '5 / 5 Rating', title: '“Our go-to team for two years.”', body: 'Consistent quality and responsive communication every single visit.', foot: 'Priya M. · Operations Lead' },
            { meta: '5 / 5 Rating', title: '“Zero surprises on the invoice.”', body: 'Upfront pricing and attentive follow-through from start to finish.', foot: 'David K. · Business Owner' },
          ])}`,
        ),
    },
    PAGE_TEMPLATES[4], // FAQ
    PAGE_TEMPLATES[3], // Contact
  ],
  'Freelancer / Creative': [
    {
      title: 'Work',
      slug: 'work',
      description: 'Selected client projects showcase.',
      html: (brand) =>
        wrap(
          `${kicker('Selected Work')}${heading(`Projects by ${brand}`)}${lead('A focused archive of identity systems, web launches, and creative direction.')}${cardGrid([
            { meta: 'Brand & Web · 2026', title: 'Alder Roasters', body: 'Refreshed packaging, digital flagship, and direct-to-consumer subscription flow.', foot: 'View Case Study →' },
            { meta: 'Product Design · 2026', title: 'Kestrel Pay', body: 'Streamlined onboarding and dashboard design for independent studios.', foot: 'View Case Study →' },
            { meta: 'Art Direction · 2025', title: 'Solstice Journal', body: 'Editorial typography system and seasonal campaign photography direction.', foot: 'View Case Study →' },
          ])}`,
        ),
    },
    PAGE_TEMPLATES[1], // Services
    {
      title: 'Case Study',
      slug: 'case-study',
      description: 'Challenge, process, and outcomes.',
      html: (brand) =>
        wrap(
          `${kicker('Case Study')}${heading('Client Project Title')}${lead(`How ${brand} turned a complex brief into a clear, measurable launch.`)}${cardGrid([
            { meta: '01 · Challenge', title: 'What needed fixing', body: 'Summarize the core bottleneck, audience pain point, and business goal at kickoff.' },
            { meta: '02 · Approach', title: 'How we solved it', body: 'Outline research, prototypes, visual direction, and engineering decisions.' },
            { meta: '03 · Outcome', title: 'What changed', body: 'Highlight conversion lift, faster turnaround, or qualitative client feedback.', foot: '+42% Inquiries' },
          ])}`,
        ),
    },
    PAGE_TEMPLATES[0], // About
    {
      title: 'Process',
      slug: 'process',
      description: 'Step-by-step collaboration flow.',
      html: (brand) =>
        wrap(
          `${kicker('Process')}${heading(`How ${brand} works`)}${lead('A calm, predictable rhythm from first call through final handoff.')}${rowList([
            {
              heading: 'Four clear stages',
              rows: [
                { title: '1. Kickoff & Discovery', desc: 'Align on goals, audience, references, and milestones.', right: 'Week 1' },
                { title: '2. Concept Direction', desc: 'Review visual language, layouts, and copy structure.', right: 'Week 2' },
                { title: '3. Build & Refine', desc: 'Turn approved concepts into responsive, production-ready work.', right: 'Weeks 3–4' },
                { title: '4. Launch & Handoff', desc: 'QA across devices, publish live, and share editable assets.', right: 'Week 5' },
              ],
            },
          ])}`,
          880,
        ),
    },
    PAGE_TEMPLATES[3], // Contact
  ],
  'Portfolio & Photography': [
    {
      title: 'Galleries',
      slug: 'galleries',
      description: 'Curated photo series index.',
      html: (brand) =>
        wrap(
          `${kicker('Galleries')}${heading(`${brand} Collections`)}${lead('Browse recent editorial commissions, portraits, and personal photo essays.')}${cardGrid([
            { meta: '24 Frames', title: 'Coastal Light', body: 'Natural-light portraits photographed along the northern shoreline at dawn.', foot: 'Open Series →' },
            { meta: '18 Frames', title: 'Quiet Interiors', body: 'Architectural studies exploring timber, daylight, and lived-in spaces.', foot: 'Open Series →' },
            { meta: '32 Frames', title: 'Weekend Celebrations', body: 'Documentary coverage of candid moments, gatherings, and live music.', foot: 'Open Series →' },
          ])}`,
        ),
    },
    {
      title: 'Packages',
      slug: 'packages',
      description: 'Session rates and deliverables.',
      html: (brand) =>
        wrap(
          `${kicker('Rates')}${heading('Session Packages')}${lead(`Straightforward commissions and turnaround windows with ${brand}.`)}${cardGrid([
            { meta: 'Half Day', title: 'Portrait Session', body: '2 hours on location, 30 edited high-resolution photos, private gallery.', foot: '$450' },
            { meta: 'Full Day', title: 'Editorial / Brand', body: 'Full-day coverage, creative planning call, 80+ retouched deliverables.', foot: '$1,250' },
            { meta: 'Multi-Day', title: 'Events & Weddings', body: 'Documentary coverage, preview set within 72 hours, archival print box.', foot: 'From $2,400' },
          ])}`,
        ),
    },
    PAGE_TEMPLATES[0], // About
    {
      title: 'Prints & Licensing',
      slug: 'prints',
      description: 'Archival editions and usage rights.',
      html: (brand) =>
        wrap(
          `${kicker('Prints & Licensing')}${heading('Fine art editions & commercial rights')}${lead(`Order signed archival prints or license existing imagery from ${brand}.`)}${rowList([
            {
              heading: 'Archival Editions',
              rows: [
                { title: '12 × 18" Cotton Rag Print', desc: 'Museum-grade pigment print, edition of 25, signed on verso.', right: '$180' },
                { title: '20 × 30" Gallery Print', desc: 'Hand-inspected exhibition size shipped flat worldwide.', right: '$340' },
                { title: 'Commercial Web License', desc: 'Single-brand digital usage rights across site and social.', right: 'From $250' },
              ],
            },
          ])}`,
          860,
        ),
    },
    {
      title: 'Client Proofing',
      slug: 'proofing',
      description: 'Private gallery delivery guide.',
      html: (brand) =>
        faqSection(brand, 'Everything clients need to view, favorite, and download final frames from {brand}.', [
          ['How long until proofs are ready?', 'Preview highlights arrive within 72 hours, with full galleries delivered in 2 weeks.'],
          ['Can I download print-resolution files?', 'Yes — both web-ready and high-resolution print folders are included.'],
          ['How long do galleries stay online?', 'Private links remain active for 12 months with optional archival renewal.'],
        ]),
    },
    {
      title: 'Booking',
      slug: 'booking',
      description: 'Date inquiry and shoot details.',
      html: (brand) =>
        formSection(
          'Book a shoot',
          `Check availability and tell ${brand} about your date, location, and creative goals.`,
          [
            ['Email', 'bookings@yourbrand.example'],
            ['Studio Base', 'Available locally & for travel'],
            ['Turnaround', '2 weeks standard'],
          ],
          'Request Date',
          ['Your name', 'Email address', 'Preferred date', 'Shoot location & project details'],
        ),
    },
  ],
  'SaaS / Startup': [
    {
      title: 'Features',
      slug: 'features',
      description: 'Product capabilities breakdown.',
      html: (brand) =>
        wrap(
          `${kicker('Product')}${heading(`Everything your team needs in ${brand}`)}${lead('Replace scattered spreadsheets and status threads with one fast, reliable workspace.')}${cardGrid([
            { meta: 'Core', title: 'Real-Time Sync', body: 'Updates appear instantly across teammates with full version history.' },
            { meta: 'Automation', title: 'Smart Workflows', body: 'Trigger approvals, alerts, and handoffs without manual follow-ups.' },
            { meta: 'Control', title: 'Role Permissions', body: 'Keep sensitive data scoped to admins, builders, and guests.' },
          ])}`,
        ),
    },
    PAGE_TEMPLATES[2], // Pricing
    {
      title: 'Customers',
      slug: 'customers',
      description: 'Customer stories and outcomes.',
      html: (brand) =>
        wrap(
          `${kicker('Customers')}${heading(`Teams shipping faster with ${brand}`)}${lead('See how growing companies cut busywork and stay aligned.')}${cardGrid([
            { meta: '3.2× faster', title: 'Northwind Labs', body: 'Cut weekly reporting prep from six hours down to twenty minutes.', foot: 'Read story →' },
            { meta: '99.98% uptime', title: 'Relay Freight', body: 'Unified dispatch, billing, and partner portals on one platform.', foot: 'Read story →' },
            { meta: '40% fewer tickets', title: 'Harbor Health', body: 'Self-serve onboarding reduced support load in the first quarter.', foot: 'Read story →' },
          ])}`,
        ),
    },
    {
      title: 'Changelog',
      slug: 'changelog',
      description: 'Recent releases and updates.',
      html: (brand) =>
        wrap(
          `${kicker('Changelog')}${heading(`What’s new in ${brand}`)}${lead('Weekly product improvements shipped to every workspace.')}${rowList([
            {
              heading: 'Recent Releases',
              rows: [
                { title: 'Multi-page workspace publishing', desc: 'Organize sites into connected pages with synced navigation.', right: 'v2.4' },
                { title: 'Global brand themes & fonts', desc: 'Switch palettes and typography across your entire workspace in one click.', right: 'v2.3' },
                { title: 'Faster export & deployment', desc: 'One-click deploy configs for static hosts and ZIP exports.', right: 'v2.2' },
              ],
            },
          ])}`,
          860,
        ),
    },
    {
      title: 'Security',
      slug: 'security',
      description: 'Privacy, encryption, and trust.',
      html: (brand) =>
        wrap(
          `${kicker('Security & Trust')}${heading(`How ${brand} protects your data`)}${lead('Practical security defaults built into every layer of the platform.')}${cardGrid([
            { title: 'Encryption in Transit & Rest', body: 'TLS 1.3 for all requests and encrypted backups stored in isolated regions.' },
            { title: 'Access Controls', body: 'Least-privilege role permissions and audit logs for workspace actions.' },
            { title: 'Responsible Disclosure', body: 'Report potential vulnerabilities directly to security@yourbrand.example.' },
          ])}`,
        ),
    },
    {
      title: 'Book a Demo',
      slug: 'demo',
      description: 'Walkthrough scheduling form.',
      html: (brand) =>
        formSection(
          'Book a demo',
          `See ${brand} tailored to your workflow in a focused 20-minute walkthrough.`,
          [
            ['Format', 'Live screen-share + Q&A'],
            ['Response time', 'Under 4 business hours'],
            ['Email', 'sales@yourbrand.example'],
          ],
          'Schedule Walkthrough',
          ['Work name', 'Work email', 'Team size', 'Tell us what you want to solve (notes)'],
        ),
    },
  ],
  'Food & Hospitality': [
    {
      title: 'Menu',
      slug: 'menu',
      description: 'Categorized dishes & drinks.',
      html: (brand) =>
        wrap(
          `${kicker('Menu')}${heading(`${brand} Seasonal Menu`)}${lead('Prepared daily using local produce, hearth-baked bread, and rotating small-lot pours.')}${rowList([
            {
              heading: 'Starters & Plates',
              rows: [
                { title: 'House Sourdough & Cultured Butter', desc: 'Flaky sea salt, roasted garlic, and seasonal jam.', right: '$9' },
                { title: 'Charred Citrus & Fennel Salad', desc: 'Shaved pecorino, toasted hazelnuts, herb vinaigrette.', right: '$15' },
                { title: 'Wood-Fired Mushroom Flatbread', desc: 'Wild mushrooms, thyme, aged mozzarella, chili oil.', right: '$19' },
              ],
            },
            {
              heading: 'Drinks',
              rows: [
                { title: 'Single-Origin Pour Over', desc: 'Rotating weekly micro-lot roast.', right: '$6' },
                { title: 'Blood Orange Spritz', desc: 'Fresh citrus, rosemary syrup, sparkling mineral water.', right: '$9' },
              ],
            },
          ])}`,
          860,
        ),
    },
    {
      title: 'Reservations',
      slug: 'reservations',
      description: 'Table booking form & policies.',
      html: (brand) =>
        formSection(
          'Reserve a table',
          `Join us at ${brand}. Walk-ins are always welcome at the bar and patio.`,
          [
            ['Dinner', 'Tue–Sun, 5:00 PM – 10:00 PM'],
            ['Weekend Brunch', 'Sat–Sun, 9:30 AM – 2:30 PM'],
            ['Phone', '(555) 234-5678'],
          ],
          'Request Reservation',
          ['Guest name', 'Email address', 'Preferred date', 'Party size & dietary notes'],
        ),
    },
    {
      title: 'Private Dining',
      slug: 'private-dining',
      description: 'Group events and room details.',
      html: (brand) =>
        wrap(
          `${kicker('Private Dining')}${heading(`Host your next gathering at ${brand}`)}${lead('Custom family-style menus, dedicated service, and flexible seating for celebrations and team dinners.')}${cardGrid([
            { meta: 'Up to 18 guests', title: 'The Garden Table', body: 'Semi-private candlelit table overlooking the courtyard with custom wine pairings.' },
            { meta: 'Up to 42 guests', title: 'The Cellar Room', body: 'Full private dining room with AV support and dedicated bar service.' },
            { meta: 'Up to 85 guests', title: 'Full Venue Buyout', body: 'Exclusive evening access with bespoke cocktail hour and chef tasting menu.' },
          ])}`,
        ),
    },
    {
      title: 'Our Story',
      slug: 'our-story',
      description: 'Founders, farmers, and craft.',
      html: (brand) =>
        wrap(
          `${kicker('Our Story')}${heading(`The people behind ${brand}`)}${lead('Rooted in seasonal cooking, welcoming hospitality, and long-standing partnerships with nearby growers.')}${cardGrid([
            { title: 'Local Farms', body: 'Produce harvested within 60 miles and delivered three mornings each week.' },
            { title: 'Open Kitchen', body: 'Wood-fired cooking designed to share around the table with zero rush.' },
            { title: 'Thoughtful Cellar', body: 'Small-producer wines, zero-proof botanicals, and freshly roasted coffee.' },
          ])}`,
        ),
    },
    {
      title: 'Hours & Location',
      slug: 'location',
      description: 'Address, hours, and parking.',
      html: (brand) =>
        wrap(
          `${kicker('Visit Us')}${heading(`Find ${brand}`)}${lead('Located two blocks east of the central square with bike racks and evening street parking.')}${cardGrid([
            { meta: 'Address', title: '240 Market Street', body: 'Downtown Arts District — enter through the courtyard archway.' },
            { meta: 'Hours', title: 'Tue – Sun', body: 'Lunch 11:30–3:00 · Dinner 5:00–10:00 · Closed Mondays.' },
            { meta: 'Direct Line', title: '(555) 234-5678', body: 'Call ahead for takeout, allergies, or large-party seating.' },
          ])}`,
        ),
    },
    {
      title: 'Catering',
      slug: 'catering',
      description: 'Off-site trays and event menus.',
      html: (brand) =>
        wrap(
          `${kicker('Catering')}${heading(`Bring ${brand} to your event`)}${lead('Seasonal platters, pastry boxes, and staffed buffets for office lunches and milestone gatherings.')}${rowList([
            {
              heading: 'Popular Packages',
              rows: [
                { title: 'Morning Bakery & Coffee Box', desc: 'Serves 12 — assorted laminated pastries and batch brew.', right: '$120' },
                { title: 'Harvest Lunch Spread', desc: 'Serves 15 — sandwiches, seasonal salads, and cookies.', right: '$285' },
                { title: 'Full-Service Evening Event', desc: 'Custom menu, staffing, and bar setup for 30+ guests.', right: 'Custom Quote' },
              ],
            },
          ])}`,
          860,
        ),
    },
  ],
  'Health & Wellness': [
    {
      title: 'Treatments',
      slug: 'treatments',
      description: 'Services, durations, and care.',
      html: (brand) =>
        wrap(
          `${kicker('Care & Treatments')}${heading(`How ${brand} supports your wellbeing`)}${lead('Evidence-based sessions tailored to your comfort, pace, and personal health goals.')}${rowList([
            {
              heading: 'Core Offerings',
              rows: [
                { title: 'Initial Consultation & Intake', desc: 'Full health review, personalized plan, and Q&A.', right: '60 min · $120' },
                { title: 'Follow-Up Care Session', desc: 'Targeted treatment and progress check-in.', right: '45 min · $90' },
                { title: 'Preventive Wellness Package', desc: 'Four seasonal check-ins with home care guidance.', right: '$320' },
              ],
            },
          ])}`,
          880,
        ),
    },
    {
      title: 'Practitioners',
      slug: 'practitioners',
      description: 'Meet the doctors or guides.',
      html: (brand) =>
        wrap(
          `${kicker('Our Team')}${heading(`Meet the ${brand} practitioners`)}${lead('Warm, licensed specialists dedicated to unhurried, respectful care.')}${cardGrid([
            { meta: 'Lead Practitioner', title: 'Dr. Maya Patel', body: '12+ years specializing in preventive care and gentle patient education.' },
            { meta: 'Clinical Specialist', title: 'Hannah Brooks, DPT', body: 'Focused on mobility restoration, posture, and sustainable recovery plans.' },
            { meta: 'Care Coordinator', title: 'Samira Lee', body: 'Helps new patients navigate scheduling, records, and insurance.' },
          ])}`,
        ),
    },
    {
      title: 'Book Visit',
      slug: 'book',
      description: 'Appointment request form.',
      html: (brand) =>
        formSection(
          'Request an appointment',
          `New and returning patients can request a preferred time with ${brand} below.`,
          [
            ['Clinic Hours', 'Mon–Fri, 8:30 AM – 6:00 PM'],
            ['Phone', '(555) 482-1900'],
            ['Same-week slots', 'Available for urgent needs'],
          ],
          'Request Visit',
          ['Patient name', 'Email address', 'Preferred date', 'Reason for visit (notes)'],
        ),
    },
    {
      title: 'Insurance & Fees',
      slug: 'insurance',
      description: 'Accepted plans and billing.',
      html: (brand) =>
        faqSection(brand, 'Transparent pricing and accepted coverage options at {brand}.', [
          ['Which insurance plans are accepted?', 'We accept most major PPO plans and provide itemized superbills for out-of-network reimbursement.'],
          ['Do you offer self-pay rates?', 'Yes — all self-pay pricing is listed upfront before your appointment is confirmed.'],
          ['What is your cancellation policy?', 'Please notify us at least 24 hours in advance to avoid a late-change fee.'],
        ]),
    },
    {
      title: 'Hours & Location',
      slug: 'location',
      description: 'Clinic directions and parking.',
      html: (brand) =>
        wrap(
          `${kicker('Visit Us')}${heading(`Directions to ${brand}`)}${lead('Step-free ground-floor entrance with dedicated patient parking right outside.')}${cardGrid([
            { meta: 'Address', title: '410 Cedar Avenue, Suite 2', body: 'Near Central Transit Stop with free 2-hour patient parking.' },
            { meta: 'Hours', title: 'Mon–Fri 8:30 AM – 6:00 PM', body: 'Saturday morning appointments available by request.' },
            { meta: 'Contact', title: 'care@yourbrand.example', body: 'Call (555) 482-1900 for same-day guidance.' },
          ])}`,
        ),
    },
  ],
  'Student / Developer': [
    {
      title: 'Projects',
      slug: 'projects',
      description: 'Apps, repos, and live demos.',
      html: (brand) =>
        wrap(
          `${kicker('Projects')}${heading(`Selected builds by ${brand}`)}${lead('Open-source tools, shipped experiments, and technical case notes.')}${cardGrid([
            { meta: 'TypeScript · React', title: 'Canvas Notes', body: 'Local-first markdown workspace with keyboard shortcuts and instant export.', foot: 'Live Demo →' },
            { meta: 'Node · Postgres', title: 'Status Pulse', body: 'Lightweight uptime monitor sending clean webhook alerts to small teams.', foot: 'View Code →' },
            { meta: 'Python · CLI', title: 'Asset Shrink', body: 'Fast batch image optimizer that generates responsive WebP bundles.', foot: 'View Code →' },
          ])}`,
        ),
    },
    {
      title: 'Resume / CV',
      slug: 'resume',
      description: 'Experience, education, and stack.',
      html: (brand) =>
        wrap(
          `${kicker('Resume')}${heading(`${brand} — Experience & Skills`)}${lead('Software engineer focused on reliable web systems, clear interfaces, and thoughtful tooling.')}${rowList([
            {
              heading: 'Experience',
              rows: [
                { title: 'Frontend Engineer · Acme Studio', desc: 'Led design-system migrations and cut initial bundle load by 38%.', right: '2024 – Present' },
                { title: 'Software Engineering Intern · Northstar', desc: 'Shipped REST APIs, automated CI checks, and internal dashboards.', right: '2023 – 2024' },
              ],
            },
            {
              heading: 'Education',
              rows: [
                { title: 'B.S. in Computer Science', desc: 'Relevant coursework: Distributed Systems, HCI, Compilers, Databases.', right: 'Class of 2025' },
              ],
            },
          ])}`,
          860,
        ),
    },
    {
      title: 'Notes / Blog',
      slug: 'notes',
      description: 'Engineering essays and logs.',
      html: (brand) =>
        wrap(
          `${kicker('Writing')}${heading(`Notes from ${brand}`)}${lead('Short write-ups on things I learned building products, debugging, and reading papers.')}${rowList([
            {
              heading: 'Latest Posts',
              rows: [
                { title: 'Keeping CSS predictable inside user-editable canvases', desc: 'Lessons from isolating styles and preserving theme variables.', right: 'Mar 2026' },
                { title: 'Zero-dependency static site exports', desc: 'Shipping clean HTML, CSS, and hosting configs in one ZIP.', right: 'Feb 2026' },
                { title: 'Small benchmarks that actually mattered', desc: 'Profiling image pipelines before reaching for bigger machines.', right: 'Jan 2026' },
              ],
            },
          ])}`,
          860,
        ),
    },
    {
      title: 'Lab',
      slug: 'lab',
      description: 'Weekend prototypes & sandboxes.',
      html: (brand) =>
        wrap(
          `${kicker('Lab')}${heading('Experiments & prototypes')}${lead(`Small interactive demos built by ${brand} to test new ideas quickly.`)}${cardGrid([
            { meta: 'Shader', title: 'Noise Field 04', body: 'Subtle procedural grain loop tuned for light editorial backgrounds.' },
            { meta: 'Audio', title: 'Metronome Grid', body: 'Zero-drift Web Audio polyrhythm trainer built in one afternoon.' },
            { meta: 'Typography', title: 'Scale Explorer', body: 'Fluid clamp() type calculator with live preview copy.' },
          ])}`,
        ),
    },
    {
      title: 'Talks',
      slug: 'talks',
      description: 'Meetups, slides, and demos.',
      html: (brand) =>
        wrap(
          `${kicker('Talks')}${heading(`Speaking & workshops by ${brand}`)}${lead('Slides and recordings from local meetups, campus demos, and conferences.')}${rowList([
            {
              heading: 'Sessions',
              rows: [
                { title: 'Shipping Fast Accessible Web Apps', desc: 'Practical checklist for semantic markup, contrast, and keyboard flow.', right: 'Slides →' },
                { title: 'Intro to Visual Page Builders', desc: 'How structured templates empower non-technical teams.', right: 'Recording →' },
              ],
            },
          ])}`,
          860,
        ),
    },
    PAGE_TEMPLATES[3], // Contact
  ],
  'Events & Community': [
    {
      title: 'Schedule',
      slug: 'schedule',
      description: 'Sessions and stage timeline.',
      html: (brand) =>
        wrap(
          `${kicker('Program')}${heading(`${brand} Schedule`)}${lead('Plan your day across keynotes, hands-on workshops, and community meetups.')}${rowList([
            {
              heading: 'Day One',
              rows: [
                { title: 'Registration & Coffee', desc: 'Check in at the main lobby and pick up your badge.', right: '09:00 AM' },
                { title: 'Opening Keynote', desc: 'Setting the stage for the year ahead.', right: '10:00 AM' },
                { title: 'Breakout Workshops', desc: 'Choose from three hands-on tracks with mentors.', right: '01:30 PM' },
                { title: 'Evening Mixer', desc: 'Food, drinks, and informal lightning talks.', right: '05:30 PM' },
              ],
            },
          ])}`,
          880,
        ),
    },
    {
      title: 'Speakers',
      slug: 'speakers',
      description: 'Featured guests and hosts.',
      html: (brand) =>
        wrap(
          `${kicker('Speakers')}${heading(`Featured voices at ${brand}`)}${lead('Builders, organizers, and practitioners sharing honest lessons from the field.')}${cardGrid([
            { meta: 'Keynote', title: 'Elena Brooks', body: 'Design Director exploring humane, durable tools for independent teams.' },
            { meta: 'Workshop Lead', title: 'Carlos Diaz', body: 'Community organizer running hands-on sessions on local-first projects.' },
            { meta: 'Panelist', title: 'Nadia Okafor', body: 'Founder focused on sustainable creative businesses and peer mentorship.' },
          ])}`,
        ),
    },
    {
      title: 'Tickets & RSVP',
      slug: 'tickets',
      description: 'Registration tiers & RSVP form.',
      html: (brand) =>
        wrap(
          `${kicker('Registration')}${heading(`Reserve your spot at ${brand}`)}${lead('Student discounts and community scholarships are available for every pass.')}${cardGrid([
            { meta: 'Standard', title: 'Community Pass', body: 'Full-day access, lunch, coffee service, and evening mixer.', foot: '$45' },
            { meta: 'Student / Open', title: 'Discounted Pass', body: 'Same full access reserved for students and independent makers.', foot: '$15' },
            { meta: 'Group of 4+', title: 'Team Pass', body: 'Discounted rate for organizations attending together.', foot: '$140' },
          ])}`,
        ),
    },
    {
      title: 'Venue & Travel',
      slug: 'venue',
      description: 'Map info, transit, and hotels.',
      html: (brand) =>
        wrap(
          `${kicker('Venue')}${heading(`Getting to ${brand}`)}${lead('Accessible transit links, nearby stays, and step-free entry details.')}${cardGrid([
            { meta: 'Venue', title: 'Civic Arts Hall', body: '800 Union Square — Main Auditorium & East Courtyard.' },
            { meta: 'Transit', title: 'Central Station (4 min walk)', body: 'Bike valet on-site and validated parking in the West Garage.' },
            { meta: 'Accessibility', title: 'Fully Step-Free', body: 'Live captions, quiet room, and accessible seating in every hall.' },
          ])}`,
        ),
    },
    {
      title: 'Sponsors',
      slug: 'sponsors',
      description: 'Partners and supporter tiers.',
      html: (brand) =>
        wrap(
          `${kicker('Partners')}${heading(`Organizations supporting ${brand}`)}${lead('Thank you to the sponsors helping keep tickets accessible for everyone.')}${cardGrid([
            { meta: 'Lead Partner', title: 'Harbor Systems', body: 'Underwriting scholarships, live captioning, and coffee service.' },
            { meta: 'Community Partner', title: 'Presshouse Print', body: 'Providing risograph badges, schedules, and wayfinding posters.' },
            { meta: 'Sponsor Us', title: 'Become a Partner', body: 'Email sponsors@yourbrand.example for the prospectus.' },
          ])}`,
        ),
    },
    PAGE_TEMPLATES[4], // FAQ
  ],
  'Admin Dashboards': [
    {
      title: 'Analytics',
      slug: 'analytics',
      description: 'KPI summary and performance.',
      html: (brand) =>
        wrap(
          `${kicker('Analytics')}${heading(`${brand} Overview`)}${lead('Monitor key metrics, traffic trends, and team conversion goals at a glance.')}${cardGrid([
            { meta: 'Last 30 days', title: '$48,290', body: 'Monthly recurring revenue across all active plans.', foot: '+12.4% vs prior' },
            { meta: 'Active Users', title: '3,418', body: 'Unique teammates active in at least one workspace session.', foot: '+8.1% vs prior' },
            { meta: 'Conversion', title: '4.6%', body: 'Trial-to-paid upgrade rate across self-serve signups.', foot: '+0.6 pts' },
          ])}`,
          1120,
        ),
    },
    {
      title: 'Customers',
      slug: 'customers',
      description: 'Accounts directory & status.',
      html: (brand) =>
        wrap(
          `${kicker('Directory')}${heading(`${brand} Customers`)}${lead('Track account health, plan tiers, and renewal dates in one structured view.')}${rowList([
            {
              heading: 'Active Accounts',
              rows: [
                { title: 'Northwind Studio', desc: 'Growth Plan · 14 seats · Renews May 12', right: 'Healthy' },
                { title: 'Harbor Logistics', desc: 'Enterprise Plan · 48 seats · Renews Aug 03', right: 'Healthy' },
                { title: 'Alder Bakery', desc: 'Starter Plan · 3 seats · Trial ends in 4 days', right: 'Follow Up' },
              ],
            },
          ])}`,
          1120,
        ),
    },
    {
      title: 'Reports',
      slug: 'reports',
      description: 'Scheduled exports & snapshots.',
      html: (brand) =>
        wrap(
          `${kicker('Reports')}${heading(`Exportable ${brand} Reports`)}${lead('Download clean CSV or PDF snapshots for stakeholders and board updates.')}${cardGrid([
            { meta: 'Weekly', title: 'Revenue Summary', body: 'MRR movement, upgrades, churn, and net retention breakdown.', foot: 'Download CSV' },
            { meta: 'Monthly', title: 'Usage & Engagement', body: 'Top active features, seat utilization, and cohort retention.', foot: 'Download PDF' },
            { meta: 'Quarterly', title: 'Executive Digest', body: 'Condensed KPI trends ready for leadership review.', foot: 'Schedule Email' },
          ])}`,
          1120,
        ),
    },
    {
      title: 'Team & Roles',
      slug: 'team',
      description: 'Permissions and member invites.',
      html: (brand) =>
        wrap(
          `${kicker('Access')}${heading(`${brand} Team & Roles`)}${lead('Manage workspace collaborators, admin permissions, and pending invitations.')}${rowList([
            {
              heading: 'Members',
              rows: [
                { title: 'Maya Patel · maya@studio.example', desc: 'Full workspace ownership, billing, and publishing.', right: 'Owner' },
                { title: 'Jordan Kim · jordan@studio.example', desc: 'Edit content, manage reports, and export data.', right: 'Editor' },
                { title: 'Alex Rivera · alex@studio.example', desc: 'Read-only access to dashboards and shared exports.', right: 'Viewer' },
              ],
            },
          ])}`,
          1120,
        ),
    },
    {
      title: 'Billing',
      slug: 'billing',
      description: 'Plan details and invoices.',
      html: (brand) =>
        wrap(
          `${kicker('Billing')}${heading(`${brand} Subscription & Invoices`)}${lead('Update payment details, seats, and review downloadable receipts.')}${rowList([
            {
              heading: 'Recent Invoices',
              rows: [
                { title: 'Invoice #2041 · Mar 2026', desc: 'Growth Plan — Paid via Visa ending in 4242', right: '$79.00' },
                { title: 'Invoice #2012 · Feb 2026', desc: 'Growth Plan — Paid via Visa ending in 4242', right: '$79.00' },
              ],
            },
          ])}`,
          1120,
        ),
    },
    {
      title: 'Settings',
      slug: 'settings',
      description: 'Workspace defaults & alerts.',
      html: (brand) =>
        formSection(
          'Workspace settings',
          `Configure defaults, notification emails, and preferences for ${brand}.`,
          [
            ['Workspace ID', 'ws-primary-01'],
            ['Timezone', 'UTC / Local Auto'],
            ['Audit Log', 'Enabled'],
          ],
          'Save Preferences',
          ['Workspace display name', 'Alert email address', 'Default timezone', 'Notes'],
        ),
    },
  ],
};

export function getSuggestedPagesForArea(area?: string | null): PageTemplateSpec[] {
  if (!area) return PAGE_TEMPLATES;
  const exact = SUGGESTED_PAGES_BY_AREA[area];
  if (exact) return exact;
  const lower = area.trim().toLowerCase();
  const match = Object.entries(SUGGESTED_PAGES_BY_AREA).find(
    ([k]) => k.toLowerCase() === lower || lower.includes(k.toLowerCase().split(' ')[0]),
  );
  return match ? match[1] : PAGE_TEMPLATES;
}

const ts = '2026-12-30T00:00:00.000Z';

export const BUILTIN_THEME_PRESETS: ThemePreset[] = [
  {
    id: 'theme-cobalt-studio',
    name: 'Cobalt Studio',
    source: 'builtin',
    primary: '#1D4ED8',
    secondary: '#0F172A',
    surface: '#F8F9FA',
    ink: '#111318',
    muted: '#525866',
    headingFont: 'Bricolage Grotesque',
    bodyFont: 'DM Sans',
    createdAt: ts,
  },
  {
    id: 'theme-editorial-serif',
    name: 'Warm Editorial',
    source: 'builtin',
    primary: '#9A3412',
    secondary: '#292524',
    surface: '#FAF7F2',
    ink: '#1C1917',
    muted: '#57534E',
    headingFont: 'Fraunces',
    bodyFont: 'Inter',
    createdAt: ts,
  },
  {
    id: 'theme-nordic-sage',
    name: 'Nordic Sage',
    source: 'builtin',
    primary: '#0F766E',
    secondary: '#134E4A',
    surface: '#F4F8F7',
    ink: '#0F172A',
    muted: '#475569',
    headingFont: 'DM Serif Display',
    bodyFont: 'Plus Jakarta Sans',
    createdAt: ts,
  },
  {
    id: 'theme-midnight-dev',
    name: 'Midnight Signal',
    source: 'builtin',
    primary: '#6366F1',
    secondary: '#10B981',
    surface: '#0B0F1A',
    ink: '#F8FAFC',
    muted: '#94A3B8',
    headingFont: 'Space Grotesk',
    bodyFont: 'Inter',
    createdAt: ts,
  },
  {
    id: 'theme-gallery-mono',
    name: 'Gallery Monochrome',
    source: 'builtin',
    primary: '#18181B',
    secondary: '#52525B',
    surface: '#FFFFFF',
    ink: '#09090B',
    muted: '#52525B',
    headingFont: 'Cormorant Garamond',
    bodyFont: 'Inter',
    createdAt: ts,
  },
  {
    id: 'theme-terracotta-table',
    name: 'Terracotta Table',
    source: 'builtin',
    primary: '#C2410C',
    secondary: '#7C2D12',
    surface: '#FFFBF5',
    ink: '#292524',
    muted: '#78716C',
    headingFont: 'Playfair Display',
    bodyFont: 'DM Sans',
    createdAt: ts,
  },
  {
    id: 'theme-solar-creative',
    name: 'Solar Creative',
    source: 'builtin',
    primary: '#D97706',
    secondary: '#111827',
    surface: '#FFFDF7',
    ink: '#111827',
    muted: '#4B5563',
    headingFont: 'Outfit',
    bodyFont: 'Plus Jakarta Sans',
    createdAt: ts,
  },
  {
    id: 'theme-terminal-green',
    name: 'Terminal Green',
    source: 'builtin',
    primary: '#16A34A',
    secondary: '#052E16',
    surface: '#0D1117',
    ink: '#E6EDF3',
    muted: '#8B949E',
    headingFont: 'JetBrains Mono',
    bodyFont: 'Inter',
    createdAt: ts,
  },
];
