'use strict';

const { SCHOOL, getRelativePrefix } = require('../config');
const { escapeHtml, escapeAttr, buildFaqSchema, buildBlogPostingSchema } = require('../seo');
const { renderLayout } = require('./layout');
const { renderManagementCards, getMonogram } = require('./staff');
const { GALLERY_IMAGES, GALLERY_CATEGORIES } = require('../gallery-data');

const HOME_FAQS = [
  {
    q: 'When was Model Highschool And Junior College, Karanja Ghadge established and who manages it?',
    a: 'Model Highschool And Junior College, Karanja Ghadge (UDISE No.: 27080501213) was established in 1960 and is managed by Bharat Education Society, Arvi.',
  },
  {
    q: 'Which classes, streams, and vocational courses are offered?',
    a: 'We offer School education up to 10th Standard (Maharashtra State Board), Junior College streams in Arts, Commerce, and Science, and HSC Vocational Courses in Electrical, Construction, and Automobile Technology.',
  },
  {
    q: 'How many teaching and non-teaching staff serve the institution?',
    a: 'Our campus is supported by 61 dedicated staff members — 27 High School Teaching Staff (led by Principal Shri. Pravin D. Hore), 24 Junior College Teaching Staff (JCTs), and 10 Non-Teaching Staff.',
  },
  {
    q: 'Where is the school located and how can parents contact the office?',
    a: 'The school is located at Court Road, Karanja Ghadge, Dist. Wardha, Maharashtra – 442203. Official email: model.principal@rediffmail.com. UDISE No.: 27080501213.',
  },
  {
    q: 'How can parents submit an admission enquiry?',
    a: 'Parents and students can submit our online Admission Enquiry Form on the Admissions page with Name, Email, Contact, Address, and preferred class, stream, or HSC Vocational course.',
  },
];

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(`${dateStr.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function renderBreadcrumbBar(items, isDark = false) {
  const sep = `<svg class="h-3.5 w-3.5 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"/></svg>`;
  const linkCls = isDark ? 'text-ivory/75 hover:text-gold-bright' : 'text-ink-muted hover:text-navy';
  const curCls = isDark ? 'text-gold-soft font-semibold' : 'text-navy font-semibold';
  return `<nav aria-label="Breadcrumb" class="mb-5 flex flex-wrap items-center gap-2 text-xs sm:text-sm">
    ${items
      .map((item, i) =>
        i === items.length - 1
          ? `<span class="${curCls}" aria-current="page">${escapeHtml(item.name)}</span>`
          : `<a href="${escapeAttr(item.url)}" class="${linkCls} transition-colors">${escapeHtml(item.name)}</a>${sep}`
      )
      .join('')}
  </nav>`;
}

function renderBlogCard(post, relPrefix = '') {
  return `<article class="card-lift group flex flex-col overflow-hidden rounded-2xl border border-ivory-line bg-white shadow-card" data-reveal>
    <a href="/blogs/${escapeAttr(post.slug)}" class="relative block aspect-[16/9] overflow-hidden bg-navy">
      <img src="${relPrefix}${escapeAttr(post.cover_image)}" alt="${escapeAttr(post.cover_alt)}" width="800" height="450" loading="lazy" class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105">
      <span class="absolute left-4 top-4 rounded-full bg-navy/90 px-3 py-1 text-[11px] font-bold tracking-wide text-gold-soft backdrop-blur-sm">${escapeHtml(post.category)}</span>
    </a>
    <div class="flex flex-1 flex-col p-6">
      <div class="flex items-center gap-3 text-xs font-medium text-ink-muted">
        <time datetime="${escapeAttr(post.published_at)}">${escapeHtml(formatDate(post.published_at))}</time>
        <span aria-hidden="true">·</span>
        <span>${escapeHtml(post.reading_time)} min read</span>
      </div>
      <h3 class="mt-3 font-display text-xl font-bold leading-snug text-navy group-hover:text-teal-campus transition-colors">
        <a href="/blogs/${escapeAttr(post.slug)}">${escapeHtml(post.title)}</a>
      </h3>
      <p class="mt-3 flex-1 text-sm leading-relaxed text-ink-muted">${escapeHtml(post.excerpt)}</p>
      <div class="mt-5 pt-4 border-t border-ivory-line flex items-center justify-between">
        <span class="text-xs font-semibold text-navy/80 truncate max-w-[65%]">${escapeHtml(post.author)}</span>
        <a href="/blogs/${escapeAttr(post.slug)}" class="inline-flex items-center gap-1 text-sm font-bold text-teal-campus hover:text-gold transition-colors">
          <span>Read</span>
          <svg class="h-4 w-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6"/></svg>
        </a>
      </div>
    </div>
  </article>`;
}

function renderFaqAccordion(faqs) {
  return `<div class="space-y-3">
    ${faqs
      .map(
        (faq, idx) => `<div class="faq-item rounded-2xl border border-ivory-line bg-white shadow-sm overflow-hidden transition-colors" data-open="${idx === 0 ? 'true' : 'false'}">
          <button type="button" class="faq-trigger flex w-full items-center justify-between gap-4 px-6 py-5 text-left" aria-expanded="${idx === 0 ? 'true' : 'false'}">
            <span class="font-display text-lg font-bold text-navy">${escapeHtml(faq.q)}</span>
            <span class="faq-icon flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold-pale text-navy text-xl font-bold leading-none">+</span>
          </button>
          <div class="faq-answer">
            <div>
              <p class="px-6 pb-5 text-sm leading-relaxed text-ink-muted sm:text-[15px]">${escapeHtml(faq.a)}</p>
            </div>
          </div>
        </div>`
      )
      .join('')}
  </div>`;
}

function renderHomePage({ siteUrl, latestBlogs, counts, management = [] }) {
  const relPrefix = getRelativePrefix('/');
  const legacyYears = Math.max(66, new Date().getFullYear() - Number(SCHOOL.founded));
  const totalStaff = counts?.totalStaff ?? 61;
  const hsCount = counts?.highSchool ?? 27;
  const jcCount = counts?.juniorCollege ?? 24;
  const ntCount = counts?.nonTeaching ?? 10;

  const marqueeItems = [
    'Established 1960',
    'Bharat Education Society, Arvi',
    'School Up to 10th Standard',
    'Junior College: Arts · Commerce · Science',
    'HSC Vocational: Electrical · Construction · Automobile',
    `UDISE No.: ${SCHOOL.udise}`,
    `${totalStaff} Dedicated Staff Members`,
  ];

  const body = `
    <!-- Hero Section -->
    <section class="hero-mesh relative overflow-hidden text-ivory">
      <div class="hero-pattern absolute inset-0 opacity-60 pointer-events-none" aria-hidden="true"></div>
      <div class="animate-float-slow absolute -top-12 right-1/3 h-40 w-40 rounded-full border border-gold-bright/20 pointer-events-none" aria-hidden="true"></div>
      <div class="animate-float-reverse absolute bottom-10 left-8 h-24 w-24 rounded-2xl border border-teal-light/30 rotate-12 pointer-events-none" aria-hidden="true"></div>

      <div class="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-12 lg:px-8 lg:py-24">
        <div class="lg:col-span-6 space-y-6">
          <div class="inline-flex items-center gap-2.5 rounded-full border border-gold-bright/40 bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-gold-soft backdrop-blur-sm">
            <span class="h-2 w-2 rounded-full bg-gold-bright animate-pulse"></span>
            <span>Est. ${escapeHtml(SCHOOL.founded)} · ${escapeHtml(SCHOOL.society)}</span>
          </div>

          <h1 class="font-display text-[2rem] font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-[3.3rem]">
            <span class="block text-ivory">Model Highschool</span>
            <span class="gold-shimmer-text block mt-1">&amp; Junior College</span>
          </h1>

          <p class="text-base leading-relaxed text-ivory/84 max-w-xl sm:text-lg">
            Welcome to <strong class="text-ivory">${escapeHtml(SCHOOL.brandFull)}, Karanja Ghadge</strong> (UDISE: <strong class="text-gold-soft">${escapeHtml(SCHOOL.udise)}</strong>). Providing School education up to 10th Standard, Junior College in <strong>Arts, Commerce &amp; Science</strong>, and <strong>HSC Vocational Courses</strong> in Electrical, Construction &amp; Automobile Technology.
          </p>

          <div class="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-2">
            <a href="/admissions" class="btn-gold w-full sm:w-auto min-h-[44px] text-sm sm:text-base px-6 py-3.5">
              <span>Admission Enquiry</span>
              <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6"/></svg>
            </a>
            <a href="/staff" class="inline-flex w-full sm:w-auto min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-semibold text-ivory backdrop-blur-sm hover:bg-white/20 transition-all sm:text-base">
              <span>Meet Our Staff (${totalStaff})</span>
            </a>
          </div>

          <div class="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-xs text-ivory/78 sm:text-sm">
            <span class="inline-flex items-center gap-1.5">
              <svg class="h-4 w-4 text-gold-bright" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>
              Court Road, Karanja Ghadge – 442203
            </span>
            <span class="inline-flex items-center gap-1.5">
              <svg class="h-4 w-4 text-gold-bright" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>
              3 Jr. College Streams + 3 Vocational Trades
            </span>
          </div>
        </div>

        <div class="lg:col-span-6 relative">
          <div class="relative overflow-hidden rounded-3xl border border-gold-bright/35 bg-navy-deep/70 p-2 shadow-elevated backdrop-blur-sm">
            <div class="relative aspect-[4/3] w-full overflow-hidden rounded-2xl">
              <img src="${relPrefix}assets/images/school-campus.jpg" alt="Model Highschool And Junior College Karanja Ghadge campus building and playground" width="1200" height="903" loading="eager" fetchpriority="high" class="h-full w-full object-cover object-center">
              <div class="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-deep/80 via-navy-deep/15 to-navy-deep/20" aria-hidden="true"></div>

              <!-- Established Badge neatly anchored inside top-right corner -->
              <div class="hidden sm:flex items-center gap-2 absolute top-3 right-3 rounded-xl border border-gold-bright/50 bg-navy-deep/90 px-3 py-2 text-ivory shadow-elevated backdrop-blur-sm">
                <span class="flex h-7 px-2 items-center justify-center rounded-lg bg-gold text-navy-deep font-display font-bold text-xs">${escapeHtml(SCHOOL.founded)}</span>
                <div class="leading-tight text-[11px]">
                  <p class="font-bold text-gold-soft">Legacy Campus</p>
                  <p class="text-ivory/80">Dist. Wardha, MH</p>
                </div>
              </div>

              <!-- Official Logo Badge neatly anchored inside bottom-left corner -->
              <div class="hidden sm:flex items-center gap-2.5 absolute bottom-3 left-3 rounded-xl border border-ivory-line bg-white/95 px-3 py-2 text-navy shadow-elevated backdrop-blur-sm">
                <img src="${relPrefix}assets/images/school-logo.png" alt="${escapeAttr(`${SCHOOL.name} Official Logo`)}" width="54" height="36" class="h-9 w-auto rounded">
                <div class="leading-tight">
                  <p class="text-[10px] font-bold uppercase tracking-wider text-teal-campus">${escapeHtml(SCHOOL.motto)}</p>
                  <p class="font-display text-xs font-bold text-navy">${escapeHtml(SCHOOL.society)}</p>
                </div>
              </div>
            </div>
            <div class="mt-2 grid grid-cols-2 gap-2 sm:hidden">
              <div class="flex items-center gap-2 rounded-xl border border-gold-bright/40 bg-navy-deep/90 px-2.5 py-2 text-ivory">
                <span class="flex h-6 px-1.5 shrink-0 items-center justify-center rounded-md bg-gold text-navy-deep font-display font-bold text-[10px]">${escapeHtml(SCHOOL.founded)}</span>
                <span class="text-[11px] font-bold text-gold-soft leading-tight">Legacy Campus</span>
              </div>
              <div class="flex items-center gap-2 rounded-xl border border-ivory-line bg-white/95 px-2.5 py-2 text-navy min-w-0">
                <img src="${relPrefix}assets/images/school-logo.png" alt="${escapeAttr(`${SCHOOL.name} Official Logo`)}" width="36" height="24" class="h-6 w-auto shrink-0 rounded">
                <span class="text-[10px] font-bold leading-tight truncate">${escapeHtml(SCHOOL.society)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Kinetic Marquee Strip -->
      <div class="relative border-t border-white/10 bg-navy-deep/90 py-3.5 overflow-hidden">
        <div class="animate-marquee flex items-center gap-10 whitespace-nowrap text-xs font-semibold uppercase tracking-[0.18em] text-gold-soft/90">
          ${[...marqueeItems, ...marqueeItems]
            .map(
              (item) =>
                `<span class="inline-flex items-center gap-3"><span class="h-1.5 w-1.5 rounded-full bg-gold-bright"></span>${escapeHtml(item)}</span>`
            )
            .join('')}
        </div>
      </div>
    </section>

    <!-- Animated Factual Stats Counter Bar (Clean vertical spacing, no overlap) -->
    <section class="relative z-10 mx-auto max-w-6xl px-4 pt-8 pb-4 sm:px-6 sm:pt-10 lg:px-8" aria-label="Official School Highlights">
      <div class="grid grid-cols-2 gap-4 rounded-2xl border border-ivory-line bg-white p-6 shadow-elevated md:grid-cols-4 md:p-8" data-reveal="scale">
        <div class="text-center">
          <p class="font-display text-3xl font-bold text-navy sm:text-4xl"><span data-counter="${legacyYears}">${legacyYears}</span><span class="text-gold">+</span></p>
          <p class="mt-1 text-xs font-semibold uppercase tracking-wider text-ink-muted">Years Since 1960</p>
        </div>
        <div class="text-center">
          <p class="font-display text-3xl font-bold text-navy sm:text-4xl"><span data-counter="${totalStaff}">${totalStaff}</span></p>
          <p class="mt-1 text-xs font-semibold uppercase tracking-wider text-ink-muted">Dedicated Staff Members</p>
        </div>
        <div class="text-center">
          <p class="font-display text-3xl font-bold text-navy sm:text-4xl"><span data-counter="3">3</span></p>
          <p class="mt-1 text-xs font-semibold uppercase tracking-wider text-ink-muted">Jr. College Streams</p>
        </div>
        <div class="text-center">
          <p class="font-display text-3xl font-bold text-navy sm:text-4xl"><span data-counter="3">3</span></p>
          <p class="mt-1 text-xs font-semibold uppercase tracking-wider text-ink-muted">HSC Vocational Courses</p>
        </div>
      </div>
      <p class="mt-2 text-center text-[11px] text-ink-muted">Staff total: ${hsCount} High School Teaching · ${jcCount} Junior College Teaching · ${ntCount} Non-Teaching.</p>
    </section>

    <!-- Heritage & Vision -->
    <section class="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div class="grid items-center gap-12 lg:grid-cols-12">
        <div class="lg:col-span-5" data-reveal="left">
          <div class="relative overflow-hidden rounded-3xl border border-ivory-line bg-navy p-2 shadow-card">
            <img src="${relPrefix}assets/images/library-study.svg" alt="Library and academic reading environment at Model Highschool And Junior College" width="800" height="450" loading="lazy" class="w-full h-auto rounded-2xl">
          </div>
          <div class="mt-4 grid grid-cols-2 gap-4">
            <div class="rounded-2xl border border-ivory-line bg-white p-4 shadow-sm">
              <p class="text-xs font-bold uppercase tracking-wider text-gold">UDISE Code</p>
              <p class="mt-1 font-mono text-sm font-bold text-navy">${escapeHtml(SCHOOL.udise)}</p>
            </div>
            <div class="rounded-2xl border border-ivory-line bg-white p-4 shadow-sm">
              <p class="text-xs font-bold uppercase tracking-wider text-teal-campus">Established</p>
              <p class="mt-1 text-sm font-bold text-navy">${escapeHtml(SCHOOL.founded)} · Wardha Dist.</p>
            </div>
          </div>
        </div>

        <div class="lg:col-span-7 space-y-5" data-reveal="right">
          <p class="text-xs font-bold uppercase tracking-[0.2em] text-gold">${escapeHtml(SCHOOL.society)}</p>
          <h2 class="font-display text-3xl font-bold leading-tight text-navy sm:text-4xl">
            Over Six Decades of Academic &amp; Vocational Excellence in Karanja Ghadge
          </h2>
          <p class="text-base leading-relaxed text-ink-muted">
            Established in <strong class="text-navy">1960</strong> on Court Road, <strong class="text-navy">Model Highschool And Junior College, Karanja Ghadge</strong> brings together dedicated School education up to 10th Standard, Junior College programs in Arts, Commerce, and Science, and career-oriented HSC Vocational Courses in Electrical, Construction, and Automobile Technology.
          </p>
          <div class="grid gap-4 pt-2 sm:grid-cols-2">
            <div class="rounded-2xl border border-ivory-line bg-white p-5">
              <h3 class="font-display text-lg font-bold text-navy">Strong Faculty Strength</h3>
              <p class="mt-1.5 text-sm text-ink-muted leading-relaxed">Led by Principal <strong>Shri. Pravin D. Hore</strong> alongside ${hsCount} High School, ${jcCount} Junior College, and ${ntCount} Non-Teaching staff.</p>
            </div>
            <div class="rounded-2xl border border-ivory-line bg-white p-5">
              <h3 class="font-display text-lg font-bold text-navy">Dedicated Campus Units</h3>
              <p class="mt-1.5 text-sm text-ink-muted leading-relaxed">Science Lab assistants, Librarian, Scholarship Clerk, Accounts &amp; Fees desk, Music, IT, and Physical Education.</p>
            </div>
          </div>
          <div class="pt-3 flex flex-wrap gap-3">
            <a href="/about" class="btn-primary text-sm">History &amp; Management</a>
            <a href="/staff" class="btn-outline text-sm">Full Staff Directory →</a>
          </div>
        </div>
      </div>
    </section>

    <!-- Academic Programs & HSC Vocational Showcase -->
    <section class="bg-ivory-warm border-y border-ivory-line py-20">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="mx-auto max-w-2xl text-center" data-reveal>
          <p class="text-xs font-bold uppercase tracking-[0.2em] text-gold">Academic &amp; Technical Programs</p>
          <h2 class="mt-2 font-display text-3xl font-bold text-navy sm:text-4xl">Education Pathways for Every Student</h2>
          <p class="mt-3 text-base text-ink-muted">From foundational School learning up to 10th Standard through Junior College streams and hands-on HSC Vocational trades.</p>
        </div>

        <div class="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <div class="card-lift rounded-2xl border border-ivory-line bg-white p-6 flex flex-col" data-reveal>
            <div class="flex h-12 w-12 items-center justify-center rounded-xl bg-navy text-gold-bright font-display font-bold text-sm">10th</div>
            <h3 class="mt-5 font-display text-xl font-bold text-navy">School (Up to 10th Std)</h3>
            <p class="mt-2 text-sm leading-relaxed text-ink-muted flex-1">Marathi, English, Hindi, Sanskrit, Mathematics, Science, Social Science, Music &amp; Physical Education.</p>
            <a href="/academics#high-school" class="mt-5 text-sm font-bold text-teal-campus hover:text-gold transition-colors">View School Program →</a>
          </div>

          <div class="card-lift rounded-2xl border border-ivory-line bg-white p-6 flex flex-col" data-reveal>
            <div class="flex h-12 w-12 items-center justify-center rounded-xl bg-navy-mid text-gold-soft font-display font-bold text-sm">ART</div>
            <h3 class="mt-5 font-display text-xl font-bold text-navy">Jr. College Arts</h3>
            <p class="mt-2 text-sm leading-relaxed text-ink-muted flex-1">English, Marathi, History, Political Science, Sociology &amp; Economics taught by dedicated JCT faculty.</p>
            <a href="/academics#arts" class="mt-5 text-sm font-bold text-teal-campus hover:text-gold transition-colors">Explore Arts →</a>
          </div>

          <div class="card-lift rounded-2xl border border-ivory-line bg-white p-6 flex flex-col" data-reveal>
            <div class="flex h-12 w-12 items-center justify-center rounded-xl bg-gold text-navy-deep font-display font-bold text-sm">COM</div>
            <h3 class="mt-5 font-display text-xl font-bold text-navy">Jr. College Commerce</h3>
            <p class="mt-2 text-sm leading-relaxed text-ink-muted flex-1">Account &amp; Management, Economics, Languages &amp; Information Technology for business &amp; finance careers.</p>
            <a href="/academics#commerce" class="mt-5 text-sm font-bold text-teal-campus hover:text-gold transition-colors">Explore Commerce →</a>
          </div>

          <div class="card-lift rounded-2xl border border-ivory-line bg-white p-6 flex flex-col" data-reveal>
            <div class="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-campus text-ivory font-display font-bold text-sm">SCI</div>
            <h3 class="mt-5 font-display text-xl font-bold text-navy">Jr. College Science</h3>
            <p class="mt-2 text-sm leading-relaxed text-ink-muted flex-1">Physics, Chemistry, Biology, Mathematics, Languages &amp; IT supported by Science Lab facilities.</p>
            <a href="/academics#science" class="mt-5 text-sm font-bold text-teal-campus hover:text-gold transition-colors">Explore Science →</a>
          </div>
        </div>

        <!-- Featured HSC Vocational Strip -->
        <div class="mt-8 rounded-3xl border border-gold/45 bg-navy p-7 text-ivory shadow-elevated sm:p-9" data-reveal>
          <div class="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div class="space-y-2 max-w-2xl">
              <span class="inline-flex rounded-full bg-gold/25 border border-gold-bright/50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-gold-soft">Career-Oriented Stream</span>
              <h3 class="font-display text-2xl font-bold sm:text-3xl">HSC Vocational Courses</h3>
              <p class="text-sm text-ivory/80 leading-relaxed">Equipping students with practical technical skills alongside Class 11–12 certification across three specialized trades:</p>
            </div>
            <a href="/academics#vocational" class="btn-gold text-sm shrink-0">Explore Vocational →</a>
          </div>
          <div class="mt-6 grid gap-4 sm:grid-cols-3">
            ${[
              { label: '01', name: 'Electrical Technology', desc: 'Wiring, electrical machines, safety & circuit systems.' },
              { label: '02', name: 'Construction Technology', desc: 'Building materials, drawing, surveying & site fundamentals.' },
              { label: '03', name: 'Automobile Technology', desc: 'Engine systems, maintenance, diagnostics & workshop skills.' },
            ]
              .map(
                (t) => `<div class="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm">
                  <span class="font-mono text-xs font-bold text-gold-bright">${t.label}</span>
                  <h4 class="mt-1 font-display text-lg font-bold text-ivory">${escapeHtml(t.name)}</h4>
                  <p class="mt-1 text-xs text-ivory/75">${escapeHtml(t.desc)}</p>
                </div>`
              )
              .join('')}
          </div>
        </div>
      </div>
    </section>

    <!-- Management Committee Preview -->
    ${
      management.length > 0
        ? `<section class="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
            <div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-end mb-10" data-reveal>
              <div>
                <p class="text-xs font-bold uppercase tracking-[0.2em] text-gold">${escapeHtml(SCHOOL.society)}</p>
                <h2 class="mt-2 font-display text-3xl font-bold text-navy sm:text-4xl">Management Committee</h2>
              </div>
              <a href="/staff" class="btn-outline text-sm shrink-0">View All ${totalStaff} Staff Members →</a>
            </div>
            ${renderManagementCards(management)}
          </section>`
        : ''
    }

    <!-- Campus Facilities, Events & Authentic Photo Gallery -->
    <section class="bg-ivory-warm border-y border-ivory-line py-20">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-end" data-reveal>
          <div>
            <p class="text-xs font-bold uppercase tracking-[0.2em] text-gold">Campus Photo Gallery</p>
            <h2 class="mt-2 font-display text-3xl font-bold text-navy sm:text-4xl">Life at Model Highschool &amp; Jr. College</h2>
          </div>
          <a href="/gallery" class="btn-primary text-sm shrink-0">View All ${GALLERY_IMAGES.length} Photos →</a>
        </div>

        <div class="mt-10 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          ${[
            GALLERY_IMAGES.find((i) => i.src.endsWith('campus-building-playground.jpg')),
            GALLERY_IMAGES.find((i) => i.src.endsWith('school-front-group-photo.jpg')),
            GALLERY_IMAGES.find((i) => i.src.endsWith('morning-assembly-campus.jpg')),
            GALLERY_IMAGES.find((i) => i.src.endsWith('isro-space-on-wheels-bus.jpg')),
            GALLERY_IMAGES.find((i) => i.src.endsWith('space-on-wheels-students.jpg')),
            GALLERY_IMAGES.find((i) => i.src.endsWith('science-exhibition-models.jpg')),
            GALLERY_IMAGES.find((i) => i.src.endsWith('student-election-voting-desk.jpg')),
            GALLERY_IMAGES.find((i) => i.src.endsWith('annual-prize-distribution-stage-01.jpg')),
            GALLERY_IMAGES.find((i) => i.src.endsWith('tree-plantation-drive-students.jpg')),
            GALLERY_IMAGES.find((i) => i.src.endsWith('school-farewell-group-photo.jpg')),
            GALLERY_IMAGES.find((i) => i.src.endsWith('nmms-scholarship-merit-list-2025-26.jpg')),
            GALLERY_IMAGES.find((i) => i.src.endsWith('bajaj-science-olympiad-winner-2025.jpg')),
          ]
            .filter(Boolean)
            .map(
              (item) => `<button type="button" data-lightbox-src="${relPrefix}${escapeAttr(item.src)}" data-lightbox-caption="${escapeAttr(`${item.title} (${item.category})`)}" class="gallery-item card-lift group text-left overflow-hidden rounded-2xl border border-ivory-line bg-white shadow-card focus:outline-none focus:ring-2 focus:ring-gold" data-reveal>
                <div class="aspect-[4/3] overflow-hidden bg-navy">
                  <img src="${relPrefix}${escapeAttr(item.src)}" alt="${escapeAttr(item.alt)}" width="${item.width}" height="${item.height}" loading="lazy" decoding="async" class="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105">
                </div>
                <div class="p-3 sm:p-4">
                  <p class="text-[10px] font-bold uppercase tracking-wider text-gold">${escapeHtml(item.category)}</p>
                  <h3 class="mt-0.5 font-display text-sm sm:text-base font-bold text-navy group-hover:text-teal-campus transition-colors truncate">${escapeHtml(item.title)}</h3>
                </div>
              </button>`
            )
            .join('')}
        </div>
        <div class="mt-8 text-center">
          <a href="/gallery" class="btn-outline text-sm">Browse Complete Gallery (${GALLERY_IMAGES.length} Photos) →</a>
        </div>
      </div>
    </section>

    <!-- Latest SEO Blogs Section -->
    <section class="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-end" data-reveal>
        <div>
          <p class="text-xs font-bold uppercase tracking-[0.2em] text-gold">Parent &amp; Student Resources</p>
          <h2 class="mt-2 font-display text-3xl font-bold text-navy sm:text-4xl">Latest From Our Education Blog</h2>
        </div>
        <a href="/blogs" class="btn-outline text-sm shrink-0">View All Articles →</a>
      </div>

      <div class="mt-10 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
        ${latestBlogs.map((post) => renderBlogCard(post, relPrefix)).join('')}
      </div>
    </section>

    <!-- Campus Highlights + FAQ Section -->
    <section class="bg-ivory-warm border-t border-ivory-line py-20">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="grid gap-12 lg:grid-cols-12">
          <div class="lg:col-span-5 space-y-6" data-reveal="left">
            <p class="text-xs font-bold uppercase tracking-[0.2em] text-gold">Student Support Services</p>
            <h2 class="font-display text-3xl font-bold text-navy sm:text-4xl">Dedicated Office &amp; Campus Support</h2>
            <p class="text-base text-ink-muted leading-relaxed">Our Non-Teaching Staff ensures smooth campus administration, scholarships, fee management, library access, and laboratory readiness.</p>

            <div class="space-y-3">
              ${[
                { title: 'Administration & Accounts', desc: 'Managed by Sr. Clerk, Administration Clerk, and Accounts & Fees Clerk.' },
                { title: 'Dedicated Scholarship Cell', desc: 'Guidance and processing support for eligible student scholarships.' },
                { title: 'Library & Science Labs', desc: 'Full-time Librarian and two dedicated Science Lab Assistants.' },
              ]
                .map(
                  (s) => `<div class="rounded-2xl border border-ivory-line bg-white p-5 shadow-sm">
                    <h3 class="font-display text-base font-bold text-navy">${escapeHtml(s.title)}</h3>
                    <p class="mt-1 text-xs leading-relaxed text-ink-muted">${escapeHtml(s.desc)}</p>
                  </div>`
                )
                .join('')}
            </div>
          </div>

          <div class="lg:col-span-7" data-reveal="right">
            <p class="text-xs font-bold uppercase tracking-[0.2em] text-gold mb-2">Frequently Asked Questions</p>
            <h2 class="font-display text-3xl font-bold text-navy mb-6">Admissions &amp; School FAQs</h2>
            ${renderFaqAccordion(HOME_FAQS)}
          </div>
        </div>
      </div>
    </section>

    <!-- High-Impact Admissions CTA Banner -->
    <section class="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div class="hero-mesh relative overflow-hidden rounded-3xl p-8 text-ivory shadow-elevated sm:p-12 lg:p-14" data-reveal="scale">
        <div class="hero-pattern absolute inset-0 opacity-40 pointer-events-none" aria-hidden="true"></div>
        <div class="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div class="max-w-2xl space-y-3">
            <p class="text-xs font-bold uppercase tracking-[0.2em] text-gold-soft">Admissions Enquiry · UDISE ${escapeHtml(SCHOOL.udise)}</p>
            <h2 class="font-display text-3xl font-bold leading-tight sm:text-4xl">Begin Your Journey at Model Highschool And Junior College</h2>
            <p class="text-sm text-ivory/82 sm:text-base">School (Up to 10th), Junior College (Arts, Commerce, Science) &amp; HSC Vocational (Electrical, Construction, Automobile Technology).</p>
          </div>
          <div class="flex flex-wrap gap-3 shrink-0">
            <a href="/admissions" class="btn-gold text-sm sm:text-base px-6 py-3.5">Submit Admission Enquiry</a>
            <a href="/contact" class="inline-flex items-center justify-center rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-semibold text-ivory hover:bg-white/20 transition-colors sm:text-base">Contact Office</a>
          </div>
        </div>
      </div>
    </section>
  `;

  return renderLayout({
    siteUrl,
    pathname: '/',
    title: 'Model Highschool And Junior College, Karanja Ghadge | Est. 1960',
    description:
      'Official website of Model Highschool And Junior College, Karanja Ghadge (Wardha), Est. 1960, managed by Bharat Education Society, Arvi. UDISE 27080501213. School up to 10th, Arts, Commerce, Science & HSC Vocational.',
    keywords: SCHOOL.keywordsBase,
    breadcrumbs: [{ name: 'Home', url: '/' }],
    extraSchemas: [buildFaqSchema(HOME_FAQS)],
    body,
  });
}

function renderAboutPage({ siteUrl, management = [], counts }) {
  const relPrefix = getRelativePrefix('/about');
  const breadcrumbs = [
    { name: 'Home', url: '/' },
    { name: 'About Us', url: '/about' },
  ];
  const hsCount = counts?.highSchool ?? 27;
  const jcCount = counts?.juniorCollege ?? 24;
  const ntCount = counts?.nonTeaching ?? 10;
  const totalStaff = counts?.totalStaff ?? 61;

  const body = `
    <section class="hero-mesh text-ivory py-16 sm:py-20">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        ${renderBreadcrumbBar(breadcrumbs, true)}
        <p class="text-xs font-bold uppercase tracking-[0.2em] text-gold-soft">Established ${escapeHtml(SCHOOL.founded)} · ${escapeHtml(SCHOOL.society)}</p>
        <h1 class="mt-2 font-display text-4xl font-bold sm:text-5xl">About Model Highschool And Junior College</h1>
        <p class="mt-4 max-w-3xl text-base leading-relaxed text-ivory/84 sm:text-lg">Serving Karanja Ghadge and Wardha district since 1960 under the stewardship of Bharat Education Society, Arvi — guided by our motto: <strong>${escapeHtml(SCHOOL.motto)}</strong>.</p>
      </div>
    </section>

    <!-- History & Mission -->
    <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div class="grid items-center gap-12 lg:grid-cols-12">
        <div class="lg:col-span-6 space-y-5" data-reveal="left">
          <h2 class="font-display text-3xl font-bold text-navy">Our History &amp; Institutional Identity</h2>
          <p class="text-base leading-relaxed text-ink-muted">
            Founded in <strong class="text-navy">1960</strong> and managed by <strong class="text-navy">${escapeHtml(SCHOOL.society)}</strong>, <strong class="text-navy">${escapeHtml(SCHOOL.brandFull)}</strong> (UDISE No.: <span class="font-mono font-bold text-navy">${escapeHtml(SCHOOL.udise)}</span>) stands on Court Road, Karanja Ghadge, Dist. Wardha, Maharashtra – 442203.
          </p>
          <p class="text-base leading-relaxed text-ink-muted">
            Over more than six decades, the institution has expanded thoughtfully to serve both academic and vocational aspirations: School education <strong>up to 10th Standard</strong>, Junior College in <strong>Arts, Commerce, and Science</strong>, and specialized <strong>HSC Vocational Courses</strong> in <strong>Electrical, Construction, and Automobile Technology</strong>.
          </p>
          <div class="grid gap-4 sm:grid-cols-2 pt-2">
            <div class="rounded-2xl border border-ivory-line bg-white p-5">
              <p class="text-xs font-bold uppercase tracking-wider text-gold">Managed By</p>
              <p class="mt-1 font-display text-lg font-bold text-navy">${escapeHtml(SCHOOL.society)}</p>
            </div>
            <div class="rounded-2xl border border-ivory-line bg-white p-5">
              <p class="text-xs font-bold uppercase tracking-wider text-teal-campus">Established / UDISE</p>
              <p class="mt-1 font-display text-lg font-bold text-navy">${escapeHtml(SCHOOL.founded)} · ${escapeHtml(SCHOOL.udise)}</p>
            </div>
          </div>
        </div>

        <div class="lg:col-span-6 flex flex-col items-center gap-6" data-reveal="right">
          <div class="w-full overflow-hidden rounded-3xl border border-ivory-line bg-navy p-2 shadow-elevated">
            <div class="relative aspect-[4/3] w-full overflow-hidden rounded-2xl">
              <img src="${relPrefix}assets/images/school-campus.jpg" alt="Model Highschool And Junior College Karanja Ghadge campus building and playground" width="1200" height="903" loading="lazy" decoding="async" class="h-full w-full object-cover object-center">
              <div class="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-deep/55 via-transparent to-transparent" aria-hidden="true"></div>
            </div>
          </div>
          <div class="flex flex-col sm:flex-row items-center gap-4 rounded-2xl border border-ivory-line bg-white p-5 w-full shadow-sm">
            <img src="${relPrefix}assets/images/school-logo.png" alt="${escapeAttr(`${SCHOOL.name} Official Logo — ${SCHOOL.society}`)}" width="120" height="80" class="h-20 w-auto shrink-0 rounded-lg bg-white">
            <div>
              <p class="font-display text-lg font-bold text-navy">${escapeHtml(SCHOOL.brandFull)}</p>
              <p class="text-xs font-bold uppercase tracking-wider text-gold mt-0.5">${escapeHtml(SCHOOL.motto)}</p>
              <p class="text-xs text-ink-muted mt-1">Court Road, Karanja Ghadge, Dist. Wardha, Maharashtra – 442203</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Management Committee Section -->
    <section id="management" class="scroll-mt-24 bg-ivory-warm border-y border-ivory-line py-16">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
        <div class="text-center max-w-2xl mx-auto" data-reveal>
          <p class="text-xs font-bold uppercase tracking-[0.2em] text-gold">${escapeHtml(SCHOOL.society)}</p>
          <h2 class="mt-2 font-display text-3xl font-bold text-navy sm:text-4xl">Management Committee</h2>
          <p class="mt-2 text-sm text-ink-muted">Dedicated leadership guiding the school’s legacy and growth in Karanja Ghadge.</p>
        </div>
        ${renderManagementCards(management)}
      </div>
    </section>

    <!-- Principal's Message -->
    <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div class="rounded-3xl border border-gold/40 bg-navy p-8 text-ivory shadow-elevated sm:p-10 lg:p-12" data-reveal>
        <div class="grid items-center gap-8 lg:grid-cols-12">
          <div class="lg:col-span-3 flex flex-col items-center text-center">
            <div class="flex h-24 w-24 items-center justify-center rounded-3xl bg-gold text-navy-deep font-display text-3xl font-bold shadow-gold">${escapeHtml(getMonogram('Shri. Pravin D. Hore'))}</div>
            <h2 class="mt-4 font-display text-xl font-bold text-ivory">Shri. Pravin D. Hore</h2>
            <p class="text-xs font-bold uppercase tracking-wider text-gold-soft mt-0.5">Principal · English</p>
          </div>
          <div class="lg:col-span-9 space-y-4">
            <p class="text-xs font-bold uppercase tracking-[0.2em] text-gold-soft">Principal’s Message</p>
            <blockquote class="font-display text-xl sm:text-2xl italic leading-relaxed text-ivory">
              “Guided by the timeless motto <strong>Learn • Grow • Excel</strong>, our institution has nurtured generations of students in Karanja Ghadge since 1960. Together with our Management Committee, 27 High School teachers, 24 Junior College lecturers, and 10 dedicated Non-Teaching staff members, we remain committed to disciplined academics, practical vocational training, and holistic character building.”
            </blockquote>
            <p class="text-xs text-ivory/75">Official Correspondence: <a href="mailto:${escapeAttr(SCHOOL.email)}" class="underline text-gold-soft hover:text-ivory">${escapeHtml(SCHOOL.email)}</a></p>
          </div>
        </div>
      </div>
    </section>

    <!-- Faculty & Staff Overview -->
    <section class="bg-ivory-warm border-y border-ivory-line py-16">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p class="text-xs font-bold uppercase tracking-[0.2em] text-gold">Our Strength</p>
            <h2 class="mt-2 font-display text-3xl font-bold text-navy sm:text-4xl">${totalStaff} Dedicated Staff Members</h2>
          </div>
          <a href="/staff" class="btn-primary text-sm shrink-0">Open Complete Staff Directory →</a>
        </div>
        <div class="grid gap-6 md:grid-cols-3">
          <a href="/staff#high-school-staff" class="card-lift rounded-2xl border border-ivory-line bg-white p-7 shadow-sm block">
            <p class="font-display text-4xl font-bold text-navy">${hsCount}</p>
            <h3 class="mt-2 font-display text-xl font-bold text-navy">High School Teaching Staff</h3>
            <p class="mt-2 text-sm text-ink-muted">Principal, Asst. H.M., Supervisor (Physical Education), Music Teacher &amp; Asst. Teachers across all core subjects.</p>
            <span class="mt-4 inline-flex text-xs font-bold text-teal-campus">View all ${hsCount} members →</span>
          </a>
          <a href="/staff#junior-college-staff" class="card-lift rounded-2xl border border-ivory-line bg-white p-7 shadow-sm block">
            <p class="font-display text-4xl font-bold text-teal-campus">${jcCount}</p>
            <h3 class="mt-2 font-display text-xl font-bold text-navy">Junior College Teaching Staff</h3>
            <p class="mt-2 text-sm text-ink-muted">Junior College Teachers (JCT) specializing in Arts, Commerce, Science &amp; Information Technology.</p>
            <span class="mt-4 inline-flex text-xs font-bold text-teal-campus">View all ${jcCount} members →</span>
          </a>
          <a href="/staff#non-teaching-staff" class="card-lift rounded-2xl border border-ivory-line bg-white p-7 shadow-sm block">
            <p class="font-display text-4xl font-bold text-gold">${ntCount}</p>
            <h3 class="mt-2 font-display text-xl font-bold text-navy">Non-Teaching Staff</h3>
            <p class="mt-2 text-sm text-ink-muted">Administration, Accounts &amp; Fees, Scholarship, Library Management, Science Labs &amp; General Services.</p>
            <span class="mt-4 inline-flex text-xs font-bold text-teal-campus">View all ${ntCount} members →</span>
          </a>
        </div>
      </div>
    </section>

    <!-- Facilities, Events & Campus Highlights -->
    <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div class="text-center max-w-2xl mx-auto mb-10" data-reveal>
        <p class="text-xs font-bold uppercase tracking-[0.2em] text-gold">Campus Life &amp; Infrastructure</p>
        <h2 class="mt-2 font-display text-3xl font-bold text-navy sm:text-4xl">Facilities, Events &amp; Student Programs</h2>
      </div>
      <div class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        ${[
          { title: 'Science Laboratories', desc: 'Physics, Chemistry & Biology practical support staffed by dedicated Science Lab Assistants.' },
          { title: 'Library & Reading Support', desc: 'School and Junior College reading resources supervised by a dedicated Librarian.' },
          { title: 'Information Technology (IT)', desc: 'Dedicated Junior College IT faculty supporting digital and modern syllabus learning.' },
          { title: 'Physical Education & Sports', desc: 'Structured physical education and sports activities fostering teamwork and fitness.' },
          { title: 'Music & Cultural Programs', desc: 'Dedicated Music instruction alongside cultural celebrations and student expression.' },
          { title: 'HSC Vocational Workshops', desc: 'Applied skill training across Electrical, Construction, and Automobile Technology.' },
        ]
          .map(
            (p) => `<div class="card-lift rounded-2xl border border-ivory-line bg-white p-6 shadow-sm" data-reveal>
              <h3 class="font-display text-lg font-bold text-navy">${escapeHtml(p.title)}</h3>
              <p class="mt-2 text-sm leading-relaxed text-ink-muted">${escapeHtml(p.desc)}</p>
            </div>`
          )
          .join('')}
      </div>
    </section>
  `;

  return renderLayout({
    siteUrl,
    pathname: '/about',
    title: 'About Us & Management Committee | Model Highschool Karanja Ghadge',
    description:
      'Discover the history of Model Highschool And Junior College, Karanja Ghadge (Est. 1960), managed by Bharat Education Society, Arvi. Management Committee, Principal’s Message, UDISE 27080501213.',
    keywords: [
      'about Model Highschool Karanja Ghadge',
      'Bharat Education Society Arvi',
      'established 1960 Karanja Ghadge',
      'Shri Pravin D Hore Principal',
      'Adv Shobha D Kale President',
    ],
    breadcrumbs,
    extraSchemas: [
      {
        '@type': 'AboutPage',
        name: `About ${SCHOOL.name}`,
        url: `${siteUrl}/about`,
      },
    ],
    body,
  });
}

function renderAcademicsPage({ siteUrl }) {
  const relPrefix = getRelativePrefix('/academics');
  const breadcrumbs = [
    { name: 'Home', url: '/' },
    { name: 'Academics', url: '/academics' },
  ];

  const streams = [
    {
      id: 'high-school',
      badge: 'School Division · Up to 10th Standard',
      title: 'High School Education (Up to 10th Standard)',
      img: 'assets/images/classroom-digital.svg',
      alt: 'High School classroom for students up to 10th Standard',
      desc: 'Comprehensive foundation under the Maharashtra State Board, delivered by 27 dedicated High School Teaching Staff across languages, sciences, mathematics, humanities, music, and physical education.',
      subjects: ['Marathi, English, Hindi & Sanskrit', 'Mathematics', 'Science', 'Social Science', 'Music & Physical Education', 'All Core School Subjects'],
    },
    {
      id: 'arts',
      badge: 'Junior College · Arts',
      title: 'Junior College — Arts Stream',
      img: 'assets/images/science-exhibition.svg',
      alt: 'Arts and humanities academic presentation at Model Highschool And Junior College',
      desc: 'Cultivating analytical writing, civic awareness, and strong foundations for civil services, law, education, journalism, and social sciences.',
      subjects: ['English & Marathi', 'History', 'Political Science', 'Sociology', 'Economics'],
    },
    {
      id: 'commerce',
      badge: 'Junior College · Commerce',
      title: 'Junior College — Commerce Stream',
      img: 'assets/images/library-study.svg',
      alt: 'Library and Commerce study environment for junior college students',
      desc: 'Equipping students with accounting, management, economics, and IT skills suited for Chartered Accountancy, banking, business, and finance pathways.',
      subjects: ['Account & Management', 'Economics', 'English & Marathi', 'Information Technology (IT)'],
    },
    {
      id: 'science',
      badge: 'Junior College · Science',
      title: 'Junior College — Science Stream',
      img: 'assets/images/science-lab.svg',
      alt: 'Science laboratory supporting Physics, Chemistry and Biology practicals',
      desc: 'Building strong conceptual and laboratory grounding for higher studies in engineering, medicine, pharmacy, agriculture, pure sciences, and technology.',
      subjects: ['Physics & Chemistry', 'Mathematics', 'Biology', 'English & Marathi', 'Information Technology (IT)'],
    },
  ];

  const vocationalTrades = [
    {
      code: 'TRADE 01',
      name: 'Electrical Technology',
      desc: 'Foundational training in wiring systems, electrical machines, circuit safety, testing instruments, and maintenance practices supporting electrical careers and technical diplomas.',
    },
    {
      code: 'TRADE 02',
      name: 'Construction Technology',
      desc: 'Practical exposure to building materials, civil drawing concepts, surveying basics, and site practices preparing learners for civil diplomas, drafting, and construction enterprises.',
    },
    {
      code: 'TRADE 03',
      name: 'Automobile Technology',
      desc: 'Applied learning in vehicle systems, engines, electricals, brake and chassis assemblies, preventive maintenance, and workshop diagnostics.',
    },
  ];

  const body = `
    <section class="hero-mesh text-ivory py-16 sm:py-20">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        ${renderBreadcrumbBar(breadcrumbs, true)}
        <p class="text-xs font-bold uppercase tracking-[0.2em] text-gold-soft">Curriculum &amp; Technical Education</p>
        <h1 class="mt-2 font-display text-4xl font-bold sm:text-5xl">Academics &amp; HSC Vocational Courses</h1>
        <p class="mt-4 max-w-3xl text-base leading-relaxed text-ivory/82 sm:text-lg">School education up to 10th Standard, Junior College in Arts, Commerce &amp; Science, and specialized HSC Vocational Courses in Electrical, Construction &amp; Automobile Technology.</p>
        <div class="mt-6 flex flex-wrap gap-2">
          <a href="#high-school" class="rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-ivory hover:border-gold-bright hover:bg-white/15 transition-colors">High School</a>
          <a href="#arts" class="rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-ivory hover:border-gold-bright hover:bg-white/15 transition-colors">Arts</a>
          <a href="#commerce" class="rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-ivory hover:border-gold-bright hover:bg-white/15 transition-colors">Commerce</a>
          <a href="#science" class="rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-ivory hover:border-gold-bright hover:bg-white/15 transition-colors">Science</a>
          <a href="#vocational" class="rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-ivory hover:border-gold-bright hover:bg-white/15 transition-colors">HSC Vocational</a>
          <a href="#information-technology" class="rounded-full border border-gold-bright/50 bg-gold/20 px-3.5 py-1.5 text-xs font-semibold text-gold-soft hover:bg-gold/30 transition-colors">Information Technology (I.T.)</a>
          <a href="#competitive-exams" class="rounded-full border border-gold-bright/50 bg-gold/20 px-3.5 py-1.5 text-xs font-semibold text-gold-soft hover:bg-gold/30 transition-colors">Competitive &amp; Scholarship Exams</a>
        </div>
      </div>
    </section>

    <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 space-y-12">
      ${streams
        .map(
          (s, idx) => `<article id="${escapeAttr(s.id)}" class="scroll-mt-24 grid items-center gap-8 rounded-3xl border border-ivory-line bg-white p-6 shadow-card sm:p-8 lg:grid-cols-12" data-reveal>
            <div class="lg:col-span-5 ${idx % 2 === 1 ? 'lg:order-2' : ''}">
              <div class="overflow-hidden rounded-2xl bg-navy">
                <img src="${relPrefix}${s.img}" alt="${escapeAttr(s.alt)}" width="800" height="450" loading="lazy" class="w-full h-auto">
              </div>
            </div>
            <div class="lg:col-span-7 space-y-4 ${idx % 2 === 1 ? 'lg:order-1' : ''}">
              <span class="inline-flex rounded-full bg-gold-pale px-3 py-1 text-xs font-bold text-navy">${escapeHtml(s.badge)}</span>
              <h2 class="font-display text-2xl font-bold text-navy sm:text-3xl">${escapeHtml(s.title)}</h2>
              <p class="text-sm leading-relaxed text-ink-muted sm:text-base">${escapeHtml(s.desc)}</p>
              <ul class="grid gap-2 pt-1 sm:grid-cols-2">
                ${s.subjects
                  .map(
                    (subj) => `<li class="flex items-center gap-2 text-sm text-navy font-medium">
                      <svg class="h-4 w-4 shrink-0 text-teal-campus" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>
                      <span>${escapeHtml(subj)}</span>
                    </li>`
                  )
                  .join('')}
              </ul>
              <div class="pt-3 flex flex-wrap gap-3">
                <a href="/admissions" class="btn-primary text-sm py-2.5 px-5">Enquire for Admission →</a>
                <a href="/staff" class="btn-outline text-sm py-2.5 px-5">Meet the Faculty</a>
              </div>
            </div>
          </article>`
        )
        .join('')}

      <!-- HSC Vocational Courses Section -->
      <section id="vocational" class="scroll-mt-24 rounded-3xl border border-gold/45 bg-navy p-7 text-ivory shadow-elevated sm:p-10" data-reveal>
        <div class="max-w-3xl space-y-2">
          <span class="inline-flex rounded-full bg-gold/25 border border-gold-bright/50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-gold-soft">Career-Ready Technical Track</span>
          <h2 class="font-display text-3xl font-bold sm:text-4xl">HSC Vocational Courses</h2>
          <p class="text-sm text-ivory/82 leading-relaxed sm:text-base">Practical, skill-oriented higher secondary programs designed for direct technical employability, higher diplomas, and entrepreneurship.</p>
        </div>
        <div class="mt-8 grid gap-6 md:grid-cols-3">
          ${vocationalTrades
            .map(
              (t) => `<article class="rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur-sm flex flex-col">
                <span class="font-mono text-xs font-bold text-gold-bright">${escapeHtml(t.code)}</span>
                <h3 class="mt-2 font-display text-xl font-bold text-ivory">${escapeHtml(t.name)}</h3>
                <p class="mt-2 text-sm leading-relaxed text-ivory/80 flex-1">${escapeHtml(t.desc)}</p>
                <a href="/admissions" class="mt-5 inline-flex text-xs font-bold text-gold-soft hover:text-ivory transition-colors">Enquire for ${escapeHtml(t.name)} →</a>
              </article>`
            )
            .join('')}
        </div>
      </section>

      <!-- Section 1: Information Technology (I.T.) -->
      <section id="information-technology" class="scroll-mt-24 rounded-3xl border border-ivory-line bg-white p-6 shadow-card sm:p-10 space-y-8" data-reveal>
        <div class="max-w-3xl space-y-2">
          <span class="inline-flex rounded-full bg-teal-mint px-3 py-1 text-xs font-bold uppercase tracking-wider text-teal-campus">Optional Subject · Science Stream</span>
          <h2 class="font-display text-3xl font-bold text-navy sm:text-4xl">Information Technology (I.T.)</h2>
          <p class="text-sm text-ink-muted leading-relaxed sm:text-base">A crucial skill for the future, available to <strong class="text-navy">11th and 12th Science</strong> students.</p>
        </div>

        <div class="grid gap-6 lg:grid-cols-3">
          <!-- Card 1: Why Choose I.T.? -->
          <article class="rounded-2xl border border-ivory-line bg-ivory p-6 flex flex-col gap-4">
            <div class="flex h-11 w-11 items-center justify-center rounded-xl bg-navy text-gold-bright">
              <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
            </div>
            <h3 class="font-display text-xl font-bold text-navy">Why Choose I.T.?</h3>
            <p class="text-sm leading-relaxed text-ink-muted">In today's digital world, <strong class="text-navy">I.T. knowledge is most important for future success</strong>. This optional subject provides students with fundamental computer literacy, programming basics, and understanding of modern digital processes. It's an essential stepping stone whether you pursue Engineering, Data Science, or any career in the contemporary job market.</p>
            <p class="text-sm leading-relaxed text-navy font-bold">This subject enhances logical reasoning and prepares students for competitive exams and higher education in technology.</p>
          </article>

          <!-- Card 2: Our I.T. Faculty & Alumni Success -->
          <article class="rounded-2xl border border-ivory-line bg-ivory p-6 flex flex-col gap-4">
            <div class="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-campus text-ivory">
              <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z"/></svg>
            </div>
            <h3 class="font-display text-xl font-bold text-navy">Our I.T. Faculty &amp; Alumni Success</h3>
            <div class="rounded-xl border border-ivory-line bg-white p-3.5 space-y-1">
              <p class="text-[11px] font-bold uppercase tracking-wider text-ink-muted">I.T. Subject Teacher:</p>
              <p class="text-sm font-bold text-navy">Shri. Rahul K. Dande Sir</p>
              <p class="text-xs break-all pt-0.5">
                <a href="https://www.youtube.com/@RKTech-qt3pb" target="_blank" rel="noopener noreferrer" class="text-red-600 underline hover:text-red-700">www.youtube.com/@RKTech-qt3pb</a>
              </p>
            </div>
            <div class="space-y-2">
              <h4 class="text-xs font-bold uppercase tracking-wider text-navy">Successful I.T. Alumni</h4>
              <ul class="max-h-48 overflow-y-auto space-y-2 pr-1">
                <li class="rounded-xl border border-ivory-line bg-white p-3 flex items-start justify-between gap-2">
                  <span class="text-xs leading-snug text-ink-muted"><strong class="text-navy">Ms. Anita Sharma</strong> – Software Developer @ Google India</span>
                  <span class="shrink-0 rounded-full bg-gold-pale px-2 py-0.5 text-[10px] font-bold text-navy">Batch 2018</span>
                </li>
                <li class="rounded-xl border border-ivory-line bg-white p-3 flex items-start justify-between gap-2">
                  <span class="text-xs leading-snug text-ink-muted"><strong class="text-navy">Mr. Vijay Singh</strong> – Cybersecurity Analyst @ TCS</span>
                  <span class="shrink-0 rounded-full bg-gold-pale px-2 py-0.5 text-[10px] font-bold text-navy">Batch 2020</span>
                </li>
                <li class="rounded-xl border border-ivory-line bg-white p-3 flex items-start justify-between gap-2">
                  <span class="text-xs leading-snug text-ink-muted"><strong class="text-navy">Ms. Priya Reddy</strong> – UX/UI Designer @ Microsoft</span>
                  <span class="shrink-0 rounded-full bg-gold-pale px-2 py-0.5 text-[10px] font-bold text-navy">Batch 2019</span>
                </li>
                <li class="rounded-xl border border-ivory-line bg-white p-3 flex items-start justify-between gap-2">
                  <span class="text-xs leading-snug text-ink-muted"><strong class="text-navy">Mr. Karan Joshi</strong> – Data Scientist @ Amazon</span>
                  <span class="shrink-0 rounded-full bg-gold-pale px-2 py-0.5 text-[10px] font-bold text-navy">Batch 2021</span>
                </li>
              </ul>
            </div>
          </article>

          <!-- Card 3: Modern Computer Lab -->
          <article class="rounded-2xl border border-ivory-line bg-ivory p-6 flex flex-col gap-4">
            <div class="flex h-11 w-11 items-center justify-center rounded-xl bg-gold text-navy-deep">
              <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
            </div>
            <div>
              <h3 class="font-display text-xl font-bold text-navy">Modern Computer Lab</h3>
              <p class="mt-1 text-xs font-semibold text-teal-campus">Dedicated I.T. Computer Lab Available</p>
            </div>
            <div class="rounded-xl border border-gold/45 bg-gold-pale px-4 py-3 text-center">
              <p class="text-sm font-bold text-navy">Lab Intake Capacity: 70 Seats</p>
            </div>
            <ul class="space-y-2.5 text-sm text-navy font-medium">
              <li class="flex items-start gap-2.5">
                <svg class="h-4 w-4 mt-0.5 shrink-0 text-teal-campus" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>
                <span>High-speed internet connectivity.</span>
              </li>
              <li class="flex items-start gap-2.5">
                <svg class="h-4 w-4 mt-0.5 shrink-0 text-teal-campus" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>
                <span>Latest industry-standard software.</span>
              </li>
              <li class="flex items-start gap-2.5">
                <svg class="h-4 w-4 mt-0.5 shrink-0 text-teal-campus" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>
                <span>Comfortable and air-conditioned environment.</span>
              </li>
            </ul>
          </article>
        </div>

        <!-- I.T. Lab and Student Gallery -->
        <div class="space-y-4 border-t border-ivory-line pt-7">
          <h3 class="font-display text-2xl font-bold text-navy">I.T. Lab and Student Gallery</h3>
          <div class="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <figure class="card-lift overflow-hidden rounded-2xl border border-ivory-line bg-ivory">
              <img src="${relPrefix}assets/images/classroom-digital.svg" alt="Students coding during hands-on I.T. programming session" width="800" height="450" loading="lazy" decoding="async" class="w-full h-36 sm:h-40 object-cover bg-navy">
              <figcaption class="p-3.5">
                <p class="text-sm font-bold text-navy">Students Coding</p>
                <p class="mt-0.5 text-xs text-ink-muted">Hands-on programming session.</p>
              </figcaption>
            </figure>
            <figure class="card-lift overflow-hidden rounded-2xl border border-ivory-line bg-ivory">
              <img src="${relPrefix}assets/images/library-study.svg" alt="Modern I.T. computer lab interior classroom setup" width="800" height="450" loading="lazy" decoding="async" class="w-full h-36 sm:h-40 object-cover bg-navy">
              <figcaption class="p-3.5">
                <p class="text-sm font-bold text-navy">I.T. Lab Interior</p>
                <p class="mt-0.5 text-xs text-ink-muted">The modern I.T. classroom setup.</p>
              </figcaption>
            </figure>
            <figure class="card-lift overflow-hidden rounded-2xl border border-ivory-line bg-ivory">
              <img src="${relPrefix}assets/images/science-exhibition.svg" alt="Teacher guiding students in the I.T. computer lab" width="800" height="450" loading="lazy" decoding="async" class="w-full h-36 sm:h-40 object-cover bg-navy">
              <figcaption class="p-3.5">
                <p class="text-sm font-bold text-navy">Teacher Guiding</p>
                <p class="mt-0.5 text-xs text-ink-muted">Guidance from Shri. Dande Sir.</p>
              </figcaption>
            </figure>
            <figure class="card-lift overflow-hidden rounded-2xl border border-ivory-line bg-ivory">
              <img src="${relPrefix}assets/images/science-lab.svg" alt="Focused practical session in the computer laboratory" width="800" height="450" loading="lazy" decoding="async" class="w-full h-36 sm:h-40 object-cover bg-navy">
              <figcaption class="p-3.5">
                <p class="text-sm font-bold text-navy">Practical Session</p>
                <p class="mt-0.5 text-xs text-ink-muted">Focused practical work.</p>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      <!-- Section 2: Competitive & Scholarship Exams -->
      <section id="competitive-exams" class="scroll-mt-24 rounded-3xl border border-ivory-line bg-ivory-warm p-6 shadow-card sm:p-10 space-y-8" data-reveal>
        <div class="max-w-3xl space-y-2">
          <span class="inline-flex rounded-full bg-gold-pale px-3 py-1 text-xs font-bold uppercase tracking-wider text-navy">Talent &amp; Scholarship Guidance</span>
          <h2 class="font-display text-3xl font-bold text-navy sm:text-4xl">Competitive &amp; Scholarship Exams</h2>
          <p class="text-sm text-ink-muted leading-relaxed sm:text-base">Preparing students for national, state, and scholarship-level examinations alongside regular academics.</p>
        </div>

        <div class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <article class="card-lift rounded-2xl border border-ivory-line bg-white p-6 flex flex-col gap-3">
            <span class="inline-flex w-fit rounded-full bg-teal-mint px-3 py-1 text-[11px] font-bold text-teal-campus">Class 6 &amp; 9 Entrance</span>
            <h3 class="font-display text-xl font-bold text-navy">Jawahar Navodaya Vidyalaya (JNVST) Exam</h3>
            <p class="text-sm leading-relaxed text-ink-muted flex-1">Guidance and preparation for the Jawahar Navodaya Vidyalaya Selection Test (Class 6 &amp; 9 entrance).</p>
          </article>

          <article class="card-lift rounded-2xl border border-ivory-line bg-white p-6 flex flex-col gap-3">
            <span class="inline-flex w-fit rounded-full bg-gold-pale px-3 py-1 text-[11px] font-bold text-navy">Class 5 &amp; 8 Coaching</span>
            <h3 class="font-display text-xl font-bold text-navy">Elementary &amp; Scholarship Exams</h3>
            <p class="text-sm leading-relaxed text-ink-muted flex-1">Dedicated coaching for Elementary Drawing Grade Examination and State Government Scholarship Examinations (Class 5 &amp; 8).</p>
          </article>

          <article class="card-lift rounded-2xl border border-gold/45 bg-white p-6 flex flex-col gap-3 md:col-span-2 lg:col-span-1">
            <span class="inline-flex w-fit rounded-full bg-navy px-3 py-1 text-[11px] font-bold text-gold-soft">National &amp; State Talent</span>
            <h3 class="font-display text-xl font-bold text-navy">NMMS &amp; Other Competitive Exams</h3>
            <p class="text-sm leading-relaxed text-ink-muted">Support for NMMS (National Means-cum-Merit Scholarship), MTSE, Olympiad, and other talent search examinations conducted at the school.</p>
            <p class="text-xs font-bold text-teal-campus pt-1">Guided By: <span class="text-navy">Shri M. B. Digrase Sir</span></p>
            <blockquote class="mt-1 rounded-xl border-l-4 border-gold bg-gold-pale/60 p-3.5 text-xs italic leading-relaxed text-navy">
              "With the dedicated guidance of Shri M. B. Digrase Sir, every step of preparation brings you closer to NMMS success — believe in your hard work, stay consistent, and let your talent shine!"
            </blockquote>
          </article>
        </div>
      </section>
    </section>
  `;

  return renderLayout({
    siteUrl,
    pathname: '/academics',
    title: 'Academics, Streams & HSC Vocational Courses | Model Highschool Karanja Ghadge',
    description:
      'Explore School (Up to 10th Standard), Junior College (Arts, Commerce, Science) and HSC Vocational Courses (Electrical, Construction & Automobile Technology) in Karanja Ghadge, Wardha.',
    keywords: [
      'HSC Vocational courses Karanja Ghadge',
      'Electrical Technology HSC Wardha',
      'Construction Technology junior college',
      'Automobile Technology HSC Maharashtra',
      'Arts Commerce Science junior college Karanja Ghadge',
    ],
    breadcrumbs,
    body,
  });
}

function renderAdmissionsPage({ siteUrl }) {
  const breadcrumbs = [
    { name: 'Home', url: '/' },
    { name: 'Admissions', url: '/admissions' },
  ];

  const body = `
    <section class="hero-mesh text-ivory py-16 sm:py-20">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        ${renderBreadcrumbBar(breadcrumbs, true)}
        <p class="text-xs font-bold uppercase tracking-[0.2em] text-gold-soft">Online Admission Enquiry</p>
        <h1 class="mt-2 font-display text-4xl font-bold sm:text-5xl">Admission Enquiry Form</h1>
        <p class="mt-4 max-w-3xl text-base leading-relaxed text-ivory/82 sm:text-lg">Submit your enquiry for School (Up to 10th Standard), Junior College (Arts, Commerce &amp; Science), or HSC Vocational Courses (Electrical, Construction &amp; Automobile Technology).</p>
      </div>
    </section>

    <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div class="grid gap-12 lg:grid-cols-12">
        <div class="lg:col-span-7" data-reveal="left">
          <div class="rounded-3xl border border-ivory-line bg-white p-6 shadow-elevated sm:p-9">
            <h2 class="font-display text-2xl font-bold text-navy sm:text-3xl">Student / Parent Enquiry</h2>
            <p class="mt-1.5 text-sm text-ink-muted">Fields marked <span class="text-red-600 font-bold">*</span> are required.</p>

            <form id="admission-form" class="mt-6 space-y-5" novalidate>
              <div class="grid gap-5 sm:grid-cols-2">
                <div>
                  <label for="adm-name" class="block text-sm font-semibold text-navy mb-1.5">Full Name (Student / Parent) <span class="text-red-600">*</span></label>
                  <input id="adm-name" name="full_name" type="text" required minlength="2" maxlength="100" placeholder="e.g. Aarav Deshmukh" class="form-field">
                </div>
                <div>
                  <label for="adm-email" class="block text-sm font-semibold text-navy mb-1.5">Email Address <span class="text-red-600">*</span></label>
                  <input id="adm-email" name="email" type="email" required maxlength="150" placeholder="parent@example.com" class="form-field">
                </div>
              </div>

              <div class="grid gap-5 sm:grid-cols-2">
                <div>
                  <label for="adm-contact" class="block text-sm font-semibold text-navy mb-1.5">Contact Number <span class="text-red-600">*</span></label>
                  <input id="adm-contact" name="contact" type="tel" required minlength="10" maxlength="20" placeholder="+91 98XXXXXXXX" class="form-field">
                </div>
                <div>
                  <label for="adm-guardian" class="block text-sm font-semibold text-navy mb-1.5">Parent / Guardian Name</label>
                  <input id="adm-guardian" name="guardian_name" type="text" maxlength="100" placeholder="Optional" class="form-field">
                </div>
              </div>

              <div>
                <label for="adm-address" class="block text-sm font-semibold text-navy mb-1.5">Residential Address <span class="text-red-600">*</span></label>
                <textarea id="adm-address" name="address" rows="2" required minlength="5" maxlength="300" placeholder="Village / Locality, Karanja Ghadge, Dist. Wardha – 442203" class="form-field"></textarea>
              </div>

              <div class="grid gap-5 sm:grid-cols-2">
                <div>
                  <label for="adm-class" class="block text-sm font-semibold text-navy mb-1.5">Class Applying For <span class="text-red-600">*</span></label>
                  <select id="adm-class" name="class_applying" required class="form-field">
                    <option value="">Select Class</option>
                    <option value="School (Up to 7th Standard)">School (Up to 7th Standard)</option>
                    <option value="8th Standard">8th Standard</option>
                    <option value="9th Standard">9th Standard</option>
                    <option value="10th Standard (SSC)">10th Standard (SSC)</option>
                    <option value="11th Junior College (HSC)">11th Junior College (HSC)</option>
                    <option value="12th Junior College (HSC)">12th Junior College (HSC)</option>
                  </select>
                </div>
                <div>
                  <label for="adm-stream" class="block text-sm font-semibold text-navy mb-1.5">Preferred Stream / Course</label>
                  <select id="adm-stream" name="stream" class="form-field">
                    <option value="General (School up to 10th)">General (School up to 10th)</option>
                    <option value="Junior College – Arts">Junior College – Arts</option>
                    <option value="Junior College – Commerce">Junior College – Commerce</option>
                    <option value="Junior College – Science">Junior College – Science</option>
                    <option value="HSC Vocational – Electrical Technology">HSC Vocational – Electrical Technology</option>
                    <option value="HSC Vocational – Construction Technology">HSC Vocational – Construction Technology</option>
                    <option value="HSC Vocational – Automobile Technology">HSC Vocational – Automobile Technology</option>
                  </select>
                </div>
              </div>

              <div>
                <label for="adm-prev" class="block text-sm font-semibold text-navy mb-1.5">Previous School Name</label>
                <input id="adm-prev" name="previous_school" type="text" maxlength="160" placeholder="Optional" class="form-field">
              </div>

              <div>
                <label for="adm-msg" class="block text-sm font-semibold text-navy mb-1.5">Additional Notes / Questions</label>
                <textarea id="adm-msg" name="message" rows="3" maxlength="1000" placeholder="Ask about streams, HSC Vocational trades, scholarships, or documents..." class="form-field"></textarea>
              </div>

              <label class="flex items-start gap-3 rounded-xl border border-ivory-line bg-ivory p-4 text-xs leading-relaxed text-ink-muted cursor-pointer">
                <input id="adm-consent" name="gdpr_consent" type="checkbox" required class="mt-0.5 h-4 w-4 rounded border-gray-300 text-navy focus:ring-gold shrink-0">
                <span>I agree to the <a href="/privacy-policy" class="underline text-teal-campus font-semibold">Privacy Policy</a> and <a href="/terms-and-conditions" class="underline text-teal-campus font-semibold">Terms &amp; Conditions</a>, and consent to ${escapeHtml(SCHOOL.name)} storing these details solely to respond to my admission enquiry in line with <a href="/gdpr-compliance" class="underline text-teal-campus font-semibold">GDPR</a>.</span>
              </label>

              <div id="admission-feedback" class="hidden rounded-xl p-4 text-sm font-medium" role="status" aria-live="polite"></div>

              <button type="submit" class="btn-gold w-full py-3.5 text-base">
                <span>Submit Admission Enquiry</span>
                <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6"/></svg>
              </button>
            </form>
          </div>
        </div>

        <aside class="lg:col-span-5 space-y-6" data-reveal="right">
          <div class="rounded-3xl border border-ivory-line bg-ivory-warm p-7">
            <h2 class="font-display text-2xl font-bold text-navy">Documents Checklist</h2>
            <ul class="mt-4 space-y-3 text-sm text-ink-muted">
              ${[
                'Original School Leaving / Transfer Certificate (LC/TC)',
                'Previous Class or Class 10 SSC Marksheet (+ copies)',
                'Student Aadhaar Card Copy',
                '4 Recent Passport-Size Photographs',
                'Birth Certificate (for School admissions)',
                'Caste / Income Certificate (if applicable for scholarships)',
              ]
                .map(
                  (d) => `<li class="flex items-start gap-2.5"><svg class="h-5 w-5 shrink-0 text-gold mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg><span>${escapeHtml(d)}</span></li>`
                )
                .join('')}
            </ul>
            <a href="/blogs/school-admission-checklist-2026-27-karanja-ghadge-parents" class="mt-5 inline-flex text-sm font-bold text-teal-campus hover:text-gold transition-colors">Read Full Parent Checklist →</a>
          </div>

          <div class="rounded-3xl border border-navy/10 bg-navy p-7 text-ivory space-y-2.5">
            <h2 class="font-display text-xl font-bold text-gold-soft">Official School Office</h2>
            <p class="text-sm font-semibold text-ivory">${escapeHtml(SCHOOL.name)}</p>
            <p class="text-sm text-ivory/80 leading-relaxed">${escapeHtml(SCHOOL.address.street)}, ${escapeHtml(SCHOOL.address.locality)}, Dist. ${escapeHtml(SCHOOL.address.district)}, ${escapeHtml(SCHOOL.address.region)} – ${escapeHtml(SCHOOL.address.postalCode)}</p>
            <p class="text-sm text-gold-soft font-semibold">UDISE No.: ${escapeHtml(SCHOOL.udise)}</p>
            <p class="text-sm"><a href="mailto:${escapeAttr(SCHOOL.email)}" class="text-ivory underline hover:text-gold-soft break-all">${escapeHtml(SCHOOL.email)}</a></p>
            <p class="text-xs text-ivory/70 pt-1">Managed by ${escapeHtml(SCHOOL.society)} · Est. ${escapeHtml(SCHOOL.founded)}</p>
          </div>
        </aside>
      </div>
    </section>
  `;

  return renderLayout({
    siteUrl,
    pathname: '/admissions',
    title: 'Admissions Enquiry | Model Highschool And Junior College, Karanja Ghadge',
    description:
      'Submit your Admission Enquiry for School (up to 10th), Junior College (Arts, Commerce, Science) & HSC Vocational (Electrical, Construction, Automobile Technology) in Karanja Ghadge.',
    keywords: [
      'Model Highschool admission Karanja Ghadge',
      'HSC Vocational admission Wardha',
      'junior college admission Karanja Ghadge',
      'UDISE 27080501213 admission form',
    ],
    breadcrumbs,
    body,
  });
}

function renderContactPage({ siteUrl }) {
  const breadcrumbs = [
    { name: 'Home', url: '/' },
    { name: 'Contact Us', url: '/contact' },
  ];

  const body = `
    <section class="hero-mesh text-ivory py-16 sm:py-20">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        ${renderBreadcrumbBar(breadcrumbs, true)}
        <p class="text-xs font-bold uppercase tracking-[0.2em] text-gold-soft">Get in Touch</p>
        <h1 class="mt-2 font-display text-4xl font-bold sm:text-5xl">Contact Model Highschool &amp; Jr. College</h1>
        <p class="mt-4 max-w-3xl text-base leading-relaxed text-ivory/82 sm:text-lg">Reach our office at Court Road, Karanja Ghadge, Dist. Wardha, Maharashtra – 442203, or email us directly at ${escapeHtml(SCHOOL.email)}.</p>
      </div>
    </section>

    <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div class="grid gap-12 lg:grid-cols-12">
        <div class="lg:col-span-7" data-reveal="left">
          <div class="rounded-3xl border border-ivory-line bg-white p-6 shadow-elevated sm:p-9">
            <h2 class="font-display text-2xl font-bold text-navy sm:text-3xl">Send Us a Message</h2>
            <p class="mt-1.5 text-sm text-ink-muted">Visitors, parents, and students can contact the school office directly below.</p>

            <form id="contact-form" class="mt-6 space-y-5" novalidate>
              <div class="grid gap-5 sm:grid-cols-2">
                <div>
                  <label for="cnt-name" class="block text-sm font-semibold text-navy mb-1.5">Full Name <span class="text-red-600">*</span></label>
                  <input id="cnt-name" name="full_name" type="text" required minlength="2" maxlength="100" placeholder="Your full name" class="form-field">
                </div>
                <div>
                  <label for="cnt-email" class="block text-sm font-semibold text-navy mb-1.5">Email Address <span class="text-red-600">*</span></label>
                  <input id="cnt-email" name="email" type="email" required maxlength="150" placeholder="you@example.com" class="form-field">
                </div>
              </div>

              <div class="grid gap-5 sm:grid-cols-2">
                <div>
                  <label for="cnt-contact" class="block text-sm font-semibold text-navy mb-1.5">Contact Number <span class="text-red-600">*</span></label>
                  <input id="cnt-contact" name="contact" type="tel" required minlength="10" maxlength="20" placeholder="+91 98XXXXXXXX" class="form-field">
                </div>
                <div>
                  <label for="cnt-subject" class="block text-sm font-semibold text-navy mb-1.5">Subject</label>
                  <select id="cnt-subject" name="subject" class="form-field">
                    <option value="General Enquiry">General Enquiry</option>
                    <option value="Admissions & Stream Enquiry">Admissions &amp; Stream Enquiry</option>
                    <option value="HSC Vocational Courses">HSC Vocational Courses</option>
                    <option value="Scholarship / Office Record">Scholarship / Office Record</option>
                    <option value="Feedback / Suggestion">Feedback / Suggestion</option>
                  </select>
                </div>
              </div>

              <div>
                <label for="cnt-address" class="block text-sm font-semibold text-navy mb-1.5">Address <span class="text-red-600">*</span></label>
                <input id="cnt-address" name="address" type="text" required minlength="5" maxlength="300" placeholder="Area, Karanja Ghadge / City, Maharashtra" class="form-field">
              </div>

              <div>
                <label for="cnt-msg" class="block text-sm font-semibold text-navy mb-1.5">Message <span class="text-red-600">*</span></label>
                <textarea id="cnt-msg" name="message" rows="4" required minlength="5" maxlength="1500" placeholder="How can our school office help you?" class="form-field"></textarea>
              </div>

              <label class="flex items-start gap-3 rounded-xl border border-ivory-line bg-ivory p-4 text-xs leading-relaxed text-ink-muted cursor-pointer">
                <input id="cnt-consent" name="gdpr_consent" type="checkbox" required class="mt-0.5 h-4 w-4 rounded border-gray-300 text-navy focus:ring-gold shrink-0">
                <span>I agree to the <a href="/privacy-policy" class="underline text-teal-campus font-semibold">Privacy Policy</a> and consent to storing this message to receive a response.</span>
              </label>

              <div id="contact-feedback" class="hidden rounded-xl p-4 text-sm font-medium" role="status" aria-live="polite"></div>

              <button type="submit" class="btn-primary w-full py-3.5 text-base">Send Message →</button>
            </form>
          </div>
        </div>

        <aside class="lg:col-span-5 space-y-6" data-reveal="right">
          <div class="rounded-3xl border border-ivory-line bg-white p-7 shadow-card space-y-4">
            <h2 class="font-display text-2xl font-bold text-navy">Official Contact Details</h2>
            <address class="not-italic space-y-3 text-sm text-ink-muted leading-relaxed">
              <div>
                <p class="font-bold text-navy">Institution</p>
                <p>${escapeHtml(SCHOOL.name)}<br><span class="text-xs font-semibold text-teal-campus">Managed by ${escapeHtml(SCHOOL.society)} · Est. ${escapeHtml(SCHOOL.founded)}</span></p>
              </div>
              <div>
                <p class="font-bold text-navy">Official Address</p>
                <p>${escapeHtml(SCHOOL.address.street)}, ${escapeHtml(SCHOOL.address.locality)},<br>Dist. ${escapeHtml(SCHOOL.address.district)}, ${escapeHtml(SCHOOL.address.region)} – ${escapeHtml(SCHOOL.address.postalCode)}</p>
              </div>
              <div>
                <p class="font-bold text-navy">Official Email</p>
                <p><a href="mailto:${escapeAttr(SCHOOL.email)}" class="text-teal-campus font-semibold hover:underline break-all">${escapeHtml(SCHOOL.email)}</a></p>
              </div>
              <div>
                <p class="font-bold text-navy">UDISE Number</p>
                <p class="font-mono font-bold text-navy">${escapeHtml(SCHOOL.udise)}</p>
              </div>
              <div>
                <p class="font-bold text-navy">Office Hours</p>
                <p>${escapeHtml(SCHOOL.hours.office)}<br>${escapeHtml(SCHOOL.hours.closed)}</p>
              </div>
            </address>
          </div>

          <div class="overflow-hidden rounded-3xl border border-ivory-line bg-white shadow-card">
            <div class="p-4 border-b border-ivory-line flex items-center justify-between">
              <h3 class="font-display text-lg font-bold text-navy">Karanja Ghadge Location</h3>
              <a href="https://www.openstreetmap.org/?mlat=${SCHOOL.geo.latitude}&mlon=${SCHOOL.geo.longitude}#map=14/${SCHOOL.geo.latitude}/${SCHOOL.geo.longitude}" target="_blank" rel="noopener noreferrer" class="text-xs font-bold text-teal-campus hover:text-gold">Open Map ↗</a>
            </div>
            <iframe
              title="Map showing Karanja Ghadge, Wardha, Maharashtra"
              loading="lazy"
              referrerpolicy="no-referrer"
              class="h-64 w-full border-0"
              src="https://www.openstreetmap.org/export/embed.html?bbox=78.3846%2C21.1486%2C78.4446%2C21.1886&amp;layer=mapnik&amp;marker=${SCHOOL.geo.latitude}%2C${SCHOOL.geo.longitude}">
            </iframe>
          </div>
        </aside>
      </div>
    </section>
  `;

  return renderLayout({
    siteUrl,
    pathname: '/contact',
    title: 'Contact Us | Model Highschool And Junior College, Karanja Ghadge',
    description:
      'Official contact details for Model Highschool And Junior College, Court Road, Karanja Ghadge, Dist. Wardha, Maharashtra – 442203. UDISE 27080501213, Email: model.principal@rediffmail.com.',
    keywords: [
      'Model Highschool Karanja Ghadge contact',
      'model.principal@rediffmail.com',
      'UDISE 27080501213 Karanja Ghadge',
      'Court Road Karanja Ghadge Wardha 442203',
    ],
    breadcrumbs,
    extraSchemas: [
      {
        '@type': 'ContactPage',
        name: `Contact ${SCHOOL.name}`,
        url: `${siteUrl}/contact`,
      },
    ],
    body,
  });
}

function renderBlogsHubPage({ siteUrl, posts, categories, activeCategory, searchQuery }) {
  const relPrefix = getRelativePrefix('/blogs');
  const breadcrumbs = [
    { name: 'Home', url: '/' },
    { name: 'Blogs', url: '/blogs' },
  ];

  const body = `
    <section class="hero-mesh text-ivory py-16 sm:py-20">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        ${renderBreadcrumbBar(breadcrumbs, true)}
        <p class="text-xs font-bold uppercase tracking-[0.2em] text-gold-soft">Knowledge Hub &amp; SEO Guides</p>
        <h1 class="mt-2 font-display text-4xl font-bold sm:text-5xl">Education, Exam Prep &amp; Vocational Blogs</h1>
        <p class="mt-4 max-w-3xl text-base leading-relaxed text-ivory/82 sm:text-lg">Expert guides written for Maharashtra students and parents across Karanja Ghadge and Wardha district.</p>

        <form method="GET" action="/blogs" class="mt-7 flex flex-col sm:flex-row max-w-xl gap-2.5">
          ${activeCategory ? `<input type="hidden" name="category" value="${escapeAttr(activeCategory)}">` : ''}
          <input type="search" name="q" value="${escapeAttr(searchQuery)}" placeholder="Search SSC, HSC Vocational, Science, Admissions..." aria-label="Search blog articles" class="w-full min-h-[44px] rounded-xl border border-white/25 bg-white/10 px-4 py-3 text-base sm:text-sm text-ivory placeholder:text-ivory/60 focus:border-gold-bright focus:outline-none backdrop-blur-sm">
          <button type="submit" class="btn-gold w-full sm:w-auto min-h-[44px] text-sm px-5 py-3 shrink-0">Search</button>
        </form>
      </div>
    </section>

    <section class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div class="flex flex-nowrap overflow-x-auto pb-2 md:flex-wrap items-center gap-2.5 mb-8">
        <a href="/blogs" class="whitespace-nowrap shrink-0 min-h-[40px] inline-flex items-center rounded-full px-4 py-2 text-xs font-bold transition-colors ${
          !activeCategory ? 'bg-navy text-ivory' : 'border border-ivory-line bg-white text-navy hover:border-gold'
        }">All Topics</a>
        ${categories
          .map(
            (cat) => `<a href="/blogs?category=${encodeURIComponent(cat)}" class="whitespace-nowrap shrink-0 min-h-[40px] inline-flex items-center rounded-full px-4 py-2 text-xs font-bold transition-colors ${
              activeCategory === cat ? 'bg-navy text-ivory' : 'border border-ivory-line bg-white text-navy hover:border-gold'
            }">${escapeHtml(cat)}</a>`
          )
          .join('')}
      </div>

      ${
        posts.length === 0
          ? `<div class="rounded-3xl border border-ivory-line bg-white p-12 text-center">
              <h2 class="font-display text-2xl font-bold text-navy">No matching articles found</h2>
              <p class="mt-2 text-sm text-ink-muted">Try another keyword or browse all our educational guides.</p>
              <a href="/blogs" class="mt-5 inline-flex btn-primary text-sm">Show All Blogs</a>
            </div>`
          : `<div class="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              ${posts.map((post) => renderBlogCard(post, relPrefix)).join('')}
            </div>`
      }
    </section>
  `;

  return renderLayout({
    siteUrl,
    pathname: '/blogs',
    title: 'Education Blog | SSC, HSC Vocational & Admissions — Model Highschool',
    description:
      'Read guides on School (SSC), Arts/Commerce/Science streams, HSC Vocational (Electrical, Construction, Automobile), MHT-CET/NEET/JEE tips & admissions in Karanja Ghadge.',
    keywords: [
      'education blog Karanja Ghadge',
      'HSC Vocational blog Maharashtra',
      'SSC HSC exam tips Maharashtra',
      'stream selection after 10th',
    ],
    breadcrumbs,
    body,
  });
}

function renderBlogPostPage({ siteUrl, post, relatedPosts }) {
  const pathname = `/blogs/${post.slug}`;
  const relPrefix = getRelativePrefix(pathname);
  const breadcrumbs = [
    { name: 'Home', url: '/' },
    { name: 'Blogs', url: '/blogs' },
    { name: post.title, url: pathname },
  ];
  const fullShareUrl = encodeURIComponent(`${siteUrl}${pathname}`);
  const shareTitle = encodeURIComponent(post.title);

  const body = `
    <article>
      <header class="hero-mesh text-ivory py-14 sm:py-20">
        <div class="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          ${renderBreadcrumbBar(breadcrumbs, true)}
          <span class="inline-flex rounded-full border border-gold-bright/50 bg-white/10 px-3.5 py-1 text-xs font-bold text-gold-soft">${escapeHtml(post.category)}</span>
          <h1 class="mt-4 font-display text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">${escapeHtml(post.title)}</h1>
          <div class="mt-6 flex flex-wrap items-center gap-4 text-xs text-ivory/80 sm:text-sm">
            <span>By <strong class="text-ivory">${escapeHtml(post.author)}</strong></span>
            <span aria-hidden="true">·</span>
            <time datetime="${escapeAttr(post.published_at)}">${escapeHtml(formatDate(post.published_at))}</time>
            <span aria-hidden="true">·</span>
            <span>${escapeHtml(post.reading_time)} min read</span>
          </div>
        </div>
      </header>

      <div class="mx-auto max-w-4xl px-4 -mt-10 relative z-10 sm:px-6 lg:px-8">
        <div class="overflow-hidden rounded-3xl border border-ivory-line bg-navy p-2 shadow-elevated">
          <img src="${relPrefix}${escapeAttr(post.cover_image)}" alt="${escapeAttr(post.cover_alt)}" width="1200" height="675" fetchpriority="high" class="w-full h-auto rounded-2xl">
        </div>
      </div>

      <div class="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <div class="prose-school">
          ${post.content}
        </div>

        <div class="mt-12 rounded-2xl border border-ivory-line bg-white p-6 space-y-5">
          <div class="flex flex-wrap gap-2">
            ${String(post.meta_keywords || '')
              .split(',')
              .map((k) => k.trim())
              .filter(Boolean)
              .map(
                (k) => `<span class="rounded-full bg-ivory-warm px-3 py-1 text-xs font-medium text-navy/80">#${escapeHtml(k)}</span>`
              )
              .join('')}
          </div>
          <div class="flex flex-wrap items-center justify-between gap-4 border-t border-ivory-line pt-4">
            <p class="text-sm font-bold text-navy">Share this guide:</p>
            <div class="flex flex-wrap gap-2.5 text-xs font-bold">
              <a href="https://api.whatsapp.com/send?text=${shareTitle}%20${fullShareUrl}" target="_blank" rel="noopener noreferrer" class="rounded-lg bg-teal-campus px-3.5 py-2 text-ivory hover:opacity-90">WhatsApp</a>
              <a href="https://twitter.com/intent/tweet?text=${shareTitle}&url=${fullShareUrl}" target="_blank" rel="noopener noreferrer" class="rounded-lg bg-navy px-3.5 py-2 text-ivory hover:opacity-90">X / Twitter</a>
              <a href="https://www.facebook.com/sharer/sharer.php?u=${fullShareUrl}" target="_blank" rel="noopener noreferrer" class="rounded-lg bg-navy-mid px-3.5 py-2 text-ivory hover:opacity-90">Facebook</a>
            </div>
          </div>
        </div>

        <div class="mt-10 rounded-3xl bg-navy p-7 text-ivory flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div>
            <p class="text-xs font-bold uppercase tracking-widest text-gold-soft">Est. ${escapeHtml(SCHOOL.founded)} · UDISE ${escapeHtml(SCHOOL.udise)}</p>
            <h2 class="mt-1 font-display text-2xl font-bold">Ready to Join Model Highschool And Junior College?</h2>
            <p class="mt-1 text-sm text-ivory/80">Enquire for School (up to 10th), Arts, Commerce, Science &amp; HSC Vocational.</p>
          </div>
          <a href="/admissions" class="btn-gold text-sm shrink-0">Apply Now →</a>
        </div>
      </div>
    </article>

    ${
      relatedPosts.length > 0
        ? `<section class="bg-ivory-warm border-t border-ivory-line py-16">
            <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <h2 class="font-display text-3xl font-bold text-navy mb-8">Related Articles</h2>
              <div class="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
                ${relatedPosts.map((p) => renderBlogCard(p, relPrefix)).join('')}
              </div>
            </div>
          </section>`
        : ''
    }
  `;

  return renderLayout({
    siteUrl,
    pathname,
    title: post.meta_title || post.title,
    description: post.meta_description,
    keywords: post.meta_keywords,
    ogImage: post.cover_image,
    ogType: 'article',
    publishedTime: post.published_at,
    modifiedTime: (post.updated_at || post.published_at).slice(0, 10),
    breadcrumbs,
    extraSchemas: [buildBlogPostingSchema(siteUrl, post)],
    body,
  });
}

function renderGalleryPage({ siteUrl }) {
  const relPrefix = getRelativePrefix('/gallery');
  const breadcrumbs = [
    { name: 'Home', url: '/' },
    { name: 'Gallery', url: '/gallery' },
  ];

  const body = `
    <section class="hero-mesh text-ivory py-16 sm:py-20">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        ${renderBreadcrumbBar(breadcrumbs, true)}
        <p class="text-xs font-bold uppercase tracking-[0.2em] text-gold-soft">Authentic School Moments</p>
        <h1 class="mt-2 font-display text-4xl font-bold sm:text-5xl">Campus Photo Gallery</h1>
        <p class="mt-4 max-w-3xl text-base leading-relaxed text-ivory/82 sm:text-lg">Browse ${GALLERY_IMAGES.length} real photographs from ${escapeHtml(SCHOOL.name)} — campus assembly, ISRO Space on Wheels, science exhibitions, student elections, award ceremonies, merit lists, and press highlights.</p>
      </div>
    </section>

    <section id="gallery-section" class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <!-- Category Filter Chips (horizontally scrollable on mobile, centered wrapping on md+) -->
      <div class="mb-8 space-y-3">
        <div class="flex flex-nowrap overflow-x-auto pb-2 gap-2 md:flex-wrap md:justify-center" role="group" aria-label="Filter gallery by category">
          ${GALLERY_CATEGORIES.map((cat, idx) => {
            const count = cat === 'All' ? GALLERY_IMAGES.length : GALLERY_IMAGES.filter((i) => i.category === cat).length;
            return `<button type="button" data-gallery-filter="${escapeAttr(cat)}" aria-pressed="${idx === 0 ? 'true' : 'false'}" class="gallery-filter-btn whitespace-nowrap shrink-0 min-h-[44px] rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
              idx === 0
                ? 'bg-navy text-ivory'
                : 'border border-ivory-line bg-white text-navy hover:border-gold'
            }">${escapeHtml(cat)} (${count})</button>`;
          }).join('')}
        </div>
        <p id="gallery-count-label" class="text-center text-xs font-semibold text-ink-muted">Showing ${GALLERY_IMAGES.length} photos · Click any photo to enlarge</p>
      </div>

      <!-- Responsive Photo Grid (2 cols mobile, 3 tablet, 4 desktop) -->
      <div id="gallery-grid" class="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
        ${GALLERY_IMAGES.map(
          (item) => `<button type="button" data-gallery-category="${escapeAttr(item.category)}" data-lightbox-src="${relPrefix}${escapeAttr(item.src)}" data-lightbox-caption="${escapeAttr(`${item.title} — ${item.category}`)}" class="gallery-item card-lift group text-left overflow-hidden rounded-2xl border border-ivory-line bg-white shadow-card focus:outline-none focus:ring-2 focus:ring-gold">
            <div class="aspect-[4/3] overflow-hidden bg-navy">
              <img src="${relPrefix}${escapeAttr(item.src)}" alt="${escapeAttr(item.alt)}" width="${item.width}" height="${item.height}" loading="lazy" decoding="async" class="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105">
            </div>
            <div class="p-3 sm:p-4">
              <p class="text-[10px] font-bold uppercase tracking-wider text-gold">${escapeHtml(item.category)}</p>
              <h2 class="mt-0.5 font-display text-sm sm:text-base font-bold leading-snug text-navy group-hover:text-teal-campus transition-colors line-clamp-2">${escapeHtml(item.title)}</h2>
            </div>
          </button>`
        ).join('')}
      </div>
    </section>
  `;

  return renderLayout({
    siteUrl,
    pathname: '/gallery',
    title: 'Campus Photo Gallery | Model Highschool And Junior College, Karanja Ghadge',
    description: `Explore ${GALLERY_IMAGES.length} official photos of Model Highschool And Junior College, Karanja Ghadge — campus, Space on Wheels, science exhibitions, elections, awards & merit lists.`,
    keywords: [
      'Model Highschool Karanja Ghadge photos',
      'Karanja Ghadge school gallery',
      'ISRO Space on Wheels Karanja Ghadge',
      'Model Highschool merit list achievers',
    ],
    ogImage: 'assets/images/school-campus.jpg',
    breadcrumbs,
    body,
  });
}

function renderNotFoundPage({ siteUrl, pathname }) {
  const body = `
    <section class="mx-auto max-w-3xl px-4 py-24 text-center">
      <p class="font-display text-7xl font-bold text-gold">404</p>
      <h1 class="mt-4 font-display text-3xl font-bold text-navy sm:text-4xl">Page Not Found</h1>
      <p class="mt-3 text-base text-ink-muted">The page you requested could not be found. Explore our home page, academic programs, staff directory, or educational blogs.</p>
      <div class="mt-8 flex flex-wrap justify-center gap-3">
        <a href="/" class="btn-primary text-sm">Back to Home</a>
        <a href="/staff" class="btn-outline text-sm">Staff Directory</a>
        <a href="/admissions" class="btn-gold text-sm">Admissions</a>
      </div>
    </section>
  `;
  return renderLayout({
    siteUrl,
    pathname: pathname || '/404',
    title: 'Page Not Found (404) | Model Highschool And Junior College',
    description: 'The requested page was not found on Model Highschool And Junior College, Karanja Ghadge.',
    robots: 'noindex, follow',
    body,
  });
}

module.exports = {
  renderHomePage,
  renderAboutPage,
  renderAcademicsPage,
  renderAdmissionsPage,
  renderContactPage,
  renderBlogsHubPage,
  renderBlogPostPage,
  renderGalleryPage,
  renderNotFoundPage,
};
