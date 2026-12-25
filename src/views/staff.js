'use strict';

const { SCHOOL } = require('../config');
const { escapeHtml, escapeAttr, buildStaffDirectorySchema } = require('../seo');
const { renderLayout } = require('./layout');

const DEPT_META = {
  high_school: {
    label: 'High School Teaching Staff',
    shortLabel: 'High School',
    accentClass: 'bg-navy text-gold-bright',
    badgeBgClass: 'bg-ivory-warm text-navy',
  },
  junior_college: {
    label: 'Junior College Teaching Staff',
    shortLabel: 'Junior College',
    accentClass: 'bg-teal-campus text-ivory',
    badgeBgClass: 'bg-teal-mint text-teal-campus',
  },
  non_teaching: {
    label: 'Non-Teaching Staff',
    shortLabel: 'Non-Teaching',
    accentClass: 'bg-gold text-navy-deep',
    badgeBgClass: 'bg-gold-pale text-navy',
  },
};

function getMonogram(fullName) {
  const cleaned = String(fullName || '')
    .replace(/^(Late\s+)?(Adv\.|Shri|Sau\.|Ku\.|Smt\.|Mr\.|Mrs\.|Ms\.|Dr\.)\s+/i, '')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'MH';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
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

function renderManagementCards(management) {
  return `<div class="grid gap-6 md:grid-cols-3">
    ${management
      .map((m) => {
        const isFormer = Boolean(m.is_former);
        const monogram = getMonogram(m.name);
        return `<article class="card-lift rounded-2xl border ${
          isFormer ? 'border-gold/45 bg-gold-pale/45' : 'border-ivory-line bg-white'
        } p-6 shadow-card text-center flex flex-col items-center" data-reveal>
          <div class="flex h-16 w-16 items-center justify-center rounded-2xl font-display text-xl font-bold shadow-sm ${
            isFormer ? 'bg-navy-deep text-gold-bright border border-gold/60' : 'bg-navy text-gold-soft'
          }" aria-hidden="true">${escapeHtml(monogram)}</div>
          ${
            isFormer
              ? `<span class="mt-4 inline-flex rounded-full bg-gold/20 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-navy">In Revered Memory</span>`
              : `<span class="mt-4 inline-flex rounded-full bg-teal-mint px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-teal-campus">${escapeHtml(SCHOOL.society)}</span>`
          }
          <h3 class="mt-3 font-display text-xl font-bold text-navy">${escapeHtml(m.name)}</h3>
          <p class="mt-1 text-sm font-semibold text-gold">${escapeHtml(m.designation)}</p>
        </article>`;
      })
      .join('')}
  </div>`;
}

