// 本機測試用：用 Node 內建的 SQLite 模擬 Cloudflare D1，跑同一份 worker.js
// node server/dev-server.mjs [port]
// 測試專用，worker.js 沒有：
//   POST /__dev/limits {"dayPhotoBytes":9000} → 把訪客的上限調小
//   POST /__dev/scheduled?at=<毫秒>           → 當作那個時間的 Cron Trigger 跑一次
import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import worker, { GUEST_LIMITS } from './worker.js';

const sqlite = new DatabaseSync(':memory:');
const toSql = (v) => (v instanceof ArrayBuffer ? new Uint8Array(v) : v);
function prepare(sql) {
  let args = [];
  const stmt = {
    bind(...a) { args = a.map(toSql); return stmt; },
    async first() { const r = sqlite.prepare(sql).get(...args); return r ? fix(r) : null; },
    async all() { return { results: sqlite.prepare(sql).all(...args).map(fix) }; },
    async run() { const r = sqlite.prepare(sql).run(...args); return { meta: { changes: Number(r.changes) } }; },
  };
  return stmt;
}
const fix = (row) => Object.fromEntries(Object.entries(row).map(([k, v]) => [k, v instanceof Uint8Array ? [...v] : v]));
const DB = { prepare, async batch(list) { return Promise.all(list.map((s) => s.run())); } };

const DEV = {
  '/__dev/limits': (url, body) => Object.assign(GUEST_LIMITS, JSON.parse(body)),
  '/__dev/scheduled': (url) => worker.scheduled({ scheduledTime: Number(url.searchParams.get('at')) }, { DB }, {}),
};
const port = Number(process.argv[2] || 8787);
http.createServer(async (req, res) => {
  const chunks = []; for await (const c of req) chunks.push(c);
  const body = chunks.length ? Buffer.concat(chunks) : undefined;
  const url = new URL(`http://127.0.0.1:${port}${req.url}`);
  if (DEV[url.pathname]) { await DEV[url.pathname](url, body); res.end('ok'); return; }
  const request = new Request(url, { method: req.method, headers: req.headers, body: ['GET', 'HEAD', 'OPTIONS'].includes(req.method) ? undefined : body });
  const r = await worker.fetch(request, { DB, HELLO_ALLOW_LOCAL: '1', ADMIN_SETUP_LOCAL: '1' }); // 本機測試：讓 127.0.0.1 的遊戲也能算新玩家；審核員不用設定密語
  res.writeHead(r.status, Object.fromEntries(r.headers));
  res.end(Buffer.from(await r.arrayBuffer()));
}).listen(port, () => console.log(`siang api dev on ${port}`));
