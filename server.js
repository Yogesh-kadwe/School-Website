'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const crypto = require('node:crypto');

const {
  PORT,
  HOST,
  IS_PRODUCTION,
  getSiteUrl,
} = require('./src/config');
const { getDb, verifyPassword, generateRef } = require('./src/db');
const {
  checkRateLimit,
  signToken,
  getAdminSession,
  buildSessionCookie,
  clearSessionCookie,
} = require('./src/auth');
const {
  renderHomePage,
  renderAboutPage,
  renderAcademicsPage,
  renderAdmissionsPage,
  renderContactPage,
  renderBlogsHubPage,
  renderBlogPostPage,
  renderGalleryPage,
  renderNotFoundPage,
} = require('./src/views/pages');
const {
  renderTermsPage,
  renderPrivacyPage,
  renderCookiePage,
  renderGdprPage,
} = require('./src/views/legal');
const {
  renderAdminLoginPage,
  renderAdminDashboardPage,
} = require('./src/views/admin');
const { renderStaffPage } = require('./src/views/staff');

const PUBLIC_DIR = path.join(__dirname, 'public');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
};

const COMPRESSIBLE = new Set(['.html', '.css', '.js', '.json', '.svg', '.xml', '.txt', '.webmanifest']);

const ALLOWED_ADMISSION_STATUS = new Set(['new', 'contacted', 'scheduled', 'enrolled', 'closed']);
const ALLOWED_CONTACT_STATUS = new Set(['new', 'read', 'replied', 'archived']);
const ALLOWED_GDPR_STATUS = new Set(['pending', 'in_progress', 'completed']);
const ALLOWED_GDPR_TYPES = new Set(['access', 'rectification', 'erasure', 'restriction']);

function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string') return fwd.split(',')[0].trim();
  return req.socket?.remoteAddress || 'unknown';
}

function setSecurityHeaders(res, isAdmin = false) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader(
    'Content-Security-Policy',
    [
      "default-src 'self'",
      "img-src 'self' data: https:",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com data:",
      "script-src 'self' 'unsafe-inline'",
      "frame-src https://www.openstreetmap.org",
      "connect-src 'self'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join('; ')
  );
  if (IS_PRODUCTION) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  if (isAdmin) {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  }
}

function sendCompressed(req, res, statusCode, contentType, bodyBuf, cacheControl = 'public, max-age=0, must-revalidate', isAdmin = false) {
  setSecurityHeaders(res, isAdmin);
  res.setHeader('Content-Type', contentType);
  res.setHeader('Cache-Control', cacheControl);

  const etag = `"${crypto.createHash('sha1').update(bodyBuf).digest('hex').slice(0, 16)}"`;
  res.setHeader('ETag', etag);
  if (req.headers['if-none-match'] === etag && statusCode === 200) {
    res.writeHead(304);
    res.end();
    return;
  }

  const acceptEncoding = String(req.headers['accept-encoding'] || '');
  const canGzip =
    bodyBuf.length > 512 &&
    acceptEncoding.includes('gzip') &&
    /(html|css|javascript|json|xml|svg|plain|manifest)/i.test(contentType);

  if (canGzip) {
    const gz = zlib.gzipSync(bodyBuf, { level: 6 });
    res.setHeader('Content-Encoding', 'gzip');
    res.setHeader('Vary', 'Accept-Encoding');
    res.setHeader('Content-Length', gz.length);
    res.writeHead(statusCode);
    res.end(req.method === 'HEAD' ? undefined : gz);
  } else {
    res.setHeader('Content-Length', bodyBuf.length);
    res.writeHead(statusCode);
    res.end(req.method === 'HEAD' ? undefined : bodyBuf);
  }
}

function sendHtml(req, res, html, statusCode = 200, isAdmin = false) {
  sendCompressed(
    req,
    res,
    statusCode,
    'text/html; charset=utf-8',
    Buffer.from(html, 'utf8'),
    isAdmin ? 'no-store' : 'public, max-age=300, stale-while-revalidate=600',
    isAdmin
  );
}

function sendJson(req, res, obj, statusCode = 200, isAdmin = false) {
  sendCompressed(
    req,
    res,
    statusCode,
    'application/json; charset=utf-8',
    Buffer.from(JSON.stringify(obj), 'utf8'),
    'no-store',
    isAdmin
  );
}

