// 首頁可以玩了以後，趁空檔才做的事（12/23 效能）。
// 開機時只載入首頁需要的東西；這裡把玩家下一步最可能用到的先準備好，點進去就不用等。
// 每一步都只是「先做起來放」：沒做完、做失敗都不影響遊戲，用到的時候會自己載入。
import { watchFonts } from './font-fallback.js';

// 開機分段做：做完一段先讓瀏覽器更新畫面、收點擊，再接下一段。用訊息排隊，分頁在背景時不會像 setTimeout 被拖成一秒一次
export const breathe = () => new Promise((next) => { const { port1, port2 } = new MessageChannel(); port1.onmessage = () => { port1.close(); next(); }; port2.postMessage(0); });

export const quiet = (wait = 1500) => new Promise((ok) => (globalThis.requestIdleCallback ? requestIdleCallback(ok, { timeout: 5000 }) : setTimeout(ok, wait))); // Safari 沒有 requestIdleCallback，用等的
const frame = () => new Promise((ok) => requestAnimationFrame(() => ok()));
function canWarm() {
  const c = navigator.connection;
  return !document.hidden && navigator.onLine && !c?.saveData && !/2g|3g/.test(c?.effectiveType)
    && !(c?.downlink < 2) && !(navigator.deviceMemory <= 2) && !navigator.scheduling?.isInputPending?.();
}
const firstVisit = () => 'serviceWorker' in navigator && !performance.getEntriesByType('navigation')[0]?.workerStart; // 這次開頁面沒有經過 Service Worker＝第一次來

// 先關著的頁面裡、開機時沒抓的圖（loading="lazy"）：改成現在就抓
function wake(root) { for (const img of root?.querySelectorAll('img[loading="lazy"]') || []) img.loading = 'eager'; }

// 第一次來：檔案都是在 Service Worker 啟用之前抓的，請它從瀏覽器的快取收進來，第二次開遊戲就不用整包重抓（sw.js keepLoaded）
async function keepLoaded() {
  if (!firstVisit()) return;
  const sw = (await navigator.serviceWorker.ready).active;
  sw?.postMessage({ type: 'keep-loaded', urls: [...new Set(performance.getEntriesByType('resource').filter(e => !e.workerStart).map(e => e.name).filter(u => u.startsWith(location.origin + '/')))] });
}

// 長清單的格子，畫面外的先不畫（CSS 的 content-visibility: auto），打開才快；可是捲到才畫，會一頓一頓的。所以打開以後再一小批一小批先畫好。
// 格子簡單的清單（選隊）：一格畫面畫一批，畫好就一直留著，捲的時候不用邊捲邊畫
export async function drawRest(cells, batch = 40) {
  for (let i = 0; i < cells.length; i += batch) {
    await frame(); await breathe(); if (!cells[i].isConnected) return; // 清單重畫了，這一份不用再做
    for (const c of cells.slice(i, i + batch)) c.style.contentVisibility = 'visible';
  }
}
// 先不畫的格子，裡面的圖也要等畫到才開始載，捲到時會慢半拍（Safari 看得出來）：離畫面一頁以內就先叫它載。root：捲動的框，整頁捲就不用給
export const loadAhead = (root = null) => {
  const near = new IntersectionObserver((seen) => { for (const { target, isIntersecting } of seen) if (isIntersecting) { wake(target); near.unobserve(target); } }, { root, rootMargin: '100% 0px' });
  return near;
};
// 圖鑑的卡片比較花，全部留著反而慢：趁空檔畫過一次就收回去，瀏覽器會記得排好的樣子，捲到時直接拿出來
let warming = 0;
export async function warmCards(cards, batch = 6) {
  const run = ++warming; await quiet(100);
  if (!canWarm() || !cards[0]?.checkVisibility || getComputedStyle(cards[0]).contentVisibility !== 'auto') return; // 電腦的圖鑑本來就整份畫好；太舊的瀏覽器就算了
  const rest = cards.filter((c) => !c.firstElementChild.checkVisibility({ contentVisibilityAuto: true })); // 看得到的和附近的，瀏覽器已經畫好
  for (let i = 0; i < rest.length; i += batch) {
    if (i) await quiet(100);
    if (!canWarm() || run !== warming || !rest[i].checkVisibility()) return; // 名單換了一份，或離開圖鑑了
    const part = rest.slice(i, i + batch);
    for (const c of part) c.style.contentVisibility = 'visible';
    await frame(); await frame();
    for (const c of part) c.style.contentVisibility = '';
  }
}

export async function afterBoot({ residentTalk, hasResidents }) {
  void keepLoaded().catch(() => {});
  if (document.readyState !== 'complete') await new Promise(ok => addEventListener('load', ok, { once: true }));
  await quiet();
  watchFonts();
  // 只替現在的場景預備一份台詞；其他頁面（包含字型、培育架）等玩家走進去再載入。
  if (!hasResidents || !canWarm()) return;
  await new Promise(ok => setTimeout(ok, 1500));
  await quiet();
  if (canWarm() && document.body.dataset.view === 'home' && !document.querySelector('dialog[open]')) {
    await residentTalk.load();
  }
}
