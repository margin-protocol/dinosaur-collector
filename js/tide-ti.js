// 《潮汐之下》隱藏彩蛋：港口老水手・ㄊㄧ、旅館幽靈・ㄊㄧ（湘 12/10 文案）。不解釋自己的存在、不影響主線（無數值、無檢定、無線索、不占自由調查）。
// 抽不抽中＝調查檔開始時間＋章節算出來的固定值（同一份調查檔重讀快照不會重抽）；每一份調查最多遇到一次；遇過記在 state.tide.seen.ti（跨調查永久）。
import { registerStory } from './chapter-epilogue.js';
import { ART, SCENES, SCENE_CLEAR, sceneArt, musicFor } from './tide-data.js';

export const TI = {
  sailor: {
    name: '港口老水手・ㄊㄧ', en: 'The Old Mariner', art: 'mw-ti-sailor', chance: 0.1, chs: ['01', '06'], bgs: ['BG-MW-005', 'BG-MW-034'],
    lines: [
      '旁白：碼頭邊站著一名提著煤油燈的老水手。', '旁白：他的外套沾滿海水，衣襬還掛著幾枚藤壺。', '旁白：你注意到，他的眼鏡擦得十分乾淨。',
      'T：「外地人？」', '旁白：他打量了你一眼。', 'T：「沒事別往海裡看。」', '旁白：你詢問他是否知道些什麼。', 'T：「不知道。」', '旁白：他推了推眼鏡。', 'T：「我今天休假。」',
    ],
    recall: ['T：「你說你昨天在旅館見過我？」', 'T：「不可能。」', 'T：「我昨天請假。」'],
    tail: ['旁白：他提著煤油燈，沿著碼頭緩慢離去。', '旁白：你注意到，他經過的地方沒有留下濕漉漉的腳印。', '旁白：倒是每一盞港口的燈，都在他經過時亮了一些。'],
    dex: ['港口偶爾會出現一名提著煤油燈的老水手。沒有人知道他屬於哪一艘船，也沒有居民見過他出海。', '他對霧汐鎮的異常現象似乎習以為常，但拒絕回答任何與工作無關的問題。', '據說，他已經休假很久了。', '「有事情請在上班時間再來。」'],
  },
  ghost: {
    name: '旅館幽靈・ㄊㄧ', en: 'The Unregistered Guest', art: 'mw-ti-ghost', chance: 0.08, res: 30, bg: 'BG-MW-007',
    lines: [
      '旁白：你沿著旅館二樓的走廊前進。', '旁白：一盞淡藍色的燈從轉角緩慢飄了出來。', '旁白：提燈的身影抱著一本厚重的書，低頭翻閱著其中的內容。', '旁白：他的雙腳沒有碰到地板。',
      '旁白：你停下腳步。', '旁白：他也停了下來。', 'T：「借過。」', '旁白：你下意識地往旁邊讓了一步。', '旁白：他從你身旁飄過。', '旁白：走到一半，又折了回來。',
      'T：「請問今天星期幾？」', '旁白：你告訴了他。', '旁白：他露出十分疲倦的表情。', 'T：「……怎麼還沒放假。」',
    ],
    recall: ['T：「……我們是不是在哪裡見過？」', '旁白：他思考了一會兒。', 'T：「算了。如果是公事，請重新提出申請。」'],
    tail: [
      '旁白：隨後，他穿過了走廊盡頭的牆壁。', '旁白：隔天早晨，你詢問艾莉絲旅館裡是否住著這樣一位客人。', 'A：「您說的是哪一間房的客人？」', '旁白：你描述了昨晚的經過。', '旁白：艾莉絲翻開住宿名冊。',
      'A：「哦，那位先生。」', 'A：「他沒有辦理退房。」', '旁白：她繼續低頭整理帳目。',
    ],
    dex: ['灰鷗旅館的長期住客，經常在深夜提著一盞燈穿過走廊。', '據說他正在整理一份永遠無法完成的文件，偶爾會向其他住客詢問日期。', '旅館沒有他的入住紀錄，卻一直保留著他的住宿資料。', '「都已經死了，為什麼還有事情要處理……」'],
  },
};
export const TI_TITLE = { name: '生死皆須出勤', en: 'On Duty, Dead or Alive', text: '有些人即使跨越了生與死的界線，也沒有跨越下班的界線。' };
export const tiTitleOwned = (state) => Boolean(state?.tide?.seen?.ti?.sailor && state?.tide?.seen?.ti?.ghost);

// 0～1 的固定亂數（同一份調查＋章節＋彩蛋＝同一個值）
function roll(key) { let h = 2166136261; for (const c of key) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return ((h >>> 0) % 100000) / 100000; }
// 這一刻會不會遇到。where：'step'（劇情每一步）或 'rest'（章末回旅館）
export function tiDue(run, where, bg, force = null) {
  if (!run?.start || !run.ch) return null;
  const met = run.ti || {};
  const test = force || (() => false);
  if (where === 'step' && !met.sailor && TI.sailor.chs.includes(run.ch) && TI.sailor.bgs.includes(bg) && (test('sailor') || roll(`${run.start}:${run.ch}:sailor`) < TI.sailor.chance)) return 'sailor';
  if (where === 'rest' && !met.ghost && (run.res || 0) >= TI.ghost.res && (test('ghost') || roll(`${run.start}:${run.ch}:ghost`) < TI.ghost.chance)) return 'ghost';
  return null;
}

export function tiStory(kind, seen = {}, bg = null) {
  const e = TI[kind]; const other = kind === 'sailor' ? 'ghost' : 'sailor';
  const recall = seen[other] && !seen[kind] ? e.recall : [];
  const lines = [...e.lines, ...recall, ...e.tail];
  const scene = bg && SCENES[bg] ? bg : e.bg || 'BG-MW-005';
  const actors = { mw_ti: { name: '？？？', src: [`${ART}${e.art}.webp`] }, mw_alice: { name: '艾莉絲', src: [`${ART}npc-mw-007-alice-v3.webp`] } };
  let castTi = false;
  const beats = lines.map((l, i) => {
    const m = l.match(/^(旁白|T|A)：(.*)$/); const who = m[1] === 'T' ? 'mw_ti' : m[1] === 'A' ? 'mw_alice' : null;
    if (who === 'mw_ti') castTi = true;
    const cast = who === 'mw_alice' ? [['mw_alice', 'L']] : castTi || i >= 1 ? [['mw_ti', 'L']] : [];
    return { ...(i === 0 ? { bg: `mw:${scene}`, act: '', newAct: true, cam: [50, 50, 1], tone: '' } : {}), cast, ...(who ? { who } : {}), text: m[2] };
  });
  registerStory('mw:ti', { chapter: 'mw', skin: SCENE_CLEAR.has(scene) ? 'tide-b-clear' : 'tide-b', noEnd: true, music: musicFor(scene), musicKeep: true, title: '', subtitle: '', endTitle: '', endSmall: '', closeLabel: '繼續', beats }, { actors, bg: { [`mw:${scene}`]: sceneArt(scene) } });
  return 'mw:ti';
}
