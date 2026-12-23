// 骰命之書 II《潮汐之下》的規則：純函式，不碰畫面。資料在 tide-data.js，劇本在 tide-chNN.js。
// 規格 /mnt/project-files/dice-book-2/RULES.md（D100、心神檢定、四大數值、調查檔），劇本格式 SCRIPT_FORMAT.md。
//
// 一章的跑法：場景（scene）一層一層疊在 run.frames 上。
// - 場景正文（body）照順序播；正文中間的「→ 前往」＝插播子場景，播完回來接著播；正文最後的「→ 前往」＝換場景。
// - 正文播完有選項就停下來等玩家（run.wait）。
//   自由調查／對話（hub）：選項各一次，選完回到選項，直到某個選項「前往」別處。
//   其他類型：選一個，沒寫前往就照檔案順序到下一個主場景（E01→E02…，跳過 E01-xx 這種子場景）。
//   子場景沒寫前往：回到叫它的場景。
// - 每次選擇後 run.feed 重來：這次選擇之後發生的事（文字、文件、擲骰、數值變化），畫面照著畫。
// - 擲骰先存檔再顯示（app 的 updateState），重開不能重擲。
//
// 存檔 state.tide = { run, files: [5 格調查檔], seen: { npcs, frags, docs, ti: {sailor, ghost: 第一次遇到的時間} }, runs }；run.ti＝這份調查遇過的ㄊㄧ彩蛋
// 調查檔 files[i] = { name, prof, team, saved, snaps: { '01': 第一章結束時的 run 快照, … } }（RULES 11-1）
import { PROFS, SKILLS, BASE_SKILL, CLASS_SKILLS, NPC_SHORT, START, MAX, SLOTS, CHAPTERS, HATCH } from './tide-data.js';

export const HUB = { '01:E03': true, '09:E10': true, '09:R07': true }; // 劇情類型但要當成 hub 的場景（E03 葬禮：A～D 可以都看，E 等儀式結束才往下；09:E10 童謠：一段一段聽，選「不再繼續聆聽」才往下，湘 12/11 試玩；09:R07 拒絕線的童謠同理）
// 開放（湘 12/10）：2027-01-01 00:00 開 CH01～03，之後每天 00:00 多開一章，1/8 開完 CH10。測試服全開。
export const TIDE_OPEN_AT = '2027-01-01T00:00:00+08:00';
export const CH_DAY = { '01': 0, '02': 0, '03': 0, '04': 1, '05': 2, '06': 3, '07': 4, '08': 5, '09': 6, '10': 7 };
const isTest = () => Boolean(globalThis.__SIANG_TEST__);
export const tideOn = (now = Date.now()) => isTest() || now >= Date.parse(TIDE_OPEN_AT);
export const chapterOpenAt = (ch) => Date.parse(TIDE_OPEN_AT) + (CH_DAY[ch] ?? 999) * 86400e3;
export const chapterOpen = (ch, now = Date.now()) => CHAPTERS.includes(ch) && (isTest() || now >= chapterOpenAt(ch));
export const openLabel = (ch) => { const d = new Date(chapterOpenAt(ch) + 8 * 3600e3); return `${d.getUTCMonth() + 1}/${d.getUTCDate()} 開放`; };

const clone = (o) => JSON.parse(JSON.stringify(o));
// 劇本標題裡給工程看的括號備註（「職業專屬觀察（不用檢定、不占次數…）」）不給玩家看（湘 12/10 第二輪試玩）
export const cleanTitle = (t = '') => String(t || '').replace(/（[^）]*(檢定|次數|RES|播|隱藏)[^）]*）?$/, '').trim();
const isMain = (id) => /^(E|R|END)\d+$/.test(id); // R：CH09 拒絕路線；END：CH10 結局

// 哪一份調查領過哪位ㄊㄧ的蛋：只留還在調查檔裡或正在進行的，其他的翻不回去了
function tiGotOf(t, files) {
  const alive = new Set([t.run?.start, ...files.map((f) => f?.start)].filter(Boolean).map(String));
  return Object.fromEntries(Object.entries(t.tiGot && typeof t.tiGot === 'object' ? t.tiGot : {}).filter(([start, got]) => alive.has(start) && got && typeof got === 'object'));
}
export function ensureTide(state) {
  const t = state.tide && typeof state.tide === 'object' ? state.tide : {};
  const files = Array.from({ length: SLOTS }, (_, i) => (t.files?.[i] && typeof t.files[i] === 'object' ? t.files[i] : null));
  state.tide = {
    ...(t.run && typeof t.run === 'object' && (t.run.ch || t.run.pendingSnap || t.run.wait?.kind === 'rested') ? { run: t.run } : {}), // CH10 休息完 ch 是 null：還沒存檔前不能丟（12/10 卡點）
    files,
    seen: { npcs: [...new Set(t.seen?.npcs || [])], frags: [...new Set(t.seen?.frags || [])], docs: [...new Set(t.seen?.docs || [])], ...(t.seen?.ti ? { ti: { ...t.seen.ti } } : {}) },
    runs: Number.isSafeInteger(t.runs) ? t.runs : 0,
    ...(t.eggDay ? { eggDay: t.eggDay } : {}), ...(t.hatchDay ? { hatchDay: t.hatchDay } : {}), // 潮汐蛋／深海居民蛋：台灣日期，一天各一次
  };
  const tiGot = tiGotOf(t, files); if (Object.keys(tiGot).length) state.tide.tiGot = tiGot;
  return state.tide;
}

