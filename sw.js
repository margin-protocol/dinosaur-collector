// 讓遊戲加入主畫面後可以離線開啟。
// 11/28 改版（玩家被 GitHub Pages「Rate limit exceeded」擋住）：
// 以前每開一次遊戲，一百多個 js/css 都要跟伺服器確認一次、每張圖也在背景再抓一次，一次就四百多個請求。
// 現在：
// - 開遊戲（頁面本身）一律拿最新的；同時用一個 HEAD 看 changelog.json 有沒有變（每次推送都會加一筆），
//   有變才換新的 js/css/資料，接下來載入的就是新版。沒變就沿用已快取的程式。頁面自己的更新監視器另有一個 HEAD。
// - 圖片和字型（assets/ 底下）快取優先，超過一天才在背景重抓一次。
// - changelog.json、sw.js 和其他網站（雲端存檔、天氣）不經過這裡。
// 12/23 換版只重抓有變的檔案：一天會推好幾次，以前每次換版都把兩百個程式檔全部重抓（約 1.8 MB），慢速網路要等將近十秒。
// - Cloudflare Pages：ETag 跟著檔案內容走。先記成「還沒確認」，用到的時候帶著 ETag 去問，伺服器回 304（沒變）就用手上這份。
// - GitHub Pages：每次推送所有檔案的 ETag 都會換，問不出來。改拿 GitHub 上這一版每個檔案的指紋來比，一樣的留著。
// - 只要有一點不確定（連不到、版本對不上、沒有 ETag），就跟以前一樣重抓，不會拿舊檔案湊數。
const CACHE = 'siang-collector-v3';
// 每個 Worker 共用一次開啟。只保留 Cache 物件，不保留回應或玩家資料。
// 版本與待檢清單仍在每次導覽核對，開啟失敗則讓下一次請求重試。
let opening;
function openStaticCache() {
  return opening ||= caches.open(CACHE).catch(error => { opening = null; throw error; });
}
const META = '__siang-version__';
const UNCHECKED = '__siang-unchecked__'; // 換版後還沒跟伺服器確認過的檔案（路徑清單）
const ASSET_FRESH_MS = 24 * 60 * 60 * 1000;
const ASSET_LATER_MS = 15 * 1000; // 圖片的背景更新等遊戲開好再跑，不跟程式檔搶網路
// 主畫面 icon 換圖時要換檔名（例如 siang-icon-v2-180.png）：圖片是快取優先，同檔名會沿用舊圖最多一天（11/19）
// 12/1：vendor/ 底下的第三方檔案（臉部追蹤的 13MB 模型和 wasm）也當素材：以前算程式檔，每次換版都被清掉重抓。
// 它們不會跟著我們的程式改，要升級就換資料夾名稱（例如 vendor/mediapipe-0.11/）。影片也一起算素材。
// boot-guard.js 有一份一樣的規則，改這裡要一起改（CACHE 名稱也是）
const isAsset = (url) => (url.pathname.includes('/assets/') && /\.(webp|png|jpe?g|svg|gif|mp3|mp4|woff2)$/i.test(url.pathname)) || url.pathname.includes('/vendor/');
const isCode = (url) => /\.(m?js|css|json|webp|png|jpe?g|svg)$/i.test(url.pathname); // 換版時可以留下來比對的；頁面本身一律拿新的
// 僅限本遊戲的公開靜態路徑。API、管理頁、帶身分的網址和其他專案不進 Cache Storage。
const scopePath = new URL(self.registration.scope).pathname;
const relative = url => url.pathname.startsWith(scopePath) ? url.pathname.slice(scopePath.length) : null;
function publicFile(url) {
  const path = relative(url);
  if (!path || url.origin !== self.location.origin) return false;
  if (/^assets\/rigs\/[\w-]+\/eyes_(joy|shut)\.webp$/.test(path) && /^\?[a-f0-9]{8}$/.test(url.search)) return true;
  if (url.search && !/^\?(v|again)=[\w.-]+$/.test(url.search)) return false;
  if (/^assets\/(rigs\/[\w-]+\/rig|geo\/counties)\.json$/.test(path)) return true;
  return /^(js|css)\/[\w./-]+\.(m?js|css)$/.test(path) || (/^(assets|vendor)\//.test(path) && isAsset(url));
}
const canStore = r => r?.ok && r.type === 'basic' && !r.redirected && !/private|no-store/i.test(r.headers.get('cache-control') || '');
// 限時只用於公開靜態讀取，永遠不會重送存檔或領獎。
async function read(url, options, ms = 10000, retry = false) {
  const get = () => fetch(url, { ...options, signal: self.AbortSignal?.timeout?.(ms) });
  try {
    const res = await get();
    if (!retry || ![502, 503, 504].includes(res.status)) return res;
  } catch (e) {
    if (!retry || self.navigator?.onLine === false) throw e;
  }
  await later(250);
  return get();
}

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => /^siang-collector-v\d+$/.test(k) && k !== CACHE).map(k => caches.delete(k)));
    const cache = await openStaticCache();
    // 全新安裝先確認版本再接手；之前已存在的快取仍由下一次導覽核對，不能直接蓋新版本章。
    if (!(await cache.keys()).length) await checkVersion(cache, self.registration.scope);
    else await dropRefreshed(cache, self.registration.scope);
    await self.clients.claim();
  })());
});

