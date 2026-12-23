// Home display preferences are separate from the unchanged game save.
import { CHARACTERS, characterSources, loadWithFallback } from './eggs.js';
import { createLiveDoll, rigFor } from './home-rig.js';

export const ROOM_KEY = 'siang-collector:residents:v1';
export const ROOM_LIMIT = 3;
export const AUTO_SWAP_KEY = 'siang-collector:auto-swap:v1'; // 好感滿了自動換人（12/5，預設開，'0' 關）
export function autoSwapOn() { try { return localStorage.getItem(AUTO_SWAP_KEY) !== '0'; } catch { return true; } }
export function setAutoSwap(on) { try { localStorage.setItem(AUTO_SWAP_KEY, on ? '1' : '0'); } catch { /* 存不了就照預設 */ } }
export function residentsFor(dex) {
  const owned = Object.keys(CHARACTERS).filter(no => dex[no]);
  try {
    const raw = localStorage.getItem(ROOM_KEY);
    if (raw !== null) {
      const saved = JSON.parse(raw);
      if (Array.isArray(saved)) return [...new Set(saved)].filter(no => owned.includes(no)).slice(0, ROOM_LIMIT);
    }
  } catch { /* Malformed preferences never alter the game save. */ }
  return owned.slice(0, ROOM_LIMIT);
}
export function saveResidents(ids) {
  try { localStorage.setItem(ROOM_KEY, JSON.stringify(ids)); return true; }
  catch { return false; }
}
export function welcomeResident(no, dex) {
  if (!CHARACTERS[no] || !dex[no]) return;
  const beforeArrival = { ...dex };
  delete beforeArrival[no];
  const current = residentsFor(beforeArrival);
  if (current.length < ROOM_LIMIT) current.push(no);
  // Freeze the previous residents even when an implicit default home was full.
  saveResidents(current);
}

const reduceMotion = () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// 靜態立繪的「紙偶」動畫：呼吸、一跳一跳地在地板上走、轉身翻面；不需要額外素材
// 畫得出來就換成會動的畫布（home-rig.js）：帶場景的（沙發、車子、舞台）留在原地動，其他人照樣走來走去；畫不出來就退回紙偶
function createDoll(no, portrait) {
  const doll = portrait.querySelector('.doll');
  const rig = rigFor(no);
  let live = null; let redraw = Boolean(rig); let lost = 0;
  let x = 0.5; let timer = null; let running = false; let facing = 1;
  // 切到別的 App 太久或記憶體不夠，手機會把畫布收走：先退回紙偶，兩秒後（或下次回到主頁）重畫，被收走三次就不再試
  function draw() {
    if (!redraw) return;
    redraw = false;
    live = createLiveDoll(no, rig, doll, (taken) => {
      live = null; redraw = taken && ++lost < 3;
      if (!running) return;
      schedule(3000);
      if (redraw) setTimeout(() => { if (running) { draw(); live?.start(); } }, 2000);
    });
  }
  draw();
  const place = (ms) => { portrait.style.transitionDuration = `${ms}ms`; portrait.style.left = `${x * 100}%`; };
  function step() {
    if (!running || live?.still()) return;
    if (reduceMotion() || Math.random() < 0.45) { schedule(3500 + Math.random() * 4500); return; }
    const target = 0.3 + Math.random() * 0.4;
    const dist = Math.abs(target - x);
    if (dist < 0.05) { schedule(2500); return; }
    facing = target > x ? 1 : -1;
    doll.style.setProperty('--face', facing);
    const ms = Math.round(dist * 9000);
    portrait.classList.add('is-walking');
    x = target; place(ms);
    timer = setTimeout(() => { portrait.classList.remove('is-walking'); schedule(3000 + Math.random() * 5000); }, ms);
  }
  function schedule(ms) { clearTimeout(timer); timer = setTimeout(step, ms); }
  place(0);
  return {
    start() { if (running) return; running = true; draw(); live?.start(); schedule(1500 + Math.random() * 2500); },
    stop() { running = false; clearTimeout(timer); live?.stop(); portrait.classList.remove('is-walking'); },
    destroy() { this.stop(); redraw = false; live?.destroy(); },
    // 講比較長的話先站好，講完再走（話泡泡的位置是開口那一刻算的，走開就對不上）
    stay(ms) {
      if (!running || live?.still()) return;
      const width = portrait.parentElement?.clientWidth;
      if (width) x = parseFloat(getComputedStyle(portrait).left) / width;
      portrait.classList.remove('is-walking'); place(0); schedule(ms);
    },
    // 會動的居民自己有反應（笑瞇瞇、貓甩尾、開關燈）；帶場景又有笑臉的回傳 true，不用再整張跳一下
    react(event) { if (!live?.live()) return false; if (event) live.tap(event); else live.joy(); return live.still() && live.smiles(); },
  };
}

