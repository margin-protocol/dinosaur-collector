// 骰命之書的劇場：把 dice-data.js 的文字劇本轉成尾聲劇場（chapter-epilogue.js）的劇本。
// 封面台詞看隊伍：講話的封面角色有在隊上才播（dice.js coverPresent）。只演出，不讀寫存檔。
// 立繪：封面角色＝隊上那一版（墨痕版就穿墨痕裝），不在隊上就用職業卡；副本人物用湘畫的 NPC 圖；其他人只顯示名字。
import { registerStory } from './chapter-epilogue.js';
import { CHARACTERS, characterSources } from './eggs.js';
import { OPENING, ENCOUNTERS, HATCH, PAGES, PAGE_EXTRA, LIBRARY, COVER, NPCS, SCENES, BOOK } from './dice-data.js';
import { coverFilter, isFoundingSiang } from './dice.js';

const SCENE_SRC = { ...Object.fromEntries(Object.keys(SCENES).map((k) => [`dice:${k}`, `assets/scene/dice/${k}.webp`])), 'dice:home': 'assets/scene/home-bg.webp' }; // home＝圖書館（首頁背景）
const keyOf = (name) => `di_${name}`;

function actorsFor(team = []) {
  const out = {};
  for (const [name, c] of Object.entries(COVER)) {
    const mine = team.find((no) => c.nos.includes(no) || (c.origin && isFoundingSiang(no, CHARACTERS)));
    const ch = CHARACTERS[mine] || CHARACTERS[c.nos[0]];
    out[keyOf(name)] = { name, src: ch ? characterSources(ch.image) : [`assets/characters/${c.art}.webp`] };
  }
  for (const [name, n] of Object.entries(NPCS)) {
    const ch = n.char && CHARACTERS[n.char];
    out[keyOf(name)] = { name, src: ch ? characterSources(ch.image) : n.char ? ['assets/characters/di-001-dragonling-v2.webp'] : [`assets/storybooks/dice/${n.art}.webp`] };
  }
  return out;
}

export function parseLine(line) {
  const t = line.trim();
  const m = t.match(/^([^（：「]{1,8})：(「.*」)$/);
  if (m) return { name: m[1], text: m[2] };
  return { text: t.replace(/^（(.*)）$/, '$1') };
}

// 兩個站位 L／R：最近講話的兩位一左一右，新角色換掉比較久沒講話的那位
function stageLines(lines, { bgKey, act, actors }) {
  const slots = { L: null, R: null }; const lastSpoke = {}; let n = 0;
  return lines.map((line, i) => {
    const p = parseLine(line); const who = p.name ? keyOf(p.name) : null;
    if (who && !actors[who]) actors[who] = { name: p.name, src: [] };
    if (who && actors[who].src.length && !Object.values(slots).includes(who)) {
      const side = !slots.L ? 'L' : !slots.R ? 'R' : (lastSpoke[slots.L] || 0) <= (lastSpoke[slots.R] || 0) ? 'L' : 'R';
      slots[side] = who;
    }
    if (who) lastSpoke[who] = ++n;
    const cast = Object.entries(slots).filter(([, k]) => k).map(([side, k]) => [k, side]);
    return { ...(i === 0 ? { bg: bgKey, act, newAct: true, cam: [50, 50, 1], tone: '' } : {}), cast, ...(who ? { who } : {}), text: p.text };
  });
}
const linesOf = (text) => text.split('\n').map((l) => l.trim()).filter(Boolean);
const said = (pairs) => pairs.map(([who, t]) => `${who}：「${t}」`);

const base = { chapter: 'dice', skin: '', endSmall: `異世 ${BOOK.code} · 骰命之書`, closeLabel: '繼續' };