// ── 擲骰 ──
const d = (n, rng) => 1 + Math.floor(rng() * n);
export function rollAmount(a, rng = Math.random) {
  if (a == null) return 0;
  if (typeof a === 'number') return a;
  let v = a.plus || 0; for (let i = 0; i < a.n; i++) v += d(a.d, rng);
  return a.sign * v;
}
export const amountText = (a) => (typeof a === 'number' ? String(Math.abs(a)) : `${a.n}d${a.d}${a.plus ? `+${a.plus}` : ''}`);
// D100：加骰／減骰＝十位數多擲一顆，加骰取小、減骰取大（RULES 2-2）
export function d100(net = 0, rng = Math.random) {
  const unit = Math.floor(rng() * 10);
  const tens = Array.from({ length: 1 + Math.min(2, Math.abs(net)) }, () => Math.floor(rng() * 10));
  const vals = tens.map((t) => (t * 10 + unit) || 100);
  const v = net > 0 ? Math.min(...vals) : net < 0 ? Math.max(...vals) : vals[0];
  return { v, tens, unit };
}
export function skillOf(run, sk) { return PROFS[run.prof]?.skills[sk] || BASE_SKILL; }
export function grade(roll, skill) {
  if (roll === 1) return 4; // 大成功
  if (skill < 50 ? roll >= 96 : roll === 100) return -1; // 大失敗
  if (roll <= Math.floor(skill / 5)) return 3;
  if (roll <= Math.floor(skill / 2)) return 2;
  if (roll <= skill) return 1;
  return 0;
}
export const GRADE_NAME = { 4: '大成功', 3: '極難成功', 2: '困難成功', 1: '普通成功', 0: '失敗', '-1': '大失敗' };
export const LEVEL_NAME = { 1: '普通', 2: '困難', 3: '極難' };

export function diceFor(run, sk, opt = null) {
  let up = 0; let down = 0; const why = [];
  if (run.teamSkills?.includes(sk)) { up++; why.push('同行者'); }
  if (opt?.bonus && (!opt.bonus.if || test(run, opt.bonus.if))) { if (opt.bonus.d > 0) up += opt.bonus.d; else down -= opt.bonus.d; why.push(opt.bonus.d > 0 ? '劇情加骰' : '劇情減骰'); }
  const st = stateOf(run);
  if (st === 'unstable') { if (['神秘學', '聆聽'].includes(sk)) { up++; why.push('不穩定感知'); } if (['心理學', '偵查'].includes(sk)) { down++; why.push('不穩定感知'); } }
  if (st === 'broken') { if (['神秘學', '聆聽'].includes(sk)) { up += 2; why.push('解體'); } if (['偵查', '心理學', '說服'].includes(sk)) { down += 2; why.push('解體'); } }
  if (run.res >= 80 && ['神秘學', '聆聽'].includes(sk)) { up++; why.push('深度共振'); }
  if (run.fat >= 80) { down++; why.push('極度疲勞'); }
  return { net: Math.max(-2, Math.min(2, Math.min(2, up) - Math.min(2, down))), why };
}
export const stateOf = (run) => (run.san <= 0 ? 'broken' : run.san <= 30 ? 'unstable' : run.res >= 80 ? 'deep' : 'ok');

// ── 條件 ──
const cmp = (a, op, b) => (op === '>=' ? a >= b : op === '<=' ? a <= b : op === '>' ? a > b : op === '<' ? a < b : op === 'in' ? a >= b[0] && a <= b[1] : a === b);
export function test(run, c, snap = run) {
  if (!c) return true;
  if (c.all) return c.all.every((x) => test(run, x, snap));
  if (c.any) return c.any.some((x) => test(run, x, snap));
  if (c.not) return !test(run, c.not, snap);
  if (c.flag) return run.flags.includes(c.flag);
  if (c.clue) return Boolean(run.clues[c.clue]) || Object.values(run.clues).some((x) => x.name === c.clue);
  if (c.item) return run.items.includes(c.item);
  if (c.frag) return run.frags.includes(Number(c.frag));
  if (c.prof) return run.prof === c.prof || PROFS[run.prof]?.name === c.prof;
  if (c.count) return String(run.counts[c.count]) === String(c.v);
  if (c.noCount) return run.counts[c.noCount] == null;
  if (c.stat) return cmp(snap[c.stat], c.op, c.v);
  if (c.trust) return cmp(run.trust[NPC_SHORT[c.trust] || c.trust] || 0, c.op, c.v);
  if (c.taboo) return run.taboo.includes(c.taboo);
  if (c.careCh) return run.care?.['@' + c.careCh] === c.care;
  if (c.care) return run.care?.last === c.care;
  if (c.countIn) { const n = Number(run.counts[c.countIn]) || 0; return n >= c.v[0] && n <= c.v[1]; }
  if (c.state) return stateOf({ ...run, ...snap }) === c.state;
  return false;
}