// 摸摸頭：在小湘身上來回滑動一段距離就算摸到了
function attachPetting(el, onPet) {
  let last = null; let travel = 0; let petted = false;
  // 手勢期間在 window 上追蹤，手指滑過其他小湘也不會中斷
  const move = (e) => {
    if (!last || petted) return;
    travel += Math.hypot(e.clientX - last.x, e.clientY - last.y);
    last = { x: e.clientX, y: e.clientY };
    if (travel > 140) { petted = true; onPet(); }
  };
  const end = () => { last = null; removeEventListener('pointermove', move); removeEventListener('pointerup', end); removeEventListener('pointercancel', end); };
  el.addEventListener('pointerdown', (e) => {
    last = { x: e.clientX, y: e.clientY }; travel = 0; petted = false;
    addEventListener('pointermove', move); addEventListener('pointerup', end); addEventListener('pointercancel', end);
  });
  // 摸頭的手勢不算點擊
  el.addEventListener('click', (e) => { if (petted) { e.stopImmediatePropagation(); e.preventDefault(); petted = false; } }, true);
}

export function createRoom(host, onGreet, onPet = () => {}) {
  let signature = null;
  let actors = [];
  let lanes = [];
  let active = false;
  const applyActivity = () => {
    host.dataset.active = String(active);
    actors.forEach(actor => active ? actor.start() : actor.stop());
  };
  const laneOf = (no) => lanes.find(l => l.no === no);
  function hearts(no, count = 5, glyph = '♥') {
    const l = laneOf(no); if (!l || reduceMotion()) return;
    const anchor = l.portrait.getBoundingClientRect(); const box = l.lane.getBoundingClientRect();
    for (let i = 0; i < count; i += 1) {
      const h = document.createElement('i'); h.className = 'room-heart'; h.textContent = glyph;
      h.style.left = `${anchor.left - box.left + anchor.width * (0.3 + Math.random() * 0.4)}px`;
      h.style.bottom = `${box.bottom - anchor.top - anchor.height * 0.15}px`;
      h.style.setProperty('--dx', `${(Math.random() - 0.5) * 60}px`);
      h.style.animationDelay = `${i * 90}ms`;
      h.addEventListener('animationend', () => h.remove(), { once: true });
      l.lane.append(h);
    }
  }
  function bubble(no, text, ms = 2600, cls = '') {
    const l = laneOf(no); if (!l) return;
    l.lane.querySelector('.resident-bubble')?.remove();
    const b = document.createElement('span'); b.className = `resident-bubble ${cls}`.trim(); b.textContent = text;
    const anchor = l.portrait.getBoundingClientRect(); const box = l.lane.getBoundingClientRect();
    b.style.left = `${anchor.left - box.left + anchor.width / 2}px`;
    b.style.bottom = `${box.bottom - anchor.top - anchor.height * 0.08}px`;
    b.style.animation = 'none'; // 彈出來的動畫一開始是縮小的，先量好位置再播
    l.lane.append(b);
    // 後排小湘站得比較高，對話框會往上頂到標題區、被「今天的事」按鈕蓋住：往下挪到看得到的地方，左右也不超出螢幕
    // 左右先收進螢幕內，再看上方有沒有被「今天的事」「探索附近」按鈕和牆上的照片蓋住
    const vw = document.documentElement.clientWidth;
    let from = 8, to = vw - 8;
    if (cls === 'is-recall') { // 字多的那種：放在左邊點心和右邊選單中間，不蓋到按鈕
      const edge = (sel) => [...document.querySelectorAll(sel)].map((el) => el.getBoundingClientRect()).filter((o) => o.width);
      from = Math.max(from, ...edge('.room-snack').map((o) => o.right + 6)); to = Math.min(to, ...edge('.room-letter').map((o) => o.left - 4));
      b.style.maxWidth = `${Math.min(250, to - from)}px`;
    }
    let r = b.getBoundingClientRect();
    if (r.left < from) b.style.left = `${parseFloat(b.style.left) + (from - r.left)}px`;
    else if (r.right > to) b.style.left = `${parseFloat(b.style.left) - (r.right - to)}px`;
    r = b.getBoundingClientRect();
    const blockers = ['today-strip', 'explore', 'home-subtitle', 'wall-photo'].map((id) => document.getElementById(id)).filter((el) => el && !el.hidden)
      .map((el) => el.getBoundingClientRect()).filter((o) => o.width && o.right > r.left && o.left < r.right && o.top < r.bottom);
    const safeTop = Math.max(8, ...blockers.map((o) => o.bottom + 6));
    if (r.top < safeTop) b.style.bottom = `${parseFloat(b.style.bottom) - (safeTop - r.top)}px`;
    r = b.getBoundingClientRect(); // 泡泡往旁邊挪過的話，尖角還是對著說話的那位
    b.style.setProperty('--tail', `${Math.max(14, Math.min(r.width - 14, anchor.left + anchor.width / 2 - r.left))}px`);
    b.style.animation = '';
    setTimeout(() => b.remove(), ms);
  }
  // 說一件一起做過的事（居民記得你，健檢 E9）：站好、字大一點
  function tell(no, text, ms) { laneOf(no)?.doll?.stay(ms); happy(no); bubble(no, text, ms, 'is-recall'); }
  // 打招呼後在小湘旁邊冒出「看圖鑑」小按鈕，幾秒後消失
  function peek(no, onOpen, ms = 4000) {
    const l = laneOf(no); if (!l) return;
    host.querySelector('.resident-dex')?.remove();
    const b = document.createElement('button'); b.type = 'button'; b.className = 'resident-dex'; b.dataset.character = no;
    b.textContent = '看圖鑑 ›'; b.setAttribute('aria-label', `打開${CHARACTERS[no].name}的圖鑑`);
    const anchor = l.portrait.getBoundingClientRect(); const box = host.getBoundingClientRect();
    // 放在小湘腳邊、置中；避開右邊那排選單
    b.style.left = `${Math.max(48, Math.min(box.width * 0.6, anchor.left - box.left + anchor.width / 2))}px`;
    b.style.top = `${anchor.top - box.top + anchor.height * 0.72}px`;
    b.addEventListener('click', (e) => { e.stopPropagation(); b.remove(); onOpen(no); });
    host.append(b);
    clearTimeout(b.timer); setTimeout(() => b.remove(), ms);
  }
  // 崩潰德寶被狂戳：頭頂的小鴨掉下來
  function duck(no) {
    const l = laneOf(no); if (!l) return;
    const anchor = l.portrait.getBoundingClientRect(); const box = l.lane.getBoundingClientRect();
    const d = document.createElement('span'); d.className = 'room-duck'; d.textContent = '🐤'; d.setAttribute('aria-hidden', 'true');
    d.style.left = `${anchor.left - box.left + anchor.width * 0.5}px`; d.style.top = `${anchor.top - box.top + anchor.height * 0.02}px`;
    d.style.setProperty('--fall', `${anchor.height * 0.82}px`);
    l.lane.append(d); setTimeout(() => d.remove(), 2600);
  }
  // 被狂戳：扁扁地壓下去再彈回來
  function squish(no) {
    const l = laneOf(no); if (!l) return;
    l.portrait.classList.remove('is-squished', 'is-happy'); void l.portrait.offsetWidth; l.portrait.classList.add('is-squished');
    setTimeout(() => l.portrait.classList.remove('is-squished'), 700);
  }
  function happy(no, event = null) {
    const l = laneOf(no); if (!l || l.doll?.react(event)) return;
    if (l.doll) { l.portrait.classList.remove('is-happy'); void l.portrait.offsetWidth; l.portrait.classList.add('is-happy'); }
    else actors.forEach(a => a.cheer());
  }
  return {
    update(dex) {
      const ids = residentsFor(dex);
      const next = ids.join(',');
      if (next === signature) return ids;
      actors.forEach(actor => actor.destroy());
      actors = []; lanes = [];
      host.replaceChildren();
      host.dataset.count = ids.length;
      signature = next;
      ids.forEach((no, index) => {
        const character = CHARACTERS[no];
        const lane = document.createElement('div');
        lane.className = `resident-slot resident-slot--${index}`;
        lane.dataset.character = no;
        if (rigFor(no)?.hits) lane.classList.add('is-scene'); // 有東西可以點的往左站一點
        let portrait; let doll = null;
        {
          portrait = document.createElement('button');
          portrait.type = 'button';
          portrait.className = 'resident-static';
          const inner = document.createElement('span'); inner.className = 'doll';
          const image = document.createElement('img');
          image.alt = character.name;
          image.draggable = false;
          loadWithFallback(image, characterSources(character.image));
          inner.append(image);
          const shadow = document.createElement('span'); shadow.className = 'doll__shadow';
          portrait.append(shadow, inner);
          lane.append(portrait);
          doll = createDoll(no, portrait);
          actors.push(doll);
          portrait.addEventListener('animationend', (e) => { if (e.animationName === 'doll-happy') portrait.classList.remove('is-happy'); });
        }
        portrait.setAttribute('role', 'button');
        portrait.tabIndex = 0;
        portrait.setAttribute('aria-label', `與${character.name}打招呼（來回滑動可以摸摸頭）`);
        portrait.addEventListener('click', (event) => { happy(no, event); hearts(no, 3); onGreet(character); });
        attachPetting(portrait, () => { happy(no); hearts(no, 7); onPet(character); });
        if (portrait.tagName !== 'BUTTON') portrait.addEventListener('keydown', event => {
          if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onGreet(character); }
        });
        const label = document.createElement('span');
        label.className = 'resident-name';
        label.textContent = character.name;
        if (doll) portrait.append(label); else lane.append(label);
        host.append(lane);
        lanes.push({ no, lane, portrait, doll });
      });
      applyActivity();
      return ids;
    },
    setActive(value) { if (value !== active) { active = value; applyActivity(); } },
    cheer() { actors.forEach(actor => actor.cheer?.()); },
    residents: () => lanes.map(l => l.no),
    isActive: () => active,
    hearts, bubble, tell, happy, peek, squish, duck,
  };
}
