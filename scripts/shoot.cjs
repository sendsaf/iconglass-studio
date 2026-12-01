// Screenshot the built app (dist/) in headless Chrome without a server.
// Usage: node scripts/shoot.cjs out.png [width] [height] [setupJs]
const { chromium } = require('/home/saf/.npm-global/lib/node_modules/@playwright/cli/node_modules/playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', 'dist');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2', '.jpg': 'image/jpeg' };
const [out, w = 1440, h = 900, setup = ''] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ headless: true, executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
  await ctx.route('https://app.test/**', r => {
    let p = decodeURIComponent(new URL(r.request().url()).pathname); if (p.endsWith('/')) p += 'index.html';
    let f = path.join(ROOT, p); if (!fs.existsSync(f)) f = path.join(ROOT, 'index.html');
    r.fulfill({ status: 200, contentType: TYPES[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) });
  });
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('https://app.test/'); await p.waitForTimeout(3000);
  if (setup) { await p.evaluate(setup).catch(e => errs.push('setup ' + e.message)); await p.waitForTimeout(1200); }
  await p.screenshot({ path: out });
  const extra = await p.evaluate('window.__out').catch(() => null); if (extra) console.log('OUT', typeof extra === 'string' ? extra : JSON.stringify(extra));
  console.log(JSON.stringify({ out, errs }));
  await b.close();
})();