// 孵化（RULES 8-1）：最高傾向；平手看平手者中最近一次照護；沒有照護＝星淵種
export const CARE_KINDS = ['親近', '探索', '音律', '觀察', '守護', '界線'];
export function hatchOf(care = {}) {
  const top = Math.max(0, ...CARE_KINDS.map((k) => care[k] || 0));
  if (!top) return '界線';
  const tied = CARE_KINDS.filter((k) => (care[k] || 0) === top);
  if (tied.length === 1) return tied[0];
  const order = care.order || [];
  for (let i = order.length - 1; i >= 0; i--) if (tied.includes(order[i])) return order[i];
  return tied[0];
}

// ── 開一趟 ──
export function newRun({ prof, team = [], teamSkills = [], slot = 0, name = '' }, now = Date.now()) {
  if (!PROFS[prof]) return null;
  return {
    v: 1, prof, team: team.slice(0, 3), teamSkills: [...new Set(teamSkills)], slot, name: name || `${PROFS[prof].name}・調查員`, start: now,
    ch: CHAPTERS[0], ...START,
    clues: {}, flags: [], items: [], counts: {}, taboo: [], trust: {}, said: {}, frags: [], npcs: [], rhyme: false, care: {}, log: [],
    frames: [], done: {}, visited: {}, asked: {}, loc: null, feed: [], wait: null, chStart: null, chUsed: {},
  };
}
// 調查檔快照：只留跨章要帶走的東西
const KEEP = ['v', 'prof', 'team', 'teamSkills', 'slot', 'name', 'start', 'ch', 'san', 'hp', 'res', 'fat', 'clues', 'flags', 'items', 'counts', 'taboo', 'trust', 'said', 'frags', 'npcs', 'rhyme', 'care', 'log', 'hatch', 'ending', 'ti', 'tiEgg'];
export const snapshot = (run) => clone(Object.fromEntries(KEEP.map((k) => [k, run[k]])));

// ── 數值 ──
// 湘 12/22 選「B 適中」（10 萬輪模擬：原本 97% 的人共振滿 100、理智結束平均 97）
// 共振：30 起增加減半、60 起三分之一（最少 1）；劇情給的理智回一半；過夜理智 +1d3；心神檢定撐住多扣 1、沒撐住多扣 3
export const resGain = (res, d) => (res >= 60 ? Math.max(1, Math.floor(d / 3)) : res >= 30 ? Math.max(1, Math.floor(d / 2)) : d);
export const SANITY_MORE = [1, 3];
export const REST_SAN = { n: 1, d: 3, plus: 0, sign: 1 };
const harsher = (a, k) => (typeof a === 'number' ? a - k : { ...a, plus: (a.plus || 0) + k });
function stat(run, k, delta, feed = true) {
  if (!delta) return 0;
  if (k === 'res' && delta > 0 && run.prof === '神秘學者') delta = Math.floor(delta * 1.5);
  if (k === 'res' && delta > 0) delta = resGain(run.res, delta);
  const b = run[k]; run[k] = Math.max(0, Math.min(MAX[k], b + delta));
  const got = run[k] - b;
  if (feed && got) run.feed.push({ stat: k, d: got });
  if (k === 'san' && b > 0 && run.san === 0) run.feed.push({ note: '你的理智歸零了。接下來，你看見的東西會不一樣。', kind: 'broken' });
  if (k === 'hp' && run.hp <= 0) run.dead = true;
  return got;
}
function sanity(run, fx, rng, tag) {
  if (run.san <= 0) { const g = rollAmount(fx.sanity[1], rng); stat(run, 'res', Math.abs(g)); return; } // 解體：動搖改成共振
  const r = d(100, rng); const pass = r <= run.san;
  const cost = fx.sanity.map((a, i) => harsher(a, SANITY_MORE[i]));
  let loss = Math.abs(rollAmount(cost[pass ? 0 : 1], rng));
  if (loss && run.res >= 80) loss = Math.max(1, Math.floor(loss / 2));
  if (loss && tag === '海域' && run.prof === '航海員') loss = Math.max(1, Math.floor(loss / 2));
  run.feed.push({ sanity: { roll: r, san: run.san, pass, loss, say: fx.say, a: amountText(cost[0]), b: amountText(cost[1]) } });
  stat(run, 'san', -loss, false);
}

