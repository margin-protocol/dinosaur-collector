// 夏宅的劇場（湘 12/19：打工、章節、吃飯、擺設全部用劇場演）：把 xia-data.js 的文字轉成尾聲劇場（chapter-epilogue.js）的劇本。
// 只演出，不讀寫存檔。主角立繪在 PEOPLE.art、配角在 NPC_ART／章節 npc、前導的八席用 ADULT_ART。
import { WISH_EGG } from './egg-names.js';
import { registerStory } from './chapter-epilogue.js';
import { characterSources, CHARACTERS } from './eggs.js';
import { PEOPLE, SCENES, JOBS, EXTRA_NAME, CHAPTERS, PROLOGUE, CALL_LINES, DECOR, STORIES, XIA, NPC_ART, GROWN_ART } from './xia-data.js';
import { EVENTS, BOND_SCENES } from './xia-events.js';

const BG = Object.fromEntries(Object.entries(SCENES).map(([k, v]) => [`xia:${k}`, v]));
const NAME_KEY = Object.fromEntries(Object.entries(PEOPLE).map(([id, p]) => [p.name, `xia_${id}`]));
const GROWN_KEY = Object.fromEntries(Object.entries(PEOPLE).map(([id, p]) => [p.name, `xiaG_${id}`])); // 第七章後兩幕：長大後的立繪
function actors(npc = {}) {
  const out = {};
  for (const [id, p] of Object.entries(PEOPLE)) { out[`xia_${id}`] = { name: p.name, src: [p.art] }; out[`xiaG_${id}`] = { name: p.name, src: [GROWN_ART[id]] }; }
  for (const [name, art] of Object.entries({ ...NPC_ART, ...npc })) out[`xia_npc_${name}`] = { name, src: [art.src || art], has: art.has || '' };
  return out;
}
const ADULT = { 杜今朝: 'MO-005', 程不言: 'MO-006', 徐汀云: 'MO-004', 游未遲: 'MO-003', 林晏洄: 'MO-007', 簡牧陽: 'MO-008', 夏湘: '001', 聞止水: 'MO-001' };
// 湘 12/19 畫的夏氏成年版（夏湘、聞止水 12/19 晚重畫成 3 頭身）
export const ADULT_ART = { 杜今朝: 'assets/xia/adult-du.webp', 程不言: 'assets/xia/adult-cheng.webp', 徐汀云: 'assets/xia/adult-xu.webp', 游未遲: 'assets/xia/adult-you.webp', 林晏洄: 'assets/xia/adult-lin.webp', 簡牧陽: 'assets/xia/adult-jian.webp', 夏湘: 'assets/xia/adult-xiang.webp', 聞止水: 'assets/xia/adult-wen.webp' };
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

// 兩個站位：最近講話的兩位一左一右（跟權衡之書一樣）；整幕只有一張圖就站中間。first＝一開場就在台上的人（打工的那位）；keys＝名字對到哪一套立繪；pin＝first 一直站左邊，只換右邊的人
function stage(lines, bgKey, act, acts, first = null, keys = NAME_KEY, pin = false) {
  const slots = { L: first, R: null }; const last = {}; let n = 0;
  const npcs = new Set(lines.map((p) => `xia_npc_${p.name}`).filter((k) => acts[k]?.has));
  const keyOf = (name) => [...npcs].find((k) => acts[k].has === name) || keys[name] || `xia_npc_${name}`; // 圖裡已經有他：借那張圖講話
  const solo = new Set([first, ...lines.filter((p) => p.name).map((p) => keyOf(p.name))].filter((k) => acts[k]?.src.length)).size === 1;
  return lines.map((p, i) => {
    const who = p.name ? keyOf(p.name) : null;
    if (who && !acts[who]) acts[who] = { name: p.name, src: [] };
    if (who && acts[who].src.length && !Object.values(slots).includes(who)) {
      const side = !slots.L ? 'L' : !slots.R || (pin && first) ? 'R' : (last[slots.L] || 0) <= (last[slots.R] || 0) ? 'L' : 'R';
      slots[side] = who;
    }
    if (who) last[who] = ++n;
    const cast = Object.entries(slots).filter(([, k]) => k).map(([side, k]) => [k, solo ? 'C' : side]);
    return { ...(i === 0 ? { bg: bgKey, act, newAct: true, cam: [50, 50, 1], tone: '' } : {}), cast, ...(who ? { who } : {}), ...(who && acts[who].name !== p.name ? { as: p.name } : {}), text: p.text };
  });
}
const base = { chapter: 'xia', skin: '', endSmall: `異世 ${XIA.code} · ${XIA.world}`, closeLabel: '回到夏宅' };
const play = (id, ep, acts) => { registerStory(id, { ...base, ...ep }, { actors: acts, bg: BG }); return id; };

