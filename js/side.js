// 系列支線副本（湘 11/27 定案）：討伐頁「副本」分頁裡的支線。
// - 常駐支線：一直開著（第一條「島嶼不歸檔」，縣市系列）
// - 本週支線：每週一 00:00（台灣時間、可信時間）換一個系列；進度永久保留，輪回來可以補三星、補信物
// 關卡 key＝`side:<線>:<關>`；進度存在 state.side.lines[線]
// 開放時間（湘 11/28 定 12/5）：之前只有測試服（?test）看得到；時間用 app 設的可信時間（events.eventNow），不用重新推版。
import { CHARACTERS, grantMemorialEgg } from './eggs.js';
import { ISLAND_STORY, ISLAND_KEEPSAKE_TEXT, ANIMALS_STORY, ANIMALS_KEEPSAKE_TEXT, WEATHER_STORY, WEATHER_KEEPSAKE_TEXT, FRIENDS_STORY, FRIENDS_KEEPSAKE_TEXT, DAILY_STORY, DAILY_KEEPSAKE_TEXT } from './side-story.js';
import { seriesTags, hasSeries, shareSeries } from './recipes.js';
import { nextStarCost, MAX_CANDY_STARS } from './candy.js';

export const SIDE_OPEN_AT = '2026-12-05T12:00:00+08:00';
export const SIDE_OPEN_MS = Date.parse(SIDE_OPEN_AT);
let sideClock = () => Date.now();
export const setSideClock = (fn) => { sideClock = fn; };
export const sideNowMs = () => sideClock();
export const sideOn = () => Boolean(globalThis.__SIANG_TEST__) || sideClock() >= SIDE_OPEN_MS;
// 動物（本週支線）要到第一週 12/14 才開：成就這些先藏著
export const weeklyOn = () => Boolean(globalThis.__SIANG_TEST__) || sideClock() >= WEEKLY_ANCHOR;

export const SIDE_UNLOCK = 'thunder-king'; // 打完第 2 章才開（建議戰力 60 起跳，新手打不動會挫折）

// 縣市系列的本島 19 縣市（No.016～034），「島嶼大團結」用
export const MAIN_COUNTY = Array.from({ length: 19 }, (_, i) => String(16 + i).padStart(3, '0'));

// 將軍技能（戰鬥是出發就結算、沒有回合，所以技能＝關掉某個加成或改戰報；每個都有破解方法）
// rename：戰力 −10%，隊上 2 位以上縣市居民就破解
// noBond：羈絆／勇者小隊加成不算（沒有破解）
// sanction：打贏的能量、化石減半，三位都是縣市居民就破解
// rumor：隊上戰力最高、沒吃料理也不是好感 Lv.5 的那位被謠言帶走，不算戰力
// silence：居民技能、料理、稱號加成都不算，三位都是縣市居民就破解
export const SKILL_INFO = {
  rename: { name: '強制正名', text: '出戰居民的名牌被蓋上「赤印帝國所屬」，全隊戰力 −10%', counter: '隊上 2 位以上縣市小湘：名字改回來、不扣戰力' },
  noBond: { name: '禁止往來', text: '隊伍羈絆加成不算', counter: '沒有破解，靠縣市加成硬打' },
  sanction: { name: '經濟制裁', text: '打贏拿到的能量、化石減半', counter: '三位都是縣市小湘：島嶼市集開張，照常拿' },
  rumor: { name: '消息污染', text: '隊上戰力最高的一位被謠言帶走，不算戰力', counter: '吃過料理或好感 Lv.5 的小湘不會被帶走' },
  silence: { name: '不容異議', text: '居民技能、料理、稱號加成都不算', counter: '三位都是縣市小湘：島嶼一起發聲，加成恢復' },
  // 萬物不標價（皮寶 11/27 企劃；技能是德寶提的草案，等湘確認）
  price: { name: '看臉打折', text: 'N、R 居民被標成「普通款」，戰力 −30%', counter: '隊上 2 位以上動物小湘：價籤撕掉，不打折' },
  selective: { name: '選擇性愛心', text: '不是貓狗的居民被晾在一邊，戰力 −20%', counter: '隊上有爬蟲類小湘：「原來蜥蜴也是動物！」' },
  fad: { name: '退流行', text: '好感還沒到 Lv.3 的居民被嫌「退流行」，不算戰力', counter: '好感 Lv.3 以上的居民不會被嫌（喜歡不是一時興起）' },
  clearcut: { name: '剷平森林', text: '同系列、羈絆加成都不算', counter: '三位都是動物小湘：這裡有人住，森林不是空地' },
  evaluate: { name: '效益評鑑', text: '隊上戰力最低的那位被評為「沒有價值」，不算戰力', counter: '三位都是動物小湘：一起拒絕評鑑' },
  // 冬日奇譚敵人技能（湘 12/7：活動敵人也要有 debuff）。破解多半是劇情裡解決那一關的居民，任何版本都算
  retain: { name: '慰留信攻勢', text: '好感還沒到 Lv.3 的居民被慰留信留下來加班，戰力減半', counter: '好感 Lv.3 以上的居民不會被留住' },
  clause: { name: '附件增生', text: '每改一條就多三份附件，羈絆加成不算', counter: '隊上有程不言：「附件還有六頁。」全部看完' },
  stamp: { name: '自動退件', text: 'N、R 居民被蓋上「不符資格」，戰力 −30%', counter: '隊上有徐汀云：關掉自動判定' },
  mass: { name: '統一出貨', text: '大家都被換成同一款薑餅，同系列加成不算、全隊戰力 −10%', counter: '隊上有簡牧陽：切斷電源' },
  unanswered: { name: '你有收到嗎', text: '隊上戰力最高的一位被信堆埋住，不算戰力', counter: '吃過料理或好感 Lv.5 的居民不會被埋住' },
  fade: { name: '字跡褪色', text: '隊上戰力最低的一位慢慢變淡，不算戰力', counter: '隊上有林晏洄：「牠曾經被你很認真地愛過。」記得的人不會淡掉' },
  noanswer: { name: '沒有標準答案', text: '居民技能、料理、稱號加成都不算', counter: '隊上有兩位以上「聞徐游杜程林簡」：一起回信' },
  nav: { name: '導航拒絕前往', text: '「目的地不具節慶服務價值」，全隊戰力 −15%', counter: '隊上有聞止水：「關掉導航。」' },
  dark: { name: '街燈熄滅', text: '城市一盞一盞暗下來，全隊戰力 −20%', counter: '隊上有杜今朝：提燈還亮著' },
  role: { name: '終身職', text: '羈絆、居民技能、料理、稱號加成都不算', counter: '隊上有游未遲：把紅色大衣摺好收起來' },
};
// 偷走天空的人（湘 12/10 要 debuff）：破解＝前一章救回來的天氣小湘（救回來的人去救下一個）
Object.assign(SKILL_INFO, {
  stillnoon: { name: '午後不落', text: '庭園停在同一個午後，全隊戰力 −15%', counter: '隊上 2 位以上天氣小湘：太陽本來就會落下' },
  lostway: { name: '忘了回家的路', text: '好感還沒到 Lv.3 的居民在陳列室迷路，戰力減半', counter: '隊上有晴天小湘：她帶大家走出去' },
  replay: { name: '重複播放', text: '同一段雷聲一直重播，羈絆加成不算', counter: '隊上有下雨小湘：雨聲蓋過了音樂盒' },
  frozen: { name: '凍結足跡', text: '腳印被凍在原地，同系列加成不算、全隊戰力 −10%', counter: '隊上有打雷小湘：雷聲把屋簷的雪震下來' },
  display: { name: '收進玻璃框', text: '隊上戰力最高的一位被收進玻璃框，不算戰力', counter: '隊上有下雪小湘：「融化也不是一件可怕的事。」' },
});
// 主線第五章《沒有下班的國度》（湘 12/11）：湘的概念技能拆成幾個效果，一隻一組；Boss 的四個效果各自用前面學到的破解
Object.assign(SKILL_INFO, {
  family: { name: '我們是一家人', text: '一家人不計較（全隊戰力 −10%）、你就幫這一次（討伐時間 +25%）、我對你很失望（好感還沒到 Lv.3 的居民戰力 −30%）', counter: '隊上有好感 Lv.5 的居民：真正在乎妳的人，不會用感情要妳加班' },
  flipflop: { name: '昨日的命令已經失效', text: '我不是這個意思（剋制加成不算）、你應該要自己想到（戰力最高的一位戰力減半）、這不是早就說過了嗎（全隊戰力 −10%）', counter: '隊上有律師／檢察官／法官ㄊㄧ或程不言：每一句都記下來了' },
  audit: { name: '請證明你曾經努力', text: '請提供相關佐證（N、R 居民戰力 −30%）、您無權調閱（全隊戰力 −10%）、未登錄即未發生（料理、稱號、居民技能加成都不算）', counter: '隊上有相遇滿 30 天的居民：一起過的日子都在' },
  wage: { name: '感謝你的共體時艱', text: '營運考量（全隊戰力 −15%）、額外工作是學習機會（料理加成被吞掉）、共體時艱（打贏的能量、化石減半）', counter: '三位都是同一個系列：大家一起去談' },
  tower: { name: '所有過失歸於個人', text: '這是個案問題（剋制不算）、我們一直都是這樣做的（全隊戰力 −15%）、不適合就離開（戰力最高、好感還沒到 Lv.5 的一位不算戰力）、組織永續（羈絆加成不算）', counter: '四個各自破解：ㄊㄧ或程不言／相遇滿 30 天的居民／好感 Lv.5 不會被趕走／三位同系列' },
});
// 主線第二～四章的 Boss（健檢 E16，湘 12/23）：每隻一條，提示都寫在牠自己的台詞或線索裡，破解用手上就有的居民。
// 只在第一次打贏之前有（battle.js 的 firstSkill），打贏以後大家和好了，重打跟以前一樣。
// 第一章不加：剛好打得到焦糖大王的新玩家常常只有兩位居民，用模擬看過會有人卡住。
Object.assign(SKILL_INFO, {
  loudest: { name: '最響亮的雷', text: '雷聲蓋過大家說話，全隊戰力 −15%', counter: '帶一位好感 Lv.3 的居民，有人喊回去，雷聲就小了' },
  smileFix: { name: '快樂校正服務', text: '戰力最低的一位被帶去校正笑容，不算戰力', counter: '帶三位不同系列的居民（全隊戰力還會 +10%），勇者小隊、羈絆小隊也可以' },
  signedAway: { name: '收進名簿', text: '名字被收走，羈絆、居民技能、料理、稱號加成都不算', counter: '帶一位相遇滿 7 天的居民，叫得出每個人的名字就收不走' },
});
// 無名親屬（湘 12/21 劇本；技能德寶設計，等湘確認）：五個敵人都在替別人決定「誰算數」，破解是玩家自己選的隊伍
Object.assign(SKILL_INFO, {
  kinbook: { name: '請出示親緣之書', text: '頁邊的名字不算有效欄位，隊伍羈絆加成不算', counter: '隊上 2 位以上摯友小湘：「她想見的人，由她自己決定。」' },
  household: { name: '拆戶登記', text: '大家被拆成獨立住戶，同系列加成不算、全隊戰力 −10%', counter: '三位來自三個不同系列：沒有共同的姓氏，也是一個家' },
  ranking: { name: '至愛排序', text: '只有戰力最高的一位算「至愛」，其他人被排到「其他」，戰力 −20%', counter: '全隊好感都到 Lv.3：每一位都重要，只是不是同一種重要' },
  lastseat: { name: '請移至指定區域', text: '隊上戰力最低的一位被請到末席，不算戰力', counter: '隊上有相遇滿 30 天的居民：「因為認識太久了嘛。」' },
  trimming: { name: '裁除頁邊', text: '羈絆、居民技能、料理、稱號加成都被裁掉', counter: '三位都是摯友小湘：這些名字是我自己寫的' },
});
// 今天沒什麼（日常支線）的敵人技能（德寶設計；數字用 tests/side-daily.mjs 的模擬對照前三條線）
Object.assign(SKILL_INFO, {
  cutaway: { name: '整段刪除', text: '沒有重點的片段被剪掉，全隊戰力 −10%', counter: '隊上 2 位以上日常小湘：把錄音一段一段接回去' },
  shortcut: { name: '省下六分鐘', text: '繞路去找人被取消，隊伍羈絆加成不算', counter: '隊上有在這條支線出戰過的居民：同一條路再走一次' },
  reject: { name: '退件', text: 'N、R 居民被蓋上「沒拍好」，戰力 −30%', counter: '隊上有膠卷小湘：「地板也不可以刪！」' },
  noday: { name: '沒有這一天', text: '隊上戰力最低的一位整天被擦掉，不算戰力', counter: '隊上有 N 居民：普通的日子也算一天' },
  oneline: { name: '一句話說完', text: '只留戰力最高的一位，其他人被摘要掉，戰力 −30%', counter: '三位都是日常小湘：剩下的紙，我們分兩次搬' },
});
export const TI_FRIENDS = ['037', '115', '116', '120', '130', '131', '132', '133', '140', '162', '163', 'CH-009', 'OC-010', 'SX-013', 'MW-024', 'MW-025', 'MW-026']; // ㄊㄧ相關（十五年的朋友）；名字有ㄊㄧ的都要在，tests/content-links.mjs 會擋
export const LAW_WITNESS = ['115', '116', '120']; // 律師ㄊㄧ、檢察官ㄊㄧ、法官ㄊㄧ
const SEVEN = ['聞止水', '徐汀云', '游未遲', '杜今朝', '程不言', '林晏洄', '簡牧陽'];
const hasWho = (nos, who) => nos.some((no) => (CHARACTERS[no]?.name || '').includes(who));
// 動物小湘分類（萬物不標價的技能、成就用）
export const ANIMAL_CATS = ['044', '095']; // 貓咪小湘、Koda 小湘（Koda 是虎斑貓）
export const ANIMAL_DOGS = ['048', '122']; // 狗狗小湘、柴犬小湘
export const WEATHER_RESCUED = ['068', '071', '067', '072']; // 天氣支線前四章救回的居民
export const ANIMAL_REPTILES = ['051', '052', '096', '146', '160', '161']; // 恐龍、守宮、爬爬、蜥蜴、缺黃守宮、抱著爬爬的小湘（湘 12/24：算）

