// 訪客的信箱（湘 12/23）：所有訪客一天 60 MB、留著的照片最多 200 MB、滿了照樣能寄文字、寄滿 30 天自動刪、寄的人自己收回。
// 直接呼叫 worker.fetch／worker.scheduled，用 Node 內建 SQLite 模擬 D1（同 worker-hardening.mjs）。
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import worker, { GUEST_LIMITS, GUEST_CLEAN, taiwanDay } from '../server/worker.js';
import { GUEST_KEEP_DAYS } from '../js/cloud.js';

const sqlite = new DatabaseSync(':memory:');
const toSql = (v) => (v instanceof ArrayBuffer ? new Uint8Array(v) : v);
const fix = (row) => Object.fromEntries(Object.entries(row).map(([k, v]) => [k, v instanceof Uint8Array ? [...v] : v]));
let breakOn = null; // 遇到這段 SQL 就當作資料庫出錯
function prepare(sql) {
  let args = [];
  // 每句 SQL 都像真的資料庫一樣要等一下才輪到，這樣同時來的請求才會插隊（第 6 段靠這個）
  const go = async (how) => { await new Promise((r) => setImmediate(r)); if (breakOn?.test(sql)) throw new Error('D1_ERROR'); return sqlite.prepare(sql)[how](...args); };
  const st = { bind(...a) { args = a.map(toSql); return st; }, async first() { const r = await go('get'); return r ? fix(r) : null; }, async all() { return { results: (await go('all')).map(fix) }; }, async run() { return { meta: { changes: Number((await go('run')).changes) } }; } };
  return st;
}
const DB = { prepare, async batch(l) { const out = []; for (const s of l) out.push(await s.run()); return out; } };
const env = { DB, HELLO_ALLOW_LOCAL: '1', ADMIN_SETUP_LOCAL: '1' };
const call = (method, path, { token, player, body, type, ip = '1.1.1.1' } = {}) => worker.fetch(new Request(`http://api.test${path}`, {
  method, body, headers: { Origin: 'http://127.0.0.1:8000', 'CF-Connecting-IP': ip, ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(player ? { 'X-Player': player } : {}), ...(type ? { 'Content-Type': type } : {}) },
}), env, {});
const jpg = (size) => { const b = new Uint8Array(size).fill(7); b.set([0xff, 0xd8, 0xff]); return b; };
const send = (who, name, size, opt = {}) => call('PUT', `/f/postcards/${name}.jpg`, { token: who.token, ip: who.ip, type: 'image/jpeg', body: jpg(size), ...opt });
const write = (who, name, text = '哈囉') => call('PUT', `/f/postcards/${name}.json`, { token: who.token, ip: who.ip, type: 'application/json', body: JSON.stringify({ note: text }) });
const takeBack = (who, path) => call('DELETE', `/f/${path}`, { token: who.token, ip: who.ip });
const has = (key) => Boolean(sqlite.prepare('SELECT 1 FROM files WHERE key = ?').get(key));
const quota = (k) => sqlite.prepare('SELECT n FROM guest_quota WHERE k = ?').get(k)?.n ?? null;
const today = () => taiwanDay();
const real = () => sqlite.prepare("SELECT COALESCE(SUM(size), 0) AS n FROM files WHERE key LIKE '%.jpg' AND substr(key, 3, 9) IN (SELECT id FROM guests)").get().n;
const limits = { ...GUEST_LIMITS }, clean = { ...GUEST_CLEAN };
const reset = () => { Object.assign(GUEST_LIMITS, limits); Object.assign(GUEST_CLEAN, clean); breakOn = null; };

