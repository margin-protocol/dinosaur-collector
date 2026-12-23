// 後台加固（12/1）：審核員設定要密語、兌換碼一人一次＋網路限次、用過的記號刪不掉、提醒只收真的推播網址＋限次、
// 檔案類型白名單＋nosniff、玩家空間上限、出錯不回內部訊息。直接呼叫 worker.fetch，用 Node 內建 SQLite 模擬 D1（同 dev-server.mjs）。
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import worker, { PLAYER_LIMITS, TIMER_LIMITS, GIFT_IP_LIMIT, MAIL_IP_LIMIT, netOf } from '../server/worker.js';

const sqlite = new DatabaseSync(':memory:');
const toSql = (v) => (v instanceof ArrayBuffer ? new Uint8Array(v) : v);
const fix = (row) => Object.fromEntries(Object.entries(row).map(([k, v]) => [k, v instanceof Uint8Array ? [...v] : v]));
function prepare(sql) { let args = []; const st = { bind(...a) { args = a.map(toSql); return st; }, async first() { const r = sqlite.prepare(sql).get(...args); return r ? fix(r) : null; }, async all() { return { results: sqlite.prepare(sql).all(...args).map(fix) }; }, async run() { const r = sqlite.prepare(sql).run(...args); return { meta: { changes: Number(r.changes) } }; } }; return st; }
const DB = { prepare, async batch(l) { return Promise.all(l.map((s) => s.run())); } };

let env = { DB, HELLO_ALLOW_LOCAL: '1' };
const call = async (method, path, { token, player, body, type = 'application/json', ip, origin } = {}) => {
  const headers = { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(player ? { 'X-Player': player } : {}), ...(body !== undefined ? { 'Content-Type': type } : {}), ...(ip ? { 'CF-Connecting-IP': ip } : {}), ...(origin ? { Origin: origin } : {}) };
  return worker.fetch(new Request(`http://api.test${path}`, { method, headers, body }), env, {});
};
const sha = (t) => crypto.createHash('sha256').update(t).digest('hex');
const post = (path, body, opt = {}) => call('POST', path, { ...opt, body: JSON.stringify(body) });

/* 1. 審核員設定：沒設 secret 拒絕、密語錯拒絕、對了才行；已經設定好的通行碼照樣能用 */
const reviewer = 'REVIEW-hardening-0123456789';
let r = await post('/admin/claim', { hash: sha(reviewer) });
assert.equal(r.status, 403); assert.match((await r.json()).error, /ADMIN_SETUP_TOKEN/);
env = { ...env, ADMIN_SETUP_TOKEN: 'only-siang-knows' };
assert.equal((await post('/admin/claim', { hash: sha(reviewer) })).status, 403, '沒帶密語');
assert.equal((await post('/admin/claim', { hash: sha(reviewer), setup: 'guess' })).status, 403, '密語錯');
assert.equal((await post('/admin/claim', { hash: sha(reviewer), setup: 'only-siang-knows' })).status, 200);
assert.equal((await post('/admin/claim', { hash: sha('REVIEW-other'), setup: 'only-siang-knows' })).status, 409, '設定過就不能換人');
assert.equal((await (await call('GET', '/me', { token: reviewer })).json()).role, 'admin');
// 正式服的情況：admin_hash 早就在資料庫裡、後來才加 secret（或根本沒加）→ 照樣登入
{ const saved = env; env = { DB, HELLO_ALLOW_LOCAL: '1' }; assert.equal((await (await call('GET', '/me', { token: reviewer })).json()).role, 'admin'); env = saved; }

const A = await (await post('/admin/players', { name: '男友' }, { token: reviewer })).json();
const B = await (await post('/admin/players', { name: '朋友' }, { token: reviewer })).json();
const guest = await (await post('/guest', {}, { origin: 'http://127.0.0.1:8100', ip: '9.9.9.9' })).json();
assert.match(guest.token, /^GUEST-/);

