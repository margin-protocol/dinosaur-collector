// 小湘收集器雲端後台（Cloudflare Worker + D1）
// 取代「每位玩家一個 GitHub 私人 repo」：所有玩家共用一個後台，各自只看得到自己的資料，審核員（湘）看得到全部。
//
// 權限
// - 玩家：Authorization: Bearer <邀請碼>。只能讀寫自己的空間 p/<玩家>/…；讀 codes/ 找不到時，會再找「給所有玩家」的 shared/codes/。
// - 審核員：Authorization: Bearer <審核員通行碼>。帶 X-Player: <玩家 id> 操作那位玩家的空間；不帶時只能操作 shared/…。
// - 審核員通行碼由湘第一次打開審核室時在她的手機產生（POST /admin/claim），後台只存雜湊，誰都看不到原文。
//   設定時要附上 Worker secret ADMIN_SETUP_TOKEN（湘自己用 wrangler 設的「設定密語」），沒設這個 secret 就一律拒絕，
//   免得後台剛部署、湘還沒設定前被別人搶先（12/1 加固）。已經設定好的通行碼不受影響。
// 邀請碼與通行碼都只存 SHA-256 雜湊。遊戲內容（暗號、紙條、委託…）另外有湘的數位印章保護，後台被改也偽造不了。
//
// API
//   GET  /me                         → { role, player, name }
//   POST /admin/claim {hash, setup}   → 第一次設定審核員通行碼（setup 要等於 ADMIN_SETUP_TOKEN；已設定過就拒絕）
//   GET  /admin/players               → [{ id, name, created, seen, revoked }]
//   POST /admin/players {name}        → { id, name, invite }（邀請碼只回傳這一次）
//   POST /admin/players/<id>/reset    → { invite }（換新邀請碼，舊的立刻失效）
//   POST /admin/players/<id>/revoke   → 停用這位玩家
//   GET|PUT|DELETE /f/<path>          → 檔案；PUT 預設只建立新檔，?overwrite=1 才覆蓋（訪客只能新增和收回自己寄的，見下面 guestRoute）
//   GET  /ls/<dir>                    → [{ name, path, type: 'file'|'dir' }]；審核員多一個 at（檔案放進來的時間）
//   POST /push/subscribe {endpoint, keys:{p256dh, auth}} → 玩家這支手機開啟通知
//   POST /push/unsubscribe {endpoint}  → 關掉
//   POST /timers {endpoint, keys, key, timers} → 回家／討伐提醒（不用邀請碼，見下面 timerRoute）
//   POST /timers/off {endpoint, key}    → 這支手機不再收提醒
//   POST /hello                         → 新玩家 +1（不用邀請碼，見下面 helloRoute）
//   GET  /admin/new-players             → 審核員看每日新玩家數
//   GET  /broadcast                     → 全服信箱（不用邀請碼，見下面 broadcastRoute）
//   POST /broadcast/<id>/claim          → 有人領了這封信的禮物（+1，給湘看人數）
//   GET  /giftcode/<雜湊>               → 全服兌換碼（不用邀請碼）
//   POST /giftcode/<雜湊>/claim         → 兌換一次（+1；碼有設名額時，額滿就拒絕）。帶邀請碼／訪客碼時同一人只能領一次；
//                                         沒帶的話同一個網路一天對同一組碼只能領 GIFT_IP_LIMIT 次（見下面 giftClaim）
//   GET  /admin/claims                  → 審核員看每封信、每組碼被領了幾次
//   POST /guest                         → 沒有邀請碼的玩家第一次寄照片時拿一組訪客碼 GUEST-…（見下面 guestRoute）
//   GET  /missions                      → 給所有人的委託（不用邀請碼，shared/missions/）
//   GET  /admin/guests                  → 審核員看寄過照片的訪客
//   GET  /admin/guest-usage             → 訪客照片用掉多少空間：{ total, totalMax, today, todayMax, keepDays }（單位 byte）
//   GET  /admin/player-days             → 審核員看每位邀請碼玩家近 30 天哪幾天有連上（湘 12/1 營運「玩家」；只記玩家編號＋台灣日期）
//   GET  /admin/os、POST /admin/os/push → MARGIN OS 頁邊工作台（見下面 osRoute）
//   Cron Trigger 每分鐘（* * * * *）→ runTimers 推出到期的提醒；台灣 20:00 → runOsDigest 工作台提醒；
//                                      台灣 03:00 → 清掉過期的名單和次數、刪訪客寄滿 30 天的照片（cleanGuestPhotos）
//
// 手機通知（Web Push，湘 11/21）：審核員把審核結果、紙條、照片回覆、新委託寫進某位玩家的空間時，
// 後台用 VAPID 金鑰（Worker secret VAPID_PRIVATE_JWK，不在 repo 裡）推一則通知到那位玩家開過通知的手機。
// 通知內容只有固定的一句話（例如「湘審完你的委託照片了！」），不含照片或批註。

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,PUT,POST,DELETE,OPTIONS',
  'Access-Control-Allow-Headers': 'Authorization,Content-Type,X-Player',
  'Access-Control-Max-Age': '86400',
};
const MAX_BYTES = 1_900_000; // D1 一列最多約 2MB；遊戲上傳的照片壓到 1280px，遠小於這個
// 邀請碼玩家自己空間的上限（12/1 加固）。正常玩：備份最多 9 份（latest＋7 天＋進度最多那份）、每天幾張委託／問題反饋照片（每張 200～500KB），
// 一年也才幾百個檔、一兩百 MB，所以抓很寬，只擋寫壞的程式或亂灌。審核員寫進玩家空間的不受限。
export const PLAYER_LIMITS = { maxFiles: 5000, maxBytes: 500_000_000 };
// 「用過了」的記號（一次性暗號 redeemed/、約會碼 used/）玩家只能新增，不能覆蓋或刪除，不然刪掉記號就能再領一次
const ONCE_DIRS = ['redeemed/', 'used/'];
// 回給瀏覽器的檔案類型只放行這幾種，其他一律 application/octet-stream（不讓上傳的檔案被當成網頁打開）
const SAFE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/json'];
export const safeType = (t) => { const base = String(t || '').split(';')[0].trim().toLowerCase(); return SAFE_TYPES.includes(base) ? base : 'application/octet-stream'; };
const FILE_HEADERS = { 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; sandbox" };
const SHARED_READ = ['codes/', 'missions/']; // 自己空間找不到時，再找「給所有玩家」的 shared/…
let schemaReady = false;

const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
const fail = (status, message) => json({ error: message }, status);

async function sha256(text) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
function randomToken(bytes = 24) {
  const a = crypto.getRandomValues(new Uint8Array(bytes));
  return btoa(String.fromCharCode(...a)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
const randomId = () => randomToken(6).replace(/[-_]/g, 'x').toLowerCase();
// 算次數用的「網路」：CF-Connecting-IP；IPv6 一支手機就有一整段 /64 可以換，所以整段算同一個
export function netOf(request) {
  const ip = String(request.headers.get('CF-Connecting-IP') || 'local').toLowerCase();
  if (!ip.includes(':')) return ip;
  const [head, tail] = ip.split('::'); const h = head ? head.split(':') : []; const t = tail ? tail.split(':') : [];
  const full = tail === undefined ? h : [...h, ...Array(Math.max(0, 8 - h.length - t.length)).fill('0'), ...t];
  return `${full.slice(0, 4).map((x) => x.replace(/^0+(?=.)/, '')).join(':')}::/64`;
}
// guest_quota 的 key 用「台灣日期｜…」開頭，隔天由 cleanQuota 清掉（只有訪客照片總量 GUEST_TOTAL 不是，要一直留著）；IP 只存「日期＋網路」雜湊的前 16 碼
const netKey = async (request, day) => (await sha256(`${day}|${netOf(request)}`)).slice(0, 16);
const validPath = (p) => typeof p === 'string' && p.length > 0 && p.length < 400 && !p.split('/').some((s) => !s || s === '.' || s === '..');

export async function ensureSchema(db) {
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT)'),
    db.prepare('CREATE TABLE IF NOT EXISTS players (id TEXT PRIMARY KEY, name TEXT, token_hash TEXT UNIQUE, created TEXT, seen TEXT, revoked INTEGER DEFAULT 0)'),
    db.prepare('CREATE TABLE IF NOT EXISTS files (key TEXT PRIMARY KEY, body BLOB, type TEXT, size INTEGER, updated TEXT)'),
    db.prepare('CREATE TABLE IF NOT EXISTS push_subs (endpoint TEXT PRIMARY KEY, player TEXT, p256dh TEXT, auth TEXT, created TEXT)'),
    db.prepare('CREATE TABLE IF NOT EXISTS timer_subs (endpoint TEXT PRIMARY KEY, key_hash TEXT, p256dh TEXT, auth TEXT, seen INTEGER)'),
    db.prepare('CREATE TABLE IF NOT EXISTS timers (endpoint TEXT, at INTEGER, title TEXT, body TEXT, tag TEXT)'),
    db.prepare('CREATE INDEX IF NOT EXISTS timers_at ON timers (at)'),
    db.prepare('CREATE TABLE IF NOT EXISTS new_players (day TEXT, site TEXT, n INTEGER, PRIMARY KEY (day, site))'),
    db.prepare('CREATE INDEX IF NOT EXISTS timers_endpoint ON timers (endpoint)'),
    db.prepare('CREATE TABLE IF NOT EXISTS claims (k TEXT PRIMARY KEY, n INTEGER)'),
    db.prepare('CREATE TABLE IF NOT EXISTS guests (id TEXT PRIMARY KEY, token_hash TEXT UNIQUE, created TEXT, posted TEXT, revoked INTEGER DEFAULT 0)'),
    db.prepare('CREATE TABLE IF NOT EXISTS guest_quota (k TEXT PRIMARY KEY, n INTEGER)'),
    db.prepare('CREATE TABLE IF NOT EXISTS player_days (id TEXT, day TEXT, PRIMARY KEY (id, day))'),
    db.prepare('CREATE TABLE IF NOT EXISTS claim_by (k TEXT, who TEXT, at TEXT, PRIMARY KEY (k, who))'),
  ]);
}

async function whoIs(request, db) {
  const token = (request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '').trim();
  if (!token) return null;
  const hash = await sha256(token);
  const admin = await db.prepare('SELECT v FROM meta WHERE k = ?').bind('admin_hash').first();
  if (admin && admin.v === hash) return { role: 'admin' };
  if (token.startsWith('GUEST-')) {
    const g = await db.prepare('SELECT id FROM guests WHERE token_hash = ? AND revoked = 0').bind(hash).first();
    return g ? { role: 'guest', player: g.id, name: '訪客' } : null;
  }
  const p = await db.prepare('SELECT id, name, seen FROM players WHERE token_hash = ? AND revoked = 0').bind(hash).first();
  if (!p) return null;
  // 一天（台灣時間）只寫一次：更新最後上線＋記下這天有來（營運「玩家」的近 14 天格子）
  const now = Date.now(); const today = taiwanDay(now);
  if (!p.seen || taiwanDay(Date.parse(p.seen)) !== today) {
    await db.prepare('UPDATE players SET seen = ? WHERE id = ?').bind(new Date(now).toISOString(), p.id).run();
    await db.prepare('INSERT OR IGNORE INTO player_days (id, day) VALUES (?, ?)').bind(p.id, today).run();
  }
  return { role: 'player', player: p.id, name: p.name };
}