export function openingStory(team) {
  const actors = actorsFor(team);
  const lines = linesOf(OPENING); const cut = lines.findIndex((l) => l.includes('圖書館消失'));
  const beats = [{ card: `骰命之書《${BOOK.title}》`, sub: BOOK.quote }, ...stageLines(lines.slice(0, cut), { bgKey: 'dice:home', act: '空白的書', actors }), ...stageLines(lines.slice(cut), { bgKey: 'dice:town', act: '艾瑟蘭', actors })];
  registerStory('dice:opening', { ...base, title: BOOK.title, subtitle: '開場', endTitle: `《${BOOK.title}》・開場`, endNote: '選好三位同行者，就翻開第一頁吧。', closeLabel: '選同行者', beats }, { actors, bg: SCENE_SRC });
  return 'dice:opening';
}

export function encounterStory(id, team) {
  const e = ENCOUNTERS[id]; const actors = actorsFor(team);
  const lines = [...linesOf(e.theater), ...said(coverFilter(e.stage, team, CHARACTERS))];
  const beats = stageLines(lines, { bgKey: `dice:${e.scene}`, act: e.title, actors });
  registerStory('dice:enc', { ...base, title: e.title, subtitle: `${id}・${e.type}`, endTitle: `《${e.title}》`, endNote: e.open, closeLabel: '面對它', beats }, { actors, bg: SCENE_SRC });
  return 'dice:enc';
}

export function hatchStory(team, stance) {
  const actors = actorsFor(team);
  const text = HATCH.theater.replace('{stance}', HATCH.stance[stance] || HATCH.stance.protector);
  const beats = stageLines(linesOf(text), { bgKey: 'dice:lair', act: '孵化', actors });
  registerStory('dice:hatch', { ...base, title: '孵化', subtitle: 'E13・終局', endTitle: '《以龍之名》・孵化', endNote: '空白書頁在等你們寫下去。', closeLabel: '做出選擇', beats }, { actors, bg: SCENE_SRC });
  return 'dice:hatch';
}

// 命運書頁：當下 →「N 年後」字卡 → 多年以後。記下的事會在這頁多一句（PAGE_EXTRA）
export function pageStory(page, team, flags = []) {
  const pg = PAGES[page]; const actors = actorsFor(team);
  const extra = PAGE_EXTRA.filter((x) => x.page === page && flags.includes(x.flag));
  const now = [...linesOf(pg.now), ...extra.filter((x) => x.where === 'now').map((x) => x.line)];
  const later = [...extra.filter((x) => x.where === 'later').map((x) => x.line), ...linesOf(pg.later)];
  const scene = page === '05' ? 'dice:town' : page === '06' ? 'dice:ruins' : page === '04' || page === '07' ? 'dice:lab' : 'dice:lair';
  const beats = [
    { card: `命運書頁・${pg.num}`, sub: `《${pg.title}》` },
    ...stageLines(now, { bgKey: page === '01' ? 'dice:lair' : scene, act: '當下', actors }),
    { card: pg.when, sub: '' },
    ...stageLines(later, { bgKey: page === '01' || page === '05' ? 'dice:home' : scene, act: pg.when, actors }),
    { card: pg.sub, sub: `得到：${pg.gain}\n失去：${pg.loss}`, over: true },
  ];
  registerStory('dice:page', { ...base, title: pg.title, subtitle: `命運書頁・${pg.num}`, endSmall: `命運書頁 ${page} · ${pg.ach}`, endTitle: `命運書頁・${pg.num}《${pg.title}》`, endNote: '這一頁收進了《骰命之書》，隨時可以重看。', closeLabel: '收下這一頁', beats }, { actors, bg: SCENE_SRC });
  return 'dice:page';
}

export function libraryStory() {
  const actors = actorsFor([]);
  const beats = [{ card: '八張命運書頁', sub: '沒有人說服所有人。' }, ...stageLines(linesOf(LIBRARY), { bgKey: 'dice:home', act: '夜晚的圖書館', actors })];
  registerStory('dice:library', { ...base, title: '夜晚的圖書館', subtitle: '八頁收齊', endTitle: '《以龍之名》・圖書館', endNote: '這段劇情在骰命之書的封面隨時可以重看。', closeLabel: '闔上書', beats }, { actors, bg: SCENE_SRC });
  return 'dice:library';
}
