// 《潮汐之下》劇場：用尾聲劇場（chapter-epilogue.js）演出，人物立繪站在場景圖前。只演出，不讀寫存檔。
// 外觀 data-skin：tide-b 霧化場景＋人物腳下光圈（湘 12/9 選）；tide-b-clear＝已重畫成人物畫風的場景（SCENE_CLEAR），不霧化
import { registerStory } from './chapter-epilogue.js';
import { ART, COVER_1926, RECAP, BOOK, NPCS, NPC_SHORT, SCENES, SCENE_CLEAR, SCENE_RES, RES_TIERS, resTier, sceneArt, npcArt, npcGhost, musicFor } from './tide-data.js';
import { parseLine } from './dice-theater.js';
import { CHARACTERS, characterSources } from './eggs.js';
import { COVER } from './dice-data.js';
import { coverPresent } from './dice.js';
import { COMP_LINES } from './tide-companions.js';
import { GRADE_NAME } from './tide.js';

const keyOf = (no) => `mw_${no}`;
const byName = () => ({ ...Object.fromEntries(Object.entries(NPCS).map(([no, n]) => [n.name, no])), ...NPC_SHORT });
function actors(san = null) { return Object.fromEntries(Object.entries(NPCS).map(([no, n]) => [keyOf(no), { name: Object.keys(NPC_SHORT).find((k) => NPC_SHORT[k] === no) || n.name, src: [npcArt(no, san)], ...(npcGhost(no, san) ? { ghost: true } : {}) }])); }
const bgMap = () => ({ ...Object.fromEntries(Object.keys(SCENES).map((k) => [`mw:${k}`, sceneArt(k)])), ...Object.fromEntries(Object.entries(SCENE_RES).flatMap(([k, v]) => v.map((_, t) => [`mw:${k}@${t}`, sceneArt(k, null, RES_TIERS[t])]))) });

// 「旁白：……」＝旁白；「名字：「……」」＝台詞（名字可用短名）
export function stage(text, bg, title) {
  const names = byName(); const slots = { L: null, R: null }; const last = {}; let n = 0;
  return text.split('\n').map((l) => l.trim()).filter(Boolean).map((l, i) => {
    const m = l.match(/^旁白：(.*)$/); const p = m ? { text: m[1] } : parseLine(l);
    const no = p.name ? names[p.name] : null; const who = no ? keyOf(no) : null;
    if (who && !Object.values(slots).includes(who)) { const side = !slots.L ? 'L' : !slots.R ? 'R' : (last[slots.L] || 0) <= (last[slots.R] || 0) ? 'L' : 'R'; slots[side] = who; }
    if (who) last[who] = ++n;
    const cast = Object.entries(slots).filter(([, k]) => k).map(([side, k]) => [k, side]);
    return { ...(i === 0 ? { bg: `mw:${bg}`, act: title, newAct: true, cam: [50, 50, 1], tone: '' } : {}), cast, ...(who ? { who } : {}), text: p.text };
  });
}

export function tideStory(id, { title, sub = '', bg, text, skin = 'tide-b', closeLabel = '繼續' }) {
  registerStory(id, { chapter: 'mw', skin, title, subtitle: sub, endTitle: `《${title}》`, endSmall: `異世 ${BOOK.code} · ${BOOK.name}`, closeLabel, beats: stage(text, bg, title) }, { actors: actors(), bg: bgMap() });
  return id;
}

