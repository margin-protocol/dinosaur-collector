// 徐汀云生日小劇場《四個汀云的生日會》（12/3，德寶草稿、湘 OK）
// 借 chapter-epilogue.js 的舞台播，只演出、不讀寫存檔。背景是書頁之間的家，四個汀云用圖鑑立繪上台。
import { registerStory } from './chapter-epilogue.js';
import { characterSources } from './eggs.js';

export const XU_BDAY_THEATER = 'xu-birthday:2026';
const art = (image) => characterSources(image); // 直接寫圖檔名：正式服 DI／QH 還藏著，CHARACTERS 查不到
const actors = {
  xb_ch: { name: '小汀云', src: art('ch-002-xu-tingyun') }, xb_mo: { name: '天機閣主', src: art('mo-004-xu-tingyun') },
  xb_di: { name: '法師', src: art('di-003-xu-tingyun-wizard-v3') }, xb_qh: { name: '顧問', src: art('qh-003-xu-tingyun-risk') },
  xb_siang: { name: '小湘', src: art('siang-001-hd/idle-open') },
};
const bg = { xbHome: 'assets/scene/home-bg.webp' };
const CH = 'xb_ch', MO = 'xb_mo', DI = 'xb_di', QH = 'xb_qh', S = 'xb_siang';
const ALL = [[CH, 'Q1'], [MO, 'Q2'], [DI, 'Q3'], [QH, 'Q4']];
const C0 = [50, 50, 1];

registerStory(XU_BDAY_THEATER, {
  chapter: 'xu-birthday', title: '四個汀云的生日會', subtitle: '12 月 3 日・徐汀云生日',
  endSmall: '12 月 3 日・徐汀云生日快樂', endTitle: '《四個汀云的生日會》・完',
  endNote: '生日信收在首頁的紙條裡。這段劇場到 12/7 都可以從首頁的生日卡重看。', closeLabel: '生日快樂',
  beats: [
    { card: '四個汀云的生日會', sub: '12 月 3 日・徐汀云生日' },
    { act: '四副眼鏡', bg: 'xbHome', newAct: true, cam: C0, tone: '', cast: [], text: '十二月三日。書頁之間的圓桌上，放著一個兩人份的焦糖布丁蛋糕。' },
    { cast: ALL, text: '桌邊卻坐了四個人。四副眼鏡，四本筆記本。' },
    { who: CH, text: '「你們好。我可以先問你們三個問題嗎？」' },
    { who: MO, text: '「天機閣的規矩，問一個問題，價錢另議。」' },
    { who: CH, text: '「那我問我自己，應該不用錢吧？」' },
    { text: '天機閣主停頓了一下。' },
    { who: MO, text: '「……這筆帳，算不清。」' },

    { act: '誰先切蛋糕', newAct: true, who: DI, text: '「同一個人出現在不同的書頁裡。照魔法的說法，這叫分身。」' },
    { who: QH, text: '「照風險的說法，四個徐汀云同時在場，最大的風險是沒有人肯先切蛋糕。」' },
    { who: CH, text: '「為什麼？」' },
    { who: QH, text: '「因為每個人都在等別人先動，好觀察對方。」' },
    { text: '四個人沉默了一秒，同時推了推眼鏡。' },

    { act: '長大以後', newAct: true, who: CH, text: '「長大以後，問題會變少嗎？」' },
    { who: DI, text: '「不會。只是有些問題，會變得不敢問出口。」' },
    { who: MO, text: '「也有些問題，知道答案以後，寧可沒問過。」' },
    { who: QH, text: '「但大部分的問題，還是值得問。只是要挑對象。」' },
    { text: '小汀云低頭在筆記本上寫字。' },
    { who: CH, text: '「挑對象……那要挑誰？」' },
    { text: '三個大人同時看向你。' },

    { act: '被點名的人', newAct: true, text: '你忽然成了整張桌子最受矚目的人。' },
    { who: QH, text: '「根據紀錄，這個人帶我們出門的次數，比誰都多。」' },
    { who: DI, text: '「記得我的願望。」' },
    { who: MO, text: '「從來沒跟我議過價。」' },
    { who: CH, text: '「也從來沒有叫我不要再問了。」' },

    { act: '為什麼要吹蠟燭', newAct: true, cast: [[CH, 'T1'], [S, 'T2'], [QH, 'T3']], text: '小湘抱著一盒蠟燭跑進來。' },
    { who: S, text: '「蠟燭來了～！壽星要許願喔！」' },
    { who: CH, text: '「為什麼生日要吹蠟燭？」' },
    { cast: ALL, who: DI, text: '「火焰會把願望送出去。我那本書是這樣寫的。」' },
    { who: QH, text: '「統計上，吹蠟燭和願望實現沒有相關性。」' },
    { who: MO, text: '「但大家都這麼做。這種答案，天機閣不賣。」' },
    { text: '小汀云想了很久。' },
    { who: CH, text: '「那可能是因為，吹蠟燭的時候，大家都會看著你。」' },

    { act: '四本筆記本', newAct: true, tone: 'hush', text: '四個人一起閉上眼睛。' },
    { text: '沒有人把願望說出來。' },
    { text: '可是你注意到，四本筆記本攤在桌上，最新的一頁寫著同一句話。' },
    { note: { title: '四本筆記本的最新一頁', by: '—— 徐汀云 ×4', lines: ['希望翻開這一頁的人，明年也還在。'] } },

    { act: '兩人份', newAct: true, tone: '', cast: [[S, 'L'], [CH, 'R']], who: S, text: '「欸，蛋糕只有兩人份耶。你們有四個人，再加我們兩個。」' },
    { cast: ALL, who: QH, text: '「我評估過了。」' },
    { who: DI, text: '「我試過分量術。沒有成功。」' },
    { who: MO, text: '「我已經出價買下全部了。」' },
    { who: CH, text: '「那我可以只吃布丁的部分嗎？」' },
    { text: '結果是，蛋糕被吃掉了。跟某一次的布丁實驗一樣。' },
    { cast: [[CH, 'C']], text: '小汀云在筆記本上寫下第一百零二個問題。' },
    { who: CH, text: '「為什麼跟大家一起過的生日，比較不像在變老？」' },
    { text: '他在旁邊畫了一顆小小的星星。' },
  ],
}, { actors, bg });
