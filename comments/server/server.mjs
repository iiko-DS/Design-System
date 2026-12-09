// Общий сервер комментариев ДС — без зависимостей, ставится на любой Node-хост.
// Запуск:  node comments/server/server.mjs        (порт 8787)
//          PORT=8080 COMMENTS_DATA=/data/c.json node comments/server/server.mjs
//
// API (контракт в components-web/guide/comments.js и components-web/comments.html):
//   GET    /comments            → { comments: [...] }
//   GET    /comments?page=…     → { comments: [...] } только страницы
//   POST   /comments            → { page, comment } — создать/обновить по id
//   DELETE /comments?id=…       → удалить
//
// Включение на сайте: comments/config.json → { "api": "https://<хост>/comments" }
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PORT = Number(process.env.PORT || 8787);
const HOST = process.env.HOST || '0.0.0.0';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const DATA = process.env.COMMENTS_DATA || path.join(HERE, '..', 'data.json');
const STATIC_ROOT = process.env.STATIC_ROOT || path.join(HERE, '..', '..');
const MAX_BODY = 2 * 1024 * 1024;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf'
};

function readAll() {
  try {
    const raw = JSON.parse(fs.readFileSync(DATA, 'utf8'));
    return Array.isArray(raw) ? raw : (Array.isArray(raw.comments) ? raw.comments : []);
  } catch (e) {
    return [];
  }
}

function writeAll(list) {
  fs.mkdirSync(path.dirname(DATA), { recursive: true });
  const tmp = DATA + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify({ comments: list }, null, 2));
  fs.renameSync(tmp, DATA);
}

function cors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'content-type');
  res.setHeader('Access-Control-Max-Age', '86400');
}

function json(res, code, obj) {
  cors(res);
  res.writeHead(code, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  res.end(JSON.stringify(obj));
}

function serveStatic(res, pathname) {
  let rel = decodeURIComponent(pathname);
  if (rel.endsWith('/')) rel += 'index.html';
  const root = path.normalize(STATIC_ROOT);
  const file = path.normalize(path.join(root, rel));
  if (!file.startsWith(root)) { res.writeHead(403); res.end('forbidden'); return; }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }); res.end('not found'); return; }
    res.writeHead(200, { 'content-type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream' });
    res.end(data);
  });
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (req.method === 'OPTIONS') { cors(res); res.writeHead(204); res.end(); return; }
  if (url.pathname !== '/comments') {
    if (req.method === 'GET' || req.method === 'HEAD') { serveStatic(res, url.pathname); return; }
    json(res, 404, { error: 'not found' });
    return;
  }

  if (req.method === 'GET') {
    const list = readAll();
    const page = url.searchParams.get('page');
    json(res, 200, { comments: page ? list.filter((c) => c.page === page) : list });
    return;
  }

  if (req.method === 'POST') {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > MAX_BODY) req.destroy();
    });
    req.on('end', () => {
      let data;
      try { data = JSON.parse(body); } catch (e) { json(res, 400, { error: 'bad json' }); return; }
      const comment = data && data.comment;
      if (!comment || !comment.id) { json(res, 400, { error: 'no comment' }); return; }
      comment.page = data.page || comment.page || '';
      const list = readAll();
      const i = list.findIndex((x) => x.id === comment.id);
      if (i === -1) list.push(comment);
      else list[i] = Object.assign({}, list[i], comment);
      writeAll(list);
      json(res, 200, { ok: true, count: list.length });
    });
    return;
  }

  if (req.method === 'DELETE') {
    const id = url.searchParams.get('id');
    const list = readAll().filter((c) => c.id !== id);
    writeAll(list);
    json(res, 200, { ok: true, count: list.length });
    return;
  }

  json(res, 405, { error: 'method not allowed' });
});

server.listen(PORT, HOST, () => {
  const page = '/components-web/comments.html';
  console.log('');
  console.log('  Комментарии ДС запущены.');
  console.log('  Этот компьютер:  http://127.0.0.1:' + PORT + page);
  const nets = os.networkInterfaces();
  Object.keys(nets).forEach((name) => {
    (nets[name] || []).forEach((net) => {
      if (net.family === 'IPv4' && !net.internal) {
        console.log('  В сети (' + name + '): http://' + net.address + ':' + PORT + page);
      }
    });
  });
  console.log('  Данные: ' + DATA);
  console.log('  Остановить: Ctrl+C');
  console.log('');
});
