// 夏宅（異世：棲川夏氏 XS，湘 12/19 企劃，測試服骨架）的資料：人、打工、章節、家宅、擺設、相簿、前導劇情。
// 規則在 xia.js，畫面在 xia-ui.js，劇場在 xia-theater.js。故事來源：湘的故事站《第七席》（起源篇、惡人線）。
// 文案多半是暫稿（標 draft），圖全部是暫用圖：立繪先借棲川往昔 CH 童年版，背景是 assets/xia/ 的色塊圖。

export const XIA = { code: 'XS', world: '棲川夏氏', name: '夏宅', theme: '棲川市的地下世界' }; // theme＝簡介（湘 12/19）

// 家人：小湘在家等，六個哥哥照章節回家。likes＝喜歡的食材（原作最愛的菜對到遊戲食材，暫定）
export const PEOPLE = {
  xiang: { name: '小湘', short: '小湘', no: 'XS-001', art: 'assets/xia/xs-001-xiang.webp', face: 'assets/xia/xs-001-xiang-face.webp', evil: 0, likes: ['pudding'], dish: '布丁' },
  du: { name: '杜今朝', short: '大哥', no: 'XS-002', art: 'assets/xia/xs-002-du.webp', face: 'assets/xia/xs-002-du-face.webp', evil: 40, likes: ['mushroom', 'moon'], dish: '湯裡多放薑' },
  cheng: { name: '程不言', short: '二哥', no: 'XS-003', art: 'assets/xia/xs-003-cheng.webp', face: 'assets/xia/xs-003-cheng-face.webp', evil: 25, likes: ['matcha', 'milk'], dish: '醬汁不要太甜' },
  xu: { name: '徐汀云', short: '三哥', no: 'XS-004', art: 'assets/xia/xs-004-xu.webp', face: 'assets/xia/xs-004-xu-face.webp', evil: 35, likes: ['redbean', 'tangyuan'], dish: '燉到入口即化的肉' },
  you: { name: '游未遲', short: '四哥', no: 'XS-005', art: 'assets/xia/xs-005-you.webp', face: 'assets/xia/xs-005-you-face.webp', evil: 55, likes: ['caramel', 'strawberry'], dish: '糖醋排骨' },
  lin: { name: '林晏洄', short: '五哥', no: 'XS-006', art: 'assets/xia/xs-006-lin.webp', face: 'assets/xia/xs-006-lin-face.webp', evil: 35, likes: ['milk', 'cloud'], dish: '奶油燉菜' },
  jian: { name: '簡牧陽', short: '六哥', no: 'XS-007', art: 'assets/xia/xs-007-jian.webp', face: 'assets/xia/xs-007-jian-face.webp', evil: 20, likes: ['pudding', 'tangyuan'], dish: '滑嫩的蒸蛋' },
};
export const BROTHERS = ['du', 'cheng', 'xu', 'you', 'lin', 'jian'];

// 家宅四階段：portions＝每天能準備幾份晚餐（給哥哥的，小湘自己另算）
export const HOUSES = {
  1: { name: '漏風的公寓', portions: 2, bg: 'assets/xia/house-1.webp' },
  2: { name: '第一個家', portions: 3, bg: 'assets/xia/room2/house.webp' }, // 12/22 湘畫的空房間（house-2.webp 還留給前導結尾）
  3: { name: '夏氏宅邸', portions: 5, bg: 'assets/xia/room3/house.webp' }, // 12/22 湘畫的洋房空房間
  4: { name: '全員團圓', portions: 8, bg: 'assets/xia/room4/house.webp' }, // 12/22 湘畫的黑金餐廳空房間
};

export const SCENES = {
  room: 'assets/xia/bg-room.webp', casino: 'assets/xia/bg-casino.webp', gym: 'assets/xia/bg-gym.webp', market: 'assets/xia/bg-market.webp',
  alley: 'assets/xia/bg-alley.webp', clinic: 'assets/xia/bg-clinic.webp', street: 'assets/xia/bg-street.webp', books: 'assets/xia/bg-books.webp',
  table: 'assets/xia/bg-table.webp', desk: 'assets/xia/bg-desk.webp',
  // 前導（湘 12/19）：八席長桌＋八席各自的場景
  'pro-table': 'assets/xia/pro-table.webp', 'pro-du': 'assets/xia/pro-du.webp', 'pro-cheng': 'assets/xia/pro-cheng.webp', 'pro-xu': 'assets/xia/pro-xu.webp', 'pro-you': 'assets/xia/pro-you.webp',
  'pro-lin': 'assets/xia/pro-lin.webp', 'pro-jian': 'assets/xia/pro-jian.webp', 'pro-xiang': 'assets/xia/pro-xiang.webp', 'pro-wen': 'assets/xia/pro-wen.webp',
  'pro-city': 'assets/xia/map.webp', // 前導開場：棲川地圖
  'pro-home': 'assets/xia/house-2.webp', // 前導最後一幕（暫借門口鞋子圖，#348 結尾圖畫好再換）
};

