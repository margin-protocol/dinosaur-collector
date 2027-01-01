// 換版只重抓有變的檔案（sw.js，12/23）：在 Node 裡用假的快取和假的伺服器跑真正的 sw.js。
// 要守住的事：沒變的檔案不重新下載；有變的一定拿到新的；有一點不確定就整包重抓，不能給舊的。
import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs'; import vm from 'node:vm'; import { createHash } from 'node:crypto';
const SW = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
const sha = (s) => createHash('sha1').update(`blob ${Buffer.byteLength(s)}\0${s}`).digest('hex');

// 一個網站：files 是現在線上的內容；host 決定 ETag 的樣子（Cloudflare 跟著內容走，GitHub Pages 每次部署全部都換）
function world(origin, files) {
  const github = origin.includes('.github.io'), W = { files, deploy: 1, log: [], offline: false, api: 'ok', cache: new Map() };
  const etag = (path) => (github ? `W/"${(0x6b000000 + W.deploy).toString(16)}-${Buffer.byteLength(files[path]).toString(16)}"` : `"${sha(files[path])}"`);
  const strip = (url) => { const u = new URL(url); return u.origin + u.pathname; };
  W.opens = 0;
  const caches = { open: async () => {
    W.opens++;
    if (W.failOpen) throw new Error('cache unavailable');
    return {
    match: async (req, o = {}) => { const url = new URL(req.url || req, origin).href; const hit = W.cache.get(url) || (o.ignoreSearch ? [...W.cache].find(([k]) => strip(k) === strip(url))?.[1] : null); return hit?.clone(); },
    put: async (req, res) => { W.cache.set(new URL(req.url || req, origin).href, res); },
    delete: async (req, o = {}) => { const url = new URL(req.url || req, origin).href; for (const k of [...W.cache.keys()]) if (k === url || (o.ignoreSearch && strip(k) === strip(url))) W.cache.delete(k); },
    keys: async () => [...W.cache.keys()].map((url) => ({ url })) }; }, keys: async () => [], delete: async () => {} };
  const basic = (r) => { Object.defineProperty(r, 'type', { value: 'basic', configurable: true }); r.clone = () => basic(Response.prototype.clone.call(r)); return r; }; // 同網站的回應，複製出來的也是
  const reply = (body, status, headers) => basic(new Response(status === 304 ? null : body, { status, headers }));
  const fetch = async (url, o = {}) => {
    if (W.offline) throw new TypeError('offline');
    if (W.headError && o.method === 'HEAD') return new Response(null, {status: 503});
    if (W.transient && o.method !== 'HEAD') { W.transient--; return new Response(null, {status: 503}); }
    const u = new URL(url), base = new URL(origin).pathname, tag = o.headers?.['If-None-Match'];
    if (u.host === 'api.github.com') {
      W.log.push(`api ${u.pathname.split('/trees/')[1]}`); if (W.api !== 'ok') return new Response('{}', { status: 403 });
      const ref = u.pathname.split('/trees/')[1], src = W.api_files || files, dir = (d) => Object.keys(src).filter((f) => f.startsWith(`${d}/`)).map((f) => ({ path: f.slice(d.length + 1), sha: sha(src[f]) }));
      return new Response(JSON.stringify({ tree: ref === 'main' ? [{ path: 'changelog.json', size: Buffer.byteLength(src['changelog.json']), sha: 'x' }, { path: 'js', sha: 'JS' }, { path: 'css', sha: 'CSS' }] : dir(ref.toLowerCase()) }));
    }
    const path = u.pathname.slice(base.length) || 'index.html'; if (!(path in files)) return reply('', 404, {});
    const same = tag === etag(path); W.log.push(`${o.method || 'GET'} ${path} ${same ? 304 : 200}`);
    if (W.hold === path) {
      const previous = files[path]; W.hold = null;
      await new Promise(done => { W.release = done; });
      return reply(previous, 200, { 'content-type': 'text/javascript' });
    }
    return reply(o.method === 'HEAD' ? null : files[path], same ? 304 : 200, { etag: etag(path), date: new Date().toUTCString(), 'content-type': path.endsWith('.html') ? 'text/html' : 'text/plain' });
  };
  // 開一個新的 Service Worker（系統隨時會關掉它，記憶體裡的東西都會不見，只剩快取）
  W.wake = () => { const on = {}, late = []; vm.runInNewContext(SW, { self: { location: new URL(origin), registration: { scope: origin }, addEventListener: (k, f) => { on[k] = f; }, skipWaiting() {}, clients: { claim: async () => {} } }, caches, fetch, Response, Headers, URL, TextEncoder, crypto: globalThis.crypto, AbortSignal, setTimeout: (f) => setTimeout(f, 0), Date, console });
    W.get = async (path, mode = 'no-cors') => { let out = null; on.fetch({ resultingClientId: W.tab, clientId: W.tab, request: { method: 'GET', url: new URL(path, origin).href, mode, headers: new Headers() }, respondWith: (p) => { out = p; }, waitUntil: (p) => late.push(p) }); if (out === null) return 'bypass'; const r = await out, text = r.status === 0 || r.type === 'error' ? null : await r.clone().text(); return text; };
    W.tell = async (data) => { on.message({ data, waitUntil: (p) => late.push(p) }); await Promise.all(late.splice(0)); };
    W.settle = async () => { while (late.length) await Promise.all(late.splice(0)); }; };
  W.open = async () => { W.log.length = 0; W.wake(); await W.get('./', 'navigate'); const got = {}; for (const f of Object.keys(files).filter((x) => /\.(js|css)$/.test(x))) got[f] = await W.get(f); await W.settle(); return got; };
  W.full = () => W.log.filter((l) => /\.(js|css) 200$/.test(l)).map((l) => l.split(' ')[1]).sort();
  W.push = (change) => { W.deploy += 1; Object.assign(files, change, { 'changelog.json': `[{"version":"${W.deploy}"},${files['changelog.json'].slice(1)}` }); };
  return W;
}
const site = () => ({ 'index.html': '<html>', 'changelog.json': '[{"version":"1"}]', 'art-refresh.json': '{"files":[]}', 'js/a.js': 'a1', 'js/b.js': 'b1', 'css/c.css': 'c1' });
const live = (W, got) => { for (const [f, text] of Object.entries(got)) assert.equal(text, W.files[f], `${f} 要是線上這一版`); };