// 前導（湘 12/19）：開場從棲川地圖講到長桌第一張椅子（A 城市開場）→ 每一席 剪影＋直排大名字 → 亮燈講他的事 → 停一拍台詞置中（C 剪影亮燈），黑金配色、毛筆字；
// 結尾先冷（長桌暗下來），「在棲川市開始畏懼……」轉暖、七個小孩排一排，最後在家門口「我們回家吃飯」。
const KIDS = ['du', 'cheng', 'xu', 'xiang', 'you', 'lin', 'jian'];
export function prologueStory() {
  const acts = { ...adultActors(), ...actors() };
  const beats = [{ bg: 'xia:pro-city', act: '棲川', cam: [50, 50, 1], tone: 'night', card: XIA.name, pre: '頁間居民・異世', sub: XIA.world }];
  const intro = PROLOGUE.intro;
  intro.forEach((t, i) => {
    const scene = i === 0 ? { bg: 'xia:pro-city', act: '棲川', cam: [50, 50, 1], pan: [50, 45, 1.15], tone: 'night' } // 地圖慢慢推近
      : i === intro.length - 2 ? { bg: 'xia:pro-table', act: '長桌', cam: [50, 50, 1], pan: [45, 60, 1.25], tone: 'hush' }
        : i === intro.length - 1 ? { cam: [30, 66, 2.2] } : {}; // 最後一句推到長桌末端那張椅子
    beats.push({ ...scene, cast: [], quote: true, text: t });
  });
  for (const [title, sub, body, quote] of PROLOGUE.seats) {
    const [seat, name] = title.split('｜'); const key = `xiaA_${ADULT[name]}`; const cast = acts[key] ? [[key, 'C']] : [];
    const plate = [`${seat}・${sub}`, name];
    beats.push({ bg: `xia:${SEAT_BG[name] || 'pro-table'}`, act: title, cam: [50, 50, 1], tone: 'dark', cast, plate, sil: true, quote: true, text: '' });
    const ls = body.split('\n');
    for (let i = 0; i < ls.length; i += 2) beats.push({ ...(i === 0 ? { tone: 'hush' } : {}), cast, text: ls.slice(i, i + 2).join('\n') });
    beats.push({ cast, tone: 'dark', plate: null, quote: `— ${seat}・${name}`, text: quote });
  }
  const kids = KIDS.map((k, i) => [`xia_${k}`, `k${i + 1}`]);
  const turn = PROLOGUE.ending.findIndex((t) => t.startsWith('在棲川市開始畏懼'));
  PROLOGUE.ending.forEach((t, i) => {
    const last = i === PROLOGUE.ending.length - 1;
    if (i === 0) beats.push({ bg: 'xia:pro-table', act: '傳說', cam: [50, 50, 1], tone: 'cold', cast: [], plate: null, text: t });
    else if (i === turn) beats.push({ bg: 'xia:room', act: '在那之前', cam: [50, 50, 1], tone: 'warm', cast: kids, music: 'xiaHome', text: t });
    else if (last) beats.push({ bg: 'xia:pro-home', act: '回家', cam: [50, 50, 1], tone: 'warm', cast: [], quote: true, text: t });
    else beats.push({ text: t });
  });
  return play('xia:prologue', { title: XIA.name, subtitle: '前導', skin: 'xia-pro', music: 'xiaPro', endTitle: '《我們回家吃飯》', endNote: '小湘在家等。今天，哥哥們會回來嗎？', closeLabel: PROLOGUE.button, beats }, acts);
}