// 打工：kind harsh 狠（錢多、惡值漲、可能出事）／mid 中／gentle 溫和（錢少、惡值降；小湘只能接這種）
// best＝最擅長的人（資金 ×1.5）；extra＝主遊戲副獎（湘 12/19 同意的分法）
export const KINDS = {
  harsh: { label: '狠', minutes: 180, fund: [100, 150], evil: 10, risk: true },
  mid: { label: '普通', minutes: 120, fund: [60, 90], evil: 4, risk: true },
  gentle: { label: '溫和', minutes: 60, fund: [30, 50], evil: -5, risk: false },
};
export const JOBS = {
  casino: { name: '梁九爺賭場跑腿', kind: 'harsh', best: 'du', scene: 'casino', extra: { fossils: 6 }, extraText: '化石',
    lines: ['梁九爺：「小子，茶倒好了沒？」', '{who}：「好了。」', '旁白：包廂裡的客人輸了錢，桌子翻了兩次。{who}一直站到散場。'] },
  letters: { name: '替鄰居代寫書信', kind: 'gentle', best: 'cheng', scene: 'desk', extra: { frag: 1 }, extraText: '願望蛋碎片',
    lines: ['旁白：巷尾的阿婆不識字，想寫信給在外地的兒子。', '{who}：「您說，我寫。寫錯的地方，我們再改。」'] },
  flea: { name: '跳蚤市場顧攤', kind: 'mid', best: 'xu', scene: 'market', extra: { fossils: 3 }, extraText: '化石小舖折價券（測試服先換成化石）',
    lines: ['旁白：一枝鉛筆收一塊錢，兩枝算一塊五。', '{who}：「下個星期考試，到時候會有人來買。」'] },
  gym: { name: '老拳館陪練', kind: 'harsh', best: 'you', scene: 'gym', extra: { badges: 2 }, extraText: '討伐徽章',
    lines: ['教練：「你這小子有病。」', '{who}：「明天再痛啊。」', '旁白：回家的路上，膝蓋又多了兩塊瘀青。'] },
  rumor: { name: '在巷口賣消息', kind: 'mid', best: 'lin', scene: 'alley', extra: { energy: 10, hint: true }, extraText: '骰命冒險卷＋下一顆蛋的提示（測試服先給能量＋提示）',
    lines: ['旁白：誰家的狗走丟了、誰下個月要搬走，巷子裡的事他都記在本子上。', '{who}：「這一則比較貴。知道了，你會不太開心。」'] },
  clinic: { name: '許醫師診所打雜', kind: 'gentle', best: 'jian', scene: 'clinic', extra: { energy: 15 }, extraText: '能量',
    lines: ['許醫師：「紗布要這樣摺。」', '{who}：「我記住了。四哥下次受傷可以用。」'] },
  street: { name: '菜市場幫忙收攤', kind: 'gentle', best: 'xiang', scene: 'street', extra: { energy: 5, candy: true }, extraText: '星光糖（測試服先換成能量）',
    lines: ['菜販阿姨：「拿去，碰傷的，不影響。」', '旁白：一顆蘋果被小心地塞進衣服下襬，要帶回家分。'] },
  books: { name: '舊書攤顧店', kind: 'gentle', best: 'xiang', scene: 'books', extra: { energy: 5 }, extraText: '能量',
    lines: ['舊書攤阿伯：「這個字念『湘』。」', '旁白：她把那張寫著字的紙摺好，放進口袋。'] },
};
export const JOB_ORDER = ['casino', 'letters', 'flea', 'gym', 'rumor', 'clinic', 'street', 'books'];

