// 主線小劇場（湘 12/8 提「主線劇情都變成小劇場」）：第一～四章每一關「開打前」＋「打完後」各一小段，
// Boss 只有開打前（打完後本來就是章節尾聲劇場）。借 chapter-epilogue.js 的舞台播，跟支線、墨痕同一套看法。
// key：`main:<關卡 id>:before`／`main:<關卡 id>:after`。打完後那段把原本的文字線索（battle.js clue）演出來。
// 文字從 battle.js 的 intro／win／clue／story.before 拆成對白，新加的句子很少；湘／皮寶有正式稿直接換這裡。
// 只演出，不讀寫存檔。什麼時候播由 app.js 決定（第一次點進關卡自動播開打前、第一次通關收戰報後播打完後、關卡頁可重看）。
import { registerStory } from './chapter-epilogue.js';

// 湘 12/8：做完直接上正式服。
export const MAIN_THEATER_LIVE = true;

const E4 = 'assets/enemies/chapter-04/';
const ACTORS = {
  mainLantern: { name: '迎客燈籠妖', src: [`${E4}ch4-01-welcome-lantern.webp`] },
  mainTaiko: { name: '亂奏太鼓', src: [`${E4}ch4-02-wild-taiko.webp`] },
  mainMirror: { name: '忘顏銅鏡', src: [`${E4}ch4-03-faceless-mirror.webp`] },
  mainFloat: { name: '無面花車', src: [`${E4}ch4-04-faceless-float.webp`] },
};
// 第五章（湘 12/11）：敵人圖還沒畫，先放預定檔名，載不到就換成 emoji（wsArt）；圖來了直接放進 assets/enemies/chapter-05/ 就會換上
const E5 = 'assets/enemies/chapter-05/';
export const emojiArt = (e) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text x="50" y="70" font-size="62" text-anchor="middle">${e}</text></svg>`)}`;
const wsArt = (file, e) => [`${E5}${file}.webp`, emojiArt(e)];
Object.assign(ACTORS, {
  wsContract: { name: '蜜語契約獸', src: wsArt('ch5-01-honey-contract', '🎀') },
  wsChameleon: { name: '朝暮變色龍', src: wsArt('ch5-02-dusk-chameleon', '🦎') },
  wsOwl: { name: '千目稽核官', src: wsArt('ch5-03-audit-owl', '🦉') },
  wsWage: { name: '吞薪巨獸', src: wsArt('ch5-04-wage-devourer', '💰') },
  wsLord: { name: '永勤之主・無責者', src: wsArt('ch5-boss-tower-lord', '🗼') },
  ws142: { name: '準時下班・小湘', src: ['assets/characters/siang-142-clock-out.webp'] }, // 湘 12/11：第五章劇場全章由 142 演
});
const S5 = 'assets/storybooks/chapter-five/'; // 場景圖還沒畫：沒有圖就不放背景
const BG = { mainConv: 'assets/places/conv.webp', mainToy: 'assets/scene/ch3-toy-planet-battle.webp', wsCity: 'assets/scene/ch5-workday-battle.webp', wsTower: `${S5}tower-top.webp`, wsStreet: `${S5}quiet-street.webp` };

const CH = {
  1: { name: '布丁失竊事件', bg: 'mainConv', clues: 3 },
  2: { name: '烏雲山谷', bg: 'valley', clues: 3 },
  3: { name: '故障的玩具星球', bg: 'mainToy', clues: 3 },
  4: { name: '花街無名帖', bg: 'tsukimi', clues: 4 },
  5: { name: '沒有下班的國度', bg: 'wsCity', clues: 5, clueLabel: '📜 信物', skin: 'paper' }, // paper：湘 12/11 要字直接寫在場景圖下方的紙框裡 // 第五章打完後拿的是信物（Boss 那件在終章劇場）
};
const W = [50, 50, 1];
const L = (k) => [['siang', 'L'], [k, 'R']];
const L5 = (k) => [['ws142', 'L'], [k, 'R']]; // 第五章由準時下班・小湘演（湘 12/11 選）

