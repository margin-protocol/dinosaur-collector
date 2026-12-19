// 夏宅的劇場（湘 12/19：打工、章節、吃飯、擺設全部用劇場演）：把 xia-data.js 的文字轉成尾聲劇場（chapter-epilogue.js）的劇本。
// 只演出，不讀寫存檔。立繪暫借棲川往昔 CH 童年版；前導的八席用 MO／創始的大人版。
import { registerStory } from './chapter-epilogue.js';
import { characterSources, CHARACTERS } from './eggs.js';
import { PEOPLE, SCENES, JOBS, CHAPTERS, PROLOGUE, CALL_LINES, DECOR, STORIES, XIA } from './xia-data.js';

const BG = Object.fromEntries(Object.entries(SCENES).map(([k, v]) => [`xia:${k}`, v]));
const NAME_KEY = Object.fromEntries(Object.entries(PEOPLE).map(([id, p]) => [p.name, `xia_${id}`]));
function actors() {
  const out = {};
  for (const [id, p] of Object.entries(PEOPLE)) out[`xia_${id}`] = { name: p.name, src: [p.art] };
  return out;
}
const ADULT = { 杜今朝: 'MO-005', 程不言: 'MO-006', 徐汀云: 'MO-004', 游未遲: 'MO-003', 林晏洄: 'MO-007', 簡牧陽: 'MO-008', 夏湘: '001', 聞止水: 'MO-001' };
// 湘 12/19 畫的夏氏成年版（其他人先用 MO／001 立繪）
const ADULT_ART = { 杜今朝: 'assets/xia/adult-du.webp', 程不言: 'assets/xia/adult-cheng.webp', 徐汀云: 'assets/xia/adult-xu.webp', 游未遲: 'assets/xia/adult-you.webp', 林晏洄: 'assets/xia/adult-lin.webp', 簡牧陽: 'assets/xia/adult-jian.webp' };
// 前導每一席的場景背景
const SEAT_BG = { 杜今朝: 'pro-du', 程不言: 'pro-cheng', 徐汀云: 'pro-xu', 游未遲: 'pro-you', 林晏洄: 'pro-lin', 簡牧陽: 'pro-jian', 夏湘: 'pro-xiang', 聞止水: 'pro-wen' };
function adultActors() {
  const out = {};
  for (const [name, no] of Object.entries(ADULT)) if (ADULT_ART[name] || CHARACTERS[no]) out[`xiaA_${no}`] = { name, src: ADULT_ART[name] ? [ADULT_ART[name]] : characterSources(CHARACTERS[no].image) };
  return out;
}

// 「旁白：……」「名字：「……」」→ { who, name, text }
export function parse(line, vars = {}) {
  const t = line.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '').trim();
  const m = t.match(/^([^：]{1,8})：(.*)$/);
  if (!m || m[1] === '旁白') return { text: m ? m[2].trim() : t };
  return { name: m[1], text: m[2].trim() };
}

