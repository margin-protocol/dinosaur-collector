// 營運「玩家」（湘 12/1 選 A）：玩家名冊（篩選／搜尋／排序）→ 點進去看單一玩家的進度、近 14 天上線、反饋時間軸。
// 只讀資料：進度讀玩家自己的雲端備份 backups/latest.json，上線日讀 /admin/player-days，待處理數量跟「審核」分頁同一份。
import { buildRow, rowTags, todoCount, filterRows, sortRows, FILTERS, SORTS, dayGrid, joinedDays, seenText, summarizeBackup, timelineItems, bugDraft } from './player-ops.js';

const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
const btn = (text, cls, fn) => { const b = Object.assign(el('button', cls, text), { type: 'button' }); b.addEventListener('click', fn); return b; };
const fmt = (iso) => (iso ? new Date(iso).toLocaleString('zh-TW', { timeZone: 'Asia/Taipei', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }) : '');
const num = (n) => Number(n || 0).toLocaleString('en-US');
const initial = (r) => (r.guest ? '訪' : [...r.name.trim()][0] || '?');

let deps = null; // { admin(), storeFor(id), players(), pending(), goMake(id, what), goInbox(), addBug(draft), canSign(), sendGift(id, {title, body, rewards}), giftsText(list) }
let rows = [];
let filter = 'todo';
let sort = 'seen';
let openId = null;
let run = 0;

function avatar(r, big = false) { return el('div', `pl-av${r.guest ? ' is-guest' : ''}${big ? ' is-big' : ''}`, initial(r)); }
function tagList(r) {
  const box = el('div', 'pl-tags');
  for (const [cls, text] of rowTags(r)) box.append(el('span', `pl-tag${cls ? ` is-${cls}` : ''}`, text));
  return box;
}
function sub(r) {
  if (r.guest) return '沒有邀請碼的訪客';
  if (!r.backup) return r.backupLoading ? '讀取進度中…' : '還沒有雲端備份';
  return `Lv.${r.backup.level} · 圖鑑 ${r.backup.dex}`;
}

function renderFilters() {
  $('pl-filter').replaceChildren(...Object.entries(FILTERS).map(([k, f]) => {
    const n = k === 'all' ? rows.length : rows.filter(f.test).length;
    const c = btn('', 'chip', () => { filter = k; renderList(); });
    c.dataset.filter = k; c.setAttribute('aria-pressed', String(k === filter));
    c.append(f.label, ' ', el('span', null, String(n)));
    return c;
  }));
}
function renderList() {
  renderFilters();
  const list = sortRows(filterRows(rows, filter, $('pl-search').value), sort);
  $('pl-list').replaceChildren(...(list.length ? list.map((r) => {
    const li = el('li', `pl${r.revoked ? ' is-off' : ''}`);
    const b = btn('', 'pl-row', () => openPlayer(r.id));
    b.setAttribute('aria-label', `${r.name}，${r.seenText || ''}`);
    const mid = el('div', 'pl-mid'); mid.append(el('b', null, r.name), el('small', null, sub(r)), tagList(r));
    const meta = el('div', 'pl-seen'); meta.append(el('i', `pl-dot is-${r.seenLevel}`), r.seenText || '—');
    b.append(avatar(r), mid, meta); li.append(b); return li;
  }) : [el('li', 'ops-empty', filter === 'todo' ? '現在沒有要處理的玩家 🎉' : '這一類沒有玩家。')]));
}

async function loadBackups(mine) {
  const targets = rows.filter((r) => !r.guest);
  targets.forEach((r) => { r.backupLoading = true; });
  let i = 0;
  const worker = async () => { // 一次最多讀 4 份，玩家多的時候不要一口氣塞爆
    while (i < targets.length) {
      const r = targets[i++];
      try { r.backup = summarizeBackup((await deps.storeFor(r.id).getJSON('backups/latest.json'))?.data); } catch { r.backup = null; }
      r.backupLoading = false;
      if (mine === run && !openId) renderList();
    }
  };
  await Promise.all(Array.from({ length: Math.min(4, targets.length) }, worker));
}