function store(cache, key, response, event) {
  if (canStore(response)) {
    const write = cache.put(key, response.clone()).catch(() => {});
    if (event) event.waitUntil(write);
  }
  return response;
}

const later = (ms) => new Promise((ok) => setTimeout(ok, ms));
const pathOf = (url) => new URL(url).pathname;

// 「還沒確認」的清單。系統隨時會把 Service Worker 關掉再叫起來，所以也存一份在快取裡
let waiting = null, saving = null, checking = null;
let generation = 0; // 其他分頁開始換版時，舊請求不能回填新版快取
const unchecked = (cache) => (waiting ||= cache.match(UNCHECKED).then((r) => (r ? r.json() : [])).then((list) => new Set(list)).catch(() => new Set()));
const saveUnchecked = async (cache) => cache.put(UNCHECKED, new Response(JSON.stringify([...await unchecked(cache)])));
async function checked(cache, path) {
  if (!(await unchecked(cache)).delete(path)) return;
  await (saving ||= later(800).then(() => { saving = null; return saveUnchecked(cache); }).catch(() => {}));
}

// 帶著手上那份的 ETag 去問：沒變就是 304，不用再下載內容
const ask = (url, had) => { const tag = had?.headers.get('etag'); return read(url, { credentials: 'same-origin', ...(tag ? { cache: 'no-store', headers: { 'If-None-Match': tag } } : { cache: 'no-cache' }) }, 10000, true); };

