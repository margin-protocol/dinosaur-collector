// 首頁可以玩了以後，趁空檔才做的事（12/23 效能）。
// 開機時只載入首頁需要的東西；這裡把玩家下一步最可能用到的先準備好，點進去就不用等。
// 每一步都只是「先做起來放」：沒做完、做失敗都不影響遊戲，用到的時候會自己載入。
import { bondCopy } from './affection.js';
import { watchFonts } from './font-fallback.js';

// 開機分段做：做完一段先讓瀏覽器更新畫面、收點擊，再接下一段。用訊息排隊，分頁在背景時不會像 setTimeout 被拖成一秒一次
export const breathe = () => new Promise((next) => { const { port1, port2 } = new MessageChannel(); port1.onmessage = () => { port1.close(); next(); }; port2.postMessage(0); });

const quiet = () => new Promise((ok) => (globalThis.requestIdleCallback ? requestIdleCallback(ok, { timeout: 5000 }) : setTimeout(ok, 1500)));
const saving = () => Boolean(navigator.connection?.saveData); // 玩家開了「節省數據」就不先載
const firstVisit = () => 'serviceWorker' in navigator && !performance.getEntriesByType('navigation')[0]?.workerStart; // 這次開頁面沒有經過 Service Worker＝第一次來

// 先關著的頁面裡、開機時沒抓的圖（loading="lazy"）：改成現在就抓
function wake(root) { for (const img of root?.querySelectorAll('img[loading="lazy"]') || []) img.loading = 'eager'; }

// 第一次來：檔案都是在 Service Worker 啟用之前抓的，請它從瀏覽器的快取收進來，第二次開遊戲就不用整包重抓（sw.js keepLoaded）
async function keepLoaded() {
  if (!firstVisit()) return;
  const sw = (await navigator.serviceWorker.ready).active;
  sw?.postMessage({ type: 'keep-loaded', urls: performance.getEntriesByType('resource').map((e) => e.name).filter((u) => u.startsWith(location.origin)) });
}

export async function afterBoot({ later = [] } = {}) {
  if (document.readyState !== 'complete') await new Promise((ok) => addEventListener('load', ok, { once: true }));
  await quiet();
  void keepLoaded().catch(() => {});
  watchFonts();
  if (saving()) return;
  wake(document.querySelector('main[data-view="incubate"]')); // 新玩家看完開場就是去培育頁
  for (const t of [bondCopy, ...later]) { await quiet(); await t.load().catch(() => {}); }
}