// ── 章節裡的劇場：把這一步的文字（run.feed）裡有人說話的段落搬上舞台（湘 12/9 選 B 霧化樣式）──
// 誰說的：轉檔時從 dice-book-2/theater/CHNN-speakers.json 帶進來（p.who＝MW-00N／YOU／NAME:路人）
const YOU = 'mw_you';
const keyFor = (w) => (w === 'YOU' ? YOU : /^MW-/.test(w) ? keyOf(w) : `mw_n_${w.slice(5)}`);
// 劇場音效（湘 12/11）：依句子配，檔案都是湘挑的 Pixabay（懷錶是德寶合成）。前面的先比；「沒有敲門聲」這種否定句不播
const SFX_RULES = [
  [/^[一二三四五六七八九十]+。/, 'tideBell'], // CH06 數霧鐘：一句敲一下
  [/房間裡的歌聲卻沒有停止|你仍然聽見有人在哼唱|忽然聽見有人正在唱歌|[他她]正在哼唱|正在輕聲哼唱|受試者開始哼唱/, 'tideHum'],
  [/沒|不應該|^請/, null],
  [/^叩。$|第四聲敲擊/, 'tideKnock', { shake: true }],
  [/^叩、叩|敲了兩下|被敲了|敲門。$|傳來了敲門聲/, 'tideDoor'],
  [/滴答/, 'tideTick'],
  [/鐘聲響起|傳來鐘聲|^第.聲鐘響|鐘聲再次傳來/, 'tideBell'],
  [/海浪聲(比白天更近|變得清晰)|海浪的間隔十分規律|遠處傳來海浪聲|遠處的海浪聲/, 'tideWaves'],
  [/椅子(移近牆壁|稍微拉開|推回|被拉開|靠牆)/, 'tideChair'],
  [/管風琴再次響起/, 'tideOrgan'],
  [/客廳傳來鋼琴聲/, 'tidePiano'],
  [/啟動留聲機/, 'tideGramo'],
  [/兩道平穩的呼吸聲|隔壁房間傳來一道平穩的呼吸聲|聽見了另一道呼吸聲|辨認出第三道呼吸聲/, 'tideBreath'],
  [/誰的心跳|聽見了自己的心跳|心跳十分平穩/, 'tideHeart'],
  [/門鈴響/, 'tideShopBell'],
  [/打碎了玻璃杯/, 'tideGlass'],
  [/孩子們的笑聲/, 'tideKids'],
];
const sfxOf = (t) => { const r = SFX_RULES.find(([re]) => re.test(t)); return r && r[1] ? { sfx: r[1], ...(r[2] || {}) } : {}; };
export function feedStory(feed, { title = '', bg = null, min = 0, res = null, san = null, id = '' } = {}) {
  const lines = []; let scene = bg; let head = title; let at = res; // at：走進這個場景時的共振（跟文字用同一個數字）
  for (const e of feed) {
    if (e.scene != null) { if (e.bg) scene = e.bg; if (e.scene) head = e.scene; if (e.res != null) at = e.res; continue; }
    if (e.bg) { scene = e.bg; continue; }
    if (e.p != null && !/^\||^#|^-{3}/.test(e.p)) {
      // 英文歌詞／文件句後面緊跟的中文翻譯，跟英文放在同一格（湘 12/11：CH01 孩子唱的童謠）
      const last = lines[lines.length - 1];
      if (last?.en && !e.who && !/^\*/.test(e.p) && /[\u4e00-\u9fff]/.test(e.p)) { last.text += `\n${e.p.replace(/\*/g, '')}`; last.en = false; continue; }
      lines.push({ text: e.p.replace(/\*/g, ''), who: e.who || null, scene, at, head, en: !e.who && /^\*[^*\u4e00-\u9fff]+\*$/.test(e.p) });
    }
    // 人物檔案（辨識出這個人）：劇場裡把他的立繪叫出來，不只是旁白（湘 12/11）
    else if (e.npc && NPCS[e.npc]) lines.push({ text: `【人物檔案】${NPCS[e.npc].name}`, who: null, show: e.npc, scene, at, head });
    // 湘 12/10 試玩：選了卻沒反應、直接跳檢定卡 → 劇場先演「你做了什麼」和擲骰結果
    else if (e.you) lines.push({ text: `（${e.pushed ? '孤注一擲：' : ''}${e.you.replace(/\*/g, '')}）`, who: null, scene, at, head });
    else if (e.roll) lines.push({ text: `【${e.roll.skill} ${e.roll.value}】擲出 ${e.roll.roll}・${GRADE_NAME[e.roll.grade]}`, who: null, scene, at, head });
    else if (e.sanity) lines.push({ text: `【心神檢定｜理智 ${e.sanity.san}】擲出 ${e.sanity.roll}・${e.sanity.pass ? '撐住了' : '動搖了'}${e.sanity.loss ? `，理智 −${e.sanity.loss}` : ''}`, who: null, scene, at, head });
  }
  // 每句記下當時的場景：中途換場景（選項自己的場景圖、走進下一個事件）劇場也跟著換，不是整段都用最後一張（湘 12/10 第二輪試玩：書房演成走廊、標題變下一段）
  for (const l of lines) { l.scene ||= scene; l.head ||= head; }
  if (!lines.length || lines.filter((l) => l.who && /^MW-/.test(l.who)).length < min || !scene) return null; // 湘 12/10：每一步都用演的（min 0），只有旁白也演
  const acts = actors(san); acts[YOU] = { name: '你', src: [] };
  for (const l of lines) if (l.who && /^NAME:/.test(l.who)) acts[keyFor(l.who)] = { name: l.who.slice(5), src: [] };
  const slots = { L: null, R: null }; const lastAt = {}; let n = 0;
  const beats = lines.map((l, i) => {
    const k = l.who ? keyFor(l.who) : l.show ? keyFor(l.show) : null;
    if (k && acts[k]?.src.length && !Object.values(slots).includes(k)) { const side = !slots.L ? 'L' : !slots.R ? 'R' : (lastAt[slots.L] || 0) <= (lastAt[slots.R] || 0) ? 'L' : 'R'; slots[side] = k; }
    if (k) lastAt[k] = ++n;
    const cast = Object.entries(slots).filter(([, x]) => x).map(([side, x]) => [x, side]);
    const prev = lines[i - 1]; const sc = l.scene;
    const newHead = i === 0 || l.head !== prev.head; const turn = newHead || sc !== prev.scene;
    return { ...(turn ? { bg: SCENE_RES[sc] && res != null ? `mw:${sc}@${resTier(l.at ?? res)}` : `mw:${sc}`, cam: [50, 50, 1], tone: '' } : {}), ...(newHead ? { act: l.head, newAct: true } : {}), cast, ...(k && l.who ? { who: k } : {}), ...sfxOf(l.text), text: l.text };
  });
  const first = lines[0].scene;
  registerStory('mw:feed', { chapter: 'mw', skin: SCENE_CLEAR.has(first) ? 'tide-b-clear' : 'tide-b', noEnd: true, jitter: san == null ? 0 : san <= 30 ? 0.35 : san <= 50 ? 0.12 : 0, /* 湘 12/11：理智低時對話框偶爾震一下 */ music: musicFor(first, id), musicKeep: true, ...(/^(END|BAD|HATCH|FIN)/.test(id || '') ? { pace: 0.6 } : {}), title: lines[0].head || BOOK.title, subtitle: '', endTitle: '', endSmall: '', closeLabel: '繼續', beats }, { actors: acts, bg: bgMap() });
  return 'mw:feed';
}

