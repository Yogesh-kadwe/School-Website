'use strict';

const { SCHOOL, JS_VERSION, RECAPTCHA_SITE_KEY, getRelativePrefix } = require('../config');
const { renderSeoHead, escapeHtml, escapeAttr } = require('../seo');

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/academics', label: 'Academics' },
  { href: '/staff', label: 'Staff' },
  { href: '/gallery', label: 'Gallery' },
  { href: '/blogs', label: 'Blogs' },
  { href: '/contact', label: 'Contact' },
];

function renderLayout({
  siteUrl,
  pathname,
  title,
  description,
  keywords,
  ogImage,
  ogType,
  robots,
  breadcrumbs,
  extraSchemas,
  publishedTime,
  modifiedTime,
  body,
  isAdmin = false,
}) {
  const relPrefix = getRelativePrefix(pathname);
  const head = renderSeoHead({
    siteUrl,
    pathname,
    title,
    description,
    keywords,
    ogImage,
    ogType,
    robots,
    breadcrumbs,
    extraSchemas,
    publishedTime,
    modifiedTime,
    relPrefix,
  });

  const navDesktop = NAV_LINKS.map((item) => {
    const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
    return `<a href="${item.href}" class="nav-link text-sm font-semibold transition-colors ${
      active ? 'text-navy' : 'text-ink-muted hover:text-navy'
    }" ${active ? 'aria-current="page"' : ''}>${escapeHtml(item.label)}</a>`;
  }).join('');

  const navMobile = NAV_LINKS.map((item) => {
    const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
    return `<a href="${item.href}" class="block rounded-xl px-4 py-3 text-base font-semibold transition-colors ${
      active ? 'bg-navy text-ivory' : 'text-navy hover:bg-ivory-warm'
    }" ${active ? 'aria-current="page"' : ''}>${escapeHtml(item.label)}</a>`;
  }).join('');

  const recaptchaHead = RECAPTCHA_SITE_KEY
    ? `\n  <meta name="recaptcha-site-key" content="${escapeAttr(RECAPTCHA_SITE_KEY)}">\n  <script src="https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(RECAPTCHA_SITE_KEY)}" async defer></script>`
    : '';

  return `<!DOCTYPE html>
<html lang="en-IN">
<head>
  ${head}${recaptchaHead}
</head>
<body class="bg-ivory text-ink antialiased selection:bg-gold-soft selection:text-navy">
  <div id="scroll-progress" aria-hidden="true"></div>
  <a href="#main-content" class="skip-link">Skip to main content</a>

  <!-- Top Utility Strip -->
  ${
    isAdmin
      ? ''
      : `<div class="bg-navy-deep text-ivory/90 text-xs">
    <div class="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6 lg:px-8">
      <div class="flex flex-wrap items-center gap-x-4 gap-y-1">
        <span class="inline-flex items-center gap-1.5">
          <svg class="h-3.5 w-3.5 text-gold-bright shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0l-4.243-4.243a8 8 0 1111.314 0z"/><path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
          <span>${escapeHtml(SCHOOL.address.street)}, ${escapeHtml(SCHOOL.address.locality)}, Dist. ${escapeHtml(SCHOOL.address.district)} – ${escapeHtml(SCHOOL.address.postalCode)}</span>
        </span>
        <a href="mailto:${escapeAttr(SCHOOL.email)}" class="hidden sm:inline-flex items-center gap-1.5 hover:text-gold-bright transition-colors">
          <svg class="h-3.5 w-3.5 text-gold-bright shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
          <span>${escapeHtml(SCHOOL.email)}</span>
        </a>
      </div>
      <div class="flex items-center gap-4">
        <span class="hidden md:inline text-gold-soft font-medium">Est. ${escapeHtml(SCHOOL.founded)} · UDISE: ${escapeHtml(SCHOOL.udise)}</span>
        <a href="/admin" class="text-ivory/75 hover:text-gold-bright transition-colors font-medium">Admin Portal</a>
      </div>
    </div>
  </div>`
  }

  <!-- Sticky Primary Navigation Header -->
  <header id="site-header" class="site-header sticky top-0 z-40 border-b border-ivory-line bg-ivory/95">
    <div class="mx-auto flex h-20 max-w-7xl items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6 lg:px-8">
      <a href="/" class="flex items-center gap-2 sm:gap-3 group min-w-0 flex-1 lg:flex-initial" aria-label="${escapeAttr(`${SCHOOL.brandFull}, ${SCHOOL.address.locality} — Home`)}">
        <img src="${relPrefix}assets/images/school-logo.png" alt="${escapeAttr(`${SCHOOL.name} Official Logo — ${SCHOOL.society}`)}" width="72" height="48" class="h-10 sm:h-12 w-auto shrink-0 rounded-md bg-white p-0.5 shadow-sm transition-transform duration-300 group-hover:scale-105">
        <div class="leading-tight min-w-0">
          <span class="block font-display text-[15px] sm:text-lg lg:text-xl font-bold tracking-tight text-navy leading-none truncate">Model Highschool</span>
          <p class="text-[11px] font-semibold tracking-wide text-teal-campus sm:text-xs truncate">And Junior College · Est. ${escapeHtml(SCHOOL.founded)}</p>
        </div>
      </a>

      <nav aria-label="Primary Navigation" class="hidden lg:flex items-center gap-6">
        ${navDesktop}
      </nav>

      <div class="flex items-center gap-2 sm:gap-3 shrink-0">
        ${
          isAdmin
            ? `<a href="/" class="btn-outline text-xs sm:text-sm py-2.5 px-3 sm:px-4 min-h-[44px]">← Public Site</a>`
            : `<a href="/admissions" class="hidden sm:inline-flex btn-gold text-sm py-2.5 px-4 min-h-[44px]">
                <span>Apply Now</span>
                <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6"/></svg>
              </a>`
        }
        <button id="mobile-menu-btn" type="button" aria-label="Open navigation menu" aria-expanded="false" aria-controls="mobile-menu" class="inline-flex lg:hidden min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-ivory-line bg-white p-2.5 text-navy hover:border-gold transition-colors">
          <svg id="menu-icon-open" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16"/></svg>
          <svg id="menu-icon-close" class="h-5 w-5 hidden" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
        </button>
      </div>
    </div>

    <!-- Mobile Navigation Drawer (scrollable on short/landscape screens) -->
    <div id="mobile-menu" class="hidden lg:hidden max-h-[calc(100vh-5rem)] overflow-y-auto border-t border-ivory-line bg-ivory px-4 pb-6 pt-3 shadow-elevated">
      <nav aria-label="Mobile Navigation" class="space-y-1.5">
        ${navMobile}
      </nav>
      <div class="mt-4 pt-4 border-t border-ivory-line flex flex-col gap-2.5">
        <a href="/admissions" class="btn-gold w-full min-h-[44px] text-sm">Admission Enquiry</a>
        <a href="mailto:${escapeAttr(SCHOOL.email)}" class="btn-outline w-full min-h-[44px] text-xs sm:text-sm break-all">${escapeHtml(SCHOOL.email)}</a>
      </div>
    </div>
  </header>

  <main id="main-content">
    ${body}
  </main>

  <!-- Rich Editorial Footer with Local SEO NAP & Legal Links -->
  <footer class="bg-navy-deep text-ivory/85 border-t-4 border-gold">
    <div class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
      <div class="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
        <!-- Brand Column -->
        <div class="lg:col-span-4 space-y-4">
          <a href="/" class="inline-flex items-center gap-3">
            <img src="${relPrefix}assets/images/school-logo.png" alt="${escapeAttr(`${SCHOOL.name} Official Crest — ${SCHOOL.society}`)}" width="96" height="64" class="h-16 w-auto shrink-0 rounded-xl bg-white p-1.5 shadow-md">
            <div class="leading-tight">
              <p class="font-display text-lg font-bold text-ivory">Model Highschool</p>
              <p class="text-xs font-medium tracking-wide text-gold-soft">And Junior College, Karanja (Gh.)</p>
              <p class="text-[11px] text-ivory/70 mt-0.5">${escapeHtml(SCHOOL.society)}</p>
            </div>
          </a>
          <p class="text-sm leading-relaxed text-ivory/75 max-w-sm">
            Established in ${escapeHtml(SCHOOL.founded)} and managed by ${escapeHtml(SCHOOL.society)}. Offering School education up to 10th Standard, Junior College in Arts, Commerce and Science, and HSC Vocational Courses in Electrical, Construction and Automobile Technology.
          </p>
          <p class="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-white/5 px-3 py-1 text-[11px] font-bold tracking-wider text-gold-soft uppercase">
            ${escapeHtml(SCHOOL.motto)}
          </p>
        </div>

        <!-- Quick Links -->
        <div class="lg:col-span-2">
          <h3 class="font-display text-base font-bold text-ivory mb-4">Explore</h3>
          <ul class="space-y-2.5 text-sm text-ivory/75">
            <li><a href="/" class="hover:text-gold-bright transition-colors">Home</a></li>
            <li><a href="/about" class="hover:text-gold-bright transition-colors">About &amp; Management</a></li>
            <li><a href="/academics" class="hover:text-gold-bright transition-colors">Academics &amp; Vocational</a></li>
            <li><a href="/staff" class="hover:text-gold-bright transition-colors">Faculty &amp; Staff (61)</a></li>
            <li><a href="/gallery" class="hover:text-gold-bright transition-colors">Campus Gallery</a></li>
            <li><a href="/admissions" class="hover:text-gold-bright transition-colors">Admissions</a></li>
            <li><a href="/blogs" class="hover:text-gold-bright transition-colors">Educational Blogs</a></li>
            <li><a href="/contact" class="hover:text-gold-bright transition-colors">Contact &amp; Map</a></li>
          </ul>
        </div>

        <!-- Legal & Privacy -->
        <div class="lg:col-span-3">
          <h3 class="font-display text-base font-bold text-ivory mb-4">Compliance &amp; Policies</h3>
          <ul class="space-y-2.5 text-sm text-ivory/75">
            <li><a href="/terms-and-conditions" class="hover:text-gold-bright transition-colors">Terms &amp; Conditions</a></li>
            <li><a href="/privacy-policy" class="hover:text-gold-bright transition-colors">Privacy Policy</a></li>
            <li><a href="/cookie-policy" class="hover:text-gold-bright transition-colors">Cookie Policy</a></li>
            <li><a href="/gdpr-compliance" class="hover:text-gold-bright transition-colors">GDPR Compliance</a></li>
            <li><button type="button" data-open-cookie-prefs class="hover:text-gold-bright transition-colors text-left">Manage Cookie Preferences</button></li>
            <li><a href="/sitemap.xml" class="hover:text-gold-bright transition-colors">XML Sitemap</a></li>
            <li><a href="/robots.txt" class="hover:text-gold-bright transition-colors">Robots.txt</a></li>
          </ul>
        </div>

        <!-- Local SEO NAP Address -->
        <div class="lg:col-span-3">
          <h3 class="font-display text-base font-bold text-ivory mb-4">Official Details</h3>
          <address class="not-italic space-y-2.5 text-sm text-ivory/78 leading-relaxed">
            <p class="font-semibold text-ivory">${escapeHtml(SCHOOL.name)}</p>
            <p>${escapeHtml(SCHOOL.address.street)}, ${escapeHtml(SCHOOL.address.locality)},<br>Dist. ${escapeHtml(SCHOOL.address.district)}, ${escapeHtml(SCHOOL.address.region)} – ${escapeHtml(SCHOOL.address.postalCode)}</p>
            <p><a href="mailto:${escapeAttr(SCHOOL.email)}" class="text-gold-soft hover:text-gold-bright transition-colors break-all">${escapeHtml(SCHOOL.email)}</a></p>
            <p class="text-xs text-ivory/85 font-semibold">UDISE No.: ${escapeHtml(SCHOOL.udise)}</p>
            <p class="text-xs text-ivory/65">Established: ${escapeHtml(SCHOOL.founded)} · Managed by ${escapeHtml(SCHOOL.society)}</p>
          </address>
        </div>
      </div>

      <div class="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-ivory/65 sm:flex-row">
        <p>© ${new Date().getFullYear()} ${escapeHtml(SCHOOL.brandFull)}. All rights reserved.</p>
        <p>Court Road, Karanja Ghadge, Dist. Wardha, Maharashtra – 442203</p>
      </div>
      <p class="mt-4 text-center text-[11px] leading-relaxed text-ivory/55">
        Disclaimer: This is an unofficial website. This site is developed solely for learning and educational purposes.
      </p>
    </div>
  </footer>

  <!-- GDPR Cookie Consent Banner -->
  <div id="cookie-banner" role="dialog" aria-modal="false" aria-labelledby="cookie-banner-title" class="hidden-banner fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-4xl rounded-2xl border border-gold/40 bg-navy-deep/95 p-5 text-ivory shadow-elevated backdrop-blur-md sm:p-6">
    <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div class="space-y-1.5 max-w-2xl">
        <h2 id="cookie-banner-title" class="font-display text-lg font-bold text-ivory flex items-center gap-2">
          <span class="inline-block h-2.5 w-2.5 rounded-full bg-gold-bright"></span>
          Your Privacy &amp; Cookie Choices
        </h2>
        <p class="text-xs leading-relaxed text-ivory/80 sm:text-sm">
          We use essential cookies to keep forms and security working properly, and optional cookies (with your consent) to remember preferences and improve our educational resources. Read our
          <a href="/cookie-policy" class="underline text-gold-soft hover:text-ivory">Cookie Policy</a> &amp;
          <a href="/privacy-policy" class="underline text-gold-soft hover:text-ivory">Privacy Policy</a>.
        </p>
      </div>
      <div class="flex flex-wrap items-center gap-2.5 shrink-0">
        <button id="cookie-reject-btn" type="button" class="min-h-[44px] flex-1 sm:flex-initial rounded-xl border border-white/25 px-4 py-2 text-xs font-semibold text-ivory hover:bg-white/10 transition-colors sm:text-sm">Reject Optional</button>
        <button id="cookie-customize-btn" type="button" class="min-h-[44px] flex-1 sm:flex-initial rounded-xl border border-gold-bright/60 px-4 py-2 text-xs font-semibold text-gold-soft hover:bg-white/10 transition-colors sm:text-sm">Customize</button>
        <button id="cookie-accept-btn" type="button" class="min-h-[44px] w-full sm:w-auto btn-gold text-xs py-2 px-4 sm:text-sm">Accept All</button>
      </div>
    </div>
  </div>

  <!-- Cookie Preferences Modal -->
  <div id="cookie-modal" role="dialog" aria-modal="true" aria-labelledby="cookie-modal-title" class="hidden fixed inset-0 z-[60] flex items-center justify-center bg-navy-deep/70 p-3 sm:p-4 backdrop-blur-sm">
    <div class="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-ivory-line bg-white p-5 sm:p-7 shadow-elevated">
      <div class="flex items-start justify-between gap-4 border-b border-ivory-line pb-4">
        <div>
          <h2 id="cookie-modal-title" class="font-display text-2xl font-bold text-navy">Cookie Preferences</h2>
          <p class="mt-1 text-sm text-ink-muted">Choose which cookie categories you allow under GDPR.</p>
        </div>
        <button id="cookie-modal-close" type="button" aria-label="Close preferences" class="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-ink-muted hover:bg-ivory-warm hover:text-navy">
          <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
        </button>
      </div>
      <div class="mt-5 space-y-4">
        <div class="flex items-start justify-between gap-4 rounded-xl border border-ivory-line bg-ivory p-4">
          <div>
            <p class="text-sm font-bold text-navy">Strictly Necessary Cookies</p>
            <p class="mt-0.5 text-xs text-ink-muted">Required for security, form validation, admin sessions, and storing your consent choice.</p>
          </div>
          <span class="shrink-0 rounded-full bg-teal-mint px-2.5 py-1 text-[11px] font-bold text-teal-campus">Always On</span>
        </div>
        <label class="flex items-start justify-between gap-4 rounded-xl border border-ivory-line bg-white p-4 cursor-pointer hover:border-gold/50 transition-colors">
          <div>
            <p class="text-sm font-bold text-navy">Functional Preferences</p>
            <p class="mt-0.5 text-xs text-ink-muted">Remembers your preferred blog category filter and UI settings across visits.</p>
          </div>
          <input id="pref-functional" type="checkbox" class="mt-1 h-5 w-5 rounded border-gray-300 text-navy focus:ring-gold">
        </label>
        <label class="flex items-start justify-between gap-4 rounded-xl border border-ivory-line bg-white p-4 cursor-pointer hover:border-gold/50 transition-colors">
          <div>
            <p class="text-sm font-bold text-navy">Analytics &amp; Performance</p>
            <p class="mt-0.5 text-xs text-ink-muted">Helps us understand which educational guides parents and students find most helpful.</p>
          </div>
          <input id="pref-analytics" type="checkbox" class="mt-1 h-5 w-5 rounded border-gray-300 text-navy focus:ring-gold">
        </label>
      </div>
      <div class="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-ivory-line pt-4">
        <button id="cookie-save-btn" type="button" class="btn-primary text-sm py-2.5 px-5">Save Preferences</button>
      </div>
    </div>
  </div>

  <!-- Image Lightbox Modal with Prev / Next & Keyboard Navigation -->
  <div id="lightbox-modal" role="dialog" aria-modal="true" aria-label="Campus image preview" class="hidden fixed inset-0 z-[60] flex items-center justify-center bg-navy-deep/90 p-2 sm:p-6 backdrop-blur-sm">
    <div class="relative max-w-5xl w-full max-h-[94vh] flex flex-col rounded-2xl overflow-hidden bg-navy-deep border border-white/15 shadow-elevated">
      <div class="absolute right-2.5 top-2.5 z-20 flex items-center gap-2">
        <span id="lightbox-counter" class="rounded-full bg-navy-deep/90 border border-white/20 px-3 py-1.5 text-xs font-bold text-gold-soft tabular-nums">1 / 1</span>
        <button id="lightbox-close" type="button" aria-label="Close preview" class="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full bg-navy-deep/90 border border-white/25 text-ivory hover:bg-gold hover:text-navy-deep transition-colors focus:outline-none focus:ring-2 focus:ring-gold">
          <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
        </button>
      </div>

      <button id="lightbox-prev" type="button" aria-label="Previous photo" class="hidden absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-20 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full bg-navy-deep/90 border border-white/25 text-ivory hover:bg-gold hover:text-navy-deep transition-colors focus:outline-none focus:ring-2 focus:ring-gold">
        <svg class="h-5 w-5 sm:h-6 sm:w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7"/></svg>
      </button>

      <button id="lightbox-next" type="button" aria-label="Next photo" class="hidden absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-20 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full bg-navy-deep/90 border border-white/25 text-ivory hover:bg-gold hover:text-navy-deep transition-colors focus:outline-none focus:ring-2 focus:ring-gold">
        <svg class="h-5 w-5 sm:h-6 sm:w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"/></svg>
      </button>

      <div class="flex items-center justify-center bg-navy-deep min-h-[220px] flex-1 px-2 pt-16 pb-2 sm:px-16">
        <img id="lightbox-img" src="" alt="" class="max-h-[66vh] sm:max-h-[72vh] w-auto max-w-full object-contain rounded-lg">
      </div>
      <div class="px-4 sm:px-5 py-3 bg-navy-deep border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
        <p id="lightbox-caption" class="text-xs sm:text-sm text-ivory/95 font-medium"></p>
        <p class="text-[11px] text-ivory/60 hidden sm:block">Use ← / → arrow keys to browse · Esc to close</p>
      </div>
    </div>
  </div>

  <!-- Toast Notification Container -->
  <div id="toast-container" aria-live="polite" class="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:bottom-5 z-[70] flex flex-col gap-2 sm:max-w-sm"></div>

  <script src="${relPrefix}assets/js/main.js?v=${JS_VERSION}" defer></script>
</body>
</html>`;
}

module.exports = { renderLayout };