// 支線打贏給的徽章（湘 12/6：特訓開到 10 級，支線有專屬 3 隊，多給徽章不搶主線；原本跟主線一樣 1／王 3）
export const SIDE_BADGES = { win: 3, boss: 5, full: 2 }; // full：三位都是這條線的加成小湘（主場系列），打贏再 +2（湘 12/7）
export const SIDE_LINES = {
  island: {
    id: 'island',
    permanent: true,
    retired: true, // 湘 12/14：島嶼下了 → 討伐頁、首頁都不放；permanent 留著讓已出征的隊伍照常回來、信物／稱號／118 保留
    series: 'county',
    name: '島嶼不歸檔',
    title: '島嶼守望隊', // 全線三星的稱號
    kicker: '常駐支線 · 縣市小湘',
    tagline: '「我們住在這裡，不是因為誰允許我們住在這裡。」',
    disclaimer: '本故事純屬虛構',
    intro: '頁間世界的東方海域，有一座由各縣市居民一起生活的島。海峽另一端的「赤印帝國」發布《天下頁籍統一令》，說這座島是帝國書冊裡遺失的一頁，派出五位將軍，要把島嶼重新裝訂進去。於是，各縣市小湘組成了「島嶼居民守望隊」。',
    music: 'island', // 劇情配樂（theater-music.js TRACKS，12/5 宣傳片那首）
    keyArt: 'assets/events/side/island-key.webp', // 湘 11/27 主視覺（支線卡頂端，字在圖裡所以卡片字放圖下方）
    scene: 'assets/scene/side/island-harbor.webp', // 湘 11/27 畫的漁港燈塔（原檔 /mnt/project-files/side-quest/island/originals/）
    countyBonus: { per: 0.2, cap: 0.6 }, // 縣市居民每位 +20%，最多 +60%；其他居民也能上
    reward: { first: 10, firstBoss: 25, repeat: 2, repeatBoss: 4 },
    resident: '118', // 湘 11/27 畫的 SSR 島嶼守望・小湘：五關全通（＝五件信物都拿到）送紀念蛋，不進任何蛋池
    stages: [
      { id: 'isl-1', scene: 'assets/scene/side/island-harbor.webp', label: '★', name: '正名將軍・朱筆', emoji: '🖍️', power: 60, minutes: 45, skill: 'rename',
        intro: '「妳們可以存在，但只能用本將軍批准的名字存在。」',
        win: '「這、這些名字本將軍沒有批准過！……妳們怎麼還敢自己寫上去！」', lose: '「很好。從今天起，妳們的圖鑑一律加註『赤印帝國所屬』。」',
        keepsake: { id: 'nameplate', art: 'assets/keepsakes/side/island/nameplate.webp', name: '未經批准的姓名牌', text: '一塊手寫的名牌，上面的名字沒有任何人蓋章批准。它本來就不需要。' } },
      { id: 'isl-2', scene: 'assets/scene/side/island-harbor.webp', label: '★★', name: '斷交將軍・絕信', emoji: '✉️', power: 85, minutes: 60, skill: 'noBond',
        intro: '「誰敢跟妳們做朋友，本將軍就不跟誰做朋友！」',
        win: '「信……信怎麼還是寄出去了？本將軍明明把郵筒都封起來了！」', lose: '「看吧，沒有人敢回妳們的信。」',
        keepsake: { id: 'postcard', art: 'assets/keepsakes/side/island/postcard.webp', name: '沒有被寄出的明信片', text: '被將軍攔下的明信片。背面寫著：「下次換你來我們這裡玩。」' } },
      { id: 'isl-3', scene: 'assets/scene/side/island-market.webp', label: '★★★', name: '封市將軍・斂財', emoji: '💰', power: 115, minutes: 60, skill: 'sanction',
        intro: '「只要妳們乖乖聽話，本將軍就允許妳們做生意。」',
        win: '「這麼大的市集……鳳梨酥、芒果冰、太陽餅……不、不准排隊！本將軍也要買！」', lose: '「沒有帝國的訂單，妳們的水果就爛在倉庫裡吧。」',
        keepsake: { id: 'market-pass', art: 'assets/keepsakes/side/island/market-pass.webp', name: '自由市集通行證', text: '島嶼市集的入場章。誰都可以來逛，誰都可以來擺攤。' } },
      { id: 'isl-4', scene: 'assets/scene/side/island-market.webp', label: '★★★★', name: '惑心將軍・千聲', emoji: '📢', power: 150, minutes: 75, skill: 'rumor',
        intro: '「妳隔壁那個縣市的小湘，早就偷偷投靠我們了！」',
        win: '「怎麼沒有人轉傳了？妳們……妳們居然先去查證？！」', lose: '「懷疑吧，懷疑身邊的每一個人吧。」',
        keepsake: { id: 'truth-mirror', art: 'assets/keepsakes/side/island/truth-mirror.webp', name: '辨真之鏡', text: '照到傳單時，假的字會一個一個掉下來。先查證，再轉傳。' } },
      { id: 'isl-5', scene: 'assets/scene/side/island-lookout.webp', label: '★★★★★', name: '歸冊大將軍・一統', emoji: '📕', power: 190, minutes: 90, boss: true, skill: 'silence',
        intro: '「本將軍不是來詢問妳們的意見。」\n縣市小湘：「可是我們也沒有在問你的意見啊？」',
        win: '「本次戰敗不影響本帝國對該島嶼的主權聲索！」\n系統提示：五星將軍已被踢出頁間世界。', lose: '「書冊已經打開了。妳們遲早會被裝訂進來。」',
        keepsake: { id: 'island-seal', art: 'assets/keepsakes/side/island/island-seal.webp', name: '島嶼自主之印', text: '一枚小小的印章，蓋下去的是「這一頁，我們自己寫」。' } },
    ],
  },
  // 本週支線：萬物不標價（皮寶 11/27 企劃）。圖還沒交，先用 emoji；劇情等皮寶寫
  animals: {
    id: 'animals',
    series: 'animals',
    name: '萬物不標價',
    title: '萬物守護者',
    kicker: '本週支線 · 動物小湘',
    tagline: '「可是，我們不是為了你才存在的呀。」',
    intro: '頁間世界的深處，有一座「萬物森」，各種動物小湘在這裡生活：有的喜歡曬太陽，有的喜歡躲樹洞，有的每天除了吃飯就是睡覺。直到「萬物管理局」進駐森林，說所有生命都要有明確的價格、用途與管理標準。動物小湘們決定站出來，守護那些無法替自己說話的生命。',
    music: 'animals', // 劇情配樂（theater-music.js TRACKS，12/9 湘選宣傳片那首 Little Story）
    keyArt: 'assets/events/side/animals-key.webp', // 湘 11/27 主視覺
    scene: 'assets/scene/side/animals-entrance.webp',
    seriesBonus: { per: 0.2, cap: 0.6 },
    reward: { first: 10, firstBoss: 25, repeat: 2, repeatBoss: 4 },
    resident: '119', // SSR 萬物共生・小湘：eggs.js sidePreview 12/14 00:00 跟每週支線同時出現（湘 12/3 定）
    draft: true,
    stages: [
      { id: 'ani-1', scene: 'assets/scene/side/animals-entrance.webp', code: 'EX-01', title: '我不是商品', label: '★', name: '標價商人・金秤', emoji: '⚖️', power: 60, minutes: 45, skill: 'price',
        intro: '「長得普通的，今天打五折！」', win: '「價、價籤怎麼撕下來了？！沒有價錢要怎麼賣啦！」', lose: '「看吧，普通款就是普通款。」',
        keepsake: { id: 'price-tag', art: 'assets/keepsakes/side/animals/price-tag.webp', name: '撕下的價籤', text: '生命的價值，不是由價格決定。' } },
      { id: 'ani-2', scene: 'assets/scene/side/animals-entrance.webp', code: 'EX-02', title: '善意的代價', label: '★★', name: '施食師・善善', emoji: '🥣', power: 85, minutes: 60, skill: 'selective',
        intro: '「我只是太有愛心了，有什麼錯？」', win: '「……我、我只是想拍一張餵食的照片而已嘛。」', lose: '「沒關係，我明天再多倒一點飼料就好！」',
        keepsake: { id: 'food-bowl', art: 'assets/keepsakes/side/animals/food-bowl.webp', name: '未盡的食碗', text: '善意不該只停留在自己感到善良的那一刻。' } },
      { id: 'ani-3', scene: 'assets/scene/side/animals-museum.webp', code: 'EX-03', title: '喜歡不是一時興起', label: '★★★', name: '收藏家・滿櫃', emoji: '🔍', power: 115, minutes: 60, skill: 'fad',
        intro: '「這隻已經退流行了！」', win: '「怎麼會……這些舊的，還記得我？」', lose: '「下一隻、下一隻！櫃子還有位子！」',
        keepsake: { id: 'adoption-form', art: 'assets/keepsakes/side/animals/adoption-form.webp', name: '空白的認養書', text: '喜歡只需要一瞬間，照顧卻需要一生。' } },
      { id: 'ani-4', scene: 'assets/scene/side/animals-grove.webp', code: 'EX-04', title: '森林不是空地', label: '★★★★', name: '築牆者・無林', emoji: '📐', power: 150, minutes: 75, skill: 'clearcut',
        intro: '「這裡什麼都沒有，太浪費了！」', win: '「藍圖上……什麼時候多了這麼多住戶？」', lose: '「很好，明天就開工。」',
        keepsake: { id: 'new-seed', art: 'assets/keepsakes/side/animals/new-seed.webp', name: '新生的種子', text: '對某些生命而言，一片草地就是整個世界。' } },
      { id: 'ani-5', scene: 'assets/scene/side/animals-grove.webp', code: 'EX-05', title: '活著就很好', label: '★★★★★', name: '萬物局長・唯用', emoji: '📗', power: 190, minutes: 90, boss: true, skill: 'evaluate',
        intro: '「請先證明妳的存在價值。」\n動物小湘：「可是，我們不是為了你才存在的呀。」',
        win: '「評鑑冊……怎麼全是空白的？」\n系統提示：萬物管理局已撤出萬物森。', lose: '「不及格。下一位。」',
        keepsake: { id: 'life-heart', art: 'assets/keepsakes/side/animals/life-heart.webp', name: '無價的生命之心', text: '活著，本身就不需要理由。' } },
    ],
  },
  // 天氣支線《偷走天空的人》（湘 12/10 企劃）：12/21 那週輪到。湘 12/12 說「上」，拿掉 testOnly，照輪替日期正式開
  // 支線機制「天候缺席」：每關鎖一位對應的天氣居民（stage.sealed），那一關不能出戰；重打照樣鎖、只鎖那一關、不累積
  // 敵人台詞、信物說明是德寶暫稿，等皮寶劇本；敵人、信物、場景、主視覺湘 12/10 都交了（原檔 /mnt/project-files/side-quest/weather/originals/）
  weather: {
    id: 'weather',
    series: 'weather',
    name: '偷走天空的人',
    title: '不收藏天空的人',
    kicker: '本週支線 · 天氣小湘',
    tagline: '「我只是想讓美好的事物，再多停留一會兒。」',
    intro: '世界的盡頭有一座不受時間影響的玻璃莊園。莊園的主人是一位沒有名字的收藏家，他把陽光封進琥珀、把雨水盛進水晶瓶、把雷鳴收進音樂盒、把雪花藏進不會升溫的玻璃球，最後連彩虹也收走了。某天研究者翻開圖鑑，幾位天氣小湘的立繪失去了色彩，夾頁裡多了一張燙金邀請函。',
    keyArt: 'assets/events/side/weather-key.webp', // 湘 12/10 主視覺（標題字在圖裡）
    scene: 'assets/scene/side/weather-sun.webp',
    mechanic: { name: '天候缺席', text: '每一章都有一位天氣小湘被收藏家封存，那一章不能出戰；打贏就把她救回來，下一章她就能一起去救別人。' },
    seriesBonus: { per: 0.2, cap: 0.6 },
    reward: { first: 10, firstBoss: 25, repeat: 2, repeatBoss: 4 },
    resident: '141', // 湘 12/10 畫的 SSR 拾光而不藏・小湘：五關全通＋信物齊送（eggs.js sidePreview）
    stages: [
      { id: 'wea-1', scene: 'assets/scene/side/weather-sun.webp', code: 'EX-01', label: '★', name: '凝日守衛', emoji: '🌻', power: 60, minutes: 45, sealed: '068', skill: 'stillnoon',
        intro: '「請勿移動花朵，客人醒來時，庭園必須和他記得的一模一樣。」', win: '「主人，今天的太陽落下了，明天還會升起嗎？」', lose: '「請兩位離開，客人還需要一個安靜的午後。」',
        keepsake: { id: 'still-sun', art: 'assets/keepsakes/side/weather/still-sun.webp', name: '凝固的日光', text: '' } },
      { id: 'wea-2', scene: 'assets/scene/side/weather-rain.webp', code: 'EX-02', label: '★★', name: '瓶中雨靈', emoji: '🫙', power: 85, minutes: 60, sealed: '071', skill: 'lostway',
        intro: '「主人說過，每一場雨都可能幫客人想起一些事情，請不要弄丟它們。」', win: '「瓶子空了……今天的日期，還需要記下來嗎？」', lose: '「我會重新蓋好瓶塞，這是主人交給我的工作。」',
        keepsake: { id: 'unfallen-rain', art: 'assets/keepsakes/side/weather/unfallen-rain.webp', name: '未落之雨', text: '' } },
      { id: 'wea-3', scene: 'assets/scene/side/weather-thunder.webp', code: 'EX-03', label: '★★★', name: '發條雷獸', emoji: '⛈️', power: 115, minutes: 60, sealed: '067', skill: 'replay',
        intro: '「喀啦、喀啦……客人還沒有說出那句話，請勿停止播放。」', win: '「主人，您今天也累了吧……我們可以休息了嗎？」', lose: '「再播放一次，或許下一次，客人就會想起來了。」',
        keepsake: { id: 'last-thunder', art: 'assets/keepsakes/side/weather/last-thunder.webp', name: '未盡的雷聲', text: '' } },
      { id: 'wea-4', scene: 'assets/scene/side/weather-snow.webp', code: 'EX-04', label: '★★★★', name: '永冬之偶', emoji: '❄️', power: 150, minutes: 75, sealed: '072', skill: 'frozen',
        intro: '「請不要靠近，那是主人與客人最後一次一起走過的路。」', win: '「主人，雪已經停了……我還需要替客人留著這盞燈嗎？」', lose: '「請改日再來，主人今天還沒有準備好讓冬天結束。」',
        keepsake: { id: 'first-snow', art: 'assets/keepsakes/side/weather/first-snow.webp', name: '不融的初雪', text: '' } },
      { id: 'wea-5', scene: 'assets/scene/side/weather-rainbow.webp', code: 'EX-05', label: '★★★★★', name: '無名收藏家', emoji: '🌈', power: 190, minutes: 90, boss: true, sealed: '074', skill: 'display',
        intro: '「研究者，請原諒我的自私，我實在不知道還能替他留下什麼。」', win: '「我想……他如果知道我把別人關在這裡，一定會生我的氣。」', lose: '「請回去吧，我會照顧好這些藏品的……我只剩下這些了。」',
        keepsake: { id: 'free-light', art: 'assets/keepsakes/side/weather/free-light.webp', name: '自由的七色光', text: '' } },
    ],
  },
  // 摯友支線《無名親屬｜THE UNREGISTERED KIN》（湘 12/21 自己寫的劇本）：12/28 那週輪到。湘 12/21 說「上」，拿掉 testOnly，照輪替日期正式開
  // 敵人圖湘 12/21 交了（assets/enemies/side/friends/fri-N.webp，原檔 /mnt/project-files/side-quest/friends/originals/）；主視覺＋三張場景 12/21 也交了（1、2、4 街道／3 典禮花園／5 親緣塔）；五件信物 12/21 也交了；UR 無名親屬・小湘（預定 No.155，152～154 被永晝／永夜／日月共軌用掉）有圖再接 resident
  friends: {
    id: 'friends',
    series: 'friends',
    name: '無名親屬',
    title: '頁邊的名字',
    kicker: '本週支線 · 摯友小湘',
    tagline: '「我只是覺得，你應該先問問我們。」',
    keyArt: 'assets/events/side/friends-key-v2.webp', // 湘 12/21 主視覺第二張（書桌＋標題字在圖裡）；人物大合照 friends-cast.webp 放首頁卡
    scene: 'assets/scene/side/friends-street.webp',
    intro: '有籍之城是一座相信文字勝過一切的城市。每位居民出生時都會拿到一本《親緣之書》：父母的名字自動出現在第一頁，結婚會多出金色書頁，孩子出生書脊就變厚。唯獨朋友的名字，寫上多少次都只能停在頁邊。平常沒什麼不方便，直到人生真正重要的事情發生，頁邊的名字就突然不算數了。',
    seriesBonus: { per: 0.2, cap: 0.6 },
    reward: { first: 10, firstBoss: 25, repeat: 2, repeatBoss: 4 },
    resident: '155', // 湘 12/21 畫的 UR 無名親屬・小湘：五關全通＋信物齊送（eggs.js sidePreview）
    stages: [
      { id: 'fri-1', scene: 'assets/scene/side/friends-street.webp', code: 'EX-01', label: '★', name: '守門者・無權', emoji: '🚪', power: 60, minutes: 45, skill: 'kinbook',
        intro: '「請問您是病人的什麼人？」', win: '「可是……她們並不是家屬。」', lose: '「很遺憾，您不具備探視資格。」',
        keepsake: { id: 'visit-pass', art: 'assets/keepsakes/side/friends/visit-pass.webp', name: '未獲准的探視證', text: '' } },
      { id: 'fri-2', scene: 'assets/scene/side/friends-street.webp', code: 'EX-02', label: '★★', name: '築戶獸・同姓', emoji: '🏠', power: 85, minutes: 60, skill: 'household',
        intro: '「本住宅共有四位居民，卻無任何血緣或婚姻關係。」', win: '「地圖上的四個名字……怎麼拆不開？」', lose: '「請各位重新登記為四個獨立住戶。」',
        keepsake: { id: 'nameless-plate', art: 'assets/keepsakes/side/friends/nameless-plate.webp', name: '沒有姓氏的門牌', text: '' } },
      { id: 'fri-3', scene: 'assets/scene/side/friends-garden.webp', code: 'EX-03', label: '★★★', name: '冠冕師・至愛', emoji: '👑', power: 115, minutes: 60, skill: 'ranking',
        intro: '「每位居民僅能選擇一名至愛。」', win: '「那麼……究竟誰才是第一名？」', lose: '「配偶與戀人優先，血親次之，其他請排在最後。」',
        keepsake: { id: 'ungiven-crown', art: 'assets/keepsakes/side/friends/ungiven-crown.webp', name: '未被授予的冠冕', text: '' } },
      { id: 'fri-4', scene: 'assets/scene/side/friends-street.webp', code: 'EX-04', label: '★★★★', name: '送葬人・末席', emoji: '💐', power: 150, minutes: 75, skill: 'lastseat',
        intro: '「請非親屬居民移至指定區域。」', win: '「名冊……合不起來了。」', lose: '「告別時間有限，請優先留給關係更為密切的人。」',
        keepsake: { id: 'unsigned-bouquet', art: 'assets/keepsakes/side/friends/unsigned-bouquet.webp', name: '沒有署名的悼念花束', text: '' } },
      { id: 'fri-5', scene: 'assets/scene/side/friends-tower.webp', code: 'EX-05', label: '★★★★★', name: '親緣之主・正統', emoji: '✂️', power: 190, minutes: 90, boss: true, skill: 'trimming',
        intro: '「本城決定全面裁除多餘頁邊。」\n小湘：「我只是覺得，你應該先問問我們。」', win: '「沒有了固定的欄位……這些關係要如何管理？」\n系統提示：親緣塔的欄位，被畫寬了一些。', lose: '「朋友並不具備親屬資格。」',
        keepsake: { id: 'blank-page', art: 'assets/keepsakes/side/friends/blank-page.webp', name: '尚未書寫的親緣之頁', text: '' } },
    ],
  },
  // 日常支線《今天沒什麼》（湘 12/22 選定）：1/4 那週輪到。湘 12/22 說「上」，拿掉 testOnly，照輪替日期正式開
  daily: {
    id: 'daily',
    series: 'daily',
    name: '今天沒什麼',
    title: '每天都打來的人',
    kicker: '本週支線 · 日常小湘',
    tagline: '「今天沒什麼事。你要聽嗎？」',
    keyArt: 'assets/events/side/daily-key.webp', // 湘 12/22 主視覺（緞帶上的標題字德寶排的；原圖 /mnt/project-files/side-quest/daily/originals/key.png）
    scene: 'assets/scene/side/daily-street.webp',
    finaleBg: 'day-4', // 終章在女兒房間
    resident: '158', // 湘 12/22 畫的 SSR 沒什麼事・小湘：五關全通＋信物齊送（eggs.js sidePreview）
    intro: '摘要之城的居民每晚十點把今天交出去，隔天早上領回一張比較短的。城裡只留重點，沒有重點的日子會整頁變白。有位女兒每天打電話給爸爸，兩個人都說沒什麼事。這個月，她領回了三十張白紙。',
    mechanic: { icon: '🍚', name: '平凡加成', text: 'N、R 居民在這條支線戰力 +60%。' },
    plainBonus: 0.6, // N、R 居民每位戰力加成（battle.js teamPower）
    seriesBonus: { per: 0.2, cap: 0.6 },
    reward: { first: 10, firstBoss: 25, repeat: 2, repeatBoss: 4 },
    stages: [
      { id: 'day-1', scene: 'assets/scene/side/daily-street.webp', code: 'EX-01', label: '★', name: '剪輯師・重點', emoji: '✂️', power: 60, minutes: 45, skill: 'cutaway',
        intro: '「四十秒，零個重點，整段刪除。」', win: '「等等，這段空白……不能剪嗎？」', lose: '「已為您保留精華：『喂。』」',
        keepsake: { id: 'call-log', art: 'assets/keepsakes/side/daily/call-log.webp', name: '四十秒的通話紀錄', text: '' } },
      { id: 'day-2', scene: 'assets/scene/side/daily-street.webp', code: 'EX-02', label: '★★', name: '導航獸・捷徑', emoji: '🧭', power: 85, minutes: 60, skill: 'shortcut',
        intro: '「已為您省下六分鐘。」', win: '「正在重新規劃……前方有蛋餅。」', lose: '「您已抵達目的地。沿途內容已略過。」',
        keepsake: { id: 'extra-egg', art: 'assets/keepsakes/side/daily/extra-egg.webp', name: '多送的荷包蛋', text: '' } },
      { id: 'day-3', scene: 'assets/scene/side/daily-tower.webp', code: 'EX-03', label: '★★★', name: '選片人・精選', emoji: '🖼️', power: 115, minutes: 60, skill: 'reject',
        intro: '「手指入鏡，退件。」', win: '「這張……要放什麼標題？」', lose: '「四十二張，入選零張。」',
        keepsake: { id: 'thumb-photo', art: 'assets/keepsakes/side/daily/thumb-photo.webp', name: '拍到手指的照片', text: '' } },
      { id: 'day-4', scene: 'assets/scene/side/daily-room.webp', code: 'EX-04', label: '★★★★', name: '紀錄官・空白', emoji: '📄', power: 150, minutes: 75, skill: 'noday',
        intro: '「本日視為沒有發生。」', win: '「葡萄……要畫幾顆？」', lose: '「今日內容：無。」',
        keepsake: { id: 'pillow-diary', art: 'assets/keepsakes/side/daily/pillow-diary.webp', name: '畫了枕頭的日記', text: '' } },
      { id: 'day-5', scene: 'assets/scene/side/daily-tower.webp', code: 'EX-05', label: '★★★★★', name: '摘要之主・總結', emoji: '🖋️', power: 190, minutes: 90, boss: true, skill: 'oneline',
        intro: '「請用一句話說完您的一年。」', win: '「……這張我讀過。」', lose: '「您的這場戰鬥，摘要如下：輸了。」',
        keepsake: { id: 'long-review', art: 'assets/keepsakes/side/daily/long-review.webp', name: '超過頁數的年度回顧', text: '' } },
    ],
  },
};

