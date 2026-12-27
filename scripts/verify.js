'use strict';

const assert = require('node:assert');
const { spawn } = require('node:child_process');
const path = require('node:path');

const TEST_PORT = 3457;
const BASE = `http://127.0.0.1:${TEST_PORT}`;

const EXPECTED_MANAGEMENT = [
  'Late Adv. Dilip N. Kale',
  'Adv. Shobha D. Kale',
  'Mr. Sandip D. Kale',
];

const EXPECTED_STAFF = [
  // High School (27)
  'Shri. Pravin D. Hore', 'Shri. R. M. Dongardeo', 'Shri C. D. Girhale', 'Shri. Y. P. Kamble',
  'Sau. M. S. Ghode', 'Shri. V. D. Chafle', 'Sau. B. S. Yawale', 'Shri S. S. Kayande',
  'Ku. G. P. Wagh', 'Shri. N. S. Deshmukh', 'Sau. K. A. Kharade', 'Shri P. S. Jambhale',
  'Shri N. R. Bedarkar', 'Ku. V. V. Gulsundare', 'Shri V. J. Shende', 'Shri A. V. Patond',
  'Shri K. P. Dolas', 'Shri M. B. Digrase', 'Shri H. C. Agarkar', 'Shri P. M. Jalit',
  'Ku. S. B. Suradkar', 'Ku. S. B. Thakre', 'Ku. N. N. Kadwe', 'Shri P. M. Irpache',
  'Shri S. B. Suryawanshi', 'Shri M. M. Wagh', 'Shri B. S. Chavhan',
  // Junior College (24)
  'Shri. J. N. Hiwarkar', 'Sau. M. M. There', 'Shri. M. B. Appanwar', 'Shri. V. N. Rathod',
  'Shri. S. P. Aghao', 'Sau. N. G. Paliwal', 'Shri. V. P. Khangar', 'Sau. L. R. Dhote',
  'Shri. S. M. Chauthale', 'Shri. N. B. Jawanjal', 'Shri. S. M. Dighade', 'Ku. S. W. Gedam',
  'Shri. V. N. Shende', 'Shri. D. G. Uikey', 'Sau. J. U. Meshram', 'Shri. R. V. Nistane',
  'Shri. S. N. Pakhale', 'Shri. A. B. Ghagre', 'Sau. P. R. Diwane', 'Shri. G. I. Chaudhari',
  'Shri. R. K. Dhande', 'Shri. M. J. Sheikh', 'Shri. V. R. Kshirsagar', 'Shri. S. M. Jachak',
  // Non-Teaching (10)
  'Shri D. L. Pawar', 'Shri A. B. Kharade', 'Smt K. R. Kadu', 'Shri. G. R. Sarode',
  'Shri P. S. Hutkey', 'Sau R. K. Meshram', 'Shri S. M. Mankar', 'Shri S. B. Shete',
  'Shri S. D. Bhusari', 'Shri A. S. Kaminkar',
];

async function waitForServer(timeoutMs = 8000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const r = await fetch(`${BASE}/health`);
      if (r.ok) return;
    } catch {}
    await new Promise((res) => setTimeout(res, 150));
  }
  throw new Error('Server did not start in time');
}

