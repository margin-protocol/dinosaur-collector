// 聞家（夏宅第二季，湘 12/30「可以～」）：第六章婚禮看完，點左上角房子的名字，可以從夏家切到聞家。
// 一開始只有黑、深棕、灰藍色的客廳；第七、八章每看完一集，她帶過來的東西就多幾樣，七樣都到了就是湘畫的那張完整的客廳。
// 圖 assets/xia/home-wen/（house 空的、cut-* 一樣一層；位置是在原圖上的 %，工具在專案檔案 xia-mansion/cutout/wenhome.py）。
import { loveReady, volIndex, VOLS } from './xia-love-rules.js';

const DIR = 'assets/xia/home-wen/';
const at = (id) => VOLS.findIndex((v) => v.id === id);
const WED = at('7a'); // 走到 7a＝第六章看完了
export const wed = (x) => Boolean(x?.love) && loveReady(x) && volIndex(x.love) >= WED;
export const atWen = (x) => wed(x) && x.love.home === true; // 現在展示的是聞家

// [名字, 看完哪一集出現, 左%, 上%, 寬%, 前後, 點了誰說什麼]
export const THINGS = {
  slippers: ['兩雙拖鞋', '7a', 56.26, 34.81, 16.76, 38, ['「綠的是我的，黑的是她的！她本來要買兩雙黑的。」', '「妳那雙比較大聲。」']],
  scarf: ['紅圍巾', '7a', 58.84, 40.75, 24.4, 62, ['「我忘在這裡的。……好啦，是故意的。」', '「我知道。妳忘了四次。」']],
  dino: ['恐龍', '7b', 15.47, 41.44, 18.05, 55, ['「牠坐左邊，我坐中間，妳坐右邊。」', '「那是三人份的沙發嗎。」']],
  gloves: ['一籃手套', '7b', 82.5, 44.82, 17.31, 57, ['「二十二雙！我只有兩隻手欸！」', '「有備用的。」']],
  jar: ['一罐紙鶴', '7b', 11.6, 18.3, 7.92, 28, ['「我偷偷放一隻，她就偷偷收一隻。」', '「我沒有偷偷。罐子放在外面。」']],
  pudding: ['吃一半的布丁', '8a', 54.6, 59.46, 13.44, 69, ['「誰吃掉的？」', '「妳。昨天晚上，妳睡著以前。」']],
  album: ['白相簿', '8b', 28.45, 60.98, 24.4, 70, ['「這本不可以有跪著的人喔。」', '「嗯。這本只放妳。」']],
};
export const thingsIn = (x) => Object.keys(THINGS).filter((k) => volIndex(x.love) > at(THINGS[k][1]));
export const wenPics = (x) => [`${DIR}house.webp`, ...thingsIn(x).map((k) => `${DIR}cut-${k}.webp`)];
export const wenThumb = (x) => `${DIR}pic-${thingsIn(x).length === Object.keys(THINGS).length ? 'full' : 'empty'}.webp`;

// 第八個位子：婚禮以後，她每天跟夏湘一起回來吃晚餐。不算份數、不用放菜，也不加東西。一天一句，照日期輪
const SEAT = ['聞止水坐在第八張椅子，把蝦子一隻一隻剝好，放進夏湘的碗裡。', '聞止水早到了十分鐘，把八雙筷子排得一樣齊。', '夏湘把自己不吃的番茄夾過去，聞止水接過來吃了。', '聞止水盛第二碗飯的時候，大哥把菜往她那邊推了一點。',
  '四哥問聞止水要不要喝酒。她看了夏湘一眼，說她要開車。', '有人把醬油打翻了。聞止水的手比抹布還快，夏湘的袖子是乾的。', '吃完飯，聞止水捲起袖子去洗碗。大哥站在旁邊擦。'];
export const seatLine = (x, now) => (wed(x) ? SEAT[Math.floor((now.getTime() - now.getTimezoneOffset() * 60000) / 86400000) % SEAT.length] : '');
export const WEN_FACE = 'assets/xia/home-wen/face.webp';

// 房間：night＝晚上穿睡衣。say＝剛點了哪一樣
export function wenRoom(x, { night, say, esc }) {
  const got = thingsIn(x); const all = Object.keys(THINGS).length;
  const things = got.map((k) => { const [name, , l, t, w, z] = THINGS[k]; return `<button type="button" class="xia-thing is-on is-layer" style="left:${l}%;top:${t}%;width:${w}%;z-index:${z}" data-wen="${k}" aria-label="${esc(name)}"><img src="${DIR}cut-${k}.webp" alt=""></button>`; }).join('');
  const person = (art, name, l, b) => `<span class="xia-dweller" style="left:${l}%;bottom:${b}%;z-index:${100 - b}"><img src="assets/xia/love/${art}.webp" alt="${name}在家"></span>`;
  const people = person('s2-wen', '聞止水', 34, 3) + person(night ? 's2-xiang-pajama' : 's2-xiang', '夏湘', 66, 3);
  const lines = say && THINGS[say] ? THINGS[say][6] : null;
  const line = (pic, name, text, me = '') => `<p class="xia-say${me}"><img src="${pic}" alt="${name}"><span>${esc(text)}</span></p>`;
  const note = lines ? line(`${DIR}face-xiang.webp`, '夏湘', lines[0]) + line(WEN_FACE, '聞止水', lines[1], ' is-me') : `<p class="xia-note">${got.length === all ? '她帶過來的七樣東西都到了。點一點，聽她們說。' : got.length ? `她帶過來的東西 ${got.length}／${all}，點一點聽她們說。第二季往下看，還會再多。` : '現在還空空的。第二季往下看，她的東西會一樣一樣搬進來。'}</p>`;
  return { bg: `${DIR}house.webp`, html: `<div class="xia-room__things">${things}${people}</div>`, note };
}
