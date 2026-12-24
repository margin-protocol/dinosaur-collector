// 首頁的生活感：跟著真實天氣、時間、節日變化的場景，以及入住小湘之間的對話
import { CHARACTERS } from './eggs.js';
import { MW_CHATS, MW_RAIN_CHATS, MW_NIGHT_CHATS, MW_CROSS_CHATS, MW_DEEP, MW_DEEP_CHATS, MW_DEEP_CROSS_CHATS, MW_DEEP_RAIN_CHATS, MW_DEEP_NIGHT_CHATS, archivistNight, PAIR_CHATS, PAIR_CHANCE, XS_CHATS, XS_RAIN_CHATS, XS_NIGHT_CHATS, XS_CROSS_CHATS, SX_CHATS, SX_RAIN_CHATS, SX_NIGHT_CHATS, SX_CROSS_CHATS, NOEL_CHATS, NOEL_RAIN_CHATS, NOEL_NIGHT_CHATS, NOEL_CROSS_CHATS, URBAN_CHATS, URBAN_RAIN_CHATS, URBAN_NIGHT_CHATS, URBAN_CROSS_CHATS, CAT_CHATS, CAT_RAIN_CHATS, CAT_NIGHT_CHATS, CAT_CROSS_CHATS, CAT_CH_CHATS, QH_CHATS, QH_RAIN_CHATS, QH_NIGHT_CHATS, QH_CROSS_CHATS, isMoVoice, voiceOf, CH_CHATS, CH_RAIN_CHATS, CH_NIGHT_CHATS, CH_CROSS_CHATS, CH_MO_CHATS, MO_CHATS, MO_RAIN_CHATS, MO_NIGHT_CHATS, CROSS_CHATS, CROSS_RAIN_CHATS, CROSS_NIGHT_CHATS, DI_CHATS, DI_RAIN_CHATS, DI_NIGHT_CHATS, DI_CROSS_CHATS, DI_MO_CHATS, CH_DI_CHATS , OC_CHATS, OC_RAIN_CHATS, OC_NIGHT_CHATS, OC_CROSS_CHATS } from './world-voice.js';

const reduceMotion = () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const PARTICLES = {
  rain: { glyph: '', count: 26, cls: 'amb-rain' },
  snow: { glyph: '❄', count: 16, cls: 'amb-snow' },
  hearts: { glyph: '♥', count: 12, cls: 'amb-heart' },
  bats: { glyph: '🦇', count: 6, cls: 'amb-bat' },
  confetti: { glyph: '✦', count: 18, cls: 'amb-confetti' },
  stars: { glyph: '✦', count: 14, cls: 'amb-star' },
};
const HOLIDAY_FX = { valentine: 'hearts', 'white-day': 'hearts', qixi: 'hearts', christmas: 'snow', halloween: 'bats', birthday: 'confetti' };

// 場景：nightly 星空、雨、節日粒子。只在狀態改變時重畫
export function createAmbience(room) {
  const layer = document.createElement('div');
  layer.className = 'ambience'; layer.setAttribute('aria-hidden', 'true');
  room.prepend(layer);
  let signature = '';
  return function set({ rain = false, night = false, holiday = null } = {}) {
    const kinds = [night && 'stars', rain && 'rain', holiday && HOLIDAY_FX[holiday]].filter(Boolean);
    const sig = kinds.join(',');
    room.classList.toggle('is-night', night);
    room.classList.toggle('is-rain', rain);
    room.dataset.holiday = holiday || '';
    if (sig === signature) return;
    signature = sig;
    layer.replaceChildren();
    if (reduceMotion()) return;
    for (const kind of kinds) {
      const p = PARTICLES[kind];
      for (let i = 0; i < p.count; i += 1) {
        const el = document.createElement('i');
        el.className = `amb ${p.cls}`; el.textContent = p.glyph;
        el.style.left = `${Math.random() * 100}%`;
        el.style.top = kind === 'stars' ? `${Math.random() * 45}%` : '';
        el.style.animationDelay = `${-Math.random() * 8}s`;
        el.style.animationDuration = `${kind === 'rain' ? 0.6 + Math.random() * 0.5 : kind === 'stars' ? 2 + Math.random() * 3 : 6 + Math.random() * 6}s`;
        el.style.fontSize = `${8 + Math.random() * 10}px`;
        layer.append(el);
      }
    }
  };
}

