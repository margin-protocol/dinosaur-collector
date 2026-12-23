import { hydrateProgression, reconcileGrowthEnergy } from './progression.js';
import { IS_TEST, testSeed, testTopUp } from './test-server.js';
import { restoreFromMirror, mirrorSave, dexCount } from './save-mirror.js';
import { parseSave } from './save-clean.js';
// 遊戲進度存在手機本機（Phase 2 會加上備份到私人 repo）
const KEY = 'siang-collector:v1';
let volatileState = null;
// 原本的存檔讀不進來、又沒能另存備份時：這次開遊戲都不寫回 KEY，免得把舊進度蓋成新存檔（12/1）
let guardRaw = null;
// 12/8：讀存檔時 localStorage 本身出錯（getItem 丟例外，iPhone 當機重開後可能發生）＝根本沒讀到存檔，不能當新玩家寫回
let readFailed = false;
// 12/8：主存檔不見或被新玩家存檔蓋掉時，先從手機裡的第二份（IndexedDB）救回來，再開始讀檔
await restoreFromMirror(KEY);

export const newEgg = (id) => ({ id, warmth: 0, since: new Date().toISOString() });

const fresh = () => ({
  seenIntro: false,
  egg: newEgg('origin'), // 目前培育中的蛋
  dex: {}, // { '001': { at: ISO 時間 } }
  energy: 0, // 保溫能量：完成願望取得，點蛋時注入
  fossils: 0, // 化石碎片：孵到重複的小湘時取得
  hatched: 0, // 累計孵化數
  wishes: null, // { date: 'YYYY-MM-DD', done: ['red', ...] }
});

export function loadState() {
  if (volatileState) return hydrateProgression(JSON.parse(volatileState));
  let raw = null;
  let parsed = null;
  try {
    raw = localStorage.getItem(KEY);
    if (raw) parsed = parseSave(raw);
    else if (IS_TEST) { // 測試服（?test）第一次打開：送一份全滿存檔（存在 siang-test: 底下，跟正式存檔分開）
      const seeded = hydrateProgression(testSeed(fresh())); saveState(seeded); return seeded;
    }
  } catch (e) {
    // 真的讀不懂（JSON 壞掉）：當作新遊戲，但先把原本那份另存起來（11/19）：不然下一次存檔會把它蓋掉
    if (raw) keepUnreadable(raw, e);
    else readFailed = true;
    return hydrateProgression(fresh());
  }
  if (!parsed) return hydrateProgression(fresh());
  try {
    return hydrateProgression(IS_TEST ? testTopUp({ ...fresh(), ...parsed }) : { ...fresh(), ...parsed });
  } catch (e) {
    // 12/1：存檔本身是好的，是新版補齊舊欄位的程式出錯。這不是玩家的錯，絕對不能把存檔蓋成新遊戲：
    // 另存一份、這次開遊戲都不寫回，等修好的版本再打開，原本的進度就還在
    try { if (!localStorage.getItem(`${KEY}:unreadable`)) localStorage.setItem(`${KEY}:unreadable`, raw); } catch {}
    guardRaw = raw;
    try { globalThis.console?.error?.('[siang] 存檔補齊出錯，這次不寫回', e); } catch {}
    return hydrateProgression(fresh());
  }
}

function keepUnreadable(raw, e) {
  try { if (!localStorage.getItem(`${KEY}:unreadable`)) localStorage.setItem(`${KEY}:unreadable`, raw); } catch {}
  // 12/1：存檔很大時，另存那份常常因為空間不夠存不進去。另存沒成功就不准蓋掉原本的存檔（這次只放記憶體），
  // 等修好再開遊戲，原本的進度還在
  let kept = false; try { kept = localStorage.getItem(`${KEY}:unreadable`) === raw; } catch {}
  if (!kept) guardRaw = raw;
  try { globalThis.console?.error?.('[siang] 存檔讀取失敗', e); } catch {}
}

// 讀不懂而另存起來的舊存檔（沒有就是 null）：設定裡可以下載給湘看，或試著還原
// 這次開遊戲是不是在「保護舊存檔、不寫回」的狀態（畫面上的提醒要換成另一段話）
export const saveGuarded = () => Boolean(guardRaw);
export function unreadableSave() {
  try { return localStorage.getItem(`${KEY}:unreadable`); } catch { return null; }
}
export function clearUnreadableSave() {
  try { localStorage.removeItem(`${KEY}:unreadable`); } catch {}
}
// 這份存檔文字讀得懂、補得齊嗎？（還原前先檢查，免得還原了一份打不開的存檔）
export function checkSaveText(text) {
  try { const s = hydrateProgression({ ...fresh(), ...parseSave(text) }); return { ok: true, state: s }; } catch (e) { return { ok: false, error: e }; }
}

