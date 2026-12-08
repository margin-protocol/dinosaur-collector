// 營運「玩家」（湘 12/1 選 A：玩家名冊 → 個人頁）的純函式。畫面在 js/player-ops-ui.js。
// 後台只認得有邀請碼的玩家和寄過東西的訪客；沒邀請碼的玩家只有「新玩家人數」，這裡看不到個人。
import { playerLevel, rankTitle } from './progression.js';

export const DAY_MS = 86400e3;
export const AWAY_DAYS = 7; // 幾天沒連上算「好久沒來」
export const taiwanDay = (ms = Date.now()) => new Date(ms + 8 * 3600e3).toISOString().slice(0, 10);
const dayNo = (day) => Date.parse(`${day}T00:00:00Z`) / DAY_MS;

// 雲端備份（backups/latest.json）→ 個人頁要的數字；壞掉或沒有就回 null
export function summarizeBackup(data) {
  try {
    if (data?.app !== 'siang-collector') return null;
    const s = JSON.parse(data.keys?.['siang-collector:v1'] || 'null');
    if (!s || typeof s !== 'object') return null;
    const level = playerLevel(s);
    return { at: data.at || '', level, rank: rankTitle(level), dex: Object.keys(s.dex || {}).length, hatched: Number(s.hatched) || 0, fossils: Number(s.fossils) || 0 };
  } catch { return null; }
}

// 「今天 20:41」「昨天」「3 天前」（台灣時間）
export function seenText(iso, now = Date.now()) {
  const t = Date.parse(iso || '');
  if (!Number.isFinite(t)) return '還沒連上過';
  const diff = dayNo(taiwanDay(now)) - dayNo(taiwanDay(t));
  if (diff <= 0) return `今天 ${new Date(t + 8 * 3600e3).toISOString().slice(11, 16)}`;
  if (diff === 1) return '昨天';
  return `${diff} 天前`;
}
export function seenLevel(iso, now = Date.now()) {
  const t = Date.parse(iso || '');
  if (!Number.isFinite(t)) return 'old';
  const diff = dayNo(taiwanDay(now)) - dayNo(taiwanDay(t));
  return diff <= 0 ? 'today' : diff < AWAY_DAYS ? 'week' : 'old';
}
// 加入第幾天（加入當天＝第 1 天）
export const joinedDays = (iso, now = Date.now()) => { const t = Date.parse(iso || ''); return Number.isFinite(t) ? dayNo(taiwanDay(now)) - dayNo(taiwanDay(t)) + 1 : 0; };

// 近 n 天格子：[{ day, on }]，最後一格是今天
export function dayGrid(days = [], n = 14, now = Date.now()) {
  const set = new Set(days);
  return Array.from({ length: n }, (_, i) => { const day = taiwanDay(now - (n - 1 - i) * DAY_MS); return { day, on: set.has(day) }; });
}

// 名冊一列：玩家（或訪客）＋待處理數量＋最後上線
// pending：這位在審核收件匣裡的東西 [{ kind: 'mission'|'postcard', feedback }]
export function buildRow(p, { pending = [], days = [], backup = null } = {}, now = Date.now()) {
  const seen = p.guest ? p.posted : p.seen;
  const cards = pending.filter((x) => x.kind === 'postcard');
  return {
    id: p.id, name: p.name, guest: Boolean(p.guest), revoked: Boolean(p.revoked), created: p.created || '',
    seen: seen || '', seenText: p.guest ? (seen ? `${seenText(seen, now).replace(/ \d\d:\d\d$/, '')}寄來` : '') : seenText(seen, now), seenLevel: seenLevel(seen, now),
    days, backup,
    todo: { postcards: cards.length, bugs: cards.filter((x) => x.feedback === 'bug').length, photos: pending.filter((x) => x.kind === 'mission').length },
  };
}
export const todoCount = (r) => r.todo.postcards + r.todo.photos;
export function rowTags(r) {
  const tags = [];
  if (r.revoked) tags.push(['off', r.guest ? '已封鎖' : '已停用']);
  if (r.todo.bugs) tags.push(['bug', `回報問題 ${r.todo.bugs}`]);
  if (r.todo.postcards - r.todo.bugs) tags.push(['hot', `反饋待回 ${r.todo.postcards - r.todo.bugs}`]);
  if (r.todo.photos) tags.push(['', `照片待審 ${r.todo.photos}`]);
  if (!r.guest && !r.revoked && r.seenLevel === 'old' && r.seen) tags.push(['', `${r.seenText.replace(' 天前', '')} 天沒來`]);
  return tags;
}

export const FILTERS = {
  todo: { label: '要處理', test: (r) => todoCount(r) > 0 },
  today: { label: '今天上線', test: (r) => !r.guest && r.seenLevel === 'today' },
  away: { label: '好久沒來', test: (r) => !r.guest && !r.revoked && r.seenLevel === 'old' },
  guest: { label: '訪客', test: (r) => r.guest },
  all: { label: '全部', test: () => true },
};
export const SORTS = { seen: '依最後上線', progress: '依進度', joined: '依加入' };
export function sortRows(rows, by = 'seen') {
  const t = (s) => Date.parse(s || '') || 0;
  const key = { seen: (r) => -t(r.seen), progress: (r) => -((r.backup?.dex || 0) * 1e6 + (r.backup?.hatched || 0)), joined: (r) => t(r.created) }[by] || ((r) => -t(r.seen));
  return [...rows].sort((a, b) => (todoCount(b) > 0) - (todoCount(a) > 0) || key(a) - key(b) || a.name.localeCompare(b.name, 'zh-Hant'));
}
export function filterRows(rows, filter = 'todo', query = '') {
  const q = query.trim().toLowerCase();
  return rows.filter((r) => (FILTERS[filter] || FILTERS.all).test(r) && (!q || r.name.toLowerCase().includes(q)));
}

// 個人頁時間軸：反饋（postcards）、照片委託（submissions）、湘寄的紙條（letters），新的在上面
export function timelineItems({ postcards = [], replies = new Set(), photos = [], letters = [] }) {
  const items = [
    ...postcards.map((c) => ({ kind: 'postcard', id: c.id, at: c.at, feedback: c.kind === 'life' ? 'life' : 'bug', text: c.text || '', device: c.device || '', photo: !c.noPhoto, waiting: !replies.has(c.id) })),
    ...photos.map((x) => ({ kind: 'photo', id: `${x.mission}/${x.sid}`, at: x.at, title: x.title || '照片委託', waiting: x.approved == null, approved: x.approved })),
    ...letters.map((l) => ({ kind: 'letter', id: l.id, at: l.createdAt, title: l.title || '紙條', gift: Boolean(l.reward || l.rewards?.length), ...(Array.isArray(l.rewards) && l.rewards.length ? { rewards: l.rewards } : {}) })),
  ];
  return items.filter((x) => Number.isFinite(Date.parse(x.at || ''))).sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
}
// 「問題反饋」→ Bug 清單的草稿（湘按一下就能加，皮寶再補重現步驟）
export function bugDraft(name, item) {
  const first = (item.text || '').split('\n').find((l) => l.trim()) || '玩家回報的問題';
  return { title: first.trim().slice(0, 60), steps: item.text || '', priority: 'P1', reporter: '玩家', note: [`${name} 回報`, item.device].filter(Boolean).join('・').slice(0, 600) };
}