// 兩個站位：最近講話的兩位一左一右（跟權衡之書一樣）
function stage(lines, bgKey, act, acts) {
  const slots = { L: null, R: null }; const last = {}; let n = 0;
  return lines.map((p, i) => {
    const who = p.name ? NAME_KEY[p.name] || `xia_npc_${p.name}` : null;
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
const base = { chapter: 'xia', skin: '', endSmall: `異世 ${XIA.code} · ${XIA.world}`, closeLabel: '回到夏宅' };
const play = (id, ep, acts) => { registerStory(id, { ...base, ...ep }, { actors: acts, bg: BG }); return id; };

// 前導：八席一人一段（大人版立繪站中間）→ 結尾 → 按鈕「一起吃飯」
export function prologueStory() {
  const acts = adultActors(); const beats = [{ bg: 'xia:pro-table', act: '八席', cam: [50, 50, 1], tone: 'hush', card: '頁間居民 · 異世', sub: `${XIA.name}｜${XIA.world}` }];
  for (const [title, sub, body, quote] of PROLOGUE.seats) {
    const name = title.split('｜')[1]; const key = `xiaA_${ADULT[name]}`;
    beats.push({ card: title, sub });
    const ls = body.split('\n'); const cast = acts[key] ? [[key, 'C']] : [];
    for (let i = 0; i < ls.length; i += 2) beats.push({ ...(i === 0 ? { bg: `xia:${SEAT_BG[name] || 'pro-table'}`, act: title, cam: [50, 50, 1], tone: 'hush' } : {}), cast, text: ls.slice(i, i + 2).join('\n') });
    beats.push({ cast, who: acts[key] ? key : undefined, text: quote });
  }
  PROLOGUE.ending.forEach((t, i) => beats.push({ ...(i === 0 ? { bg: 'xia:room', act: '在那之前', cam: [50, 50, 1], tone: '', cast: [] } : {}), text: t }));
  return play('xia:prologue', { title: XIA.name, subtitle: '前導', endTitle: '《我們回家吃飯》', endNote: '小湘在家等。今天，哥哥們會回來嗎？', closeLabel: PROLOGUE.button, beats }, acts);
}

export function chapterStory(n) {
  const ch = CHAPTERS[n - 1]; if (!ch) return null; const acts = actors();
  return play('xia:chapter', { title: ch.title, subtitle: `童年篇・第 ${n} 章`, endTitle: `《${ch.title}》`, endNote: ch.who ? `${PEOPLE[ch.who].name}回家了。` : '童年篇・完', beats: [{ card: `第 ${n} 章`, sub: ch.title }, ...stage(ch.lines.map((l) => parse(l)), `xia:${ch.scene}`, ch.title, acts)] }, acts);
}

export function jobStory(r) {
  const job = JOBS[r.job]; const acts = actors(); const who = PEOPLE[r.who].name;
  const lines = job.lines.map((l) => parse(l, { who }));
  if (r.accident) lines.push({ text: `回家的時候，${who}身上多了幾道傷。今天的錢只拿到一半。` });
  lines.push({ text: `帶回夏宅資金 ${r.fund}${r.gains.length ? `，還有${r.gains.join('、')}` : ''}。` });
  return play('xia:job', { title: job.name, subtitle: `${who}・打工`, endTitle: `《${job.name}》`, endNote: `夏宅資金 +${r.fund}`, beats: stage(lines, `xia:${job.scene}`, job.name, acts) }, acts);
}

export function dinnerStory(res) {
  const acts = actors(); const lines = [{ name: '小湘', text: '「開飯囉！」' }];
  for (const s of res.seats.filter((x) => x.who !== 'xiang')) {
    const c = CALL_LINES[s.who]; lines.push({ name: PEOPLE[s.who].name, text: s.talk ? c.rude : c.ok });
  }
  for (const s of res.seats.filter((x) => x.who !== 'xiang' && x.liked)) lines.push({ text: `${PEOPLE[s.who].name}吃到喜歡的${s.dish}，多添了一碗。` });
  lines.push({ text: `今晚有 ${res.seats.length} 個人坐在桌邊。` });
  return play('xia:dinner', { title: '晚餐', subtitle: '一起吃飯', endTitle: '《今天也回家吃飯了》', endNote: '吃完飯，大家的惡值都降了一點。', beats: stage(lines, 'xia:table', '晚餐', acts) }, acts);
}

export function decorStory(id) {
  const d = DECOR[id]; const acts = actors();
  const lines = d.line.split(/(?<=」)|(?=旁白：)/).map((l) => l.trim()).filter(Boolean).map((l) => parse(l));
  return play('xia:decor', { title: d.name, subtitle: '家裡多了一樣東西', endTitle: `《${d.name}》`, endNote: d.fxText, beats: stage(lines, 'xia:room', d.name, acts) }, acts);
}

export function personalStory(who) {
  const s = STORIES[who]; const acts = actors(); const key = `xia_${who}`;
  const beats = [{ card: PEOPLE[who].name, sub: s.title }, { bg: 'xia:room', act: s.title, cam: [50, 50, 1], tone: 'hush', cast: [[key, 'C']], text: s.text }];
  return play('xia:story', { title: s.title, subtitle: `${PEOPLE[who].name}的過去`, endTitle: `《${s.title}》`, endNote: '一起吃了五次飯，他才說起這件事。', beats }, acts);
}