/* 準備：審核員、一位編號剛好 g 開頭的邀請碼玩家、幾位訪客（各自不同網路） */
const reviewer = 'REVIEW-mailbox-0123456789';
const sha = (t) => crypto.createHash('sha256').update(t).digest('hex');
assert.equal((await call('POST', '/admin/claim', { body: JSON.stringify({ hash: sha(reviewer) }) })).status, 200);
sqlite.prepare('INSERT INTO players (id, name, token_hash, created, revoked) VALUES (?, ?, ?, ?, 0)').run('gplayer1', '朋友', sha('SIANG-gplayer-0123456789'), new Date().toISOString());
const friend = { id: 'gplayer1', token: 'SIANG-gplayer-0123456789', ip: '2.2.2.2' };
const newGuest = async (ip) => ({ ...(await (await call('POST', '/guest', { ip })).json()), ip });
const [ann, bob, cat] = [await newGuest('10.0.0.1'), await newGuest('10.0.0.2'), await newGuest('10.0.0.3')];
assert.match(ann.id, /^g/, '訪客編號也是 g 開頭');

/* 1. 數字：湘選的 30 天、跟她說過的 60 MB／200 MB；遊戲裡寫的天數跟後台一樣 */
assert.equal(limits.dayPhotoBytes, 60_000_000); assert.equal(limits.dayTextBytes, 2_000_000); assert.equal(limits.totalPhotoBytes, 200_000_000);
assert.equal(limits.keepDays, 30); assert.equal(GUEST_KEEP_DAYS, limits.keepDays, 'js/cloud.js 的天數要跟後台一樣');

/* 2. 一天的照片滿了：不存、不佔額度、只寫字的還能寄 */
GUEST_LIMITS.dayPhotoBytes = 10_000;
assert.equal((await send(ann, 'aaaaaa1', 4000)).status, 201);
assert.equal((await send(bob, 'bbbbbb1', 4000)).status, 201);
let r = await send(cat, 'cccccc1', 4000); let j = await r.json();
assert.equal(r.status, 429); assert.equal(j.code, 'mailbox-full'); assert.equal(j.scope, 'day'); assert.match(j.error, /今天的信箱滿了/);
assert.ok(!has(`p/${cat.id}/postcards/cccccc1.jpg`), '滿了什麼都不存');
assert.equal(quota(`${today()}|jpg`), 8000, '沒寄成的不算進今天的用量'); assert.equal(quota('total|jpg'), 8000, '也不算進總量');
assert.equal((await write(cat, 'cccccc1', '討伐按了沒反應')).status, 201, '照片滿了，文字還是寄得到');
assert.equal((await send(cat, 'cccccc2', 2000)).status, 201, '剩下的空位放得下就收'); assert.equal(quota(`${today()}|jpg`), 10_000);
// 沒寄成的不佔那個人今天的張數
GUEST_LIMITS.photosPerDay = 2; GUEST_LIMITS.dayPhotoBytes = 12_000;
for (let i = 0; i < 3; i++) assert.equal((await send(cat, `cccccf${i}`, 4000)).status, 429);
assert.equal((await send(cat, 'cccccc3', 2000)).status, 201, '被擋了三次，還是可以寄第二張');
r = await send(cat, 'cccccc4', 10); assert.equal(r.status, 429); assert.equal((await r.json()).code, undefined, '超過自己一天的張數是另一種訊息');
// 檔案已經存在：不多算
const before = [quota(`${today()}|jpg`), quota('total|jpg')]; GUEST_LIMITS.photosPerDay = 12; GUEST_LIMITS.dayPhotoBytes = 60_000;
assert.equal((await send(ann, 'aaaaaa1', 3000)).status, 409); assert.deepEqual([quota(`${today()}|jpg`), quota('total|jpg')], before);
// 存檔時資料庫出錯：佔的位置還回去
{ const log = console.error; console.error = () => {}; breakOn = /INSERT OR IGNORE INTO files/; assert.equal((await send(ann, 'aaaaaa9', 3000)).status, 500); breakOn = null; console.error = log; }
assert.deepEqual([quota(`${today()}|jpg`), quota('total|jpg')], before, '沒存成功就不算');
reset();

