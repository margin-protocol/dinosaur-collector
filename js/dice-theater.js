// 骰命之書的劇場：把 dice-data.js 的文字劇本轉成尾聲劇場（chapter-epilogue.js）的劇本。
// 封面台詞看隊伍：講話的封面角色有在隊上才播（dice.js coverPresent）。只演出，不讀寫存檔。
// 立繪：封面角色＝隊上那一版（墨痕版就穿墨痕裝），不在隊上就用職業卡；副本人物用湘畫的 NPC 圖；其他人只顯示名字。
import { registerStory } from './chapter-epilogue.js';
import { CHARACTERS, characterSources } from './eggs.js';
import { OPENING, ENCOUNTERS, HATCH, PAGES, PAGE_EXTRA, LIBRARY, COVER, NPCS, SCENES, BOOK, NOTICE, INTERLUDES, SIDES } from './dice-data.js';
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
    out[keyOf(name)] = { name, src: ch ? characterSources(ch.image) : n.char ? ['assets/characters/di-001-dragonling-v3.webp'] : n.art ? [`assets/storybooks/dice/${n.art}.webp`] : [] };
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
// met：這趟已經介紹過的 NPC。有給的話，NPC 第一次講話前先跳名字卡（湘 11/29 擴寫）
function stageLines(lines, { bgKey, act, actors, met = null }) {
  const slots = { L: null, R: null }; const lastSpoke = {}; let n = 0;
  return lines.flatMap((line, i) => {
    const p = parseLine(line); const who = p.name ? keyOf(p.name) : null;
    const npc = p.name && NPCS[p.name]?.intro && met && !met.includes(p.name) ? NPCS[p.name] : null;
    if (npc) met.push(p.name);
    const card = npc ? [{ card: `${p.name}・${npc.title}`, sub: npc.intro, over: true, ...(npc.art ? { img: `assets/storybooks/dice/${npc.art}.webp` } : {}) }] : [];
    if (who && !actors[who]) actors[who] = { name: p.name, src: [] };
    if (who && actors[who].src.length && !Object.values(slots).includes(who)) {
      const side = !slots.L ? 'L' : !slots.R ? 'R' : (lastSpoke[slots.L] || 0) <= (lastSpoke[slots.R] || 0) ? 'L' : 'R';
      slots[side] = who;
    }
    if (who) lastSpoke[who] = ++n;
    const cast = Object.entries(slots).filter(([, k]) => k).map(([side, k]) => [k, side]);
    const beat = { ...(i === 0 ? { bg: bgKey, act, newAct: true, cam: [50, 50, 1], tone: '' } : {}), cast, ...(who ? { who } : {}), text: p.text };
    return i === 0 ? [beat, ...card] : [...card, beat]; // 第一句要先定背景，名字卡才不會蓋在空白舞台上
  });
}
const linesOf = (text) => text.split('\n').map((l) => l.trim()).filter(Boolean);
const said = (pairs) => pairs.map(([who, t]) => `${who}：「${t}」`);

const base = { chapter: 'dice', skin: '', endSmall: `異世 ${BOOK.code} · 骰命之書`, closeLabel: '繼續' };

export function openingStory(team, end = {}) { // end：從封面看開場時換結尾那兩行（endNote、closeLabel）
  const actors = actorsFor(team);
  const lines = linesOf(OPENING); const cut = lines.findIndex((l) => l.includes('圖書館消失'));
  const beats = [{ card: `骰命之書《${BOOK.title}》`, sub: BOOK.quote }, ...stageLines(lines.slice(0, cut), { bgKey: 'dice:home', act: '空白的書', actors }), ...stageLines(lines.slice(cut), { bgKey: 'dice:town', act: '艾瑟蘭', actors })];
  registerStory('dice:opening', { ...base, title: BOOK.title, subtitle: '開場', endTitle: `《${BOOK.title}》・開場`, endNote: '選好三位同行者，就翻開第一頁吧。', closeLabel: '選同行者', ...end, beats }, { actors, bg: SCENE_SRC });
  return 'dice:opening';
}

export function encounterStory(id, team, met = null) {
  const e = ENCOUNTERS[id]; const actors = actorsFor(team);
  const lines = [...linesOf(e.theater), ...said(coverFilter(e.stage, team, CHARACTERS))];
  const beats = stageLines(lines, { bgKey: `dice:${e.scene}`, act: e.title, actors, met });
  registerStory('dice:enc', { ...base, title: e.title, subtitle: `${id}・${e.type}`, endTitle: `《${e.title}》`, endNote: e.open, closeLabel: '面對它', beats }, { actors, bg: SCENE_SRC });
  return 'dice:enc';
}