// 湘 12/22：每章三幕。幕一、幕二是哥哥們小時候（回憶，畫面壓暗），幕三回到小湘。
const PHOTO = ['cheng', 'xu', 'you', 'lin', 'du', 'jian', 'xiang']; // 合照：後排四個、前排大哥和六哥、小湘最前面
const ACT_NO = ['幕一', '幕二', '幕三', '幕四'];
export function chapterStory(n) {
  const ch = CHAPTERS[n - 1]; if (!ch) return null; const acts = actors(ch.npc);
  const parts = ch.acts || [{ title: ch.title, scene: ch.scene, lines: ch.lines }];
  const beats = [{ card: `第 ${n} 章`, sub: ch.title }];
  parts.forEach((a, i) => {
    beats.push({ card: ACT_NO[i] || '', sub: a.title });
    const st = stage(a.lines.map((l) => parse(l)), `xia:${a.scene}`, a.title, acts, null, a.grown ? GROWN_KEY : NAME_KEY);
    for (const [k, scene] of Object.entries(a.then || {})) st[k].bg = `xia:${scene}`; // 演到一半換地方
    if (a.all) st[a.all].cast = PHOTO.map((k, j) => [`${a.grown ? 'xiaG' : 'xia'}_${k}`, `f${j + 1}`]); // 七個人一起站出來
    if (parts.length > 1 && i < parts.length - 1 && !a.grown) st[0].tone = 'hush';
    beats.push(...st);
  });
  return play('xia:chapter', { title: ch.title, subtitle: `童年篇・第 ${n} 章`, endTitle: `《${ch.title}》`, endNote: ch.who ? `${PEOPLE[ch.who].name}回家了。` : '童年篇・完', beats }, acts);
}

// 打工回來（xia.js collect 的結果）：一個人一段，好幾個人一起回來就連著演成一場，不用一場一場關；同一份工第二個人只講他帶了什麼
const gainText = (gains) => gains.map((g) => `${g.shelf ? '布丁杯收藏架的 ' : ''}${EXTRA_NAME[g.key]} +${g.n}`).join('、');
export function jobStory(list) {
  const acts = actors(); const beats = []; const told = new Set(); const sum = {};
  for (const r of list) {
    const job = JOBS[r.job]; const who = PEOPLE[r.who].name;
    const lines = told.has(r.job) ? [{ text: `${who}今天也接了這份工。` }] : job.lines.map((l) => parse(l, { who })); told.add(r.job);
    if (r.accident) lines.push({ text: `回家的時候，${who}身上多了幾道傷。今天的錢只拿到一半。` });
    lines.push({ text: `帶回夏宅資金 ${r.fund}${r.gains.length ? `，還有${gainText(r.gains)}` : ''}。` });
    if (r.eggs) lines.push({ text: `碎片湊滿了，換到 ${r.eggs} 顆${WISH_EGG}。` });
    if (r.full.length) lines.push({ text: `今天的${r.full.map((k) => EXTRA_NAME[k]).join('、')}已經拿滿了，明天才會再有。` });
    for (const g of r.gains) sum[g.key] = (sum[g.key] || 0) + g.n;
    beats.push(...stage(lines, `xia:${job.scene}`, job.name, acts, `xia_${r.who}`));
  }
  const one = list.length === 1 && JOBS[list[0].job]; const extra = gainText(Object.entries(sum).map(([key, n]) => ({ key, n })));
  return play('xia:job', { title: one ? one.name : '打工回來了', subtitle: one ? `${PEOPLE[list[0].who].name}・打工` : `${list.length} 個人・打工`, endTitle: one ? `《${one.name}》` : '《大家回來了》',
    endNote: `夏宅資金 +${list.reduce((n, r) => n + r.fund, 0)}${extra ? `、${extra}` : ''}`, beats }, acts);
}

export function dinnerStory(res, wen = '') { // wen＝婚禮以後，第八個位子那一句
  const acts = actors(); const lines = [{ name: '小湘', text: '「開飯囉！」' }];
  for (const s of res.seats.filter((x) => x.who !== 'xiang')) {
    const c = CALL_LINES[s.who]; lines.push({ name: PEOPLE[s.who].name, text: s.talk ? c.sit : c.ok });
  }
  for (const s of res.seats.filter((x) => x.who !== 'xiang' && x.liked)) lines.push({ text: `${PEOPLE[s.who].name}吃到喜歡的${s.dish}，多添了一碗。` });
  if (wen) lines.push({ text: wen });
  lines.push({ text: `今晚有 ${res.seats.length + (wen ? 1 : 0)} 個人坐在桌邊。` });
  return play('xia:dinner', { title: '晚餐', subtitle: '一起吃飯', endTitle: '《今天也回家吃飯了》', endNote: '吃完飯，大家的惡值都降了一點。', beats: stage(lines, 'xia:table', '晚餐', acts) }, acts);
}