function renderStaffPage({ siteUrl, management, highSchool, juniorCollege, nonTeaching }) {
  const allStaff = [...highSchool, ...juniorCollege, ...nonTeaching];
  const breadcrumbs = [
    { name: 'Home', url: '/' },
    { name: 'Faculty & Staff', url: '/staff' },
  ];

  const principal = highSchool.find((m) => m.designation === 'Principal');

  const staffCardsHtml = allStaff
    .map((member, idx) => {
      const meta = DEPT_META[member.department] || DEPT_META.high_school;
      const initials = getMonogram(member.name);
      const searchBlob = `${member.name} ${member.designation} ${member.subject_role} ${meta.label} ${meta.shortLabel}`.toLowerCase();
      return `<article class="staff-card card-lift rounded-2xl border border-ivory-line bg-white p-5 shadow-sm flex flex-col justify-between gap-4"
        data-dept="${escapeAttr(member.department)}"
        data-dept-label="${escapeAttr(meta.label)}"
        data-name="${escapeAttr(member.name)}"
        data-designation="${escapeAttr(member.designation)}"
        data-subject="${escapeAttr(member.subject_role)}"
        data-initials="${escapeAttr(initials)}"
        data-serial="${String(idx + 1).padStart(2, '0')}"
        data-search="${escapeAttr(searchBlob)}">
        <div class="flex items-start gap-4">
          <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl font-display text-sm font-bold ${meta.accentClass}" aria-hidden="true">${escapeHtml(initials)}</div>
          <div class="min-w-0 flex-1">
            <div class="flex items-start justify-between gap-2">
              <h3 class="font-display text-base font-bold leading-snug text-navy">${escapeHtml(member.name)}</h3>
              <span class="shrink-0 rounded-md bg-ivory-warm px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ink-muted">#${String(idx + 1).padStart(2, '0')}</span>
            </div>
            <p class="mt-1 text-xs font-bold text-gold">${escapeHtml(member.designation)}</p>
            <p class="mt-1.5 inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${meta.badgeBgClass}">${escapeHtml(member.subject_role)}</p>
          </div>
        </div>
        <div class="flex items-center justify-between border-t border-ivory-line pt-3">
          <span class="text-[11px] font-semibold text-ink-muted truncate">${escapeHtml(meta.shortLabel)}</span>
          <button type="button" class="staff-detail-btn inline-flex items-center gap-1 rounded-lg border border-navy/15 bg-ivory px-3 py-1.5 text-xs font-bold text-navy hover:border-gold hover:bg-gold-pale transition-colors focus:outline-none focus:ring-2 focus:ring-gold">
            <span>View Details</span>
            <svg class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"/></svg>
          </button>
        </div>
      </article>`;
    })
    .join('');

  const staffRowsHtml = allStaff
    .map((member, idx) => {
      const meta = DEPT_META[member.department] || DEPT_META.high_school;
      const initials = getMonogram(member.name);
      const searchBlob = `${member.name} ${member.designation} ${member.subject_role} ${meta.label} ${meta.shortLabel}`.toLowerCase();
      return `<tr class="staff-row hover:bg-ivory/70 transition-colors"
        data-dept="${escapeAttr(member.department)}"
        data-dept-label="${escapeAttr(meta.label)}"
        data-name="${escapeAttr(member.name)}"
        data-designation="${escapeAttr(member.designation)}"
        data-subject="${escapeAttr(member.subject_role)}"
        data-initials="${escapeAttr(initials)}"
        data-serial="${String(idx + 1).padStart(2, '0')}"
        data-search="${escapeAttr(searchBlob)}">
        <td class="px-4 py-3 font-mono text-xs font-semibold text-ink-muted whitespace-nowrap">${String(idx + 1).padStart(2, '0')}</td>
        <td class="px-4 py-3 font-bold text-navy whitespace-nowrap">${escapeHtml(member.name)}</td>
        <td class="px-4 py-3 text-xs font-semibold text-gold whitespace-nowrap">${escapeHtml(member.designation)}</td>
        <td class="px-4 py-3 text-xs font-medium text-teal-campus whitespace-nowrap">${escapeHtml(meta.shortLabel)}</td>
        <td class="px-4 py-3"><span class="inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${meta.badgeBgClass}">${escapeHtml(member.subject_role)}</span></td>
        <td class="px-4 py-3 text-right whitespace-nowrap">
          <button type="button" class="staff-detail-btn inline-flex items-center gap-1 rounded-lg border border-navy/15 bg-ivory px-3 py-1.5 text-xs font-bold text-navy hover:border-gold hover:bg-gold-pale transition-colors">
            View Details
          </button>
        </td>
      </tr>`;
    })
    .join('');

  const body = `
    <section class="hero-mesh text-ivory py-16 sm:py-20">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        ${renderBreadcrumbBar(breadcrumbs, true)}
        <p class="text-xs font-bold uppercase tracking-[0.2em] text-gold-soft">${escapeHtml(SCHOOL.society)}</p>
        <h1 class="mt-2 font-display text-4xl font-bold sm:text-5xl">Management &amp; Staff Directory</h1>
        <p class="mt-4 max-w-3xl text-base leading-relaxed text-ivory/82 sm:text-lg">Meet the leadership and dedicated team behind ${escapeHtml(SCHOOL.name)} — ${management.length} Management Committee members and ${allStaff.length} staff members committed to excellence since ${escapeHtml(SCHOOL.founded)}.</p>

        <!-- Quick Department Jump / Filter Cards -->
        <div class="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 max-w-3xl">
          <a href="#management" class="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm hover:border-gold-bright transition-colors">
            <p class="font-display text-2xl font-bold text-gold-soft">${management.length}</p>
            <p class="text-xs text-ivory/80 font-medium">Management</p>
          </a>
          <button type="button" data-quick-dept="high_school" class="text-left rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm hover:border-gold-bright transition-colors">
            <p class="font-display text-2xl font-bold text-gold-soft">${highSchool.length}</p>
            <p class="text-xs text-ivory/80 font-medium">High School Staff</p>
          </button>
          <button type="button" data-quick-dept="junior_college" class="text-left rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm hover:border-gold-bright transition-colors">
            <p class="font-display text-2xl font-bold text-gold-soft">${juniorCollege.length}</p>
            <p class="text-xs text-ivory/80 font-medium">Junior College Staff</p>
          </button>
          <button type="button" data-quick-dept="non_teaching" class="text-left rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm hover:border-gold-bright transition-colors">
            <p class="font-display text-2xl font-bold text-gold-soft">${nonTeaching.length}</p>
            <p class="text-xs text-ivory/80 font-medium">Non-Teaching Staff</p>
          </button>
        </div>
      </div>
    </section>

    <div class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 space-y-14">
      <!-- Management Committee -->
      <section id="management" class="scroll-mt-24 space-y-6">
        <div class="text-center max-w-2xl mx-auto">
          <span class="inline-flex rounded-full bg-gold-pale px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-navy">${escapeHtml(SCHOOL.society)}</span>
          <h2 class="mt-2 font-display text-3xl font-bold text-navy sm:text-4xl">Management Committee</h2>
          <p class="mt-2 text-sm text-ink-muted">Guiding the vision and governance of ${escapeHtml(SCHOOL.name)}.</p>
        </div>
        ${renderManagementCards(management)}
      </section>

      ${
        principal
          ? `<section class="rounded-3xl border border-gold/40 bg-navy p-7 text-ivory shadow-elevated flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left" data-reveal>
              <div class="w-20 h-20 shrink-0 rounded-2xl flex items-center justify-center bg-gold text-navy-deep font-display text-2xl font-bold shadow-gold" style="width:5rem;height:5rem;min-width:5rem;flex:0 0 5rem;">${escapeHtml(getMonogram(principal.name))}</div>
              <div class="space-y-1.5 min-w-0">
                <p class="text-xs font-bold uppercase tracking-[0.2em] text-gold-soft">Head of Institution</p>
                <h2 class="font-display text-2xl font-bold sm:text-3xl">${escapeHtml(principal.name)}</h2>
                <p class="text-sm font-semibold text-ivory/85">${escapeHtml(principal.designation)} · Subject: ${escapeHtml(principal.subject_role)}</p>
                <p class="text-xs text-ivory/70">Contact Office: <a href="mailto:${escapeAttr(SCHOOL.email)}" class="underline text-gold-soft hover:text-ivory">${escapeHtml(SCHOOL.email)}</a> · UDISE: ${escapeHtml(SCHOOL.udise)}</p>
              </div>
            </section>`
          : ''
      }

      <!-- Staff Directory Interactive Section -->
      <section id="staff-directory" class="scroll-mt-24 space-y-6" data-page-size="12">
        <div class="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between border-b border-ivory-line pb-4">
          <div>
            <span class="inline-flex rounded-full bg-gold-pale px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-navy">Complete Official Directory</span>
            <h2 class="mt-2 font-display text-2xl font-bold text-navy sm:text-3xl">Teaching &amp; Non-Teaching Staff (${allStaff.length} Members)</h2>
            <p class="mt-1 text-sm text-ink-muted">Search by name, designation, subject, or department. Click <strong>View Details</strong> on any profile card for full information.</p>
          </div>
        </div>

        <!-- Live Filter & Search Toolbar -->
        <div class="rounded-2xl border border-ivory-line bg-white p-4 shadow-card sm:p-5 space-y-4">
          <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <!-- Department Filter Pills (consistent white inactive background) -->
            <div class="flex flex-nowrap overflow-x-auto pb-1 gap-2 lg:flex-wrap lg:pb-0 lg:overflow-visible" role="tablist" aria-label="Filter staff by department">
              <button type="button" data-staff-filter="all" role="tab" aria-selected="true" class="staff-filter-btn whitespace-nowrap shrink-0 min-h-[44px] rounded-xl border border-navy bg-navy px-4 py-2 text-xs font-bold text-ivory transition-colors cursor-pointer">All Staff (${allStaff.length})</button>
              <button type="button" data-staff-filter="high_school" role="tab" aria-selected="false" class="staff-filter-btn whitespace-nowrap shrink-0 min-h-[44px] rounded-xl border border-ivory-line bg-white px-4 py-2 text-xs font-semibold text-navy hover:border-gold transition-colors cursor-pointer">High School (${highSchool.length})</button>
              <button type="button" data-staff-filter="junior_college" role="tab" aria-selected="false" class="staff-filter-btn whitespace-nowrap shrink-0 min-h-[44px] rounded-xl border border-ivory-line bg-white px-4 py-2 text-xs font-semibold text-navy hover:border-gold transition-colors cursor-pointer">Junior College (${juniorCollege.length})</button>
              <button type="button" data-staff-filter="non_teaching" role="tab" aria-selected="false" class="staff-filter-btn whitespace-nowrap shrink-0 min-h-[44px] rounded-xl border border-ivory-line bg-white px-4 py-2 text-xs font-semibold text-navy hover:border-gold transition-colors cursor-pointer">Non-Teaching (${nonTeaching.length})</button>
            </div>

            <div class="flex flex-col sm:flex-row sm:items-center gap-3 shrink-0">
              <!-- Search Input with Clear Button -->
              <div class="relative w-full sm:w-64">
                <input id="staff-search-input" type="search" placeholder="Search name, role, or dept..." aria-label="Search staff directory" class="form-field py-2 pl-3.5 pr-11 text-base sm:text-sm w-full">
                <button id="staff-search-clear" type="button" aria-label="Clear search" class="hidden absolute right-1 top-1/2 -translate-y-1/2 min-h-[38px] min-w-[38px] flex items-center justify-center rounded-full text-ink-muted hover:bg-ivory-warm hover:text-navy transition-colors">
                  <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
                </button>
              </div>

              <!-- Cards / Table Toggle -->
              <div class="inline-flex self-start sm:self-auto rounded-xl border border-ivory-line bg-white p-1 shrink-0" role="group" aria-label="View layout">
                <button type="button" data-staff-view="grid" aria-pressed="true" class="staff-view-btn min-h-[38px] rounded-lg bg-navy px-3.5 py-1.5 text-xs font-bold text-ivory shadow-sm cursor-pointer">Cards</button>
                <button type="button" data-staff-view="table" aria-pressed="false" class="staff-view-btn min-h-[38px] rounded-lg bg-white px-3.5 py-1.5 text-xs font-semibold text-navy hover:bg-ivory-warm cursor-pointer">Table</button>
              </div>
            </div>
          </div>

          <!-- Hidden mobile-synced select kept for backwards accessibility -->
          <select id="staff-dept-select" aria-label="Select department" class="hidden">
            <option value="all">All Staff (${allStaff.length})</option>
            <option value="high_school">High School (${highSchool.length})</option>
            <option value="junior_college">Junior College (${juniorCollege.length})</option>
            <option value="non_teaching">Non-Teaching (${nonTeaching.length})</option>
          </select>

          <div class="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-ink-muted">
            <p id="staff-search-summary">Showing all ${allStaff.length} staff members across 3 departments.</p>
            <button id="staff-reset-inline" type="button" class="hidden font-bold text-teal-campus hover:text-gold transition-colors">Reset Filters</button>
          </div>
        </div>

        <!-- Empty Search State -->
        <div id="staff-no-results" class="hidden rounded-3xl border border-ivory-line bg-white p-12 text-center shadow-sm">
          <h3 class="font-display text-2xl font-bold text-navy">No results found</h3>
          <p class="mt-2 text-sm text-ink-muted">No staff members matched your search or department filter.</p>
          <button id="staff-reset-btn" type="button" class="mt-5 btn-primary text-sm py-2.5 px-5">Clear Search &amp; Filters</button>
        </div>

        <!-- Staff Card Grid View -->
        <div id="staff-grid-view" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          ${staffCardsHtml}
        </div>

        <!-- Staff Table View -->
        <div id="staff-table-view" class="hidden overflow-x-auto rounded-2xl border border-ivory-line bg-white shadow-card">
          <table class="w-full text-left text-sm">
            <thead class="bg-navy text-xs font-bold uppercase tracking-wider text-ivory">
              <tr>
                <th class="px-4 py-3.5 w-14">Sr.</th>
                <th class="px-4 py-3.5">Name</th>
                <th class="px-4 py-3.5">Designation</th>
                <th class="px-4 py-3.5">Department</th>
                <th class="px-4 py-3.5">Subject / Role</th>
                <th class="px-4 py-3.5 text-right">Details</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-ivory-line">
              ${staffRowsHtml}
            </tbody>
          </table>
        </div>

        <!-- Pagination Controls -->
        <nav id="staff-pagination" aria-label="Staff directory pagination" class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl border border-ivory-line bg-white px-4 py-3 shadow-sm sm:px-5">
          <p id="staff-page-info" class="text-xs font-semibold text-ink-muted text-center sm:text-left">Page 1</p>
          <div class="flex flex-wrap items-center justify-center sm:justify-end gap-1.5">
            <button id="staff-prev-btn" type="button" class="min-h-[40px] rounded-lg border border-ivory-line bg-white px-3 py-1.5 text-xs font-bold text-navy hover:border-gold disabled:opacity-40 disabled:cursor-not-allowed transition-colors">← Prev</button>
            <div id="staff-page-numbers" class="flex flex-wrap items-center justify-center gap-1"></div>
            <button id="staff-next-btn" type="button" class="min-h-[40px] rounded-lg border border-ivory-line bg-white px-3 py-1.5 text-xs font-bold text-navy hover:border-gold disabled:opacity-40 disabled:cursor-not-allowed transition-colors">Next →</button>
          </div>
        </nav>
      </section>

      <div class="rounded-2xl border border-ivory-line bg-ivory-warm p-5 text-xs text-ink-muted flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p>Official directory published strictly from school records for ${escapeHtml(SCHOOL.name)} (UDISE No.: ${escapeHtml(SCHOOL.udise)}).</p>
        <a href="/contact" class="font-bold text-teal-campus hover:text-gold shrink-0">Contact School Office →</a>
      </div>
    </div>

    <!-- Staff Profile Details Modal -->
    <div id="staff-detail-modal" role="dialog" aria-modal="true" aria-labelledby="staff-modal-name" class="hidden fixed inset-0 z-[60] flex items-center justify-center bg-navy-deep/75 p-3 sm:p-4 backdrop-blur-sm">
      <div class="relative w-full max-w-md max-h-[90vh] overflow-y-auto rounded-3xl border border-gold/35 bg-white p-5 sm:p-8 shadow-elevated">
        <button id="staff-modal-close" type="button" aria-label="Close staff profile" class="absolute right-3 top-3 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-ink-muted hover:bg-ivory-warm hover:text-navy transition-colors focus:outline-none focus:ring-2 focus:ring-gold">
          <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
        </button>

        <div class="flex flex-col items-center text-center pt-2">
          <div id="staff-modal-initials" class="w-20 h-20 shrink-0 rounded-2xl flex items-center justify-center bg-navy text-gold-bright font-display text-2xl font-bold shadow-card" style="width:5rem;height:5rem;min-width:5rem;flex:0 0 5rem;" aria-hidden="true">MH</div>
          <span id="staff-modal-serial" class="mt-3 rounded-full bg-gold-pale px-3 py-0.5 font-mono text-[11px] font-bold text-navy">#01</span>
          <h2 id="staff-modal-name" class="mt-2 font-display text-2xl font-bold text-navy">Staff Member</h2>
          <p id="staff-modal-designation" class="mt-1 text-sm font-bold text-gold">Designation</p>
        </div>

        <dl class="mt-6 space-y-3 rounded-2xl border border-ivory-line bg-ivory p-4 text-sm">
          <div class="flex items-start justify-between gap-3">
            <dt class="text-xs font-bold uppercase tracking-wider text-ink-muted">Department</dt>
            <dd id="staff-modal-dept" class="text-right font-semibold text-teal-campus">—</dd>
          </div>
          <div class="flex items-start justify-between gap-3 border-t border-ivory-line pt-3">
            <dt class="text-xs font-bold uppercase tracking-wider text-ink-muted">Subject / Role</dt>
            <dd id="staff-modal-subject" class="text-right font-semibold text-navy">—</dd>
          </div>
          <div class="flex items-start justify-between gap-3 border-t border-ivory-line pt-3">
            <dt class="text-xs font-bold uppercase tracking-wider text-ink-muted">Institution</dt>
            <dd class="text-right font-medium text-navy">${escapeHtml(SCHOOL.name)}</dd>
          </div>
          <div class="flex items-start justify-between gap-3 border-t border-ivory-line pt-3">
            <dt class="text-xs font-bold uppercase tracking-wider text-ink-muted">UDISE No.</dt>
            <dd class="text-right font-mono font-semibold text-navy">${escapeHtml(SCHOOL.udise)}</dd>
          </div>
          <div class="flex items-start justify-between gap-3 border-t border-ivory-line pt-3">
            <dt class="text-xs font-bold uppercase tracking-wider text-ink-muted">Official Email</dt>
            <dd class="text-right"><a href="mailto:${escapeAttr(SCHOOL.email)}" class="text-teal-campus font-semibold hover:underline break-all">${escapeHtml(SCHOOL.email)}</a></dd>
          </div>
        </dl>

        <div class="mt-6 flex items-center justify-end gap-3">
          <button id="staff-modal-done" type="button" class="btn-primary text-sm py-2.5 px-5 w-full">Close</button>
        </div>
      </div>
    </div>
  `;

  return renderLayout({
    siteUrl,
    pathname: '/staff',
    title: 'Management & Staff Directory (61 Members) | Model Highschool And Junior College',
    description:
      'Complete official directory of Bharat Education Society Management Committee (3) and 61 Staff Members — 27 High School, 24 Junior College & 10 Non-Teaching at Model Highschool And Junior College, Karanja Ghadge.',
    keywords: [
      'Model Highschool Karanja Ghadge staff list',
      'Bharat Education Society Arvi management committee',
      'Shri V B Kahare Principal Karanja Ghadge',
      'junior college teachers Karanja Ghadge',
      'UDISE 27080501213 staff directory',
    ],
    breadcrumbs,
    extraSchemas: [buildStaffDirectorySchema(siteUrl, management, allStaff)],
    body,
  });
}

module.exports = {
  getMonogram,
  renderManagementCards,
  renderStaffPage,
};