export function hatchStory(team, stance, met = null) {
  const actors = actorsFor(team);
  const text = HATCH.theater.replace('{stance}', HATCH.stance[stance] || HATCH.stance.protector);
  const beats = stageLines(linesOf(text), { bgKey: 'dice:lair', act: '孵化', actors, met });
  registerStory('dice:hatch', { ...base, title: '孵化', subtitle: 'E13・終局', endTitle: '《以龍之名》・孵化', endNote: '空白書頁在等你們寫下去。', closeLabel: '做出選擇', beats }, { actors, bg: SCENE_SRC });
  return 'dice:hatch';
}

// 公會的三張告示（第一趟 E01 之後）
export function noticeStory(team, met = null) {
  const actors = actorsFor(team);
  const beats = stageLines([...linesOf(NOTICE.theater), ...said(coverFilter(NOTICE.stage, team, CHARACTERS))], { bgKey: `dice:${NOTICE.scene}`, act: NOTICE.title, actors, met });
  registerStory('dice:notice', { ...base, title: NOTICE.title, subtitle: '入口層', endTitle: `《${NOTICE.title}》`, endNote: '三份委託，三個人。你們之後還會再見到他們。', closeLabel: '繼續', beats }, { actors, bg: SCENE_SRC });
  return 'dice:notice';
}

// 換層的過場：from 層 → to 層。run 用來判斷 ifRoute／ifFlag
export function interludeFor(fromLayer, toLayer) { return Object.keys(INTERLUDES).find((k) => INTERLUDES[k].from === fromLayer && INTERLUDES[k].to === toLayer) || null; }
export function interludeStory(key, run, met = null) {
  const it = INTERLUDES[key]; const team = run.team; const actors = actorsFor(team);
  const lines = [...linesOf(it.theater), ...(it.flagLines || []).filter((x) => (run.flags || []).includes(x.ifFlag)).map((x) => x.line),
    ...said(coverFilter([...it.stage, ...(it.extra || []).filter((x) => (run.route || []).includes(x.ifRoute)).map((x) => [x.who, x.text])], team, CHARACTERS))];
  const beats = stageLines(lines, { bgKey: `dice:${it.scene}`, act: it.title, actors, met });
  registerStory('dice:interlude', { ...base, title: it.title, subtitle: '過場', endTitle: `《${it.title}》`, endNote: '翻到下一頁。', closeLabel: '繼續', beats }, { actors, bg: SCENE_SRC });
  return 'dice:interlude';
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

// NPC 的過往（支線，湘 11/29）：kind＝chat（聊兩句）／past（神秘的門後的過往）／epilogue（三段看完的後日談）
// 【記下：事】開頭的行，這趟有記下那件事才播
const flagged = (text, flags = []) => linesOf(text || '').flatMap((l) => { const m = l.match(/^【記下：(.+?)】(.*)$/); return m ? (flags.includes(m[1]) ? [m[2]] : []) : [l]; });
export function sideStory(key, part, run, kind = 'past', met = null) {
  const sd = SIDES[key]; const p = sd.parts[part] || {}; const team = run?.team || []; const actors = actorsFor(team);
  const text = kind === 'chat' ? p.chat?.lines : kind === 'epilogue' ? sd.epilogue : p.theater;
  const lines = [...flagged(text, run?.flags), ...(kind === 'past' ? said(coverFilter(p.stage || [], team, CHARACTERS)) : [])];
  const scene = kind === 'chat' && ENCOUNTERS[run?.at] ? ENCOUNTERS[run.at].scene : kind === 'epilogue' ? sd.epiScene || sd.parts[0]?.scene || 'ruins' : p.scene || 'ruins'; // 聊天在哪一格就用那一格的場景
  const title = kind === 'epilogue' ? (sd.epiTitle ? `${sd.npc}・後日談《${sd.epiTitle}》` : `${sd.npc}・後日談`) : kind === 'chat' ? `跟${sd.npc}聊兩句` : p.title || sd.title;
  const beats = [...(kind === 'past' ? [{ card: `${sd.npc}的過往・${'一二三四五'[part] || part + 1}`, sub: p.title || '' }] : []), ...stageLines(lines.length ? lines : ['（……）'], { bgKey: `dice:${scene}`, act: title, actors, met })];
  registerStory('dice:side', { ...base, title, subtitle: `支線・${sd.title}`, endTitle: `《${title}》`, endNote: kind === 'chat' && p.chat?.hint ? `記下了：${p.chat.hint}` : '繼續往前走。', closeLabel: '繼續', beats }, { actors, bg: SCENE_SRC });
  return 'dice:side';
}
