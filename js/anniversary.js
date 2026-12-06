// 相遇紀念日（12/1）：圖鑑記著每位居民是哪天遇見的（state.dex[no].at），
// 滿 30 天、100 天、200 天、每滿一年、1000 天的那天，小恐龍會在首頁提起。
// 只是說一句話、不發獎勵（獎勵規則要湘決定）；同一位同一個紀念日只說一次，記在 state.anniv[no]。

export const MILESTONES = [30, 100, 200, 365, 520, 730, 1000, 1095];

const dayNum = (ymd) => { const [y, m, d] = ymd.split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; };
// dex 的 at 可能是 ISO 時間（UTC）或 YYYY-MM-DD：一律換成手機當地的日期再算
export function localYmd(at) {
  if (typeof at !== 'string' || !at) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(at)) return at;
  const t = new Date(at);
  if (Number.isNaN(t.getTime())) return null;
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
}
// 遇見那天算第 0 天
export function daysSince(at, today) {
  const ymd = localYmd(at);
  return ymd ? Math.round(dayNum(today) - dayNum(ymd)) : null;
}
export const isMilestone = (days) => MILESTONES.includes(days) || (days > 0 && days % 365 === 0);
export const milestoneLabel = (days) => (days % 365 === 0 ? `${days / 365} 週年` : `第 ${days} 天`);

// 今天是紀念日、而且還沒提過的居民（照遇見的順序，最多三位，免得一次說太多）
export function dueAnniversaries(state, chars, today) {
  const seen = state.anniv || {};
  const out = [];
  for (const [no, rec] of Object.entries(state.dex || {})) {
    if (!chars[no]) continue;
    const days = daysSince(rec?.at, today);
    if (days == null || !isMilestone(days) || seen[no] === days) continue;
    out.push({ no, days, name: chars[no].name, they: chars[no].pair ? '他們' : chars[no].he ? '他' : '她' });
  }
  return out.sort((a, b) => b.days - a.days).slice(0, 3);
}
export function markAnniversaries(state, list) {
  if (!state.anniv || typeof state.anniv !== 'object') state.anniv = {};
  for (const a of list) state.anniv[a.no] = a.days;
}
export function anniversaryLine(list) {
  if (!list.length) return '';
  const [a] = list;
  const more = list.length > 1 ? `還有${list.slice(1).map(x => x.name).join('、')}也是紀念日！` : '';
  if (a.days % 365 === 0) return `今天是遇見${a.name}滿 ${a.days / 365} 年的日子！謝謝你一直陪著大家。${more}`;
  if (a.days === 100) return `今天是你遇見${a.name}的第 100 天！一百天耶，要不要去跟${a.they}打個招呼？${more}`;
  return `今天是你遇見${a.name}的${milestoneLabel(a.days)}喔！${more}`;
}