// 湘 12/22：舊擺設跟著搬家，每升一級換一句（DECOR.lines[家宅等級]）
export function decorLine(d, lv = 1) {
  for (let k = lv; k > 1; k--) if (d.lines?.[k]) return d.lines[k];
  return d.line;
}
export function decorStory(id, lv = 1) {
  const d = DECOR[id]; const acts = actors();
  const lines = decorLine(d, lv).split(/(?<=」)|(?=旁白：)|(?<=[。！？])(?=[^：「」。！？]{1,6}：「)/).map((l) => l.trim()).filter(Boolean).map((l) => parse(l));
  return play('xia:decor', { title: d.name, subtitle: '家裡多了一樣東西', endTitle: `《${d.name}》`, endNote: d.fxText, beats: stage(lines, `xia:${sceneAt('home', lv)}`, d.name, acts) }, acts); // 背景跟著現在住的房子
}

// 個人故事（湘 12/23 要完整的）：一幕一個地方、中間不出幕卡；換地方就重新上台，主角一直站在左邊（away 的那幕不在）
export function personalStory(who) {
  const s = STORIES[who]; const acts = actors(s.npc);
  const beats = [{ card: PEOPLE[who].name, sub: s.title }];
  s.acts.forEach((a, i) => {
    const me = a.away ? null : `${a.grown ? 'xiaG' : 'xia'}_${who}`;
    const st = stage(a.lines.map((l) => parse(l)), `xia:${a.scene}`, s.title, acts, me, a.grown ? GROWN_KEY : NAME_KEY, true);
    Object.assign(st[0], { newAct: i === 0, tone: a.tone ?? (i < s.acts.length - 1 ? 'hush' : '') });
    beats.push(...st);
  });
  return play('xia:story', { title: s.title, subtitle: `${PEOPLE[who].name}的過去`, endTitle: `《${s.title}》`, endNote: '一起吃了五次飯，他才說起這件事。', beats }, acts);
}

// 今天家裡（湘 12/24）：前半段是發生什麼事，後半段是你交給誰、他怎麼處理。scene 'home'＝照家宅階段換：Lv.1 公寓、Lv.2 起客廳
export const sceneAt = (key = 'home', lv = 1) => (key === 'home' ? (lv > 1 ? 'living' : 'room') : key);
export function eventStory(id, who, lv = 1) {
  const e = EVENTS[id]; const p = e?.picks[who]; if (!p) return null; const acts = actors();
  const open = stage(e.lines.map((l) => parse(l)), `xia:${sceneAt(e.scene, lv)}`, e.title, acts);
  const then = stage(p.lines.map((l) => parse(l)), `xia:${sceneAt(p.scene || e.scene, lv)}`, who === 'xiang' ? '小湘自己來' : `交給${PEOPLE[who].short}`, acts, `xia_${who}`, NAME_KEY, true);
  open[0].tone = then[0].tone = e.tone || '';
  return play('xia:event', { title: e.title, subtitle: '今天家裡', endTitle: `《${e.title}》`, endNote: `小湘的日記：${p.diary}`, beats: [...open, ...then] }, acts);
}

// 羈絆滿 100 那天（湘 12/24）：送卡前演一小段，之後在「起源」重看
export function bondStory(who, lv = 1) {
  const s = BOND_SCENES[who]; if (!s) return null; const acts = actors(); const name = PEOPLE[who].name;
  const st = stage(s.lines.map((l) => parse(l)), `xia:${sceneAt(s.scene, lv)}`, s.title, acts, `xia_${who}`, NAME_KEY, true);
  st[0].tone = s.tone || '';
  return play('xia:bond', { title: s.title, subtitle: `${name}・羈絆滿 100`, endTitle: `《${s.title}》`, endNote: `那天，${name}的卡片進了圖鑑。`, beats: [{ card: name, sub: s.title }, ...st] }, acts);
}