// git 給檔案內容的指紋：SHA-1("blob 長度\0" + 內容)
async function gitSha(body) {
  const head = new TextEncoder().encode(`blob ${body.byteLength}\0`), all = new Uint8Array(head.length + body.byteLength);
  all.set(head); all.set(new Uint8Array(body), head.length);
  return [...new Uint8Array(await crypto.subtle.digest('SHA-1', all))].map((b) => b.toString(16).padStart(2, '0')).join('');
}
// GitHub Pages 用：回傳「內容跟這一版一模一樣」的檔案。GitHub 上的 changelog.json 大小要跟已經上線的一樣才算同一版（ETag 後半段就是檔案大小）
async function sameOnGitHub(cache, scope, urls, sig) {
  const { hostname, pathname } = new URL(scope), repo = `${hostname.split('.')[0]}/${pathname.split('/')[1]}`;
  const tree = async (ref) => { const r = await fetch(`https://api.github.com/repos/${repo}/git/trees/${ref}`, { cache: 'no-store', signal: AbortSignal.timeout?.(4000) }); if (!r.ok) throw new Error(r.status); return (await r.json()).tree; };
  const top = await tree('main'), log = top.find((f) => f.path === 'changelog.json');
  if (!log || !sig.replace(/"$/, '').endsWith(`-${log.size.toString(16)}`)) return new Set();
  const shas = new Map((await Promise.all(top.filter((f) => f.path === 'js' || f.path === 'css').map(async (dir) => (await tree(dir.sha)).map((f) => [`${pathname}${dir.path}/${f.path}`, f.sha])))).flat());
  const same = await Promise.all(urls.filter((u) => shas.has(pathOf(u))).map(async (u) => ((await gitSha(await (await cache.match(u)).arrayBuffer())) === shas.get(pathOf(u)) ? u : null)));
  return new Set(same.filter(Boolean));
}

// 未開過的功能可能在幾小時後才第一次下載。離線開的頁面及被回收後的 Worker
// 在補檔前要確認線上還是同一版。只有導覽能換版，這裡不能直接呼叫 checkVersion。
let checkedAt = 0, confirming = null;
const pages = new Map();
async function signature(scope) {
  const res = await read(new URL('changelog.json', scope).href, { method: 'HEAD', cache: 'no-store' }, 4500);
  return res.ok ? (res.headers.get('etag') || res.headers.get('last-modified') || res.headers.get('content-length')) : null;
}
async function canFill(cache, started) {
  const marker = await cache.match(META);
  if (!marker) return true; // 初訪尚未建立快取
  const sig = await (confirming ||= signature(self.registration.scope).finally(() => { confirming = null; }));
  if (!sig || (await marker.text()) !== sig || started !== generation) return false;
  checkedAt = Date.now();
  return true;
}

// 版本標記：changelog.json 的 ETag／Last-Modified。變了就換掉程式檔（圖片不清）
async function checkVersion(cache, scope) {
  checkedAt = 0;
  try {
    const sig = await signature(scope);
    if (!sig) return false;
    const old = await cache.match(META);
    if (old && (await old.text()) === sig) { checkedAt = Date.now(); return true; }
    generation++;
    const keys = await cache.keys();
    const urls = keys.map((req) => req.url).filter((u) => !isAsset(new URL(u)));
    const left = await unchecked(cache); // 上一次換版到現在都沒用到的，不用再留
    const code = urls.filter((u) => publicFile(new URL(u)) && isCode(new URL(u)) && !left.has(pathOf(u)));
    const github = new URL(scope).hostname.endsWith('.github.io');
    const [keep] = await Promise.all([github && code.length ? sameOnGitHub(cache, scope, code, sig).catch(() => new Set()) : new Set(code), keys.length && dropRefreshed(cache, scope, keys)]);
    await Promise.all(urls.filter((u) => !keep.has(u)).map((u) => cache.delete(u)));
    waiting = Promise.resolve(new Set(github ? [] : [...keep].map(pathOf)));
    await saveUnchecked(cache);
    await cache.put(META, new Response(sig));
    checkedAt = Date.now();
    return true;
  } catch { return false; }
}

// 12/16：同檔名換圖（美術統一重畫）以前要等一天才換。換版時讀 art-refresh.json，把列在裡面的圖從快取刪掉，下次載入就抓新的
async function dropRefreshed(cache, scope, keys) {
  try {
    keys ||= await cache.keys();
    if (!keys.some(k => isAsset(new URL(k.url)))) return;
    const res = await read(new URL('art-refresh.json', scope).href, { cache: 'no-store' }, 4000);
    if (!res.ok) return;
    const { files = [] } = await res.json();
    const thumbs = files.map((f) => f.replace(/^assets\/(characters|enemies|events|scene)\/(?!thumb\/)/, '$&thumb/')); // 原圖換了，格子、地圖用的小圖也一起換
    const changed = new Set([...files, ...thumbs]);
    await Promise.all(keys.filter(k => changed.has(relative(new URL(k.url)))).map(k => cache.delete(k.url)));
  } catch { /* 沒有這個檔就算了 */ }
}

async function page(event, request) {
  const cache = await openStaticCache();
  const key = new URL(request.url); key.search = '';
  const [fresh, verified] = await Promise.all([
    read(key.href, { cache: 'no-cache', credentials: 'same-origin' }, 5500).catch(() => null),
    checking ||= checkVersion(cache, self.registration.scope).finally(() => { checking = null; }),
  ]);
  // 不讓另一分頁的導覽換版後，舊分頁再取用已替換的程式。只在記憶體保留近期文件。
  if (event.resultingClientId) {
    pages.set(event.resultingClientId, generation);
    if (pages.size > 64) pages.delete(pages.keys().next().value);
  }
  const saved = () => cache.match(key.href, { ignoreSearch: true });
  if (!verified) {
    // 版本服務異常時只沿用整套舊版，不能把新 HTML 搭配舊程式。
    const old = await saved();
    if (old) return old;
    if (await cache.match(META)) return Response.error();
  }
  if (fresh?.ok) return store(cache, key.href, fresh, event);
  return (await saved()) || fresh || Response.error();
}

async function asset(event, request) {
  const cache = await openStaticCache();
  // 眨眼圖層的 query 是內容版本，必須完整比對。
  const cached = await cache.match(request);
  if (cached) {
    const age = Date.now() - Date.parse(cached.headers.get('date') || '');
    if (!(age < ASSET_FRESH_MS) && !/\/(vendor|assets\/fonts)\//.test(request.url)) refreshLater(event, cache, request);
    return cached;
  }
  return read(request.url, { credentials: 'same-origin' }, 20000, true).then((r) => store(cache, request.url, r, event)).catch(() => Response.error());
}
// 久沒開遊戲也不要讓數十個圖片請求同時搶頻寬。忙碌時留到下次。
const refreshing = new Map();
function refreshLater(event, cache, request) {
  const key = request.url;
  const existing = refreshing.get(key);
  if (existing) { event.waitUntil(existing); return; }
  const connection = self.navigator?.connection;
  if (refreshing.size >= 4 || connection?.saveData || /2g|3g/.test(connection?.effectiveType)) return;
  const work = later(ASSET_LATER_MS + refreshing.size * 1500)
    .then(() => refresh(cache, request)).catch(() => {}).finally(() => refreshing.delete(key));
  refreshing.set(key, work);
  event.waitUntil(work);
}
async function refresh(cache, request) {
  const had = await cache.match(request);
  if (!had) return;
  const res = await ask(request.url, had);
  if (res.status !== 304) { store(cache, request.url, res); return; }
  const headers = new Headers(had.headers); headers.set('date', res.headers.get('date') || new Date().toUTCString()); // 沒變：只把日期改成今天，明天再問
  await cache.put(request.url, new Response(await had.blob(), { status: had.status, headers }));
}

async function code(event, request) {
  if (checking) await checking;
  if (pages.has(event.clientId) && pages.get(event.clientId) !== generation) return Response.error();
  const started = generation;
  const cache = await openStaticCache();
  const path = pathOf(request.url);
  const key = new URL(path, self.location.origin).href;
  const cached = await cache.match(key);
  const wait = (await unchecked(cache)).has(path);
  if (started !== generation) return Response.error();
  if (cached && !wait) return cached;
  const age = Date.now() - checkedAt;
  if ((!checkedAt || age < 0 || age >= 60000) && !await canFill(cache, started).catch(() => false)) return Response.error();
  // 換版後第一次抓：no-cache 跳過瀏覽器自己的 10 分鐘快取，免得新的 index.html 配到舊的 app.js
  // 12/1：GitHub Pages 的 CDN 剛推完那幾分鐘，有些檔案還會給舊版，新舊混在一起就會開不起來（湘的 iPhone 卡在空白首頁）。
  // 網址後面加上這一版的記號（?v=…），CDN 就一定去拿新的；快取還是用原本的網址存
  let url = request.url;
  if (new URL(self.registration.scope).hostname.endsWith('.github.io')) {
    const meta = await cache.match(META);
    const v = meta ? (await meta.text()).replace(/[^\w-]/g, '').slice(-40) : '';
    if (v) { const u = new URL(request.url); u.searchParams.set('v', v); url = u.href; }
  }
  try {
    const res = await ask(url, cached), same = res.status === 304;
    if (started !== generation) return Response.error();
    if (same && cached) {
      event.waitUntil(checked(cache, path));
      return cached;
    }
    if (canStore(res)) {
      // 先完成寫入，再把這一項標為已核對。寫入中斷不能讓舊內容變成已核對。
      event.waitUntil(cache.put(key, res.clone()).then(() => started === generation && checked(cache, path)).catch(() => {}));
    }
    return res;
  } catch { return Response.error(); }
}

// 首訪時只收瀏覽器已快取的檔案。版本已建立時只補素材，未核對的程式留待下次導覽驗證。
async function keepLoaded(urls) {
  const cache = await openStaticCache();
  const versioned = await cache.match(META);
  const started = generation;
  const pending = [...new Set(urls)];
  async function take() {
    while (pending.length && generation === started) {
      const u = pending.shift();
      const url = new URL(u);
      if (!publicFile(url) || (versioned && !isAsset(url))) continue;
      if (await cache.match(u)) continue;
      try {
        const r = await fetch(u, { cache: 'only-if-cached', mode: 'same-origin', credentials: 'same-origin' });
        if (generation === started && canStore(r) && (isAsset(url) || !await cache.match(META))) await cache.put(u, r);
      } catch { /* 手機已回收 HTTP 快取，等真正使用時再拿 */ }
    }
  }
  await Promise.all(Array.from({ length: 4 }, take));
}
self.addEventListener('message', (event) => { if (event.data?.type === 'keep-loaded') event.waitUntil(keepLoaded(event.data.urls || [])); });

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || request.headers.has('authorization')) return;
  if (request.headers.has('range')) return; // 音樂、影片的分段請求交給瀏覽器
  if (request.mode === 'navigate') {
    if (['', 'index.html'].includes(relative(url))) event.respondWith(page(event, request));
    return;
  }
  if (!publicFile(url)) return;
  if (isAsset(url)) event.respondWith(asset(event, request));
  else event.respondWith(code(event, request));
});

// 手機通知（11/21）：後台推來的通知內容是固定的一句話，點了打開遊戲
self.addEventListener('push', (event) => {
  let note = { title: '頁間居民', body: '湘有新消息給你！', tag: 'siang' };
  try { note = { ...note, ...(event.data ? event.data.json() : {}) }; } catch {}
  event.waitUntil(self.registration.showNotification(note.title, { body: note.body, tag: note.tag, icon: 'assets/icons/siang-icon-v2-192.png', badge: 'assets/icons/siang-icon-v2-192.png', data: { url: /^\.\/os\/$/.test(note.url || '') ? note.url : './' } }));
});
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  // 頁邊工作台的提醒（後台 runOsDigest，url './os/'）打開工作台
  if (event.notification.data?.url === './os/') { event.waitUntil(self.clients.openWindow(new URL('os/', self.registration.scope).href)); return; }
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    const open = list.find((c) => new URL(c.url).pathname.startsWith(new URL('./', self.registration.scope).pathname));
    return open ? open.focus() : self.clients.openWindow('./');
  }));
});
