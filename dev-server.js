'use strict';
// Local dev server: serves the static site and runs api/chat.js directly,
// so you don't need `vercel dev` (blocked on this machine by a Windows
// symlink/EPERM issue in the Vercel CLI's build cache).

const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const PORT = process.env.PORT || 3000;

// Load .env.local (no dotenv dependency needed for this).
const envPath = path.join(ROOT, '.env.local');
if (fs.existsSync(envPath)) {
  fs.readFileSync(envPath, 'utf8').trim().split(/\r?\n/).forEach(line => {
    const i = line.indexOf('=');
    if (i > -1 && !line.startsWith('#')) {
      process.env[line.slice(0, i).trim()] = line.slice(i + 1).trim();
    }
  });
}

const chatHandler = require('./api/chat.js');

const MIME = {
  '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.pdf': 'application/pdf',
  '.ico': 'image/x-icon', '.woff': 'font/woff', '.woff2': 'font/woff2',
  '.txt': 'text/plain'
};

function serveStatic(req, res) {
  const urlPath = req.url.split('?')[0];
  const rel = urlPath === '/' ? '/index.html' : urlPath;
  const filePath = path.normalize(path.join(ROOT, rel));

  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403).end('Forbidden');
    return;
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' }).end('Not found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' }).end(data);
  });
}

function handleApiChat(req, res) {
  let body = '';
  req.on('data', chunk => { body += chunk; });
  req.on('end', async () => {
    let parsed;
    try {
      parsed = body ? JSON.parse(body) : {};
    } catch {
      res.writeHead(400, { 'Content-Type': 'application/json' }).end(JSON.stringify({ error: 'Invalid JSON' }));
      return;
    }

    // api/chat.js expects a Vercel-style response: .status().json() for quick
    // errors, plus raw .writeHead()/.write()/.end() for the streamed reply.
    // The real `res` here already has the latter, so just add the former.
    res.status = function (code) { this.statusCode = code; return this; };
    res.json = function (data) {
      this.setHeader('Content-Type', 'application/json');
      this.end(JSON.stringify(data));
    };

    try {
      await chatHandler({ method: req.method, body: parsed }, res);
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' }).end(JSON.stringify({ error: err.message }));
    }
  });
}

const server = http.createServer((req, res) => {
  if (req.url.startsWith('/api/chat')) {
    handleApiChat(req, res);
  } else {
    serveStatic(req, res);
  }
});

server.listen(PORT, () => {
  console.log(`Ready! http://localhost:${PORT}`);
});