// 本週支線的輪替順序（湘 12/10 定）：12/14 動物 → 12/21 天氣 → 12/28 摯友 → 1/4 日常，之後照這個順序重來
// 還沒做好的線（SIDE_LINES 裡沒有）那週就重播前面最近一條做好的線（湘 12/4：沒新支線就重複），排程位置不會跑掉
export const WEEKLY_ORDER = ['animals', 'weather', 'friends', 'daily'];
export const WEEKLY_ANCHOR = Date.parse('2026-12-14T00:00:00+08:00');
const WEEK_MS = 7 * 864e5;

export const lineDef = (id) => SIDE_LINES[id] || null;
// 皮寶 11/27 的劇本：每關標題（EX-01…）、開打前／打完後劇情、信物說明；終章接在最後一關打完後
SIDE_LINES.island.stages.forEach((st, i) => {
  const story = ISLAND_STORY[st.id]; if (!story) return;
  Object.assign(st, { code: `EX-0${i + 1}`, title: story.title, story: { before: story.before, after: story.after } });
  if (st.keepsake && ISLAND_KEEPSAKE_TEXT[st.keepsake.id]) st.keepsake.text = ISLAND_KEEPSAKE_TEXT[st.keepsake.id];
});
SIDE_LINES.island.finale = ISLAND_STORY.finale;
// 皮寶 11/27 的《萬物不標價》劇本（關卡名照劇本）
SIDE_LINES.animals.stages.forEach((st) => {
  const story = ANIMALS_STORY[st.id]; if (!story) return;
  Object.assign(st, { title: story.title, story: { before: story.before, after: story.after } });
  if (st.keepsake && ANIMALS_KEEPSAKE_TEXT[st.keepsake.id]) st.keepsake.text = ANIMALS_KEEPSAKE_TEXT[st.keepsake.id];
});
SIDE_LINES.animals.finale = ANIMALS_STORY.finale;
// 湘 12/10 的《偷走天空的人》企劃（細劇本等皮寶）
SIDE_LINES.weather.stages.forEach((st) => {
  const story = WEATHER_STORY[st.id]; if (!story) return;
  Object.assign(st, { title: story.title, story: { before: story.before, after: story.after } });
  if (st.keepsake && WEATHER_KEEPSAKE_TEXT[st.keepsake.id]) st.keepsake.text = WEATHER_KEEPSAKE_TEXT[st.keepsake.id];
});
SIDE_LINES.weather.finale = WEATHER_STORY.finale;
// 湘 12/21 的《無名親屬》劇本
SIDE_LINES.friends.stages.forEach((st) => {
  const story = FRIENDS_STORY[st.id]; if (!story) return;
  Object.assign(st, { title: story.title, story: { before: story.before, after: story.after } });
  if (st.keepsake && FRIENDS_KEEPSAKE_TEXT[st.keepsake.id]) st.keepsake.text = FRIENDS_KEEPSAKE_TEXT[st.keepsake.id];
});
SIDE_LINES.friends.finale = FRIENDS_STORY.finale;
// 湘 12/22 定稿的《今天沒什麼》劇本
SIDE_LINES.daily.stages.forEach((st) => {
  const story = DAILY_STORY[st.id]; if (!story) return;
  Object.assign(st, { title: story.title, story: { before: story.before, after: story.after } });
  if (st.keepsake && DAILY_KEEPSAKE_TEXT[st.keepsake.id]) st.keepsake.text = DAILY_KEEPSAKE_TEXT[st.keepsake.id];
});
SIDE_LINES.daily.finale = DAILY_STORY.finale;
SIDE_LINES.daily.finaleEnd = '今天沒什麼事。';
SIDE_LINES.friends.finaleEnd = '「不用急著替我們取名字呀，我們還有好多故事可以一起寫。」';
SIDE_LINES.weather.finaleEnd = '「可是下一次下雨的時候，我們還可以一起等。」';
SIDE_LINES.island.finaleEnd = '本島正常營業，恕不接受強制裝訂。';
SIDE_LINES.animals.finaleEnd = '「你不必可愛、不必聽話，也不必為誰帶來快樂。能夠好好活著，就已經很好了。」';
export const stageDef = (lineId, stageId) => SIDE_LINES[lineId]?.stages.find((s) => s.id === stageId) || null;
export const stageKey = (lineId, stageId) => `side:${lineId}:${stageId}`;
export function parseSideKey(key) {
  if (typeof key !== 'string' || !key.startsWith('side:')) return null;
  const [, lineId, stageId] = key.split(':');
  const line = SIDE_LINES[lineId]; const stage = stageDef(lineId, stageId);
  return line && stage ? { lineId, stageId, line, stage } : null;
}