export async function refreshPlayers() {
  const mine = ++run;
  $('pl-status').textContent = '讀取中…';
  let days = null;
  try { days = (await deps.admin().playerDays()).days || {}; } catch { /* 後台還沒更新時：個人頁不畫格子 */ }
  if (mine !== run) return;
  const pending = deps.pending();
  const old = new Map(rows.map((r) => [r.id, r.backup]));
  rows = deps.players().map((p) => buildRow(p, { pending: pending.filter((x) => x.entry?.cloud?.id === p.id), days: days ? days[p.id] || [] : null, backup: old.get(p.id) || null }));
  $('pl-status').textContent = rows.length ? '' : '還沒有玩家：到「設定」新增邀請碼。';
  if (openId && rows.some((r) => r.id === openId)) void renderDetail(openId); else { openId = null; showRoster(); }
  void loadBackups(mine);
}

function showRoster() { $('pl-roster').hidden = false; $('pl-detail').hidden = true; renderList(); }
function openPlayer(id) { openId = id; $('pl-roster').hidden = true; $('pl-detail').hidden = false; void renderDetail(id); window.scrollTo({ top: 0 }); }

async function detailData(r) {
  const s = deps.storeFor(r.id);
  const [cards, replies, missions, letters] = await Promise.all([s.list('postcards'), s.list('postcard-replies'), r.guest ? [] : s.list('missions'), r.guest ? [] : s.list('letters')]);
  const postcards = await Promise.all(cards.filter((f) => f.name.endsWith('.json')).map(async (f) => ({ id: f.name.slice(0, -5), ...((await s.getJSON(f.path))?.data || {}) })));
  const photos = [];
  await Promise.all(missions.filter((f) => f.name.endsWith('.json')).map(async (f) => {
    const id = f.name.slice(0, -5);
    const subs = (await s.list(`submissions/${id}`)).filter((x) => x.name.endsWith('.jpg'));
    if (!subs.length) return;
    const title = (await s.getJSON(f.path))?.data?.payload?.title;
    await Promise.all(subs.map(async (x) => {
      const sid = x.name.slice(0, -4); const t = parseInt(sid.slice(0, -4), 36);
      const review = (await s.getJSON(`reviews/${id}__${sid}.json`))?.data?.payload;
      photos.push({ mission: id, sid, title, at: Number.isFinite(t) ? new Date(t).toISOString() : '', approved: review ? Boolean(review.approved) : null });
    }));
  }));
  const letterList = await Promise.all(letters.filter((f) => f.name.endsWith('.json')).map(async (f) => (await s.getJSON(f.path))?.data?.payload || {}));
  return timelineItems({ postcards, replies: new Set(replies.map((f) => f.name.replace(/\.json$/, ''))), photos, letters: letterList });
}

function timelineLi(r, x) {
  const li = el('li', `pl-tl__item is-${x.kind}${x.waiting ? ' is-waiting' : ''}`);
  const label = x.kind === 'postcard' ? (x.feedback === 'bug' ? '🐞 回報問題' : '📮 分享生活') : x.kind === 'photo' ? '📷 照片委託' : '✉️ 湘寄的紙條';
  li.append(el('time', null, [fmt(x.at), label, x.kind === 'postcard' && x.feedback === 'bug' ? x.device : ''].filter(Boolean).join(' · ')));
  if (x.kind === 'postcard') { li.append(el('p', 'pl-tl__text', (x.text || (x.photo ? '（只有照片）' : '（空白）')).slice(0, 400))); }
  else if (x.kind === 'photo') li.append(el('p', 'pl-tl__text', `「${x.title}」${x.approved == null ? '' : x.approved ? '已通過' : '退回了'}`));
  else li.append(el('p', 'pl-tl__text', `${x.title}${x.rewards && deps.giftsText ? `（🎁 ${deps.giftsText(x.rewards)}）` : x.gift ? '（附禮物）' : ''}`));
  const acts = el('div', 'pl-tags');
  if (x.waiting) acts.append(el('span', 'pl-tag is-hot', x.kind === 'photo' ? '待審' : '待回'));
  if (x.kind === 'postcard' && x.feedback === 'bug') {
    const b = btn('→ 加進 Bug 清單', 'pl-tag is-link', async () => { b.disabled = true; b.textContent = '加進中…'; const ok = await deps.addBug(bugDraft(r.name, x)); b.textContent = ok ? '已加進 Bug 清單 ✓' : '沒加成功，再按一次'; b.disabled = ok; });
    acts.append(b);
  }
  if (acts.childNodes.length) li.append(acts);
  return li;
}