// 一個結果行
function apply(run, fx, rng, ctx = {}) {
  if (fx.stat) { let v = rollAmount(fx.d, rng); if (fx.stat === 'san' && v > 0) v = Math.ceil(v / 2); stat(run, fx.stat, ctx.tag === '海域' && run.prof === '航海員' && v < 0 && ['san', 'hp'].includes(fx.stat) ? Math.min(-1, Math.ceil(v / 2)) : v); return; }
  if (fx.sanity) { sanity(run, fx, rng, ctx.tag); return; }
  if (fx.clue) {
    const had = run.clues[fx.clue];
    if (had && !had.partial) return;
    if (had && fx.partial) return;
    run.clues[fx.clue] = { name: fx.name, ...(fx.main ? { main: true } : {}), ...(fx.partial ? { partial: true } : {}), ...(fx.hidden ? { hidden: true } : {}), ch: run.ch };
    if (!fx.hidden) run.feed.push({ clue: fx.name, id: /^CL-/.test(fx.clue) ? fx.clue : '', partial: Boolean(fx.partial), main: Boolean(fx.main) });
    return;
  }
  if (fx.flag) { if (!run.flags.includes(fx.flag)) run.flags.push(fx.flag); return; }
  if (fx.item) { if (!run.items.includes(fx.item)) { run.items.push(fx.item); run.feed.push({ item: fx.item }); } return; }
  if (fx.trust) { const id = NPC_SHORT[fx.trust] || fx.trust; run.trust[id] = (run.trust[id] || 0) + fx.d; run.feed.push({ trust: fx.trust, d: fx.d }); return; }
  if (fx.count) { run.counts[fx.count] = fx.v; return; }
  if (fx.taboo) { if (!run.taboo.includes(fx.taboo)) run.taboo.push(fx.taboo); return; }
  if (fx.frag) { if (!run.frags.includes(fx.frag)) { run.frags.push(fx.frag); run.feed.push({ frag: fx.frag, have: run.frags.length }); } return; }
  if (fx.npc) { if (!run.npcs.includes(fx.npc)) { run.npcs.push(fx.npc); run.feed.push({ npc: fx.npc }); } return; }
  if (fx.rhyme) { if (!run.rhyme) { run.rhyme = true; run.feed.push({ note: '公開童謠《晚安，霧汐鎮》收進了調查筆記。', kind: 'rhyme' }); } return; }
  if (fx.said) { (run.said[fx.said] ||= []); if (!run.said[fx.said].includes(fx.who)) { run.said[fx.said].push(fx.who); run.feed.push({ said: fx.said, who: fx.who }); } return; }
  if (fx.countAdd) { run.counts[fx.countAdd] = (Number(run.counts[fx.countAdd]) || 0) + fx.d; return; }
  if (fx.hatch) { if (!run.hatch) { run.hatch = hatchOf(run.care); run.feed.push({ hatch: run.hatch }); } return; }
  if (fx.care) { run.care.last = fx.care; run.care['@' + run.ch] = fx.care; (run.care.order ||= []).push(fx.care); if (fx.care !== 'skip') run.care[fx.care] = (run.care[fx.care] || 0) + (fx.d || 0); }
}

// 播一串區塊。mode 'stop'：碰到前往就停（正文用）；'collect'：記下第一個前往、其他照播（選項結果用）
function exec(run, blocks, rng, { mode = 'collect', from = 0, snap = null, ctx = {} } = {}) {
  const s = snap || { san: run.san, hp: run.hp, res: run.res, fat: run.fat };
  let out = null;
  for (let i = from; i < (blocks || []).length; i++) {
    const b = blocks[i];
    if (b.p != null) { run.feed.push(b.who ? { p: b.p, who: b.who } : { p: b.p }); continue; }
    if (b.h) { run.feed.push({ h: b.h }); continue; }
    if (b.doc) { run.feed.push({ doc: b.doc }); continue; }
    if (b.bg) { run.feed.push({ bg: b.bg }); run.lastBg = b.bg; continue; }
    if (b.check) {
      // 段落中的檢定：直接擲、不能孤注、不加疲勞
      const r = rollCheck(run, { check: b.check, out: b.out }, rng);
      const pick = outcomeBlocks({ out: b.out }, r.kind);
      const rr = exec(run, pick, rng, { mode, snap: s, ctx });
      if (rr) { if (mode === 'stop' || rr.end || rr.die) return { ...rr, idx: i + 1 }; out ||= rr; }
      continue;
    }
    if (b.if) {
      const pick = test(run, b.if, s) ? b.then : b.else;
      if (!pick) continue;
      const r = exec(run, pick, rng, { mode, snap: s, ctx });
      if (r) { if (mode === 'stop' || r.end || r.die) return { ...r, idx: i + 1 }; out ||= r; }
      continue;
    }
    if (b.fx) {
      const fx = b.fx;
      if (fx.go || fx.end || fx.die) {
        const r = fx.go ? { go: fx.go, ...(fx.call ? { call: true } : {}) } : fx.end ? { end: true } : { die: true }; // call：去主線場景看完還要回來（CH07 檔案室聽唱片）
        if (mode === 'stop' || r.end || r.die) return { ...r, idx: i + 1 };
        out ||= r; continue;
      }
      apply(run, fx, rng, ctx);
      if (run.dead) return { die: true, idx: i + 1 };
    }
  }
  return out;
}

