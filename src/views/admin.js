'use strict';

const { SCHOOL, ADMIN_JS_VERSION } = require('../config');
const { escapeHtml } = require('../seo');
const { renderLayout } = require('./layout');

function renderAdminLoginPage({ siteUrl, oauthError = '' }) {
  const oauthErrorBox = oauthError
    ? `<div role="alert" class="mb-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm font-medium text-red-700">${escapeHtml(oauthError)}</div>`
    : '';

  const body = `
    <section class="mx-auto max-w-md px-4 py-16 sm:py-24">
      <div class="rounded-3xl border border-ivory-line bg-white p-8 shadow-elevated">
        <div class="flex flex-col items-center text-center mb-7">
          <img src="assets/images/school-logo.png" alt="${escapeHtml(SCHOOL.name)} Official Logo" width="160" height="107" class="h-24 w-auto mb-3 rounded-xl bg-white p-1 shadow-sm">
          <h1 class="font-display text-3xl font-bold text-navy">Admin Portal</h1>
          <p class="mt-1 text-sm text-ink-muted">${escapeHtml(SCHOOL.name)}</p>
        </div>

        ${oauthErrorBox}

        <form id="admin-login-form" class="space-y-4">
          <div>
            <label for="admin-user" class="block text-sm font-semibold text-navy mb-1">Username</label>
            <input id="admin-user" name="username" type="text" required autocomplete="username" class="form-field" placeholder="admin">
          </div>
          <div>
            <label for="admin-pass" class="block text-sm font-semibold text-navy mb-1">Password</label>
            <input id="admin-pass" name="password" type="password" required autocomplete="current-password" class="form-field" placeholder="••••••••">
          </div>
          <div id="admin-login-error" class="hidden rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm font-medium text-red-700"></div>
          <button type="submit" class="btn-primary w-full min-h-[44px] py-3 text-sm">Sign In Securely</button>
        </form>

        <div class="my-5 flex items-center gap-3 text-xs text-ink-muted">
          <span class="h-px flex-1 bg-ivory-line"></span>
          <span class="font-semibold uppercase tracking-wider">or</span>
          <span class="h-px flex-1 bg-ivory-line"></span>
        </div>

        <a href="/auth/google" class="inline-flex w-full min-h-[44px] items-center justify-center gap-3 rounded-xl border border-ivory-line bg-white px-4 py-2.5 text-sm font-semibold text-navy shadow-sm hover:border-gold hover:bg-ivory transition-colors">
          <svg class="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/>
            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/>
            <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/>
            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/>
          </svg>
          <span>Continue with Google</span>
        </a>

        <p class="mt-5 text-center text-xs text-ink-muted">Protected route · HttpOnly session cookie · Not indexed by search engines.</p>
      </div>
    </section>
    <script src="assets/js/admin.js?v=${ADMIN_JS_VERSION}" defer></script>
  `;

  return renderLayout({
    siteUrl,
    pathname: '/admin',
    title: 'Admin Portal | Model Highschool And Junior College',
    description: 'Secure staff administration dashboard.',
    robots: 'noindex, nofollow',
    isAdmin: true,
    body,
  });
}

