'use strict';

const crypto = require('node:crypto');

const BRAND_NAME = process.env.BRAND_NAME || 'Model Highschool And Junior College';
const SCHOOL_NAME = process.env.SITE_NAME || 'Model Highschool And Junior College, Karanja Ghadge';

const SCHOOL = {
  brand: BRAND_NAME,
  brandFull: 'Model Highschool And Junior College',
  name: SCHOOL_NAME,
  shortName: 'Model High School & Jr. College',
  tagline: 'Learn • Grow • Excel — Bharat Education Society, Arvi',
  society: 'Bharat Education Society, Arvi',
  motto: 'Learn • Grow • Excel',
  founded: '1960',
  board: 'Maharashtra State Board of Secondary & Higher Secondary Education (SSC, HSC & HSC Vocational)',
  udise: '27080501213',
  email: 'model.principal@rediffmail.com',
  privacyEmail: 'model.principal@rediffmail.com',
  educationSummary: {
    school: 'Up to 10th Standard',
    juniorCollege: 'Arts, Commerce and Science',
    vocational: 'Electrical, Construction and Automobile Technology',
  },
  address: {
    street: 'Court Road',
    locality: 'Karanja Ghadge',
    district: 'Wardha',
    region: 'Maharashtra',
    postalCode: '442203',
    country: 'India',
    countryCode: 'IN',
  },
  geo: {
    latitude: '21.1686',
    longitude: '78.4146',
  },
  hours: {
    weekdays: 'Monday – Saturday (Regular School & Junior College Hours)',
    office: 'Office & Admission Desk: Mon – Sat (Working Days)',
    closed: 'Sunday & Public Holidays',
  },
  areaServed: [
    'Karanja Ghadge',
    'Karanja (Gh.)',
    'Wardha District',
    'Arvi',
    'Ashti',
    'Talegaon',
    'Kondhali',
    'Maharashtra',
  ],
  keywordsBase: [
    'Model Highschool And Junior College Karanja Ghadge',
    'Model Highschool And Junior College',
    'Bharat Education Society Arvi',
    'UDISE 27080501213',
    'best school in Karanja Ghadge',
    'junior college in Karanja Ghadge',
    'Wardha district school established 1960',
    'Arts Commerce Science junior college Karanja Ghadge',
    'HSC Vocational courses Karanja Ghadge',
    'Electrical Construction Automobile Technology HSC',
    'Maharashtra State Board school Karanja Ghadge',
    'school admission Karanja Ghadge Wardha 442203',
  ],
};

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';

function parseMysqlUrl(urlStr) {
  if (!urlStr) return null;
  try {
    const parsed = new URL(urlStr);
    return {
      host: parsed.hostname || '127.0.0.1',
      port: Number(parsed.port) || 3306,
      user: decodeURIComponent(parsed.username || 'root'),
      password: decodeURIComponent(parsed.password || ''),
      database: parsed.pathname ? decodeURIComponent(parsed.pathname.replace(/^\/+/, '')) || 'school_db' : 'school_db',
    };
  } catch {
    return null;
  }
}

const MYSQL_URL = process.env.MYSQL_URL || process.env.DATABASE_URL || '';
const parsedUrl = parseMysqlUrl(MYSQL_URL);

const DB_CONFIG = {
  host: parsedUrl ? parsedUrl.host : (process.env.DB_HOST || '127.0.0.1'),
  port: parsedUrl ? parsedUrl.port : (Number(process.env.DB_PORT) || 3306),
  user: parsedUrl ? parsedUrl.user : (process.env.DB_USER || 'root'),
  password: parsedUrl ? parsedUrl.password : (process.env.DB_PASSWORD || ''),
  database: parsedUrl ? parsedUrl.database : (process.env.DB_NAME || 'school_db'),
  connectionUrl: MYSQL_URL,
};

const ADMIN_USER = process.env.ADMIN_USER || 'admin';
const ADMIN_PASS = process.env.ADMIN_PASS || 'Admin@MHJC2026';
const SESSION_SECRET =
  process.env.SESSION_SECRET ||
  crypto.createHash('sha256').update(`${BRAND_NAME}:${SCHOOL_NAME}:${ADMIN_PASS}:mhjc-secret-v1`).digest('hex');

const GOOGLE_SITE_VERIFICATION = process.env.GOOGLE_SITE_VERIFICATION || '';
const BING_SITE_VERIFICATION = process.env.BING_SITE_VERIFICATION || '';
const RECAPTCHA_SITE_KEY = process.env.RECAPTCHA_SITE_KEY || '';
const RECAPTCHA_SECRET_KEY = process.env.RECAPTCHA_SECRET_KEY || '';
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '';
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET || '';
const GOOGLE_CALLBACK_URL = process.env.GOOGLE_CALLBACK_URL || '';
const ALLOWED_ADMIN_EMAILS = String(process.env.ALLOWED_ADMIN_EMAILS || '')
  .split(',')
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

function getSiteUrl(req) {
  const configured = process.env.SITE_URL || process.env.RENDER_EXTERNAL_URL;
  if (configured) {
    return configured.replace(/\/+$/, '');
  }
  if (req && req.headers && req.headers.host) {
    const protoHeader = req.headers['x-forwarded-proto'];
    const proto = typeof protoHeader === 'string' ? protoHeader.split(',')[0].trim() : 'http';
    const host = String(req.headers.host).replace(/[^a-zA-Z0-9.:-]/g, '');
    return `${proto}://${host}`;
  }
  return `http://localhost:${PORT}`;
}

function getRelativePrefix(pathname) {
  const clean = String(pathname || '/').replace(/^\/+|\/+$/g, '');
  if (!clean) return '';
  const depth = clean.split('/').length - 1;
  return depth > 0 ? '../'.repeat(depth) : '';
}

function getAssetVersion(relPath) {
  try {
    const fs = require('node:fs');
    const path = require('node:path');
    const full = path.join(__dirname, '..', 'public', relPath);
    const stat = fs.statSync(full);
    return Math.floor(stat.mtimeMs).toString(36);
  } catch {
    return '1';
  }
}

const CSS_VERSION = getAssetVersion('assets/css/styles.css');
const JS_VERSION = getAssetVersion('assets/js/main.js');
const ADMIN_JS_VERSION = getAssetVersion('assets/js/admin.js');

module.exports = {
  BRAND_NAME,
  SCHOOL_NAME,
  SCHOOL,
  PORT,
  HOST,
  DB_CONFIG,
  ADMIN_USER,
  ADMIN_PASS,
  SESSION_SECRET,
  GOOGLE_SITE_VERIFICATION,
  BING_SITE_VERIFICATION,
  RECAPTCHA_SITE_KEY,
  RECAPTCHA_SECRET_KEY,
  GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET,
  GOOGLE_CALLBACK_URL,
  ALLOWED_ADMIN_EMAILS,
  IS_PRODUCTION,
  CSS_VERSION,
  JS_VERSION,
  ADMIN_JS_VERSION,
  getAssetVersion,
  getSiteUrl,
  getRelativePrefix,
};
