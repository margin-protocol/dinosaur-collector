// 冬日奇譚（EVENT 002）劇場：NL_STORY → 尾聲劇場劇本，跟墨痕的 event-theater.js 同一套舞台。
// 居民用冬日限定居民 NL-001～008 的冬裝立繪（湘 12/7 要換；正式服 NL 居民還藏著，所以直接寫圖檔名，不經過 CHARACTERS）；聖誕老人／雪人／魯道夫／收願員用湘 12/7 畫的 NPC。
// 第七章打完後：七封信只播隊上那幾位的（湘的企劃：帶誰播誰）；隊上一個都沒有就播聞止水、簡牧陽兩封。
import { registerStory } from './chapter-epilogue.js';
import { NL_STORY } from './event-nl-story.js';
import { EVENT_DEFS } from './events.js';
import { characterSources, CHARACTERS } from './eggs.js';

const def = EVENT_DEFS.nl;
// 冬裝立繪（assets/characters/<image>.webp）
const WINTER = { 小湘: 'nl-001-acting-santa-xiang', 聞止水: 'nl-002-winter-chronicler-wen-zhishui', 徐汀云: 'nl-003-starlight-auditor-xu-tingyun', 游未遲: 'nl-004-wayward-messenger-you-weichi', 杜今朝: 'nl-005-winter-guardian-du-jinzhao', 程不言: 'nl-006-union-counsel-cheng-buyan', 林晏洄: 'nl-007-reindeer-keeper-lin-yanhui', 簡牧陽: 'nl-008-miracle-mechanic-jian-muyang' };
const RES = { 小湘: 'CH-018', 聞止水: 'CH-011', 徐汀云: 'CH-012', 游未遲: 'CH-013', 杜今朝: 'CH-014', 程不言: 'CH-015', 林晏洄: 'CH-016', 簡牧陽: 'CH-017' };
const NPC = { 聖誕老人: 'npc-santa-107', 雪人: 'npc-snowman', 魯道夫: 'npc-rudolph', 收願員: 'npc-elf-clerk' };
const ALIAS = { 艾爾文: '聖誕老人', 小冬: '雪人' }; // 同一個立繪，名字揭曉後換名字講話（不然台上會站兩個）
const SEVEN = ['聞止水', '徐汀云', '游未遲', '杜今朝', '程不言', '林晏洄', '簡牧陽'];
const keyOf = (n) => `nl_${n}`;
const actors = {};
for (const [n, no] of Object.entries(RES)) actors[keyOf(n)] = { name: n, src: characterSources(WINTER[n] || CHARACTERS[no]?.image) };
for (const [n, f] of Object.entries(NPC)) actors[keyOf(n)] = { name: n, src: [`assets/events/nl/${f}.webp`] };
for (const [n, sid] of [['審核印章', 'nl-03'], ['聖誕老人這個職位', 'nl-10']]) actors[keyOf(n)] = { name: n, src: [`assets/enemies/event-nl/${sid}.webp`] }; // 會講話的敵人用敵人圖（湘 12/7 交）
const bg = Object.fromEntries(Object.entries(def.stages).map(([id, s]) => [`nl:${id}`, s.scene]));