// 寄禮物（湘 12/8）：能量／化石／討伐徽章自己填數量，蓋章後當成附禮物的紙條寄給這位玩家
const GIFT_KINDS = [
  { type: 'energy', label: '能量', icon: '⚡', max: 9999, quick: [100, 500] },
  { type: 'fossils', label: '化石', icon: '🦴', max: 9999, quick: [10, 50] },
  { type: 'badges', label: '討伐徽章', icon: '🛡️', max: 999, quick: [5, 20] },
];
// 蛋（湘 12/8 加）：顆數留空＝不送；冬日蛋活動還沒開先不放
const GIFT_EGGS = [['wish', '願望蛋'], ['weather', '天氣蛋'], ['cipher', '暗號蛋'], ['date', '約會蛋'], ['star', '星光蛋'], ['mohen', '墨痕蛋']];
const MAX_GIFTS = 8; // 一張紙條最多 8 樣（gifts.js MAX_REWARDS）
export const GIFT_DEFAULT_TITLE = '湘寄來的小禮物';
export const GIFT_DEFAULT_BODY = '謝謝你一直陪著小湘玩，這是一點小心意，收下吧！';
function giftPanel(r, onSent) {
  const box = el('section', 'pl-gift'); box.id = 'pl-gift'; box.hidden = true;
  box.append(el('h3', null, `🎁 寄禮物給 ${r.name}`));
  const grid = el('div', 'pl-gift__grid');
  const inputs = {};
  for (const k of GIFT_KINDS) {
    const tile = el('label', 'pl-gift__tile');
    const head = el('span', 'pl-gift__name'); head.append(el('i', null, k.icon), k.label);
    const inp = Object.assign(el('input'), { type: 'number', min: '0', max: String(k.max), inputMode: 'numeric', placeholder: '0', id: `pl-gift-${k.type}` });
    inp.setAttribute('aria-label', `${k.label}數量`);
    const quick = el('span', 'pl-gift__quick');
    for (const q of k.quick) quick.append(btn(`+${q}`, 'pl-gift__add', (e) => { e.preventDefault(); inp.value = String(Math.min(k.max, (Math.floor(Number(inp.value)) || 0) + q)); update(); }));
    tile.append(head, inp, quick); grid.append(tile); inputs[k.type] = inp;
  }
  const eggHead = el('h4', 'pl-gift__sub', '蛋'); const eggGrid = el('div', 'pl-gift__grid pl-gift__eggs');
  const eggInputs = {};
  for (const [id, name] of GIFT_EGGS) {
    const tile = el('label', 'pl-gift__tile is-egg');
    const head = el('span', 'pl-gift__name'); const img = Object.assign(el('img'), { src: `assets/eggs/${id}/shell.webp`, alt: '', loading: 'lazy' }); head.append(img, name);
    const row = el('span', 'pl-gift__eggrow');
    const inp = Object.assign(el('input'), { type: 'number', min: '0', max: '20', inputMode: 'numeric', placeholder: '0', id: `pl-gift-egg-${id}` }); inp.setAttribute('aria-label', `${name}顆數`);
    row.append(inp, btn('+1', 'pl-gift__add', (e) => { e.preventDefault(); inp.value = String(Math.min(20, (Math.floor(Number(inp.value)) || 0) + 1)); update(); }));
    tile.append(head, row); eggGrid.append(tile); eggInputs[id] = inp;
  }
  const charLbl = el('label', 'pl-gift__char'); charLbl.append(el('span', null, '指定居民的暗號蛋'));
  const charSel = el('select'); charSel.id = 'pl-gift-char'; charSel.append(Object.assign(el('option', null, '不送'), { value: '' }), ...(deps.characterOptions?.() || []).map(([v, t]) => Object.assign(el('option', null, t), { value: v })));
  charLbl.append(charSel);
  eggGrid.addEventListener('input', () => update()); charSel.addEventListener('change', () => update());
  const title = Object.assign(el('input', 'pl-gift__title'), { type: 'text', maxLength: 40, placeholder: `標題（空白＝${GIFT_DEFAULT_TITLE}）`, id: 'pl-gift-title' });
  const body = Object.assign(el('textarea', 'pl-gift__body'), { rows: 2, maxLength: 600, placeholder: `想說的話（空白＝${GIFT_DEFAULT_BODY}）`, id: 'pl-gift-body' });
  const preview = el('p', 'pl-gift__preview'); preview.id = 'pl-gift-preview';
  const send = btn('蓋章寄出', 'btn btn--small', () => void submit()); send.id = 'pl-gift-send';
  const status = el('p', 'hint pl-gift__status'); status.id = 'pl-gift-status'; status.setAttribute('aria-live', 'polite');
  const rewards = () => {
    const out = GIFT_KINDS.map((k) => ({ type: k.type, amount: Math.min(k.max, Math.floor(Number(inputs[k.type].value)) || 0) })).filter((x) => x.amount > 0);
    for (const [id] of GIFT_EGGS) { const n = Math.min(20, Math.floor(Number(eggInputs[id].value)) || 0); if (n > 0) out.push({ type: 'egg', egg: id, ...(n > 1 ? { count: n } : {}) }); }
    if (charSel.value) out.push({ type: 'character', no: charSel.value });
    return out;
  };
  let armed = 0;
  function update() { armed = 0; send.textContent = '蓋章寄出'; const list = rewards(); const tooMany = list.length > MAX_GIFTS; preview.textContent = tooMany ? `一張紙條最多 ${MAX_GIFTS} 樣，現在 ${list.length} 樣，拿掉幾樣或分兩張寄` : list.length ? `${r.name}會收到：${deps.giftsText(list)}` : '填上數量（可以只填一樣）'; preview.classList.toggle('is-warn', tooMany); send.disabled = !list.length || tooMany || !deps.canSign?.(); if (!deps.canSign?.()) status.textContent = '要先到「設定」準備好印章才能寄。'; }
  grid.addEventListener('input', update);
  async function submit() {
    const list = rewards(); if (!list.length) return;
    // 寄出去就收不回已領的禮物，按兩次才寄
    if (Date.now() - armed > 6000) { armed = Date.now(); send.textContent = `再按一次寄給${r.name}`; status.textContent = `確認：${deps.giftsText(list)}`; return; }
    armed = 0; send.disabled = true; send.textContent = '蓋章中…'; status.textContent = '';
    try {
      await deps.sendGift(r.id, { title: title.value.trim() || GIFT_DEFAULT_TITLE, body: body.value.trim() || GIFT_DEFAULT_BODY, rewards: list });
      for (const i of [...Object.values(inputs), ...Object.values(eggInputs)]) i.value = ''; charSel.value = ''; title.value = ''; body.value = '';
      update(); status.textContent = `寄出了！${r.name}下次打開遊戲會收到紙條，拆開領${deps.giftsText(list)}。`;
      onSent?.();
    } catch (err) { send.textContent = '蓋章寄出'; send.disabled = false; status.textContent = `寄送失敗：${err.message}`; }
  }
  box.append(grid, eggHead, eggGrid, charLbl, title, body, preview, el('div', 'row', null), status);
  box.querySelector('.row').append(send);
  update();
  return box;
}