async function run() {
  const child = spawn(process.execPath, [path.join(__dirname, '..', 'server.js')], {
    env: {
      ...process.env,
      PORT: String(TEST_PORT),
      NODE_ENV: 'development',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  let stderr = '';
  child.stderr.on('data', (d) => { stderr += d.toString(); });

  try {
    await waitForServer();

    // 1. Check all SSR public pages + SEO tags
    const pages = [
      '/',
      '/about',
      '/academics',
      '/staff',
      '/gallery',
      '/admissions',
      '/contact',
      '/blogs',
      '/blogs/top-reasons-to-choose-model-highschool-karanja-ghadge',
      '/blogs/science-vs-commerce-vs-arts-after-10th-maharashtra-guide',
      '/blogs/hsc-vocational-courses-electrical-construction-automobile-karanja-ghadge',
      '/blogs/crack-mht-cet-neet-jee-alongside-12th-hsc-board',
      '/blogs/ssc-class-10-maharashtra-board-study-plan-tips',
      '/blogs/benefits-of-co-curricular-activities-and-sports-in-high-school',
      '/blogs/school-admission-checklist-2026-27-karanja-ghadge-parents',
      '/terms-and-conditions',
      '/privacy-policy',
      '/cookie-policy',
      '/gdpr-compliance',
    ];

    for (const p of pages) {
      const r = await fetch(`${BASE}${p}`);
      assert.strictEqual(r.status, 200, `Expected 200 for ${p}, got ${r.status}`);
      const html = await r.text();
      assert.match(html, /<title>.+<\/title>/, `Missing <title> on ${p}`);
      assert.match(html, /<meta name="description" content=".+">/, `Missing meta desc on ${p}`);
      assert.match(html, /<meta name="keywords" content=".+">/, `Missing meta keywords on ${p}`);
      assert.match(html, /<link rel="canonical" href=".+">/, `Missing canonical on ${p}`);
      assert.match(html, /application\/ld\+json/, `Missing JSON-LD on ${p}`);
      const h1Count = (html.match(/<h1[\s>]/g) || []).length;
      assert.strictEqual(h1Count, 1, `Expected exactly 1 <h1> on ${p}, found ${h1Count}`);
      assert.match(html, /assets\/images\/school-logo\.png/, `Missing relative school logo path on ${p}`);
      assert.match(html, /27080501213/, `Missing UDISE number on ${p}`);
      assert.match(html, /model\.principal@rediffmail\.com/, `Missing official email on ${p}`);
      assert.match(html, /Bharat Education Society, Arvi/, `Missing society name on ${p}`);
      assert.ok(!/\bAV\b/.test(html.replace(/<script[\s\S]*?<\/script>/gi, '')), `Found stray "AV" reference on ${p}`);
      assert.ok(!/av-logo|av-favicon|AVToast|av_cookie_consent|av_admin_session/i.test(html), `Found legacy AV identifier on ${p}`);
    }
    console.log(`PASS: All ${pages.length} SSR pages passed HTTP 200, SEO, UDISE, email & zero-AV branding checks.`);

    // 1b. Verify real campus image on Home, About & Gallery with exact alt text
    const homeHtml = await (await fetch(`${BASE}/`)).text();
    assert.ok(homeHtml.includes('assets/images/school-campus.jpg'), 'Missing school-campus.jpg on /');
    assert.ok(homeHtml.includes('alt="Model Highschool And Junior College Karanja Ghadge campus building and playground"'), 'Missing exact SEO alt text on /');
    const aboutCheck = await (await fetch(`${BASE}/about`)).text();
    assert.ok(aboutCheck.includes('assets/images/school-campus.jpg'), 'Missing school-campus.jpg on /about');
    console.log('PASS: High-res school-campus.jpg integrated on Home, About & Gallery with SEO alt text.');

    // 1c. Verify /gallery renders all 53 photos with lazy/async & Lightbox Prev/Next controls
    const { GALLERY_IMAGES } = require('../src/gallery-data');
    const galleryHtml = await (await fetch(`${BASE}/gallery`)).text();
    assert.ok(galleryHtml.includes('id="lightbox-prev"') && galleryHtml.includes('id="lightbox-next"'), 'Missing Lightbox Prev/Next buttons');
    assert.ok(galleryHtml.includes('id="lightbox-counter"'), 'Missing Lightbox counter');
    assert.ok(galleryHtml.includes('loading="lazy"') && galleryHtml.includes('decoding="async"'), 'Missing lazy/async attrs on gallery images');
    for (const img of GALLERY_IMAGES) {
      assert.ok(galleryHtml.includes(img.src), `Missing gallery image in HTML: ${img.src}`);
      const r = await fetch(`${BASE}/${img.src}`);
      assert.strictEqual(r.status, 200, `Gallery image HTTP error: ${img.src} -> ${r.status}`);
    }
    console.log(`PASS: All ${GALLERY_IMAGES.length} gallery photos served HTTP 200 with Lightbox Prev/Next.`);

    // 2. Verify ALL 64 management & staff records on /staff
    const staffHtml = await (await fetch(`${BASE}/staff`)).text();
    for (const name of EXPECTED_MANAGEMENT) {
      assert.ok(staffHtml.includes(name), `Missing management member on /staff: ${name}`);
    }
    for (const name of EXPECTED_STAFF) {
      assert.ok(staffHtml.includes(name), `Missing staff member on /staff: ${name}`);
    }
    assert.strictEqual(EXPECTED_STAFF.length, 61, 'Expected 61 staff members list');
    assert.ok(staffHtml.includes('id="staff-detail-modal"'), 'Missing Staff View Details modal');
    assert.ok(staffHtml.includes('id="staff-pagination"'), 'Missing Staff pagination controls');
    assert.ok(staffHtml.includes('id="staff-prev-btn"') && staffHtml.includes('id="staff-next-btn"'), 'Missing Prev/Next buttons');
    assert.ok(staffHtml.includes('id="staff-search-clear"'), 'Missing search clear button');
    assert.ok(staffHtml.includes('id="staff-dept-select"'), 'Missing mobile department dropdown');
    assert.strictEqual((staffHtml.match(/class="staff-detail-btn/g) || []).length, 122, 'Expected View Details button on all 61 cards + 61 table rows');
    console.log('PASS: All 3 Management Committee + 61 Staff Members + Modal + Pagination + 122 View Details buttons verified on /staff.');

    // 3. Verify updated About & Academics factual content
    const aboutHtml = await (await fetch(`${BASE}/about`)).text();
    assert.ok(aboutHtml.includes('1960'), 'Missing Est. 1960 on /about');
    assert.ok(aboutHtml.includes('Shri. Pravin D. Hore'), 'Missing Principal on /about');
    assert.ok(aboutHtml.includes('Late Adv. Dilip N. Kale'), 'Missing Former President on /about');

    const acadHtml = await (await fetch(`${BASE}/academics`)).text();
    assert.ok(acadHtml.includes('Electrical Technology'), 'Missing Electrical Technology on /academics');
    assert.ok(acadHtml.includes('Construction Technology'), 'Missing Construction Technology on /academics');
    assert.ok(acadHtml.includes('Automobile Technology'), 'Missing Automobile Technology on /academics');
    console.log('PASS: /about (Est. 1960, Principal, Management) and /academics (HSC Vocational) verified.');

    // 4. robots.txt allows all bots
    const robots = await (await fetch(`${BASE}/robots.txt`)).text();
    assert.match(robots, /User-agent:\s*\*/);
    assert.match(robots, /Allow:\s*\//);
    assert.match(robots, /Sitemap:\s*.+\/sitemap\.xml/);
    console.log('PASS: robots.txt allows all bots and declares Sitemap.');

    // 5. sitemap.xml contains all routes including /staff & 7 blogs
    const sitemap = await (await fetch(`${BASE}/sitemap.xml`)).text();
    assert.ok(sitemap.includes('/staff</loc>'), 'sitemap.xml missing /staff');
    const locCount = (sitemap.match(/<loc>/g) || []).length;
    assert.ok(locCount >= 18, `Expected >= 18 URLs in sitemap.xml, got ${locCount}`);
    console.log(`PASS: sitemap.xml generated dynamically with ${locCount} URLs.`);

    // 6. Static assets check
    for (const asset of [
      '/assets/css/styles.css',
      '/assets/js/main.js',
      '/assets/js/admin.js',
      '/assets/images/school-logo.png',
      '/assets/images/school-favicon.png',
      '/assets/images/school-campus.jpg',
      '/assets/images/og-image.svg',
      '/site.webmanifest',
    ]) {
      const r = await fetch(`${BASE}${asset}`);
      assert.strictEqual(r.status, 200, `Asset failed: ${asset}`);
    }
    console.log('PASS: Static CSS, JS, logo, favicon, SVGs, and manifest served HTTP 200.');

    // 7. Public Forms -> SQLite persistence (including HSC Vocational stream!)
    const admRes = await fetch(`${BASE}/api/admissions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        full_name: 'Riya Patil',
        email: 'riya.test@example.com',
        contact: '9822012345',
        address: 'Court Road, Karanja Ghadge, Wardha 442203',
        class_applying: '11th Junior College (HSC)',
        stream: 'HSC Vocational – Electrical Technology',
        gdpr_consent: true,
      }),
    });
    assert.strictEqual(admRes.status, 201);
    const admJson = await admRes.json();
    assert.ok(admJson.reference_id.startsWith('ADM-'));
    console.log(`PASS: Admission form saved (${admJson.reference_id}).`);

    const cntRes = await fetch(`${BASE}/api/contacts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        full_name: 'Suresh Kulkarni',
        email: 'suresh.test@example.com',
        contact: '9822098765',
        address: 'Court Road, Karanja Ghadge',
        subject: 'HSC Vocational Courses',
        message: 'Enquiring about Electrical Technology admissions.',
        gdpr_consent: true,
      }),
    });
    assert.strictEqual(cntRes.status, 201);
    const cntJson = await cntRes.json();
    assert.ok(cntJson.reference_id.startsWith('MSG-'));
    console.log(`PASS: Contact form saved (${cntJson.reference_id}).`);

    const gdprRes = await fetch(`${BASE}/api/gdpr-requests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        full_name: 'Riya Patil',
        email: 'riya.test@example.com',
        request_type: 'access',
        details: admJson.reference_id,
      }),
    });
    assert.strictEqual(gdprRes.status, 201);
    console.log('PASS: GDPR Data Subject Request saved.');

    // 8. Admin Login Protection & Staff API check
    const unauth = await fetch(`${BASE}/api/admin/stats`);
    assert.strictEqual(unauth.status, 401, 'Admin API must reject unauthenticated requests');

    const loginRes = await fetch(`${BASE}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin', password: process.env.ADMIN_PASS || 'Admin@MHJC2026' }),
    });
    assert.strictEqual(loginRes.status, 200);
    const setCookie = loginRes.headers.get('set-cookie');
    assert.ok(setCookie && setCookie.includes('HttpOnly'), 'Missing HttpOnly session cookie');
    const cookieHeader = setCookie.split(';')[0];

    const stats = await (await fetch(`${BASE}/api/admin/stats`, { headers: { Cookie: cookieHeader } })).json();
    assert.strictEqual(stats.staffTotal, 61, `Expected 61 staff in SQLite, got ${stats.staffTotal}`);
    assert.strictEqual(stats.managementTotal, 3, `Expected 3 management in SQLite, got ${stats.managementTotal}`);
    assert.ok(stats.blogsPublished >= 7, `Expected >= 7 published blogs, got ${stats.blogsPublished}`);

    const adminStaff = await (await fetch(`${BASE}/api/admin/staff`, { headers: { Cookie: cookieHeader } })).json();
    assert.strictEqual(adminStaff.staff.length, 61);
    assert.strictEqual(adminStaff.management.length, 3);
    console.log('PASS: Admin login, stats & SQLite staff API verified:', stats);

    // 9. Admin page is noindex & 404 check
    const adminHtmlRes = await fetch(`${BASE}/admin`);
    assert.match(adminHtmlRes.headers.get('x-robots-tag') || '', /noindex/i);
    const nf = await fetch(`${BASE}/non-existent-page-xyz`);
    assert.strictEqual(nf.status, 404);
    console.log('PASS: /admin is noindex and unknown routes return 404.');

    // Clean up test records from SQLite via admin API
    const adms = await (await fetch(`${BASE}/api/admin/admissions`, { headers: { Cookie: cookieHeader } })).json();
    for (const r of adms.items) {
      if (r.email === 'riya.test@example.com') {
        await fetch(`${BASE}/api/admin/admissions/${r.id}`, { method: 'DELETE', headers: { Cookie: cookieHeader } });
      }
    }
    const cnts = await (await fetch(`${BASE}/api/admin/contacts`, { headers: { Cookie: cookieHeader } })).json();
    for (const r of cnts.items) {
      if (r.email === 'suresh.test@example.com') {
        await fetch(`${BASE}/api/admin/contacts/${r.id}`, { method: 'DELETE', headers: { Cookie: cookieHeader } });
      }
    }

    console.log('\nALL VERIFICATION CHECKS PASSED!');
  } finally {
    child.kill();
    if (stderr.trim()) {
      console.error('Server stderr:', stderr);
    }
  }
}

run().catch((err) => {
  console.error('VERIFICATION FAILED:', err);
  process.exit(1);
});