// ── 場景推進 ──
export const sceneOf = (ch, id) => ch.scenes.find((s) => s.id === id);
const hasChoices = (sc) => sc.options.length > 0 || sc.locs.length > 0;
export const isHub = (ch, sc) => Boolean(HUB[`${ch.id.slice(2)}:${sc.id}`] || /自由|對話/.test(sc.type || '') || sc.ask || sc.locs.length);
const top = (run) => run.frames[run.frames.length - 1];
const hasContent = (bs) => (bs || []).some((b) => b.p != null || b.doc || b.fx || b.if || b.h);

function locBgFor(run, ch, id, sc) {
  if (!run.loc || isMain(id)) return null;
  for (const f of [...(run.frames || [])].reverse()) { const hub = sceneOf(ch, f.id); const l = hub?.locs?.find((x) => x.key === run.loc); if (l) return l.bg && sc.bg === hub.bg ? l.bg : null; }
  return null;
}
function enter(run, ch, id, ret) {
  const sc = sceneOf(ch, id);
  if (!sc) throw new Error(`找不到場景 ${id}`);
  const f = { id, pc: 0, phase: 'body', ret: Boolean(ret) };
  if (/^END\d+$/.test(id)) run.ending = id;
  // 湘 12/10 第三輪試玩：地點裡的子場景沿用章節圖（港口下面冒出教堂）→ 改用地點自己的圖；沒標題又跟上一張同圖就不再貼一次（進鎮前又出現一次海岸公路）
  const bg = locBgFor(run, ch, id, sc) || sc.bg || null;
  // 湘 12/11 實機：同一頁裡連續幾個標題都是同一張圖（地下實驗室連貼三次）→ 這一頁已經有這張圖就只放標題
  const shown = bg && bg === run.lastBg && run.feed.some((e) => e.bg === bg);
  if (sc.title || (bg && bg !== run.lastBg)) run.feed.push({ scene: cleanTitle(sc.title), en: sc.en || '', bg: bg && bg === run.lastBg && (!sc.title || shown) ? null : bg, time: sc.time || '', ...(sc.fx && !shown ? { fx: sc.fx } : {}) });
  if (bg) run.lastBg = bg;
  return f;
}
function jump(run, ch, id) {
  if (isMain(id)) { run.frames = [enter(run, ch, id, false)]; return; }
  const old = run.frames.pop();
  run.frames.push(enter(run, ch, id, old ? old.ret : false));
}
function call(run, ch, id) { run.frames.push(enter(run, ch, id, true)); }
function nextMain(ch, id) {
  const i = ch.scenes.findIndex((s) => s.id === id);
  return ch.scenes.slice(i + 1).find((s) => isMain(s.id))?.id || null;
}
function leave(run, ch) {
  const f = run.frames.pop();
  if (f.ret && run.frames.length) return;
  const n = nextMain(ch, f.id);
  if (n) run.frames = [enter(run, ch, n, false)]; else run.frames = [];
}

// 推到下一個要玩家做決定的地方
function advance(run, ch, rng) {
  for (let guard = 0; guard < 200; guard++) {
    if (run.dead) { run.wait = { kind: 'dead' }; return run; }
    const f = top(run);
    if (!f) { run.wait = { kind: 'end' }; return run; }
    const sc = sceneOf(ch, f.id);
    if (f.phase === 'body') {
      const r = exec(run, sc.body, rng, { mode: 'stop', from: f.pc, ctx: { tag: sc.tag } }); // 場景標了海域：航海員損失減半（湘 12/11）
      if (r?.die) continue;
      if (r?.end) { run.frames = []; run.wait = { kind: 'end' }; return run; }
      if (r?.go) {
        f.pc = r.idx;
        const more = hasContent(sc.body.slice(r.idx)) || hasChoices(sc) || hasContent(sc.tail);
        if (more) call(run, ch, r.go); else jump(run, ch, r.go);
        continue;
      }
      f.phase = hasChoices(sc) ? 'opts' : 'tail';
      continue;
    }
    if (f.phase === 'tail') {
      const r = exec(run, sc.tail, rng, { mode: 'stop', ctx: { tag: sc.tag } });
      if (r?.die) continue;
      if (r?.end) { run.frames = []; run.wait = { kind: 'end' }; return run; }
      if (r?.go) { jump(run, ch, r.go); continue; }
      leave(run, ch); continue;
    }
    if (f.phase === 'opts') {
      if (f.exit || (f.chosen && !isHub(ch, sc))) { f.phase = 'tail'; continue; }
      if (sc.ask && (run.asked[sc.id] || 0) >= sc.ask) { f.phase = 'done'; continue; }
      if (sc.pick && (run.done[sc.id] || []).length >= sc.pick) { f.phase = 'tail'; continue; }
      if (sc.locs.length && !run.loc && (run.visited[sc.id] || []).length >= (sc.leave || sc.locs.length)) { leave(run, ch); continue; }
      if (isHub(ch, sc) && !sc.locs.length && !optionsOf(run, ch).length) { f.phase = 'tail'; continue; }
      run.wait = sc.locs.length && !run.loc ? { kind: 'locs', scene: sc.id } : { kind: 'opts', scene: sc.id, loc: run.loc };
      return run;
    }
    if (f.phase === 'done') {
      const r = exec(run, sc.done, rng);
      if (r?.end) { run.frames = []; run.wait = { kind: 'end' }; return run; }
      if (r?.go) { jump(run, ch, r.go); continue; }
      leave(run, ch); continue;
    }
  }
  throw new Error('場景推進繞圈了');
}

