// 權衡之書的劇場：把 qh-data.js 的小劇場轉成尾聲劇場（chapter-epilogue.js）的劇本。只演出，不讀寫存檔。
// 顧問的台詞：有給 team 的時候，只播隊上那三位的（沒帶到就跳過）；開場還沒選人，七位都播。
// 立繪：顧問先借墨痕版；聞董事長、財務長還沒有圖，只顯示名字。場景還沒畫，先用首頁背景。
import { registerStory } from './chapter-epilogue.js';
import { CHARACTERS, characterSources } from './eggs.js';
import { BOOK, OPENING, EVENTS, ADVISORS, SCENES } from './qh-data.js';
import { parseLine } from './dice-theater.js';

const BG = Object.fromEntries(Object.keys(SCENES).map((k) => [`qh:${k}`, 'assets/scene/home-bg.webp'])); // 湘畫好場景後換成 assets/scene/qh/<k>.webp
const keyOf = (name) => `qh_${name}`;
const advisorByName = Object.fromEntries(Object.entries(ADVISORS).map(([k, a]) => [a.name, k]));

function actors() {
  const out = {};
  for (const a of Object.values(ADVISORS)) { const ch = CHARACTERS[a.no]; out[keyOf(a.name)] = { name: a.name, src: ch ? characterSources(ch.image) : [] }; }
  return out;
}

// 「旁白：……」＝旁白；「名字：「……」」＝台詞
function parse(line) {
  const t = line.trim(); const n = t.match(/^旁白：(.*)$/);
  return n ? { text: n[1] } : parseLine(t);
}
export function linesFor(text, team = null) {
  return text.split('\n').map((l) => l.trim()).filter(Boolean).map(parse).filter((p) => !team || !p.name || !advisorByName[p.name] || team.includes(advisorByName[p.name]));
}

// 兩個站位：最近講話的兩位一左一右
function stage(lines, bgKey, act, acts) {
  const slots = { L: null, R: null }; const last = {}; let n = 0;
  return lines.map((p, i) => {
    const who = p.name ? keyOf(p.name) : null;
    if (who && !acts[who]) acts[who] = { name: p.name, src: [] };
    if (who && acts[who].src.length && !Object.values(slots).includes(who)) {
      const side = !slots.L ? 'L' : !slots.R ? 'R' : (last[slots.L] || 0) <= (last[slots.R] || 0) ? 'L' : 'R';
      slots[side] = who;
    }
    if (who) last[who] = ++n;
    const cast = Object.entries(slots).filter(([, k]) => k).map(([side, k]) => [k, side]);
    return { ...(i === 0 ? { bg: bgKey, act, newAct: true, cam: [50, 50, 1], tone: '' } : {}), cast, ...(who ? { who } : {}), text: p.text };
  });
}

const base = { chapter: 'qh', skin: '', endSmall: `異世 ${BOOK.code} · ${BOOK.name}`, closeLabel: '繼續' };

export function openingStory() {
  const acts = actors();
  const beats = [{ card: `${BOOK.name}《${BOOK.title}》`, sub: BOOK.quote }, ...stage(linesFor(OPENING.theater), `qh:${OPENING.scene}`, OPENING.title, acts)];
  registerStory('qh:opening', { ...base, title: BOOK.title, subtitle: 'E01・開場', endTitle: `《${OPENING.title}》`, endNote: '選三位顧問，坐進那張空著的椅子。', closeLabel: '選顧問', beats }, { actors: acts, bg: BG });
  return 'qh:opening';
}

export function eventStory(at, team) {
  const ev = EVENTS[at]; if (!ev?.theater) return null;
  const acts = actors();
  const lines = linesFor(ev.theater, team); if (!lines.length) return null;
  registerStory('qh:event', { ...base, title: ev.title, subtitle: `${at}・DAY ${String(ev.day).padStart(2, '0')}`, endTitle: `《${ev.title}》`, endNote: ev.intro, closeLabel: '開始調查', beats: stage(lines, `qh:${ev.scene}`, ev.title, acts) }, { actors: acts, bg: BG });
  return 'qh:event';
}