// 章節：cost＝要存到的夏宅資金（升級時花掉）；who＝這章回家的哥哥；house＝這章之後的家宅階段
// 第一章前導看完就開（小湘＋大哥）。劇場台詞取自原作起源篇，暫稿。
export const CHAPTERS = [
  { n: 1, title: '半顆肉包', who: 'du', cost: 0, house: 1, scene: 'alley', lines: [
    '旁白：那天下過雨，巷子裡積著水。',
    '旁白：十四歲的少年提著兩袋打烊前便宜買來的乾麵，在階梯前停了下來。',
    '小湘：「哥哥，你餓嗎？」',
    '旁白：她把手裡的半顆肉包遞了過去。',
    '杜今朝：「……妳叫什麼名字？」',
    '小湘：「湘湘。」',
    '杜今朝：「走吧。今天有麵。」',
  ] },
  { n: 2, title: '我要對你好', who: 'cheng', cost: 200, house: 1, scene: 'room', lines: [
    '旁白：程不言連續三天沒有吃晚餐。',
    '杜今朝：「有人拿走你的飯？」',
    '旁白：隔天，杜今朝端著兩份晚餐坐到他旁邊。',
    '杜今朝：「吃。」',
    '程不言：「我沒有東西可以給你。」',
    '杜今朝：「我有跟你要東西嗎？」',
    '旁白：從那天開始，他總是跟在杜今朝身後。',
    '程不言：「你對我好。我要對你好。」',
  ] },
  { n: 3, title: '第一筆沒有計算報酬的支出', who: 'xu', cost: 450, house: 2, scene: 'room', lines: [
    '旁白：徐汀云會記住每個人借走多少東西，也會拿自己的餅乾換別人的鉛筆。',
    '旁白：某天晚上，程不言發燒了，家裡的錢不夠看醫生。',
    '徐汀云：「這些夠嗎？」',
    '杜今朝：「你不是很喜歡存錢？」',
    '徐汀云：「錢以後還可以存。他又不一定可以等。」',
  ] },
  { n: 4, title: '這是我弟', who: 'you', cost: 800, house: 2, scene: 'room', lines: [
    '旁白：游未遲剛來的時候，跟所有人都打過架。',
    '旁白：杜今朝拿著兩瓶牛奶坐到樓梯間，一瓶自己喝，一瓶放在旁邊。',
    '游未遲：「你是不是想當老大？」',
    '杜今朝：「因為我也希望有人管我。」',
    '旁白：隔天，有人欺負程不言。游未遲第一個衝了過去。',
    '游未遲：「這是我弟！幹嘛？不能是我弟喔？」',
  ] },
  { n: 5, title: '你們還會跟我一起吃飯嗎', who: 'lin', cost: 1200, house: 3, scene: 'room', lines: [
    '旁白：林晏洄很乖。不管受到什麼委屈，他都說沒關係。',
    '林晏洄：「哥哥。如果我明天沒有很乖……你們還會跟我一起吃飯嗎？」',
    '杜今朝：「會。」',
    '林晏洄：「如果我做錯事情呢？」',
    '杜今朝：「也會。生氣完再吃飯。」',
    '杜今朝：「你又不是因為很乖，才是我們的弟弟。」',
  ] },
  { n: 6, title: '因為他們很容易受傷', who: 'jian', cost: 1700, house: 3, scene: 'clinic', lines: [
    '旁白：游未遲每次受傷，簡牧陽都會拿著藥跑過去。',
    '游未遲：「一點點而已！」',
    '簡牧陽：「也是流血。」',
    '杜今朝：「你以後想做什麼？」',
    '簡牧陽：「醫生。因為他們很容易受傷。」',
  ] },
  { n: 7, title: '夏湘和六個哥哥的家', who: null, cost: 2400, house: 4, scene: 'table', needAllAte: true, lines: [
    '游未遲：「我們在想家族要叫什麼名字。」',
    '小湘：「我們家不是本來就有名字嗎？」',
    '旁白：冰箱上貼著一張舊紙條，字歪歪扭扭的：夏湘和六個哥哥的家。',
    '徐汀云：「叫夏氏吧。」',
    '小湘：「所以我是老闆嗎？那老闆現在想吃布丁。」',
    '旁白：夏氏成立後的第一項內部指令，就這樣被執行了。',
  ] },
];

// 一起吃飯滿 n 次解鎖的個人故事（原作惡人線童年段落，暴力內容淡化，暫稿）
export const STORY_MEALS = 5;
export const STORIES = {
  du: { title: '桂花樹', text: '他五歲以前住在有花園的房子，媽媽在桂花樹下替他剝橘子。媽媽走了以後，他被送進城郊的育幼院。十二歲那年，他開始替梁九爺跑腿，問的第一個問題是「打他一次要多少錢，我可以慢慢存」。' },
  cheng: { title: '言而有信', text: '他家有整面牆的書，餐桌上永遠鋪著白桌巾。媽媽離開那年，他偷偷留下一本國文課本，裡面夾著一張便條，寫著媽媽原本要教學生的成語：言而有信。' },
  xu: { title: '我值多少錢', text: '他最討厭聽見媽媽深夜數錢的聲音。六歲那年，爸爸把他留在一間陌生的辦公室，說出去買個東西。他等了一整天，問那個抽菸的男人：「他欠你多少錢？我想知道我值多少錢。」' },
  you: { title: '裂開的鏡子', text: '他家浴室的鏡子裂了一道縫，照起來臉被分成兩半。他很早就學會看大人動手前的徵兆。後來在拳館被摔倒的那個下午，他第一次覺得疼痛可以是自己選的。' },
  lin: { title: '練字簿', text: '他在練國字的簿子上畫小符號：笑臉是爸爸今天心情好，雨傘是媽媽哭過，黑圈圈是家裡有東西摔壞了。他一直在猜，猜錯了就擦掉重畫。' },
  jian: { title: '消毒水的味道', text: '他五歲以前最熟悉的味道是消毒水。媽媽痛得睡不著的晚上，他去叫醒爸爸，只得到一句「又不會死」。那個冬天之後，他開始對傷口很有興趣，想知道人為什麼會痛、會痛多久。' },
};