// 這一章從頭開始（新開、死亡重來、讀調查檔）
export function startChapter(run, ch, rng = Math.random) {
  if (run.ch !== ch.id.slice(2)) run.ch = ch.id.slice(2);
  run.chStart = snapshot(run);
  run.frames = []; run.done = {}; run.visited = {}; run.asked = {}; run.loc = null; run.dead = false; run.chUsed = {};
  run.feed = [{ chapter: ch.id, title: ch.title, en: ch['英文'] || '', date: ch['日期'] || '' }];
  run.frames = [enter(run, ch, ch.scenes[0].id, false)];
  return advance(run, ch, rng);
}
export function restartChapter(run, ch, rng = Math.random) {
  const s = clone(run.chStart);
  Object.assign(run, s);
  run.feed = []; run.dead = false;
  return startChapter(run, ch, rng);
}

// 目前看得到的選項（含鎖住可見的）
export function optionsOf(run, ch) {
  const f = top(run); if (!f) return [];
  const sc = sceneOf(ch, f.id);
  const list = run.loc ? sc.locs.find((l) => l.key === run.loc)?.options || [] : sc.options;
  const done = run.done[sc.id] || [];
  const hub = isHub(ch, sc);
  return list.filter((o) => !(hub && done.includes(o.key))).map((o) => ({ ...o, locked: !test(run, o.if) })).filter((o) => !o.locked || o.lockVisible);
}
export const locsOf = (run, ch) => { const sc = sceneOf(ch, top(run)?.id); return sc ? sc.locs.map((l) => ({ ...l, seen: (run.visited[sc.id] || []).includes(l.key) })) : []; };

function outcomeBlocks(o, kind) {
  const pick = (k) => o.out[k];
  let main;
  if (kind === 'crit') main = pick('crit') ? [...(pick('ok') || []).filter((b) => b.fx), ...pick('crit')] : pick('ok');
  // 大失敗：劇本寫「（沿用失敗）」轉出來是空的 → 播失敗那段；只有孤注失敗的選項（CH02 哼唱）播孤注失敗，不能掉到成功那段（12/22 總檢查）
  else if (kind === 'fumble') main = pick('fumble')?.length ? pick('fumble') : pick('fail') || pick('push');
  else if (kind === 'push') main = pick('push') || pick('fail');
  else main = pick(kind);
  if (kind === 'crit' && pick('crit')) main = [...(pick('ok') || [])];
  return [...(pick('intro') || []), ...(main || pick('ok') || []), ...(pick('common') || []), ...(o.extra || [])];
}

