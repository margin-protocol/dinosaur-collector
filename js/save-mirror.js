// 存檔的第二份（12/8，ㄊ一領戰報時 App 當掉，重開變成新玩家）：
// 主存檔在 localStorage；這裡在 IndexedDB 另外放一份，兩邊是不同的儲存區。
// 開遊戲時如果 localStorage 的存檔不見了、或圖鑑比這份少（被當成新玩家重新存過），就先用這份救回來。
// 規則：
// - 圖鑑數量正常玩只會變多，所以存檔的圖鑑比這份少時不寫進來（免得新玩家的空存檔把它蓋掉）。
// - 玩家自己從雲端／檔案還原時（app.js applyBackup）會留 RESET_KEY：開遊戲不救、也允許覆蓋這份；等這份真的寫好才清記號。
// - 測試服（?test）和自動化測試不使用（測試常直接改存檔再重整）；測試要用時設 __SIANG_MIRROR_TEST__。
const DB = 'siang-save-mirror';
const STORE = 'kv';
const ID = 'v1';
export const RESET_KEY = 'siang-collector:mirror-reset';
export const RESCUED_KEY = 'siang-collector:mirror-rescued';
const WAIT_MS = 1500; // 開遊戲最多等這麼久，等不到就照常開
const DEBOUNCE_MS = 800;

const enabled = () => Boolean(globalThis.indexedDB) && (globalThis.__SIANG_MIRROR_TEST__ || (!globalThis.__SIANG_TEST__ && !globalThis.navigator?.webdriver));

export function dexCount(raw) {
  try { const s = JSON.parse(raw); return s && typeof s === 'object' && s.dex && typeof s.dex === 'object' ? Object.keys(s.dex).length : -1; } catch { return -1; }
}

let dbp = null;
function open() {
  if (!dbp) {
    dbp = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB, 1);
      req.onupgradeneeded = () => { req.result.createObjectStore(STORE); };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
      req.onblocked = () => reject(new Error('blocked'));
    });
    dbp.catch(() => { dbp = null; });
  }
  return dbp;
}
async function get() {
  const db = await open();
  return new Promise((resolve, reject) => {
    const req = db.transaction(STORE, 'readonly').objectStore(STORE).get(ID);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}
async function put(value) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(value, ID);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}
const timeout = (p, ms) => Promise.race([p, new Promise((resolve) => setTimeout(() => resolve(undefined), ms))]);

let mirrorDex = null; // 這份備份目前的圖鑑數（null＝還不知道）
let allowDown = false;

// 開遊戲時呼叫一次（state.js 頂層 await）：需要的話把備份寫回 localStorage
export async function restoreFromMirror(key) {
  if (!enabled()) return false;
  try {
    // 記號要等第二份真的換成還原後的存檔（flush 寫完）才清：太快重開或另一個分頁載入時，才不會把舊的救回來（湘 12/8 巡查）
    if (localStorage.getItem(RESET_KEY)) { allowDown = true; return false; }
    const m = await timeout(get(), WAIT_MS);
    if (m === undefined) return false; // 等太久
    mirrorDex = m ? m.dex : 0;
    if (!m || !(m.dex > 0) || typeof m.raw !== 'string') return false;
    const local = localStorage.getItem(key);
    if (local && dexCount(local) >= m.dex) return false;
    if (local) { try { localStorage.setItem(`${key}:replaced`, local); } catch {} }
    localStorage.setItem(key, m.raw);
    try { localStorage.setItem(RESCUED_KEY, JSON.stringify({ at: m.at, dex: m.dex, had: local ? dexCount(local) : null })); } catch {}
    try { globalThis.console?.warn?.('[siang] 存檔從手機裡的第二份備份救回', m.at, m.dex); } catch {}
    return true;
  } catch { return false; }
}

let pending = null; let timer = null;
async function flush() {
  timer = null; const raw = pending; pending = null;
  if (!raw) return;
  try {
    const dex = dexCount(raw); if (dex < 0) return;
    if (mirrorDex === null) { const m = await get(); mirrorDex = m ? m.dex : 0; }
    if (dex < mirrorDex && !allowDown) return;
    await put({ raw, dex, at: new Date().toISOString() });
    mirrorDex = dex;
    if (allowDown) { allowDown = false; try { localStorage.removeItem(RESET_KEY); } catch {} }
  } catch {}
}
// 每次存檔後呼叫：等一下再寫（連續存很多次只寫最後一次）；切到背景時馬上寫
export function mirrorSave(raw) {
  if (!enabled()) return;
  pending = raw;
  if (!timer) timer = setTimeout(() => void flush(), DEBOUNCE_MS);
}
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && pending) { clearTimeout(timer); void flush(); }
  });
}