/* 3. 文字另外算，一天有自己的上限，不影響照片 */
GUEST_LIMITS.dayTextBytes = (quota(`${today()}|txt`) || 0) + 60;
assert.equal((await write(ann, 'aaaaaa1', '一')).status, 201);
r = await write(ann, 'aaaaaa2', '二'.repeat(30)); j = await r.json(); assert.equal(r.status, 429); assert.equal(j.code, 'mailbox-full'); assert.doesNotMatch(j.error, /照片/);
assert.equal((await send(ann, 'aaaaaa2', 100)).status, 201, '文字滿了照片照寄');
reset();

/* 4. 總量：滿了回 507，明天也一樣；收回或刪掉就有空位；文字不受影響 */
GUEST_LIMITS.totalPhotoBytes = quota('total|jpg') + 5000;
assert.equal((await send(bob, 'bbbbbb2', 5000)).status, 201);
r = await send(bob, 'bbbbbb3', 10); j = await r.json(); assert.equal(r.status, 507); assert.equal(j.code, 'mailbox-full'); assert.equal(j.scope, 'total'); assert.doesNotMatch(j.error, /明天/, '明天不一定有空位，不能這樣說');
assert.equal((await write(bob, 'bbbbbb3')).status, 201, '總量滿了，文字還是寄得到');
assert.equal((await takeBack(bob, 'postcards/bbbbbb2.jpg')).status, 200); assert.equal((await send(bob, 'bbbbbb4', 4000)).status, 201, '收回後空出來的位置可以用');
assert.equal(quota('total|jpg'), real());
reset();

/* 5. 剛上線：資料庫裡已經有照片、還沒有總量這一格，第一張寄來時照實算 */
sqlite.exec("DELETE FROM guest_quota WHERE k = 'total|jpg'");
sqlite.prepare('INSERT INTO files VALUES (?, ?, ?, ?, ?)').run(`p/${friend.id}/postcards/friend00.jpg`, jpg(9000), 'image/jpeg', 9000, new Date().toISOString());
const was = real(); assert.ok(was > 0);
assert.equal((await send(cat, 'cccccc5', 700)).status, 201); assert.equal(quota('total|jpg'), was + 700, '舊照片也算進去，邀請碼玩家的不算');

/* 6. 同時寄：剩三張的位置，十個人一起寄也只收三張 */
const crowd = []; for (let i = 0; i < 10; i++) crowd.push(await newGuest(`10.0.1.${i}`));
for (const [name, set] of [['一天', (n) => { GUEST_LIMITS.dayPhotoBytes = quota(`${today()}|jpg`) + n; }], ['總量', (n) => { GUEST_LIMITS.totalPhotoBytes = quota('total|jpg') + n; }]]) {
  set(3500); const day0 = quota(`${today()}|jpg`), total0 = quota('total|jpg');
  const all = await Promise.all(crowd.map((g, i) => send(g, `crowd-${name === '一天' ? 'd' : 't'}${i}`, 1000)));
  assert.equal(all.filter((x) => x.status === 201).length, 3, `${name}：剛好三張`);
  assert.equal(quota(`${today()}|jpg`), day0 + 3000, `${name}：用量剛好三張`); assert.equal(quota('total|jpg'), total0 + 3000); assert.equal(quota('total|jpg'), real());
  reset();
}

/* 7. 一個網路一天有上限，不會一個人塞滿大家的信箱 */
const loud = await newGuest('10.9.9.9'); GUEST_LIMITS.netPhotoBytes = 3000;
assert.equal((await send(loud, 'loudaa1', 2000)).status, 201);
assert.equal((await takeBack(loud, 'postcards/loudaa1.jpg')).status, 200);
r = await send(loud, 'loudaa2', 2000); assert.equal(r.status, 429); assert.equal((await r.json()).scope, 'net', '收回再寄，今天用掉的還是算');
assert.equal((await send(await newGuest('10.9.9.8'), 'quiet01', 2000)).status, 201, '別的網路照常');
reset();