// ── 章末：同行的三位各說一句（湘 12/10：角色要出場）。封面八位說專屬句，其他人依系列抽共用句（同一章同系列不重複）──
const TONE_OF = {
  daily: 'daily', recipe: 'daily', friends: 'daily', date: 'daily', lucky: 'daily', unlucky: 'daily', urban: 'daily', qichuan: 'daily',
  animals: 'nature', weather: 'nature', cats: 'nature', zodiac: 'nature',
  hero: 'quest', dice: 'quest', county: 'quest',
  mohen: 'mystic', special: 'mystic', tsukimi: 'mystic',
  studio: 'lab', devteam: 'lab',
  holiday: 'warm', bride: 'warm', chbday: 'warm', memorial: 'warm',
};
// 這位是封面八位的哪一位（小湘＝任何創始系列小湘）
export const coverName = (no) => Object.keys(COVER).find((n) => coverPresent(n, [no], CHARACTERS)) || null;
// 霧汐鎮裡的立繪：封面八位穿 1926 裝，其他人用原本的
export const compArt = (no, c = coverName(no)) => { return c && COVER_1926[c] ? [`${ART}${COVER_1926[c]}.webp`, ...characterSources(CHARACTERS[no].image)] : characterSources(CHARACTERS[no].image); };
export function compSay(team = [], ch) {
  const book = COMP_LINES[ch]; if (!book) return [];
  const used = {}; const coverUsed = new Set(); const said = new Set(); // 湘 12/10 第三輪試玩：兩位講出一模一樣的話 → 同一章同一句只出現一次
  return team.filter((no) => CHARACTERS[no]).map((no) => {
    const cover = Object.keys(COVER).find((n) => !coverUsed.has(n) && coverPresent(n, [no], CHARACTERS));
    if (cover && book.cover[cover] && !said.has(book.cover[cover])) { coverUsed.add(cover); said.add(book.cover[cover]); return { no, cover, text: book.cover[cover] }; }
    const tone = TONE_OF[CHARACTERS[no].series] || 'other';
    const pools = [book.series[tone], book.series.other, ...Object.values(book.series)].filter((x) => x?.length);
    for (const pool of pools) for (let k = 0; k < pool.length; k++) { const i = (used[tone] || 0) + k; const t = pool[i % pool.length]; if (t && !said.has(t)) { used[tone] = i + 1; said.add(t); return { no, text: t }; } }
    return { no, text: '' };
  }).filter((x) => x.text);
}
export function compStory(team, ch, bg) {
  const say = compSay(team, ch); if (!say.length) return null;
  const acts = Object.fromEntries(say.map(({ no, cover }) => [`mw_c_${no}`, { name: CHARACTERS[no].name, src: compArt(no, cover || null) }]));
  const scene = bg && SCENES[bg] ? bg : 'BG-MW-008';
  const beats = say.map((x, i) => ({ ...(i === 0 ? { bg: `mw:${scene}`, act: '回旅館的路上', newAct: true, cam: [50, 50, 1], tone: '' } : {}), cast: say.slice(Math.max(0, i - 1), i + 1).map((y, j, arr) => [`mw_c_${y.no}`, arr.length === 1 ? 'L' : j === 0 ? 'L' : 'R']), who: `mw_c_${x.no}`, text: x.text }));
  registerStory('mw:comp', { chapter: 'mw', skin: SCENE_CLEAR.has(scene) ? 'tide-b-clear' : 'tide-b', noEnd: true, music: musicFor(scene), musicKeep: true, title: `CH${ch} 章末`, subtitle: '', endTitle: '', endSmall: '', closeLabel: '繼續', beats }, { actors: acts, bg: bgMap() });
  return 'mw:comp';
}

// 前情提要（湘 12/10）：只有旁白
export function recapStory(ch, bg) {
  const lines = RECAP[ch]; if (!lines || !bg || !SCENES[bg]) return null;
  const beats = lines.map((text, i) => ({ ...(i === 0 ? { bg: `mw:${bg}`, act: '前情提要', newAct: true, cam: [50, 50, 1], tone: '' } : {}), cast: [], text }));
  registerStory('mw:recap', { chapter: 'mw', skin: SCENE_CLEAR.has(bg) ? 'tide-b-clear' : 'tide-b', noEnd: true, music: musicFor(bg), musicKeep: true, title: '前情提要', subtitle: '', endTitle: '', endSmall: '', closeLabel: '開始', beats }, { actors: {}, bg: bgMap() });
  return 'mw:recap';
}