// 這段結果（含 if/then/else 裡）有沒有寫疲勞
function hasFat(blocks) {
  return (blocks || []).some((b) => b && (b.fx?.stat === 'fat' || hasFat(b.then) || hasFat(b.else)));
}
// 玩家選了一個選項
export function choose(run, ch, key, rng = Math.random) {
  if (run.wait?.kind !== 'opts') return null;
  const o = optionsOf(run, ch).find((x) => x.key === key);
  if (!o || o.locked) return null;
  const f = top(run); const sc = sceneOf(ch, f.id);
  run.feed = [{ you: o.label }];
  (run.done[sc.id] ||= []).push(o.key);
  if (o.log) run.log.push(o.log);
  if (sc.ask) run.asked[sc.id] = (run.asked[sc.id] || 0) + 1;
  if (!o.check) return resolve(run, ch, o, 'ok', rng);
  const r = rollCheck(run, o, rng);
  const pushNow = r.kind === 'fail' && o.check.isPush && !run.dead;
  // 檢定本身就花體力，但劇本這個結果已經寫了疲勞的話就不再另外扣：以前兩個都扣，等於扣兩次（湘 12/11 選方案 1）
  const fat = hasFat(outcomeBlocks(o, pushNow ? 'push' : r.kind)) ? 0 : o.fat != null ? rollAmount(o.fat, rng) : (o.check.skills.some((s) => ['體能', '導航'].includes(s)) ? 10 : 5);
  if (fat) stat(run, 'fat', fat, false);
  r.fat = fat; // 擲骰卡上寫出來，不然疲勞跳了看不出原因（湘 12/11 從頭玩）
  if (r.kind === 'fail' && (o.push || o.check.isPush) && !run.dead) {
    if (o.check.isPush) return resolve(run, ch, o, 'push', rng, r);
    run.wait = { kind: 'push', scene: sc.id, key: o.key, label: o.push };
    return run;
  }
  return resolve(run, ch, o, r.kind, rng, r);
}
function rollCheck(run, o, rng, pushed = false) {
  const sk = o.check.skills.reduce((a, b) => (skillOf(run, b) >= skillOf(run, a) ? b : a));
  const skill = skillOf(run, sk);
  const { net, why } = diceFor(run, sk, o);
  const { v, tens, unit } = d100(net, rng);
  const g = grade(v, skill);
  const ok = g === 4 || g >= o.check.lv;
  let kind = g === 4 ? 'crit' : g === -1 ? 'fumble' : ok ? 'ok' : 'fail';
  // 偵探：每章第一次偵查失敗，線索還是拿得到（RULES 3-2）
  let gift = false;
  if (kind === 'fail' && !pushed && sk === '偵查' && run.prof === '偵探' && !run.chUsed.gift && (o.out.ok || []).some((b) => b.fx?.clue)) { run.chUsed.gift = true; gift = true; }
  const r = { skill: sk, value: skill, need: o.check.lv, roll: v, tens, unit, net, why, grade: g, ok, kind, pushed, gift };
  run.feed.push({ roll: r });
  return r;
}
function resolve(run, ch, o, kind, rng, roll = null) {
  const f = top(run); const sc = sceneOf(ch, f.id);
  const loc = run.loc ? sc.locs.find((l) => l.key === run.loc) : null;
  const r = exec(run, outcomeBlocks(o, kind), rng, { ctx: { tag: o.tag || loc?.tag || sc.tag } }); // 選項、地點、場景任一標了海域都算
  if (roll?.gift) for (const b of o.out.ok || []) if (b.fx?.clue && !run.clues[b.fx.clue]) apply(run, { ...b.fx, partial: !b.fx.main }, rng);
  f.chosen = true; if (o.exit) f.exit = true; // exit：告辭類選項，選了就結束這段對話（湘 12/11 第二輪）
  run.wait = null;
  if (run.dead || r?.die) { run.dead = true; run.wait = { kind: 'dead' }; return run; }
  if (r?.end) { run.frames = []; run.wait = { kind: 'end' }; return run; }
  if (r?.go) {
    if (isMain(r.go) && !r.call) jump(run, ch, r.go); else call(run, ch, r.go);
  }
  return advance(run, ch, rng);
}
// 孤注一擲：再擲一次，疲勞 +10；不能孤注就照失敗
export function push(run, ch, yes, rng = Math.random) {
  if (run.wait?.kind !== 'push') return null;
  const sc = sceneOf(ch, run.wait.scene); const all = run.loc ? sc.locs.find((l) => l.key === run.loc).options : sc.options;
  const o = all.find((x) => x.key === run.wait.key);
  if (!yes) return resolve(run, ch, o, 'fail', rng);
  run.feed.push({ you: o.push, pushed: true });
  stat(run, 'fat', 10, false);
  const r = rollCheck(run, o, rng, true); r.fat = 10;
  return resolve(run, ch, o, r.ok ? (r.kind === 'crit' ? 'crit' : o.out.pushok ? 'pushok' : 'ok') : 'push', rng, r); // pushok：劇本「孤注成功：」
}
// 自由調查的地點
export function goLoc(run, ch, key, rng = Math.random) {
  if (run.wait?.kind !== 'locs') return null;
  const sc = sceneOf(ch, top(run).id); const l = sc.locs.find((x) => x.key === key);
  if (!l || (run.visited[sc.id] || []).includes(key)) return null;
  run.loc = key; (run.visited[sc.id] ||= []).push(key);
  run.feed = [{ scene: l.name, bg: l.bg || sc.bg || null }]; run.lastBg = l.bg || sc.bg || null;
  exec(run, l.body, rng, { ctx: { tag: l.tag || sc.tag } });
  if (run.dead) { run.wait = { kind: 'dead' }; return run; }
  run.wait = { kind: 'opts', scene: sc.id, loc: key };
  return run;
}
export function leaveLoc(run, ch, rng = Math.random) {
  if (!run.loc) return null;
  run.loc = null; run.feed = [];
  return advance(run, ch, rng);
}
// 神職人員：每章一次祈禱
export function pray(run, rng = Math.random) {
  if (run.prof !== '神職人員' || run.chUsed.pray) return null;
  run.chUsed.pray = true;
  const v = rollAmount({ n: 1, d: 6, plus: 2, sign: 1 }, rng);
  run.feed.push({ note: '你閉上眼睛，把今天的事情交託出去。', kind: 'pray' });
  stat(run, 'san', v);
  return run;
}

// 一章打完：回旅館休息（SAN +1d3、醫師再 +2、HP +2、疲勞 −50），存快照
// 這一章最後選了整夜不睡（目前只有第八章「保持清醒」接到章末）
export const stayedAwake = (run) => run.ch === '08' && run.flags.includes('CH08睡法:清醒');
// 結局裡留在霧汐鎮的（END06 最後的觀察者）；其他結局都離開
const STAY_ENDINGS = ['END06'];
export const stayedInTown = (run) => STAY_ENDINGS.includes(run.ending);