// ── 第二季《想每天都跟她玩》（js/xia-love-rules.js）── 連著的幾幕接成一場；大人立繪用前導那一套（ADULT_ART）。
// 湘的圖到了：放進 assets/xia/love/ 同檔名，把名字加進 LOVE_READY，就不再借用（右邊是還沒有圖時先借的場景／沒有圖就只出名字）
const LOVE_READY = new Set(['s2-wen', 's2-wen27', 's2-xiang', 'bg-meeting', 'bg-wen-study', 'bg-mansion', 'bg-du-study', 's2-lu', 'npc-wen-chongyue', 'bg-wen-hall', 'bg-lin-office', 'bg-wen-dining', 'bg-hotel-stairs', 'bg-lounge', 'bg-cheng-office', 'bg-warehouse', 'bg-ward', 'bg-wen-gate', 'bg-jewelry', 'bg-tree-night', 'bg-cellar', 'bg-rooftop', 'bg-lawn', 'bg-wedding', 'bg-tailor', 'bg-claw', 'bg-claw-broken', 'bg-crane', 'bg-car', 'bg-wen-kitchen', 'bg-wen-bedroom', 'bg-wen-bedroom-early', 'bg-wen-rest', 'bg-club', 'bg-mansion-kitchen', 'npc-gao', 'npc-wen-shaoming', 'npc-wen-father', 'npc-he', 'npc-yin', 'npc-wen-shaoting', 'npc-wen-erbo', 's2-xiang-bride', 's2-xiang-red', 's2-wen-bride', 's2-du-wine', 's2-wen-coat', 's2-xiang-scarf', 's2-xiang-pajama', 's2-wen-hurt', 's2-xiang-qipao', 'photo-s2-0', 'photo-s2-1', 'photo-s2-2', 'photo-s2-3', 'photo-s2-4', 'photo-s2-5', 'photo-s2-6', 'photo-s2-7', 'photo-s2-8', 'photo-s2-9']);
// 第二季她們的立繪：現在（小湘 26、聞止水 30）、四十七天的回憶（past，聞止水 27）；later 只是先出一張「三年以後」的字卡
const LOVE_NOW = { 夏湘: 's2-xiang', 聞止水: 's2-wen' }; const LOVE_PAST = { 聞止水: 's2-wen27' };
const LOVE_BG = { mansion: 'living', 'du-study': 'pro-du', 'wen-study': 'pro-wen', 'wen-hall': 'pro-table', meeting: 'pro-table', 'wen-dining': 'pro-table', 'lin-office': 'pro-lin', ballroom: 'ballroom', 'hotel-stairs': 'ballroom', lounge: 'loan', 'cheng-office': 'pro-cheng',
  warehouse: 'gym', ward: 'hospital', hospital: 'pro-jian', 'wen-gate': 'street', jewelry: 'shop', 'tree-night': 'alley', alley: 'alley', cellar: 'loan', rooftop: 'pro-city', lawn: 'yard', wedding: 'ballroom', tailor: 'shop', claw: 'street', 'claw-broken': 'street', crane: 'pro-city', car: 'pro-city',
  'wen-kitchen': 'living', 'wen-bedroom': 'living', 'wen-bedroom-early': 'living', 'wen-rest': 'home-du', club: 'ballroom', 'mansion-kitchen': 'table', sweets: 'shop' };
