// Yerel önizleme sunucusu (video için Range desteği var)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const kok = path.resolve(process.argv[2] || '.'), port = +(process.argv[3] || 4173);
const tur = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.json':'application/json','.webp':'image/webp','.avif':'image/avif','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.mp4':'video/mp4','.webm':'video/webm','.woff2':'font/woff2','.xml':'application/xml','.txt':'text/plain; charset=utf-8','.ico':'image/x-icon','.webmanifest':'application/manifest+json'};
/* site yeniden kurulurken dosya o an yoksa yalnızca o istek düşer, sunucu kapanmaz */
const gonder = (f, r, o) => fs.createReadStream(f, o).on('error', () => r.destroy()).pipe(r);
http.createServer((q, r) => { try {
  let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  let f = path.join(kok, p); if (!f.startsWith(kok)) { r.writeHead(403).end(); return; }
  if (!fs.existsSync(f) && fs.existsSync(f + '.html')) f += '.html';
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { const y = path.join(kok, '404.html'); r.writeHead(404, {'content-type': tur['.html']}); fs.existsSync(y) ? gonder(y, r) : r.end('404'); return; }
  const n = fs.statSync(f).size, h = {'content-type': tur[path.extname(f).toLowerCase()] || 'application/octet-stream', 'accept-ranges': 'bytes', 'cache-control': 'no-store'};
  const m = /bytes=(\d*)-(\d*)/.exec(q.headers.range || '');
  if (m) { const a = m[1] ? +m[1] : n - +m[2], b = m[1] && m[2] ? +m[2] : n - 1; r.writeHead(206, {...h, 'content-range': `bytes ${a}-${b}/${n}`, 'content-length': b - a + 1}); gonder(f, r, {start: a, end: b}); }
  else { r.writeHead(200, {...h, 'content-length': n}); gonder(f, r); }
} catch { r.destroy(); } }).listen(port, () => console.log(`http://localhost:${port} -> ${kok}`));