/* 2. 全服兌換碼 */
const putGift = async (hash, limit) => {
  const body = JSON.stringify({ payload: { v: 1, type: 'giftcode', hash, rewards: [{ type: 'energy', amount: 1 }], limit }, sig: 'x' });
  assert.equal((await call('PUT', `/f/shared/giftcodes/${hash}.json`, { token: reviewer, body })).status, 201);
};
const g2 = sha('兩個名額'); await putGift(g2, 2);
r = await call('POST', `/giftcode/${g2}/claim`, { token: A.invite }); assert.equal(r.status, 200); assert.equal((await r.json()).n, 1);
r = await call('POST', `/giftcode/${g2}/claim`, { token: A.invite }); assert.equal(r.status, 409); assert.equal((await r.json()).claimed, true, '同一人第二次');
assert.equal((await call('POST', `/giftcode/${g2}/claim`, { token: guest.token })).status, 200, '訪客碼也能領');
r = await call('POST', `/giftcode/${g2}/claim`, { token: B.invite }); assert.equal(r.status, 409); assert.notEqual((await r.json()).claimed, true, '額滿');
assert.equal((await DB.prepare('SELECT COUNT(*) AS n FROM claim_by WHERE k = ?').bind(`gc:${g2}`).first()).n, 2, '額滿沒領到的不記');
assert.equal((await (await call('GET', `/giftcode/${g2}`)).json()).n, 2);
// 沒帶碼：同一個網路一天對同一組碼最多 GIFT_IP_LIMIT 次；有名額的碼超過就 429
const g100 = sha('一百個名額'); await putGift(g100, 100);
for (let i = 0; i < GIFT_IP_LIMIT; i++) assert.equal((await call('POST', `/giftcode/${g100}/claim`, { ip: '1.2.3.4' })).status, 200);
assert.equal((await call('POST', `/giftcode/${g100}/claim`, { ip: '1.2.3.4' })).status, 429, '一支程式領不光');
assert.equal((await call('POST', `/giftcode/${g100}/claim`, { ip: '5.6.7.8' })).status, 200, '別的網路照常');
// IPv6 同一段 /64 算同一個網路
assert.equal(netOf(new Request('http://x', { headers: { 'CF-Connecting-IP': '2001:db8:0:1::5' } })), '2001:db8:0:1::/64');
assert.equal(netOf(new Request('http://x', { headers: { 'CF-Connecting-IP': '2001:0db8:0000:0001:aaaa:bbbb:cccc:dddd' } })), '2001:db8:0:1::/64');
for (let i = 0; i < GIFT_IP_LIMIT; i++) assert.equal((await call('POST', `/giftcode/${g100}/claim`, { ip: `2001:db8:0:1::${i + 1}` })).status, 200);
assert.equal((await call('POST', `/giftcode/${g100}/claim`, { ip: '2001:db8:0:1:ffff::9' })).status, 429);
// 沒名額的碼：超過次數照樣給領（不讓同網路的玩家拿不到），只是人數不再 +1
const gAll = sha('大家都有'); await putGift(gAll, null);
for (let i = 0; i < GIFT_IP_LIMIT + 2; i++) assert.equal((await call('POST', `/giftcode/${gAll}/claim`, { ip: '1.2.3.4' })).status, 200);
assert.equal((await (await call('GET', `/giftcode/${gAll}`)).json()).n, GIFT_IP_LIMIT);
// 帶了停用／亂打的碼：當成沒帶
assert.equal((await call('POST', `/giftcode/${gAll}/claim`, { token: 'SIANG-not-a-real-invite-xxxx', ip: '7.7.7.7' })).status, 200);

// 全服信的人數：同一個網路一天最多 +MAIL_IP_LIMIT，超過照樣回 ok（禮物不受影響），只是不再加；別的網路照常
assert.equal((await call('PUT', '/f/shared/broadcast/letter-1.json', { token: reviewer, body: JSON.stringify({ payload: { type: 'broadcast', id: 'letter-1', body: '嗨' }, sig: 'x' }) })).status, 201);
let seen; for (let i = 0; i < MAIL_IP_LIMIT + 5; i++) { seen = await call('POST', '/broadcast/letter-1/claim', { ip: '1.2.3.4' }); assert.equal(seen.status, 200); }
assert.equal((await seen.json()).n, MAIL_IP_LIMIT);
assert.equal((await (await call('POST', '/broadcast/letter-1/claim', { ip: '5.6.7.8' })).json()).n, MAIL_IP_LIMIT + 1);
assert.equal((await call('GET', '/f/%E0%A4%A', { token: A.invite })).status, 400, '網址編碼壞掉是 400，不是後台出錯');

