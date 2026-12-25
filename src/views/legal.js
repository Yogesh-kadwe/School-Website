'use strict';

const { SCHOOL } = require('../config');
const { escapeHtml } = require('../seo');
const { renderLayout } = require('./layout');

function legalShell({ siteUrl, pathname, title, description, badge, heading, lastUpdated, contentHtml }) {
  const body = `
    <section class="hero-mesh text-ivory py-14 sm:py-16">
      <div class="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" class="mb-4 flex items-center gap-2 text-xs text-ivory/75">
          <a href="/" class="hover:text-gold-bright">Home</a>
          <span>/</span>
          <span class="text-gold-soft font-semibold">${escapeHtml(heading)}</span>
        </nav>
        <span class="inline-flex rounded-full border border-gold-bright/50 bg-white/10 px-3 py-1 text-xs font-bold text-gold-soft">${escapeHtml(badge)}</span>
        <h1 class="mt-3 font-display text-3xl font-bold sm:text-5xl">${escapeHtml(heading)}</h1>
        <p class="mt-3 text-sm text-ivory/75">Last updated: ${escapeHtml(lastUpdated)} · ${escapeHtml(SCHOOL.brand)} — ${escapeHtml(SCHOOL.name)}</p>
      </div>
    </section>
    <section class="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div class="rounded-3xl border border-ivory-line bg-white p-6 shadow-card sm:p-10 prose-school">
        ${contentHtml}
      </div>
    </section>
  `;

  return renderLayout({
    siteUrl,
    pathname,
    title,
    description,
    breadcrumbs: [
      { name: 'Home', url: '/' },
      { name: heading, url: pathname },
    ],
    body,
  });
}

function renderTermsPage({ siteUrl }) {
  return legalShell({
    siteUrl,
    pathname: '/terms-and-conditions',
    title: 'Terms & Conditions | Model Highschool And Junior College',
    description:
      'Read the official website Terms and Conditions governing enquiries, educational content, and portal usage at Model Highschool And Junior College, Karanja Ghadge.',
    badge: 'Legal Terms',
    heading: 'Terms & Conditions',
    lastUpdated: 'December 25, 2026',
    contentHtml: `
      <p>Welcome to the official website of <strong>${escapeHtml(SCHOOL.brand)} — ${escapeHtml(SCHOOL.name)}</strong> (“School”, “we”, “us”). By accessing or using this website, submitting an admission enquiry, or contacting our desk, you agree to comply with these Terms &amp; Conditions.</p>
      <h2>1. Informational Purpose &amp; Admissions</h2>
      <p>Content published on this site—including academic stream descriptions, checklists, and blog articles—is provided for general educational guidance. Submitting an online Admission Enquiry Form registers your interest and does not guarantee seat confirmation. Final admission is subject to Maharashtra State Board eligibility, document verification, seat availability, and school norms.</p>
      <h2>2. Accuracy of Submitted Details</h2>
      <p>Visitors, parents, and students agree to submit truthful, accurate Name, Email, Contact, and Address details on enquiry and contact forms. We reserve the right to ignore spam, abusive, or fraudulent submissions.</p>
      <h2>3. Intellectual Property</h2>
      <p>The school logo, custom illustrations, blog articles, layout design, and copy on this website belong to ${escapeHtml(SCHOOL.name)} unless otherwise credited. You may view and share links for non-commercial educational purposes with clear attribution.</p>
      <h2>4. Acceptable Use</h2>
      <p>Users may not attempt to disrupt server availability, access unauthorized routes (including the Admin Portal), inject malicious code, or scrape personal contact data.</p>
      <h2>5. External Links</h2>
      <p>Our website links to external resources such as OpenStreetMap or social platforms for convenience. We are not responsible for third-party site content or privacy practices.</p>
      <h2>6. Governing Law</h2>
      <p>These terms are governed by the laws of India, with subject-matter jurisdiction in Wardha District, Maharashtra. For questions, contact <a href="mailto:${escapeHtml(SCHOOL.email)}">${escapeHtml(SCHOOL.email)}</a>.</p>
    `,
  });
}

