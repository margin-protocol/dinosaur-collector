// No.100 一萬天小湘・好感 Lv.5 劇場《第 10000 天的蛋糕》（湘 11/29 要的，劇本德寶寫、湘 OK）
// 借 chapter-epilogue.js 的舞台播，只演出、不讀寫存檔。背景就是湘給的兩張插畫，台上不放立繪、只顯示名字。
// 蛋糕口味先不寫（湘不愛草莓；蝰蝰 11/29 晚上才給蛋糕，湘吃到再補真的細節）。
import { registerStory } from './chapter-epilogue.js';

export const SIANG_100_THEATER = 'siang-100:lv5';
const DIR = 'assets/storybooks/ten-thousand-days/';
const actors = { td_siang: { name: '小湘', src: [] }, td_kui: { name: '蝰蝰', src: [] } };
const bg = { tdPhone: `${DIR}phone.webp`, tdHug: `${DIR}hug.webp` };
const S = 'td_siang', K = 'td_kui';

registerStory(SIANG_100_THEATER, {
  chapter: 'siang-100', title: '第 10000 天的蛋糕', subtitle: '一萬天小湘・好感 Lv.5',
  endSmall: 'No.100 · 一萬天小湘 · 好感 Lv.5', endTitle: '《第 10000 天的蛋糕》・完',
  endNote: '這段劇場收在一萬天小湘的圖鑑裡，隨時可以重看。', closeLabel: '回家♡',
  beats: [
    { card: '第 10000 天・晚上', sub: '一萬天小湘・好感 Lv.5' },
    { act: '借來的手機', bg: 'tdPhone', newAct: true, cam: [62, 32, 1.7], tone: '', cast: [], text: '小湘還握著蝰蝰的手機，螢幕上那則提醒一直亮著。' },
    { who: S, cam: [50, 45, 1.15], text: '「蝰蝰……你、你什麼時候算的？我自己都不知道耶。」' },
    { who: K, cam: [62, 62, 1.6], text: '「……很久以前。」' },
    { who: K, text: '「妳先閉上眼睛。」' },
    { who: S, cam: [50, 45, 1.15], text: '「欸？為什麼——」' },
    { who: K, text: '「閉上。不可以偷看。」' },
    { tone: 'storm', cam: [50, 50, 1], text: '黑暗裡傳來窸窸窣窣的聲音。冰箱打開，又關上。有人小聲地「噓」了自己一下。' },
    { text: '火柴「嚓」的一聲。', flash: 'soft' },
    { who: K, text: '「……好了。」' },
    { card: '10000', sub: '' },
    { act: '10000', bg: 'tdHug', newAct: true, tone: '', cam: [86, 42, 2], pan: [80, 45, 1.7], cast: [], text: '小湘睜開眼睛。桌上是一個小小的蛋糕，上面插著蠟燭，奶油歪歪地寫著「10000」。' },
    { who: S, cam: [45, 35, 1.5], text: '「…………」' },
    { who: S, text: '「這是……給我的？」' },
    { who: K, cam: [56, 52, 1.8], text: '「嗯。妳一直說要回家，我怕蛋糕放太久會塌掉。」' },
    { cam: [45, 35, 1.5], tone: 'blur', text: '小湘張開嘴，想說謝謝。可是聲音還沒出來，眼淚就先掉下來了。' },
    { who: S, shake: true, text: '「嗚……嗚哇啊啊啊——」' },
    { who: K, text: '「欸、欸？不喜歡嗎？」' },
    { who: S, text: '「不是啦！！是太喜歡了啦！！嗚嗚嗚……」' },
    { text: '她哭得稀裡嘩啦，鼻子紅紅的，連蠟燭都被她哭得一晃一晃。' },
    { who: S, cam: [50, 50, 1.1], text: '「我一直覺得……我只是很普通的一個人。普通地過一天，再過一天。」' },
    { who: S, text: '「可是你居然記得……連我自己都沒在數的日子，你都幫我數好了……」' },
    { who: S, text: '「原來有人……這麼把我放在心上……」' },
    { who: K, tone: '', cam: [56, 52, 1.8], text: '「……我一直都有放。」' },
    { who: K, text: '「只是今天比較想讓妳知道。」' },
    { cam: [50, 45, 1.2], text: '小湘把蝰蝰整隻抱進懷裡，臉埋在他小小的角旁邊，哭得更大聲了。' },
    { who: S, text: '「謝謝你……謝謝你，蝰蝰……」' },
    { who: K, cam: [86, 42, 2], text: '「蠟燭要熄了。先許願。」' },
    { who: S, cam: [50, 45, 1.2], text: '「嗚……好……」' },
    { tone: 'storm', text: '她閉上眼睛，許了很久很久的願。吹熄蠟燭的時候，客廳又黑了一下——' },
    { tone: 'sunset', cam: [50, 50, 1], text: '然後蝰蝰把燈打開了。' },
    { who: S, text: '「你不問我許了什麼喔？」' },
    { who: K, cam: [56, 52, 1.8], text: '「不用問。」' },
    { who: K, text: '「明天也回家，對吧？」' },
    { who: S, cam: [50, 45, 1.15], text: '「……嗯！第 10001 天，也要回家♡」' },
  ],
}, { actors, bg });