// 本週是哪一條（nowMs 用可信時間）。上線前測試服固定第 0 週
export function weekIndex(nowMs) {
  const i = Math.floor((nowMs - WEEKLY_ANCHOR) / WEEK_MS);
  return i < 0 ? (globalThis.__SIANG_TEST__ ? 0 : -1) : i;
}
// 下一個台灣時間週一 00:00
export function nextMondayMs(nowMs) {
  const TPE = 8 * 3600e3; const day = Math.floor((nowMs + TPE) / 864e5); const dow = (day + 3) % 7; // 0＝週一
  return (day - dow + 7) * 864e5 - TPE;
}
// 這條每週線做好了沒：testOnly 的線只有測試服算
export const lineReady = (id) => Boolean(SIDE_LINES[id] && !SIDE_LINES[id].permanent && (!SIDE_LINES[id].testOnly || globalThis.__SIANG_TEST__));
// 測試服預覽：還沒輪到、但已經寫好的每週線（測試服才有），讓湘先跑跑看
export const previewLines = (nowMs) => (globalThis.__SIANG_TEST__ ? WEEKLY_ORDER.filter((id) => lineReady(id) && weeklyNow(nowMs)?.line?.id !== id).map((id) => SIDE_LINES[id]) : []);
// 第 i 週實際開哪一條：排到的線還沒做好，就往前找最近一條做好的
function builtLineAt(i) {
  const n = WEEKLY_ORDER.length;
  for (let k = 0; k < n; k++) { const id = WEEKLY_ORDER[(((i - k) % n) + n) % n]; if (lineReady(id)) return id; }
  return null;
}
export function weeklyNow(nowMs) {
  const i = weekIndex(nowMs);
  if (i < 0 || !WEEKLY_ORDER.length) return null;
  const id = builtLineAt(i);
  if (!id) return null;
  const ends = nextMondayMs(nowMs);
  const planned = WEEKLY_ORDER[i % WEEKLY_ORDER.length];
  return { line: SIDE_LINES[id], endsMs: Math.max(ends, nowMs + 1), next: SIDE_LINES[builtLineAt(i + 1)], repeat: id !== planned, planned };
}
// 這條每週線下一次輪到的週一 00:00（故事檔案館用）；輪兩圈都沒有就是 null
export function nextTurnMs(lineId, nowMs) {
  for (let k = 0, ms = nextMondayMs(nowMs); k < WEEKLY_ORDER.length * 2; k++, ms += WEEK_MS) if (weeklyNow(ms)?.line?.id === lineId) return ms;
  return null;
}
// 線現在開著嗎：常駐一直開（retired＝下檔的不算）；本週支線只有輪到的那週開（湘 12/14：新的一開舊的就收，已經派出去的隊伍照樣能回來領）
export const lineOpen = (lineId, nowMs) => Boolean(SIDE_LINES[lineId]?.permanent && !SIDE_LINES[lineId]?.retired) || weeklyNow(nowMs)?.line?.id === lineId || (Boolean(globalThis.__SIANG_TEST__) && lineReady(lineId));
// 玩家看得到的線（testOnly 的線只有測試服有：稱號櫃、徽章用）
export const shownLines = () => Object.values(SIDE_LINES).filter((l) => !l.testOnly || globalThis.__SIANG_TEST__);
// 天候缺席（天氣支線）：這一關被封存、不能出戰的居民編號
export const sealedOf = (lineId, stageId) => stageDef(lineId, stageId)?.sealed || null;

