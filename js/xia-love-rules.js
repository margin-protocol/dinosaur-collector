// 夏宅第二季《想每天都跟她玩》（湘 12/30 說章節可以接，先不開、等圖）的規則：開不開、演到哪一步、哪些事要等一天。
// 劇本：js/xia-love/<集>.js（從劇本 Doc 自動產生，不要手改；工具在專案檔案 xia-mansion/script/season2-love/build/build.py）。
// 玩家做事：xia-love-do.js（內容）、xia-love-ui.js（畫面）。劇場：xia-theater.js 的 loveStory。
// 存檔 state.xia.love：{ at:'集/步'＝下一步要演的（''＝還沒翻開、'end'＝看完）, since＝這一步從哪一天開始（要不要先吃晚餐看這個）,
//   look＝她看了小湘幾次, prep[]＝談判前找過的哥哥, photos{章:時間}＝拿到的拍立得, duel{n,date}＝七次交手, claw{n,coins,date}＝夾娃娃 }
import { XIA_LOVE } from './eggs.js';

export const VOLS = [['0', 0, '序章', '她有女朋友嗎'], ['1a', 1, '第一章', '妳很麻煩', '上'], ['1b', 1, '第一章', '妳很麻煩', '下'], ['2a', 2, '第二章', '妳坐我旁邊', '上'], ['2b', 2, '第二章', '妳坐我旁邊', '下'], ['3a', 3, '第三章', '開個價', '上'], ['3b', 3, '第三章', '開個價', '下'],
  ['4a', 4, '第四章', '十九分鐘', '上'], ['4b', 4, '第四章', '十九分鐘', '下'], ['5a', 5, '第五章', '不可以說都可以', '上'], ['5b', 5, '第五章', '不可以說都可以', '下'], ['6a', 6, '第六章', '早安', '上'], ['6b', 6, '第六章', '早安', '下'],
  ['7a', 7, '第七章', '保證取物', '上'], ['7b', 7, '第七章', '保證取物', '下'], ['8a', 8, '第八章', '妳自己也算', '上'], ['8b', 8, '第八章', '妳自己也算', '下'], ['9', 9, '尾聲', '早點回家']].map(([id, ch, no, title, part = '']) => ({ id, ch, no, title, part }));
export const LOVE_TITLE = '想每天都跟她玩';
export const PHOTOS = 10; // 序章～第八章、尾聲各一張
export const DUELS = 7, DUELS_A_DAY = 2;
export const CLAW_DAYS = 10, CLAW_COINS = 5; // 湘 12/29：投滿十天才能看下集，跟她們一起等那四十五天

export const loveOn = () => XIA_LOVE !== true || Boolean(globalThis.__SIANG_TEST__); // 湘 1/1「第二季可以上ㄌ」
export const loveReady = (x) => loveOn() && (x.chapter >= 7 || Boolean(globalThis.__SIANG_TEST__)); // 正式服要第一季看完；測試服直接給湘看

const n0 = (v, max = 1e6) => Math.max(0, Math.min(max, Math.floor(Number.isFinite(v) ? v : 0)));
const str = (v) => (typeof v === 'string' ? v : '');
export function ensureLove(o) {
  const l = o && typeof o === 'object' ? o : {};
  const volOk = VOLS.some((v) => v.id === str(l.at).split('/')[0]);
  return { at: l.at === 'end' || volOk ? l.at : '', since: str(l.since), look: n0(l.look), prep: Array.isArray(l.prep) ? l.prep.filter((k) => ['cheng', 'xu', 'lin'].includes(k)) : [],
    photos: Object.fromEntries(Object.entries(l.photos && typeof l.photos === 'object' ? l.photos : {}).filter(([k, v]) => Number(k) >= 0 && Number(k) < PHOTOS && typeof v === 'string')),
    duel: { n: n0(l.duel?.n, DUELS), date: str(l.duel?.date), today: n0(l.duel?.today) }, claw: { n: n0(l.claw?.n, CLAW_DAYS), date: str(l.claw?.date) },
    ...(l.home === true ? { home: true } : {}) }; // home＝家宅展示的是聞家（js/xia-wen.js）
}
export const volIndex = (l) => (l.at === 'end' ? VOLS.length : l.at ? VOLS.findIndex((v) => v.id === l.at.split('/')[0]) : 0);
export const volOf = (l) => VOLS[volIndex(l)] || null;

// 往下走一步。day＝今天的日期（這一步從哪天開始）
export function moveTo(l, at, day) { if (l.at !== at) { l.at = at; l.since = day; } return l; }
// 一集裡下一步的位置；這一集演完就是下一集的開頭
export function nextAt(vol, i) {
  if (i + 1 < vol.steps.length) return `${vol.id}/${vol.steps[i + 1].id}`;
  const v = VOLS[VOLS.findIndex((x) => x.id === vol.id) + 1]; return v ? `${v.id}/` : 'end';
}
// 現在在這一集的第幾步（台詞改過、那一步不見了就從這一集開頭）
export const stepIndex = (vol, l) => Math.max(0, vol.steps.findIndex((s) => s.id === l.at.split('/')[1]));

// 「先一起吃一頓晚餐」：這一步開始那天（含）以後，他有回家吃過飯就算
export const ateWith = (x, who) => Boolean(x.dinner.date && x.dinner.date >= x.love.since && x.dinner.ate.includes(who));
// 七次交手：一天兩場；夾娃娃：一天投一輪
export const duelLeft = (l, day) => (l.duel.n >= DUELS ? 0 : l.duel.date === day ? Math.max(0, DUELS_A_DAY - l.duel.today) : DUELS_A_DAY);
export function duelDone(l, day) { const today = l.duel.date === day ? l.duel.today + 1 : 1; l.duel = { n: Math.min(DUELS, l.duel.n + 1), date: day, today }; return l; }
export const clawReady = (l, day) => l.claw.n < CLAW_DAYS && l.claw.date !== day;
export function clawDone(l, day) { if (!clawReady(l, day)) return false; l.claw = { n: l.claw.n + 1, date: day }; return true; }
