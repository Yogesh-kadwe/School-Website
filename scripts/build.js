'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { execSync } = require('node:child_process');

const ROOT = path.join(__dirname, '..');
const cssOut = path.join(ROOT, 'public', 'assets', 'css', 'styles.css');
const twBin = path.join(ROOT, 'node_modules', '.bin', process.platform === 'win32' ? 'tailwindcss.cmd' : 'tailwindcss');

// If Tailwind CLI is installed locally, recompile the purged stylesheet.
// Otherwise verify our precompiled Tailwind stylesheet exists so Render deploys succeed cleanly either way.
if (fs.existsSync(twBin)) {
  console.log('Compiling Tailwind CSS...');
  execSync(`"${twBin}" -i "${path.join(ROOT, 'src', 'input.css')}" -o "${cssOut}" --minify`, {
    stdio: 'inherit',
  });
} else if (fs.existsSync(cssOut)) {
  console.log('Using precompiled Tailwind CSS bundle:', path.relative(ROOT, cssOut));
} else {
  console.error('Missing stylesheet:', cssOut);
  process.exit(1);
}

// Verify MySQL DB initializes cleanly only when MySQL env vars are configured
const hasMysqlEnv = Boolean(
  process.env.MYSQL_URL ||
  process.env.DATABASE_URL ||
  process.env.DB_HOST ||
  process.env.DB_USER ||
  process.env.DB_NAME
);

if (hasMysqlEnv) {
  const { initDb, query, getPool } = require('../src/db');
  (async () => {
    await initDb();
    const rows = await query('SELECT COUNT(*) AS c FROM blogs WHERE published = 1');
    console.log(`Build verification passed. Published SEO blogs seeded: ${rows[0].c}`);
    getPool().end();
  })().catch((err) => {
    console.error('MySQL build check failed:', err.message);
    process.exit(1);
  });
} else {
  console.log('Skipping MySQL DB check (no MySQL env vars set).');
}