const NORMALIZED = new WeakSet(); // 同一個存檔物件只整理一次，避免中途換掉 state.side 讓手上的參照失效
export function ensureSide(state) {
  if (state.side && NORMALIZED.has(state.side)) return state.side;
  const old = state.side && typeof state.side === 'object' ? state.side : {};
  const lines = {};
  for (const [id, v] of Object.entries(old.lines || {})) {
    if (!SIDE_LINES[id] || !v || typeof v !== 'object') continue;
    const stages = {};
    for (const [sid, s] of Object.entries(v.stages || {})) if (stageDef(id, sid) && s) stages[sid] = { stars: s.stars | 0, best: s.best | 0, clears: s.clears | 0, tries: s.tries | 0, ...(typeof s.firstAt === 'string' ? { firstAt: s.firstAt } : {}), ...(typeof s.wk === 'string' ? { wk: s.wk } : {}) };
    const keepsakes = {};
    for (const [k, at] of Object.entries(v.keepsakes || {})) if (typeof at === 'string') keepsakes[k] = at;
    lines[id] = { stages, keepsakes, ...(typeof v.doneAt === 'string' ? { doneAt: v.doneAt } : {}), ...(typeof v.titleAt === 'string' ? { titleAt: v.titleAt } : {}) };
  }
  const ran = Array.isArray(old.countyRan) ? [...new Set(old.countyRan.filter((no) => typeof no === 'string'))] : [];
  const candy = {};
  for (const [k, n] of Object.entries(old.candy || {})) if (Number.isSafeInteger(n) && n > 0) candy[k] = n;
  const cw = old.candyWeek && typeof old.candyWeek.week === 'string' ? { week: old.candyWeek.week, n: Object.fromEntries(Object.entries(old.candyWeek.n || {}).filter(([, v]) => Number.isSafeInteger(v))) } : { week: '', n: {} };
  const seen = Object.fromEntries(Object.entries(old.seen || {}).filter(([k, v]) => typeof k === 'string' && typeof v === 'string'));
  const lineRan = {};
  for (const [k, v] of Object.entries(old.ran || {})) if (SIDE_LINES[k] && Array.isArray(v)) lineRan[k] = [...new Set(v.filter((no) => typeof no === 'string'))];
  const feats = Array.isArray(old.feats) ? [...new Set(old.feats.filter((f) => typeof f === 'string'))] : [];
  state.side = { lines, countyRan: ran, candy, candyWeek: cw, seen, ...(Object.keys(lineRan).length ? { ran: lineRan } : {}), ...(feats.length ? { feats } : {}), ...(typeof old.worn === 'string' && lines[old.worn]?.titleAt ? { worn: old.worn } : {}) };
  NORMALIZED.add(state.side);
  return state.side;
}
export const lineProgress = (state, lineId) => { const s = ensureSide(state); return (s.lines[lineId] ||= { stages: {}, keepsakes: {} }); };
export const stageProgress = (state, lineId, stageId) => state.side?.lines?.[lineId]?.stages?.[stageId] || null;

// 鎖：要先打完第 2 章；線沒開；前一關還沒打贏
export function stageLock(state, lineId, stageId, nowMs) {
  const line = SIDE_LINES[lineId]; if (!line) return '找不到這條支線。';
  if (!state.battle?.stages?.[SIDE_UNLOCK]?.clears) return '打完第 2 章就能挑戰支線。';
  if (!lineOpen(lineId, nowMs)) return '這條支線這週沒有開放。';
  const i = line.stages.findIndex((s) => s.id === stageId);
  if (i > 0 && !state.side?.lines?.[lineId]?.stages?.[line.stages[i - 1].id]?.clears) return '要先打贏前一關。';
  return null;
}

// 給 battle.js 用的敵人資料
export function sideEnemy(lineId, stageId) {
  const line = SIDE_LINES[lineId]; const s = stageDef(lineId, stageId); if (!line || !s) return null;
  return { key: stageKey(lineId, stageId), stage: s.label, name: s.name, emoji: s.emoji, art: s.art || `side/${lineId}/${stageId}`,
    power: s.power, minutes: s.minutes, boss: Boolean(s.boss), weak: [line.series], intro: s.intro, win: s.win.split('\n')[0], winNote: s.win.split('\n').slice(1).join(' ') || null, lose: s.lose,
    weakTag: line.id === 'island' ? '島嶼守望' : '系列主場', weakHit: line.id === 'island' ? '「這是我們的家，我們自己守。」' : '「這裡是我們的主場！」',
    side: lineId, sideStage: stageId, skill: s.skill || null, sealed: s.sealed || null, scene: s.scene || line.scene || null, ...(s.story ? { story: s.story, title: s.title, code: s.code } : {}) };
}

// 同行獎勵（湘 12/5 選 A）：打贏時隊上每位系列居民（島嶼＝縣市小湘）+1 化石，重複打也有；經濟制裁照樣減半
// 先只在測試服（HOME_FOSSIL_LIVE=false），湘說「上」再改 true
export const HOME_FOSSIL = 1;
export const HOME_FOSSIL_LIVE = true; // 湘 12/5 說「上」
export const homeFossilOn = () => HOME_FOSSIL_LIVE || Boolean(globalThis.__SIANG_TEST__);
export function homeFossils(lineId, nos) {
  const line = SIDE_LINES[lineId]; if (!line?.series || !homeFossilOn()) return 0;
  return nos.filter((no) => hasSeries(no, line.series)).length * HOME_FOSSIL;
}

// 戰力加成：系列居民每位加一點（島嶼不歸檔＝縣市 +20%，上限 60%）
export function lineSeriesBonus(lineId, nos) {
  const line = SIDE_LINES[lineId]; const b = line?.countyBonus || line?.seriesBonus; if (!b) return { n: 0, power: 0 };
  const n = nos.filter((no) => hasSeries(no, line.series)).length;
  return { n, power: Math.min(b.cap, Math.round(b.per * n * 100) / 100) };
}

