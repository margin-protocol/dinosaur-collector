// MARGIN OS｜頁邊工作台：純函式（畫面在 os.js）。資料是後台 /admin/os 回來的 events（server/worker.js osNormalize）。
export const STAGES = ['1 靈感池', '2 企劃中', '3 規格確認', '4 製作中', '5 測試中', '6 待上架', '7 活動營運', '8 結案歸檔'];
export const STAGE_SHORT = ['靈感', '企劃', '規格', '製作', '測試', '待上架', '營運', '歸檔'];
export const WIP = { 大型副本: 1, 節慶活動: 1 };
export const CATS = ['決定', '文案', '美術', '程式'];
export const WHO_OF = { 決定: '湘', 文案: '皮寶', 美術: '湘', 程式: '德寶' };
const TZ = 8 * 3600e3;
const WEEK = ['日', '一', '二', '三', '四', '五', '六'];

export const stageIndex = (e) => Math.max(0, STAGES.indexOf(e.stage));
export const stageName = (e) => String(e.stage || '').replace(/^\d\s*/, '');
export const inWip = (e) => { const i = stageIndex(e); return i >= 1 && i <= 4; };
export const live = (e) => stageIndex(e) === 6;
export const parseTime = (s) => { if (!s || !/^\d{4}-\d{2}-\d{2}/.test(s)) return NaN; return Date.parse(/T/.test(s) ? s : `${s}T00:00+08:00`); };
const hasTime = (s) => /T\d{2}:\d{2}/.test(s || '');
// 台灣時間的年月日
export const tw = (ms) => { const d = new Date(ms + TZ); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), w: d.getUTCDay(), hh: d.getUTCHours(), mm: d.getUTCMinutes() }; };
export const dayKey = (ms) => { const t = tw(ms); return `${t.y}-${String(t.m).padStart(2, '0')}-${String(t.d).padStart(2, '0')}`; };
export const md = (ms) => { const t = tw(ms); return `${t.m}/${t.d}`; };
export const fmt = (s, { week = true } = {}) => {
  const ms = parseTime(s); if (Number.isNaN(ms)) return s || '';
  const t = tw(ms); return `${t.m}/${t.d}${week ? `（${WEEK[t.w]}）` : ''}${hasTime(s) ? ` ${String(t.hh).padStart(2, '0')}:${String(t.mm).padStart(2, '0')}` : ''}`;
};
export const daysUntil = (ms, now) => Math.round((parseTime(dayKey(ms)) - parseTime(dayKey(now))) / 86400e3);