/* 8. 收回：只能收自己寄的那幾種檔 */
const put = (path, body = '{}') => call('PUT', `/f/${path}`, { token: reviewer, player: ann.id, body, type: 'application/json' });
assert.equal((await call('PUT', '/f/shared/missions/flower-0001.json', { token: reviewer, body: '{}', type: 'application/json' })).status, 201);
for (const p of ['missions/private-01.json', 'reviews/flower-0001__abcdef12.json', 'postcard-replies/aaaaaa1.json']) assert.equal((await put(p)).status, 201);
assert.equal((await call('PUT', '/f/submissions/flower-0001/abcdef12.jpg', { token: ann.token, ip: ann.ip, type: 'image/jpeg', body: jpg(500) })).status, 201);
for (const p of ['missions/private-01.json', 'reviews/flower-0001__abcdef12.json', 'postcard-replies/aaaaaa1.json', 'backups/latest.json', 'postcards', 'submissions/flower-0001', 'postcards/evil.html', 'postcards/aaaaaa1.jpg/x', 'missions/flower-0001.json', 'shared/missions/flower-0001.json', 'reviews%2Fflower-0001__abcdef12.json']) {
  assert.equal((await takeBack(ann, p)).status, 403, p);
}
for (const k of [`p/${ann.id}/missions/private-01.json`, `p/${ann.id}/reviews/flower-0001__abcdef12.json`, `p/${ann.id}/postcard-replies/aaaaaa1.json`, 'shared/missions/flower-0001.json']) assert.ok(has(k), k);
// 別人的檔：帶 X-Player 也沒用，路徑再怎麼寫都只會落在自己那邊
assert.equal((await call('DELETE', '/f/postcards/bbbbbb1.jpg', { token: ann.token, player: bob.id })).status, 200); assert.ok(has(`p/${bob.id}/postcards/bbbbbb1.jpg`), '別人的照片還在');
for (const p of [`../${bob.id}/postcards/bbbbbb1.jpg`, `postcards/..%2F..%2F${bob.id}%2Fpostcards%2Fbbbbbb1.jpg`, `p/${bob.id}/postcards/bbbbbb1.jpg`]) assert.notEqual((await takeBack(ann, p)).status, 200, p);
assert.ok(has(`p/${bob.id}/postcards/bbbbbb1.jpg`));
assert.equal((await call('DELETE', '/f/postcards/bbbbbb1.jpg', {})).status, 401, '沒帶訪客碼');
// 自己的：照片和文字都能收，總量跟著扣，重按不會多扣
const n0 = quota('total|jpg');
for (const p of ['submissions/flower-0001/abcdef12.jpg', 'submissions/flower-0001/abcdef12.jpg', 'postcards/aaaaaa1.json', 'postcards/aaaaaa1.jpg']) assert.equal((await takeBack(ann, p)).status, 200, p);
assert.ok(!has(`p/${ann.id}/submissions/flower-0001/abcdef12.jpg`) && !has(`p/${ann.id}/postcards/aaaaaa1.jpg`) && !has(`p/${ann.id}/postcards/aaaaaa1.json`));
assert.equal(quota('total|jpg'), n0 - 4500); assert.equal(quota('total|jpg'), real());
// 審核員刪訪客的照片也扣；邀請碼玩家刪自己的（本來就可以）不影響訪客的總量
assert.equal((await call('DELETE', '/f/postcards/bbbbbb1.jpg', { token: reviewer, player: bob.id })).status, 200); assert.equal(quota('total|jpg'), real());
const n1 = quota('total|jpg');
assert.equal((await call('DELETE', '/f/postcards/friend00.jpg', { token: friend.token })).status, 200); assert.ok(!has(`p/${friend.id}/postcards/friend00.jpg`)); assert.equal(quota('total|jpg'), n1);

