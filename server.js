import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

// Apply security headers (excluding X-Frame-Options: DENY so preview iframes work)
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});

// Load Cloudflare-style _redirects if present
const redirectsPath = path.join(__dirname, '_redirects');
if (fs.existsSync(redirectsPath)) {
  const lines = fs.readFileSync(redirectsPath, 'utf-8').split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const parts = line.split(/\s+/);
    if (parts.length >= 2) {
      const [fromPath, toUrl, statusStr] = parts;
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

// Serve static assets and clean extensionless HTML routes
app.use(express.static(__dirname, { extensions: ['html'] }));

// Fallback for trailing slashes on extensionless pages (e.g. /tools/ -> /tools.html)
app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  const cleanPath = req.path.replace(/\/+$/, '');
  if (!cleanPath) return next();
  const candidate = path.join(__dirname, `${cleanPath}.html`);
  if (candidate.startsWith(__dirname) && fs.existsSync(candidate)) {
    return res.sendFile(candidate);
  }
  next();
});

// 404 handler
app.use((req, res) => {
  const notFoundPath = path.join(__dirname, '404.html');
  if (fs.existsSync(notFoundPath)) {
    return res.status(404).sendFile(notFoundPath);
  }
  res.status(404).send('Not Found');
});

app.listen(PORT, HOST, () => {
  console.log(`FORTLS static server listening on http://${HOST}:${PORT}`);
});