for (const origin of ['https://betweenthepages.pages.dev/', 'https://margin-protocol.github.io/dinosaur-collector/']) {
  const W = world(origin, site()), name = new URL(origin).host;
  live(W, await W.open()); assert.equal(W.full().length, 3, `${name}：第一次全部要抓`);
  live(W, await W.open()); assert.deepEqual(W.log, ['GET index.html 200', 'HEAD changelog.json 200'], `${name}：沒改版只有兩個請求`);
  W.push({ 'js/a.js': 'a2' }); live(W, await W.open()); assert.deepEqual(W.full(), ['js/a.js'], `${name}：改版只重抓有變的`);
  live(W, await W.open()); assert.equal(W.log.length, 2, `${name}：再開一次又只有兩個請求`);
  // 換版後抓到一半 Service Worker 被系統關掉：剩下的檔案還是要確認過才能用
  W.push({ 'js/b.js': 'b2', 'css/c.css': 'c2' }); W.log.length = 0; W.wake(); await W.get('./', 'navigate'); await W.get('js/a.js'); W.wake(); live(W, { 'js/b.js': await W.get('js/b.js'), 'css/c.css': await W.get('css/c.css'), 'js/a.js': await W.get('js/a.js') });
  // 連不到網路：沒改版就用手上的
  await W.open(); W.offline = true; live(W, await W.open()); W.offline = false;
  // 換版後正要抓檔案時斷線：寧可載入失敗（開機守門員會處理），也不能拿舊的混進來
  W.push({ 'js/a.js': 'a3' }); W.wake(); await W.get('./', 'navigate'); W.offline = true; assert.notEqual(await W.get('js/a.js'), 'a2', `${name}：不能給舊的 a.js`); W.offline = false; live(W, await W.open());
}

// 一次啟動只開一次快取。暫時無法開啟不能把被拒絕的 Promise 留到下次。
{
  const W = world('https://betweenthepages.pages.dev/', site());
  W.wake();
  W.failOpen = true;
  await assert.rejects(W.get('./', 'navigate'), /cache unavailable/);
  W.failOpen = false;
  assert.equal(await W.get('./', 'navigate'), '<html>');
  await Promise.all(['js/a.js', 'js/b.js', 'css/c.css'].map(f => W.get(f)));
  await W.settle();
  assert.equal(W.opens, 2, '失敗一次，之後共用同一次成功開啟的 Cache');
}