function renderPrivacyPage({ siteUrl }) {
  return legalShell({
    siteUrl,
    pathname: '/privacy-policy',
    title: 'Privacy Policy | Model Highschool And Junior College',
    description:
      'Learn how Model Highschool And Junior College collects, protects, stores, and processes personal enquiry data in compliance with privacy norms and GDPR.',
    badge: 'Data Protection',
    heading: 'Privacy Policy',
    lastUpdated: 'December 25, 2026',
    contentHtml: `
      <p><strong>${escapeHtml(SCHOOL.brand)} — ${escapeHtml(SCHOOL.name)}</strong> respects the privacy of every visitor, parent, guardian, and student. This Privacy Policy explains what information we collect, why we collect it, how it is protected, and how you can exercise your privacy rights.</p>
      <h2>1. Data We Collect</h2>
      <ul>
        <li><strong>Admission Enquiries:</strong> Name, Email, Contact Number, Residential Address, optional Guardian Name, Class/Stream Applying For, Previous School, and Notes.</li>
        <li><strong>Contact Form Messages:</strong> Name, Email, Contact Number, Address, Subject, and Message.</li>
        <li><strong>GDPR Data Subject Requests:</strong> Name, Email, Request Type, and Verification Details.</li>
        <li><strong>Cookie Consent Records:</strong> An anonymized consent identifier and your chosen preference toggles (Essential, Functional, Analytics).</li>
      </ul>
      <h2>2. Lawful Basis &amp; Purpose of Processing</h2>
      <p>We process form submissions strictly on the basis of your <strong>explicit consent</strong> and our legitimate educational interest to respond to admission or general queries, arrange campus visits, and maintain compliance records. We <strong>never sell or rent</strong> personal data to third-party advertisers.</p>
      <h2>3. Storage &amp; Security</h2>
      <p>Submitted data is stored in a restricted SQLite database protected by secure server headers, input validation, parameterized SQL queries, rate limiting, and scrypt-hashed password authentication for authorized administrators only.</p>
      <h2>4. Data Retention</h2>
      <p>Enquiry records are retained only as long as reasonably required for the corresponding academic admission cycle and legal record-keeping obligations, or until you request deletion.</p>
      <h2>5. Your Privacy Rights</h2>
      <p>Under applicable privacy principles including the <strong>General Data Protection Regulation (GDPR)</strong> and India’s Digital Personal Data Protection principles, you may request access, correction, erasure, restriction, or withdrawal of consent at any time via our <a href="/gdpr-compliance">GDPR Compliance Center</a> or by emailing <a href="mailto:${escapeHtml(SCHOOL.privacyEmail)}">${escapeHtml(SCHOOL.privacyEmail)}</a>.</p>
      <h2>6. Contact Our Privacy Desk</h2>
      <p>${escapeHtml(SCHOOL.name)}, ${escapeHtml(SCHOOL.address.street)}, ${escapeHtml(SCHOOL.address.locality)}, Dist. ${escapeHtml(SCHOOL.address.district)}, ${escapeHtml(SCHOOL.address.region)} – ${escapeHtml(SCHOOL.address.postalCode)}.</p>
    `,
  });
}

function renderCookiePage({ siteUrl }) {
  return legalShell({
    siteUrl,
    pathname: '/cookie-policy',
    title: 'Cookie Policy | Model Highschool And Junior College',
    description:
      'Detailed Cookie Policy explaining strictly necessary, functional, and analytics cookies used on Model Highschool And Junior College with live preference controls.',
    badge: 'Cookie Transparency',
    heading: 'Cookie Policy',
    lastUpdated: 'December 25, 2026',
    contentHtml: `
      <p>This Cookie Policy describes how <strong>${escapeHtml(SCHOOL.brand)} — ${escapeHtml(SCHOOL.name)}</strong> uses cookies and similar browser storage technologies when you visit our website.</p>
      <h2>1. What Are Cookies?</h2>
      <p>Cookies are small text files stored in your browser that help websites remember essential security sessions and user preferences cleanly across page loads.</p>
      <h2>2. Categories We Use</h2>
      <ul>
        <li><strong>Strictly Necessary Cookies (Always Active):</strong> Essential for security, admin login sessions (<code>school_admin_session</code> — HttpOnly, SameSite=Strict), and storing your cookie consent choice (<code>school_cookie_consent</code>).</li>
        <li><strong>Functional Preferences (Optional):</strong> Stores UI preferences such as your preferred blog topic view so browsing feels effortless.</li>
        <li><strong>Analytics &amp; Performance (Optional):</strong> Disabled by default until you explicitly opt in via the cookie banner or preferences modal.</li>
      </ul>
      <h2>3. Change or Withdraw Your Consent Anytime</h2>
      <p>You can update or withdraw your optional cookie consent instantly using the button below—no account required.</p>
      <p><button type="button" data-open-cookie-prefs class="btn-primary text-sm no-underline">Manage Cookie Preferences</button></p>
      <h2>4. Browser Controls</h2>
      <p>You can also delete or block cookies directly through your browser settings at any time. Blocking strictly necessary cookies may affect login or form session behavior.</p>
    `,
  });
}