const CHATS = [
  ['今天天氣好好喔！', '對呀，一起去曬太陽吧～'],
  ['你有看到飼養員嗎？', '剛剛還在這裡呢，一定很快就回來了！'],
  ['我餓了……', '我這裡有點心，分你一半！'],
  ['飼養員今天好像很累。', '那我們乖一點，讓他好好休息。'],
  ['這個家越來越熱鬧了耶。', '因為飼養員很努力呀！'],
  ['要不要一起拍照？', '好啊！說起司～'],
  ['噓……小恐龍睡著了。', '牠打呼好大聲喔。'],
  ['你最喜歡飼養員哪一點？', '全部！這還用問嗎？'],
  ['培養架上的蛋好像動了一下！', '是新的家人要來了嗎？'],
  ['我們來比賽誰先被摸頭！', '那我要站在最前面～'],
  ['晚上要一起睡嗎？', '好呀，可是你不准搶被子喔。'],
  ['剛剛飼養員對我笑了！', '他也有對我笑！……好吧，你比較多。'],
];
const RAIN_CHATS = [['外面在下雨耶。', '雨傘小湘一定很開心。'], ['下雨天好適合窩在家裡。', '那我們一起窩著吧～']];
const NIGHT_CHATS = [['好睏喔……', '再撐一下，等飼養員說晚安。'], ['星星出來了！', '幫我許一個願好不好？']];