// 將軍技能：回傳這一隊會被怎麼影響（teamPower 用）
// opts.level(no)、opts.fed(no)：好感等級、有沒有吃過料理（rumor 免疫判斷）
export function skillEffect(skill, nos, { level = () => 1, fed = () => false, power = () => 0, met = () => 0, ran = () => false, bonded = () => false } = {}) {
  const county = nos.filter((no) => hasSeries(no, 'county')).length;
  const all = nos.length > 0 && county === nos.length && nos.length >= 3;
  const animals = nos.filter((no) => hasSeries(no, 'animals')).length;
  const allAnimals = nos.length >= 3 && animals === nos.length;
  // cut：{居民: 扣掉幾成戰力}（1＝整位不算）
  const cutOf = (list, f) => (list.length ? { cut: Object.fromEntries(list.map((no) => [no, f])), mult: 1 } : { countered: true, mult: 1 });
  if (skill === 'price') return animals >= 2 ? { countered: true, mult: 1 } : cutOf(nos.filter((no) => ['N', 'R'].includes(CHARACTERS[no]?.rarity)), 0.3);
  if (skill === 'selective') return nos.some((no) => ANIMAL_REPTILES.includes(no)) ? { countered: true, mult: 1 } : cutOf(nos.filter((no) => !ANIMAL_CATS.includes(no) && !ANIMAL_DOGS.includes(no)), 0.2);
  if (skill === 'fad') return cutOf(nos.filter((no) => level(no) < 3), 1);
  if (skill === 'clearcut') return allAnimals ? { countered: true, mult: 1 } : { noBond: true, noSeries: true, mult: 1 };
  if (skill === 'evaluate') {
    if (allAnimals || !nos.length) return { countered: true, mult: 1 };
    const low = nos.reduce((a, b) => (power(b) < power(a) ? b : a));
    return { cut: { [low]: 1 }, low, mult: 1 };
  }
  if (skill === 'rename') return county >= 2 ? { countered: true, mult: 1 } : { mult: 0.9 };
  if (skill === 'noBond') return { noBond: true, mult: 1 };
  if (skill === 'sanction') return all ? { countered: true, mult: 1 } : { lootHalf: true, mult: 1 };
  if (skill === 'silence') return all ? { countered: true, mult: 1 } : { noBuffs: true, mult: 1 };
  if (skill === 'rumor') {
    const open = nos.filter((no) => !fed(no) && level(no) < 5);
    if (!open.length) return { countered: true, mult: 1 };
    const out = open.reduce((a, b) => (power(b) > power(a) ? b : a));
    return { out, mult: 1 };
  }
  // 冬日奇譚
  const ok = { countered: true, mult: 1 };
  if (skill === 'retain') return cutOf(nos.filter((no) => level(no) < 3), 0.5);
  if (skill === 'clause') return hasWho(nos, '程不言') ? ok : { noBond: true, mult: 1 };
  if (skill === 'stamp') return hasWho(nos, '徐汀云') ? ok : cutOf(nos.filter((no) => ['N', 'R'].includes(CHARACTERS[no]?.rarity)), 0.3);
  if (skill === 'mass') return hasWho(nos, '簡牧陽') ? ok : { noSeries: true, mult: 0.9 };
  if (skill === 'unanswered') {
    const open = nos.filter((no) => !fed(no) && level(no) < 5); if (!open.length) return ok;
    return { out: open.reduce((a, b) => (power(b) > power(a) ? b : a)), mult: 1 };
  }
  if (skill === 'fade') { if (!nos.length || hasWho(nos, '林晏洄')) return ok; const low = nos.reduce((a, b) => (power(b) < power(a) ? b : a)); return { cut: { [low]: 1 }, low, mult: 1 }; }
  if (skill === 'noanswer') return SEVEN.filter((w) => hasWho(nos, w)).length >= 2 ? ok : { noBuffs: true, mult: 1 };
  if (skill === 'nav') return hasWho(nos, '聞止水') ? ok : { mult: 0.85 };
  if (skill === 'dark') return hasWho(nos, '杜今朝') ? ok : { mult: 0.8 };
  if (skill === 'role') return hasWho(nos, '游未遲') ? ok : { noBuffs: true, noBond: true, mult: 1 };
  // 沒有下班的國度（主線第五章）
  if (['family', 'flipflop', 'audit', 'wage', 'tower'].includes(skill)) {
    const top = (list) => (list.length ? list.reduce((a, b) => (power(b) > power(a) ? b : a)) : null);
    const law = nos.some((no) => LAW_WITNESS.includes(no)) || hasWho(nos, '程不言');
    const old = nos.some((no) => met(no) >= 30);
    const union = nos.length >= 3 && shareSeries(nos);
    if (!nos.length) return ok;
    if (skill === 'family') { if (nos.some((no) => level(no) >= 5)) return ok; const low = nos.filter((no) => level(no) < 3); return { mult: 0.9, slow: 0.25, ...(low.length ? { cut: Object.fromEntries(low.map((no) => [no, 0.3])) } : {}) }; }
    if (skill === 'flipflop') return law ? ok : { noWeak: true, mult: 0.9, cut: { [top(nos)]: 0.5 }, top: top(nos) };
    if (skill === 'audit') { if (old) return ok; const nr = nos.filter((no) => ['N', 'R'].includes(CHARACTERS[no]?.rarity)); return { mult: 0.9, noBuffs: true, ...(nr.length ? { cut: Object.fromEntries(nr.map((no) => [no, 0.3])) } : {}) }; }
    if (skill === 'wage') return union ? ok : { mult: 0.85, noFood: true, lootHalf: true };
    // tower：四個效果各自破解，全破才算 countered
    const out = top(nos.filter((no) => level(no) < 5));
    const parts = { case: !law, always: !old, leave: Boolean(out), forever: !union };
    if (!Object.values(parts).some(Boolean)) return ok;
    return { parts, mult: parts.always ? 0.85 : 1, ...(parts.case ? { noWeak: true } : {}), ...(parts.leave ? { out } : {}), ...(parts.forever ? { noBond: true } : {}) };
  }
  // 主線第二～四章的 Boss（who＝喊回去／記得名字的那位，戰報用）
  if (['loudest', 'smileFix', 'signedAway'].includes(skill)) {
    if (!nos.length) return ok;
    if (skill === 'loudest') { const who = nos.find((no) => level(no) >= 3); return who ? { ...ok, who } : { mult: 0.85 }; }
    if (skill === 'signedAway') { const who = nos.find((no) => met(no) >= 7); return who ? { ...ok, who } : { noBuffs: true, noBond: true, mult: 1 }; }
    // 三個不同系列拿不到「同系列 +15%」，破解時補一點回來：照著提示組隊，平均下來跟沒有規則時差不多好打
    if (nos.length >= 3 && new Set(nos.map((no) => CHARACTERS[no]?.series || no)).size === nos.length) return { countered: true, mult: 1.1 };
    if (bonded()) return { ...ok, bonded: true }; // 第三章本來就怕勇者小隊（都是勇者系列），不能因為規則反而帶不了；羈絆自己有加成，不另外補
    const low = nos.reduce((a, b) => (power(b) < power(a) ? b : a)); return { cut: { [low]: 1 }, low, mult: 1 };
  }
  // 偷走天空的人
  if (skill === 'stillnoon') return nos.filter((no) => hasSeries(no, 'weather')).length >= 2 ? ok : { mult: 0.85 };
  // 湘 12/12：沒有晴天小湘、但全隊好感都到 Lv.3 → 沒人迷路，戰報不能讓晴天小湘出來講話
  if (skill === 'lostway') { if (nos.includes('068')) return ok; const low = nos.filter((no) => level(no) < 3); return low.length ? cutOf(low, 0.5) : { ...ok, known: true }; }
  if (skill === 'replay') return nos.includes('071') ? ok : { noBond: true, mult: 1 };
  if (skill === 'frozen') return nos.includes('067') ? ok : { noSeries: true, mult: 0.9 };
  if (skill === 'display') { if (!nos.length || nos.includes('072')) return ok; return { out: nos.reduce((a, b) => (power(b) > power(a) ? b : a)), mult: 1 }; }
  // 無名親屬
  if (['kinbook', 'household', 'ranking', 'lastseat', 'trimming'].includes(skill)) {
    if (!nos.length) return ok;
    const fr = nos.filter((no) => hasSeries(no, 'friends')).length;
    if (skill === 'kinbook') return fr >= 2 ? ok : { noBond: true, mult: 1 };
    if (skill === 'household') return nos.length >= 3 && new Set(nos.map((no) => CHARACTERS[no]?.series || no)).size === nos.length ? ok : { noSeries: true, mult: 0.9 };
    if (skill === 'ranking') {
      if (nos.every((no) => level(no) >= 3)) return ok;
      const top = nos.reduce((a, b) => (power(b) > power(a) ? b : a)); const rest = nos.filter((no) => no !== top);
      return rest.length ? { cut: Object.fromEntries(rest.map((no) => [no, 0.2])), top, mult: 1 } : ok;
    }
    if (skill === 'lastseat') { if (nos.some((no) => met(no) >= 30)) return ok; const low = nos.reduce((a, b) => (power(b) < power(a) ? b : a)); return { cut: { [low]: 1 }, low, mult: 1 }; }
    return nos.length >= 3 && fr === nos.length ? ok : { noBuffs: true, noBond: true, mult: 1 };
  }
  // 今天沒什麼
  if (['cutaway', 'shortcut', 'reject', 'noday', 'oneline'].includes(skill)) {
    if (!nos.length) return ok;
    const day = nos.filter((no) => hasSeries(no, 'daily')).length;
    if (skill === 'cutaway') return day >= 2 ? ok : { mult: 0.9 };
    if (skill === 'shortcut') return nos.some((no) => ran(no)) ? ok : { noBond: true, mult: 1 };
    // 隊上沒有 N、R：沒人被退件，但不是膠卷小湘破解的（known＝戰報換一句）
    if (skill === 'reject') { if (nos.includes('009')) return ok; const nr = nos.filter((no) => ['N', 'R'].includes(CHARACTERS[no]?.rarity)); return nr.length ? cutOf(nr, 0.3) : { ...ok, known: true }; }
    if (skill === 'noday') { if (nos.some((no) => CHARACTERS[no]?.rarity === 'N')) return ok; const low = nos.reduce((a, b) => (power(b) < power(a) ? b : a)); return { cut: { [low]: 1 }, low, mult: 1 }; }
    if (nos.length >= 3 && day === nos.length) return ok;
    const top = nos.reduce((a, b) => (power(b) > power(a) ? b : a)); const rest = nos.filter((no) => no !== top);
    return rest.length ? { cut: Object.fromEntries(rest.map((no) => [no, 0.3])), top, mult: 1 } : { ...ok, known: true };
  }
  return { mult: 1 };
}