function parse(line) {
  const t = line.trim(); const m = t.match(/^([^（：「]{1,10})：(「.*」)$/);
  if (m) {
    const real = ALIAS[m[1]] || m[1];
    if (!actors[keyOf(real)]) actors[keyOf(real)] = { name: real, src: [] };
    return { who: keyOf(real), text: m[2], ...(ALIAS[m[1]] ? { as: m[1] } : {}) };
  }
  return { text: t.replace(/^（(.*)）$/, '$1') };
}
const TAIL = /^[上下]卷・完$/;
function beatsOf(lines, { bgKey, act, skin, first = true }) {
  const slots = { L: null, R: null }; const last = {}; let n = 0; const out = [];
  lines.forEach((line, i) => {
    const b = parse(line);
    if (/^── .+ ──$/.test(b.text)) { out.push({ card: b.text.replace(/^── | ──$/g, ''), sub: '' }); return; }
    if (/^尾聲・/.test(b.text)) { out.push({ card: b.text.replace(/^尾聲・/, ''), sub: '尾聲' }); return; }
    if (TAIL.test(b.text)) { out.push({ card: b.text, sub: lines.slice(i + 1).map((l) => parse(l).text).join('\n'), tail: true }); lines.length = i + 1; return; }
    if (b.who && actors[b.who]?.src.length && !Object.values(slots).includes(b.who)) {
      const side = !slots.L ? 'L' : !slots.R ? 'R' : (last[slots.L] || 0) <= (last[slots.R] || 0) ? 'L' : 'R'; slots[side] = b.who;
    }
    if (b.who) last[b.who] = ++n;
    const cast = Object.entries(slots).filter(([, k]) => k).map(([side, k]) => [k, side]);
    out.push({ ...(first && out.length === 0 ? { bg: bgKey, act, newAct: true, cam: [50, 50, 1], tone: '' } : {}), cast, ...b, ...(skin === 'c' ? { cast: [] } : {}) });
  });
  return out;
}
const lines = (t) => (t || '').split('\n').filter(Boolean);
let SKIN = '';
function register(sid, part, beats) {
  const s = def.stages[sid];
  registerStory(`nl:${sid}:${part}`, {
    chapter: 'nl', skin: SKIN, title: s.title, subtitle: `${s.label}・${part === 'before' ? '開打前' : '打完後'}`,
    endSmall: `${def.code} · ${s.label} · ${part === 'before' ? '開打前' : '打完後'}`, endTitle: `《${s.title}》${part === 'before' ? '' : '・完'}`,
    endNote: part === 'before' ? '準備好了就出發吧。這段劇情在關卡頁隨時可以重看。' : '這段劇情在關卡頁隨時可以重看。',
    closeLabel: part === 'before' ? '好，出發' : '收下', beats,
  }, { actors, bg });
}
function afterBeats(sid, parts, names) {
  const s = def.stages[sid]; const opt = { bgKey: `nl:${sid}`, act: s.title, skin: SKIN };
  let beats;
  if (parts.letters) {
    const pick = names?.length ? names : ['聞止水', '簡牧陽'];
    beats = [...pick.flatMap((n, i) => [{ ...(i === 0 ? { bg: opt.bgKey, act: s.title, newAct: true, cam: [50, 50, 1], tone: '' } : {}), card: `${n}的信`, sub: '' }, ...beatsOf(lines(parts.letters[n]), { ...opt, first: false })]), ...beatsOf(lines(parts.common), { ...opt, first: false })];
  } else beats = beatsOf(lines(parts.after), opt);
  if (parts.ending) {
    const end = lines(parts.ending); const own = /^（尾聲・/.test(end[0]) || end.some((l) => TAIL.test(parse(l).text));
    beats.push(...(own ? [] : [{ card: sid === 'nl-05' ? '上卷・完' : '下卷・完', sub: '' }]), ...beatsOf(end, { ...opt, act: sid === 'nl-05' ? '上卷結尾' : '尾聲' }));
  }
  return beats;
}
export function buildNlStories(skin = '') {
  SKIN = skin; const ids = [];
  for (const [sid, parts] of Object.entries(NL_STORY)) {
    const s = def.stages[sid]; if (!s) continue;
    if (parts.before) {
      const beats = beatsOf(lines(parts.before), { bgKey: `nl:${sid}`, act: s.title, skin });
      // 敵人圖（湘 12/7 交）：開打前最後一句敵人跳出來站右邊、畫面晃一下
      const fk = `nl_foe_${sid}`; const lastB = beats[beats.length - 1];
      if (s.art && lastB && !lastB.card && skin !== 'c') { actors[fk] ||= { name: s.name, src: [`assets/enemies/${s.art}.webp`] }; const left = (lastB.cast || []).find(([, side]) => side === 'L') || (lastB.cast || [])[0]; Object.assign(lastB, { cast: [...(left ? [[left[0], 'L']] : []), [fk, 'R']], fx: { [fk]: 'peek' }, shake: true }); }
      register(sid, 'before', beats); ids.push(`nl:${sid}:before`);
    }
    if (parts.after) { register(sid, 'after', afterBeats(sid, parts, SEVEN)); ids.push(`nl:${sid}:after`); }
  }
  return ids;
}
// 第七章第一次通關：照這次出戰的隊伍重新排一次「打完後」（關卡頁重看＝七封都播）
export function prepNlLetters(nos = []) {
  const parts = NL_STORY['nl-07']; if (!parts?.letters) return;
  const names = SEVEN.filter((n) => nos.some((no) => (CHARACTERS[no]?.name || '').endsWith(n)));
  register('nl-07', 'after', afterBeats('nl-07', parts, names));
}
export function resetNlLetters() { const parts = NL_STORY['nl-07']; if (parts?.letters) register('nl-07', 'after', afterBeats('nl-07', parts, SEVEN)); }