// 每關：ch、code、name、before（開打前）、after（打完後，最後一張字卡是線索）
const STAGES = {
  mochi: { ch: 1, code: '1-1', name: '偷吃鬼糰子', first: true,
    before: [
      { act: '布丁櫃空了', cast: [['siang', 'L']], text: '便利商店的布丁櫃整排空了，只剩價格牌還插在架上。' },
      { text: '店員說，這禮拜已經是第三次。' },
      { cast: L('mochi'), text: '冷藏櫃後面，傳來塑膠蓋被掀開的聲音。' },
      { who: 'mochi', text: '「噓！我只吃一口……真的只有一口！你沒看到吧？」' },
      { who: 'siang', text: '「你嘴角還有焦糖。」' },
    ],
    after: [
      { act: '金湯匙', cast: L('mochi'), who: 'mochi', text: '「嗚……好啦，布丁還你！可是湯匙可以留下嗎？」' },
      { cast: [['siang', 'L']], text: '糰子一溜煙跑掉，地上留下一支金湯匙。' },
      { who: 'siang', text: '「背面刻了東西……是一頂小小的王冠？」' },
      { clue: '刻著焦糖王冠的金湯匙' },
    ] },
  sock: { ch: 1, code: '1-2', name: '襪子遊俠',
    before: [
      { act: '只剩一隻', cast: [['siang', 'L']], text: '回家的路上，每一家陽台的晾衣架都只剩一隻襪子。' },
      { cast: L('sock'), who: 'sock', text: '「左腳的歸我，右腳的也歸我！嘿嘿！」' },
      { who: 'siang', text: '「布丁就算了，現在連襪子也要？」' },
    ],
    after: [
      { act: '戰利品袋', cast: L('sock'), who: 'sock', text: '「嗚哇！還你還你！可是這雙真的好好看嘛！」' },
      { text: '小湘幫牠把襪子一雙一雙配回去。袋子最底下，夾著一張紙。' },
      { text: '一張沾著焦糖的便當菜單。背面寫著：「青椒不可以剩下！」' },
      { clue: '沾著焦糖的便當菜單' },
    ] },
  bento: { ch: 1, code: '1-3', name: '碎碎念便當盒',
    before: [
      { act: '午餐時間', cast: [['siang', 'L']], text: '照著菜單上的店名找過去，櫃台上放著一個還冒著熱氣的便當盒。' },
      { cast: L('bento'), who: 'bento', text: '「停——！青椒還沒吃！紅蘿蔔也不准偷偷撥到旁邊！」' },
      { who: 'siang', text: '「我連蓋子都還沒打開耶。」' },
    ],
    after: [
      { act: '配送單', cast: L('bento'), who: 'bento', text: '「好、好啦！今天就放你們走……但便當盒要記得帶回家喔！」' },
      { text: '便當盒掀開蓋子透氣，底部壓著一張皺皺的配送單。' },
      { text: '「焦糖王宮，布丁一百份，街角舊倉庫收。」' },
      { who: 'siang', text: '「一百份……誰要吃那麼多？」' },
      { clue: '送往焦糖王宮的配送單' },
    ] },
  'caramel-king': { ch: 1, code: '1-B', name: '焦糖大王', boss: true,
    before: [
      { act: '街角舊倉庫', bg: 'hall', cam: W, cast: [['siang', 'L']], text: '小湘拿著配送單，一路追到街角舊倉庫。' },
      { text: '推開門，裡面是用布丁杯、焦糖醬和甜點盒堆成的王宮。' },
      { cast: L('king'), text: '王座中央，一顆戴著焦糖皇冠、披著酒紅披風的大布丁，正揮著權杖。' },
      { who: 'king', text: '「歡迎來到本王的王國！這裡所有的布丁、焦糖、鮮奶油，全部都歸本王所有！」' },
      { who: 'king', text: '「誰敢把布丁帶走，本王就親自出手制裁！」' },
      { cam: [50, 40, 1.15], text: '王宮裡堆滿甜點，一排排椅子卻都空著，沒有半個客人。' },
    ] },

  'sneeze-cloud': { ch: 2, code: '2-1', name: '噴嚏烏雲', first: true,
    before: [
      { act: '只淋一個人', cast: [['siang', 'L']], text: '上山的路才走到一半，頭頂突然下起雨。' },
      { text: '抬頭一看，雨只下在小湘頭上那一小塊。' },
      { cast: L('sneeze'), who: 'sneeze', text: '「哈——啾！先、先不要靠近我……我不是故意把山路淋濕的啦！」' },
    ],
    after: [
      { act: '尋人啟事', cast: L('sneeze'), who: 'sneeze', text: '「呼……鼻子終於通了！謝謝你們。這把小傘借你，路上別淋濕喔。」' },
      { text: '牠打完最後一個噴嚏，一張濕濕的紙飄下來，黏在小湘的鞋子上。' },
      { text: '「找出口中，看到請往有燈的方向喊我。——影子」' },
      { clue: '濕掉的尋人啟事' },
    ] },
  'lost-shadow': { ch: 2, code: '2-2', name: '迷路影子',
    before: [
      { act: '第五次經過', cast: [['siang', 'L']], text: '小湘提著燈，往山裡喊了一聲。' },
      { cast: L('shadow'), text: '樹後面探出一團黑影，手上抓著一張很舊的地圖。' },
      { who: 'shadow', text: '「請、請問……出口在哪邊？我已經經過這棵樹五次了……」' },
      { who: 'siang', text: '「你的地圖……是不是拿反了？」' },
    ],
    after: [
      { act: '地圖的背面', cast: L('shadow'), who: 'shadow', text: '「我輸了……咦，你們願意帶我出去嗎？我、我會乖乖跟著的！」' },
      { text: '迷路影子把地圖翻到背面。上面畫著一條山路，被一朵紅色斑點菇堵住。' },
      { cast: [['siang', 'L']], prop: 'sign', sign: ['紅色斑點菇，', '請勿踩踏！'], text: '旁邊用很大的字寫著警告。' },
      { clue: '被蘑菇堵住的山路' },
    ] },
  'angry-mushroom': { ch: 2, code: '2-3', name: '生氣蘑菇',
    before: [
      { act: '請勿踩踏', cast: [['siang', 'L']], text: '照著地圖走到山路盡頭，一朵比小湘還高的紅色斑點菇擋在路中間。' },
      { cast: L('mushroom'), who: 'mushroom', text: '「誰——！剛剛是不是有人踩到我的帽子？！我明明有掛『請勿踩踏』的牌子！」' },
      { who: 'siang', text: '「我們離你還有十步遠……」' },
    ],
    after: [
      { act: '倒下的告示牌', cast: L('mushroom'), who: 'mushroom', text: '「哼！這次算你們厲害……下次走路要看路！不准再踩我的帽子！」' },
      { text: '牠氣呼呼地轉身，順手扶起一塊被風吹倒的告示牌。' },
      { cast: [['siang', 'L']], prop: 'sign', sign: ['越是沒有人回應，', '雷聲就越大。'], text: '「山谷深處天天打雷，越是沒有人回應，雷聲就越大。」' },
      { clue: '被風吹倒的告示牌' },
    ] },
  'thunder-king': { ch: 2, code: '2-B', name: '雷雷大魔王', boss: true,
    before: [
      { act: '吊橋那一端', cast: [['siang', 'L']], text: '穿過灰濛濛的吊橋，小湘沿著迷路影子的地圖，走向山谷深處。' },
      { cast: L('sneeze'), who: 'sneeze', text: '「最近的雷，一晚比一晚大聲……哈、哈啾！」' },
      { cast: L('mushroom'), who: 'mushroom', prop: 'sign', sign: ['越是沒有人回應，', '雷聲就越大。'], text: '「我撿到的牌子上是這樣寫的。」' },
      { act: '漂浮的岩台', flash: 'big', cast: L('thunder'), text: '山谷中央，一座漂浮的岩台被閃電照得金光閃閃。' },
      { who: 'thunder', flash: 'soft', text: '「轟隆隆——！誰准你們闖進本王的領地！」' },
      { cam: [70, 40, 1.3], text: '雷聲停下的空檔，牠偷偷往吊橋那端看了一眼。' },
    ] },

  'toy-bunny': { ch: 3, code: '3-1', name: '發條兔', first: true,
    before: [
      { act: '歡迎光臨', cast: [['siang', 'L']], text: '下了玩具列車，月台上掛滿笑臉氣球。' },
      { cast: L('bunny'), text: '一隻發條兔繞著月台跳，背上的鑰匙轉得飛快。' },
      { who: 'bunny', text: '「滴答、滴答！歡迎來到玩具星球！請保持微笑、保持活力，還有……不、不可以停下來！」' },
      { who: 'siang', text: '「你跳多久了？」' },
      { who: 'bunny', text: '「從、從昨天到現在！」' },
    ],
    after: [
      { act: '工廠通行證', cast: L('bunny'), who: 'bunny', text: '「咦？我的發條停了……可是我還能說話耶？原來停下來不會壞掉嗎？」' },
      { text: '牠慌忙撿起散落的齒輪，一張皺巴巴的通行證從背後掉出來。' },
      { who: 'bunny', text: '「啊！那、那個不能看！」' },
      { text: '通行證上印著紅字：「歡笑指數不得低於 100%。」' },
      { who: 'bunny', text: '「我昨天只有百分之九十九……所以今天要多跳一千下才行。」' },
      { clue: '印著紅字的工廠通行證' },
    ] },
  'glitch-gummy': { ch: 3, code: '3-2', name: '亂碼軟糖熊',
    before: [
      { act: '陪伴服務', cast: [['siang', 'L']], text: '工廠走廊的轉角，坐著一隻身上跑滿亂碼的軟糖熊。' },
      { cast: L('gummy'), who: 'gummy', text: '「嗶——歡迎使用快樂陪伴服務！請選擇：握手、微笑，或……咦？抱抱功能怎麼不見了？」' },
    ],
    after: [
      { act: '第 07 條', cast: L('gummy'), who: 'gummy', text: '「我輸了……可是你們沒有走掉耶。那、那我可以問一個問題嗎？朋友打完架……也可以抱抱嗎？」' },
      { text: '軟糖熊高興地撲向小湘，卻僵在半空中。' },
      { who: 'gummy', text: '「錯誤……錯誤……未授權的親密接觸……」' },
      { text: '牠圓滾滾的肚子閃了兩下，滑出一枚小小的記憶晶片。' },
      { text: '晶片上寫著：「情緒管理規範第 07 條：如有悲傷情緒，立即送往八音盒維修中心。」' },
      { who: 'gummy', text: '「奇怪……原來難過是需要維修的東西嗎？」' },
      { clue: '情緒管理規範第 07 條' },
    ] },
  'melody-guard': { ch: 3, code: '3-3', name: '八音盒衛兵',
    before: [
      { act: '維修中心', cast: [['siang', 'L']], text: '照著晶片上的地址，小湘找到了八音盒維修中心。' },
      { prop: 'notes', text: '裡面的玩具排成一列，跟著同一首曲子轉圈，連轉的方向都一樣。' },
      { cast: L('guard'), who: 'guard', text: '「一、二、三、四！站好！所有玩具必須按照指定節奏跳舞！……你、你剛剛是不是偷偷多轉了一圈？！」' },
    ],
    after: [
      { act: '金色鑰匙', cast: L('guard'), who: 'guard', text: '「一、二、三……咦？我跳錯拍子了……可是剛剛那一段，我跳得好開心喔。這、這樣也可以嗎？」' },
      { text: '指揮棒掉在地上，身後的音樂盒慢慢停了。衛兵掀開樂譜，取出一把刻著笑臉的金色鑰匙。' },
      { who: 'guard', text: '「這是中央控制室的鑰匙。」' },
      { who: 'siang', text: '「上面刻了一段旋律。這是什麼歌呀？」' },
      { who: 'guard', prop: 'notes', text: '「是總監以前教我的歌。以前牠會陪所有玩具一起唱，唱錯了還會笑著說沒關係。」' },
      { who: 'guard', text: '「可是……不知道從什麼時候開始，總監就只會笑了。」' },
      { clue: '刻著笑臉的金色鑰匙' },
    ] },
  'director-giggle': { ch: 3, code: '3-B', name: '歡笑總監', boss: true,
    before: [
      { act: '到處都是笑臉', bg: 'controlRoom', cam: W, cast: [['siang', 'L']], text: '穿過維修中心，小湘來到玩具星球最高的建築。' },
      { text: '牆上有笑臉，地板上有笑臉，連電梯按鈕都是笑咪咪的小太陽。' },
      { cast: [], screen: { lines: ['今日歡笑指數', '100%'] }, text: '大看板上一直亮著同一行字。' },
      { cast: [['siang', 'L']], text: '可是發條兔不敢坐下，軟糖熊不敢伸手，衛兵不敢演奏自己的歌。' },
      { act: '控制室', text: '咔噠。金色鑰匙打開了控制室的門。' },
      { cast: L('director'), text: '裡面坐著一台圓滾滾的小機器人，胸前別著一枚金色笑臉勳章。' },
      { who: 'director', text: '「哇啊！有客人！這是歡迎禮物！每人三份布丁，不夠可以再拿！」' },
      { text: '桌上攤著一份報告：《異常情緒修復紀錄》。「疲倦：待修復。」「悲傷：待修復。」「擁抱需求：待修復。」' },
      { who: 'siang', text: '「這些是什麼呀？」' },
      { who: 'director', text: '「是我的工作紀錄喔！只要把不快樂的情緒都修好，大家就可以永遠幸福了！」' },
      { who: 'director', text: '「因為悲傷是不需要存在的東西呀！☺」' },
      { tone: 'alarm', text: '牠頭頂的小燈，變成了紅色。' },
      { who: 'director', text: '「偵測到不合格情緒。那就開始今天的快樂測驗吧！」' },
    ] },

  'welcome-lantern': { ch: 4, code: '4-1', name: '迎客燈籠妖', first: true,
    before: [
      { act: '月見町', cast: [['siang', 'L']], text: '穿過一道紅色鳥居，眼前是一條掛滿燈籠的花街。' },
      { text: '街上很熱鬧。可是每個人走過去，都想不起來剛剛跟誰說過話。' },
      { cast: L('mainLantern'), who: 'mainLantern', text: '「歡迎光臨月見町——！請帖帶了嗎？讓我照照……哎呀，您的名字，我好像在哪裡見過呢。」' },
    ],
    after: [
      { act: '泛黃的客簿', cast: L('mainLantern'), who: 'mainLantern', text: '「燈、燈要熄了……您請進吧。不過要記得，在這條街上，千萬別弄丟自己的名字。」' },
      { text: '燈籠妖晃了晃，吐出一本泛黃的客簿。最後一頁的墨跡，淡得快看不見。' },
      { who: 'siang', text: '「這是……我的名字？」' },
      { text: '那是一百年前寫下的字。' },
      { clue: '一百年前的客簿' },
    ] },
  'wild-taiko': { ch: 4, code: '4-2', name: '亂奏太鼓',
    before: [
      { act: '不散的宴會', cast: [['siang', 'L']], text: '宴會廳裡的太鼓一直響。客人想走，門口卻被鼓聲堵住。' },
      { cast: L('mainTaiko'), who: 'mainTaiko', text: '「咚！咚咚！宴會才剛開始！不准散場、不准回家、不准……不准安靜下來！」' },
    ],
    after: [
      { act: '第一張紙條', cast: L('mainTaiko'), who: 'mainTaiko', text: '「咚……咚……停下來了。好安靜喔。原來安靜的時候，聽得見有人在哭。」' },
      { cast: [['siang', 'L'], ['kamuro', 'R']], text: '禿小湘抱著三味線跑過來。' },
      { who: 'kamuro', text: '「花魁大人以前教我彈琴，還會偷偷塞點心給我。」' },
      { text: '鼓皮裡掉出一張摺得小小的舊紙條，字跡很秀氣：「想吃一碗熱呼呼的紅豆湯圓。」' },
      { clue: '第一張願望紙條' },
    ] },
  'faceless-mirror': { ch: 4, code: '4-3', name: '忘顏銅鏡',
    before: [
      { act: '照不出的人', cast: [['siang', 'L']], text: '走廊盡頭立著一面銅鏡，鏡面霧霧的。' },
      { cast: L('mainMirror'), who: 'mainMirror', text: '「請看看鏡子。看見了嗎？是妳自己。那麼……站在妳身後的那個人，是誰呢？」' },
      { text: '小湘回頭。身後沒有人。' },
    ],
    after: [
      { act: '第二張紙條', cast: L('mainMirror'), who: 'mainMirror', text: '「鏡子沒有忘記喔。是被照的人，把自己交出去了。」' },
      { text: '銅鏡裂成兩半，背面藏著一張畫著大海的紙條：「想去看看花街外面的海。」' },
      { text: '旁邊還有一本厚厚的手札，密密麻麻寫滿了這條街上每個人的名字。' },
      { who: 'siang', text: '「每一頁都翻過了……沒有一頁寫著她自己。」' },
      { clue: '第二張願望紙條' },
    ] },
  'faceless-float': { ch: 4, code: '4-4', name: '無面花車',
    before: [
      { act: '花魁道中', cast: [['siang', 'L']], text: '大街上傳來鈴聲，一輛沒有臉的花車慢慢推過來。' },
      { cast: L('mainFloat'), who: 'mainFloat', text: '「道中開始——！讓開、讓開！今年也要選出新的花魁，然後……把上一位，好好地送走。」' },
      { text: '車上的燈牌一面一面寫著名字，越後面越淡。' },
    ],
    after: [
      { act: '第三張紙條', cast: L('mainFloat'), who: 'mainFloat', text: '「車輪停下來了……燈牌上的名字，好像有一點點，浮回來了。」' },
      { text: '最後一面燈牌掉下來，背後黏著一張被淚水暈開的紙條：「想和喜歡的人一起等天亮。」' },
      { cast: [['siang', 'L'], ['oiran', 'R']], who: 'oiran', text: '「這一百年，大家忘掉的事，都是我替他們記著的。」' },
      { clue: '第三張願望紙條' },
    ] },
  'nameless-book': { ch: 4, code: '4-B', name: '無名之簿', boss: true,
    before: [
      { act: '最深處的房間', bg: 'registerRoom', cam: W, cast: [['siang', 'L']], text: '穿過散場的道中，小湘們來到月見町最深處的一間小房間。' },
      { text: '這裡沒有燈籠，也沒有月光。只有一張矮桌，和攤在桌上的一本厚厚名簿。' },
      { text: '書頁自己翻動。每翻一頁，就有一個名字亮起來，又慢慢暗下去。' },
      { text: '禿、番頭新造、太鼓新造、振袖新造……全都是這條街上的人。' },
      { text: '最後一頁，有一行還沒乾的墨跡。是花魁小湘自己的名字。' },
      { cast: [['siang', 'L'], ['oiran', 'R']], who: 'oiran', text: '「我只是……不想再有人被忘記。」' },
      { who: 'oiran', text: '「所以這一次，就讓我一個人被忘記吧。」' },
      { act: '名簿闔上', flash: 'big', cast: L('book'), text: '名簿啪地闔上。四周的紙頁像雪一樣捲了起來。' },
      { who: 'book', text: '「契約已成。她用自己的名字，換所有人都不被遺忘。……妳們，是來毀約的嗎？」' },
    ] },
  // 第五章《沒有下班的國度》（湘 12/11 企劃原文拆成對白，德寶只補接話）
  'honey-contract': { ch: 5, code: '5-1', name: '蜜語契約獸', first: true,
    before: [
      { act: '沒有署名的信', cast: [['ws142', 'L']], text: '研究室收到一封沒有署名的信。' },
      { note: { title: '求救信', lines: ['我已經完成今天的工作了。', '可是今天一直沒有結束。', '請問，我可以回家了嗎？'], by: '（沒有署名）' } },
      { text: '循著郵戳，小湘找到一座永遠亮著燈的城市。這裡沒有夜晚，只有還沒結束的工作日。' },
      { act: '入職禮物', text: '城門掛滿彩帶，廣播放著歡樂的音樂。每位新來的人都會收到一份入職禮物：一張沒有填寫下班時間的契約。' },
      { cast: L5('wsContract'), who: 'wsContract', text: '「我們這裡不講究那些冷冰冰的勞動關係。」' },
      { who: 'wsContract', text: '「大家都是一家人，有困難當然要互相幫忙呀！」' },
      { who: 'ws142', text: '「那下班時間那一格呢？」' },
      { who: 'wsContract', text: '「你是不是對我們沒有感情了？」' },
    ],
    after: [
      { act: '下午六點', cast: L5('wsContract'), who: 'wsContract', text: '「好嘛……妳要走就走。那這份契約，下班時間妳自己填吧。」' },
      { text: '小湘在城裡走了一圈。這個家裡，只有某些成員需要犧牲自己的時間。' },
      { text: '其他成員負責提醒他們，要有家庭意識。' },
      { text: '她拿起筆，在契約空白的那一格寫上：下午六點。' },
      { clue: '寫有下班時間的契約', img: 'assets/keepsakes/chapter-05/ws-contract.webp' },
    ] },
  'dusk-chameleon': { ch: 5, code: '5-2', name: '朝暮變色龍',
    before: [
      { act: '會轉向的告示牌', bg: 'wsStreet', cast: [['ws142', 'L']], text: '城市第二區是一座不斷改變方向的迷宮。' },
      { text: '居民照著告示牌往左走，下一秒，告示牌轉向了右邊。' },
      { cast: L5('wsChameleon'), who: 'wsChameleon', text: '「你為什麼往左？」' },
      { text: '「可是您剛剛說……」一位居民小聲回答。' },
      { who: 'wsChameleon', text: '「我什麼時候說過？」' },
      { text: '居民想翻出剛才的指令，牆上的字已經自己消失了。' },
      { text: '走錯路的人都受了處罰。設告示牌的人，一次也沒有。' },
    ],
    after: [
      { act: '便條紙', cast: L5('wsChameleon'), who: 'wsChameleon', text: '「好啦，我說過。……但我不是那個意思。」' },
      { text: '變色龍跑走時掉了一張便條紙。牆上的字還在陸續消失，這張紙上的字一行都沒少。' },
      { text: '發布、否認、撤回、修改，全部照時間排好。' },
      { who: 'ws142', text: '「下次誰再說『我什麼時候說過』，就拿這張給他看。」' },
      { clue: '無法被竄改的便條紙', img: 'assets/keepsakes/chapter-05/ws-note.webp' },
    ] },
  'audit-owl': { ch: 5, code: '5-3', name: '千目稽核官',
    before: [
      { act: '檔案館', cast: [['ws142', 'L']], text: '城市第三區是一座巨大的檔案館。每張工作桌上方都懸掛著眼睛。' },
      { text: '眼睛記下每個人幾點抵達、幾點離開、喝了幾次水、離開座位多久。' },
      { text: '檔案館門口，一位居民握著一張空白的出勤紀錄，等了很久。' },
      { text: '「他們說，沒有紀錄就代表我沒有來過。」' },
      { text: '「可是……那些我做完的工作，明明都還在啊。」' },
      { cast: L5('wsOwl'), who: 'wsOwl', text: '「很抱歉，您沒有調閱權限。」' },
    ],
    after: [
      { act: '最底層的抽屜', cast: L5('wsOwl'), who: 'wsOwl', text: '「……調閱申請，核准。」' },
      { text: '檔案館最底層的抽屜打開了，裡面是一疊疊的時間紀錄，每一張都寫著名字。' },
      { text: '那位居民在第三疊找到了自己的，從第一張往後翻。' },
      { text: '「這天我有來。這天也有。」' },
      { clue: '被歸還的時間紀錄', img: 'assets/keepsakes/chapter-05/ws-record.webp' },
    ] },
  'wage-devourer': { ch: 5, code: '5-4', name: '吞薪巨獸',
    before: [
      { act: '薪資分配所', cast: [['ws142', 'L']], text: '城市第四區是薪資分配所。居民每天把一部分時間投進巨大的機器，換取生活需要的金幣。' },
      { text: '最近，機器宣布城市營運困難，所有居民都必須少領一些。' },
      { cast: L5('wsWage'), who: 'wsWage', text: '「這是為了我們共同的未來。」' },
      { text: '小湘抬頭，高塔頂端燈火通明，正在舉辦一場盛大的宴會。' },
      { text: '有人問分配所的管理員，為什麼自己的金幣比原先承諾的少。' },
      { who: 'wsWage', text: '「我們已經重新評估你的價值了。」' },
      { text: '「什麼時候？」' },
      { who: 'wsWage', text: '「上個月。」' },
      { text: '「為什麼現在才告訴我？」' },
      { who: 'wsWage', text: '「你應該要主動關心自己的權益呀。」' },
    ],
    after: [
      { act: '一枚不少', cast: L5('wsWage'), who: 'wsWage', text: '「……好吧，帳重新算。」' },
      { text: '金庫裡塞滿了沒發出去的金幣，每袋都綁著名牌。' },
      { text: '小湘把薪資袋交還給居民。最後一袋綁著她自己的名字，她數了兩次，一枚不少。' },
      { clue: '足額的薪資袋', img: 'assets/keepsakes/chapter-05/ws-pay.webp' },
    ] },
  'tower-lord': { ch: 5, code: '5-B', name: '永勤之主・無責者', boss: true,
    before: [
      { act: '高塔頂端', bg: 'wsTower', cam: W, cast: [['ws142', 'L']], text: '小湘終於抵達高塔頂端。這裡沒有暴君，也沒有兇惡的管理者，只有一張巨大的椅子。' },
      { text: '椅子上坐著一具沒有面孔的人偶，身上掛滿了歷代管理者留下的勳章。' },
      { act: '城市名冊', text: '高塔深處放著一本厚重的城市名冊，記錄了所有曾經在這裡工作的居民。其中有許多名字被塗黑了。' },
      { text: '那些人修築過城市、維護過機器、撰寫過守則、照顧過新來的居民，有人在城市最艱難的時候留了下來。' },
      { text: '只要他們選擇離開，所有貢獻就會被重新歸類為高塔的成果。' },
      { cast: L5('wsLord'), who: 'wsLord', text: '「離開的人，代表他們不認同我們的理念。」' },
      { who: 'wsLord', text: '「既然不認同，又怎麼能算是我們的一部分？」' },
      { act: '最後一頁', text: '小湘翻開《幸福勞動守則》的最後一頁。那裡只有一句話。' },
      { flash: 'big', text: '「所有成果歸於高塔，所有過失歸於個人。」' },
    ] },
};