// 戰報上的技能行
export function skillLines(skill, eff, nos) {
  const info = SKILL_INFO[skill]; if (!info) return [];
  const name = (no) => CHARACTERS[no]?.name || no;
  if (skill === 'rename') return eff.countered ? [`🖍️ ${info.name}｜朱筆把名牌全蓋上「赤印帝國所屬」……`, '✦ 「我的名字我決定！」縣市小湘把名牌撕了下來，名字改回來了！']
    : [`🖍️ ${info.name}｜${nos.map((no) => `${name(no)}→「赤印${name(no).replace(/小湘.*$/, '')}所屬居民」`).join('、')}（戰力 −10%）`];
  if (skill === 'noBond') return [`✉️ ${info.name}｜信寄不出去，這場羈絆加成不算`];
  if (skill === 'sanction') return eff.countered ? [`💰 ${info.name}｜帝國不買了……`, '✦ 縣市小湘聯手開了一場超大型島嶼市集，照樣有收入！'] : [`💰 ${info.name}｜這場拿到的能量、化石減半`];
  if (skill === 'rumor') return eff.countered ? [`📢 ${info.name}｜傳單滿天飛……`, '✦ 大家先查證再轉傳，沒有人被帶走！'] : [`📢 ${info.name}｜「聽說${name(eff.out)}早就投靠帝國了！」${name(eff.out)}被謠言帶走，這場不算戰力`];
  if (skill === 'silence') return eff.countered ? [`📕 ${info.name}｜「不准發言！」`, '✦ 三位縣市小湘一起開口：「島嶼一起發聲！」加成全部恢復！'] : [`📕 ${info.name}｜居民技能、料理、稱號加成都被封住了`];
  const cutNames = Object.keys(eff.cut || {}).map(name).join('、');
  if (skill === 'price') return eff.countered ? [`⚖️ ${info.name}｜金秤拿出一疊價籤……`, '✦ 動物小湘把價籤撕了：「我們不是商品！」'] : [`⚖️ ${info.name}｜${cutNames}被貼上「普通款・五折」（戰力 −30%）`];
  if (skill === 'selective') return eff.countered ? [`🥣 ${info.name}｜善善只倒飼料給貓狗……`, '✦ 爬蟲類小湘爬了出來：「原來蜥蜴也是動物！」大家都被看見了！'] : [`🥣 ${info.name}｜${cutNames}被晾在一邊（戰力 −20%）`];
  if (skill === 'fad') return eff.countered ? [`🔍 ${info.name}｜滿櫃拿著放大鏡挑來挑去……`, '✦ 「我們一起很久了，才不是一時興起！」沒有人被嫌退流行！'] : [`🔍 ${info.name}｜「這隻已經退流行了！」${cutNames}這場不算戰力`];
  if (skill === 'clearcut') return eff.countered ? [`📐 ${info.name}｜無林攤開開發藍圖……`, '✦ 三位動物小湘站成一排：「這裡有人住！」森林保住了！'] : [`📐 ${info.name}｜森林被畫成空地，同系列、羈絆加成不算`];
  if (skill === 'evaluate') return eff.countered ? [`📗 ${info.name}｜「請先證明妳的存在價值。」`, '✦ 三位動物小湘一起搖頭：「我們不是為了你才存在的呀。」評鑑作廢！'] : [`📗 ${info.name}｜${name(eff.low)}被評為「沒有價值」，這場不算戰力`];
  const nl = {
    retain: ['📨 慰留信攻勢｜「您是本局不可或缺的人才！」', `📨 ${cutNames}被慰留信留下來加班（戰力減半）`, '✦ 「我要下班。」好感夠深的居民沒有被留住'],
    clause: ['📑 附件增生｜每改一條就長出三份附件……', '📑 羈絆加成被條文淹沒了', '✦ 程不言翻到最後一頁：「附件還有六頁。」全部看完了'],
    stamp: ['🔴 自動退件｜印章不讀內容就開始蓋……', `🔴 ${cutNames}被蓋上「不符資格」（戰力 −30%）`, '✦ 徐汀云關掉了自動判定，印章停了'],
    mass: ['🍪 統一出貨｜機器開始量產一模一樣的東西……', '🍪 大家都被換成同一款薑餅（同系列不算、戰力 −10%）', '✦ 簡牧陽拔掉電源：「需求解析得很好，下次不要解析了。」'],
    unanswered: ['✉️ 你有收到嗎｜沒回過的信一封一封疊上來……', `✉️ ${name(eff.out)}被信堆埋住，這場不算戰力`, '✦ 大家都吃飽了、心也穩，沒有人被埋住'],
    fade: ['🖋️ 字跡褪色｜墨水一個字一個字淡掉……', `🖋️ ${name(eff.low)}慢慢變淡，這場不算戰力`, '✦ 林晏洄記得每一個人，沒有人淡掉'],
    noanswer: ['❔ 沒有標準答案｜這封信沒有辦法用奇蹟解決……', '❔ 技能、料理、稱號加成都用不上', '✦ 大家一人一句，回信寫好了'],
    nav: ['🧭 導航拒絕前往｜「目的地不具節慶服務價值。」', '🧭 雪橇繞了遠路（戰力 −15%）', '✦ 聞止水：「關掉導航。」'],
    dark: ['🕯️ 街燈熄滅｜諾耶爾一盞一盞暗下來……', '🕯️ 看不清路（戰力 −20%）', '✦ 杜今朝的提燈還亮著，大家跟著光走'],
    stillnoon: ['🌻 午後不落｜「今天的陽光必須維持到客人醒來。」', '🌻 庭園停在同一個午後（戰力 −15%）', '✦ 天氣小湘們抬頭：「太陽本來就會落下呀！」'],
    lostway: ['🫙 忘了回家的路｜陳列室的走道一條一條長得一樣……', `🫙 ${cutNames}在陳列室迷路了（戰力減半）`, eff.known ? '✦ 大家都常來研究室，認得回家的路，沒有人迷路' : '✦ 晴天小湘：「跟我走，出口在有光的那邊！」'],
    replay: ['⛈️ 重複播放｜同一段雷聲又從頭開始……', '⛈️ 大家的話被雷聲蓋過，羈絆加成不算', '✦ 下雨小湘的雨聲蓋過了音樂盒，大家聽得見彼此了'],
    frozen: ['❄️ 凍結足跡｜腳印被凍在路燈下……', '❄️ 大家的腳步被凍住（同系列不算、戰力 −10%）', '✦ 打雷小湘：「轟隆——！」屋簷的雪被震了下來'],
    display: ['🌈 收進玻璃框｜「請再給我一點時間。」', `🌈 ${name(eff.out)}被收進玻璃框，這場不算戰力`, '✦ 下雪小湘：「融化也不是一件可怕的事呢。」玻璃框再也關不住誰了'],
    kinbook: ['🚪 請出示親緣之書｜「這不是有效欄位。」', '🚪 頁邊的名字不算數，羈絆加成不算', '✦ 摯友小湘們把紙條遞進去：「快叫她進來，我快無聊死了。」'],
    household: ['🏠 拆戶登記｜築戶獸把門牌拆了下來……', '🏠 大家被拆成獨立住戶（同系列不算、戰力 −10%）', '✦ 三個不同系列的居民一起掛上新門牌：「我們家啦。」'],
    ranking: ['👑 至愛排序｜金色階梯一階一階升起……', `👑 ${name(eff.top)}被排成「至愛」，${cutNames}被排到「其他」（戰力 −20%）`, '✦ 大家都站在同一階：「今天又不是在辦比賽。」'],
    lastseat: ['💐 請移至指定區域｜名冊自己翻了起來……', `💐 ${name(eff.low)}被請到末席，這場不算戰力`, '✦ 認識很久的居民握住大家的手：「我們一起把花送進去。」'],
    trimming: ['✂️ 裁除頁邊｜裁紙刀落向書頁的邊緣……', '✂️ 羈絆、技能、料理、稱號加成都被裁掉了', '✦ 三位摯友小湘抱緊自己的書：「這些名字是我自己寫的！」'],
    loudest: ['⛈️ 最響亮的雷｜轟隆隆隆——！', '⛈️ 最響亮的雷｜雷聲太大，誰也聽不見誰（戰力 −15%）', `✦ ${name(eff.who)}對著岩台喊：「聽見了——！」雷聲小了下來`],
    smileFix: ['☺ 快樂校正服務｜「請照這張臉笑喔！」', `☺ 快樂校正服務｜${name(eff.low)}的快樂指數最低，被帶去校正，這場不算戰力`, eff.bonded ? '✦ 三位互看一眼就笑成一團，機器對了三次，都對不起來' : '✦ 三位笑的樣子都不一樣，機器對了三次，都對不起來（戰力 +10%）'],
    signedAway: ['📖 收進名簿｜書頁自己翻了起來……', '📖 收進名簿｜名字一行一行被收走，羈絆、技能、料理、稱號加成都不算', `✦ ${name(eff.who)}把每個人的名字叫了一遍，書頁停住了`],
    cutaway: ['✂️ 整段刪除｜剪刀沿著沒有人說話的地方剪下去……', '✂️ 大家的動作被剪得一截一截（戰力 −10%）', '✦ 日常小湘們把錄音帶一段一段接了回去'],
    shortcut: ['🧭 省下六分鐘｜斑馬線被捲起來收進嘴裡……', '🧭 繞路被取消，大家沒能會合，羈絆加成不算', '✦ 走過這條路的居民帶大家過了馬路，順便買了蛋餅'],
    reject: ['🖼️ 退件｜紅色印章一張一張蓋下去……', `🖼️ ${cutNames}被蓋上「沒拍好」（戰力 −30%）`, eff.known ? '✦ 印章找不到可以退的照片，停在半空中' : '✦ 膠卷小湘把照片全部搶回來：「地板也不可以刪！」'],
    noday: ['📄 沒有這一天｜橡皮擦在日曆上來回地擦……', `📄 ${name(eff.low)}的今天被擦掉了，這場不算戰力`, '✦ N 居民把日期寫了回去，旁邊畫了一個枕頭'],
    oneline: ['🖋️ 一句話說完｜整座塔的紙往中間對折……', `🖋️ 只留下${name(eff.top)}，${cutNames}被摘要掉（戰力 −30%）`, eff.known ? '✦ 只來了一位，本來就只有一句話，沒有東西可以刪' : '✦ 三位日常小湘抱起一大疊紙：「很重，我們分兩次搬。」'],
    role: ['🧥 終身職｜「只要世界上仍有願望，您就有義務繼續回應。」', '🧥 羈絆、技能、料理、稱號加成都被大衣壓住了', '✦ 游未遲把紅色大衣摺好：「退休的人就不要搶年輕人的工作了。」'],
  }[skill];
  if (nl) return eff.countered ? [nl[0], nl[2]] : [nl[1]];
  // 沒有下班的國度：每個效果一行，破解的那幾個換成破解句
  if (skill === 'family') return eff.countered ? ['🎀 我們是一家人｜緞帶纏上來：「你是不是對我們沒有感情了？」', '✦ 好感 Lv.5 的居民把緞帶解開：「真正在乎我的人，不會這樣問我。」']
    : ['🎀 一家人不計較｜全隊戰力 −10%', '🎀 你就幫這一次｜追加的工作一件接一件，討伐時間 +25%', ...(eff.cut ? [`🎀 我對你很失望｜${cutNames}低下頭（戰力 −30%）`] : [])];
  if (skill === 'flipflop') return eff.countered ? ['🦎 昨日的命令已經失效｜告示牌翻來翻去：「我什麼時候說過？」', '✦ 「您三點十二分說過，這裡有紀錄。」每一句都記下來了'] : ['🦎 我不是這個意思｜弱點一直換，剋制加成不算', `🦎 你應該要自己想到｜${name(eff.top)}被反咬一口（戰力減半）`, '🦎 這不是早就說過了嗎｜全隊戰力 −10%'];
  if (skill === 'audit') return eff.countered ? ['🦉 請證明你曾經努力｜幾百隻眼睛同時轉過來……', '✦ 相遇這麼多天的居民站出來：「這些日子我都在。」稽核官找不到可以刪的'] : [...(eff.cut ? [`🦉 請提供相關佐證｜${cutNames}拿不出證明（戰力 −30%）`] : []), '🦉 您無權調閱｜全隊戰力 −10%', '🦉 未登錄即未發生｜料理、稱號、居民技能加成都不算'];
  if (skill === 'wage') return eff.countered ? ['💰 感謝你的共體時艱｜算盤劈哩啪啦地響……', '✦ 三位同系列居民一起走到櫃台前：「我們一起來談。」帳重新算了'] : ['💰 營運考量｜全隊戰力 −15%', '💰 額外工作是學習機會｜料理加成被吞掉了', '💰 共體時艱｜打贏的能量、化石減半'];
  if (skill === 'tower') {
    if (eff.countered) return ['🗼 所有過失歸於個人｜人偶開始念守則……', '✦ 前面一路學到的，這次全用上了。四條守則都沒有生效'];
    const p = eff.parts || {};
    return [p.case ? '🗼 這是個案問題｜剋制加成不算' : '✦ 這是個案問題｜「同樣的事發生過很多次，這裡都有紀錄。」破解', p.always ? '🗼 我們一直都是這樣做的｜全隊戰力 −15%' : '✦ 我們一直都是這樣做的｜相遇很久的居民：「以前不是這樣的。」破解',
      p.leave ? `🗼 不適合就離開｜${name(eff.out)}被請出高塔，這場不算戰力` : '✦ 不適合就離開｜大家好感都滿了，沒有人被趕走', p.forever ? '🗼 組織永續｜羈絆加成不算' : '✦ 組織永續｜三位同系列居民站在一起，羈絆照算'];
  }
  return [];
}

