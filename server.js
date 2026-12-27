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
  RECAPTCHA_SECRET_KEY,
  GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET,
  GOOGLE_CALLBACK_URL,
  ALLOWED_ADMIN_EMAILS,
} = require('./src/config');
const { getPool, query, initDb, verifyPassword, generateRef } = require('./src/db');
const {
  checkRateLimit,
  parseCookies,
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
      "script-src 'self' 'unsafe-inline' https://www.google.com https://www.gstatic.com",
      "frame-src https://www.openstreetmap.org https://www.google.com",
      "connect-src 'self' https://www.google.com",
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

const OAUTH_STATE_COOKIE = 'google_oauth_state';

function buildOAuthStateCookie(state, maxAge = 600) {
  const parts = [
    `${OAUTH_STATE_COOKIE}=${encodeURIComponent(state)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAge}`,
  ];
  if (IS_PRODUCTION) parts.push('Secure');
  return parts.join('; ');
}

function redirectToAdminError(res, message, clearStateCookie = false) {
  const headers = {
    Location: `/admin?error=${encodeURIComponent(message)}`,
  };
  if (clearStateCookie) {
    headers['Set-Cookie'] = buildOAuthStateCookie('', 0);
  }
  res.writeHead(302, headers);
  res.end();
}

async function verifyRecaptcha(token, expectedAction) {
  if (!RECAPTCHA_SECRET_KEY) {
    return { ok: true, skipped: true };
  }
  const cleanToken = String(token || '').trim();
  if (!cleanToken) {
    return { ok: false, reason: 'missing_token' };
  }
  try {
    const body = new URLSearchParams({
      secret: RECAPTCHA_SECRET_KEY,
      response: cleanToken,
    });
    const resp = await fetch('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    });
    if (!resp.ok) {
      return { ok: false, reason: 'http_error' };
    }
    const data = await resp.json();
    if (data.success !== true) {
      return { ok: false, reason: 'unsuccessful' };
    }
    if (typeof data.score !== 'number' || data.score < 0.5) {
      return { ok: false, reason: 'low_score', score: data.score };
    }
    if (expectedAction && data.action && data.action !== expectedAction) {
      return { ok: false, reason: 'action_mismatch', action: data.action };
    }
    return { ok: true, score: data.score };
  } catch (err) {
    console.error('[reCAPTCHA Verification Error]', err.message);
    return { ok: false, reason: 'network_error' };
  }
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
      await query('SELECT 1');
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
      const posts = await query(
        'SELECT slug, updated_at, published_at FROM blogs WHERE published = 1 ORDER BY published_at DESC'
      );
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
      const rcCheck = await verifyRecaptcha(b.recaptcha_token, 'admissions');
      if (!rcCheck.ok) {
        sendJson(req, res, { error: 'reCAPTCHA verification failed. Please try again.' }, 403);
        return;
      }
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
      await query(
        `INSERT INTO admissions (reference_id, full_name, email, contact, address, guardian_name, class_applying, stream, previous_school, message, gdpr_consent)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
        [ref, full_name, email, contact, address, guardian_name, class_applying, stream, previous_school, message]
      );

      sendJson(req, res, { success: true, reference_id: ref }, 201);
      return;
    }

    if (pathname === '/api/contacts' && method === 'POST') {
      if (!checkRateLimit(`cnt:${getClientIp(req)}`, 8, 60_000)) {
        sendJson(req, res, { error: 'Too many messages. Please wait a minute.' }, 429);
        return;
      }
      const b = await readJsonBody(req);
      const rcCheck = await verifyRecaptcha(b.recaptcha_token, 'contacts');
      if (!rcCheck.ok) {
        sendJson(req, res, { error: 'reCAPTCHA verification failed. Please try again.' }, 403);
        return;
      }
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
      await query(
        `INSERT INTO contacts (reference_id, full_name, email, contact, address, subject, message, gdpr_consent)
         VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
        [ref, full_name, email, contact, address, subject, message]
      );

      sendJson(req, res, { success: true, reference_id: ref }, 201);
      return;
    }

    if (pathname === '/api/gdpr-requests' && method === 'POST') {
      if (!checkRateLimit(`gdpr:${getClientIp(req)}`, 5, 60_000)) {
        sendJson(req, res, { error: 'Too many requests. Please wait a minute.' }, 429);
        return;
      }
      const b = await readJsonBody(req);
      const rcCheck = await verifyRecaptcha(b.recaptcha_token, 'gdpr');
      if (!rcCheck.ok) {
        sendJson(req, res, { error: 'reCAPTCHA verification failed. Please try again.' }, 403);
        return;
      }
      const full_name = cleanStr(b.full_name, 100);
      const email = cleanStr(b.email, 150);
      const request_type = cleanStr(b.request_type, 30);
      const details = cleanStr(b.details, 800);

      if (full_name.length < 2 || !isValidEmail(email) || !ALLOWED_GDPR_TYPES.has(request_type)) {
        sendJson(req, res, { error: 'Please provide your Name, valid Email, and Request Type.' }, 400);
        return;
      }

      const ref = generateRef('GDPR');
      await query(
        `INSERT INTO gdpr_requests (reference_id, full_name, email, request_type, details)
         VALUES (?, ?, ?, ?, ?)`,
        [ref, full_name, email, request_type, details]
      );

      sendJson(req, res, { success: true, reference_id: ref }, 201);
      return;
    }

    if (pathname === '/api/cookie-consent' && method === 'POST') {
      const b = await readJsonBody(req, 8 * 1024);
      const consent_id = cleanStr(b.consent_id || crypto.randomUUID(), 64);
      const functional = b.functional ? 1 : 0;
      const analytics = b.analytics ? 1 : 0;
      const policy_version = cleanStr(b.policy_version || '1.0', 16);
      await query(
        `INSERT INTO cookie_consents (consent_id, essential, functional, analytics, policy_version)
         VALUES (?, 1, ?, ?, ?)`,
        [consent_id, functional, analytics, policy_version]
      );
      sendJson(req, res, { success: true }, 201);
      return;
    }

    // -------------------------------------------------------------------------
    // Google OAuth 2.0 for Admin Portal
    // -------------------------------------------------------------------------
    if (pathname === '/auth/google' && method === 'GET') {
      if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) {
        redirectToAdminError(res, 'Google Sign-In is not configured.');
        return;
      }
      const state = crypto.randomBytes(24).toString('hex');
      const callbackUrl = GOOGLE_CALLBACK_URL || `${siteUrl}/auth/google/callback`;
      const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
      authUrl.searchParams.set('client_id', GOOGLE_CLIENT_ID);
      authUrl.searchParams.set('redirect_uri', callbackUrl);
      authUrl.searchParams.set('response_type', 'code');
      authUrl.searchParams.set('scope', 'openid email profile');
      authUrl.searchParams.set('state', state);
      authUrl.searchParams.set('prompt', 'select_account');

      res.writeHead(302, {
        'Set-Cookie': buildOAuthStateCookie(state, 600),
        Location: authUrl.toString(),
      });
      res.end();
      return;
    }

    if (pathname === '/auth/google/callback' && method === 'GET') {
      if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) {
        redirectToAdminError(res, 'Google Sign-In is not configured.', true);
        return;
      }
      const oauthError = rawUrl.searchParams.get('error');
      if (oauthError) {
        redirectToAdminError(res, 'Google Sign-In was cancelled or denied.', true);
        return;
      }
      const code = String(rawUrl.searchParams.get('code') || '').trim();
      const returnedState = String(rawUrl.searchParams.get('state') || '').trim();
      const cookies = parseCookies(req.headers.cookie || '');
      const savedState = String(cookies[OAUTH_STATE_COOKIE] || '').trim();

      if (!code || !returnedState || !savedState) {
        redirectToAdminError(res, 'Invalid or expired Google Sign-In session. Please try again.', true);
        return;
      }
      const a = Buffer.from(returnedState, 'utf8');
      const bBuf = Buffer.from(savedState, 'utf8');
      if (a.length !== bBuf.length || !crypto.timingSafeEqual(a, bBuf)) {
        redirectToAdminError(res, 'Security state mismatch during Google Sign-In. Please try again.', true);
        return;
      }

      try {
        const callbackUrl = GOOGLE_CALLBACK_URL || `${siteUrl}/auth/google/callback`;
        const tokenResp = await fetch('https://oauth2.googleapis.com/token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
            code,
            client_id: GOOGLE_CLIENT_ID,
            client_secret: GOOGLE_CLIENT_SECRET,
            redirect_uri: callbackUrl,
            grant_type: 'authorization_code',
          }).toString(),
        });
        if (!tokenResp.ok) {
          redirectToAdminError(res, 'Failed to exchange Google authorization code.', true);
          return;
        }
        const tokenData = await tokenResp.json();
        if (!tokenData.access_token) {
          redirectToAdminError(res, 'Google did not return an access token.', true);
          return;
        }

        const profileResp = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
          headers: { Authorization: `Bearer ${tokenData.access_token}` },
        });
        if (!profileResp.ok) {
          redirectToAdminError(res, 'Failed to fetch Google account profile.', true);
          return;
        }
        const profile = await profileResp.json();
        const email = String(profile.email || '').trim().toLowerCase();

        if (profile.email_verified !== true || !email) {
          redirectToAdminError(res, 'Your Google email address must be verified.', true);
          return;
        }
        if (!ALLOWED_ADMIN_EMAILS.length || !ALLOWED_ADMIN_EMAILS.includes(email)) {
          redirectToAdminError(res, 'This Google account is not authorized for admin access.', true);
          return;
        }

        const sessionToken = signToken(email);
        res.writeHead(302, {
          'Set-Cookie': [buildOAuthStateCookie('', 0), buildSessionCookie(sessionToken)],
          Location: '/admin',
        });
        res.end();
        return;
      } catch (err) {
        console.error('[Google OAuth Error]', err.message);
        redirectToAdminError(res, 'Unable to complete Google Sign-In. Please try again.', true);
        return;
      }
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
      const rcCheck = await verifyRecaptcha(b.recaptcha_token, 'admin_login');
      if (!rcCheck.ok) {
        sendJson(req, res, { error: 'reCAPTCHA verification failed. Please try again.' }, 403, true);
        return;
      }
      const username = cleanStr(b.username, 64);
      const password = String(b.password || '');
      const adminRows = await query('SELECT id, username, password_hash FROM admins WHERE username = ? LIMIT 1', [username]);
      const admin = adminRows[0];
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
        const [
          admTotalRows, admNewRows, cntTotalRows, cntNewRows,
          gdprTotalRows, gdprPendRows, blogPubRows, consentRows,
          staffRows, mgmtRows,
        ] = await Promise.all([
          query('SELECT COUNT(*) AS c FROM admissions'),
          query("SELECT COUNT(*) AS c FROM admissions WHERE status = 'new'"),
          query('SELECT COUNT(*) AS c FROM contacts'),
          query("SELECT COUNT(*) AS c FROM contacts WHERE status = 'new'"),
          query('SELECT COUNT(*) AS c FROM gdpr_requests'),
          query("SELECT COUNT(*) AS c FROM gdpr_requests WHERE status = 'pending'"),
          query('SELECT COUNT(*) AS c FROM blogs WHERE published = 1'),
          query('SELECT COUNT(*) AS c FROM cookie_consents'),
          query('SELECT COUNT(*) AS c FROM staff_members'),
          query('SELECT COUNT(*) AS c FROM management_committee'),
        ]);
        sendJson(req, res, {
          admissionsTotal: admTotalRows[0].c,
          admissionsNew: admNewRows[0].c,
          contactsTotal: cntTotalRows[0].c,
          contactsNew: cntNewRows[0].c,
          gdprTotal: gdprTotalRows[0].c,
          gdprPending: gdprPendRows[0].c,
          blogsPublished: blogPubRows[0].c,
          consentsTotal: consentRows[0].c,
          staffTotal: staffRows[0].c,
          managementTotal: mgmtRows[0].c,
        }, 200, true);
        return;
      }

      if (pathname === '/api/admin/staff' && method === 'GET') {
        const management = await query('SELECT * FROM management_committee ORDER BY sort_order ASC');
        const staff = await query("SELECT * FROM staff_members ORDER BY CASE department WHEN 'high_school' THEN 1 WHEN 'junior_college' THEN 2 ELSE 3 END, sort_order ASC");
        sendJson(req, res, { management, staff }, 200, true);
        return;
      }

      if (pathname === '/api/admin/admissions' && method === 'GET') {
        const items = await query('SELECT * FROM admissions ORDER BY created_at DESC');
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
          await query('UPDATE admissions SET status = ? WHERE id = ?', [b.status, id]);
          sendJson(req, res, { success: true }, 200, true);
          return;
        }
        if (method === 'DELETE') {
          await query('DELETE FROM admissions WHERE id = ?', [id]);
          sendJson(req, res, { success: true }, 200, true);
          return;
        }
      }

      if (pathname === '/api/admin/contacts' && method === 'GET') {
        const items = await query('SELECT * FROM contacts ORDER BY created_at DESC');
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
          await query('UPDATE contacts SET status = ? WHERE id = ?', [b.status, id]);
          sendJson(req, res, { success: true }, 200, true);
          return;
        }
        if (method === 'DELETE') {
          await query('DELETE FROM contacts WHERE id = ?', [id]);
          sendJson(req, res, { success: true }, 200, true);
          return;
        }
      }

      if (pathname === '/api/admin/gdpr' && method === 'GET') {
        const items = await query('SELECT * FROM gdpr_requests ORDER BY created_at DESC');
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
        await query('UPDATE gdpr_requests SET status = ? WHERE id = ?', [b.status, id]);
        sendJson(req, res, { success: true }, 200, true);
        return;
      }

      if (pathname === '/api/admin/blogs' && method === 'GET') {
        const items = await query('SELECT * FROM blogs ORDER BY published_at DESC, id DESC');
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
        await query(
          `INSERT INTO blogs (slug, title, meta_title, meta_description, meta_keywords, category, author, cover_image, cover_alt, reading_time, excerpt, content, published, published_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, 'Model Highschool Academic Team', ?, ?, ?, ?, ?, ?, ?, NOW())`,
          [slug, title, meta_title, meta_description, meta_keywords, category, cover_image, cover_alt, reading_time, excerpt, content, published, published_at]
        );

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

          await query(
            `UPDATE blogs SET slug = ?, title = ?, meta_title = ?, meta_description = ?, meta_keywords = ?, category = ?, cover_image = ?, cover_alt = ?, reading_time = ?, excerpt = ?, content = ?, published = ?, updated_at = NOW()
             WHERE id = ?`,
            [slug, title, meta_title, meta_description, meta_keywords, category, cover_image, cover_alt, reading_time, excerpt, content, published, id]
          );

          sendJson(req, res, { success: true }, 200, true);
          return;
        }
        if (method === 'DELETE') {
          await query('DELETE FROM blogs WHERE id = ?', [id]);
          sendJson(req, res, { success: true }, 200, true);
          return;
        }
      }

      if (pathname === '/api/admin/export/admissions' && method === 'GET') {
        const rows = await query('SELECT * FROM admissions ORDER BY created_at DESC');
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
        const rows = await query('SELECT * FROM contacts ORDER BY created_at DESC');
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
      const getStaffCounts = async () => {
        const [hsRows, jcRows, ntRows] = await Promise.all([
          query("SELECT COUNT(*) AS c FROM staff_members WHERE department = 'high_school'"),
          query("SELECT COUNT(*) AS c FROM staff_members WHERE department = 'junior_college'"),
          query("SELECT COUNT(*) AS c FROM staff_members WHERE department = 'non_teaching'"),
        ]);
        const highSchool = hsRows[0].c;
        const juniorCollege = jcRows[0].c;
        const nonTeaching = ntRows[0].c;
        return { highSchool, juniorCollege, nonTeaching, totalStaff: highSchool + juniorCollege + nonTeaching };
      };

      if (pathname === '/') {
        const [latestBlogs, management, counts] = await Promise.all([
          query('SELECT slug, title, category, author, cover_image, cover_alt, reading_time, excerpt, published_at FROM blogs WHERE published = 1 ORDER BY featured DESC, published_at DESC LIMIT 3'),
          query('SELECT * FROM management_committee ORDER BY sort_order ASC'),
          getStaffCounts(),
        ]);
        sendHtml(req, res, renderHomePage({ siteUrl, latestBlogs, counts, management }));
        return;
      }
      if (pathname === '/about') {
        const [management, counts] = await Promise.all([
          query('SELECT * FROM management_committee ORDER BY sort_order ASC'),
          getStaffCounts(),
        ]);
        sendHtml(req, res, renderAboutPage({ siteUrl, management, counts }));
        return;
      }
      if (pathname === '/academics') {
        sendHtml(req, res, renderAcademicsPage({ siteUrl }));
        return;
      }
      if (pathname === '/staff') {
        const [management, highSchool, juniorCollege, nonTeaching] = await Promise.all([
          query('SELECT * FROM management_committee ORDER BY sort_order ASC'),
          query("SELECT * FROM staff_members WHERE department = 'high_school' ORDER BY sort_order ASC"),
          query("SELECT * FROM staff_members WHERE department = 'junior_college' ORDER BY sort_order ASC"),
          query("SELECT * FROM staff_members WHERE department = 'non_teaching' ORDER BY sort_order ASC"),
        ]);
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
        const catRows = await query(
          'SELECT DISTINCT category FROM blogs WHERE published = 1 ORDER BY category ASC'
        );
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
        const posts = await query(sql, params);
        sendHtml(req, res, renderBlogsHubPage({ siteUrl, posts, categories, activeCategory, searchQuery }));
        return;
      }
      if (pathname.startsWith('/blogs/')) {
        const slug = pathname.slice('/blogs/'.length).trim();
        const postRows = await query('SELECT * FROM blogs WHERE slug = ? AND published = 1 LIMIT 1', [slug]);
        const post = postRows[0];
        if (!post) {
          sendHtml(req, res, renderNotFoundPage({ siteUrl, pathname }), 404);
          return;
        }
        const relatedPosts = await query(
          'SELECT slug, title, category, author, cover_image, cover_alt, reading_time, excerpt, published_at FROM blogs WHERE published = 1 AND slug != ? ORDER BY (category = ?) DESC, published_at DESC LIMIT 3',
          [slug, post.category]
        );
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
          const oauthError = cleanStr(rawUrl.searchParams.get('error') || '', 200);
          sendHtml(req, res, renderAdminLoginPage({ siteUrl, oauthError }), 200, true);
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

async function start() {
  try {
    await initDb();
    server.listen(PORT, HOST, () => {
      console.log(`\nModel Highschool And Junior College, Karanja Ghadge`);
      console.log(`Server running at http://localhost:${PORT}`);
      console.log(`Database:       MySQL (${process.env.DB_NAME || 'school_db'})`);
      console.log(`Sitemap XML:    http://localhost:${PORT}/sitemap.xml`);
      console.log(`Robots TXT:     http://localhost:${PORT}/robots.txt`);
      console.log(`Admin Portal:   http://localhost:${PORT}/admin\n`);
    });
  } catch (err) {
    console.error('[Startup Error] Failed to initialize MySQL database:', err.message);
    process.exit(1);
  }
}

start();

function shutdown() {
  server.close(() => {
    try {
      const pool = getPool();
      pool.end(() => process.exit(0));
    } catch {
      process.exit(0);
    }
  });
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
