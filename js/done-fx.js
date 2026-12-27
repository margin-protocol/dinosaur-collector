// 完成時刻的回饋（湘 12/6「做完什麼事都沒感覺，圖鑑解鎖也不會被特別提醒」）
// 圖鑑新登錄、成就達成、拿到稱號、研究者升級／章節完成…原本只有 2.6 秒的 toast，這裡換成一致的「完成」演出。
// 三種樣式給湘挑：A 解鎖小卡（要按）、B 書頁蓋章（自己收起、點了去看）、C 頂部書籤條（不擋畫面）。
// showDone({ kind, eyebrow, title, sub, img, icon, stamp, goLabel, go }, style)
//   kind：dex 圖鑑｜cg 特別插畫｜ach 成就｜title 稱號｜level 升級；img 有圖就放圖（居民立繪），沒有就放 icon（emoji）
//   fill()：輪到這張跳出來時才呼叫，回傳 { title, sub }；回傳 null 就不跳（排隊時內容會變的用這個，例如成就）
// 不用紅點：只有演出本身，不在入口留角標。

const KIND = {
  dex: { eyebrow: 'NEW ENTRY · 圖鑑登錄', stamp: '收錄', icon: '📖', goLabel: '翻開圖鑑' },
  cg: { eyebrow: 'NEW ART · 特別插畫', stamp: '收藏', icon: '🖼️', goLabel: '去看插畫' },
  ach: { eyebrow: 'ACHIEVEMENT · 成就達成', stamp: '達成', icon: '🏆', goLabel: '去領獎' },
  title: { eyebrow: 'NEW TITLE · 獲得稱號', stamp: '授予', icon: '🎖️', goLabel: '戴上看看' },
  level: { eyebrow: 'LEVEL UP · 研究者升級', stamp: '升級', icon: '✦', goLabel: '看看新願望' },
};

const esc = (t = '') => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const art = (o, cls) => (o.img ? `<img class="${cls}__img" src="${esc(o.img)}" alt="">` : `<span class="${cls}__icon" aria-hidden="true">${esc(o.icon)}</span>`);