// 打完一場：記進度、算化石、首勝掉信物；回傳要顯示的獎勵
// ── 系列星光糖（湘 11/27 推薦版）：只有那個系列的居民能吃；N～SR 一顆抵一顆普通糖，SSR／UR 兩顆抵一顆
export const SERIES_CANDY_MULT = { N: 1, R: 1, SR: 1, SSR: 2, UR: 2 };
export const CANDY_FIRST = 1, CANDY_FIRST_BOSS = 2; // 首勝必給
export const CANDY_CHANCE = 0.25, CANDY_CHANCE_BOSS = 0.4, CANDY_FULL_TEAM = 0.15; // 重複打贏的機率；三位都是該系列再 +15%
export const WEEKLY_CANDY = 1; // 每關本週首勝必給（不算進下面的週上限）
export const CANDY_WEEKLY_CAP = 15; // 重複打贏掉的糖，每條線每週最多（湘 12/6 從 6 放寬到 15：玩家一下就撞上限）
export const seriesCandyCount = (state, series) => Math.max(0, state.side?.candy?.[series] | 0);
// 這種系列糖現在拿得到嗎：每週輪替的線第一次開放過就算（之後會再輪到）；還沒開的先不露出，下檔的常駐線（島嶼）不算
export const seriesCandyOpen = (series, nowMs = sideClock()) => WEEKLY_ORDER.some((id, i) => SIDE_LINES[id]?.series === series && lineReady(id) && (Boolean(globalThis.__SIANG_TEST__) || weekIndex(nowMs) >= i));
export function seriesCandyCost(state, no) {
  const c = CHARACTERS[no]; const entry = state.dex?.[no]; if (!c || !entry) return 0;
  const stars = Math.min(MAX_CANDY_STARS, entry.dup || 0); const base = nextStarCost(stars);
  return base ? base * (SERIES_CANDY_MULT[c.rarity] || 1) : 0;
}
// 有好幾個系列標籤的配方居民：吃手上最多的那一種系列糖；都沒有就先寫現在拿得到的那種
export const candySeries = (state, no) => seriesTags(no).reduce((a, b) => (seriesCandyCount(state, b) > seriesCandyCount(state, a) ? b : a), seriesTags(no).find((s) => seriesCandyOpen(s)) || CHARACTERS[no]?.series);
export function feedSeriesCandy(state, no) {
  const c = CHARACTERS[no]; const cost = seriesCandyCost(state, no); if (!cost) return null;
  const side = ensureSide(state); const series = candySeries(state, no); if ((side.candy[series] | 0) < cost) return null;
  side.candy[series] -= cost; const entry = state.dex[no]; entry.dup = Math.min(MAX_CANDY_STARS, entry.dup || 0) + 1;
  return { no, cost, stars: entry.dup, left: side.candy[series], series };
}

// 週的切法跟支線輪替一樣用台灣時間（週一 00:00），不看玩家裝置的時區
export function twWeekKey(now = new Date()) {
  const d = new Date(new Date(now).getTime() + 8 * 3600e3);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}
export function recordSideRun(state, lineId, stageId, report, nos, { now = new Date(), lootHalf = false, rand = Math.random } = {}) {
  const line = SIDE_LINES[lineId]; const s = stageDef(lineId, stageId); if (!line || !s) return null;
  const prog = lineProgress(state, lineId);
  const st = (prog.stages[stageId] ||= { stars: 0, best: 0, clears: 0, tries: 0 });
  const first = report.win && !st.clears;
  // 週獎勵（湘 12/4）：支線每週重複開，每關「本週第一次打贏」給首通一半的化石＋1 顆系列糖；首通大獎還是只給一次
  const wk = twWeekKey(now); const weekly = report.win && !first && st.wk !== wk;
  if (report.win) st.wk = wk;
  st.tries += 1;
  if (report.win) { st.clears += 1; st.stars = Math.max(st.stars, report.stars | 0); if (!st.firstAt) st.firstAt = now.toISOString(); }
  if ((report.score | 0) > st.best) st.best = report.score | 0;
  const r = line.reward;
  let fossils = report.win ? (first ? (s.boss ? r.firstBoss : r.first) : weekly ? Math.ceil((s.boss ? r.firstBoss : r.first) / 2) : (s.boss ? r.repeatBoss : r.repeat)) : 0;
  let home = report.win ? homeFossils(lineId, nos) : 0;
  if (lootHalf) { fossils = Math.floor(fossils / 2); home = Math.floor(home / 2); }
  state.fossils = (state.fossils || 0) + fossils + home;
  // 常駐線：第一次打贏該將軍就拿到信物（不靠機率）
  let keepsake = null;
  if (report.win && s.keepsake && !prog.keepsakes[s.keepsake.id]) { prog.keepsakes[s.keepsake.id] = now.toISOString(); keepsake = s.keepsake; }
  // 系列糖
  let candy = 0;
  if (report.win) {
    const sd = ensureSide(state); const wk = twWeekKey(now);
    if (sd.candyWeek.week !== wk) sd.candyWeek = { week: wk, n: {} };
    if (first) candy = s.boss ? CANDY_FIRST_BOSS : CANDY_FIRST;
    else if (weekly) candy = WEEKLY_CANDY;
    else if ((sd.candyWeek.n[lineId] | 0) < CANDY_WEEKLY_CAP) {
      const full = nos.length >= 3 && nos.every((no) => hasSeries(no, line.series));
      if (rand() < (s.boss ? CANDY_CHANCE_BOSS : CANDY_CHANCE) + (full ? CANDY_FULL_TEAM : 0)) { candy = 1; sd.candyWeek.n[lineId] = (sd.candyWeek.n[lineId] | 0) + 1; }
    }
    if (candy) sd.candy[line.series] = (sd.candy[line.series] | 0) + candy;
  }
  if (lineId === 'island') { const ran = new Set(ensureSide(state).countyRan); for (const no of nos) if (MAIN_COUNTY.includes(no)) ran.add(no); state.side.countyRan = [...ran]; }
  else if (line.series) { const sd = ensureSide(state); const ran = new Set(sd.ran?.[lineId] || []); for (const no of nos) if (hasSeries(no, line.series)) ran.add(no); (sd.ran ||= {})[lineId] = [...ran]; }
  // 特殊打法成就（萬物不標價）：打贏時隊上有誰
  if (report.win && lineId === 'animals') {
    const sd = ensureSide(state); const f = new Set(sd.feats || []);
    if (stageId === 'ani-2' && nos.some((no) => ANIMAL_REPTILES.includes(no))) f.add('ani-reptile');
    if (stageId === 'ani-5' && nos.some((no) => ANIMAL_CATS.includes(no))) f.add('ani-cat');
    if (stageId === 'ani-5' && nos.some((no) => hasSeries(no, 'animals') && CHARACTERS[no]?.rarity === 'N')) f.add('ani-n');
    if (f.size) sd.feats = [...f];
  }
  // 偷走天空的人隱藏成就（皮寶劇本 V2）：打贏時隊上有誰
  if (report.win && lineId === 'weather') {
    const sd = ensureSide(state); const f = new Set(sd.feats || []);
    const wx = nos.filter((no) => hasSeries(no, 'weather'));
    const relay = { 'wea-2': '068', 'wea-3': '071', 'wea-4': '067', 'wea-5': '072' }; // 天氣接力賽：上一章救回的那位打下一章
    if (relay[stageId] && nos.includes(relay[stageId])) f.add(`wea-relay-${stageId.slice(-1)}`);
    if (new Set(wx).size >= 3) f.add('wea-forecast');
    if (stageId === 'wea-5') {
      if (nos.some((no) => WEATHER_RESCUED.includes(no))) f.add('wea-return');
      if (!wx.length) f.add('wea-noweather');
      if (line.resident && nos.includes(line.resident)) f.add('wea-date');
    }
    if (f.size) sd.feats = [...f];
  }
  // 無名親屬隱藏成就：打贏時隊上有誰
  if (report.win && lineId === 'friends') {
    const sd = ensureSide(state); const f = new Set(sd.feats || []);
    if (stageId === 'fri-1' && nos.some((no) => TI_FRIENDS.includes(no))) f.add('fri-15');
    if (stageId === 'fri-2' && nos.length >= 3 && new Set(nos.map((no) => CHARACTERS[no]?.series || no)).size === nos.length) f.add('fri-house');
    if (stageId === 'fri-3' && nos.some((no) => CHARACTERS[no]?.pair)) f.add('fri-snack');
    if (stageId === 'fri-5' && line.resident && nos.includes(line.resident)) f.add('fri-kin');
    if (f.size) sd.feats = [...f];
  }
  // 今天沒什麼：這條線記每一位出戰過的居民（EX-02「同一條路」破解用）＋隱藏成就
  if (lineId === 'daily') {
    const sd = ensureSide(state); (sd.ran ||= {}).daily = [...new Set([...(sd.ran.daily || []), ...nos])];
    if (report.win) {
      const f = new Set(sd.feats || []);
      if (stageId === 'day-3' && nos.includes('009')) f.add('day-photo');
      if (stageId === 'day-5' && line.resident && nos.includes(line.resident)) f.add('day-kin');
      if (stageId === 'day-4' && nos.length === 1) f.add('day-lazy');
      if (stageId === 'day-5' && nos.length >= 3 && nos.every((no) => ['N', 'R'].includes(CHARACTERS[no]?.rarity))) f.add('day-plain');
      if (f.size) sd.feats = [...f];
    }
  }
  const done = line.stages.every((x) => prog.stages[x.id]?.clears);
  let complete = false;
  if (done && !prog.doneAt) { prog.doneAt = now.toISOString(); complete = true; }
  // 紀念蛋跟「已通關」分開（湘 12/13）：每次打贏都檢查一次，之前漏發的會補
  const resident = report.win ? grantLineResident(state, lineId, now) : null;
  // 稱號：全線三星
  let title = null;
  if (line.title && !prog.titleAt && line.stages.every((x) => (prog.stages[x.id]?.stars | 0) >= 3)) { prog.titleAt = now.toISOString(); title = line.title; }
  return { first, weekly, fossils, home, keepsake, complete, lineName: line.name, candy, series: line.series, title, resident };
}

// 支線紀念蛋：全線通關＋信物齊、圖鑑和蛋架（含副架）都沒有她 → 發一顆，記在 residentAt（只發一次）
export function grantLineResident(state, lineId, now = new Date()) {
  const line = SIDE_LINES[lineId]; const no = line?.resident; const prog = state.side?.lines?.[lineId];
  if (!no || !prog || prog.residentAt) return null;
  if (!line.stages.every((x) => prog.stages?.[x.id]?.clears && (!x.keepsake || prog.keepsakes?.[x.keepsake.id]))) return null;
  if (!grantMemorialEgg(state, no, `side:${lineId}`, now)) return null;
  prog.residentAt = new Date(now).toISOString(); return no;
}
// 開遊戲時補發（舊存檔：通關了但當時手機時間慢、蛋沒發）
export function repairLineResidents(state, now = new Date()) {
  return Object.keys(state.side?.lines || {}).map((id) => grantLineResident(state, id, now)).filter(Boolean);
}

export const lineCleared = (state, lineId) => Boolean(state.side?.lines?.[lineId]?.doneAt);
export const keepsakeCount = (state, lineId) => Object.keys(state.side?.lines?.[lineId]?.keepsakes || {}).length;
export const hasFeat = (state, id) => Boolean(state.side?.feats?.includes(id));
export const lineRan = (state, lineId) => state.side?.ran?.[lineId] || [];
export const stageWon = (state, lineId, stageId) => Boolean(state.side?.lines?.[lineId]?.stages?.[stageId]?.clears);