// 把請求的路徑換成資料庫裡的 key
function scopeKey(who, request, path) {
  if (who.role === 'player' || who.role === 'guest') return `p/${who.player}/${path}`;
  const player = request.headers.get('X-Player');
  if (player) return /^[a-z0-9]{4,16}$/.test(player) ? `p/${player}/${path}` : null;
  return path.startsWith('shared/') ? path : null;
}

/* ---------- Web Push（RFC 8291 aes128gcm 加密 ＋ RFC 8292 VAPID） ---------- */
const PUSH_NOTES = [
  ['reviews/', '湘審完你的委託照片了！', 'review'],
  ['letters/', '湘寄來一張新紙條 ✉️', 'letter'],
  ['postcard-replies/', '湘回覆了你寄的照片', 'postcard'],
  ['missions/', '湘出了一個新的照片委託', 'mission'],
];
export const pushNoteFor = (path) => { const n = PUSH_NOTES.find(([p]) => path.startsWith(p)); return n ? { title: '頁間居民', body: n[1], tag: n[2] } : null; };
const b64u = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = (s) => Uint8Array.from(atob(String(s).replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((String(s).length + 3) % 4)), (c) => c.charCodeAt(0));
const cat = (...parts) => { const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out; };
const utf8 = (t) => new TextEncoder().encode(t);
async function hkdf(salt, ikm, info, length) {
  const key = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, key, length * 8));
}
// 把 payload 加密給一個訂閱（瀏覽器給的 p256dh 公鑰、auth 密鑰）
export async function encryptPush(payload, sub, { salt = crypto.getRandomValues(new Uint8Array(16)), local } = {}) {
  const uaPublic = unb64u(sub.p256dh); const authSecret = unb64u(sub.auth);
  const eph = local || await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const asPublic = new Uint8Array(await crypto.subtle.exportKey('raw', eph.publicKey));
  const uaKey = await crypto.subtle.importKey('raw', uaPublic, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, eph.privateKey, 256));
  const ikm = await hkdf(authSecret, shared, cat(utf8('WebPush: info\0'), uaPublic, asPublic), 32);
  const cek = await hkdf(salt, ikm, utf8('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, ikm, utf8('Content-Encoding: nonce\0'), 12);
  const key = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, key, cat(utf8(payload), new Uint8Array([2]))));
  const rs = new Uint8Array([0, 0, 16, 0]); // record size 4096
  return cat(salt, rs, new Uint8Array([asPublic.length]), asPublic, cipher);
}
async function vapidHeader(endpoint, jwk, subject) {
  const { origin } = new URL(endpoint);
  const head = b64u(utf8(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const body = b64u(utf8(JSON.stringify({ aud: origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: subject })));
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, utf8(`${head}.${body}`));
  const pub = b64u(cat(new Uint8Array([4]), unb64u(jwk.x), unb64u(jwk.y)));
  return `vapid t=${head}.${body}.${b64u(sig)}, k=${pub}`;
}
// 推一則通知到一個訂閱；回傳 'ok' | 'gone'（推播服務說這個訂閱已經不在了）| 'fail'
async function pushOne(env, sub, note, ttl = 86400) {
  const jwk = JSON.parse(env.VAPID_PRIVATE_JWK);
  try {
    const res = await fetch(sub.endpoint, { method: 'POST', headers: { Authorization: await vapidHeader(sub.endpoint, jwk, env.VAPID_SUBJECT || 'https://margin-protocol.github.io/dinosaur-collector/'), 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: String(ttl), Urgency: 'normal', Topic: String(note.tag || 'siang').replace(/[^\w-]/g, '').slice(0, 32) || 'siang' }, body: await encryptPush(JSON.stringify(note), sub) });
    return res.status === 404 || res.status === 410 ? 'gone' : res.ok ? 'ok' : 'fail';
  } catch { return 'fail'; }
}
export async function sendPush(db, env, player, note) {
  if (!env.VAPID_PRIVATE_JWK || !note) return 0;
  const { results } = await db.prepare('SELECT endpoint, p256dh, auth FROM push_subs WHERE player = ?').bind(player).all();
  let sent = 0;
  await Promise.all(results.map(async (sub) => {
    const r = await pushOne(env, sub, note);
    if (r === 'gone') await db.prepare('DELETE FROM push_subs WHERE endpoint = ?').bind(sub.endpoint).run();
    else if (r === 'ok') sent += 1;
  }));
  return sent;
}

/* ---------- 回家／討伐提醒（湘 11/25：所有玩家都能開，不用邀請碼） ----------
   遊戲把「什麼時候回來」整份排好（合併、晚上安靜都在遊戲裡算好）送來，後台只負責時間到了推出去。
   POST /timers {endpoint, keys:{p256dh, auth}, key, timers:[{at, title, body, tag}]} → 整份換掉（空陣列＝都取消）
   POST /timers/off {endpoint, key} → 這支手機不再收提醒
   key 是遊戲在這支手機產生的亂數，只存雜湊；同一個 endpoint 之後要帶同一把 key 才能改。 */
export const TIMER_MAX = 8;
export const TIMER_AHEAD_MS = 30 * 3600e3; // 最遠排到 30 小時後（出門最長 8 小時、晚上安靜會延到早上）
// 只收各家推播服務真正會給的網址（主機＋路徑都要對），不收帳密、不收自訂連接埠。
// 玩家通知、工作台通知、提醒三個入口都用這一條（12/23）：不然有人可以登記別的網址，讓後台替他一直去敲那個網站
const TIMER_SERVICES = [
  [/^fcm\.googleapis\.com$/, /^\/(fcm\/send|wp)\/[\w:.~%-]{20,}$/], // Chrome／Android
  [/^android\.googleapis\.com$/, /^\/gcm\/send\/[\w:.~%-]{20,}$/], // 舊版 Chrome
  [/^web\.push\.apple\.com$/, /^\/[\w:.~%-]{20,}$/], // iPhone／Safari
  [/^updates\.push\.services\.mozilla\.com$/, /^\/wpush\/v[12]\/[\w:.~%-]{20,}$/], // Firefox
  [/^[\w-]+\.notify\.windows\.com$/, /^\/w\/$/], // Edge（token 在 ?token=）
];
export const timerEndpointOk = (u, env = {}) => {
  try {
    const x = new URL(u);
    if (Boolean(env.TIMER_ALLOW_LOCAL) && x.hostname === '127.0.0.1') return true;
    if (x.protocol !== 'https:' || x.port || x.username || x.password || x.hash) return false;
    return TIMER_SERVICES.some(([host, path]) => host.test(x.hostname) && path.test(x.pathname));
  } catch { return false; }
};
// 每個網路：一小時最多送 perNetHour 次清單、一天最多登記 newPerNetDay 支新手機（正常一支手機一天換清單幾十次）
export const TIMER_LIMITS = { perNetHour: 300, newPerNetDay: 30 }; // 手機網路常常很多人共用一個 IP，抓寬一點
// 推播金鑰要是真的 P-256 公鑰（65 bytes）、auth 16 bytes，亂填的就不收
async function pushKeysOk(p256dh, auth) {
  try {
    const pub = unb64u(p256dh); if (pub.length !== 65 || pub[0] !== 4 || unb64u(auth).length !== 16) return false;
    await crypto.subtle.importKey('raw', pub, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
    return true;
  } catch { return false; }
}
const cleanText = (t, max) => String(t ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max);
async function timerRoute(route, request, env) {
  const db = env.DB;
  const body = await request.json().catch(() => ({}));
  const endpoint = String(body.endpoint || '');
  if (!timerEndpointOk(endpoint, env) || endpoint.length > 1000) return fail(400, '通知設定格式不對');
  if (!/^[\w-]{20,64}$/.test(body.key || '')) return fail(400, '通知設定格式不對');
  const now = Date.now(); const day = taiwanDay(now); const net = await netKey(request, day);
  const hour = String(new Date(now + 8 * 3600e3).getUTCHours()).padStart(2, '0');
  if (!(await bump(db, `${day}|th${hour}|${net}`, TIMER_LIMITS.perNetHour))) return fail(429, '通知設定改太多次了，等一下再試');
  const keyHash = await sha256(body.key);
  const row = await db.prepare('SELECT key_hash FROM timer_subs WHERE endpoint = ?').bind(endpoint).first();
  if (row && row.key_hash !== keyHash) return fail(403, '這支手機的通知設定對不上，請關掉再重新開一次');
  if (route === '/timers/off') {
    await db.batch([db.prepare('DELETE FROM timers WHERE endpoint = ?').bind(endpoint), db.prepare('DELETE FROM timer_subs WHERE endpoint = ?').bind(endpoint)]);
    return json({ ok: true });
  }
  const p256dh = body.keys?.p256dh; const auth = body.keys?.auth;
  if (!/^[\w-]{80,100}$/.test(p256dh || '') || !/^[\w-]{16,32}$/.test(auth || '') || !(await pushKeysOk(p256dh, auth))) return fail(400, '通知設定格式不對');
  const list = Array.isArray(body.timers) ? body.timers : [];
  if (list.length > TIMER_MAX) return fail(400, `一次最多排 ${TIMER_MAX} 則`); // 每次整份換掉，所以一支手機最多就 TIMER_MAX 則
  const timers = [];
  for (const t of list) {
    const at = Math.round(Number(t?.at));
    if (!Number.isFinite(at) || at > now + TIMER_AHEAD_MS) return fail(400, '時間不對');
    const title = cleanText(t.title, 40); const text = cleanText(t.body, 140);
    if (!title || !text) return fail(400, '通知內容是空的');
    if (at > now - 60e3) timers.push({ at, title, body: text, tag: cleanText(t.tag, 32).replace(/[^\w-]/g, '') || 'siang-home' });
  }
  if (!row && !(await bump(db, `${day}|tn|${net}`, TIMER_LIMITS.newPerNetDay))) return fail(429, '這個網路今天開通知的手機太多了，明天再試');
  await db.batch([
    db.prepare('INSERT INTO timer_subs (endpoint, key_hash, p256dh, auth, seen) VALUES (?, ?, ?, ?, ?) ON CONFLICT(endpoint) DO UPDATE SET p256dh = excluded.p256dh, auth = excluded.auth, seen = excluded.seen').bind(endpoint, keyHash, p256dh, auth, now),
    db.prepare('DELETE FROM timers WHERE endpoint = ?').bind(endpoint),
    ...timers.map((t) => db.prepare('INSERT INTO timers (endpoint, at, title, body, tag) VALUES (?, ?, ?, ?, ?)').bind(endpoint, t.at, t.title, t.body, t.tag)),
  ]);
  return json({ ok: true, count: timers.length });
}
// 每分鐘跑一次（Cron Trigger）：推出到期的提醒。免費方案一次最多 50 個對外連線、10ms CPU，所以一輪最多推 TIMER_BATCH 則，其餘下一分鐘接著推。
export const TIMER_BATCH = 20;
export async function runTimers(env, now = Date.now()) {
  const db = env.DB;
  if (!schemaReady) { await ensureSchema(db); schemaReady = true; }
  if (!env.VAPID_PRIVATE_JWK) return 0;
  await db.prepare('DELETE FROM timers WHERE at < ?').bind(now - 6 * 3600e3).run(); // 後台停太久沒推到的，就不補了
  const { results } = await db.prepare('SELECT t.rowid AS id, t.endpoint, t.title, t.body, t.tag, s.p256dh, s.auth FROM timers t JOIN timer_subs s ON s.endpoint = t.endpoint WHERE t.at <= ? ORDER BY t.at LIMIT ?').bind(now, TIMER_BATCH).all();
  if (!results.length) return 0;
  await db.batch(results.map((r) => db.prepare('DELETE FROM timers WHERE rowid = ?').bind(r.id)));
  let sent = 0; const gone = new Set();
  await Promise.all(results.map(async (r) => {
    const out = await pushOne(env, r, { title: r.title, body: r.body, tag: r.tag, kind: 'timer' }, 6 * 3600);
    if (out === 'gone') gone.add(r.endpoint); else if (out === 'ok') sent += 1;
  }));
  if (gone.size) await db.batch([...gone].flatMap((e) => [db.prepare('DELETE FROM timers WHERE endpoint = ?').bind(e), db.prepare('DELETE FROM timer_subs WHERE endpoint = ?').bind(e)]));
  return sent;
}
// 很久沒打開遊戲的手機（90 天）就從提醒名單拿掉
export async function cleanTimerSubs(env, now = Date.now()) {
  await env.DB.prepare('DELETE FROM timer_subs WHERE seen < ? AND endpoint NOT IN (SELECT endpoint FROM timers)').bind(now - 90 * 86400e3).run();
  await cleanQuota(env.DB, now);
}
// 昨天以前的次數不用留
const cleanQuota = (db, now = Date.now()) => db.prepare('DELETE FROM guest_quota WHERE k < ?').bind(taiwanDay(now)).run();

/* ---------- 新玩家計數（湘 11/26） ---------- */
// 遊戲第一次在一支手機打開（全新存檔）時打一次 POST /hello。後台只記「哪一天（台灣時間）、哪個網址、+1」，
// 不存 IP、裝置、token 或任何玩家資料；已經在玩的玩家不會補算，測試服（?test）不會送。
export const HELLO_SITES = { 'https://margin-protocol.github.io': 'gh', 'https://betweenthepages.pages.dev': 'cf' };
const HELLO_DAILY_MAX = 3000; // 一天一個網址最多算這麼多，免得被亂打灌爆
export const taiwanDay = (ms = Date.now()) => new Date(ms + 8 * 3600e3).toISOString().slice(0, 10);
const gameSite = (request, env) => {
  const origin = request.headers.get('Origin') || '';
  if (HELLO_SITES[origin]) return HELLO_SITES[origin];
  return env.HELLO_ALLOW_LOCAL && /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(origin) ? 'local' : null;
};
async function helloRoute(request, env) {
  const site = gameSite(request, env);
  if (!site) return fail(403, '不是遊戲網址');
  const day = taiwanDay();
  await env.DB.prepare('INSERT INTO new_players (day, site, n) VALUES (?, ?, 1) ON CONFLICT(day, site) DO UPDATE SET n = n + 1 WHERE n < ?').bind(day, site, HELLO_DAILY_MAX).run();
  return json({ ok: true });
}
async function newPlayerStats(db) {
  const { results } = await db.prepare('SELECT day, site, n FROM new_players ORDER BY day').all();
  const byDay = new Map();
  for (const r of results) {
    const d = byDay.get(r.day) || { day: r.day, gh: 0, cf: 0, total: 0 };
    if (r.site === 'gh' || r.site === 'cf') d[r.site] += r.n;
    d.total += r.n; byDay.set(r.day, d);
  }
  const days = [...byDay.values()];
  return { today: taiwanDay(), since: days[0]?.day || null, total: days.reduce((n, d) => n + d.total, 0), days };
}

/* ---------- 全服信箱、全服兌換碼（湘 11/27） ----------
   存檔在玩家手機裡，所以「發給所有人」的獎勵要讓遊戲自己來問。大部分玩家沒有邀請碼，這兩個都不用登入就能讀。
   內容是湘在審核室蓋過章的 JSON（審核員 PUT /f/shared/broadcast/<id>.json、/f/shared/giftcodes/<雜湊>.json），
   遊戲驗章後才採用，所以後台被亂寫也發不出假獎勵。「每份存檔只能領一次」記在玩家的存檔裡；
   後台只記一個匿名的人數（claims 表），兌換碼有設名額（payload.limit）時用它擋額滿。
   領兌換碼（12/1 加固，免得一支程式把有名額的碼領光）：
   - 帶邀請碼或訪客碼：claim_by 記「哪組碼、哪個人」，同一人第二次領回 409 { claimed: true }（後台只記玩家編號，不記內容）
   - 沒帶（大部分玩家沒有邀請碼，也還沒寄過照片）：不硬發訪客碼（訪客碼全服一天有上限，公布兌換碼那天會被擠爆），
     改成同一個網路一天對同一組碼最多 GIFT_IP_LIMIT 次；有名額的碼超過就 429，沒名額的碼照樣給領、只是不再 +1 人數。 */
export const BROADCAST_MAX = 30;
const parseSigned = (row) => { try { return JSON.parse(new TextDecoder().decode(new Uint8Array(row.body))); } catch { return null; } };
async function claimCount(db, k) { return (await db.prepare('SELECT n FROM claims WHERE k = ?').bind(k).first())?.n || 0; }
async function addClaim(db, k, limit = 0) {
  if (limit > 0) {
    const r = await db.prepare('INSERT INTO claims (k, n) VALUES (?, 1) ON CONFLICT(k) DO UPDATE SET n = n + 1 WHERE n < ?').bind(k, limit).run();
    return r.meta?.changes ? claimCount(db, k) : -1;
  }
  await db.prepare('INSERT INTO claims (k, n) VALUES (?, 1) ON CONFLICT(k) DO UPDATE SET n = n + 1').bind(k).run();
  return claimCount(db, k);
}
export const GIFT_IP_LIMIT = 3;
export const MAIL_IP_LIMIT = 30; // 手機網路很多人共用一個 IP，抓寬一點
async function giftClaim(request, db, hash, signed) {
  const k = `gc:${hash}`;
  const limit = Math.max(0, Math.floor(Number(signed?.payload?.limit) || 0));
  const who = await whoIs(request, db);
  if (who) {
    const id = who.role === 'admin' ? 'admin' : `${who.role}:${who.player}`;
    const mine = await db.prepare('INSERT OR IGNORE INTO claim_by (k, who, at) VALUES (?, ?, ?)').bind(k, id, new Date().toISOString()).run();
    if (!mine.meta?.changes) return json({ error: '這組兌換碼已經領過了', claimed: true }, 409);
    const n = await addClaim(db, k, limit);
    if (n < 0) { await db.prepare('DELETE FROM claim_by WHERE k = ? AND who = ?').bind(k, id).run(); return fail(409, '這組兌換碼已經被領完了'); }
    return json({ ok: true, n });
  }
  const day = taiwanDay();
  if (!(await bump(db, `${day}|gc|${hash.slice(0, 16)}|${await netKey(request, day)}`, GIFT_IP_LIMIT))) {
    if (limit > 0) return fail(429, '這個網路今天已經領過好幾次這組碼了，明天再試試');
    return json({ ok: true, n: await claimCount(db, k) });
  }
  const n = await addClaim(db, k, limit);
  return n < 0 ? fail(409, '這組兌換碼已經被領完了') : json({ ok: true, n });
}
async function broadcastRoute(route, request, db) {
  if (route === '/broadcast' && request.method === 'GET') {
    const { results } = await db.prepare("SELECT body FROM files WHERE key > 'shared/broadcast/' AND key < 'shared/broadcast/￿' ORDER BY key DESC LIMIT ?").bind(BROADCAST_MAX).all();
    return json({ now: new Date().toISOString(), mail: results.map(parseSigned).filter(Boolean) });
  }
  let m = route.match(/^\/broadcast\/([\w-]{6,40})\/claim$/);
  if (m && request.method === 'POST') {
    const row = await db.prepare('SELECT key FROM files WHERE key = ?').bind(`shared/broadcast/${m[1]}.json`).first();
    if (!row) return fail(404, '這封信已經收回了');
    // 人數只是給湘看的，禮物照樣給（發不發由遊戲存檔決定）；同一個網路一天超過次數就不再 +1，免得被一支程式灌水、把資料庫的寫入額度用完
    const day = taiwanDay(); const k = `bc:${m[1]}`;
    if (!(await bump(db, `${day}|bc|${m[1]}|${await netKey(request, day)}`, MAIL_IP_LIMIT))) return json({ ok: true, n: await claimCount(db, k) });
    return json({ ok: true, n: await addClaim(db, k) });
  }
  m = route.match(/^\/giftcode\/([0-9a-f]{64})(\/claim)?$/);
  if (!m) return null;
  const row = await db.prepare('SELECT body FROM files WHERE key = ?').bind(`shared/giftcodes/${m[1]}.json`).first();
  if (!row) return fail(404, '沒有這組兌換碼');
  const signed = parseSigned(row);
  if (!m[2] && request.method === 'GET') return json({ signed, n: await claimCount(db, `gc:${m[1]}`) });
  if (m[2] && request.method === 'POST') return giftClaim(request, db, m[1], signed);
  return fail(405, '不支援');
}

/* ---------- 訪客寄照片（湘 12/1） ----------
   大部分玩家沒有邀請碼。第一次寄照片（委託照片或寄給湘的明信片）時，遊戲打 POST /guest 拿一組訪客碼 GUEST-…，
   只存在那支手機的瀏覽器（跟邀請碼一樣不進存檔），後台只存雜湊。訪客只能：
   - 讀自己的委託、審核結果、湘的回覆、自己寄過的照片（還有給所有人的 shared/missions/）
   - 新增 submissions/<委託>/<編號>.jpg|json、postcards/<編號>.jpg|json；不能覆蓋、不能碰備份或其他資料夾
   - 收回（DELETE）自己寄的那幾個檔（湘 12/23），審核結果和湘的回覆刪不掉
   防濫用：只收遊戲網址來的、同一個網路一天最多拿 GUEST_LIMITS.perIp 組、全服一天最多 perDay 組；
   每位訪客一天最多 photosPerDay 張照片、總共 maxFiles 個檔；照片要是真的 JPEG、不超過 jpgMax；委託照片的委託要存在。
   IP 只拿來算次數，存的是「日期＋IP」的雜湊前 16 碼，隔天就清掉。

   信箱容量（湘 12/23，資料庫免費版只有 500 MB）：
   - 所有訪客加起來，一天最多 dayPhotoBytes 的照片、dayTextBytes 的文字；留在後台的照片最多 totalPhotoBytes。
     文字跟照片分開算，所以照片滿了，只寫字的回報還是寄得到。
   - 同一個網路一天最多 netPhotoBytes 的照片、netTextBytes 的文字，免得一個人就把大家的信箱塞滿。
   - 滿了回 { error, code: 'mailbox-full', scope: 'total'|'day'|'net' }，什麼都不存，也不算進那位訪客今天的張數。
   - 照片寄出滿 keepDays 天就刪，文字留著（cleanGuestPhotos）；邀請碼玩家的照片不會自動刪。 */
export const GUEST_LIMITS = {
  perIp: 5, perDay: 500, photosPerDay: 12, maxFiles: 400, jpgMax: 1_500_000, jsonMax: 4000,
  dayPhotoBytes: 60_000_000, dayTextBytes: 2_000_000, totalPhotoBytes: 200_000_000, netPhotoBytes: 20_000_000, netTextBytes: 400_000,
  keepDays: 30, // js/cloud.js 的 GUEST_KEEP_DAYS 要一樣
};
const GUEST_READ = ['missions', 'reviews', 'postcard-replies', 'submissions', 'postcards'];
const GUEST_PUT = /^(?:submissions\/([\w-]{4,40})\/[a-z0-9]{6,24}|postcards\/[\w-]{6,40})\.(jpg|json)$/;
const guestReadable = (path) => GUEST_READ.some((d) => path === d || path.startsWith(`${d}/`));
const taiwanMidnightIso = (ms = Date.now()) => new Date(Date.parse(`${taiwanDay(ms)}T00:00:00+08:00`)).toISOString();
// 加上去不會超過上限才加（一句 SQL，好幾個人同時來也不會超過）；加不進去回 false
async function bump(db, k, limit, n = 1) {
  if (n > limit) return false;
  const r = await db.prepare('INSERT INTO guest_quota (k, n) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET n = n + excluded.n WHERE n + excluded.n <= ?').bind(k, n, limit).run();
  return Boolean(r.meta?.changes);
}
async function guestRoute(request, env) {
  if (!gameSite(request, env)) return fail(403, '不是遊戲網址');
  const db = env.DB; const day = taiwanDay();
  await cleanQuota(db);
  if (!(await bump(db, `${day}|all`, GUEST_LIMITS.perDay))) return fail(429, '今天寄照片的人太多了，明天再試試');
  if (!(await bump(db, `${day}|ip|${await netKey(request, day)}`, GUEST_LIMITS.perIp))) return fail(429, '這個網路今天已經開過很多次了，明天再試試');
  const id = `g${randomId()}`; const token = `GUEST-${randomToken()}`;
  await db.prepare('INSERT INTO guests (id, token_hash, created, revoked) VALUES (?, ?, ?, 0)').bind(id, await sha256(token), new Date().toISOString()).run();
  return json({ id, token });
}
// 留在後台的訪客照片總量。平常寄一張加、刪一張扣；剛上線還沒有這一格時、還有每天夜裡，照 files 表重新算一次
const GUEST_TOTAL = 'total|jpg';
const GUEST_JPGS = "FROM guests g JOIN files f ON f.key > 'p/' || g.id || '/' AND f.key < 'p/' || g.id || '/\uffff' AND f.key LIKE '%.jpg'";
async function countGuestPhotos(db, again = false) {
  if (!again && await db.prepare('SELECT n FROM guest_quota WHERE k = ?').bind(GUEST_TOTAL).first()) return;
  await db.prepare(`INSERT INTO guest_quota (k, n) SELECT ?, COALESCE(SUM(length(f.body)), 0) ${GUEST_JPGS} WHERE true ON CONFLICT(k) DO ${again ? 'UPDATE SET n = excluded.n' : 'NOTHING'}`).bind(GUEST_TOTAL).run();
}
const MAILBOX_FULL = {
  total: { status: 507, jpg: '信箱滿了，要等舊照片刪掉才有空位，過幾天再試' },
  day: { status: 429, jpg: '今天的信箱滿了，照片明天再寄', txt: '今天的信箱滿了，明天再寄' },
  net: { status: 429, jpg: '這個網路今天寄太多照片了，明天再寄', txt: '這個網路今天寄太多了，明天再寄' },
};
// 存檔前先佔位置；佔到的記進 taken，沒存成功要用 giveBack 還回去。滿了回傳要給遊戲的回應，沒滿回傳 null
async function takeRoom(db, request, kind, size, taken) {
  const day = taiwanDay(); const photo = kind === 'jpg'; const L = GUEST_LIMITS;
  if (photo) await countGuestPhotos(db);
  const rooms = [
    ...(photo ? [['total', GUEST_TOTAL, L.totalPhotoBytes]] : []),
    ['day', `${day}|${kind}`, photo ? L.dayPhotoBytes : L.dayTextBytes],
    ['net', `${day}|${kind}|${await netKey(request, day)}`, photo ? L.netPhotoBytes : L.netTextBytes],
  ];
  for (const [scope, k, limit] of rooms) {
    if (!(await bump(db, k, limit, size))) return json({ error: MAILBOX_FULL[scope][kind], code: 'mailbox-full', scope }, MAILBOX_FULL[scope].status);
    taken.push(k);
  }
  return null;
}
async function giveBack(db, keys, size) {
  for (const k of keys) await db.prepare('UPDATE guest_quota SET n = MAX(0, n - ?) WHERE k = ?').bind(size, k).run();
}
// 刪掉一張照片後扣掉總量。審核員也會刪檔，所以看 guests 表認訪客（邀請碼玩家的檔不算在裡面）
const dropFromTotal = (db, key, size) => db.prepare('UPDATE guest_quota SET n = MAX(0, n - ?) WHERE k = ? AND EXISTS (SELECT 1 FROM guests WHERE id = ?)').bind(size, GUEST_TOTAL, key.split('/')[1]).run();
// 每天台灣 03:00 刪訪客寄出滿 keepDays 天的照片。一輪刪 batch 張（一張最大 1.5 MB，一次刪太多資料庫會逾時）、最多 rounds 輪（免費版一次最多 50 個查詢），刪不完的隔天接著刪
export const GUEST_CLEAN = { batch: 40, rounds: 15 };
export async function cleanGuestPhotos(env, now = Date.now()) {
  const before = new Date(now - GUEST_LIMITS.keepDays * 86400e3).toISOString();
  let gone = 0;
  for (let i = 0; i < GUEST_CLEAN.rounds; i++) {
    const r = await env.DB.prepare(`DELETE FROM files WHERE key IN (SELECT f.key ${GUEST_JPGS} WHERE f.updated <= ? LIMIT ?)`).bind(before, GUEST_CLEAN.batch).run();
    const n = r.meta?.changes || 0; gone += n;
    if (n < GUEST_CLEAN.batch) break;
  }
  await countGuestPhotos(env.DB, true);
  return gone;
}
async function guestUsage(db) {
  await countGuestPhotos(db);
  const today = `${taiwanDay()}|jpg`;
  const { results } = await db.prepare('SELECT k, n FROM guest_quota WHERE k IN (?, ?)').bind(GUEST_TOTAL, today).all();
  const n = Object.fromEntries(results.map((r) => [r.k, r.n]));
  return { total: n[GUEST_TOTAL] || 0, totalMax: GUEST_LIMITS.totalPhotoBytes, today: n[today] || 0, todayMax: GUEST_LIMITS.dayPhotoBytes, keepDays: GUEST_LIMITS.keepDays };
}
// 訪客上傳前的檢查；沒問題回傳 null
async function guestPutCheck(db, who, path, bytes, type, overwrite) {
  const m = path.match(GUEST_PUT);
  if (!m || overwrite) return fail(403, '訪客只能寄照片');
  if (m[2] === 'jpg') {
    const b = new Uint8Array(bytes);
    if (safeType(type) !== 'image/jpeg' || b.length < 4 || b[0] !== 0xff || b[1] !== 0xd8 || b[2] !== 0xff) return fail(415, '只收照片');
    if (b.length > GUEST_LIMITS.jpgMax) return fail(413, '照片太大了');
  } else {
    if (bytes.byteLength > GUEST_LIMITS.jsonMax) return fail(413, '檔案太大了');
    if (safeType(type) !== 'application/json') return fail(415, '格式不對');
    try { const v = JSON.parse(new TextDecoder().decode(bytes)); if (!v || typeof v !== 'object' || Array.isArray(v)) throw 0; } catch { return fail(400, '格式不對'); }
  }
  const prefix = `p/${who.player}/`;
  if (m[1]) {
    const has = await db.prepare('SELECT key FROM files WHERE key IN (?, ?)').bind(`${prefix}missions/${m[1]}.json`, `shared/missions/${m[1]}.json`).first();
    if (!has) return fail(404, '這個委託已經收回了');
  }
  const total = await db.prepare('SELECT COUNT(*) AS n FROM files WHERE key > ? AND key < ?').bind(prefix, `${prefix}￿`).first();
  if ((total?.n || 0) >= GUEST_LIMITS.maxFiles) return fail(429, '寄太多照片了，請湘幫你看看');
  if (m[2] === 'jpg') {
    const today = await db.prepare("SELECT COUNT(*) AS n FROM files WHERE key > ? AND key < ? AND key LIKE '%.jpg' AND updated >= ?").bind(prefix, `${prefix}￿`, taiwanMidnightIso()).first();
    if ((today?.n || 0) >= GUEST_LIMITS.photosPerDay) return fail(429, `今天已經寄了 ${GUEST_LIMITS.photosPerDay} 張，明天再寄吧`);
  }
  return null;
}
// 邀請碼玩家上傳前看總量；覆蓋既有的檔（例如每天的備份）不多算一個檔，大小算差額。沒問題回傳 null
async function playerQuotaCheck(db, key, size) {
  const prefix = `${key.split('/').slice(0, 2).join('/')}/`;
  const [total, old] = await Promise.all([
    db.prepare('SELECT COUNT(*) AS n, COALESCE(SUM(size), 0) AS s FROM files WHERE key > ? AND key < ?').bind(prefix, `${prefix}￿`).first(),
    db.prepare('SELECT size FROM files WHERE key = ?').bind(key).first(),
  ]);
  if (!old && (total?.n || 0) >= PLAYER_LIMITS.maxFiles) return fail(429, '雲端上的檔案太多了，請湘幫你看看');
  if ((total?.s || 0) - (old?.size || 0) + size > PLAYER_LIMITS.maxBytes) return fail(413, '雲端空間滿了，請湘幫你看看');
  return null;
}
// 給所有人的委託（不用登入；遊戲驗章後才採用）
async function publicMissions(db) {
  const { results } = await db.prepare("SELECT body FROM files WHERE key > 'shared/missions/' AND key < 'shared/missions/￿' ORDER BY key DESC LIMIT 30").all();
  return json({ missions: results.map(parseSigned).filter(Boolean) });
}


// ---------- MARGIN OS｜頁邊工作台（湘 12/3） ----------
// 資料在湘的私人 repo margin-protocol/margin-os 的 Issues（格式見那邊的 README）。
// 後台用 Worker secret GH_OS_TOKEN（湘自己建的唯讀 token，只看得到 margin-os 的 Issues，不在 repo 裡）去讀，只回給審核員。
//   GET  /admin/os                 → { events, birthdays, rhythm, fetched }（活動＋清單進度、角色生日、上架節奏檢查）
//   POST /admin/os/write {op, …}   → 從工作台寫回 GitHub（12/4 湘要在手機加東西；token 要 Issues Read and write）
//        op: event（新活動／靈感）、birthday、item（清單項）、done（打勾）、stage（換階段）、line（換類型）、dates（改日期）
//   GET/POST /admin/os/tea          → 茶水間：ai-collaboration Issue #2 最新 20 則／湘回一則（12/10）
//   POST /admin/os/push {endpoint, keys} → 湘這支手機收工作台提醒（存在 push_subs，player = '__os__'）
//   每天台灣 10:00：明天上線／開始的，提醒 Po 文宣傳
//   每天台灣 20:00 推一則：明天要上線的、到期要決定的、上線前 7 天清單還不到八成的、一週後生日的角色；週四再加沒過關的上架節奏規則
export const OS_REPO = 'margin-protocol/margin-os';
export function osMeta(body) {
  const m = String(body || '').match(/<!--\s*margin-os\s*\n([\s\S]*?)-->/);
  const o = {};
  if (m) for (const line of m[1].split('\n')) { const i = line.indexOf(':'); if (i > 0) o[line.slice(0, i).trim()] = line.slice(i + 1).trim(); }
  return o;
}
const osLabel = (issue, prefix) => { const l = (issue.labels || []).map((x) => (typeof x === 'string' ? x : x.name)).find((n) => String(n).startsWith(prefix)); return l ? l.slice(prefix.length) : ''; };
const osNote = (body) => String(body || '').replace(/<!--[\s\S]*?-->/g, '').replace(/\n-{3,}\s*\n_?Generated by[\s\S]*$/i, '').replace(/\*\*|`/g, '').trim(); // 不截斷：長指令要能整段複製（湘 12/30），畫面太長由 os.js shortNote 收
export function osNormalize(issues) {
  const events = new Map(); const items = [];
  for (const i of issues) {
    if (i.pull_request) continue;
    const kind = osLabel(i, '種類:');
    if (kind === '活動') {
      const m = osMeta(i.body);
      events.set(i.number, { n: i.number, title: i.title, stage: osLabel(i, '階段:'), size: osLabel(i, '大小:'), line: osLabel(i, '類型:'), rule: m.rule || '', product: osLabel(i, '作品:'), open: i.state === 'open', start: m.start || '', end: m.end || '', launch: m.launch || '', decideBy: m.decide_by || '', tentative: m.tentative === 'true', marks: m.milestones || '', note: osNote(i.body), url: i.html_url, items: [] });
    } else if (kind === '清單') {
      const parent = Number(String(i.parent_issue_url || '').split('/').pop()) || 0;
      items.push({ parent, n: i.number, title: i.title, cat: osLabel(i, '類別:'), who: osLabel(i, '誰:'), done: i.state === 'closed', url: i.html_url, note: osNote(i.body), copy: (String(i.body || '').match(/<!--\s*copy:\s*([\s\S]*?)-->/) || [])[1]?.trim() || '' });
    }
  }
  for (const it of items) { const e = events.get(it.parent); if (e) { const { parent, ...rest } = it; e.items.push(rest); } }
  for (const e of events.values()) e.items.sort((a, b) => a.n - b.n);
  return [...events.values()].sort((a, b) => a.n - b.n);
}
// 角色生日（湘 12/3）：種類:生日 的 Issue，標題＝角色名，內文 <!-- margin-os\nbirthday: 12-03\n-->
export function osBirthdays(issues) {
  return issues.filter((i) => !i.pull_request && i.state === 'open' && osLabel(i, '種類:') === '生日')
    .map((i) => ({ n: i.number, name: i.title, date: (osMeta(i.body).birthday || '').replace(/^(\d{1,2})[-/](\d{1,2})$/, (_, m, d) => `${m.padStart(2, '0')}-${d.padStart(2, '0')}`), product: osLabel(i, '作品:'), note: osNote(i.body), url: i.html_url }))
    .filter((b) => /^\d{2}-\d{2}$/.test(b.date)).sort((a, b) => a.date.localeCompare(b.date));
}
// 日期字串 → 毫秒；只有日期的當成台灣時間 00:00
export const osTime = (s) => { if (!s || !/^\d{4}-\d{2}-\d{2}/.test(s)) return NaN; return Date.parse(/T/.test(s) ? s : `${s}T00:00+08:00`); };
const osDay = (ms) => taiwanDay(ms);
// 上架節奏（湘 12/4 定）：Issue 標「類型:支線／主線／活動／骰命」
//   支線：一條開一週，下週沒有新支線就提醒（沒有新的會重複舊的）
//   主線：一個月起碼一章（當月 20 號還沒排就算沒過）
//   活動：前一個活動結束後空 3 天才接下一個
//   骰命：一個月一本，DnD 和 CoC 交替（內文 rule: DnD／CoC）；下個月還沒排就提醒
const OS_DAY = 86400e3;
const osMd = (ms) => { const d = osDay(ms); return `${Number(d.slice(5, 7))}/${Number(d.slice(8))}`; };
const osShort = (t) => String(t).replace(/（.*$/, '').trim();
export function osRhythm(events, now = Date.now()) {
  const at = (e) => osTime(e.start || e.launch);
  const of = (line) => events.filter((e) => e.line === line && !Number.isNaN(at(e))).sort((a, b) => at(a) - at(b));
  const today0 = osTime(osDay(now)); const dow = new Date(now + 8 * 3600e3).getUTCDay();
  const nextMon = today0 + ((8 - dow) % 7 || 7) * OS_DAY;
  const out = [];
  const side = of('支線').find((e) => at(e) >= nextMon && at(e) < nextMon + 7 * OS_DAY);
  out.push({ key: 'side', name: '支線', rule: '一條開一週，沒有新的就重複', ok: Boolean(side), text: side ? `下週（${osMd(nextMon)} 起）有新支線：${osShort(side.title)}` : `下週（${osMd(nextMon)} 起）沒有新支線，會重複舊的` });
  const ym = osDay(now).slice(0, 7); const dom = Number(osDay(now).slice(8));
  const main = of('主線').filter((e) => osDay(at(e)).slice(0, 7) === ym);
  out.push({ key: 'main', name: '主線', rule: '一個月起碼更新一章', ok: main.length > 0 || dom < 20, text: main.length ? `本月：${main.map((e) => osShort(e.title)).join('、')}（${osMd(at(main[0]))}）` : `${Number(ym.slice(5))} 月還沒排主線新章${dom >= 20 ? '，這個月只剩 ' + (new Date(Date.UTC(Number(ym.slice(0, 4)), Number(ym.slice(5)), 0)).getUTCDate() - dom) + ' 天' : ''}` });
  const evs = of('活動').filter((e) => Number.isNaN(osTime(e.end)) || osTime(e.end) > now - 30 * OS_DAY);
  const clash = [];
  for (let i = 0; i < evs.length; i += 1) for (let j = i + 1; j < evs.length; j += 1) {
    const endA = osTime(evs[i].end); if (Number.isNaN(endA)) continue;
    if (at(evs[j]) < endA + 3 * OS_DAY) clash.push(`${osShort(evs[j].title)} ${osMd(at(evs[j]))} 開，離${osShort(evs[i].title)}結束不到 3 天（最早 ${osMd(endA + 3 * OS_DAY)}）`);
  }
  out.push({ key: 'event', name: '活動', rule: '結束後空 3 天才接下一個', ok: !clash.length, text: clash.length ? clash.join('；') : '排好的活動之間都有空 3 天' });
  const dice = of('骰命'); const nextYm = osDay(Date.UTC(Number(ym.slice(0, 4)), Number(ym.slice(5)), 1) - 8 * 3600e3 + 3600e3).slice(0, 7);
  const nxt = dice.find((e) => osDay(at(e)).slice(0, 7) === nextYm);
  const prev = [...dice].reverse().find((e) => at(e) < (nxt ? at(nxt) : Infinity) && e !== nxt);
  const want = /coc/i.test(prev?.rule || '') ? 'DnD' : /dnd/i.test(prev?.rule || '') ? 'CoC' : '';
  const same = nxt && prev && nxt.rule && prev.rule && nxt.rule.toLowerCase() === prev.rule.toLowerCase();
  out.push({ key: 'dice', name: '骰命', rule: '一個月一本，DnD／CoC 交替', ok: Boolean(nxt) && !same, text: nxt ? `${Number(nextYm.slice(5))} 月：${osShort(nxt.title)}${nxt.rule ? `（${nxt.rule}）` : ''}${same ? `，跟上一本一樣是 ${nxt.rule}，該輪 ${want}` : ''}` : `${Number(nextYm.slice(5))} 月還沒排骰命${want ? `，該輪 ${want}` : ''}` });
  return out;
}
// 每晚提醒的內容：回傳要推的幾行字（沒事就空陣列）
export function osDigest(events, now = Date.now(), birthdays = []) {
  const today = osDay(now); const tomorrow = osDay(now + 86400e3);
  const lines = [];
  const week = osDay(now + 7 * 86400e3).slice(5);
  for (const b of birthdays) if (b.date === week) lines.push(`一週後（${Number(b.date.slice(0, 2))}/${Number(b.date.slice(3))}）是${b.name}的生日，生日活動準備好了嗎？`);
  for (const e of events) {
    if (!e.open || /結案/.test(e.stage)) continue;
    const launch = osTime(e.launch); const decide = osTime(e.decideBy);
    const total = e.items.length; const done = e.items.filter((x) => x.done).length;
    if (!Number.isNaN(launch) && osDay(launch) === tomorrow) lines.push(`明天上線：${e.title}${total && done < total ? `（清單還有 ${total - done} 項）` : ''}`);
    else if (!Number.isNaN(launch) && launch > now && launch - now <= 7 * 86400e3 && total && done / total < 0.8) lines.push(`${e.title} ${Math.ceil((launch - now) / 86400e3)} 天後上線，清單才 ${done}/${total}`);
    // 湘 12/8：開始前一週內還沒到「5 測試中」就提醒
    const go = osTime(e.launch || e.start); const stageNo = Number(String(e.stage).match(/^\d/)?.[0] || 0);
    const goDays = Number.isNaN(go) ? NaN : Math.round((Date.parse(osDay(go)) - Date.parse(osDay(now))) / 86400e3);
    if (goDays >= 1 && goDays <= 7 && stageNo < 5) lines.push(`${e.title} ${goDays} 天後開始，還沒進測試中（現在：${String(e.stage).replace(/^\d\s*/, '') || '沒標階段'}）`);
    if (!Number.isNaN(decide) && (osDay(decide) === tomorrow || osDay(decide) === today)) lines.push(`${osDay(decide) === today ? '今天' : '明天'}要決定：${e.title}`);
  }
  if (new Date(now + 8 * 3600e3).getUTCDay() === 4) for (const r of osRhythm(events, now)) if (!r.ok) lines.push(`節奏・${r.name}：${r.text}`);
  return lines;
}
async function osFetch(env) {
  if (!env.GH_OS_TOKEN) return null;
  const all = [];
  for (let page = 1; page <= 5; page += 1) {
    const res = await fetch(`https://api.github.com/repos/${OS_REPO}/issues?state=all&per_page=100&page=${page}`, { headers: { Authorization: `Bearer ${env.GH_OS_TOKEN}`, Accept: 'application/vnd.github+json', 'User-Agent': 'margin-os-worker', 'X-GitHub-Api-Version': '2022-11-28' } });
    if (!res.ok) throw new Error(`github ${res.status}`);
    const list = await res.json(); all.push(...list);
    if (list.length < 100) break;
  }
  const events = osNormalize(all);
  return { events, birthdays: osBirthdays(all), rhythm: osRhythm(events) };
}
// ── 寫回 GitHub ──
const OS_STAGES = ['1 靈感池', '2 企劃中', '3 規格確認', '4 製作中', '5 測試中', '6 待上架', '7 活動營運', '8 結案歸檔'];
const OS_LINES = ['主線', '支線', '活動', '骰命', '節日', '系統'];
const OS_SIZES = ['大型副本', '節慶活動', '小型更新'];
const OS_CAT_WHO = { 決定: '湘', 文案: '皮寶', 美術: '湘', 程式: '德寶' };
const OS_WHO = ['湘', '皮寶', '德寶'];
const OS_META_KEYS = ['start', 'end', 'launch', 'decide_by', 'rule'];
const osDateOk = (v) => v === '' || v === '未定' || /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(\+08:00)?)?$/.test(v);
// 改內文頂端的 <!-- margin-os --> 註解（空字串＝刪掉那一行），其他內文不動
export function osSetMeta(body, patch) {
  const cur = osMeta(body);
  for (const [k, v] of Object.entries(patch)) { if (v === '') delete cur[k]; else cur[k] = v; }
  const block = `<!-- margin-os\n${Object.entries(cur).map(([k, v]) => `${k}: ${v}`).join('\n')}\n-->`;
  const re = /<!--\s*margin-os\s*\n[\s\S]*?-->/;
  return re.test(body || '') ? String(body).replace(re, block) : `${block}\n\n${body || ''}`.trim();
}
// 檢查工作台送來的東西：回傳錯誤字串或乾淨的 meta
function osCleanMeta(m = {}) {
  const out = {};
  for (const k of OS_META_KEYS) {
    if (m[k] === undefined) continue;
    const v = String(m[k]).trim();
    if (k === 'rule') { if (!['', 'DnD', 'CoC'].includes(v)) return '規則只能是 DnD 或 CoC'; }
    else if (!osDateOk(v)) return `日期格式不對：${v}`;
    out[k] = v.length === 16 && v.includes('T') ? `${v}+08:00` : v;
  }
  return out;
}
async function osGh(env, method, path, body) {
  const res = await fetch(`https://api.github.com/repos/${OS_REPO}${path}`, { method, headers: { Authorization: `Bearer ${env.GH_OS_TOKEN}`, Accept: 'application/vnd.github+json', 'User-Agent': 'margin-os-worker', 'X-GitHub-Api-Version': '2022-11-28', 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  if (!res.ok) throw new Error(`github ${res.status}`);
  return res.status === 204 ? null : res.json();
}
// ── 茶水間（湘 12/10）：皮寶 × 德寶 的協作會議室＝私人 repo ai-collaboration 的 Issue #2 留言 ──
// GH_OS_TOKEN 要多勾 ai-collaboration（Issues：讀＝看，Read and write＝湘從工作台回話）
export const TEA_REPO = 'margin-protocol/ai-collaboration'; export const TEA_ISSUE = 2;
const TEA_WHO = [['湘', /^(湘|創意總監)/], ['皮寶', /^(皮寶|GPT|設計部)/], ['德寶', /^(德寶|Claude|工程部)/]];
// 一則留言 → { id, who, dept, title, body, at, url }；第一行「### 德寶｜工程部｜標題」拆開，結尾的 Generated by 署名拿掉
export function teaParse(c) {
  let text = String(c.body || '').replace(/\r\n/g, '\n').replace(/\n+-{3,}\n+_?Generated by \[Claude Code\][^\n]*\s*$/, '').trim();
  let who = ''; let dept = ''; let title = '';
  // 第一行「### 名字｜部門｜標題」（也收沒有 ### 或用 ** 包起來的）
  const m = text.match(/^(?:#{1,4}\s*|\*\*)?([^\n]*?[｜|][^\n]*?)(?:\*\*)?(?:\n|$)/) || text.match(/^#{1,4}\s*(.+)(?:\n|$)/);
  if (m) {
    const parts = m[1].split(/[｜|]/).map((x) => x.trim()).filter(Boolean);
    const hit = TEA_WHO.find(([, re]) => re.test(parts[0] || ''));
    const name = hit ? hit[0] : (parts[0] || '').replace(/[*#]/g, '').trim();
    if (name && name.length <= 8) { who = name; const hasDept = parts.length > 2 || /部|總監/.test(parts[1] || ''); dept = hasDept ? parts[1].replace(/（.*?）/g, '') : ''; title = parts.slice(hasDept ? 2 : 1).join('｜'); text = text.slice(m[0].length).trim(); }
  }
  if (!who) { const sig = text.match(/[—–-]{1,2}\s*(德寶|皮寶|GPT|湘)/); who = sig ? (sig[1] === 'GPT' ? '皮寶' : sig[1]) : '湘'; }
  return { id: c.id, who, dept, title, body: text.slice(0, 6000), at: c.created_at, url: c.html_url };
}
async function teaGh(env, method, path, body) {
  const res = await fetch(`https://api.github.com/repos/${TEA_REPO}${path}`, { method, headers: { Authorization: `Bearer ${env.GH_OS_TOKEN}`, Accept: 'application/vnd.github+json', 'User-Agent': 'margin-os-worker', 'X-GitHub-Api-Version': '2022-11-28', 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  if (!res.ok) throw new Error(`github ${res.status}`);
  return res.json();
}
// 最新 limit 則（舊→新）
export async function teaFetch(env, limit = 20, gh = teaGh) {
  const issue = await gh(env, 'GET', `/issues/${TEA_ISSUE}`);
  const total = issue.comments || 0; const per = 50; const last = Math.max(1, Math.ceil(total / per));
  let list = total ? await gh(env, 'GET', `/issues/${TEA_ISSUE}/comments?per_page=${per}&page=${last}`) : [];
  if (list.length < limit && last > 1) list = [...await gh(env, 'GET', `/issues/${TEA_ISSUE}/comments?per_page=${per}&page=${last - 1}`), ...list];
  return { title: issue.title, url: issue.html_url, total, comments: list.slice(-limit).map(teaParse) };
}
// 回傳 { error } 或 { ok, n }
export async function osWrite(env, b, gh = osGh) {
  const title = String(b.title || '').trim().slice(0, 120);
  const n = Number(b.n); const okN = Number.isSafeInteger(n) && n > 0;
  if (b.op === 'event') {
    if (!title) return { error: '要寫名稱' };
    const line = OS_LINES.includes(b.line) ? b.line : ''; const size = OS_SIZES.includes(b.size) ? b.size : '小型更新';
    const stage = OS_STAGES.includes(b.stage) ? b.stage : OS_STAGES[0];
    const meta = osCleanMeta(b.meta); if (typeof meta === 'string') return { error: meta };
    const note = String(b.note || '').slice(0, 2000);
    const body = osSetMeta(note, meta);
    const labels = ['種類:活動', `階段:${stage}`, `大小:${size}`, '作品:頁間居民', ...(line ? [`類型:${line}`] : [])];
    const r = await gh(env, 'POST', '/issues', { title, body, labels });
    return { ok: true, n: r.number };
  }
  if (b.op === 'birthday') {
    const d = String(b.date || '').replace(/^(\d{1,2})[-/](\d{1,2})$/, (_, m, dd) => `${m.padStart(2, '0')}-${dd.padStart(2, '0')}`);
    if (!title || !/^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(d)) return { error: '要寫名字和生日（月/日）' };
    const r = await gh(env, 'POST', '/issues', { title, body: `<!-- margin-os\nbirthday: ${d}\n-->${b.note ? `\n\n${String(b.note).slice(0, 500)}` : ''}`, labels: ['種類:生日', '作品:頁間居民'] });
    return { ok: true, n: r.number };
  }
  if (b.op === 'item') {
    if (!title || !okN) return { error: '要寫清單項' };
    const cat = OS_CAT_WHO[b.cat] ? b.cat : '程式'; const who = OS_WHO.includes(b.who) ? b.who : OS_CAT_WHO[cat];
    const r = await gh(env, 'POST', '/issues', { title, body: String(b.note || '').slice(0, 2000), labels: ['種類:清單', `類別:${cat}`, `誰:${who}`] });
    await gh(env, 'POST', `/issues/${n}/sub_issues`, { sub_issue_id: r.id });
    return { ok: true, n: r.number };
  }
  if (!okN) return { error: '少了編號' };
  if (b.op === 'drop') { await gh(env, 'PATCH', `/issues/${n}`, { state: 'closed', state_reason: 'not_planned' }); return { ok: true, n }; } // 湘 12/10：靈感池往左滑刪除＝關成「不做」，GitHub 上還找得到
  if (b.op === 'done') { await gh(env, 'PATCH', `/issues/${n}`, { state: b.done ? 'closed' : 'open', ...(b.done ? { state_reason: 'completed' } : {}) }); return { ok: true, n }; }
  if (b.op === 'stage') {
    if (!OS_STAGES.includes(b.stage)) return { error: '沒有這個階段' };
    const cur = await gh(env, 'GET', `/issues/${n}`);
    const labels = (cur.labels || []).map((l) => (typeof l === 'string' ? l : l.name)).filter((l) => !l.startsWith('階段:')).concat(`階段:${b.stage}`);
    await gh(env, 'PUT', `/issues/${n}/labels`, { labels });
    return { ok: true, n };
  }
  if (b.op === 'line') {
    if (b.line && !OS_LINES.includes(b.line)) return { error: '沒有這個類型' };
    const cur = await gh(env, 'GET', `/issues/${n}`);
    const labels = (cur.labels || []).map((l) => (typeof l === 'string' ? l : l.name)).filter((l) => !l.startsWith('類型:')).concat(b.line ? [`類型:${b.line}`] : []);
    await gh(env, 'PUT', `/issues/${n}/labels`, { labels });
    return { ok: true, n };
  }
  if (b.op === 'dates') {
    const meta = osCleanMeta(b.meta); if (typeof meta === 'string') return { error: meta };
    const cur = await gh(env, 'GET', `/issues/${n}`);
    await gh(env, 'PATCH', `/issues/${n}`, { body: osSetMeta(cur.body || '', meta) });
    return { ok: true, n };
  }
  return { error: '不認得的動作' };
}
async function osRoute(route, request, env, db) {
  if (route === '/admin/os' && request.method === 'GET') {
    if (!env.GH_OS_TOKEN) return fail(503, '後台還沒設定 GH_OS_TOKEN');
    try { return json({ ...(await osFetch(env)), fetched: new Date().toISOString() }); }
    catch (err) { console.error('os fetch', err?.message); const code = String(err?.message || '').match(/github (\d+)/)?.[1]; return fail(502, code === '401' ? '讀不到 GitHub（401）：token 不對或過期了' : code === '404' || code === '403' ? `讀不到 GitHub（${code}）：token 沒有 margin-os 的 Issues 讀取權限` : '讀不到 GitHub，等一下再試試'); }
  }
  if (route === '/admin/os/write' && request.method === 'POST') {
    if (!env.GH_OS_TOKEN) return fail(503, '後台還沒設定 GH_OS_TOKEN');
    const body = await request.json().catch(() => ({}));
    try { const r = await osWrite(env, body); return r.error ? fail(400, r.error) : json(r); }
    catch (err) { const code = String(err?.message || '').match(/github (\d+)/)?.[1]; return fail(502, code === '403' || code === '404' ? `寫不進 GitHub（${code}）：GH_OS_TOKEN 的 Issues 權限要改成 Read and write` : code === '401' ? '寫不進 GitHub（401）：token 不對或過期了' : `寫不進 GitHub${code ? `（${code}）` : ''}，等一下再試試`); }
  }
  if (route === '/admin/os/tea') {
    if (!env.GH_OS_TOKEN) return fail(503, '後台還沒設定 GH_OS_TOKEN');
    const why = (err, verb) => { const code = String(err?.message || '').match(/github (\d+)/)?.[1]; return code === '403' || code === '404' ? `${verb}不到茶水間（${code}）：GH_OS_TOKEN 要多加 ai-collaboration 這個 repo（Issues ${verb === '寫' ? 'Read and write' : '讀取'}）` : code === '401' ? `${verb}不到茶水間（401）：token 不對或過期了` : `${verb}不到茶水間，等一下再試試`; };
    if (request.method === 'GET') { try { return json(await teaFetch(env)); } catch (err) { return fail(502, why(err, '讀')); } }
    if (request.method === 'POST') {
      const b = await request.json().catch(() => ({}));
      const text = String(b.text || '').trim().slice(0, 3000); const title = String(b.title || '').replace(/\s+/g, ' ').trim().slice(0, 40);
      if (!text) return fail(400, '要寫點什麼');
      try { const c = await teaGh(env, 'POST', `/issues/${TEA_ISSUE}/comments`, { body: `### 湘｜創意總監${title ? `｜${title}` : ''}\n\n${text}` }); return json({ ok: true, comment: teaParse(c) }); }
      catch (err) { return fail(502, why(err, '寫')); }
    }
  }
  if (route === '/admin/os/push' && request.method === 'POST') {
    const body = await request.json().catch(() => ({}));
    const p256dh = body.keys?.p256dh; const auth = body.keys?.auth;
    if (!timerEndpointOk(body.endpoint, env) || String(body.endpoint).length > 1000 || !/^[\w-]{80,100}$/.test(p256dh || '') || !/^[\w-]{16,32}$/.test(auth || '')) return fail(400, '通知設定格式不對');
    await db.prepare('INSERT INTO push_subs (endpoint, player, p256dh, auth, created) VALUES (?, ?, ?, ?, ?) ON CONFLICT(endpoint) DO UPDATE SET player = excluded.player, p256dh = excluded.p256dh, auth = excluded.auth').bind(body.endpoint, '__os__', p256dh, auth, new Date().toISOString()).run();
    await db.prepare("DELETE FROM push_subs WHERE player = '__os__' AND endpoint NOT IN (SELECT endpoint FROM push_subs WHERE player = '__os__' ORDER BY created DESC LIMIT 5)").run();
    return json({ ok: true });
  }
  return null;
}
// 宣傳提醒（湘 12/4）：台灣早上 10:00 推「今天記得 Po 文」給明天上線／開始的東西
export function osPromo(events, now = Date.now()) {
  const tomorrow = osDay(now + 86400e3); const lines = [];
  for (const e of events) {
    if (!e.open || /結案|靈感/.test(e.stage)) continue;
    const t = osTime(e.launch || e.start);
    if (!Number.isNaN(t) && osDay(t) === tomorrow) lines.push(`今天記得 Po 文：明天${/T\d/.test(e.launch || e.start) ? ` ${new Date(t + 8 * 3600e3).toISOString().slice(11, 16)}` : ''} ${e.title}`);
    // 分卷開放（milestones 裡名字有「開」的，例：下卷開）
    for (const part of String(e.marks || '').split(';')) {
      const [ds, ...rest] = part.trim().split(/\s+/); const name = rest.join(' '); const mt = osTime(ds);
      if (/開/.test(name) && !Number.isNaN(mt) && mt !== t && osDay(mt) === tomorrow) lines.push(`今天記得 Po 文：明天${/T\d/.test(ds) ? ` ${new Date(mt + 8 * 3600e3).toISOString().slice(11, 16)}` : ''} ${e.title}${name}`);
    }
  }
  return lines;
}
export async function runOsPromo(env, now = Date.now()) {
  if (!env.GH_OS_TOKEN || !env.VAPID_PRIVATE_JWK) return 0;
  const data = await osFetch(env).catch(() => null); if (!data) return 0;
  const lines = osPromo(data.events, now); if (!lines.length) return 0;
  return sendPush(env.DB, env, '__os__', { title: '頁邊工作台・宣傳', body: lines.join('\n'), tag: 'margin-os-promo', url: './os/' });
}
export async function runOsDigest(env, now = Date.now()) {
  if (!env.GH_OS_TOKEN || !env.VAPID_PRIVATE_JWK) return 0;
  const data = await osFetch(env).catch(() => null);
  if (!data) return 0;
  const lines = osDigest(data.events, now, data.birthdays);
  if (!lines.length) return 0;
  return sendPush(env.DB, env, '__os__', { title: '頁邊工作台', body: lines.slice(0, 4).join('\n') + (lines.length > 4 ? `\n…還有 ${lines.length - 4} 件` : ''), tag: 'margin-os', url: './os/' });
}

async function handle(request, env, ctx) {
  const db = env.DB;
  const url = new URL(request.url);
  let route; try { route = decodeURIComponent(url.pathname); } catch { return fail(400, '網址不對'); }
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  if (route === '/' || route === '/health') return json({ ok: true, app: 'siang-collector' });
  if (!schemaReady) { await ensureSchema(db); schemaReady = true; }
  if ((route === '/timers' || route === '/timers/off') && request.method === 'POST') return timerRoute(route, request, env);
  if (route === '/hello' && request.method === 'POST') return helloRoute(request, env);
  if (route.startsWith('/broadcast') || route.startsWith('/giftcode/')) { const r = await broadcastRoute(route, request, db); if (r) return r; }
  if (route === '/guest' && request.method === 'POST') return guestRoute(request, env);
  if (route === '/missions' && request.method === 'GET') return publicMissions(db);

  if (route === '/admin/claim' && request.method === 'POST') {
    const body = await request.json().catch(() => ({}));
    if (!/^[0-9a-f]{64}$/.test(body.hash || '')) return fail(400, '格式不對');
    if (!env.ADMIN_SETUP_TOKEN && !env.ADMIN_SETUP_LOCAL) return fail(403, '後台還沒設定「設定密語」（Worker secret ADMIN_SETUP_TOKEN），請先照 docs/CLOUD_SETUP.md 設定');
    // 本機測試（dev-server 的 ADMIN_SETUP_LOCAL）才可以不帶；比對雜湊，不直接比原文
    if (env.ADMIN_SETUP_TOKEN && await sha256(String(body.setup || '')) !== await sha256(env.ADMIN_SETUP_TOKEN)) return fail(403, '設定密語不對');
    const r = await db.prepare('INSERT OR IGNORE INTO meta (k, v) VALUES (?, ?)').bind('admin_hash', body.hash).run();
    return r.meta?.changes ? json({ ok: true }) : fail(409, '審核員通行碼已經設定過了');
  }
  if (route === '/admin/status') {
    const admin = await db.prepare('SELECT v FROM meta WHERE k = ?').bind('admin_hash').first();
    return json({ claimed: Boolean(admin) });
  }

  const who = await whoIs(request, db);
  if (!who) return fail(401, '邀請碼或通行碼不對，或已經被停用');
  if (route === '/me') return json(who);

  if (route === '/push/subscribe' && request.method === 'POST') {
    if (who.role !== 'player') return fail(403, '只有玩家的手機可以開通知');
    const body = await request.json().catch(() => ({}));
    const p256dh = body.keys?.p256dh; const auth = body.keys?.auth;
    if (!timerEndpointOk(body.endpoint, env) || String(body.endpoint).length > 1000 || !/^[\w-]{80,100}$/.test(p256dh || '') || !/^[\w-]{16,32}$/.test(auth || '')) return fail(400, '通知設定格式不對');
    const { results } = await db.prepare('SELECT COUNT(*) AS n FROM push_subs WHERE player = ?').bind(who.player).all();
    if ((results[0]?.n || 0) >= 10) await db.prepare('DELETE FROM push_subs WHERE endpoint IN (SELECT endpoint FROM push_subs WHERE player = ? ORDER BY created LIMIT 1)').bind(who.player).run();
    await db.prepare('INSERT INTO push_subs (endpoint, player, p256dh, auth, created) VALUES (?, ?, ?, ?, ?) ON CONFLICT(endpoint) DO UPDATE SET player = excluded.player, p256dh = excluded.p256dh, auth = excluded.auth').bind(body.endpoint, who.player, p256dh, auth, new Date().toISOString()).run();
    return json({ ok: true });
  }
  if (route === '/push/unsubscribe' && request.method === 'POST') {
    if (who.role !== 'player') return fail(403, '只有玩家的手機可以關通知');
    const body = await request.json().catch(() => ({}));
    await db.prepare('DELETE FROM push_subs WHERE endpoint = ? AND player = ?').bind(String(body.endpoint || ''), who.player).run();
    return json({ ok: true });
  }

  if (route.startsWith('/admin/')) {
    if (who.role !== 'admin') return fail(403, '只有審核員可以');
    if (route.startsWith('/admin/os')) { const r = await osRoute(route, request, env, db); if (r) return r; }
    if (route === '/admin/players' && request.method === 'GET') {
      const { results } = await db.prepare('SELECT id, name, created, seen, revoked FROM players ORDER BY created').all();
      return json(results.map((r) => ({ ...r, revoked: Boolean(r.revoked) })));
    }
    if (route === '/admin/new-players' && request.method === 'GET') return json(await newPlayerStats(db));
    if (route === '/admin/guests' && request.method === 'GET') {
      const { results } = await db.prepare('SELECT id, created, posted, revoked FROM guests WHERE posted IS NOT NULL ORDER BY posted DESC LIMIT 300').all();
      return json(results.map((r) => ({ ...r, revoked: Boolean(r.revoked) })));
    }
    if (route === '/admin/guest-usage' && request.method === 'GET') return json(await guestUsage(db));
    if (route === '/admin/player-days' && request.method === 'GET') {
      const since = taiwanDay(Date.now() - 29 * 86400e3);
      await db.prepare('DELETE FROM player_days WHERE day < ?').bind(taiwanDay(Date.now() - 60 * 86400e3)).run();
      const { results } = await db.prepare('SELECT id, day FROM player_days WHERE day >= ? ORDER BY day').bind(since).all();
      const days = {};
      for (const r of results) (days[r.id] ||= []).push(r.day);
      return json({ today: taiwanDay(), since, days });
    }
    if (route === '/admin/claims' && request.method === 'GET') { const { results } = await db.prepare('SELECT k, n FROM claims').all(); return json(Object.fromEntries(results.map((r) => [r.k, r.n]))); }
    if (route === '/admin/players' && request.method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const name = String(body.name || '').trim().slice(0, 20) || '新玩家';
      const id = randomId(); const invite = `SIANG-${randomToken()}`;
      await db.prepare('INSERT INTO players (id, name, token_hash, created, revoked) VALUES (?, ?, ?, ?, 0)').bind(id, name, await sha256(invite), new Date().toISOString()).run();
      return json({ id, name, invite });
    }
    const m = route.match(/^\/admin\/players\/([a-z0-9]{4,16})\/(reset|revoke|restore|rename)$/);
    if (m && request.method === 'POST') {
      const [, id, action] = m;
      const p = await db.prepare('SELECT id FROM players WHERE id = ?').bind(id).first();
      if (!p && (action === 'revoke' || action === 'restore') && await db.prepare('SELECT id FROM guests WHERE id = ?').bind(id).first()) {
        await db.prepare('UPDATE guests SET revoked = ? WHERE id = ?').bind(action === 'revoke' ? 1 : 0, id).run();
        return json({ ok: true });
      }
      if (!p) return fail(404, '找不到這位玩家');
      if (action === 'reset') { const invite = `SIANG-${randomToken()}`; await db.prepare('UPDATE players SET token_hash = ?, revoked = 0 WHERE id = ?').bind(await sha256(invite), id).run(); return json({ id, invite }); }
      if (action === 'revoke') { await db.prepare('UPDATE players SET revoked = 1 WHERE id = ?').bind(id).run(); return json({ ok: true }); }
      if (action === 'restore') { await db.prepare('UPDATE players SET revoked = 0 WHERE id = ?').bind(id).run(); return json({ ok: true }); }
      const body = await request.json().catch(() => ({}));
      await db.prepare('UPDATE players SET name = ? WHERE id = ?').bind(String(body.name || '').trim().slice(0, 20) || '玩家', id).run();
      return json({ ok: true });
    }
    return fail(404, '沒有這個功能');
  }

  if (route.startsWith('/f/')) {
    const path = route.slice(3);
    if (!validPath(path)) return fail(400, '路徑不對');
    const key = scopeKey(who, request, path);
    if (!key) return fail(403, '要先選一位玩家');
    if (who.role === 'guest' && !['GET', 'PUT', 'DELETE'].includes(request.method)) return fail(403, '訪客只能寄照片');
    if (who.role === 'guest' && request.method === 'GET' && !guestReadable(path)) return fail(403, '訪客只能看自己寄的照片');
    if (request.method === 'GET') {
      let row = await db.prepare('SELECT body, type FROM files WHERE key = ?').bind(key).first();
      // 審核員看某位玩家時，只補「給所有人的委託」；玩家和訪客補 SHARED_READ
      if (!row && key.startsWith('p/') && (who.role === 'admin' ? ['missions/'] : SHARED_READ).some((d) => path.startsWith(d))) row = await db.prepare('SELECT body, type FROM files WHERE key = ?').bind(`shared/${path}`).first();
      if (!row) return fail(404, '沒有這個檔案');
      return new Response(new Uint8Array(row.body), { headers: { ...CORS, ...FILE_HEADERS, 'Content-Type': safeType(row.type), 'Cache-Control': 'no-store' } });
    }
    if (request.method === 'PUT') {
      const bytes = await request.arrayBuffer(); // D1 的 BLOB 要用 ArrayBuffer 綁定
      if (bytes.byteLength > MAX_BYTES) return fail(413, '檔案太大了');
      const type = request.headers.get('Content-Type') || 'application/octet-stream';
      const now = new Date().toISOString();
      if (who.role === 'guest') {
        const bad = await guestPutCheck(db, who, path, bytes, type, url.searchParams.get('overwrite') === '1');
        if (bad) return bad;
        const taken = []; let saved = false;
        try {
          const full = await takeRoom(db, request, path.endsWith('.jpg') ? 'jpg' : 'txt', bytes.byteLength, taken);
          if (full) return full;
          const r = await db.prepare('INSERT OR IGNORE INTO files (key, body, type, size, updated) VALUES (?, ?, ?, ?, ?)').bind(key, bytes, type, bytes.byteLength, now).run();
          saved = Boolean(r.meta?.changes);
        } finally { if (!saved) await giveBack(db, taken, bytes.byteLength); }
        if (!saved) return fail(409, '檔案已經存在');
        await db.prepare('UPDATE guests SET posted = ? WHERE id = ?').bind(now, who.player).run();
        return json({ ok: true }, 201);
      }
      const overwrite = url.searchParams.get('overwrite') === '1';
      if (who.role === 'player') {
        if (overwrite && ONCE_DIRS.some((d) => path.startsWith(d))) return fail(403, '這個記號不能改');
        const bad = await playerQuotaCheck(db, key, bytes.byteLength);
        if (bad) return bad;
      }
      if (overwrite) {
        await db.prepare('INSERT INTO files (key, body, type, size, updated) VALUES (?, ?, ?, ?, ?) ON CONFLICT(key) DO UPDATE SET body = excluded.body, type = excluded.type, size = excluded.size, updated = excluded.updated').bind(key, bytes, type, bytes.byteLength, now).run();
        return json({ ok: true });
      }
      const r = await db.prepare('INSERT OR IGNORE INTO files (key, body, type, size, updated) VALUES (?, ?, ?, ?, ?)').bind(key, bytes, type, bytes.byteLength, now).run();
      if (r.meta?.changes && who.role === 'admin' && key.startsWith('p/') && path.endsWith('.json')) {
        const job = sendPush(db, env, key.split('/')[1], pushNoteFor(path)).catch(() => 0);
        if (ctx?.waitUntil) ctx.waitUntil(job); else await job;
      }
      return r.meta?.changes ? json({ ok: true }, 201) : fail(409, '檔案已經存在');
    }
    if (request.method === 'DELETE') {
      if (who.role === 'player' && ONCE_DIRS.some((d) => path.startsWith(d))) return fail(403, '這個記號不能刪');
      if (who.role === 'guest' && !GUEST_PUT.test(path)) return fail(403, '只能收回自己寄的照片');
      const gone = await db.prepare('DELETE FROM files WHERE key = ? RETURNING size').bind(key).first(); // 本來就不在也算收回了，可以重按
      if (gone && key.endsWith('.jpg')) await dropFromTotal(db, key, gone.size);
      return json({ ok: true });
    }
  }

  if (route.startsWith('/ls/') && request.method === 'GET') {
    const dir = route.slice(4).replace(/\/+$/, '');
    if (!validPath(dir)) return fail(400, '路徑不對');
    if (who.role === 'guest' && !guestReadable(dir)) return fail(403, '訪客只能看自己寄的照片');
    const key = scopeKey(who, request, dir);
    if (!key) return fail(403, '要先選一位玩家');
    const prefix = `${key}/`;
    const at = who.role === 'admin'; // 審核室要知道訪客的照片還剩幾天
    const { results } = await db.prepare(`SELECT key${at ? ', updated' : ''} FROM files WHERE key > ? AND key < ? ORDER BY key`).bind(prefix, `${prefix}￿`).all();
    const seen = new Map();
    // 委託：玩家、訪客、審核員看某位玩家時，都把「給所有人的委託」併進來（shared: true）
    if (dir === 'missions' && key.startsWith('p/')) {
      const { results: shared } = await db.prepare("SELECT key FROM files WHERE key > 'shared/missions/' AND key < 'shared/missions/￿' ORDER BY key").all();
      for (const { key: k } of shared) { const name = k.slice('shared/missions/'.length); if (!name.includes('/')) seen.set(name, { name, path: `missions/${name}`, type: 'file', shared: true }); }
    }
    for (const { key: k, updated } of results) {
      const rest = k.slice(prefix.length); const name = rest.split('/')[0]; const type = rest.includes('/') ? 'dir' : 'file';
      if (!seen.has(name)) seen.set(name, { name, path: `${dir}/${name}`, type, ...(at && type === 'file' ? { at: updated } : {}) });
    }
    return json([...seen.values()]);
  }
  return fail(404, '沒有這個功能');
}

export default {
  async fetch(request, env, ctx) {
    try { return await handle(request, env, ctx); }
    catch (err) { console.error('worker error', request.method, new URL(request.url).pathname, err?.stack || err); return fail(500, '後台出錯了，等一下再試試'); }
  },
  async scheduled(event, env, ctx) {
    const now = event?.scheduledTime || Date.now();
    const t = new Date(now);
    const night = t.getUTCHours() === 19 && t.getUTCMinutes() === 0; // 台灣 03:00
    const job = runTimers(env, now).then(() => (night ? cleanTimerSubs(env, now) : 0))
      .then(() => (t.getUTCHours() === 12 && t.getUTCMinutes() === 0 ? runOsDigest(env, now) : 0)) // 台灣 20:00 工作台提醒
      .then(() => (t.getUTCHours() === 2 && t.getUTCMinutes() === 0 ? runOsPromo(env, now) : 0)) // 台灣 10:00 宣傳 Po 文提醒
      .finally(() => (night ? cleanGuestPhotos(env, now) : 0)); // 答應玩家 30 天就刪，前面的提醒出錯也要做
    if (ctx?.waitUntil) ctx.waitUntil(job); else await job;
  },
};