function renderGdprPage({ siteUrl }) {
  return legalShell({
    siteUrl,
    pathname: '/gdpr-compliance',
    title: 'GDPR Compliance & Data Rights | Model Highschool Karanja',
    description:
      'Explore GDPR compliance commitments, data protection rights, and submit a live Data Subject Access, Correction, or Deletion request to Model Highschool And Junior College.',
    badge: 'GDPR Ready',
    heading: 'GDPR Compliance',
    lastUpdated: 'December 25, 2026',
    contentHtml: `
      <p><strong>${escapeHtml(SCHOOL.brand)} — ${escapeHtml(SCHOOL.name)}</strong> aligns its website data-handling practices with the principles of the <strong>General Data Protection Regulation (EU GDPR)</strong>—lawfulness, fairness, transparency, purpose limitation, data minimization, accuracy, and security.</p>
      <h2>Your Data Subject Rights</h2>
      <ul>
        <li><strong>Right to Access:</strong> Request a copy of personal enquiry data we hold about you.</li>
        <li><strong>Right to Rectification:</strong> Correct inaccurate or outdated contact details.</li>
        <li><strong>Right to Erasure (“Right to be Forgotten”):</strong> Ask us to permanently delete your enquiry records where no legal retention duty applies.</li>
        <li><strong>Right to Restrict / Object:</strong> Pause or object to processing of your personal information.</li>
        <li><strong>Right to Withdraw Consent:</strong> Withdraw form or cookie consent anytime with zero penalty.</li>
      </ul>

      <h2>Submit a Data Subject Request (DSR)</h2>
      <p>Use this secure form to exercise any GDPR right. Requests are logged with a unique tracking ID and reviewed by our Privacy Desk.</p>

      <form id="gdpr-form" class="mt-6 space-y-4 not-prose rounded-2xl border border-ivory-line bg-ivory p-6" novalidate>
        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <label for="gdpr-name" class="block text-sm font-semibold text-navy mb-1">Full Name <span class="text-red-600">*</span></label>
            <input id="gdpr-name" name="full_name" type="text" required minlength="2" maxlength="100" class="form-field" placeholder="Your full name">
          </div>
          <div>
            <label for="gdpr-email" class="block text-sm font-semibold text-navy mb-1">Email Used on Form <span class="text-red-600">*</span></label>
            <input id="gdpr-email" name="email" type="email" required maxlength="150" class="form-field" placeholder="you@example.com">
          </div>
        </div>
        <div>
          <label for="gdpr-type" class="block text-sm font-semibold text-navy mb-1">Request Type <span class="text-red-600">*</span></label>
          <select id="gdpr-type" name="request_type" required class="form-field">
            <option value="access">Access My Data (Copy)</option>
            <option value="rectification">Correct / Update My Data</option>
            <option value="erasure">Delete My Data (Erasure)</option>
            <option value="restriction">Restrict Processing / Withdraw Consent</option>
          </select>
        </div>
        <div>
          <label for="gdpr-details" class="block text-sm font-semibold text-navy mb-1">Additional Details (e.g. Enquiry Reference ID)</label>
          <textarea id="gdpr-details" name="details" rows="3" maxlength="800" class="form-field" placeholder="Optional details to help us locate your record quickly..."></textarea>
        </div>
        <div id="gdpr-feedback" class="hidden rounded-xl p-4 text-sm font-medium" role="status" aria-live="polite"></div>
        <button type="submit" class="btn-primary text-sm py-3 px-6">Submit GDPR Request</button>
      </form>
    `,
  });
}

module.exports = {
  renderTermsPage,
  renderPrivacyPage,
  renderCookiePage,
  renderGdprPage,
};