function readJsonBody(req, maxBytes = 64 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON payload'));
      }
    });
    req.on('error', reject);
  });
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || '').trim());
}

function isValidPhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

function cleanStr(val, max = 300) {
  return String(val ?? '').trim().slice(0, max);
}

function csvCell(val) {
  let s = String(val ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

function sanitizeBlogHtml(html) {
  return String(html || '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript:/gi, '')
    .trim();
}

function xmlEscape(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function rawUrlQueryHasV(urlStr) {
  return String(urlStr || '').includes('?v=');
}

function serveStaticFile(req, res, filePath) {
  const resolved = path.resolve(filePath);
  if (!resolved.startsWith(PUBLIC_DIR)) {
    sendJson(req, res, { error: 'Forbidden' }, 403);
    return;
  }
  if (!fs.existsSync(resolved) || fs.statSync(resolved).isDirectory()) {
    return false;
  }
  const ext = path.extname(resolved).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  const buf = fs.readFileSync(resolved);
  const hasVersionParam = rawUrlQueryHasV(req.url);
  const cache = ['.css', '.js'].includes(ext)
    ? hasVersionParam
      ? 'public, max-age=31536000, immutable'
      : 'public, max-age=0, must-revalidate'
    : ['.svg', '.png', '.jpg', '.jpeg', '.webp', '.woff2'].includes(ext)
    ? 'public, max-age=604800, stale-while-revalidate=86400'
    : 'public, max-age=3600';

  if (COMPRESSIBLE.has(ext)) {
    sendCompressed(req, res, 200, contentType, buf, cache, false);
  } else {
    setSecurityHeaders(res, false);
    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', cache);
    res.setHeader('Content-Length', buf.length);
    res.writeHead(200);
    res.end(req.method === 'HEAD' ? undefined : buf);
  }
  return true;
}

const db = getDb();

const server = http.createServer(async (req, res) => {
  try {
    const method = req.method || 'GET';
    const rawUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    let pathname = decodeURIComponent(rawUrl.pathname);
    const siteUrl = getSiteUrl(req);

    // Strip trailing slash for SEO canonical consistency (except root "/")
    if (pathname.length > 1 && pathname.endsWith('/')) {
      const cleanPath = pathname.replace(/\/+$/, '');
      res.writeHead(301, { Location: `${cleanPath}${rawUrl.search}` });
      res.end();
      return;
    }

    // -------------------------------------------------------------------------
    // Health Check (Render)
    // -------------------------------------------------------------------------
    if (pathname === '/health') {
      db.prepare('SELECT 1').get();
      sendJson(req, res, { status: 'ok', service: 'model-highschool-karanja-ghadge', db: 'connected' });
      return;
    }

    // -------------------------------------------------------------------------
    // SEO Technical Files: robots.txt (allow all bots!) & dynamic sitemap.xml
    // -------------------------------------------------------------------------
    if (pathname === '/robots.txt') {
      const robots = [
        '# robots.txt for Model Highschool And Junior College, Karanja Ghadge',
        '# Allow all search engine crawlers and bots',
        'User-agent: *',
        'Allow: /',
        '',
        `Sitemap: ${siteUrl}/sitemap.xml`,
        '',
      ].join('\n');
      sendCompressed(req, res, 200, 'text/plain; charset=utf-8', Buffer.from(robots, 'utf8'), 'public, max-age=3600');
      return;
    }

    if (pathname === '/sitemap.xml') {
      const posts = db
        .prepare('SELECT slug, updated_at, published_at FROM blogs WHERE published = 1 ORDER BY published_at DESC')
        .all();
      const today = new Date().toISOString().slice(0, 10);
      const staticRoutes = [
        { loc: '/', changefreq: 'weekly', priority: '1.0', lastmod: today },
        { loc: '/about', changefreq: 'monthly', priority: '0.85', lastmod: today },
        { loc: '/academics', changefreq: 'monthly', priority: '0.9', lastmod: today },
        { loc: '/staff', changefreq: 'monthly', priority: '0.85', lastmod: today },
        { loc: '/gallery', changefreq: 'monthly', priority: '0.85', lastmod: today },
        { loc: '/admissions', changefreq: 'weekly', priority: '0.95', lastmod: today },
        { loc: '/contact', changefreq: 'monthly', priority: '0.85', lastmod: today },
        { loc: '/blogs', changefreq: 'weekly', priority: '0.9', lastmod: today },
        { loc: '/terms-and-conditions', changefreq: 'yearly', priority: '0.3', lastmod: today },
        { loc: '/privacy-policy', changefreq: 'yearly', priority: '0.3', lastmod: today },
        { loc: '/cookie-policy', changefreq: 'yearly', priority: '0.3', lastmod: today },
        { loc: '/gdpr-compliance', changefreq: 'yearly', priority: '0.3', lastmod: today },
      ];
      const urls = [
        ...staticRoutes.map(
          (r) => `  <url>
    <loc>${xmlEscape(`${siteUrl}${r.loc}`)}</loc>
    <lastmod>${xmlEscape(r.lastmod)}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
        ),
        ...posts.map(
          (p) => `  <url>
    <loc>${xmlEscape(`${siteUrl}/blogs/${p.slug}`)}</loc>
    <lastmod>${xmlEscape((p.updated_at || p.published_at || today).slice(0, 10))}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.85</priority>
  </url>`
        ),
      ].join('\n');

      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
      sendCompressed(req, res, 200, 'application/xml; charset=utf-8', Buffer.from(xml, 'utf8'), 'public, max-age=1800');
      return;
    }

    // -------------------------------------------------------------------------
    // Public Static Assets
    // -------------------------------------------------------------------------
    if (method === 'GET' || method === 'HEAD') {
      if (pathname.startsWith('/assets/') || pathname === '/site.webmanifest') {
        const served = serveStaticFile(req, res, path.join(PUBLIC_DIR, pathname));
        if (served) return;
      }
    }

    // -------------------------------------------------------------------------
    // Public REST API Endpoints
    // -------------------------------------------------------------------------
    if (pathname === '/api/admissions' && method === 'POST') {
      if (!checkRateLimit(`adm:${getClientIp(req)}`, 8, 60_000)) {
        sendJson(req, res, { error: 'Too many submissions. Please wait a minute.' }, 429);
        return;
      }
      const b = await readJsonBody(req);
      const full_name = cleanStr(b.full_name, 100);
      const email = cleanStr(b.email, 150);
      const contact = cleanStr(b.contact, 20);
      const address = cleanStr(b.address, 300);
      const guardian_name = cleanStr(b.guardian_name, 100);
      const class_applying = cleanStr(b.class_applying, 80);
      const stream = cleanStr(b.stream || 'General (High School)', 80);
      const previous_school = cleanStr(b.previous_school, 160);
      const message = cleanStr(b.message, 1000);
      const gdpr_consent = b.gdpr_consent === true || b.gdpr_consent === 'on' || b.gdpr_consent === 1;

      if (full_name.length < 2 || !isValidEmail(email) || !isValidPhone(contact) || address.length < 5 || !class_applying) {
        sendJson(req, res, { error: 'Please complete Name, valid Email, 10-digit Contact, Address, and Class Applying For.' }, 400);
        return;
      }
      if (!gdpr_consent) {
        sendJson(req, res, { error: 'Please accept the Privacy Policy & GDPR consent checkbox to proceed.' }, 400);
        return;
      }

      const ref = generateRef('ADM');
      db.prepare(
        `INSERT INTO admissions (reference_id, full_name, email, contact, address, guardian_name, class_applying, stream, previous_school, message, gdpr_consent)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`
      ).run(ref, full_name, email, contact, address, guardian_name, class_applying, stream, previous_school, message);

      sendJson(req, res, { success: true, reference_id: ref }, 201);
      return;
    }

    if (pathname === '/api/contacts' && method === 'POST') {
      if (!checkRateLimit(`cnt:${getClientIp(req)}`, 8, 60_000)) {
        sendJson(req, res, { error: 'Too many messages. Please wait a minute.' }, 429);
        return;
      }
      const b = await readJsonBody(req);
      const full_name = cleanStr(b.full_name, 100);
      const email = cleanStr(b.email, 150);
      const contact = cleanStr(b.contact, 20);
      const address = cleanStr(b.address, 300);
      const subject = cleanStr(b.subject || 'General Enquiry', 120);
      const message = cleanStr(b.message, 1500);
      const gdpr_consent = b.gdpr_consent === true || b.gdpr_consent === 'on' || b.gdpr_consent === 1;

      if (full_name.length < 2 || !isValidEmail(email) || !isValidPhone(contact) || address.length < 5 || message.length < 5) {
        sendJson(req, res, { error: 'Please fill in Name, valid Email, Contact Number, Address, and Message.' }, 400);
        return;
      }
      if (!gdpr_consent) {
        sendJson(req, res, { error: 'Please accept the Privacy Policy consent checkbox.' }, 400);
        return;
      }

      const ref = generateRef('MSG');
      db.prepare(
        `INSERT INTO contacts (reference_id, full_name, email, contact, address, subject, message, gdpr_consent)
         VALUES (?, ?, ?, ?, ?, ?, ?, 1)`
      ).run(ref, full_name, email, contact, address, subject, message);

      sendJson(req, res, { success: true, reference_id: ref }, 201);
      return;
    }

    if (pathname === '/api/gdpr-requests' && method === 'POST') {
      if (!checkRateLimit(`gdpr:${getClientIp(req)}`, 5, 60_000)) {
        sendJson(req, res, { error: 'Too many requests. Please wait a minute.' }, 429);
        return;
      }
      const b = await readJsonBody(req);
      const full_name = cleanStr(b.full_name, 100);
      const email = cleanStr(b.email, 150);
      const request_type = cleanStr(b.request_type, 30);
      const details = cleanStr(b.details, 800);

      if (full_name.length < 2 || !isValidEmail(email) || !ALLOWED_GDPR_TYPES.has(request_type)) {
        sendJson(req, res, { error: 'Please provide your Name, valid Email, and Request Type.' }, 400);
        return;
      }

      const ref = generateRef('GDPR');
      db.prepare(
        `INSERT INTO gdpr_requests (reference_id, full_name, email, request_type, details)
         VALUES (?, ?, ?, ?, ?)`
      ).run(ref, full_name, email, request_type, details);

      sendJson(req, res, { success: true, reference_id: ref }, 201);
      return;
    }

    if (pathname === '/api/cookie-consent' && method === 'POST') {
      const b = await readJsonBody(req, 8 * 1024);
      const consent_id = cleanStr(b.consent_id || crypto.randomUUID(), 64);
      const functional = b.functional ? 1 : 0;
      const analytics = b.analytics ? 1 : 0;
      const policy_version = cleanStr(b.policy_version || '1.0', 16);
      db.prepare(
        `INSERT INTO cookie_consents (consent_id, essential, functional, analytics, policy_version)
         VALUES (?, 1, ?, ?, ?)`
      ).run(consent_id, functional, analytics, policy_version);
      sendJson(req, res, { success: true }, 201);
      return;
    }

    // -------------------------------------------------------------------------
    // Admin Authentication & Protected API Routes
    // -------------------------------------------------------------------------
    if (pathname === '/api/admin/login' && method === 'POST') {
      if (!checkRateLimit(`login:${getClientIp(req)}`, 8, 60_000)) {
        sendJson(req, res, { error: 'Too many login attempts. Please wait a minute.' }, 429, true);
        return;
      }
      const b = await readJsonBody(req, 8 * 1024);
      const username = cleanStr(b.username, 64);
      const password = String(b.password || '');
      const admin = db.prepare('SELECT id, username, password_hash FROM admins WHERE username = ?').get(username);
      if (!admin || !verifyPassword(password, admin.password_hash)) {
        sendJson(req, res, { error: 'Invalid username or password.' }, 401, true);
        return;
      }
      const token = signToken(admin.username);
      res.setHeader('Set-Cookie', buildSessionCookie(token));
      sendJson(req, res, { success: true, username: admin.username }, 200, true);
      return;
    }

    if (pathname === '/api/admin/logout' && method === 'POST') {
      res.setHeader('Set-Cookie', clearSessionCookie());
      sendJson(req, res, { success: true }, 200, true);
      return;
    }

    if (pathname.startsWith('/api/admin/')) {
      const session = getAdminSession(req);
      if (!session) {
        sendJson(req, res, { error: 'Unauthorized' }, 401, true);
        return;
      }

      if (pathname === '/api/admin/stats' && method === 'GET') {
        const admissionsTotal = db.prepare('SELECT COUNT(*) AS c FROM admissions').get().c;
        const admissionsNew = db.prepare("SELECT COUNT(*) AS c FROM admissions WHERE status = 'new'").get().c;
        const contactsTotal = db.prepare('SELECT COUNT(*) AS c FROM contacts').get().c;
        const contactsNew = db.prepare("SELECT COUNT(*) AS c FROM contacts WHERE status = 'new'").get().c;
        const gdprTotal = db.prepare('SELECT COUNT(*) AS c FROM gdpr_requests').get().c;
        const gdprPending = db.prepare("SELECT COUNT(*) AS c FROM gdpr_requests WHERE status = 'pending'").get().c;
        const blogsPublished = db.prepare('SELECT COUNT(*) AS c FROM blogs WHERE published = 1').get().c;
        const consentsTotal = db.prepare('SELECT COUNT(*) AS c FROM cookie_consents').get().c;
        const staffTotal = db.prepare('SELECT COUNT(*) AS c FROM staff_members').get().c;
        const managementTotal = db.prepare('SELECT COUNT(*) AS c FROM management_committee').get().c;
        sendJson(req, res, {
          admissionsTotal, admissionsNew, contactsTotal, contactsNew,
          gdprTotal, gdprPending, blogsPublished, consentsTotal,
          staffTotal, managementTotal,
        }, 200, true);
        return;
      }

      if (pathname === '/api/admin/staff' && method === 'GET') {
        const management = db.prepare('SELECT * FROM management_committee ORDER BY sort_order ASC').all();
        const staff = db.prepare("SELECT * FROM staff_members ORDER BY CASE department WHEN 'high_school' THEN 1 WHEN 'junior_college' THEN 2 ELSE 3 END, sort_order ASC").all();
        sendJson(req, res, { management, staff }, 200, true);
        return;
      }

      if (pathname === '/api/admin/admissions' && method === 'GET') {
        const items = db.prepare('SELECT * FROM admissions ORDER BY created_at DESC').all();
        sendJson(req, res, { items }, 200, true);
        return;
      }

      const admMatch = pathname.match(/^\/api\/admin\/admissions\/(\d+)$/);
      if (admMatch) {
        const id = Number(admMatch[1]);
        if (method === 'PATCH') {
          const b = await readJsonBody(req);
          if (!ALLOWED_ADMISSION_STATUS.has(b.status)) {
            sendJson(req, res, { error: 'Invalid status' }, 400, true);
            return;
          }
          db.prepare('UPDATE admissions SET status = ? WHERE id = ?').run(b.status, id);
          sendJson(req, res, { success: true }, 200, true);
          return;
        }
        if (method === 'DELETE') {
          db.prepare('DELETE FROM admissions WHERE id = ?').run(id);
          sendJson(req, res, { success: true }, 200, true);
          return;
        }
      }

      if (pathname === '/api/admin/contacts' && method === 'GET') {
        const items = db.prepare('SELECT * FROM contacts ORDER BY created_at DESC').all();
        sendJson(req, res, { items }, 200, true);
        return;
      }

      const cntMatch = pathname.match(/^\/api\/admin\/contacts\/(\d+)$/);
      if (cntMatch) {
        const id = Number(cntMatch[1]);
        if (method === 'PATCH') {
          const b = await readJsonBody(req);
          if (!ALLOWED_CONTACT_STATUS.has(b.status)) {
            sendJson(req, res, { error: 'Invalid status' }, 400, true);
            return;
          }
          db.prepare('UPDATE contacts SET status = ? WHERE id = ?').run(b.status, id);
          sendJson(req, res, { success: true }, 200, true);
          return;
        }
        if (method === 'DELETE') {
          db.prepare('DELETE FROM contacts WHERE id = ?').run(id);
          sendJson(req, res, { success: true }, 200, true);
          return;
        }
      }

      if (pathname === '/api/admin/gdpr' && method === 'GET') {
        const items = db.prepare('SELECT * FROM gdpr_requests ORDER BY created_at DESC').all();
        sendJson(req, res, { items }, 200, true);
        return;
      }

      const gdprMatch = pathname.match(/^\/api\/admin\/gdpr\/(\d+)$/);
      if (gdprMatch && method === 'PATCH') {
        const id = Number(gdprMatch[1]);
        const b = await readJsonBody(req);
        if (!ALLOWED_GDPR_STATUS.has(b.status)) {
          sendJson(req, res, { error: 'Invalid status' }, 400, true);
          return;
        }
        db.prepare('UPDATE gdpr_requests SET status = ? WHERE id = ?').run(b.status, id);
        sendJson(req, res, { success: true }, 200, true);
        return;
      }

      if (pathname === '/api/admin/blogs' && method === 'GET') {
        const items = db.prepare('SELECT * FROM blogs ORDER BY published_at DESC, id DESC').all();
        sendJson(req, res, { items }, 200, true);
        return;
      }

      if (pathname === '/api/admin/blogs' && method === 'POST') {
        const b = await readJsonBody(req, 128 * 1024);
        const slug = cleanStr(b.slug, 120).toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
        const title = cleanStr(b.title, 200);
        const meta_title = cleanStr(b.meta_title || title, 120);
        const meta_description = cleanStr(b.meta_description, 260);
        const meta_keywords = cleanStr(b.meta_keywords, 400);
        const category = cleanStr(b.category || 'Education', 60);
        const cover_image = cleanStr(b.cover_image || 'assets/images/campus-hero.svg', 200);
        const cover_alt = cleanStr(b.cover_alt || title, 220);
        const excerpt = cleanStr(b.excerpt, 400);
        const content = sanitizeBlogHtml(b.content);
        const published = b.published ? 1 : 0;
        const published_at = new Date().toISOString().slice(0, 10);
        const reading_time = Math.max(2, Math.ceil(content.replace(/<[^>]+>/g, ' ').split(/\s+/).length / 190));

        if (!slug || !title || !meta_description || !excerpt || !content) {
          sendJson(req, res, { error: 'Please complete all required blog fields.' }, 400, true);
          return;
        }
        db.prepare(
          `INSERT INTO blogs (slug, title, meta_title, meta_description, meta_keywords, category, author, cover_image, cover_alt, reading_time, excerpt, content, published, published_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, 'Model Highschool Academic Team', ?, ?, ?, ?, ?, ?, ?, datetime('now'))`
        ).run(slug, title, meta_title, meta_description, meta_keywords, category, cover_image, cover_alt, reading_time, excerpt, content, published, published_at);

        sendJson(req, res, { success: true, slug }, 201, true);
        return;
      }

      const blogMatch = pathname.match(/^\/api\/admin\/blogs\/(\d+)$/);
      if (blogMatch) {
        const id = Number(blogMatch[1]);
        if (method === 'PUT') {
          const b = await readJsonBody(req, 128 * 1024);
          const slug = cleanStr(b.slug, 120).toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
          const title = cleanStr(b.title, 200);
          const meta_title = cleanStr(b.meta_title || title, 120);
          const meta_description = cleanStr(b.meta_description, 260);
          const meta_keywords = cleanStr(b.meta_keywords, 400);
          const category = cleanStr(b.category || 'Education', 60);
          const cover_image = cleanStr(b.cover_image || 'assets/images/campus-hero.svg', 200);
          const cover_alt = cleanStr(b.cover_alt || title, 220);
          const excerpt = cleanStr(b.excerpt, 400);
          const content = sanitizeBlogHtml(b.content);
          const published = b.published ? 1 : 0;
          const reading_time = Math.max(2, Math.ceil(content.replace(/<[^>]+>/g, ' ').split(/\s+/).length / 190));

          db.prepare(
            `UPDATE blogs SET slug = ?, title = ?, meta_title = ?, meta_description = ?, meta_keywords = ?, category = ?, cover_image = ?, cover_alt = ?, reading_time = ?, excerpt = ?, content = ?, published = ?, updated_at = datetime('now')
             WHERE id = ?`
          ).run(slug, title, meta_title, meta_description, meta_keywords, category, cover_image, cover_alt, reading_time, excerpt, content, published, id);

          sendJson(req, res, { success: true }, 200, true);
          return;
        }
        if (method === 'DELETE') {
          db.prepare('DELETE FROM blogs WHERE id = ?').run(id);
          sendJson(req, res, { success: true }, 200, true);
          return;
        }
      }

      if (pathname === '/api/admin/export/admissions' && method === 'GET') {
        const rows = db.prepare('SELECT * FROM admissions ORDER BY created_at DESC').all();
        const header = ['Reference ID', 'Full Name', 'Email', 'Contact', 'Address', 'Guardian', 'Class', 'Stream', 'Previous School', 'Status', 'Created At'].map(csvCell).join(',');
        const lines = rows.map((r) => [r.reference_id, r.full_name, r.email, r.contact, r.address, r.guardian_name, r.class_applying, r.stream, r.previous_school, r.status, r.created_at].map(csvCell).join(','));
        setSecurityHeaders(res, true);
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', 'attachment; filename="admissions-export.csv"');
        res.writeHead(200);
        res.end([header, ...lines].join('\n'));
        return;
      }

      if (pathname === '/api/admin/export/contacts' && method === 'GET') {
        const rows = db.prepare('SELECT * FROM contacts ORDER BY created_at DESC').all();
        const header = ['Reference ID', 'Full Name', 'Email', 'Contact', 'Address', 'Subject', 'Message', 'Status', 'Created At'].map(csvCell).join(',');
        const lines = rows.map((r) => [r.reference_id, r.full_name, r.email, r.contact, r.address, r.subject, r.message, r.status, r.created_at].map(csvCell).join(','));
        setSecurityHeaders(res, true);
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', 'attachment; filename="contacts-export.csv"');
        res.writeHead(200);
        res.end([header, ...lines].join('\n'));
        return;
      }

      sendJson(req, res, { error: 'Not found' }, 404, true);
      return;
    }

    // -------------------------------------------------------------------------
    // Server-Side Rendered (SSR) Public Pages for Peak Google & Bing SEO
    // -------------------------------------------------------------------------
    if (method === 'GET' || method === 'HEAD') {
      const getStaffCounts = () => {
        const highSchool = db.prepare("SELECT COUNT(*) AS c FROM staff_members WHERE department = 'high_school'").get().c;
        const juniorCollege = db.prepare("SELECT COUNT(*) AS c FROM staff_members WHERE department = 'junior_college'").get().c;
        const nonTeaching = db.prepare("SELECT COUNT(*) AS c FROM staff_members WHERE department = 'non_teaching'").get().c;
        return { highSchool, juniorCollege, nonTeaching, totalStaff: highSchool + juniorCollege + nonTeaching };
      };

      if (pathname === '/') {
        const latestBlogs = db
          .prepare('SELECT slug, title, category, author, cover_image, cover_alt, reading_time, excerpt, published_at FROM blogs WHERE published = 1 ORDER BY featured DESC, published_at DESC LIMIT 3')
          .all();
        const management = db.prepare('SELECT * FROM management_committee ORDER BY sort_order ASC').all();
        sendHtml(req, res, renderHomePage({ siteUrl, latestBlogs, counts: getStaffCounts(), management }));
        return;
      }
      if (pathname === '/about') {
        const management = db.prepare('SELECT * FROM management_committee ORDER BY sort_order ASC').all();
        sendHtml(req, res, renderAboutPage({ siteUrl, management, counts: getStaffCounts() }));
        return;
      }
      if (pathname === '/academics') {
        sendHtml(req, res, renderAcademicsPage({ siteUrl }));
        return;
      }
      if (pathname === '/staff') {
        const management = db.prepare('SELECT * FROM management_committee ORDER BY sort_order ASC').all();
        const highSchool = db.prepare("SELECT * FROM staff_members WHERE department = 'high_school' ORDER BY sort_order ASC").all();
        const juniorCollege = db.prepare("SELECT * FROM staff_members WHERE department = 'junior_college' ORDER BY sort_order ASC").all();
        const nonTeaching = db.prepare("SELECT * FROM staff_members WHERE department = 'non_teaching' ORDER BY sort_order ASC").all();
        sendHtml(req, res, renderStaffPage({ siteUrl, management, highSchool, juniorCollege, nonTeaching }));
        return;
      }
      if (pathname === '/gallery') {
        sendHtml(req, res, renderGalleryPage({ siteUrl }));
        return;
      }
      if (pathname === '/admissions') {
        sendHtml(req, res, renderAdmissionsPage({ siteUrl }));
        return;
      }
      if (pathname === '/contact') {
        sendHtml(req, res, renderContactPage({ siteUrl }));
        return;
      }
      if (pathname === '/blogs') {
        const activeCategory = cleanStr(rawUrl.searchParams.get('category') || '', 60);
        const searchQuery = cleanStr(rawUrl.searchParams.get('q') || '', 100);
        const catRows = db
          .prepare('SELECT DISTINCT category FROM blogs WHERE published = 1 ORDER BY category ASC')
          .all();
        const categories = catRows.map((r) => r.category);

        let sql = 'SELECT slug, title, category, author, cover_image, cover_alt, reading_time, excerpt, published_at FROM blogs WHERE published = 1';
        const params = [];
        if (activeCategory) {
          sql += ' AND category = ?';
          params.push(activeCategory);
        }
        if (searchQuery) {
          sql += ' AND (title LIKE ? OR excerpt LIKE ? OR meta_keywords LIKE ? OR content LIKE ?)';
          const like = `%${searchQuery}%`;
          params.push(like, like, like, like);
        }
        sql += ' ORDER BY featured DESC, published_at DESC';
        const posts = db.prepare(sql).all(...params);
        sendHtml(req, res, renderBlogsHubPage({ siteUrl, posts, categories, activeCategory, searchQuery }));
        return;
      }
      if (pathname.startsWith('/blogs/')) {
        const slug = pathname.slice('/blogs/'.length).trim();
        const post = db.prepare('SELECT * FROM blogs WHERE slug = ? AND published = 1').get(slug);
        if (!post) {
          sendHtml(req, res, renderNotFoundPage({ siteUrl, pathname }), 404);
          return;
        }
        const relatedPosts = db
          .prepare('SELECT slug, title, category, author, cover_image, cover_alt, reading_time, excerpt, published_at FROM blogs WHERE published = 1 AND slug != ? ORDER BY (category = ?) DESC, published_at DESC LIMIT 3')
          .all(slug, post.category);
        sendHtml(req, res, renderBlogPostPage({ siteUrl, post, relatedPosts }));
        return;
      }
      if (pathname === '/terms-and-conditions') {
        sendHtml(req, res, renderTermsPage({ siteUrl }));
        return;
      }
      if (pathname === '/privacy-policy') {
        sendHtml(req, res, renderPrivacyPage({ siteUrl }));
        return;
      }
      if (pathname === '/cookie-policy') {
        sendHtml(req, res, renderCookiePage({ siteUrl }));
        return;
      }
      if (pathname === '/gdpr-compliance') {
        sendHtml(req, res, renderGdprPage({ siteUrl }));
        return;
      }
      if (pathname === '/admin') {
        const session = getAdminSession(req);
        if (!session) {
          sendHtml(req, res, renderAdminLoginPage({ siteUrl }), 200, true);
        } else {
          sendHtml(req, res, renderAdminDashboardPage({ siteUrl, adminUser: session.u }), 200, true);
        }
        return;
      }
    }

    sendHtml(req, res, renderNotFoundPage({ siteUrl, pathname }), 404);
  } catch (err) {
    console.error('[Server Error]', err);
    if (!res.headersSent) {
      sendJson(req, res, { error: 'Internal server error' }, 500);
    }
  }
});

server.listen(PORT, HOST, () => {
  console.log(`\nModel Highschool And Junior College, Karanja Ghadge`);
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`Sitemap XML:    http://localhost:${PORT}/sitemap.xml`);
  console.log(`Robots TXT:     http://localhost:${PORT}/robots.txt`);
  console.log(`Admin Portal:   http://localhost:${PORT}/admin\n`);
});

function shutdown() {
  server.close(() => {
    process.exit(0);
  });
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
