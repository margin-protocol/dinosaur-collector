// 今日巡邏寶箱的開箱演出（湘 12/20「讓他們有開寶箱的感覺」）
// 獎勵在 battle.openWildChest 已經發好，這裡只負責演出。
// 三種樣式給湘挑：A 點一下開箱（彈跳等你點，蓋子彈開、獎勵一件件跳出來）
//                B 敲三下（每敲一下晃得更大、縫裡透光，第三下爆開）
//                C 戰報裡開（不另開視窗，寶箱放在戰報獎勵上面，點了就地打開）
// 不用紅點；動畫只動 transform/opacity（iPhone Safari 動 filter 會卡在洗白）。

const esc = (t = '') => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const buzz = (p) => { try { navigator.vibrate?.(p); } catch {} };

// 寶箱：木頭箱身＋玫瑰金包邊，蓋子單獨一組好掀開
export const CHEST_SVG = `<svg class="wcx-chest" viewBox="0 0 160 140" aria-hidden="true">
  <defs>
    <linearGradient id="wcxWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a5a3c"/><stop offset="1" stop-color="#5e3121"/></linearGradient>
    <linearGradient id="wcxLid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b06a47"/><stop offset="1" stop-color="#7a412b"/></linearGradient>
    <linearGradient id="wcxMetal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f8dccd"/><stop offset=".4" stop-color="#c58d7a"/><stop offset=".65" stop-color="#f6d5c5"/><stop offset="1" stop-color="#8a5a4e"/></linearGradient>
    <radialGradient id="wcxGlow" cx=".5" cy=".9" r=".7"><stop offset="0" stop-color="#fff4d8"/><stop offset=".5" stop-color="#ffd9a0" stop-opacity=".8"/><stop offset="1" stop-color="#ffd9a0" stop-opacity="0"/></radialGradient>
  </defs>
  <ellipse cx="80" cy="132" rx="58" ry="7" fill="#00000055"/>
  <g class="wcx-chest__body">
    <rect x="22" y="66" width="116" height="62" rx="6" fill="url(#wcxWood)"/>
    <rect x="22" y="66" width="116" height="62" rx="6" fill="none" stroke="url(#wcxMetal)" stroke-width="4"/>
    <rect x="44" y="66" width="10" height="62" fill="url(#wcxMetal)"/><rect x="106" y="66" width="10" height="62" fill="url(#wcxMetal)"/>
    <path d="M30 86h100M30 106h100" stroke="#00000033" stroke-width="2"/>
    <rect class="wcx-chest__mouth" x="26" y="62" width="108" height="8" rx="3" fill="url(#wcxGlow)"/>
  </g>
  <g class="wcx-chest__lid">
    <path d="M20 70 V52 Q20 22 80 22 Q140 22 140 52 V70 Z" fill="url(#wcxLid)"/>
    <path d="M20 70 V52 Q20 22 80 22 Q140 22 140 52 V70 Z" fill="none" stroke="url(#wcxMetal)" stroke-width="4"/>
    <path d="M44 70 V30 M116 70 V30" stroke="url(#wcxMetal)" stroke-width="10"/>
    <path d="M26 46 Q80 36 134 46" stroke="#ffffff22" stroke-width="3" fill="none"/>
  </g>
  <g class="wcx-chest__lock">
    <rect x="68" y="60" width="24" height="26" rx="5" fill="url(#wcxMetal)"/>
    <circle cx="80" cy="71" r="3.4" fill="#5e3121"/><rect x="78.6" y="72" width="2.8" height="7" rx="1.2" fill="#5e3121"/>
  </g>
  <g class="wcx-chest__cracks" stroke="#ffe7b8" stroke-width="2.4" stroke-linecap="round" fill="none">
    <path class="c1" d="M34 70 l6 10 l-4 8"/><path class="c2" d="M126 70 l-7 9 l5 9"/><path class="c3" d="M60 70 l-3 12 l5 6 M100 70 l4 11 l-6 8"/>
  </g>
</svg>`;