// 擺設：化石買，擺上去常駐加成（湘 12/19：要有加成）。fx 由 xia.js 解讀
export const DECOR = {
  table: { name: '六人份的餐桌', cost: 300, fx: { bondMul: 0.1 }, fxText: '一起吃飯的羈絆 +10%', line: '旁白：大哥用第一筆像樣的收入買了這張桌子。三哥站在旁邊，一直在算它多少錢。' },
  note: { name: '冰箱上的紙條', cost: 80, fx: { calm: 10 }, fxText: '惡值高的哥哥被叫回家，比較不會頂嘴', line: '小湘：「夏湘和六個哥哥的家。」旁白：字有點歪，貼在冰箱正中間。' },
  name: { name: '小湘的畫', cost: 120, fx: { bondAll: 0.05 }, fxText: '全家羈絆 +5%', line: '旁白：小湘用蠟筆畫了七個人，大哥拿四個圖釘把它釘在牆上最顯眼的地方。' },
  shoes: { name: '門口鞋櫃', cost: 100, fx: { time: 0.1 }, fxText: '打工回家時間 −10%', line: '旁白：鞋子第一次整整齊齊放在同一扇門後面。' },
  quilt: { name: '疊在一起的兩床棉被', cost: 60, fx: { dinnerEvil: 1 }, fxText: '吃飯時惡值多降 1', line: '小湘：「大哥睡覺會打呼。」杜今朝：「我沒有。」' },
  scallion: { name: '窗台種的蔥', cost: 40, fx: { xiangFund: 0.1 }, fxText: '小湘打工資金 +10%', line: '旁白：巷子裡別人家的窗台種蔥，小湘也想要一盆。' },
  fan: { name: '舊電風扇', cost: 40, fx: { firstFund: 0.1 }, fxText: '每天第一趟打工資金 +10%', line: '旁白：轉一圈會喀一聲。夏天大家輪流搶它。' },
  osmanthus: { name: '桂花盆栽', cost: 150, owner: 'du', fx: { fundOf: ['du', 0.15] }, fxText: '杜今朝打工資金 +15%', line: '杜今朝：「我媽以前種過。湘湘，妳聞聞看。」' },
  textbook: { name: '夾著便條的國文課本', cost: 120, owner: 'cheng', fx: { frag: 1 }, fxText: '代寫書信的蛋碎片 +1', line: '旁白：便條上寫著四個字：言而有信。' },
  musicbox: { name: '有裂痕的音樂盒', cost: 200, owner: 'xu', fx: { fundAll: 0.05 }, fxText: '全家打工資金 +5%', line: '徐汀云：「這次沒有人可以拿走了。」' },
  mirror: { name: '一面沒有裂的鏡子', cost: 120, owner: 'you', fx: { evilOf: ['you', 0.2] }, fxText: '游未遲惡值上漲 −20%', line: '游未遲：「……沒裂欸。」' },
  copybook: { name: '練國字的簿子', cost: 80, owner: 'lin', fx: { odds: true }, fxText: '派人出門前先看到出事機率', line: '旁白：簿子裡畫的不是雨傘和黑圈圈了。這次是一張桌子，旁邊七個人。' },
  firstaid: { name: '急救箱', cost: 100, owner: 'jian', fx: { safe: 0.2 }, fxText: '狠的打工出事機率 −20%', line: '簡牧陽：「四哥，過來。也是流血。」' },
  // 湘 12/22 選「舊的跟著搬＋每級加新的」：house＝第幾階段家宅才買得到（文案德寶暫稿）
  chandelier: { name: '水晶吊燈', cost: 300, house: 3, fx: { bondAll: 0.05 }, fxText: '全家羈絆 +5%', line: '徐汀云：「這盞燈的錢，夠我們以前吃一整年。」杜今朝：「那就天天開著。」' },
  sofa: { name: '皮沙發', cost: 250, house: 3, fx: { dinnerEvil: 1 }, fxText: '吃飯時惡值多降 1', line: '旁白：兩床棉被終於不用疊在地上。游未遲第一個躺上去，十分鐘後就睡著了。' },
  painting: { name: '棲川港的油畫', cost: 350, house: 4, fx: { fundAll: 0.05 }, fxText: '全家打工資金 +5%', line: '林晏洄：「從三號碼頭看出去的角度。」旁白：七個人小時候在那裡搬過一整個夏天的貨。' },
  horse: { name: '壁爐上的金馬', cost: 400, house: 4, fx: { firstFund: 0.1 }, fxText: '每天第一趟打工資金 +10%', line: '游未遲：「誰買的？」徐汀云：「別人送的。」游未遲：「那可以拿來壓紙嗎？」' },
  lamp: { name: '檯燈', cost: 200, house: 4, fx: { safe: 0.1 }, fxText: '狠的打工出事機率 −10%', line: '旁白：簡牧陽晚上在這盞燈下寫病歷。小湘睡不著的時候，會搬椅子坐到他旁邊。' },
  lily: { name: '一瓶百合', cost: 150, house: 4, fx: { calm: 5 }, fxText: '叫惡值高的哥哥回家，再少頂一點嘴', line: '旁白：程不言每週一換水，換完把花瓶轉一下，讓開得最好的那朵朝著門口。' },
  puddings: { name: '布丁杯收藏架', cost: 80, owner: 'xiang', fx: { candy: true }, fxText: '小湘打工多帶回 5 能量（之後換星光糖，每天 1 次）', line: '小湘：「老闆現在想吃布丁。」' },
};
// 家宅房間裡的位置（湘 12/20 選 A 整頁房間＋C 擺設模式）：x／y＝中心點佔房間寬高的 %，w＝寬度 %；家具圖 assets/xia/decor-<id>.webp 畫好再列進 DECOR_ART
export const DECOR_SPOT = {
  name: { x: 58, y: 29, w: 14, short: '小湘的畫' }, mirror: { x: 78, y: 27, w: 10, short: '鏡子' }, scallion: { x: 21, y: 43, w: 8, short: '窗台的蔥' },
  puddings: { x: 42, y: 47, w: 12, short: '布丁架' }, firstaid: { x: 8, y: 56, w: 12, short: '急救箱' }, note: { x: 87, y: 50, w: 21, short: '冰箱紙條' },
  osmanthus: { x: 31, y: 55, w: 12, short: '桂花盆栽' }, musicbox: { x: 70, y: 49, w: 10, short: '音樂盒' }, shoes: { x: 13, y: 69, w: 25, short: '鞋櫃' },
  table: { x: 56, y: 62, w: 40, short: '六人份的餐桌' }, chandelier: { x: 40, y: 10, w: 18, short: '吊燈' }, sofa: { x: 24, y: 40, w: 24, short: '沙發' }, painting: { x: 30, y: 20, w: 12, short: '油畫' }, horse: { x: 35, y: 25, w: 12, short: '金馬' }, lamp: { x: 6, y: 40, w: 10, short: '檯燈' }, lily: { x: 12, y: 40, w: 10, short: '百合' }, fan: { x: 90, y: 68, w: 12, short: '電風扇' },
  quilt: { x: 20, y: 86, w: 27, short: '兩床棉被' }, copybook: { x: 50, y: 90, w: 16, short: '練字簿' }, textbook: { x: 76, y: 88, w: 15, short: '國文課本' },
};
// 湘 12/21 交的家具圖（兩張拼圖切開去背，原圖 xia-mansion/art-from-siang/decor/）；沒有圖的會顯示名牌
export const DECOR_ART = new Set(['table', 'note', 'name', 'shoes', 'quilt', 'scallion', 'fan', 'osmanthus', 'textbook', 'musicbox', 'mirror', 'copybook', 'firstaid', 'puddings']);
// 湘 12/21：每個家宅階段畫「空房間」＋同構圖「擺滿的房間」，德寶比對切出每樣家具一層（[左, 上, 寬, 高, 前後順序(可省，預設＝底邊)]，佔房間 %），買了就疊上去，位置跟角度都對。
// 原圖 /mnt/project-files/between-pages/xia-mansion/art-from-siang/room-lv1/；切圖做法：GrabCut＋跟空房間的差異，地上的家具邊緣羽化接地板。
// 房間圖 3:4，畫面要剛好 3:4 才對得上。沒有這份的階段照舊用 DECOR_SPOT＋單張家具圖。
export const ON_TABLE = ['musicbox', 'firstaid', 'textbook', 'copybook']; // 放在餐桌上的：要先有餐桌才看得到
export const ROOM_LAYERS = {
  // slots：擺設模式空位名牌放哪（[中心左右, 中心上下] %），故意錯開不疊在一起
  1: { dir: 'assets/xia/room1/', slots: { name: [62, 16], mirror: [86, 17], scallion: [14, 29], fan: [40, 29], osmanthus: [62, 32], puddings: [71, 45], note: [89, 56],
    shoes: [13, 50], table: [50, 84], musicbox: [34, 57], firstaid: [62, 57], textbook: [34, 69], copybook: [62, 69], quilt: [84, 88] }, layers: {
    name: [48.53, 1.17, 23.66, 15.88],
    mirror: [71.92, 3.38, 12.71, 14.85],
    scallion: [8.1, 20.93, 9.39, 13.26],
    fan: [38.95, 15.19, 18.14, 26.52],
    osmanthus: [52.21, 21.13, 14.18, 23.83],
    puddings: [61.79, 20.03, 21.09, 28.11],
    note: [80.39, 0.0, 19.61, 59.94],
    shoes: [0.0, 31.98, 27.81, 68.02, 67],
    table: [17.4, 43.02, 65.93, 53.45],
    musicbox: [30.76, 53.11, 13.08, 10.08],
    firstaid: [51.75, 56.01, 11.14, 7.94],
    textbook: [41.16, 61.19, 12.8, 7.6],
    copybook: [51.75, 60.43, 13.9, 8.84],
    quilt: [64.27, 69.96, 35.73, 29.21],
  } },
  // 12/22 Lv.2 透天厝一樓（原圖 art-from-siang/room-lv2/：full、empty、table-only）；電風扇站在桂花前面
  2: { dir: 'assets/xia/room2/', people: [[30, 45], [86, 34], [8, 20], [88, 10], [56, 63], [82, 60], [17, 40]],
    slots: { name: [56, 13], mirror: [88, 22], scallion: [16, 27], quilt: [28, 37], fan: [50, 37], osmanthus: [66, 25], puddings: [76, 36], note: [89, 52],
      shoes: [12, 52], table: [50, 88], musicbox: [36, 58], firstaid: [64, 58], textbook: [36, 70], copybook: [64, 70] }, layers: {
    name: [60.68, 2.42, 20.26, 12.91],
    mirror: [80.39, 4.49, 8.56, 10.7],
    scallion: [18.23, 15.06, 6.17, 8.08],
    fan: [52.12, 22.44, 14.0, 14.3, 38],
    osmanthus: [53.13, 13.33, 20.53, 23.27],
    puddings: [67.13, 15.61, 18.88, 22.86],
    note: [77.16, 9.67, 22.84, 40.54],
    shoes: [0.74, 32.46, 22.93, 24.72],
    quilt: [18.23, 22.86, 25.78, 17.2],
    table: [14.92, 47.03, 79.1, 51.93],
    musicbox: [40.24, 55.94, 10.31, 10.43],
    firstaid: [55.8, 58.84, 12.98, 9.39],
    textbook: [33.15, 65.61, 13.35, 8.56],
    copybook: [48.9, 67.27, 13.9, 9.05],
  } },
  // 12/22 Lv.3 洋房餐廳（room-lv3/）：桌椅用 rembg 從 C 摳出來，地毯另一層（extra，跟著餐桌出現、壓在人腳下）；棉被疊在沙發上，要先有沙發（needs）
  3: { dir: 'assets/xia/room3/', needs: { quilt: 'sofa' }, extra: { rug: { with: 'table', at: [0.0, 47.1, 100.0, 52.9, 30] } }, people: [[38, 50], [62, 50], [80, 52], [20, 46], [46, 60], [92, 10], [10, 12]],
    slots: { chandelier: [40, 9], name: [62, 13], mirror: [88, 22], scallion: [14, 27], sofa: [24, 40], quilt: [36, 28], osmanthus: [60, 25], fan: [50, 37], puddings: [76, 36],
      note: [90, 50], shoes: [12, 52], table: [50, 90], musicbox: [36, 58], firstaid: [64, 58], textbook: [36, 70], copybook: [64, 70] }, layers: {
    chandelier: [27.53, 0.0, 21.27, 13.54],
    name: [65.56, 2.0, 23.39, 14.99],
    mirror: [88.21, 5.11, 9.94, 12.43],
    scallion: [15.56, 17.89, 5.99, 8.7],
    sofa: [10.59, 21.55, 32.32, 21.13],
    quilt: [23.76, 25.76, 15.56, 10.29, 45],
    osmanthus: [51.01, 8.36, 22.38, 31.84],
    fan: [53.22, 25.69, 13.35, 13.95, 40],
    puddings: [67.31, 15.33, 22.74, 28.18],
    note: [81.77, 15.81, 18.23, 31.91],
    shoes: [0.64, 31.42, 20.63, 26.24],
    musicbox: [38.77, 54.9, 9.94, 10.36],
    firstaid: [55.8, 58.91, 13.08, 8.29],
    textbook: [30.48, 64.92, 13.72, 8.08],
    copybook: [48.62, 66.71, 14.09, 8.84],
    table: [8.56, 44.06, 88.31, 55.94, 75],
  } },
  // 12/22 Lv.4 夏氏本家大餐廳（room-lv4/）：沙發這一級畫成長凳；桌椅一樣用 rembg 從 C 摳
  4: { dir: 'assets/xia/room4/', needs: { quilt: 'sofa' }, extra: { rug: { with: 'table', at: [0.0, 53.11, 100.0, 46.89, 30] } },
    people: [[40, 48], [66, 50], [88, 38], [6, 25], [92, 12], [8, 6], [20, 47]],
    slots: { chandelier: [52, 8], name: [76, 18], mirror: [91, 24], painting: [24, 25], horse: [44, 26], osmanthus: [65, 32], scallion: [12, 35], fan: [56, 40],
      quilt: [34, 37], puddings: [79, 40], note: [90, 54], lily: [12, 46], sofa: [34, 48], lamp: [12, 57], shoes: [12, 68], table: [50, 92],
      musicbox: [38, 62], firstaid: [62, 62], textbook: [38, 74], copybook: [62, 74] }, layers: {
    chandelier: [34.99, 0.0, 31.68, 14.57],
    painting: [30.2, 2.42, 9.85, 17.68],
    horse: [27.81, 16.92, 14.83, 8.7, 27],
    lamp: [0.0, 27.56, 6.91, 12.43, 63],
    lily: [5.06, 30.04, 8.2, 9.32, 63],
    name: [66.94, 4.63, 20.72, 13.54],
    mirror: [88.49, 6.7, 8.01, 10.57],
    scallion: [15.19, 27.07, 6.08, 8.08],
    sofa: [15.1, 35.91, 25.69, 13.33],
    quilt: [20.44, 33.49, 16.11, 7.6, 50],
    osmanthus: [53.68, 15.47, 20.9, 26.24],
    fan: [53.78, 28.59, 11.51, 12.22, 43],
    puddings: [68.69, 17.27, 20.35, 27.56],
    note: [84.99, 22.31, 15.01, 27.62],
    shoes: [0.0, 37.02, 17.59, 24.93],
    musicbox: [41.9, 58.22, 8.93, 9.19],
    firstaid: [54.88, 60.91, 10.59, 6.77],
    textbook: [37.11, 68.44, 12.25, 7.46],
    copybook: [51.57, 69.27, 11.51, 7.67],
    table: [0.0, 38.33, 98.71, 61.67, 75],
  } },
};
// 有分層圖的房間，人站在地板空著的地方（[中心左右 %, 腳離底部 %]），第一個是小湘
export const ROOM_PEOPLE = [[16, 24], [66, 2], [86, 31], [33, 53], [70, 42], [12, 6], [38, 1]];
// 回家的人站的位置（x＝中心 %、b＝離底 %），照回家順序排；小湘固定第一位
export const PEOPLE_SPOT = [[34, 4], [64, 3], [86, 8], [14, 9], [50, 14], [76, 17], [26, 19]];
export const DECOR_ORDER = ['table', 'note', 'name', 'shoes', 'quilt', 'scallion', 'fan', 'osmanthus', 'textbook', 'musicbox', 'mirror', 'copybook', 'firstaid', 'puddings', 'chandelier', 'sofa', 'painting', 'horse', 'lamp', 'lily'];