const LOVE_ACTORS = { 陸景舟: 's2-lu', 聞崇岳: 'npc-wen-chongyue', 高世昌: 'npc-gao', 聞紹明: 'npc-wen-shaoming', 父親: 'npc-wen-father', 何明朝: 'npc-he', 殷師傅: 'npc-yin', 聞紹庭: 'npc-wen-shaoting', 二伯: 'npc-wen-erbo' };
const loveSrc = (f) => `assets/xia/love/${f}.webp`;
export const lovePhoto = (n) => (LOVE_READY.has(`photo-s2-${n}`) ? loveSrc(`photo-s2-${n}`) : '');
export const loveBgOf = (k) => (LOVE_READY.has(`bg-${k}`) ? loveSrc(`bg-${k}`) : SCENES[LOVE_BG[k]]);
export const LOVE_BG_KEYS = Object.keys(LOVE_BG);
// 第七章下集：槍響以後，夾娃娃機換成壞掉的那張。那一句打在這裡，後面兩幕整幕都是
const CLAW = { vol: '7b', line: '整條街嘩啦一聲', after: ['a8', 'a9'] };
// 哪一幕穿哪一套（集:幕）；圖還沒到就穿平常那套
const LOVE_WEAR = [
  [{ 夏湘: 's2-xiang-red' }, '2b:a8 2b:a9'],
  [{ 杜今朝: 's2-du-wine' }, '6a:a2 6a:a3 6a:a4 6a:a5'],
  [{ 夏湘: 's2-xiang-bride', 聞止水: 's2-wen-bride' }, '6b:a7 6b:a8 6b:a9 6b:a10'],
  [{ 夏湘: 's2-xiang-pajama' }, '6b:a11 8a:a3'],
  [{ 夏湘: 's2-xiang-scarf' }, '7a:a6'],
  [{ 夏湘: 's2-xiang-scarf', 聞止水: 's2-wen-coat' }, '7b:a7 7b:a8 7b:a9 7b:a10 7b:a11 7b:a12 7b:a13'],
  [{ 夏湘: 's2-xiang-pajama', 聞止水: 's2-wen-hurt' }, '8a:a6 8a:a6-2 8b:a11-2 8b:a11-3'],
  [{ 夏湘: 's2-xiang-qipao' }, '8b:a7'],
];
// 講到哪一樣東西，舞台中間就亮出來：[集:幕, 那一句裡的字, 圖, 亮幾句]
export const LOVE_SHOW = [
  ['2a:a4-2', '貼進一本黑色的相簿', 'album-black', 1], ['4a:a5', '摺得四四方方', 'coat', 2], ['5b:a8', '兩枚素素的銀戒指', 'rings', 2], ['5b:a8', '把戒指放在手心裡', 'rings', 2],
  ['6a:a2', '罈子上有三個字', 'jar', 2], ['6b:a7', '兩枚素素的銀戒指', 'rings', 1], ['6b:a8', '罈子上那三個字', 'jar', 2], ['6b:a12', '多了三個新刻的', 'jar2', 2],
  ['7b:a10', '七針', 'dino', 1], ['7b:a13', '有一隻紙鶴', 'crane', 1], ['7b:a13', '摸到兩顆小小的扣子', 'buttons', 2],
  ['8a:a2', '黑色相簿的最後一頁', 'album-black', 2], ['9:a1', '黑色的相簿', 'album-black', 1], ['9:a1', '一排白色的相簿', 'album-white', 1], ['9:a3', '一隻新的紙鶴', 'crane', 1],
];
export const loveItem = (k) => loveSrc(`item-s2-${k}`);
const wearOf = (vol, s) => { const hit = LOVE_WEAR.find(([, at]) => at.split(' ').includes(`${vol.id}:${s.id}`)); return hit && Object.fromEntries(Object.entries(hit[0]).filter(([, f]) => LOVE_READY.has(f))); };
// 恐龍第七章下集才縫好，上集的臥室用肚子沒有縫線的那張
const bgNow = (vol, s) => (vol.id === CLAW.vol && CLAW.after.includes(s.id) ? 'claw-broken' : vol.id === '7a' && s.bg === 'wen-bedroom' ? 'wen-bedroom-early' : s.bg);
export function loveStory(vol, steps, prep = []) {
  const acts = adultActors(); const keys = Object.fromEntries(Object.entries(ADULT).map(([name, no]) => [name, `xiaA_${no}`]));
  for (const [name, f] of Object.entries(LOVE_ACTORS)) if (LOVE_READY.has(f)) acts[`xia_npc_${name}`] = { name, src: [loveSrc(f)] };
  const wear = (set) => { const out = { ...keys }; for (const [name, f] of Object.entries(set)) if (LOVE_READY.has(f)) { acts[`xiaL_${f}`] = { name, src: [loveSrc(f)] }; for (const n of Object.keys(keys)) if (keys[n] === keys[name]) out[n] = `xiaL_${f}`; } return out; };
  const now = wear(LOVE_NOW); const past = wear(LOVE_PAST);
  for (const k of LOVE_BG_KEYS) BG[`xiaL:${k}`] = loveBgOf(k);
  const beats = []; const head = `${vol.no}${vol.part ? `・${vol.part === '上' ? '上集' : '下集'}` : ''}`;
  if (steps[0].id === vol.steps.find((s) => s.lines)?.id) beats.push({ card: vol.no + (vol.part ? `（${vol.part}）` : ''), sub: vol.title });
  for (const s of steps) {
    if (s.if && !prep.includes(s.if)) continue;
    if (s.later) beats.push({ card: '三年以後' });
    if (!s.cont) beats.push({ card: s.act, sub: s.title });
    const st = stage(s.lines.map((l) => parse(l)), `xiaL:${bgNow(vol, s)}`, s.chat ? '家族群組' : s.title, acts, null, s.past ? past : wearOf(vol, s) ? wear({ ...LOVE_NOW, ...wearOf(vol, s) }) : now);
    if (vol.id === CLAW.vol) { const hit = st.find((b) => b.text?.includes(CLAW.line)); if (hit) { hit.bg = 'xiaL:claw-broken'; hit.flash = 'big'; } }
    for (const [at, line, item, n] of LOVE_SHOW) if (at === `${vol.id}:${s.id}`) { const i = st.findIndex((b) => b.text?.includes(line)); if (i >= 0) for (const b of st.slice(i, i + n)) b.show = loveItem(item); }
    st[0].tone = s.past ? 'hush' : ''; beats.push(...st);
  }
  return play('xia:love', { title: vol.title, subtitle: `第二季・${head}`, endTitle: `《${vol.title}》`, endNote: head, noEnd: true, beats }, acts);
}