function renderAdminDashboardPage({ siteUrl, adminUser }) {
  const body = `
    <section class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <!-- Top Bar -->
      <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-ivory-line pb-6">
        <div>
          <p class="text-xs font-bold uppercase tracking-widest text-gold">Staff Dashboard</p>
          <h1 class="font-display text-3xl font-bold text-navy">Welcome, ${escapeHtml(adminUser)}</h1>
          <p class="text-sm text-ink-muted">Manage admissions, messages, GDPR requests &amp; SEO blog articles.</p>
        </div>
        <div class="flex flex-wrap gap-2.5">
          <a href="/sitemap.xml" target="_blank" class="btn-outline text-xs py-2 px-3.5">View Sitemap XML</a>
          <button id="admin-logout-btn" type="button" class="rounded-xl bg-navy px-4 py-2 text-xs font-bold text-ivory hover:bg-navy-deep transition-colors">Sign Out</button>
        </div>
      </div>

      <!-- KPI Cards -->
      <div class="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-6">
        <div class="rounded-2xl border border-ivory-line bg-white p-5 shadow-sm">
          <p class="text-xs font-bold uppercase tracking-wider text-ink-muted">Admissions</p>
          <p id="stat-admissions" class="mt-2 font-display text-3xl font-bold text-navy">—</p>
          <p id="stat-admissions-new" class="mt-1 text-xs font-semibold text-teal-campus">0 new</p>
        </div>
        <div class="rounded-2xl border border-ivory-line bg-white p-5 shadow-sm">
          <p class="text-xs font-bold uppercase tracking-wider text-ink-muted">Messages</p>
          <p id="stat-contacts" class="mt-2 font-display text-3xl font-bold text-navy">—</p>
          <p id="stat-contacts-new" class="mt-1 text-xs font-semibold text-teal-campus">0 new</p>
        </div>
        <div class="rounded-2xl border border-ivory-line bg-white p-5 shadow-sm">
          <p class="text-xs font-bold uppercase tracking-wider text-ink-muted">Staff Total</p>
          <p id="stat-staff" class="mt-2 font-display text-3xl font-bold text-navy">—</p>
          <p id="stat-management" class="mt-1 text-xs font-semibold text-gold">3 management</p>
        </div>
        <div class="rounded-2xl border border-ivory-line bg-white p-5 shadow-sm">
          <p class="text-xs font-bold uppercase tracking-wider text-ink-muted">GDPR Queue</p>
          <p id="stat-gdpr" class="mt-2 font-display text-3xl font-bold text-navy">—</p>
          <p id="stat-gdpr-pending" class="mt-1 text-xs font-semibold text-gold">0 pending</p>
        </div>
        <div class="rounded-2xl border border-ivory-line bg-white p-5 shadow-sm">
          <p class="text-xs font-bold uppercase tracking-wider text-ink-muted">SEO Blogs</p>
          <p id="stat-blogs" class="mt-2 font-display text-3xl font-bold text-navy">—</p>
          <p class="mt-1 text-xs text-ink-muted">Auto-synced sitemap</p>
        </div>
        <div class="rounded-2xl border border-ivory-line bg-white p-5 shadow-sm">
          <p class="text-xs font-bold uppercase tracking-wider text-ink-muted">Cookie Opt-Ins</p>
          <p id="stat-consents" class="mt-2 font-display text-3xl font-bold text-navy">—</p>
          <p class="mt-1 text-xs text-ink-muted">Logged choices</p>
        </div>
      </div>

      <!-- Tab Navigation -->
      <div class="mt-8 flex flex-wrap gap-2 border-b border-ivory-line pb-3" role="tablist">
        <button type="button" data-tab="admissions" class="admin-tab rounded-xl bg-navy px-4 py-2.5 text-sm font-bold text-ivory">Admission Enquiries</button>
        <button type="button" data-tab="contacts" class="admin-tab rounded-xl border border-ivory-line bg-white px-4 py-2.5 text-sm font-semibold text-navy hover:border-gold">Contact Messages</button>
        <button type="button" data-tab="staff" class="admin-tab rounded-xl border border-ivory-line bg-white px-4 py-2.5 text-sm font-semibold text-navy hover:border-gold">Staff &amp; Management</button>
        <button type="button" data-tab="gdpr" class="admin-tab rounded-xl border border-ivory-line bg-white px-4 py-2.5 text-sm font-semibold text-navy hover:border-gold">GDPR Requests</button>
        <button type="button" data-tab="blogs" class="admin-tab rounded-xl border border-ivory-line bg-white px-4 py-2.5 text-sm font-semibold text-navy hover:border-gold">Blog Manager (SEO)</button>
      </div>

      <!-- Tab Panels -->
      <div id="tab-admissions" class="admin-panel mt-6">
        <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 class="font-display text-2xl font-bold text-navy">Admission Enquiries</h2>
          <a href="/api/admin/export/admissions" class="btn-outline text-xs py-2 px-3.5">Export CSV ↓</a>
        </div>
        <div class="overflow-x-auto rounded-2xl border border-ivory-line bg-white shadow-sm">
          <table class="w-full text-left text-sm">
            <thead class="bg-ivory-warm text-xs font-bold uppercase tracking-wider text-navy">
              <tr>
                <th class="px-4 py-3">Ref</th>
                <th class="px-4 py-3">Student / Parent</th>
                <th class="px-4 py-3">Contact &amp; Address</th>
                <th class="px-4 py-3">Class / Stream</th>
                <th class="px-4 py-3">Status</th>
                <th class="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody id="admissions-tbody" class="divide-y divide-ivory-line">
              <tr><td colspan="6" class="px-4 py-8 text-center text-ink-muted">Loading enquiries...</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div id="tab-contacts" class="admin-panel hidden mt-6">
        <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 class="font-display text-2xl font-bold text-navy">Contact Messages</h2>
          <a href="/api/admin/export/contacts" class="btn-outline text-xs py-2 px-3.5">Export CSV ↓</a>
        </div>
        <div class="overflow-x-auto rounded-2xl border border-ivory-line bg-white shadow-sm">
          <table class="w-full text-left text-sm">
            <thead class="bg-ivory-warm text-xs font-bold uppercase tracking-wider text-navy">
              <tr>
                <th class="px-4 py-3">Ref</th>
                <th class="px-4 py-3">Sender</th>
                <th class="px-4 py-3">Subject &amp; Message</th>
                <th class="px-4 py-3">Status</th>
                <th class="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody id="contacts-tbody" class="divide-y divide-ivory-line">
              <tr><td colspan="5" class="px-4 py-8 text-center text-ink-muted">Loading messages...</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div id="tab-staff" class="admin-panel hidden mt-6 space-y-6">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="font-display text-2xl font-bold text-navy">Management &amp; Staff Records (SQLite)</h2>
            <p class="text-xs text-ink-muted">Live records rendered on <a href="/staff" target="_blank" class="underline text-teal-campus">/staff</a>.</p>
          </div>
          <a href="/staff" target="_blank" class="btn-outline text-xs py-2 px-3.5">Open Public Directory ↗</a>
        </div>
        <div class="overflow-x-auto rounded-2xl border border-ivory-line bg-white shadow-sm">
          <table class="w-full text-left text-sm">
            <thead class="bg-ivory-warm text-xs font-bold uppercase tracking-wider text-navy">
              <tr>
                <th class="px-4 py-3">Group / Department</th>
                <th class="px-4 py-3">Name</th>
                <th class="px-4 py-3">Designation</th>
                <th class="px-4 py-3">Subject / Role</th>
              </tr>
            </thead>
            <tbody id="staff-tbody" class="divide-y divide-ivory-line">
              <tr><td colspan="4" class="px-4 py-8 text-center text-ink-muted">Loading staff directory...</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div id="tab-gdpr" class="admin-panel hidden mt-6">
        <h2 class="font-display text-2xl font-bold text-navy mb-4">GDPR Data Subject Requests</h2>
        <div class="overflow-x-auto rounded-2xl border border-ivory-line bg-white shadow-sm">
          <table class="w-full text-left text-sm">
            <thead class="bg-ivory-warm text-xs font-bold uppercase tracking-wider text-navy">
              <tr>
                <th class="px-4 py-3">Ref</th>
                <th class="px-4 py-3">Requester</th>
                <th class="px-4 py-3">Type</th>
                <th class="px-4 py-3">Details</th>
                <th class="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody id="gdpr-tbody" class="divide-y divide-ivory-line">
              <tr><td colspan="5" class="px-4 py-8 text-center text-ink-muted">Loading GDPR requests...</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div id="tab-blogs" class="admin-panel hidden mt-6 space-y-6">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <h2 class="font-display text-2xl font-bold text-navy">SEO Blog Articles</h2>
          <button id="new-blog-btn" type="button" class="btn-gold text-xs py-2 px-4">+ Create New Blog</button>
        </div>

        <form id="blog-editor-form" class="hidden rounded-2xl border border-gold/40 bg-white p-6 shadow-card space-y-4">
          <input type="hidden" id="blog-id" value="">
          <div class="flex items-center justify-between border-b border-ivory-line pb-3">
            <h3 id="blog-editor-title" class="font-display text-xl font-bold text-navy">New SEO Blog Post</h3>
            <button type="button" id="blog-cancel-btn" class="text-xs font-bold text-ink-muted hover:text-navy">Cancel</button>
          </div>
          <div class="grid gap-4 md:grid-cols-2">
            <div>
              <label class="block text-xs font-bold text-navy mb-1">Title (H1) *</label>
              <input id="blog-title" type="text" required class="form-field text-sm">
            </div>
            <div>
              <label class="block text-xs font-bold text-navy mb-1">SEO URL Slug *</label>
              <input id="blog-slug" type="text" required placeholder="lowercase-words-with-hyphens" class="form-field text-sm">
            </div>
            <div>
              <label class="block text-xs font-bold text-navy mb-1">Meta Title *</label>
              <input id="blog-meta-title" type="text" required class="form-field text-sm">
            </div>
            <div>
              <label class="block text-xs font-bold text-navy mb-1">Category *</label>
              <input id="blog-category" type="text" required placeholder="Exam Prep / Admissions / Campus Life" class="form-field text-sm">
            </div>
            <div class="md:col-span-2">
              <label class="block text-xs font-bold text-navy mb-1">Meta Description (140–160 chars) *</label>
              <textarea id="blog-meta-desc" rows="2" required class="form-field text-sm"></textarea>
            </div>
            <div class="md:col-span-2">
              <label class="block text-xs font-bold text-navy mb-1">Meta Keywords (comma separated) *</label>
              <input id="blog-meta-keywords" type="text" required class="form-field text-sm">
            </div>
            <div>
              <label class="block text-xs font-bold text-navy mb-1">Cover Image (relative path)</label>
              <select id="blog-cover" class="form-field text-sm">
                <option value="assets/images/school-campus.jpg">School Campus Photo (Real)</option>
                <option value="assets/images/gallery/school-front-group-photo.jpg">Students &amp; Faculty Group Photo</option>
                <option value="assets/images/gallery/isro-space-on-wheels-bus.jpg">ISRO Space on Wheels Visit</option>
                <option value="assets/images/gallery/science-exhibition-models.jpg">Science Exhibition Models</option>
                <option value="assets/images/gallery/morning-assembly-campus.jpg">Morning School Assembly</option>
                <option value="assets/images/campus-hero.svg">Campus Illustration (SVG)</option>
                <option value="assets/images/science-lab.svg">Science Lab (SVG)</option>
                <option value="assets/images/library-study.svg">Library Study (SVG)</option>
                <option value="assets/images/classroom-digital.svg">Digital Classroom (SVG)</option>
                <option value="assets/images/sports-campus.svg">Sports Grounds (SVG)</option>
                <option value="assets/images/science-exhibition.svg">Science Exhibition (SVG)</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-bold text-navy mb-1">Cover Image Alt Text *</label>
              <input id="blog-alt" type="text" required class="form-field text-sm">
            </div>
            <div class="md:col-span-2">
              <label class="block text-xs font-bold text-navy mb-1">Short Excerpt *</label>
              <textarea id="blog-excerpt" rows="2" required class="form-field text-sm"></textarea>
            </div>
            <div class="md:col-span-2">
              <label class="block text-xs font-bold text-navy mb-1">Article HTML Content (h2, p, ul, ol, blockquote) *</label>
              <textarea id="blog-content" rows="8" required class="form-field text-sm font-mono"></textarea>
            </div>
            <label class="flex items-center gap-2 text-sm font-semibold text-navy cursor-pointer">
              <input id="blog-published" type="checkbox" checked class="h-4 w-4"> Published (included in sitemap.xml)
            </label>
          </div>
          <div class="flex justify-end gap-3 pt-2">
            <button type="submit" class="btn-primary text-sm py-2.5 px-6">Save Blog Post</button>
          </div>
        </form>

        <div class="overflow-x-auto rounded-2xl border border-ivory-line bg-white shadow-sm">
          <table class="w-full text-left text-sm">
            <thead class="bg-ivory-warm text-xs font-bold uppercase tracking-wider text-navy">
              <tr>
                <th class="px-4 py-3">Title</th>
                <th class="px-4 py-3">Category</th>
                <th class="px-4 py-3">Status</th>
                <th class="px-4 py-3">Published</th>
                <th class="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody id="blogs-tbody" class="divide-y divide-ivory-line">
              <tr><td colspan="5" class="px-4 py-8 text-center text-ink-muted">Loading blogs...</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
    <script src="assets/js/admin.js?v=${ADMIN_JS_VERSION}" defer></script>
  `;

  return renderLayout({
    siteUrl,
    pathname: '/admin',
    title: 'Admin Dashboard | Model Highschool And Junior College',
    description: 'Internal school administration panel.',
    robots: 'noindex, nofollow',
    isAdmin: true,
    body,
  });
}

module.exports = {
  renderAdminLoginPage,
  renderAdminDashboardPage,
};
