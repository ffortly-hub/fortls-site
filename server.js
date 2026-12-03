import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.set('trust proxy', true);
app.set('strict routing', true);

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

// Apply security headers (excluding X-Frame-Options: DENY so preview iframes work)
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});

// 301 canonical redirects: http:// & www.fortls.com -> https://fortls.com, plus trailing-slash and .html cleanup
app.use((req, res, next) => {
  const hostHeader = (req.headers.host || '').split(':')[0].toLowerCase();
  const proto = (req.headers['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
  const isProdDomain = hostHeader === 'fortls.com' || hostHeader === 'www.fortls.com';

  if (isProdDomain && (hostHeader === 'www.fortls.com' || proto === 'http')) {
    const cleanTarget = req.originalUrl.replace(/^\/index\.html(?=[?#]|$)/i, '/');
    return res.redirect(301, `https://fortls.com${cleanTarget}`);
  }

  if (req.method === 'GET' || req.method === 'HEAD') {
    const queryIdx = req.originalUrl.indexOf('?');
    const query = queryIdx >= 0 ? req.originalUrl.slice(queryIdx) : '';

    if (req.path === '/index.html') {
      return res.redirect(301, `/${query}`);
    }
    if (req.path.length > 1 && req.path.endsWith('/')) {
      const stripped = req.path.replace(/\/+$/, '') || '/';
      return res.redirect(301, `${stripped}${query}`);
    }
    if (req.path.endsWith('.html')) {
      const clean = req.path.slice(0, -5);
      const target = clean === '/index' ? '/' : clean;
      return res.redirect(301, `${target}${query}`);
    }
  }

  next();
});

// Load Cloudflare-style _redirects for relative path rules (e.g. /go/*)
const redirectsPath = path.join(__dirname, '_redirects');
if (fs.existsSync(redirectsPath)) {
  const lines = fs.readFileSync(redirectsPath, 'utf-8').split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const parts = line.split(/\s+/);
    if (parts.length >= 2) {
      const [fromPath, toUrl, statusStr] = parts;
      if (!fromPath.startsWith('/')) continue;
      if (fromPath.length > 1 && fromPath.endsWith('/') && toUrl === fromPath.slice(0, -1)) continue;
      const status = Number(statusStr) || 302;
      app.get(fromPath, (req, res) => {
        if (fromPath.startsWith('/go/')) {
          res.setHeader('X-Robots-Tag', 'noindex, nofollow');
        }
        res.redirect(status, toUrl);
      });
    }
  }
}

// Resolve clean extensionless HTML pages before static directory checks (prevents 301 on /blog, /downloads, /newsletter)
app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  const relPath = req.path === '/' ? '/index' : req.path;
  const candidate = path.resolve(__dirname, `.${relPath}.html`);
  if (candidate.startsWith(__dirname + path.sep) && fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
    return res.sendFile(candidate);
  }
  next();
});

// Serve static assets without auto-redirecting directories
app.use(express.static(__dirname, { redirect: false }));

// 404 handler
app.use((req, res) => {
  const notFoundPath = path.join(__dirname, '404.html');
  if (fs.existsSync(notFoundPath)) {
    res.setHeader('X-Robots-Tag', 'noindex');
    return res.status(404).sendFile(notFoundPath);
  }
  res.status(404).send('Not Found');
});

app.listen(PORT, HOST, () => {
  console.log(`FORTLS static server listening on http://${HOST}:${PORT}`);
});