// ── 大哥的記憶修復（js/xia-memory-rules.js）── 從第 from 幕接著演到這一段結束；acts 用 xia-memory-du.js 的格式。onAct(k)：演到第 k 幕（從 0 算，全部演完是 acts.length）
const MEM = (f) => `assets/xia/memory-du/${f}.webp`;
const MEM_BG = { house4: MEM('bg-house4'), 'room-du-empty': MEM('room'), 'room-du-four': MEM('room-four'), 'room-du-full': MEM('room-full'), 'keep-key-gate': MEM('bg-gate'), suite: MEM('bg-suite'), ...Object.fromEntries(['key', 'foil', 'promise', 'seat', 'pig'].map((k) => [`keep-${k}`, MEM(`keep-${k}`)])) };
export const memoryBg = (k) => MEM_BG[k] || SCENES[k];
export function memoryStory({ title, sub, acts, from = 0, noChair = () => false, onAct = null, resume = true }) {
  const cast = { ...actors({ 爸爸: MEM('npc-du-dad') }), ...adultActors(), xiaG_du2: { name: PEOPLE.du.name, src: [MEM('du-no-chair')] } };
  const adult = Object.fromEntries(Object.entries(ADULT).map(([name, no]) => [name, `xiaA_${no}`])); adult[PEOPLE.xiang.name] = `xiaA_${ADULT.夏湘}`;
  const bgOf = (a, k) => { const key = a.at === '飯店樓上的包廂' && k === 'ballroom' ? 'suite' : k; BG[`xiaM:${key}`] = memoryBg(key); return `xiaM:${key}`; };
  const beats = []; const starts = [];
  acts.slice(from).forEach((a, i) => {
    starts.push(beats.length); if (a.title) beats.push({ card: a.title, sub: a.place ?? a.at });
    const keys = a.adult ? adult : a.grown ? (noChair(from + i) ? { ...GROWN_KEY, [PEOPLE.du.name]: 'xiaG_du2' } : GROWN_KEY) : NAME_KEY;
    const st = stage(a.lines.map((l) => parse(l)), bgOf(a, a.scene), a.title || title, cast, null, keys);
    for (const [k, scene] of Object.entries(a.then || {})) if (st[k]) st[k].bg = bgOf(a, scene);
    st[0].tone = a.adult ? '' : 'hush'; beats.push(...st);
  });
  let far = -1; const total = acts.length;
  return play('xia:memory', { title, subtitle: sub, endTitle: `《${title}》`, noEnd: true, ...(resume && total - from > 1 ? { skipLabel: '先看到這裡' } : {}), beats,
    onBeat: (i) => { const k = i === beats.length - 1 ? total : from + starts.findLastIndex((s) => s <= i); if (k !== far) { far = k; onAct?.(k); } } }, cast);
}