// 相簿：特定組合解鎖（文案待補）
export const ALBUM = {
  firstEgg: { title: '有點脆', hint: '小湘第一次煮晚餐給四哥吃', text: '第一次煎蛋，蛋殼掉進鍋裡。四哥把整盤吃得乾乾淨淨：「嗯，有點脆。」（暫稿）' },
  pudding: { title: '布丁契約', hint: '小湘、二哥、四哥同一天一起吃飯', text: '半個布丁換四哥整理一個星期的玩具。四哥賴帳以後，二哥教她：「先收玩具，再給布丁。」（暫稿）' },
  fullTable: { title: '今晚沒有空著的椅子', hint: '全家一起吃一次晚餐', text: '（文案待補）' },
  casinoDuo: { title: '大哥和四哥的夜班', hint: '大哥和四哥同一天都去過賭場或拳館', text: '（文案待補）' },
};

// 前導（湘 12/19 原稿，按鈕「一起吃飯」）
export const PROLOGUE = {
  seats: [
    ['第一席｜杜今朝', '末席之王', '杜今朝從不介意自己在別人的宴席上坐在哪裡。\n他甚至曾經接受過主人家刻意安排的末席。\n那一晚，坐在主位的人換了三個。\n而所有重要的決議，最終都要送到長桌的另一端，等待他的首肯。\n自此，棲川市便有了一個不成文的規矩。\n宴席的主人可以決定座次。\n卻未必能決定誰是這場宴席真正的主人。', '「椅子是你們安排的。」\n「今日誰說了算，可不是。」'],
    ['第二席｜程不言', '魔鬼的契約', '在棲川市，與魔鬼交易並不可怕。\n可怕的是，魔鬼恰好精通法律。\n程不言經手的契約從未出現過對他不利的條款。\n他能讓一個家族在合法的程序中失去百年基業，也能讓一個走投無路的人，心甘情願地簽下自己的餘生。\n沒有人能指控他違反約定。\n因為他比任何人都尊重契約。\n尤其是那些由他親手擬定的契約。', '「您當然有拒絕的權利。」\n「至於拒絕的代價，我們寫在下一頁。」'],
    ['第三席｜徐汀云', '萬物有價', '徐汀云相信，世界上沒有買不到的東西。\n土地、名譽、忠誠、尊嚴。\n那些聲稱自己無價的人，不過是還沒有遇見足夠慷慨的買家。\n他曾讓一個不可一世的家族，在短短數日之內失去引以為傲的一切。\n對方甚至沒有機會與他正面交鋒。\n因為在戰爭開始以前，他就已經買下了戰場。', '「別急著拒絕。」\n「你只是還沒有聽見自己的價格。」'],
    ['第四席｜游未遲', '暴力的禮貌', '游未遲是個很有禮貌的人。\n他會替人拉開椅子，會耐心聽完對方的遺言，也會在一切結束後，仔細整理自己的袖口。\n棲川市的人很少見他真正動怒。\n更多時候，他甚至是笑著的。\n他比任何人都了解疼痛，也比任何人都清楚，人類的勇氣究竟有多麼短暫。\n有些人用語言說服世界。\n而游未遲有自己的方式。', '「怎麼哭了？」\n「原來你也會痛啊。」'],
    ['第五席｜林晏洄', '長夜無眠', '棲川市沒有真正的秘密。\n只有林晏洄暫時沒有興趣知道的事情。\n一封未曾寄出的信、一場不為人知的交易、一個人深夜裡無意說出的名字。\n所有被人遺忘的細節，都可能在某一天，成為改變整座城市的籌碼。\n他總是溫和地微笑。\n彷彿什麼都不知道。\n又彷彿什麼都知道。', '「放心，我不會告訴別人。」\n「至少，今天不會。」'],
    ['第六席｜簡牧陽', '死神的敗筆', '簡牧陽見過太多人走向死亡。\n也見過太多人為了活下去，願意付出任何代價。\n在棲川市，有些人畏懼他的能力，有些人渴求他的援手。\n他可以讓一個瀕臨崩潰的局面重新運轉，也可以冷眼看著一個注定失敗的人，耗盡最後的希望。\n他從不自詡仁慈。\n救與不救，從來都是他的選擇。', '「我不是來替死神工作的。」\n「這個人能不能死，我說了算。」'],
    ['第七席｜夏湘', '被豢養的野心', '所有人都以為，第七席是六個男人共同寵壞的妹妹。\n她有揮霍不盡的財富、無人敢觸碰的身分，以及六位足以替她收拾任何殘局的哥哥。\n人們認為她的座位來自偏愛。\n直到她親手贏下了那場所有人都認為她必輸的賭局。\n她不需要哥哥替她拉開椅子。\n她要所有曾經輕視她的人，親自起身。\n棲川市終於明白。\n六個惡人養大的孩子，怎麼可能是一隻無害的羊。', '「敬我的哥哥們。」\n「也敬夏氏的時代。」'],
    ['聞氏家主｜聞止水', '四十七日的王座', '聞止水用了四十七天，結束聞氏延續數代的權力秩序。\n那些曾經教導她服從的人，最後學會了如何向她低頭。\n那些認為她不過是一枚聯姻籌碼的人，最後連坐上談判桌的資格都沒有。\n她沒有繼承任何人的時代。\n她親手結束了它。\n從此，棲川市再也沒有人敢替聞止水決定她應該成為什麼樣的人。', '「我沒有義務適應你們的規矩。」\n「從今天開始，是你們來適應我的。」'],
  ],
  // 開場導入（湘 12/19：「在棲川的地下世界裡……」再導到第一席；德寶草稿）
  intro: [
    '棲川市的白天屬於市政廳和銀行。',
    '天黑以後，碼頭、賭場、地下拳場和診所的後門，都有人在收帳。',
    '收上來的錢、簽好的合約、查到的名字，最後都送進同一棟房子。',
    '那棟房子的餐廳裡有一張長桌，兩側擺著八張椅子。',
    '第一張椅子，在長桌的最末端。',
  ],
  ending: [
    '世人畏懼他們。\n有人稱他們為暴君，有人稱他們為魔鬼，有人耗盡一生，也只為了得到他們的一次垂青。',
    '他們擁有金錢、權力、名望。\n擁有足以撼動整座城市的力量。',
    '棲川市的人們津津樂道於他們的傳說，猜測他們的弱點，研究他們究竟是如何成為今日的模樣。\n卻鮮少有人知道——',
    '在棲川市開始畏懼他們的名字以前。\n他們不過是一群連飯都吃不起的小孩子。',
    '那時候，他們最大的野心，不是買下整座城市。\n也不是讓所有人俯首稱臣。',
    '而是有一天可以有一張足夠大的餐桌。\n有不必讓給別人的食物。\n而每個人都能平安回家。',
    '後來，那張餐桌旁多了一張椅子。\n坐在上面的人姓聞。她從來沒有挨過餓，只是在遇見他們以前，也沒有一張可以回去的餐桌。',
    '你不必教會他們如何成為好人。\n也不必抹去他們曾經犯下的錯誤。',
    '你只需要找到那個藏在惡意深處、始終沒有被滿足的願望。\n然後，向他們伸出手。',
    '「走吧。」\n「我們回家吃飯。」',
  ],
  button: '一起吃飯',
};

// 叫回家時的回話（draft）：惡值高的先頂嘴再回來
export const CALL_LINES = {
  du: { ok: '「嗯。今天有什麼？」', rude: '「我還有事……算了，湘湘煮了？那回去。」' },
  cheng: { ok: '「我把這份看完就回去。三分鐘。」', rude: '「現在不方便。……好，我知道了，我回去。」' },
  xu: { ok: '「今天的菜錢記我帳上。」', rude: '「我在算帳。……妳煮了？那帳等一下再算。」' },
  you: { ok: '「來了來了！有糖醋排骨嗎？」', rude: '「叫他們等一下啊。……靠，好啦，回去吃飯。」' },
  lin: { ok: '「我猜今天有燉菜。猜對了嗎？」', rude: '「今晚有點忙。……妳在等我？那我回去。」' },
  jian: { ok: '「我先洗手。」', rude: '「診所還有人。……我十分鐘到。」' },
};