async function renderDetail(id) {
  const r = rows.find((x) => x.id === id); if (!r) { showRoster(); return; }
  const box = $('pl-detail');
  const back = btn('‹ 玩家名冊', 'pl-back', () => { openId = null; showRoster(); });
  const hero = el('div', 'pl-hero');
  const who = el('div'); who.append(el('h2', null, r.name));
  const line = el('small', 'pl-hero__line'); line.append(el('i', `pl-dot is-${r.seenLevel}`), r.guest ? `${r.seenText || ''}・訪客沒有遊戲進度` : `${r.seen ? `${seenText(r.seen)} 連上` : '還沒連上過'}${r.created ? ` · 加入第 ${joinedDays(r.created)} 天` : ''}`);
  who.append(line); hero.append(avatar(r, true), who);
  const parts = [back, hero];
  if (!r.guest) {
    const b = r.backup;
    const stats = el('div', 'pl-stats');
    for (const [v, k] of [[b ? b.level : '—', '等級'], [b ? b.dex : '—', '圖鑑'], [b ? num(b.hatched) : '—', '孵化'], [b ? num(b.fossils) : '—', '化石']]) { const d = el('div', 'pl-stat'); d.append(el('b', null, String(v)), el('small', null, k)); stats.append(d); }
    parts.push(stats, el('p', 'hint pl-backup', b ? `${b.rank} · 進度來自 ${fmt(b.at)} 的雲端備份` : r.backupLoading ? '讀取進度中…' : '還沒有雲端備份，看不到進度。'));
    if (r.days) {
    const grid = dayGrid(r.days, 14);
    const days = el('div', 'pl-days'); days.setAttribute('aria-label', `近 14 天有 ${grid.filter((d) => d.on).length} 天連上`);
    for (const d of grid) { const i = el('i', d.on ? 'is-on' : ''); i.title = d.day; days.append(i); }
    const lbl = el('div', 'pl-days__lbl'); lbl.append(el('span', null, grid[0].day.slice(5).replace('-', '/')), el('span', null, '今天'));
    parts.push(el('h3', null, `近 14 天上線 · ${grid.filter((d) => d.on).length} 天`), days, lbl);
    }
  }
  const tlHead = el('h3', null, '反饋與照片');
  const tl = el('ol', 'pl-tl'); tl.append(el('li', 'ops-empty', '讀取中…'));
  parts.push(tlHead, tl);
  const acts = el('div', 'row pl-acts');
  if (todoCount(r)) acts.append(btn('去審核', 'btn btn--small', () => deps.goInbox()));
  let gift = null;
  if (!r.guest && !r.revoked) {
    gift = giftPanel(r, () => void reloadTimeline());
    const g = btn('🎁 寄禮物', 'btn btn--quiet btn--small', () => { gift.hidden = !gift.hidden; g.setAttribute('aria-expanded', String(!gift.hidden)); if (!gift.hidden) gift.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
    g.id = 'pl-gift-open'; g.setAttribute('aria-expanded', 'false');
    acts.append(g, btn('寄紙條', `btn ${todoCount(r) ? 'btn--quiet ' : ''}btn--small`, () => deps.goMake(r.id, 'letter')), btn('出委託', 'btn btn--quiet btn--small', () => deps.goMake(r.id, 'mission')));
  }
  if (acts.childNodes.length) parts.push(acts);
  if (gift) parts.push(gift);
  box.replaceChildren(...parts);
  async function reloadTimeline() {
    try {
      const items = await detailData(r);
      if (openId !== id) return;
      const waiting = items.filter((x) => x.waiting).length;
      tlHead.querySelector('small')?.remove();
      if (waiting) tlHead.append(el('small', null, `${waiting} 則待處理`));
      tl.replaceChildren(...(items.length ? items.slice(0, 40).map((x) => timelineLi(r, x)) : [el('li', 'ops-empty', '還沒有寄過東西。')]));
    } catch (err) { if (openId === id) tl.replaceChildren(el('li', 'ops-empty', `讀不到：${err.message}`)); }
  }
  await reloadTimeline();
}

export function initPlayers(d) {
  deps = d;
  $('pl-sort').replaceChildren(...Object.entries(SORTS).map(([k, v]) => Object.assign(el('option', null, v), { value: k })));
  $('pl-sort').addEventListener('change', () => { sort = $('pl-sort').value; renderList(); });
  $('pl-search').addEventListener('input', () => renderList());
  $('pl-refresh').addEventListener('click', async () => { $('pl-status').textContent = '讀取中…'; await deps.refreshInbox?.(); void refreshPlayers(); });
}