export const MAIN_STAGE_IDS = Object.keys(STAGES);

function clueCount(id) { // 這一章的第幾條線索
  const st = STAGES[id]; const ids = MAIN_STAGE_IDS.filter((k) => STAGES[k].ch === st.ch && !STAGES[k].boss);
  return ids.indexOf(id) + 1;
}

function build(id, part) {
  const st = STAGES[id], ch = CH[st.ch];
  const raw = st[part];
  const beats = raw.map((b, i) => {
    if (b.clue) return { card: `${ch.clueLabel || '🔍 線索'} ${clueCount(id)} / ${ch.clues}`, sub: b.clue, ...(b.img ? { img: b.img } : {}) };
    return i === 0 ? { bg: ch.bg, cam: W, tone: '', ...b } : b;
  });
  if (part === 'before') beats.unshift({ card: st.first ? `第${'一二三四五'[st.ch - 1]}章・${ch.name}` : `${st.code}${st.boss ? ' · BOSS' : ''}`, sub: st.first ? `${st.code} ${st.name}` : st.name });
  const label = part === 'before' ? '開打前' : '打完後';
  return {
    chapter: `main-${st.ch}`, skin: ch.skin || '', title: st.name, subtitle: `${st.code}・${label}`,
    endSmall: `第 ${st.ch} 章 · ${ch.name} · ${st.code} ${label}`,
    endTitle: part === 'before' ? `${st.code}《${st.name}》` : `${st.code}《${st.name}》・完`,
    endNote: part === 'before' ? '準備好了就出發吧。這段劇情在關卡頁隨時可以重看。' : '線索收進了咕咕的故事檔案館。這段劇情在關卡頁隨時可以重看。',
    closeLabel: part === 'before' ? '好，出發' : '收下', beats,
  };
}

export function buildMainStories() {
  const ids = [];
  for (const id of MAIN_STAGE_IDS) for (const part of ['before', 'after']) {
    if (!STAGES[id][part]) continue;
    const key = `main:${id}:${part}`;
    registerStory(key, build(id, part), { actors: ACTORS, bg: BG });
    ids.push(key);
  }
  return ids;
}