// GitHub 問不到、或 GitHub 上已經比線上新：整包重抓
{
  const W = world('https://margin-protocol.github.io/dinosaur-collector/', site()); await W.open();
  W.api = 'limited'; W.push({ 'js/a.js': 'a2' }); live(W, await W.open()); assert.equal(W.full().length, 3, '被限流就全部重抓');
  W.api = 'ok'; W.api_files = { ...W.files, 'changelog.json': '[{"version":"還沒部署的下一版"}]' }; W.push({ 'js/b.js': 'b2' }); live(W, await W.open()); assert.equal(W.full().length, 3, '版本對不上就全部重抓');
}
// 第一次來：遊戲開好後把清單交給 Service Worker；第二次開每個檔案都要先確認過才用
{
  const W = world('https://betweenthepages.pages.dev/', site()); W.wake(); const urls = ['js/a.js', 'js/b.js', 'css/c.css', 'changelog.json'].map((f) => new URL(f, 'https://betweenthepages.pages.dev/').href);
  await W.tell({ type: 'keep-loaded', urls: [...urls, 'https://example.com/x.js'] }); assert.equal(W.cache.size, 3, '只收自己網站的程式檔，更新紀錄不收');
  W.push({ 'js/b.js': 'b2' }); live(W, await W.open()); assert.deepEqual(W.full(), ['js/b.js'], '第二次開只抓第一次之後改過的');
}
// 圖片和字型：快取優先，超過一天才在背景問一次；沒變就不重新下載
{
  const W = world('https://betweenthepages.pages.dev/', { ...site(), 'assets/x.webp': 'img', 'assets/fonts/y.woff2': 'font' }); await W.open(); await W.get('assets/x.webp'); await W.get('assets/fonts/y.woff2');
  W.push({}); await W.open(); W.log.length = 0; assert.equal(await W.get('assets/x.webp'), 'img'); assert.equal(await W.get('assets/fonts/y.woff2'), 'font'); assert.deepEqual(W.log, [], '換版不清圖片和字型');
  const key = 'https://betweenthepages.pages.dev/assets/x.webp', old = W.cache.get(key); old.headers.set('date', new Date(Date.now() - 2 * 864e5).toUTCString()); assert.equal(await W.get('assets/x.webp'), 'img'); await W.settle(); assert.deepEqual(W.log, ['GET assets/x.webp 304']);
  W.log.length = 0; await W.get('assets/x.webp'); await W.settle(); assert.deepEqual(W.log, [], '問過就算今天的');
}
// 非公開路徑、帶認證參數的網址不接手，首訪交接清單也不能跳過這一關。
{
  const siteURL = 'https://betweenthepages.pages.dev/';
  const W = world(siteURL, site());
  const privatePaths = ['api/player.json', 'js/a.js?token=example', 'admin/index.html', 'account/save.js', 'changelog.json'];
  W.wake();
  for (const path of privatePaths) assert.equal(await W.get(path), 'bypass', path);
  assert.equal(await W.get('os/', 'navigate'), 'bypass');
  await W.tell({type:'keep-loaded', urls:privatePaths.map(p => siteURL + p)});
  assert.equal(W.cache.size, 0);
  await W.get('?invite=private', 'navigate');
  assert.ok(![...W.cache.keys()].some(k => k.includes('invite')));
  W.transient = 1;
  assert.equal(await W.get('js/a.js'), 'a1');
  assert.equal(W.transient, 0);
  await W.settle();
  W.push({'index.html': '<html>new', 'js/a.js': 'a2'});
  W.headError = true;
  assert.equal(await W.get('./','navigate'), '<html>');
  assert.equal(await W.get('js/a.js'), 'a1');
  W.files['js/lazy.js'] = 'later-v2';
  assert.equal(await W.get('js/lazy.js'), null, '無法核對版本時，舊頁不能混入新版的延遲模組');
  W.headError = false;
  W.wake();
  assert.equal(await W.get('js/lazy.js'), null, 'Worker 被回收後也要先確認版本');
  assert.equal(await W.get('js/a.js'), 'a1', '延遲載入不能擅自替仍開著的頁面換版');
  live(W, await W.open());
}
// 舊分頁慢速載入中的模組，在另一分頁換版後才回來，不能覆蓋新程式。
{
  const W = world('https://betweenthepages.pages.dev/', site());
  await W.open();
  W.files['js/late.js'] = 'v1'; W.hold = 'js/late.js';
  const late = W.get('js/late.js');
  while (!W.release) await new Promise(done => setTimeout(done, 1));
  W.push({ 'js/late.js': 'v2' });
  await W.get('./', 'navigate');
  assert.equal(await W.get('js/late.js'), 'v2');
  W.release();
  assert.equal(await late, null);
  await W.settle();
  assert.equal(await W.get('js/late.js'), 'v2');
}
// 一個仍留在首頁的舊分頁不能在另一分頁換版後才開始讀取新的劇情。
{
  const W = world('https://betweenthepages.pages.dev/', site());
  W.tab = 'earlier';
  await W.open();
  W.push({ 'js/a.js': 'a2', 'js/late.js': 'new' });
  W.tab = 'later';
  await W.get('./', 'navigate');
  assert.equal(await W.get('js/late.js'), 'new');
  await W.settle();
  W.tab = 'earlier';
  assert.equal(await W.get('js/late.js'), null);
  await W.get('./', 'navigate');
  assert.equal(await W.get('js/late.js'), 'new');
}
// 表情設定跟著程式版本核對，表情圖跟著自己的內容指紋，換版不能把舊眼睛貼到新版立繪。
{
  const json = 'assets/rigs/001/rig.json', eye = 'assets/rigs/001/eyes_joy.webp';
  const W = world('https://betweenthepages.pages.dev/', {...site(), [json]:'v1', [eye]:'smile'});
  await W.open();
  assert.equal(await W.get(json), 'v1');
  assert.equal(await W.get(eye+'?2e666bf5'), 'smile');
  await W.settle();
  W.log.length = 0;
  await W.get(json); await W.get(eye+'?2e666bf5');
  assert.deepEqual(W.log, []);
  W.push({[json]:'v2', [eye]:'laugh'});
  await W.open();
  assert.equal(await W.get(json),'v2');
  assert.equal(await W.get(eye+'?abc45678'), 'laugh');
}
console.log('sw update: only changed files are fetched again, uncertain means refetch everything PASS');
