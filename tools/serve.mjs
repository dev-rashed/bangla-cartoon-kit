// tiny static server (no deps). serve(root) -> {port, close}
import http from "node:http"; import fs from "node:fs"; import path from "node:path";
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".ttf": "font/ttf", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
export const serve = (root) => new Promise((res) => {
  const s = http.createServer((q, r) => {
    const f = path.join(root, decodeURIComponent(q.url.split("?")[0]));
    if (!f.startsWith(path.resolve(root))) { r.writeHead(403); return r.end(); }
    fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "Content-Type": MIME[path.extname(f)] || "application/octet-stream" }); r.end(d); } });
  });
  s.listen(0, "127.0.0.1", () => res({ port: s.address().port, close: () => s.close() }));
});