/* 3. 一次性記號：玩家只能新增，不能覆蓋、不能刪；審核員可以刪 */
for (const path of ['redeemed/abc123.json', 'used/date-ABC123.json']) {
  assert.equal((await call('PUT', `/f/${path}`, { token: A.invite, body: '{"at":1}' })).status, 201);
  assert.equal((await call('PUT', `/f/${path}`, { token: A.invite, body: '{"at":2}' })).status, 409);
  assert.equal((await call('PUT', `/f/${path}?overwrite=1`, { token: A.invite, body: '{"at":3}' })).status, 403);
  assert.equal((await call('DELETE', `/f/${path}`, { token: A.invite })).status, 403);
  assert.equal((await call('DELETE', `/f/${path.replace('/', '%2F')}`, { token: A.invite })).status, 403, '編碼過的斜線也擋');
  assert.equal((await call('GET', `/f/${path}`, { token: A.invite })).status, 200, '記號還在');
  assert.equal((await call('DELETE', `/f/${path}`, { token: reviewer, player: A.id })).status, 200, '審核員可以清');
}
// 其他資料夾照舊（備份覆蓋、刪舊備份）
assert.equal((await call('PUT', '/f/backups/2026-11-01.json', { token: A.invite, body: '{}' })).status, 201);
assert.equal((await call('PUT', '/f/backups/2026-11-01.json?overwrite=1', { token: A.invite, body: '{"a":1}' })).status, 200);
assert.equal((await call('DELETE', '/f/backups/2026-11-01.json', { token: A.invite })).status, 200);

/* 4. 回家／討伐提醒 */
const mkKeys = () => { const e = crypto.createECDH('prime256v1'); e.generateKeys(); return { p256dh: e.getPublicKey().toString('base64url'), auth: crypto.randomBytes(16).toString('base64url') }; };
const fcm = (i) => `https://fcm.googleapis.com/fcm/send/${'f'.repeat(30)}${i}`;
const timers = [{ at: Date.now() + 3600e3, title: 't', body: 'b' }];
const reg = (endpoint, ip, keys = mkKeys(), key = 'k'.repeat(32)) => post('/timers', { endpoint, keys, key, timers }, { ip });
for (const bad of ['https://evil.googleapis.com/fcm/send/xxxxxxxxxxxxxxxxxxxxxxxx', 'https://fcm.googleapis.com/anything', 'https://fcm.googleapis.com:8443/fcm/send/xxxxxxxxxxxxxxxxxxxxxxxx', 'http://fcm.googleapis.com/fcm/send/xxxxxxxxxxxxxxxxxxxxxxxx', 'https://u:p@web.push.apple.com/xxxxxxxxxxxxxxxxxxxxxxxx']) {
  assert.equal((await reg(bad, '3.3.3.3')).status, 400, bad);
}
for (const good of [fcm('ok'), 'https://web.push.apple.com/QGuQyavXutnMH-6-jGrO-rCYyJ7Rd5DMXJRthq7f', 'https://updates.push.services.mozilla.com/wpush/v2/gAAAAABl-abcdefghijklmnop', 'https://wns2-par02p.notify.windows.com/w/?token=BQYAAAD']) {
  assert.equal((await reg(good, '3.3.3.4')).status, 200, good);
}
assert.equal((await reg(fcm('fake'), '3.3.3.3', { p256dh: 'B'.repeat(87), auth: 'A'.repeat(22) })).status, 400, '亂填的金鑰');
// 一個網路一天最多登記 newPerNetDay 支新手機；已登記的手機改清單不受影響
for (let i = 0; i < TIMER_LIMITS.newPerNetDay; i++) assert.equal((await reg(fcm(`n${i}`), '4.4.4.4')).status, 200);
assert.equal((await reg(fcm('one-more'), '4.4.4.4')).status, 429);
const k0 = mkKeys(); assert.equal((await reg(fcm('kept'), '4.4.4.5', k0)).status, 200);
// 一小時最多送 perNetHour 次
let last = 200; let sent = 1;
while (last === 200 && sent < TIMER_LIMITS.perNetHour + 5) { last = (await reg(fcm('kept'), '4.4.4.5', k0)).status; sent += 1; }
assert.equal(last, 429); assert.equal(sent, TIMER_LIMITS.perNetHour + 1);
assert.ok((await DB.prepare('SELECT COUNT(*) AS n FROM timers WHERE endpoint = ?').bind(fcm('kept')).first()).n <= 8, '一支手機最多 8 則');

