// 更新通知：定期用 HEAD 請求比對幾個檔案的版本標記（ETag / Last-Modified），有變就提醒重新整理；
// 重新整理後，若 changelog.json 有玩家還沒看過的版本，顯示更新內容。沒有更新就什麼都不顯示。
// 11/28：每次推送都會改 changelog.json，只看它就夠了（少打 GitHub Pages，避免 Rate limit）
const WATCH = ['changelog.json'];
const SEEN_KEY = 'siang-collector:seen-version';
const SEEN_AT_KEY = 'siang-collector:seen-at'; // 上次看更新的時間：排定日期才出現的那幾筆，用它判斷看過沒
const CHECK_EVERY = 10 * 60 * 1000;
const NEW_PLAYER = 'new-player';
// 開遊戲時馬上記下「這是新玩家」，之後就算很快有了收藏，也不會把更新內容當成沒看過
export function noteNewPlayer(returning, storage = localStorage) {
  try { if (!returning && !storage.getItem(SEEN_KEY)) storage.setItem(SEEN_KEY, NEW_PLAYER); } catch {}
}

async function signature() {
  const tags = await Promise.all(WATCH.map(async (path) => {
    const res = await fetch(`${path}?v=${Date.now()}`, { method: 'HEAD', cache: 'no-store', signal: globalThis.AbortSignal?.timeout?.(5000) });
    if (!res.ok) throw new Error(String(res.status));
    return res.headers.get('etag') || res.headers.get('last-modified') || res.headers.get('content-length') || '';
  }));
  return tags.join('|');
}

// 最近一次從 GitHub Pages 拿到的伺服器時間
export let serverTime = null;
export async function loadChangelog() {
  try {
    // 公開的更新紀錄很長。只有伺服器親自回 304 才沿用舊內容，時鐘一律讀這次回應。
    const key = 'changelog.json';
    const cache = await globalThis.caches?.open('siang-public-updates').catch(() => null);
    const previous = await cache?.match(key).catch(() => null);
    const tag = previous?.headers.get('etag');
    const res = await fetch(key, {
      cache: 'no-store', signal: globalThis.AbortSignal?.timeout?.(8000),
      headers: tag ? { 'If-None-Match': tag } : {},
    });
    if (!res.ok && !(previous && res.status === 304)) return [];
    const date = Date.parse(res.headers.get('date') || ''); // 異世活動的可信時間（events.js noteServerTime）
    if (Number.isFinite(date)) serverTime = { serverMs: date, deviceMs: Date.now() };
    const list = await (res.status === 304 ? previous : res.clone()).json();
    if (cache && res.ok && res.headers.get('etag') && Array.isArray(list) && !/private|no-store/i.test(res.headers.get('cache-control') || '')) {
      void cache.put(key, res).catch(() => {});
    }
    return Array.isArray(list) ? list.filter((e) => e && typeof e.version === 'string' && Array.isArray(e.items)) : [];
  } catch { return []; }
}

// 還沒看過的版本。新玩家不顯示，直接記成已看過；已經在玩、但還沒有紀錄的玩家顯示最新一版
export const unseen = (list, opts) => unseenAll(list, opts).slice(0, 3); // 跳出來的只放最新三筆
// 大事：寫了 big 的條目（true＝用標題，或寫一句短的）；bigUntil＝過了就不再提（有期限的活動）
export const bigNews = (list) => list.filter((e) => e.big && !(Date.parse(e.bigUntil || '') <= now()));
export function unseenAll(list, { returning = false, storage = localStorage } = {}) {
  if (!list.length) return [];
  let seen = null; try { seen = storage.getItem(SEEN_KEY); } catch {}
  if (seen === NEW_PLAYER || (!seen && !returning)) { markSeen(list, storage); return []; }
  if (!seen) return list.filter(visibleEntry).slice(0, 1);
  const i = list.findIndex((e) => e.version === seen);
  let at = NaN; try { at = Date.parse(storage.getItem(SEEN_AT_KEY) || ''); } catch {}
  const openedSince = (e) => Date.parse(e.from || '') > at; // 上次看的時候還沒出現，後來時間到了
  return list.filter((e, n) => visibleEntry(e) && (i < 0 || n < i || openedSince(e)));
}
const now = () => (serverTime ? serverTime.serverMs + Date.now() - serverTime.deviceMs : Date.now()); // 手機時間不準也照伺服器的
// 湘 11/27：只有測試服（?test）看得到的更新寫 "test": true，一般玩家的更新公告和更新紀錄都不顯示；正式開放時再另寫一筆
// 湘 12/23 每週五上新：先推好、時間到才開的寫 "from": "2026-12-25T00:00:00+08:00"，在那之前只有測試服看得到，時間到公告自己出現，不用再推一次
export const visibleEntry = (e) => Boolean(globalThis.__SIANG_TEST__) || (!e.test && !(Date.parse(e.from || '') > now()));
export function markSeen(list, storage = localStorage) { try { if (list[0]) { storage.setItem(SEEN_KEY, list[0].version); storage.setItem(SEEN_AT_KEY, new Date(now()).toISOString()); } } catch {} }

export function watchForUpdates(onUpdate) {
  let base = null; let last = 0; let told = false;
  const check = async (force = false) => {
    if (told || (!force && Date.now() - last < CHECK_EVERY) || !navigator.onLine) return;
    last = Date.now();
    try {
      const sig = await signature();
      if (base === null) base = sig;
      else if (sig !== base) { told = true; onUpdate(); }
    } catch { /* 離線或暫時失敗就等下次 */ }
  };
  void check(true);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) void check(); });
  setInterval(() => { if (!document.hidden) void check(); }, CHECK_EVERY);
  return { check: () => check(true) };
}