/* 9. 寄滿 30 天：台灣 03:00 那次才刪，只刪訪客的照片，文字留著 */
const night = Date.parse(`${taiwanDay(Date.now() + 86400e3)}T03:00:00+08:00`);
const at = (days, extra = 0) => new Date(night - days * 86400e3 + extra).toISOString();
const place = (key, updated, size = 1000) => sqlite.prepare('INSERT INTO files VALUES (?, ?, ?, ?, ?)').run(key, key.endsWith('.jpg') ? jpg(size) : new Uint8Array(20), 'x', size, updated);
place(`p/${ann.id}/postcards/old-0001.jpg`, at(31)); place(`p/${ann.id}/postcards/old-0001.json`, at(31), 20);
place(`p/${ann.id}/submissions/flower-0001/old00001.jpg`, at(30)); // 剛好滿
place(`p/${ann.id}/postcards/new-0001.jpg`, at(30, 60e3)); // 還差一分鐘
place(`p/${ann.id}/reviews/old-review.json`, at(90), 20);
place(`p/${friend.id}/postcards/old-0001.jpg`, at(300)); // 邀請碼玩家，編號也是 g 開頭
place('shared/broadcast/old.jpg', at(300));
const cron = (ms) => worker.scheduled({ scheduledTime: ms }, env, {});
await cron(night - 60e3); await cron(night + 60e3); assert.ok(has(`p/${ann.id}/postcards/old-0001.jpg`), '別的時間不刪');
await cron(night);
assert.ok(!has(`p/${ann.id}/postcards/old-0001.jpg`) && !has(`p/${ann.id}/submissions/flower-0001/old00001.jpg`), '滿 30 天的照片刪掉');
for (const k of [`p/${ann.id}/postcards/old-0001.json`, `p/${ann.id}/postcards/new-0001.jpg`, `p/${ann.id}/reviews/old-review.json`, `p/${friend.id}/postcards/old-0001.jpg`, 'shared/broadcast/old.jpg']) assert.ok(has(k), `要留著：${k}`);
assert.equal(quota('total|jpg'), real(), '刪完總量照 files 表重算');
assert.equal(quota(`${today()}|jpg`), null, '昨天的用量清掉了');
// 總量記錯了，隔天夜裡會自己修正
sqlite.exec("UPDATE guest_quota SET n = 999999999 WHERE k = 'total|jpg'"); await cron(night); assert.equal(quota('total|jpg'), real());
// 很多張：一輪刪 batch 張、最多 rounds 輪，剩下的隔天接著刪
Object.assign(GUEST_CLEAN, { batch: 2, rounds: 2 });
for (let i = 0; i < 5; i++) place(`p/${bob.id}/postcards/many-000${i}.jpg`, at(40));
const many = () => sqlite.prepare("SELECT COUNT(*) AS n FROM files WHERE key LIKE '%/many-%'").get().n;
await cron(night); assert.equal(many(), 1); await cron(night + 86400e3); assert.equal(many(), 0); reset();
assert.ok(clean.rounds <= 20, '後台免費版一次最多 50 個查詢，輪數不能調太高');
// 前面的提醒出錯，照片還是要刪
place(`p/${bob.id}/postcards/old-0002.jpg`, at(31)); env.VAPID_PRIVATE_JWK = '{}'; breakOn = /DELETE FROM timers/;
await assert.rejects(cron(night)); breakOn = null; delete env.VAPID_PRIVATE_JWK; assert.ok(!has(`p/${bob.id}/postcards/old-0002.jpg`));

/* 10. 審核室看得到的：用量、照片放進來的時間（玩家和訪客看不到） */
await send(ann, 'aaaaaa7', 1234);
const usage = await (await call('GET', '/admin/guest-usage', { token: reviewer })).json();
assert.deepEqual(usage, { total: real(), totalMax: 200_000_000, today: 1234, todayMax: 60_000_000, keepDays: 30 });
for (const t of [ann.token, friend.token]) assert.equal((await call('GET', '/admin/guest-usage', { token: t })).status, 403);
const ls = async (opt) => (await (await call('GET', '/ls/postcards', opt)).json()).find((f) => f.name === 'aaaaaa7.jpg');
assert.match((await ls({ token: reviewer, player: ann.id })).at, /^\d{4}-\d\d-\d\dT/); assert.equal((await ls({ token: ann.token })).at, undefined);

console.log('guest mailbox: daily 60 MB / total 200 MB caps are atomic and refunded on failure, text still goes, take back own files only, 30-day nightly cleanup keeps text + invited players PASS');