// 獎勵小格：願望蛋用蛋殼圖，其他用 emoji
export function chestItems(chest, ING = {}) {
  const items = [];
  if (chest.kind === 'wish') items.push({ img: 'assets/eggs/wish/shell.webp', icon: '🥚', label: '願望蛋', n: '×1' });
  else if (chest.kind === 'candy') items.push({ icon: '🍬', label: `${chest.rarity || 'R'} 星光糖`, n: '×1' });
  else items.push({ icon: '🦴', label: '化石', n: `×${chest.n || 15}` });
  for (const id of chest.ingredients || []) items.push({ icon: ING[id]?.icon || '🧺', label: ING[id]?.name || '食材', n: '×1' });
  return items;
}
const itemHtml = (it, i) => `<li class="wcx-item" style="--i:${i}"><span class="wcx-item__art">${it.img ? `<img src="${esc(it.img)}" alt="">` : esc(it.icon)}</span><b>${esc(it.label)}</b><small>${esc(it.n)}</small></li>`;
const RAYS = '<span class="wcx-rays" aria-hidden="true"></span><span class="wcx-burst" aria-hidden="true"></span><i class="wcx-sp s1">✦</i><i class="wcx-sp s2">✧</i><i class="wcx-sp s3">✦</i><i class="wcx-sp s4">✧</i>';

/* ---------- A／B：開一個視窗 ---------- */
// opts：{ chest, ING, style: 'a'|'b', count, onDone }
export function playWildChest({ chest, ING, style = 'a', count = 4, onDone } = {}) {
  if (!chest) { onDone?.(); return null; }
  const items = chestItems(chest, ING);
  const d = document.createElement('dialog');
  d.className = `sheet wcx wcx--${style}`;
  const hint = style === 'b' ? '敲三下打開它！' : '點一下打開';
  d.innerHTML = `<small class="wcx__eyebrow">DAILY PATROL · 今日巡邏寶箱</small>`
    + `<h2 class="wcx__title">今天 ${count} 隻都打跑了！</h2>`
    + `<button class="wcx__stage" type="button" aria-label="${hint}">${RAYS}${CHEST_SVG}<span class="wcx__knocks" aria-hidden="true">${style === 'b' ? '<i></i><i></i><i></i>' : ''}</span></button>`
    + `<p class="wcx__hint">${hint}</p>`
    + `<ul class="wcx__items">${items.map(itemHtml).join('')}</ul>`
    + `<p class="wcx__note">已經放進背包了，明天還有新的寶箱。</p>`
    + `<div class="wcx__actions"><button class="btn wcx__ok" type="button">收下</button></div>`;
  document.body.append(d);
  const stage = d.querySelector('.wcx__stage');
  let hits = 0; let opened = false;
  const open = () => {
    if (opened) return; opened = true;
    d.classList.remove('is-knock1', 'is-knock2');
    d.classList.add('is-open');
    stage.setAttribute('aria-label', '已經打開了'); stage.tabIndex = -1;
    d.querySelector('.wcx__hint').textContent = '打開了！';
    buzz([30, 50, 60]);
    setTimeout(() => d.querySelector('.wcx__ok')?.focus(), reduce() ? 0 : 1200);
  };
  stage.addEventListener('click', () => {
    if (opened) return;
    if (style !== 'b') { open(); return; }
    hits += 1;
    d.querySelectorAll('.wcx__knocks i').forEach((x, i) => x.classList.toggle('is-on', i < hits));
    if (hits >= 3) { open(); return; }
    d.classList.remove('is-knock1', 'is-knock2'); void stage.offsetWidth; // 重播晃動
    d.classList.add(`is-knock${hits}`);
    d.querySelector('.wcx__hint').textContent = hits === 1 ? '裡面有東西在發光……再敲兩下' : '快開了！最後一下';
    buzz(hits === 1 ? 18 : 30);
  });
  const close = () => { if (!d.open) return; d.close(); d.remove(); onDone?.(); };
  d.querySelector('.wcx__ok').addEventListener('click', () => { if (!opened) { open(); return; } close(); });
  d.addEventListener('cancel', (e) => { e.preventDefault(); if (!opened) open(); else close(); });
  d.showModal();
  requestAnimationFrame(() => d.classList.add('is-in'));
  return d;
}

/* ---------- C：在戰報裡開 ---------- */
export function wildChestInline(chest, ING, count = 4) {
  const items = chestItems(chest, ING);
  const box = document.createElement('div');
  box.className = 'wcx-inline';
  box.innerHTML = `<button class="wcx__stage" type="button" aria-label="打開今日巡邏寶箱">${RAYS}${CHEST_SVG}</button>`
    + `<div class="wcx-inline__text"><small>今日巡邏寶箱</small><b>${count} 隻都打跑了！</b><span class="wcx__hint">點寶箱打開</span></div>`
    + `<ul class="wcx__items">${items.map(itemHtml).join('')}</ul>`;
  const stage = box.querySelector('.wcx__stage');
  stage.addEventListener('click', () => {
    if (box.classList.contains('is-open')) return;
    box.classList.add('is-open'); box.querySelector('.wcx__hint').textContent = '已經放進背包了';
    buzz([30, 50, 60]);
  });
  requestAnimationFrame(() => box.classList.add('is-in'));
  return box;
}