export function finishChapter(run, rng = Math.random) {
  if (run.wait?.kind !== 'end') return null;
  const rec = [];
  const before = { san: run.san, hp: run.hp, fat: run.fat };
  if (run.san > 0) stat(run, 'san', rollAmount({ ...REST_SAN, plus: run.prof === '醫師' ? 2 : 0 }, rng), false);
  // 第八章選「保持清醒」：整夜沒睡，疲勞不歸零，那 +15 帶進第九章（湘 12/11 記者線：原本照樣睡一晚、疲勞清空）
  stat(run, 'hp', 2, false); if (!stayedAwake(run)) stat(run, 'fat', -50, false);
  for (const k of ['san', 'hp', 'fat']) if (run[k] !== before[k]) rec.push({ stat: k, d: run[k] - before[k] });
  const done = run.ch;
  const i = CHAPTERS.indexOf(done);
  const snap = snapshot(run);
  run.ch = CHAPTERS[i + 1] || null;
  run.wait = { kind: 'rested', done, rec };
  return { run, snap, done };
}

// ── 送蛋（湘 12/10）：都放進 state.gifts.eggs，egg:'tide'（潮汐蛋，圖沿用骰命蛋） ──
// 台灣日期 YYYY-MM-DD
export const dayKey = (now = Date.now()) => new Date(now + 8 * 3600e3).toISOString().slice(0, 10);
const giftEgg = (state, character, from, now) => {
  state.gifts ||= {}; state.gifts.eggs ||= [];
  state.gifts.eggs.push({ egg: 'tide', ...(character ? { character } : {}), from, at: new Date(now).toISOString() });
};
// 讀完一章送潮汐蛋（池子＝1926 封面八位＋NPC R 卡＋普通蛋）：每天第一次必給，之後每章 CHAPTER_EGG（湘 12/10「一天一顆好少，走一遍就隨機掉落、機率不要太低」）
export const CHAPTER_EGG = 0.4;
export function chapterEgg(state, rng = Math.random, now = Date.now()) {
  const t = ensureTide(state); const today = dayKey(now);
  const first = t.eggDay !== today;
  if (!first && !(rng() < CHAPTER_EGG)) return false;
  t.eggDay = today; giftEgg(state, null, first ? 'tide-chapter' : 'tide-drop', now); return first ? 'first' : 'drop';
}
// 結局孵化：每天第一次孵化送那一型深海居民（MW-010～015）的專屬潮汐蛋；同一天再孵只看故事、不送蛋
export function hatchEgg(state, kind, now = Date.now()) {
  const h = HATCH[kind]; if (!h) return null;
  const t = ensureTide(state); const today = dayKey(now);
  if (t.hatchDay === today) return null;
  t.hatchDay = today; giftEgg(state, h.no, `tide-hatch-${kind}`, now); return h.no;
}
// 遇到ㄊㄧ：送那一位（水手 MW-024／幽靈 MW-025）的專屬潮汐蛋；一份調查一位最多一次。
// 12/23：從舊章重新翻開時 run 會照快照重建，所以領過的記在 state.tide.tiGot（{ 調查開始時間: { sailor, ghost } }），不跟著快照退回去
export const TI_NO = { sailor: 'MW-024', ghost: 'MW-025' };
export function tiEgg(state, kind, now = Date.now()) {
  const no = TI_NO[kind]; if (!no) return null;
  const t = ensureTide(state); const r = t.run; if (!r) return null;
  const got = ((t.tiGot ||= {})[r.start] ||= { ...r.tiEgg }); if (got[kind]) return null; // r.tiEgg：12/23 以前記在這趟裡的
  got[kind] = 1; giftEgg(state, no, `tide-ti-${kind}`, now); return no;
}

// 存進調查檔
export function saveFile(state, slot, snap, done, now = Date.now()) {
  const t = ensureTide(state);
  const f = t.files[slot] && t.files[slot].prof === snap.prof && t.files[slot].start === snap.start ? t.files[slot] : { name: snap.name, prof: snap.prof, team: snap.team, start: snap.start, snaps: {} };
  // 覆蓋舊章：這格後面章節的快照清掉（RULES 11-1）
  for (const k of Object.keys(f.snaps)) if (k > done) delete f.snaps[k];
  f.snaps[done] = snap; f.saved = now;
  t.files[slot] = f;
  for (const n of snap.npcs) if (!t.seen.npcs.includes(n)) t.seen.npcs.push(n);
  for (const n of snap.frags) if (!t.seen.frags.includes(n)) t.seen.frags.push(n);
  return f;
}
// 從調查檔接著玩第 ch 章（用第 ch−1 章結束的快照）
export function runFromFile(file, ch) {
  const prev = CHAPTERS[CHAPTERS.indexOf(ch) - 1];
  const s = prev ? file.snaps[prev] : null;
  if (!s) return null;
  return { ...newRun({ prof: s.prof, team: s.team, teamSkills: s.teamSkills, slot: s.slot, name: s.name }), ...clone(s), ch };
}

export const PROF_SKILLS = (prof) => SKILLS.map((k) => ({ k, v: PROFS[prof]?.skills[k] || BASE_SKILL }));
export function teamSkillsOf(classes) { return [...new Set(classes.flatMap((c) => CLASS_SKILLS[c] || []))]; }