// 誰跟誰聊、聊哪一組：兩位小湘用 CHATS；兩位異世居民用 MO_CHATS；一位異世一位小湘用 CROSS_CHATS（異世居民先開口）
// 此生護卿（MO-012）、有妳的方向（CH-028）是兩個人的卡，不參加首頁閒聊
// 閒聊裡會用名字叫到的人；編號對名字：名字裡有這幾個字就是他（各世界的版本都算）
const NAMED = ['止水', '汀云', '未遲', '今朝', '不言', '晏洄', '牧陽', 'ㄅㄅ', 'ㄊㄧ', '小蝰', '海妖', '魯道夫', '雪人', '薑餅', '收願員', '艾爾文', '墨龍', '鼠'];
const mentions = (text, no) => NAMED.some((w) => text.includes(w) && (CHARACTERS[no]?.name || '').includes(w));
export function chatPick(ids, ctx = {}, rand = Math.random) {
  const talkers = ids.filter((n) => n !== 'MO-012' && n !== 'CH-028' && n !== 'OC-012');
  if (talkers.length < 2) return null;
  // 指定兩位都在才有的小對話（湘 12/10 潮汐之下）：有這種組合才多擲一次，其他人的閒聊順序不變
  const pairs = PAIR_CHATS.filter((p) => p.nos.every((n) => talkers.includes(n)));
  if (pairs.length && rand() < PAIR_CHANCE) { const p = pairs[Math.floor(rand() * pairs.length)]; return { a: p.nos[0], b: p.nos[1], kind: 'pair', pool: [], script: p.lines.map(([who, text]) => [p.nos[who], text]) }; }
  let a = talkers[Math.floor(rand() * talkers.length)];
  let b = talkers.filter((n) => n !== a)[Math.floor(rand() * (talkers.length - 1))];
  const moA = isMoVoice(a), moB = isMoVoice(b);
  const vA = voiceOf(a), vB = voiceOf(b);
  let kind = 'origin';
  // 棲川往昔的小朋友（湘 11/28）：兩位小朋友 ch；小朋友＋小湘 chcross（小朋友先開口）；小朋友＋江湖大人 chmo（小朋友先開口）
  if (vA === 'cat' || vB === 'cat') { // 貓貓系列的大人先開口（12/3）：兩位貓奴 cat；跟小湘 catcross；跟棲川的小朋友 catch；跟其他異世的大人聊一般貓話題
    if (vA !== 'cat') [a, b] = [b, a];
    const other = vA === 'cat' ? vB : vA;
    kind = other === null ? 'catcross' : other === 'ch' ? 'catch' : 'cat';
  } else if (vA === 'mw' || vB === 'mw') { // 潮汐之下的旅人先開口（12/10）：跟小湘 mwcross；其他都聊霧汐鎮的事
    if (vA !== 'mw') [a, b] = [b, a];
    if (!MW_DEEP.has(a) && MW_DEEP.has(b)) [a, b] = [b, a]; // 深海居民（12/10）先開口、說自己的話
    kind = (MW_DEEP.has(a) ? 'deep' : 'mw') + (voiceOf(b) === null ? 'cross' : '');
  } else if (vA === 'nl' || vB === 'nl') { // 冬日奇譚的居民先開口（12/7）：跟小湘 nlcross；其他都聊諾耶爾的事
    if (vA !== 'nl') [a, b] = [b, a];
    kind = (vA === 'nl' ? vB : vA) === null ? 'nlcross' : 'nl';
  } else if (vA === 'oc' || vB === 'oc') { // 深海綺譚的海洋居民先開口（12/15）：跟小湘 occross；其他都聊海裡的事
    if (vA !== 'oc') [a, b] = [b, a];
    kind = (vA === 'oc' ? vB : vA) === null ? 'occross' : 'oc';
  } else if (vA === 'xs' || vB === 'xs') { // 夏宅的孩子先開口（12/24）：跟小湘 xscross；其他都聊家裡的事
    if (vA !== 'xs') [a, b] = [b, a];
    kind = (vA === 'xs' ? vB : vA) === null ? 'xscross' : 'xs';
  } else if (vA === 'sx' || vB === 'sx') { // 十二生肖的歲神先開口（12/7）：跟小湘 sxcross；其他都聊山海和過年
    if (vA !== 'sx') [a, b] = [b, a];
    kind = (vA === 'sx' ? vB : vA) === null ? 'sxcross' : 'sx';
  } else if (vA === 'urban' || vB === 'urban') { // 城市漫遊的大人先開口（12/7）：跟小湘 urbancross；其他都聊路上的事
    if (vA !== 'urban') [a, b] = [b, a];
    kind = (vA === 'urban' ? vB : vA) === null ? 'urbancross' : 'urban';
  } else if (vA === 'ch' || vB === 'ch') {
    if (vA !== 'ch') [a, b] = [b, a];
    kind = vA === 'ch' && vB === 'ch' ? 'ch' : (vA === 'di' || vB === 'di') ? 'chdi' : (vA === 'mo' || vB === 'mo') ? 'chmo' : 'chcross';
  } else if (vA === 'qh' || vB === 'qh') { // 權衡之書的顧問先開口（12/1）
    if (vA !== 'qh') [a, b] = [b, a];
    kind = (vA === 'qh' ? vB : vA) === null ? 'qhcross' : 'qh'; // 跟小湘聊 qhcross；跟其他異世的大人聊一般話題
  } else if (vA === 'di' || vB === 'di') { // 骰命之書的冒險者先開口（12/1）
    if (vA !== 'di') [a, b] = [b, a];
    const other = vA === 'di' ? vB : vA;
    kind = other === 'di' ? 'di' : other === 'mo' ? 'dimo' : 'dicross';
  } else if (moA && moB) kind = 'mo';
  else if (moA || moB) { kind = 'cross'; if (!moA) [a, b] = [b, a]; }
  const sets = { mw: [MW_CHATS, MW_RAIN_CHATS, MW_NIGHT_CHATS], mwcross: [MW_CROSS_CHATS, MW_RAIN_CHATS, MW_NIGHT_CHATS], deep: [MW_DEEP_CHATS, MW_DEEP_RAIN_CHATS, MW_DEEP_NIGHT_CHATS], deepcross: [MW_DEEP_CROSS_CHATS, MW_DEEP_RAIN_CHATS, MW_DEEP_NIGHT_CHATS], oc: [OC_CHATS, OC_RAIN_CHATS, OC_NIGHT_CHATS], occross: [OC_CROSS_CHATS, OC_RAIN_CHATS, OC_NIGHT_CHATS], xs: [XS_CHATS, XS_RAIN_CHATS, XS_NIGHT_CHATS], xscross: [XS_CROSS_CHATS, XS_RAIN_CHATS, XS_NIGHT_CHATS], sx: [SX_CHATS, SX_RAIN_CHATS, SX_NIGHT_CHATS], sxcross: [SX_CROSS_CHATS, SX_RAIN_CHATS, SX_NIGHT_CHATS], nl: [NOEL_CHATS, NOEL_RAIN_CHATS, NOEL_NIGHT_CHATS], nlcross: [NOEL_CROSS_CHATS, NOEL_RAIN_CHATS, NOEL_NIGHT_CHATS], origin: [CHATS, RAIN_CHATS, NIGHT_CHATS], mo: [MO_CHATS, MO_RAIN_CHATS, MO_NIGHT_CHATS], cross: [CROSS_CHATS, CROSS_RAIN_CHATS, CROSS_NIGHT_CHATS], ch: [CH_CHATS, CH_RAIN_CHATS, CH_NIGHT_CHATS], chcross: [CH_CROSS_CHATS, CH_RAIN_CHATS, CH_NIGHT_CHATS], chmo: [CH_MO_CHATS, [], []], chdi: [CH_DI_CHATS, [], []], di: [DI_CHATS, DI_RAIN_CHATS, DI_NIGHT_CHATS], dicross: [DI_CROSS_CHATS, CROSS_RAIN_CHATS, CROSS_NIGHT_CHATS], dimo: [DI_MO_CHATS, DI_RAIN_CHATS, DI_NIGHT_CHATS], qh: [QH_CHATS, QH_RAIN_CHATS, QH_NIGHT_CHATS], qhcross: [QH_CROSS_CHATS, CROSS_RAIN_CHATS, CROSS_NIGHT_CHATS], cat: [CAT_CHATS, CAT_RAIN_CHATS, CAT_NIGHT_CHATS], catcross: [CAT_CROSS_CHATS, CROSS_RAIN_CHATS, CROSS_NIGHT_CHATS], catch: [CAT_CH_CHATS, [], []], urban: [URBAN_CHATS, URBAN_RAIN_CHATS, URBAN_NIGHT_CHATS], urbancross: [URBAN_CROSS_CHATS, CROSS_RAIN_CHATS, CROSS_NIGHT_CHATS] }[kind];
  const all = [...sets[0], ...(ctx.rain ? sets[1] : []), ...(ctx.night ? sets[2] : [])];
  const pool = all.filter((pair) => !pair.some((text) => mentions(text, a) || mentions(text, b))); // 台詞提到的那位正好在場，就不說這句（MA-20）
  return { a, b, kind, pool };
}