export function progress(e) {
  const by = Object.fromEntries(CATS.map((c) => [c, { done: 0, total: 0 }]));
  for (const it of e.items || []) { const b = by[it.cat] || (by[it.cat] = { done: 0, total: 0 }); b.total += 1; if (it.done) b.done += 1; }
  const total = (e.items || []).length; const done = (e.items || []).filter((i) => i.done).length;
  return { by, total, done };
}
export function stats(events) {
  const open = events.filter((e) => stageIndex(e) < 7);
  return {
    live: open.filter(live).length,
    making: open.filter(inWip).length,
    decide: open.reduce((n, e) => n + (e.items || []).filter((i) => i.cat === '決定' && !i.done).length + (e.decideBy && !(e.items || []).some((i) => i.cat === '決定') ? 1 : 0), 0),
  };
}
export function wipSlots(events) {
  const out = {};
  for (const size of Object.keys(WIP)) {
    const using = events.filter((e) => e.size === size && inWip(e));
    const queue = events.filter((e) => e.size === size && stageIndex(e) === 0);
    out[size] = { limit: WIP[size], using, queue, over: using.length > WIP[size] };
  }
  out.小型更新 = { limit: Infinity, using: events.filter((e) => e.size === '小型更新' && inWip(e)), queue: [] };
  return out;
}
// 日曆上的事件點：開始、結束、上線、決定期限、中途節點（marks: "時間 名稱; 時間 名稱"）
export function moments(events) {
  const out = [];
  for (const e of events) {
    if (stageIndex(e) >= 7) continue;
    const add = (s, kind, label) => { const ms = parseTime(s); if (!Number.isNaN(ms)) out.push({ ms, s, kind, label, e }); };
    if (e.launch && e.launch !== e.start) add(e.launch, 'launch', '上線');
    // 宣傳（湘 12/4）：上線／開始前一天 Po 文
    const go = parseTime(e.launch || e.start); if (!Number.isNaN(go) && stageIndex(e) > 0) { const d = dayKey(go - 86400e3); out.push({ ms: parseTime(d), s: d, kind: 'promo', label: 'Po 文宣傳', e }); }
    if (e.start) add(e.start, stageIndex(e) >= 6 ? 'start' : 'launch', stageIndex(e) >= 6 ? '開始' : '上線');
    if (e.end) add(e.end, 'end', '結束');
    if (e.decideBy) add(e.decideBy, 'decide', '要決定');
    for (const part of String(e.marks || '').split(';')) {
      const [s, ...rest] = part.trim().split(/\s+/); if (!s) continue; const name = rest.join(' ');
      add(s, 'mark', name);
      // 分卷開放（例：上卷開、下卷開）也提醒前一天 Po 文
      const t = parseTime(s); if (/開/.test(name) && !Number.isNaN(t) && t !== go && stageIndex(e) > 0) { const d = dayKey(t - 86400e3); out.push({ ms: parseTime(d), s: d, kind: 'promo', label: `Po 文宣傳（${name}）`, e }); }
    }
  }
  return out.sort((a, b) => a.ms - b.ms);
}
export function weekAlerts(events, now, days = 7) {
  const from = parseTime(dayKey(now)); const to = from + days * 86400e3;
  return moments(events).filter((m) => m.ms >= from && m.ms < to);
}
// 誰手上有什麼：進行中（靈感池、結案以外）活動裡還沒做的清單項
export function whoLoad(events) {
  const out = { 湘: [], 皮寶: [], 德寶: [] };
  for (const e of events) {
    const i = stageIndex(e); if (i === 0 || i >= 7) continue;
    for (const it of e.items || []) if (!it.done && out[it.who]) out[it.who].push({ ...it, event: e });
  }
  return out;
}
// 某月的格子（週日開頭），每格 {ms, inMonth}
export function monthGrid(y, m) {
  const first = Date.parse(`${y}-${String(m).padStart(2, '0')}-01T00:00+08:00`);
  const start = first - tw(first).w * 86400e3;
  const cells = []; for (let i = 0; i < 42; i += 1) { const ms = start + i * 86400e3; cells.push({ ms, inMonth: tw(ms).m === m }); }
  while (cells.length > 35 && cells.slice(-7).every((c) => !c.inMonth)) cells.splice(-7);
  return cells;
}
// 月曆色條：有 start 和 end 的活動
export function spans(events) {
  return events.filter((e) => stageIndex(e) < 7 && e.start && e.end).map((e) => ({ e, from: parseTime(dayKey(parseTime(e.start))), to: parseTime(dayKey(parseTime(e.end))) })).filter((s) => !Number.isNaN(s.from) && !Number.isNaN(s.to));
}
// 角色生日（湘 12/3）：每年的 MM-DD 換成某年那天台灣 00:00；回傳 from～to 之間的每一次
export function birthdayMoments(birthdays, from, to) {
  const out = []; const y0 = tw(from).y;
  for (const b of birthdays || []) for (const y of [y0 - 1, y0, y0 + 1]) {
    const ms = Date.parse(`${y}-${b.date}T00:00+08:00`);
    if (!Number.isNaN(ms) && ms >= from && ms <= to) out.push({ ms, s: `${y}-${b.date}`, kind: 'bday', label: '生日', b, e: { n: 0, title: b.name } });
  }
  return out.sort((a, b) => a.ms - b.ms);
}