const notify = (type) => { try { globalThis.dispatchEvent?.(new Event(type)); } catch {} };
// 存檔之後要通知的地方（例如回家／討伐提醒重排）；出錯不影響存檔
// 12/16 泰毅事件：手機上同時開著舊版遊戲（12/11 前打開、一直沒關的分頁），舊版存檔時會把它不認識的新資料（第五章關卡）刪掉，
// 新版補回來、舊版又刪，紀錄一直「回溯」。做法：最後打開的那一頁在 BUILD_KEY 記下自己的版本（changelog 最上面一筆）和代號；
// 存檔前看到 BUILD_KEY 已經換成別頁的「另一個版本」，代表這頁是舊版：不存、直接重新整理換新版。
// 不比時間（手機改時間會出錯）；重新整理後這頁就是最後打開的，不會一直重整。
const BUILD_KEY = 'siang-collector:build';
const PAGE_ID = Math.random().toString(36).slice(2, 10);
let buildVer = null;
let staleReload = false;
const readBuild = () => { try { const b = JSON.parse(localStorage.getItem(BUILD_KEY) || 'null'); return b && typeof b.v === 'string' && typeof b.id === 'string' ? b : null; } catch { return null; } };
// 開遊戲讀到 changelog 後呼叫一次（app.js showWhatsNew）
export function noteBuild(version) {
  if (buildVer || typeof version !== 'string' || !version) return;
  buildVer = version;
  try { localStorage.setItem(BUILD_KEY, JSON.stringify({ v: version, id: PAGE_ID })); } catch {}
}
export function staleBuild() {
  if (!buildVer) return false;
  const b = readBuild();
  return Boolean(b && b.id !== PAGE_ID && b.v !== buildVer);
}
function reloadForNewBuild() {
  if (staleReload) return; staleReload = true;
  try { globalThis.console?.warn?.('[siang] 這一頁是舊版，換新版再存檔'); } catch {}
  try { setTimeout(() => globalThis.location?.reload(), 0); } catch {}
}

const saveHooks = [];
export const onSave = (fn) => { saveHooks.push(fn); };
export function saveState(state) {
  if (staleBuild()) { reloadForNewBuild(); return; }
  try {
    if (guardRaw) {
      let still = false; try { still = localStorage.getItem(KEY) === guardRaw; } catch { still = true; }
      if (still) throw new Error('protect unreadable save');
      guardRaw = null;
    }
    const protect = blankOverwrite(state);
    if (protect) { guardRaw = protect; throw new Error('protect existing save'); }
    const text = JSON.stringify(state);
    localStorage.setItem(KEY, text);
    mirrorSave(text);
    if (volatileState) notify('siang-save-ok'); // 之前存不進去、現在又可以了
    volatileState = null;
    for (const fn of saveHooks) { try { fn(state); } catch {} }
  } catch {
    volatileState = JSON.stringify(state);
    // 存不進去（通常是手機空間滿了）：這次先留在記憶體裡不重置進度，但要讓畫面提醒玩家（11/25）
    notify('siang-save-failed');
  }
}

// 12/8 ㄊ一事件：App 當掉重開後，邀請碼和備份時間都還在，只有存檔變成新玩家，代表遊戲自己用空存檔蓋掉了舊的。
// 要寫入「圖鑑是空的」存檔、或這次開遊戲根本沒讀到存檔時，先看手機裡現在那份：裡面有居民就不准蓋（回傳那份，進入保護模式）
function blankOverwrite(state) {
  if (!readFailed && Object.keys(state?.dex || {}).length > 0) return null;
  let stored = null;
  try { stored = localStorage.getItem(KEY); } catch { return null; } // 還是讀不到：setItem 多半也會失敗，交給原本的流程
  if (!stored) { readFailed = false; return null; }
  if (readFailed) return stored;
  return dexCount(stored) > 0 ? stored : null;
}

export function resetState() {
  volatileState = null;
  guardRaw = null;
  readFailed = false;
  try {
    localStorage.removeItem(KEY);
  } catch {
    // 同上
  }
  return IS_TEST ? loadState() : hydrateProgression(fresh());
}

// All game-resource writes share a lock and read the latest save inside it.
const SAVE_LOCK_HOLD_MS = 30;
const LOCK_WAIT_MS = 4000;
export async function updateState(mutator) {
  const commit = () => {
    const state = loadState();
    const growthEnergyAdded = reconcileGrowthEnergy(state);
    const result = mutator(state);
    saveState(state);
    return { state, result, growthEnergyAdded };
  };
  if (!globalThis.navigator?.locks) return commit();
  // 存完先把結果交回去，但鎖再多握一下（11/21）：localStorage 同步到別的分頁要幾毫秒，
  // 太快放鎖的話，另一個分頁拿到鎖時會讀到舊存檔，同一個獎勵可能被領兩次。
  // 12/1：iPhone 會把背景分頁凍住，凍住的分頁如果剛好握著鎖，新開的遊戲會永遠等不到鎖、卡在空白首頁。
  // 等超過 LOCK_WAIT_MS 就不等了，直接存（跟沒有鎖的舊手機一樣）。
  return new Promise((resolve, reject) => {
    const ac = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = ac ? setTimeout(() => ac.abort(), LOCK_WAIT_MS) : null;
    const run = () => { let out; try { out = commit(); } catch (e) { reject(e); return false; } resolve(out); return true; };
    navigator.locks.request('siang-game-save', ac ? { signal: ac.signal } : {}, () => {
      clearTimeout(timer);
      if (!run()) return;
      return new Promise(r => setTimeout(r, SAVE_LOCK_HOLD_MS));
    }).catch((e) => { if (e?.name === 'AbortError') run(); else reject(e); });
  });
}