export function startChats(room, getContext, { every = 18000 } = {}) {
  const last = {};
  return setInterval(() => {
    const ctx = getContext();
    if (!ctx || !room.isActive() || document.hidden || document.querySelector('dialog[open], .resident-bubble.is-recall')) return; // 有人正在說一起做過的事，先不插話
    const night = archivistNight(room.residents(), new Date().getHours()); // 萬象歸檔者・ㄊㄧ深夜彩蛋（12/10）：他一個人在首頁也會播
    const pick = night || chatPick(room.residents(), ctx);
    if (!pick) return;
    if (pick.script) { pick.script.forEach(([who, text], i) => setTimeout(() => room.bubble(who, text, 2400), i * 2000)); return; } // 兩人小對話：一句接一句
    const { a, b, kind, pool } = pick;
    let i = Math.floor(Math.random() * pool.length); if (i === last[kind]) i = (i + 1) % pool.length; last[kind] = i;
    room.bubble(a, pool[i][0], 2600);
    setTimeout(() => room.bubble(b, pool[i][1], 2800), 1800);
  }, every);
}

// 點心：從托盤拖到小湘身上
// Android：長按會叫出選字／圖片選單、系統手勢會中途搶走手指（pointercancel），
// 所以 touchstart 先擋掉預設動作；被打斷時用最後的位置判斷，不再默默沒反應。
export function attachSnackDrag(button, { canDrag, onDrop, onTap, onBlocked = () => {} }) {
  let ghost = null; let start = null; let dragging = false; let last = null; let touching = false;
  const reset = () => { start = null; dragging = false; last = null; ghost?.remove(); ghost = null; button.classList.remove('is-holding'); };
  const begin = (x, y) => { start = { x, y }; last = { x, y }; dragging = false; button.classList.add('is-holding'); };
  const move = (x, y) => {
    if (!start) return;
    last = { x, y };
    if (!dragging && Math.hypot(x - start.x, y - start.y) > 8) {
      if (!canDrag()) { reset(); onBlocked(); return; }
      dragging = true;
      ghost = document.createElement('div'); ghost.className = 'snack-ghost'; ghost.textContent = button.dataset.snack || '🍮';
      document.body.append(ghost);
    }
    if (ghost) { ghost.style.left = `${x}px`; ghost.style.top = `${y}px`; }
  };
  const finish = (x, y) => {
    if (!start) return;
    const wasDrag = dragging;
    reset();
    if (!wasDrag) { onTap(); return; }
    const target = document.elementsFromPoint(x, y).map((el) => el.closest?.('.resident-slot')).find(Boolean);
    onDrop(target?.dataset.character || null);
  };
  button.addEventListener('pointerdown', (e) => { begin(e.clientX, e.clientY); try { button.setPointerCapture?.(e.pointerId); } catch {} e.preventDefault(); });
  button.addEventListener('pointermove', (e) => move(e.clientX, e.clientY));
  button.addEventListener('pointerup', (e) => finish(e.clientX, e.clientY));
  // 手機把手勢搶走：拖到一半就用最後位置餵；還沒拖就當作點一下（至少會跳提示）
  button.addEventListener('pointercancel', () => { if (!start) return; if (touching) return; if (dragging && last) finish(last.x, last.y); else reset(); });
  // 觸控備援：pointer 事件被取消後，touch 事件還會繼續送
  button.addEventListener('touchstart', (e) => { touching = true; e.preventDefault(); const t = e.touches[0]; if (!start && t) begin(t.clientX, t.clientY); }, { passive: false });
  button.addEventListener('touchmove', (e) => { e.preventDefault(); const t = e.touches[0]; if (t) move(t.clientX, t.clientY); }, { passive: false });
  const touchEnd = (e) => { touching = false; const t = e.changedTouches[0]; if (start) finish(t ? t.clientX : last?.x ?? 0, t ? t.clientY : last?.y ?? 0); };
  button.addEventListener('touchend', touchEnd);
  button.addEventListener('touchcancel', () => { touching = false; if (start && dragging && last) finish(last.x, last.y); else reset(); });
  button.addEventListener('contextmenu', (e) => e.preventDefault());
  button.addEventListener('dragstart', (e) => e.preventDefault());
}