let queue = [];
let showing = false;
let isBusy = () => false; // 有別的視窗／演出開著就排隊等（setupDoneFx 給）
export function setupDoneFx({ busy } = {}) { if (busy) isBusy = busy; }
const today = () => { const d = new Date(); return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`; };

export function showDone(opts, style = 'a') {
  const k = KIND[opts.kind] || KIND.dex;
  queue.push({ ...k, ...opts, style });
  if (!showing) { showing = true; setTimeout(next, 120); }
}

// 12/10 湘：剛上架的居民第一次孵到，iPhone 的圖鑑登錄小卡中間空白（圖還沒下載完卡片就跳出來，
// 載入失敗也沒有重試）。現在先把立繪載好（失敗隔 1.2 秒重試、再換下一種格式），最多等 5 秒；
// 真的載不到就改放 icon，不會出現空的卡片。o.img 可以是一個網址或候選網址陣列。
function loadOne(src) {
  return new Promise((ok, bad) => {
    const im = new Image();
    im.onload = () => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(() => ok(src));
    im.onerror = () => bad(new Error(src));
    im.src = src;
  });
}
async function preload(o) {
  const list = [].concat(o.img || []).filter(Boolean);
  if (!list.length) return;
  const tryAll = async () => {
    for (const [i, src] of list.entries()) {
      try { return await loadOne(src); } catch {
        if (i === 0) { await new Promise((r) => setTimeout(r, 1200)); try { return await loadOne(src); } catch {} }
      }
    }
    return null;
  };
  const got = await Promise.race([tryAll(), new Promise((r) => setTimeout(() => r(undefined), 5000))]);
  o.img = got === undefined ? list[0] : got; // 超時：照放第一個（瀏覽器還在下載，到了就會出現）
}

function next() {
  if (!queue.length) { showing = false; return; }
  showing = true;
  if (isBusy() || document.hidden) { setTimeout(next, 800); return; }
  const o = queue[0];
  if (o.img && !o.ready) { o.ready = true; preload(o).finally(next); return; }
  queue.shift();
  if (o.fill) { const late = o.fill(); if (!late) { next(); return; } Object.assign(o, late); }
  o.sealDate ??= today();
  const done = () => setTimeout(next, 260);
  if (o.style === 'b') stampCard(o, done);
  else if (o.style === 'c') bookmark(o, done);
  else unlockCard(o, done);
}

/* ---------- A：解鎖小卡（跟收到蛋的小卡同一套，立繪從光裡浮上來） ---------- */
function unlockCard(o, done) {
  const d = document.createElement('dialog');
  d.className = `sheet dfx-card is-${o.kind}`;
  d.innerHTML = `<small class="dfx-card__eyebrow">${esc(o.eyebrow)}</small>`
    + `<div class="dfx-card__stage" aria-hidden="true"><span class="dfx-card__rays"></span><span class="dfx-card__halo"></span>${art(o, 'dfx-card')}<i class="dfx-card__sp s1">✦</i><i class="dfx-card__sp s2">✧</i><i class="dfx-card__sp s3">✦</i></div>`
    + `${o.tag ? `<span class="dfx-card__tag">${esc(o.tag)}</span>` : ''}<h2 class="dfx-card__title">${esc(o.title)}</h2>`
    + `${o.sub ? `<p class="dfx-card__sub">${esc(o.sub)}</p>` : ''}`
    + `<div class="dfx-card__actions"><button class="btn dfx-card__later" type="button">好</button><button class="btn dfx-card__go" type="button" autofocus>${esc(o.goLabel)}</button></div>`;
  document.body.append(d);
  const close = (go) => { d.close(); d.remove(); if (go) o.go?.(); done(); };
  d.querySelector('.dfx-card__later').addEventListener('click', () => close(false));
  d.querySelector('.dfx-card__go').addEventListener('click', () => close(true));
  d.addEventListener('cancel', (e) => { e.preventDefault(); close(false); });
  d.showModal();
  d.classList.add('is-in');
  navigator.vibrate?.([18, 40, 26]);
}

/* ---------- B：書頁蓋章（紙條滑上來、印章蓋下去，3.6 秒自己收起；點紙條去看） ---------- */
function stampCard(o, done) {
  const root = document.createElement('div');
  root.className = `dfx-stamp is-${o.kind}`;
  root.setAttribute('role', 'status');
  root.innerHTML = `<div class="dfx-stamp__paper"><small class="dfx-stamp__eyebrow">${esc(o.eyebrow)}</small>`
    + `<div class="dfx-stamp__body"><div class="dfx-stamp__art">${art(o, 'dfx-stamp')}</div>`
    + `<div class="dfx-stamp__text"><b>${esc(o.title)}</b>${o.sub ? `<span>${esc(o.sub)}</span>` : ''}</div></div>`
    + `<p class="dfx-stamp__hint">點一下${esc(o.goLabel)} ›</p>`
    + `<span class="dfx-stamp__seal" aria-hidden="true"><em>${esc(o.stamp)}</em><small>${esc(o.sealDate || '')}</small></span><i class="dfx-stamp__ink" aria-hidden="true"></i></div>`;
  document.body.append(root);
  let ended = false;
  const end = (go) => { if (ended) return; ended = true; clearTimeout(t); root.classList.add('is-out'); setTimeout(() => { root.remove(); if (go) o.go?.(); done(); }, reduce() ? 0 : 320); };
  root.addEventListener('click', (e) => end(Boolean(e.target.closest('.dfx-stamp__paper'))));
  const t = setTimeout(() => end(false), o.hold ?? 3600);
  requestAnimationFrame(() => root.classList.add('is-in'));
  setTimeout(() => navigator.vibrate?.([10, 30, 40]), reduce() ? 0 : 620); // 印章蓋下去那一下
}

/* ---------- C：頂部書籤條（從上面垂下來的書籤，5 秒收回；點了去看、往上滑收起） ---------- */
function bookmark(o, done) {
  const root = document.createElement('div');
  root.className = `dfx-mark is-${o.kind}`;
  root.setAttribute('role', 'status');
  root.innerHTML = `<div class="dfx-mark__art">${art(o, 'dfx-mark')}</div>`
    + `<div class="dfx-mark__text"><small>${esc(o.eyebrow)}</small><b>${esc(o.title)}</b>${o.sub ? `<span>${esc(o.sub)}</span>` : ''}</div>`
    + `<span class="dfx-mark__go">${esc(o.goLabel)} ›</span><i class="dfx-mark__tail" aria-hidden="true">✦</i><i class="dfx-mark__time" aria-hidden="true"></i>`
    + `${queue.length ? `<span class="dfx-mark__more">還有 ${queue.length} 則</span>` : ''}`;
  root.style.setProperty('--hold', `${(o.hold ?? 5000) / 1000}s`);
  document.body.append(root);
  let ended = false; let y0 = null;
  const end = (go) => { if (ended) return; ended = true; clearTimeout(t); root.classList.remove('is-in'); setTimeout(() => { root.remove(); if (go) o.go?.(); done(); }, reduce() ? 0 : 380); };
  root.addEventListener('click', () => end(true));
  root.addEventListener('touchstart', (e) => { y0 = e.touches[0].clientY; }, { passive: true });
  root.addEventListener('touchmove', (e) => { if (y0 != null && e.touches[0].clientY - y0 < -24) { y0 = null; end(false); } }, { passive: true });
  const t = setTimeout(() => end(false), o.hold ?? 5000);
  requestAnimationFrame(() => root.classList.add('is-in'));
  navigator.vibrate?.([14, 30, 20]);
}
