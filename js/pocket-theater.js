// 小湘的口袋（健檢 E16「回頭看」，湘 12/23）：第二～五章尾聲之後各一小段，小湘從口袋拿出上一章留下來的東西。
// 五章的劇場原本互不提起，這四段把它們接起來；最後一段回到第一章的布丁。
// 借 chapter-epilogue.js 的舞台播，key `<Boss id>~pocket`，接在尾聲（第四章接在後日談）後面，由 EPILOGUES 的 sequel 帶出來。
// 只演出，不讀寫存檔。湘給的尾聲原稿一個字都沒動。
import { registerStory } from './chapter-epilogue.js';

const CLOSE = '關卡頁和故事檔案館，隨時可以重看。';
const S = [['siang', 'L']];
const L = (k) => [['siang', 'L'], [k, 'R']];
const DAWN = [100, 42, 1.95]; // 第一個清晨那張圖左下角畫著禿小湘，鏡頭推到右邊沒有人的街上

const STORIES = {
  'thunder-king~pocket': {
    chapter: 2, item: '金湯匙', from: '第一章留下來的：刻著王冠的金湯匙',
    beats: [
      { act: '點心時間', bg: 'valley', tone: 'sunset', cam: [50, 55, 1], cast: L('thunder'), text: '點心分到一半，小湘從口袋摸出一支金湯匙。' },
      { who: 'thunder', text: '「上面有王冠。是給本王的嗎？」', fx: { thunder: 'lean' } },
      { who: 'siang', text: '「是焦糖大王的。一直忘了還。」' },
      { who: 'siang', text: '「牠寫了好多邀請卡，全部黏成一串。等到布丁都不冰了，也沒有人來。」' },
      { who: 'thunder', text: '「牠怎麼不用喊的？」' },
      { who: 'siang', text: '「你用喊的，大家也沒來呀。」' },
      { cast: L('thunderShy'), text: '雷雷大魔王的雲角垂了下來。', fx: { thunderShy: 'droop' } },
      { who: 'siang', text: '「那天我拿著配送單，推開門就衝進去了，也沒先喊一聲。」' },
      { who: 'siang', text: '「所以今天我站在吊橋那邊，先喊了你。」' },
      { who: 'thunderShy', text: '「……第一聲，本王就聽到了。」', fx: { thunderShy: 'fidget' } },
      { cast: L('thunder'), who: 'thunder', text: '「那個大王，牠怕打雷嗎？」' },
      { who: 'siang', text: '「下次一起去還湯匙。你小聲一點就好。」' },
    ],
  },
  'director-giggle~pocket': {
    chapter: 3, item: '尋人啟事', from: '第二章留下來的：濕掉的尋人啟事',
    beats: [
      { act: '收拾派對', bg: 'pocketToy', tone: '', cam: [50, 50, 1], cast: L('bunny'), text: '派對收到一半，小湘翻口袋找手帕，先翻出一張皺皺的紙。' },
      { who: 'bunny', text: '「那、那張也要蓋章嗎？」' },
      { who: 'siang', text: '「不用蓋。這是迷路影子寫的。」' },
      { text: '紙泡過水，字還看得出來：「找出口中，看到請往有燈的方向喊我。」' },
      { cast: L('director'), who: 'director', text: '「我查查看……這個要歸在哪一類？」' },
      { who: 'siang', text: '「牠迷路了，想要有人喊牠。」' },
      { text: '歡笑總監翻回工作紀錄，把那三個紅紅的「故障」又看了一遍。' },
      { cast: L('directorConfused'), who: 'directorConfused', text: '「那這三張，也是尋人啟事。」' },
      { who: 'siang', text: '「這張第一次出現的時候黏在我鞋子上，我差點把它甩掉。」' },
      { who: 'siang', text: '「現在看到皺皺的紙，我都會先打開來看。」' },
      { cast: L('bunny'), who: 'bunny', text: '「那個……我口袋裡也有一張。還沒交出去。」', fx: { bunny: 'droop' } },
      { text: '小湘把旁邊的椅子拉過來，先讓牠坐下。' },
    ],
  },
  'nameless-book~pocket': {
    chapter: 4, item: '笑臉鑰匙', from: '第三章留下來的：刻著笑臉的金色鑰匙',
    beats: [
      { act: '一人寫一張', bg: 'firstMorning', tone: '', cam: DAWN, cast: L('dino'), text: '月見町天亮的那天早上，大家都在寫名帖。小恐龍寫完，把筆遞給小湘。' },
      { cast: S, text: '風一直掀紙角。小湘從口袋掏出一把金色鑰匙，壓在上面。' },
      { cast: L('kamuro'), who: 'kamuro', text: '「上面有笑臉耶！這是開哪裡的？」' },
      { who: 'siang', text: '「玩具星球的控制室。那邊的總監，每天都在算大家有多開心。」' },
      { who: 'kamuro', text: '「那牠自己呢？」' },
      { who: 'siang', text: '「牠沒有算過。」' },
      { cast: L('oiran'), text: '花魁小湘把自己的名帖拿起來，又看了一次。' },
      { who: 'oiran', text: '「……妾身也漏掉了自己。」' },
      { who: 'siang', text: '「我也會呀。每次都先問別人，輪到自己那一格就空著。」' },
      { text: '小湘低頭寫名字，寫了兩張，字都很歪。' },
      { cast: L('kamuro'), who: 'kamuro', text: '「為什麼要兩張？」' },
      { who: 'siang', text: '「一張給家裡的小湘。她出門什麼都不帶。」' },
    ],
  },
  'tower-lord~pocket': {
    chapter: 5, skin: 'paper', item: '名帖', from: '第四章留下來的：字很歪的名帖',
    beats: [
      { act: '城門外', bg: 'wsSunset', tone: '', cam: [50, 50, 1], cast: [['ws142', 'L']], text: '城門外有一張長椅。小湘坐下來找家裡的鑰匙，把包包裡的東西一樣一樣拿出來。' },
      { text: '一張寫著「下午六點」的契約，一張便條紙，還有一張名帖，字很歪。' },
      { cast: [['ws142', 'L'], ['siang', 'R']], who: 'siang', text: '「那張我寫的。妳真的有帶喔？」' },
      { text: '原味小湘從布丁攤那邊走過來，後面跟著小恐龍。' },
      { who: 'ws142', text: '「在塔裡差點用到。那本名冊塗掉了好多人的名字，我擦到剛剛。」' },
      { who: 'siang', text: '「月見町那本也是。後來大家一人寫一張，名字才回來的。」' },
      { who: 'ws142', text: '「妳等很久了嗎？」' },
      { who: 'siang', text: '「等到布丁都不冰了。」' },
      { text: '袋子裡有兩個布丁，老闆忘了放湯匙。原味小湘摸摸口袋，拿出一支金湯匙，背面刻著一頂王冠。' },
      { who: 'ws142', text: '「妳還沒還給大王喔？」' },
      { who: 'siang', text: '「牠說先放我這裡，下次一起吃。」' },
      { who: 'ws142', text: '「妳口袋裡怎麼什麼都有。」' },
      { who: 'siang', text: '「我本來只是出門找布丁的。」' },
      { cast: [['siang', 'L'], ['dino', 'R']], who: 'dino', text: '「那個……我的那份呢？」', fx: { dino: 'bounce' } },
      { who: 'siang', text: '「大王那份是你吃掉的，從這裡扣。」' },
    ],
  },
};

export const POCKET_STORIES = Object.keys(STORIES);
export function buildPocketStories() {
  for (const [key, s] of Object.entries(STORIES)) {
    registerStory(key, {
      chapter: s.chapter, skin: s.skin || '', title: s.item, subtitle: `小湘的口袋・${s.item}`, cta: `▶ 小湘的口袋《${s.item}》`,
      endSmall: `第 ${s.chapter} 章之後`, endTitle: `小湘的口袋《${s.item}》`, endNote: CLOSE,
      beats: [{ card: '小湘的口袋', sub: s.from }, ...s.beats],
    }, { bg: { pocketToy: 'assets/scene/ch3-toy-planet-battle.webp' } });
  }
  return POCKET_STORIES;
}