/* 5. 檔案：類型白名單、nosniff、訪客 JSON 檢查、玩家空間上限 */
assert.equal((await call('PUT', '/f/postcards/evil.html', { token: A.invite, body: '<script>alert(1)</script>', type: 'text/html' })).status, 201);
r = await call('GET', '/f/postcards/evil.html', { token: A.invite });
assert.equal(r.headers.get('Content-Type'), 'application/octet-stream'); assert.equal(r.headers.get('X-Content-Type-Options'), 'nosniff');
assert.match(r.headers.get('Content-Security-Policy'), /sandbox/);
await call('PUT', '/f/photos/a.png', { token: A.invite, body: 'x', type: 'image/png' });
assert.equal((await call('GET', '/f/photos/a.png', { token: A.invite })).headers.get('Content-Type'), 'image/png');
assert.equal((await call('GET', '/f/backups/x.json', { token: A.invite })).status, 404);
await call('PUT', '/f/notes/a.json', { token: A.invite, body: '{}', type: 'application/json; charset=utf-8' });
assert.equal((await call('GET', '/f/notes/a.json', { token: A.invite })).headers.get('Content-Type'), 'application/json');
// 訪客：.json 要是 JSON 類型、要解得開
assert.equal((await call('PUT', '/f/postcards/abcdef1.json', { token: guest.token, body: '{"a":1}', type: 'text/html' })).status, 415);
assert.equal((await call('PUT', '/f/postcards/abcdef1.json', { token: guest.token, body: '{oops' })).status, 400);
assert.equal((await call('PUT', '/f/postcards/abcdef1.json', { token: guest.token, body: '{"a":1}' })).status, 201);
// 玩家空間上限（暫時調小來測）
const saved = { ...PLAYER_LIMITS };
const used = (await DB.prepare("SELECT COUNT(*) AS n FROM files WHERE key > ? AND key < ?").bind(`p/${B.id}/`, `p/${B.id}/￿`).first()).n;
PLAYER_LIMITS.maxFiles = used + 2; PLAYER_LIMITS.maxBytes = 1000;
assert.equal((await call('PUT', '/f/backups/latest.json', { token: B.invite, body: 'x'.repeat(300) })).status, 201);
assert.equal((await call('PUT', '/f/backups/d1.json', { token: B.invite, body: 'x'.repeat(300) })).status, 201);
assert.equal((await call('PUT', '/f/backups/d2.json', { token: B.invite, body: '{}' })).status, 429, '檔案數滿了');
assert.equal((await call('PUT', '/f/backups/latest.json?overwrite=1', { token: B.invite, body: 'x'.repeat(650) })).status, 200, '覆蓋不多算一個檔、大小算差額');
assert.equal((await call('PUT', '/f/backups/latest.json?overwrite=1', { token: B.invite, body: 'x'.repeat(800) })).status, 413, '總量滿了');
assert.equal((await call('PUT', '/f/letters/l1.json', { token: reviewer, player: B.id, body: '{}' })).status, 201, '審核員寫進去不受限');
Object.assign(PLAYER_LIMITS, saved);

/* 6. 出錯不回內部訊息 */
const logs = []; const origErr = console.error; console.error = (...a) => logs.push(a.join(' '));
env = { ...env, DB: { prepare() { throw new Error('D1_ERROR: no such table secret_internal_xyz'); }, batch() { throw new Error('x'); } } };
r = await call('GET', '/me', { token: A.invite });
console.error = origErr;
assert.equal(r.status, 500); const msg = (await r.json()).error;
assert.doesNotMatch(msg, /secret_internal_xyz|D1_ERROR/); assert.ok(logs.some((l) => /secret_internal_xyz/.test(l)), '細節記在 log');

console.log('worker hardening: admin setup secret, gift code per-identity + per-network, once marks locked, timer endpoint/key/rate guards, file type allowlist + nosniff + quotas, no internal errors PASS');
