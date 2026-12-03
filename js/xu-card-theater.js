// CH-019 十二月的壽星・徐汀云・好感 Lv.5 劇場《兩人份的蛋糕》（湘 12/3：生日要特別一點，Lv.5 才開）
// 借 chapter-epilogue.js 的舞台播，只演出、不讀寫存檔。背景：湘補的研究室蛋糕 CG（cake）＋生日卡面（room）用鏡頭放大分鏡；台上不放立繪、只顯示名字。
import { registerStory } from './chapter-epilogue.js';

export const XU_CARD_THEATER = 'ch-019:lv5';
const actors = { xc_xu: { name: '徐汀云', src: [] } };
const bg = { xcRoom: 'assets/characters/ch-019-xu-tingyun-birthday.webp', xcCake: 'assets/storybooks/xu-birthday/two-slices.webp' };
const X = 'xc_xu';
const G_LAMP = [28, 24, 1.9], G_CAKE = [36, 46, 2.1], G_SLICE = [58, 80, 1.8], G_WIN = [30, 18, 1.8], G_ALL = [50, 50, 1];
const LAMP = [24, 26, 2.2], CAKE = [26, 52, 2.4], CARD = [46, 34, 2.6], FACE = [52, 26, 2.2], GIFTS = [74, 78, 1.9], BOARD = [74, 34, 2], ALL = [50, 50, 1.05];

registerStory(XU_CARD_THEATER, {
  chapter: 'ch-019', title: '兩人份的蛋糕', subtitle: '十二月的壽星・徐汀云・好感 Lv.5',
  endSmall: 'CH-019 · 十二月的壽星・徐汀云 · 好感 Lv.5', endTitle: '《兩人份的蛋糕》・完',
  endNote: '這段劇場收在汀云的圖鑑裡，隨時可以重看。', closeLabel: '明年也準時',
  beats: [
    { card: '十二月三日・晚上九點', sub: '十二月的壽星・徐汀云・好感 Lv.5' },
    { act: '熄燈前', bg: 'xcCake', newAct: true, cam: G_WIN, pan: G_LAMP, tone: 'hush', cast: [], text: '棲川大學的研究室裡，只剩檯燈還亮著。' },
    { cam: G_CAKE, text: '桌上的蛋糕，蠟燭已經點好了。' },
    { bg: 'xcRoom', cam: ALL, tone: '', text: '徐汀云站在禮物山中間，手裡拿著一張卡片，看了很久。' },
    { text: '你敲了敲門。' },
    { who: X, cam: FACE, text: '「門沒鎖。」' },
    { who: X, text: '「……我以為你今天不會來。」' },
    { cam: ALL, text: '你把手上的袋子放到桌上。' },
    { who: X, text: '「我說過不用帶禮物。」' },
    { who: X, text: '「不過，從袋子的形狀判斷，是布丁。這個不算禮物，算補給。我接受。」' },

    { act: '禮物山', newAct: true, cam: GIFTS, text: '你環顧研究室。禮物堆得比上次的鑑識報告還高。' },
    { who: X, text: '「學生、同事、出版社，還有牧陽寄的。他寄了一整箱運動飲料，附註寫『教授要多動』。」' },
    { who: X, text: '「我全部記下來了。明年回禮。」' },
    { cam: ALL, text: '你問他，有沒有拆到自己喜歡的。' },
    { cam: CARD, text: '他推了推眼鏡，沒有回答，只是把手上那張卡片收進了胸前的口袋。' },

    { act: '卡片', newAct: true, who: X, cam: FACE, text: '「這張是今天早上在信箱裡收到的。沒有署名。」' },
    { who: X, cam: BOARD, text: '「字跡、用的筆、封蠟的顏色……要查出是誰寄的，大概需要十分鐘。」' },
    { who: X, cam: FACE, text: '「但我決定不查。」' },
    { who: X, text: '「有些事情，不知道答案比較好。這是我今年學到的。」' },
    { text: '他看著你，好像在等你承認什麼。你沒有說話。' },
    { who: X, text: '「……嗯。那就當作不知道。」' },

    { act: '吹蠟燭', newAct: true, who: X, bg: 'xcCake', cam: G_CAKE, text: '「蠟燭快燒完了。」' },
    { who: X, text: '「根據統計，吹蠟燭和願望實現沒有相關性。」' },
    { who: X, bg: 'xcRoom', cam: FACE, text: '「……但你在看，所以我吹。」' },
    { bg: 'xcCake', cam: G_CAKE, text: '他閉上眼睛，安靜了三秒，把蠟燭吹熄。' },
    { cam: G_LAMP, tone: 'hush', text: '研究室暗了一瞬，只剩檯燈。' },

    { act: '兩人份', newAct: true, tone: '', cam: G_ALL, pan: G_SLICE, text: '汀云把蛋糕切成兩半，把比較大的那一半推到你面前。' },
    { who: X, cam: G_SLICE, text: '「蛋糕買了兩人份。這是我今年唯一沒有算錯的事。」' },
    { who: X, text: '「……生日快樂這句話，今天聽了很多次。」' },
    { who: X, bg: 'xcRoom', cam: FACE, text: '「可是你還沒說。」' },
    { text: '你說了。' },
    { text: '他低下頭，嘴角動了一下，假裝在研究蛋糕上的奶油花。' },
    { who: X, text: '「收到了。」' },
    { who: X, bg: 'xcCake', cam: G_ALL, text: '「明年的今天，也請準時。」' },
  ],
}, { actors, bg });
