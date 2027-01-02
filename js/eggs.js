import { CAT_GECKO } from './cat-gecko.js';
import { traitPool } from './egg-traits.js';
import { EGG_REVAMP, WISH_EGG, CIPHER_EGG } from './egg-names.js';
// 恐龍蛋與小湘的資料表。新增蛋或角色只要在這裡加一筆，不用改其他程式。
// 圖片路徑規則見 docs/ASSET_SPEC.md：檔案放對位置就會自動取代佔位圖。

// 蛋本身只有三層；培養架是首頁的固定裝置，所有蛋共用（見 incubatorSources）
export const EGG_LAYERS = ['shell', 'glow', 'cracks'];

export const EGGS = {
  origin: {
    id: 'origin',
    name: '小湘本源蛋',
    code: 'ORIGIN-001', // 標本編號，顯示在培育槽名牌上
    warmthNeeded: 100,
    hatches: '001', // 固定孵出原味小湘
  },
  ordinary: {
    id: 'ordinary',
    name: '普通蛋',
    code: 'STD',
    warmthNeeded: 150,
    hatches: null, // 從 pool 依權重隨機孵出
    // 前期池：N 每隻 14、R 每隻 8、SR 每隻 2，合計 100。
    // No.010 星塵、No.013 琥珀是比較難抽的 SR；No.011、012、014、015 保留特殊取得，不進一般池。
    pool: {
      '001': 14, '005': 14, '007': 14, '008': 14, // N
      '002': 8, '003': 8, '004': 8, '006': 8, '009': 8, // R
      '010': 2, '013': 2, // SR
      '036': 2, '037': 2, '038': 2, '039': 2, '040': 2, '041': 2, '098': 2, // SR 摯友小湘
      '044': 8, '048': 8, '053': 8, // N 動物
      '045': 5, '046': 5, '047': 5, '050': 5, '054': 5, // R 動物
      '049': 2, '052': 2, '055': 2, // SR 動物
      '051': 0.6, '095': 1.8, '096': 1.8, '099': 0.6, // SSR 恐龍小湘；Koda、爬爬要一起調配貓爬小湘，湘 11/20 調到和 SR 一樣常見
      '108': 0.6, // SSR 摯友小湘・柴郡貓小湘（湘 11/21 歸進摯友），SSR 機率同恐龍小湘
      '109': 0.3, // UR 白虎小湘（湘 11/21 先放摯友），UR 權重同 OWNED_WEIGHT
      '110': 8, '111': 5, '112': 2, '113': 0.6, '114': 0.3, // 月見町花街五階（湘 11/21）：N／R／SR 比照動物小湘，SSR 同恐龍小湘、UR 同白虎小湘
      '115': 2, '116': 0.6, // 十五年友情・法律ㄊㄧ雙人組（湘 11/21）：SR 律師ㄊㄧ比照摯友 SR、SSR 檢察官ㄊㄧ比照柴郡貓
      '120': 0.3, // UR 法官ㄊㄧ（湘 11/27，摯友系列），比照白虎小湘
      '121': 2, // SR 摯友小湘（泱泱ver）（湘 11/27）
      // 原典・棲川往昔（湘 11/28 選普通蛋＋暗號蛋照慣例）：SR 2、SSR 0.6
      'CH-001': 0.6, 'CH-002': 0.6, 'CH-003': 2, 'CH-004': 2, 'CH-005': 2, 'CH-006': 2, 'CH-007': 2, 'CH-008': 0.6, 'CH-009': 2, 'CH-010': 2,
      '122': 5, // R 柴犬小湘（湘 11/28，動物）
      '123': 5, // R 章魚小湘（湘 11/29，動物）
      '124': 5, // R 蝦子小湘（湘 11/29，動物）
      '125': 8, // N 蘋果小湘（湘 11/29，日常）
      '126': 8, // N 葡萄小湘（湘 11/29，日常）
      '128': 5, // R 吃不到奇拿富小湘（湘 12/6，日常）
      '136': 2, '137': 2, // SR 沙發告急・棉花雪崩小湘（湘 12/9，動物；兩位調配出 138 網購小湘）
      '139': 2, // SR 洗衣機換新・小湘（湘 12/10，動物）
      '159': 2, // SR 窩沙發・小湘（湘 12/22，日常）

      '143': 2, '144': 2, // SR 珍珠貝小湘・珊瑚小湘（湘 12/14，動物）


      '145': 5, // R 青蛙小湘（湘 12/14，動物）



      '146': 5, '147': 5, // R 蜥蜴小湘・松鼠小湘（湘 12/14，動物）
      '160': 5, // R 缺黃守宮小湘（湘 12/23，動物）
      '161': 2, '162': 2, '163': 0.6, // SR 爬爬抱緊處理・SR 守宮家長會・SSR 攀那見面會（湘 12/23，週五 12/25 開）
      '164': 8, '165': 8, '166': 8, '167': 8, // N 橘子・香蕉・番茄・鳳梨小湘（湘 12/28，日常）
      '168': 2, // SR 冬眠小湘（湘 12/28，日常，週五 1/1 開）
      '169': 0.6, '170': 0.6, // SSR 頭獎・發票中獎小湘（湘 12/30，日常，週五 1/1 開）
      '172': 0.6, '173': 0.6, // SSR 榴槤・哈密瓜小湘（湘 12/31，日常，週五 1/1 開）
    },
    // 正式三層素材：assets/eggs/ordinary/{shell,glow,cracks}.webp
  },
  wish: {
    id: 'wish',
    name: WISH_EGG,
    code: 'WISH',
    warmthNeeded: 150,
    hatches: null,
    stocked: true, // 要從蛋庫取出（集滿願望印記獲得），不是隨時可選
    // 比普通蛋更容易遇到 R 與 SR：N 每隻 6、R 每隻 12、SR 每隻 8，合計 100
    pool: {
      '001': 6, '005': 6, '007': 6, '008': 6, // N
      '002': 12, '003': 12, '004': 12, '006': 12, '009': 12, // R
      '010': 8, '013': 8, // SR
      '043': 3, // SSR 戀愛小湘（聞止水ver），只在願望蛋
      '045': 6, '046': 6, '047': 6, '050': 6, '054': 6, // R 動物
      '049': 5, '052': 5, '055': 5, // SR 動物
      '051': 2, '095': 2, '096': 2, // SSR 恐龍小湘
      '122': 6, // R 柴犬小湘
      '123': 6, // R 章魚小湘
      '124': 6, // R 蝦子小湘
      '136': 5, '137': 5, // SR 沙發告急・棉花雪崩小湘（比照 SR 動物）
      '139': 5, // SR 洗衣機換新・小湘

      '143': 5, '144': 5, // SR 珍珠貝小湘・珊瑚小湘（湘 12/14，動物）


      '145': 6, // R 青蛙小湘（湘 12/14，動物）



      '146': 6, '147': 6, // R 蜥蜴小湘・松鼠小湘（湘 12/14，動物）
      '160': 6, // R 缺黃守宮小湘（湘 12/23，動物）
      '161': 5, // SR 爬爬抱緊處理・小湘（動物，比照 143、144）
    },
    // 正式三層素材：assets/eggs/wish/{shell,glow,cracks}.webp
  },
  weather: {
    id: 'weather',
    name: '天氣蛋',
    code: 'RAIN',
    warmthNeeded: 150,
    hatches: null,
    stocked: true, // 每天第一次感應到天氣時取得（需允許定位），每天最多一顆
    // 天氣的蛋：天氣小湘為主；當天的天氣與時間會讓對應的小湘更容易出現（js/weather.js 的 weatherBoosts）
    pool: {
      '003': 22, '071': 18, '068': 12, '075': 12, // R：雨傘、下雨、晴天、夕陽
      '006': 5, '004': 5, // 喜歡雨的園丁、夜貓（書頁小湘 2026-11-23 湘決定移出）
      '069': 5, '073': 5, '074': 4, '072': 3, '010': 3, // SR：起霧、大風、彩虹、下雪、星塵
      '066': 1.5, '067': 1.5, '070': 1, '065': 1, // SSR：陰天、打雷、冰雹、天氣觀測師
      '148': 1, // SSR 極光小湘（湘 12/15，天氣），比照冰雹、天氣觀測師；星光蛋下面自動加
      '149': 1, '150': 1, // SSR 月蝕小湘・日蝕小湘（湘 12/15，天氣），比照極光
      '151': 1, // SSR 熱浪小湘（湘 12/15，天氣），比照極光
      '152': 1, '153': 1, // SSR 永晝小湘・永夜小湘（湘 12/21，天氣）；154 永恆・日月共軌小湘是兩位的配方
      '156': 1, '157': 1, // SSR 寒流小湘・暴雪小湘（湘 12/21，天氣）
    },
    // 正式天氣蛋圖層：assets/eggs/weather/{shell,glow,cracks}.webp
  },
  cipher: {
    id: 'cipher',
    name: CIPHER_EGG,
    code: 'CODE',
    warmthNeeded: 100,
    hatches: null,
    stocked: true, // 湘的暗號、照片委託送的蛋
    // 湘指定角色時固定孵出該角色（存在蛋上的 character）；沒指定就從這個池子抽
    pool: {
      '001': 6, '005': 6, '007': 6, '008': 6,
      '002': 12, '003': 12, '004': 12, '006': 12, '009': 12,
      '010': 8, '013': 8,
      '036': 4, '037': 4, '038': 4, '039': 4, '040': 4, '041': 4, '082': 4, '098': 4, // SR 摯友小湘
      '044': 6, '048': 6, '053': 6, // N 動物
      '045': 8, '046': 8, '047': 8, '050': 8, '054': 8, // R 動物
      '049': 5, '052': 5, '055': 5, // SR 動物
      '051': 1.5, '095': 1.5, '096': 1.5, // SSR 恐龍小湘
      '108': 1.5, // SSR 摯友小湘・柴郡貓小湘
      '109': 0.75, // UR 白虎小湘（SSR 的一半）
      '110': 6, '111': 8, '112': 5, '113': 1.5, '114': 0.75, // 月見町花街五階
      '115': 4, '116': 1.5, // 法律ㄊㄧ雙人組
      '120': 0.75, // UR 法官ㄊㄧ
      '121': 4, // SR 摯友小湘（泱泱ver）
      // 原典・棲川往昔（湘 11/28）：SR 4、SSR 1.5
      'CH-001': 1.5, 'CH-002': 1.5, 'CH-003': 4, 'CH-004': 4, 'CH-005': 4, 'CH-006': 4, 'CH-007': 4, 'CH-008': 1.5, 'CH-009': 4, 'CH-010': 4,
      '122': 8, // R 柴犬小湘
      '123': 8, // R 章魚小湘
      '124': 8, // R 蝦子小湘
      '125': 6, // N 蘋果小湘
      '126': 6, // N 葡萄小湘
      '128': 8, // R 吃不到奇拿富小湘
      '136': 5, '137': 5, // SR 沙發告急・棉花雪崩小湘
      '139': 5, // SR 洗衣機換新・小湘
      '159': 5, // SR 窩沙發・小湘

      '143': 5, '144': 5, // SR 珍珠貝小湘・珊瑚小湘（湘 12/14，動物）


      '145': 8, // R 青蛙小湘（湘 12/14，動物）



      '146': 8, '147': 8, // R 蜥蜴小湘・松鼠小湘（湘 12/14，動物）
      '160': 8, // R 缺黃守宮小湘（湘 12/23，動物）
      '161': 5, '162': 5, '163': 1.5, // SR 爬爬抱緊處理・SR 守宮家長會・SSR 攀那見面會
      '164': 6, '165': 6, '166': 6, '167': 6, // N 橘子・香蕉・番茄・鳳梨小湘（湘 12/28，日常）
      '168': 5, // SR 冬眠小湘（湘 12/28，日常，週五 1/1 開）
      '169': 1.5, '170': 1.5, // SSR 頭獎・發票中獎小湘（湘 12/30，日常，週五 1/1 開）
      '172': 1.5, '173': 1.5, // SSR 榴槤・哈密瓜小湘（湘 12/31，日常，週五 1/1 開）
    },
    // 正式三層素材：assets/eggs/cipher/{shell,glow,cracks}.webp
  },
  keepsake: {
    id: 'keepsake',
    name: '紀念蛋',
    code: 'GIFT',
    warmthNeeded: 100,
    hatches: null,
    stocked: true, // 節日、生日、集滿縣市時收到，蛋上記著固定孵出的小湘
    // 正式紀念／節日蛋圖層：assets/eggs/keepsake/{shell,glow,cracks}.webp
  },
  date: {
    id: 'date',
    name: '約會蛋',
    code: 'DATE',
    warmthNeeded: 100,
    hatches: null,
    stocked: true, // 見面時掃描湘的約會 QR Code 取得
    pool: { '014': 20, '042': 20, '083': 20, '084': 20, '107': 20, '100': 20, '129': 20, '134': 20, '135': 20 }, // 約會小湘、蝰蝰♡、蝰蝰睡著版、換我睡著版、府城燈籠、一萬天、埔里飽食記、指尖發表會、懶惰有理（湘 11/20：機率都一樣）
    // 正式三層素材：assets/eggs/date/{shell,glow,cracks}.webp
  },
  county: {
    id: 'county',
    name: '縣市蛋',
    code: 'CITY',
    warmthNeeded: 150,
    hatches: null,
    stocked: true, // 在新縣市打卡取得，每個縣市一顆
    byCounty: true, // 固定孵出該縣市的小湘（見 rollFor）
    // 正式三層素材：assets/eggs/county/{shell,glow,cracks}.webp
  },
  // 墨痕蛋（2.0 · 湘 11/25）：墨痕江湖活動卡池。只從墨玉閣兌換（每期最多 5 顆），不進其他蛋、也不進星光蛋
  // 海棠新娘（117）、聞止水（MO-001）、杜今朝（MO-005）、簡牧陽（MO-008）只在這裡出；下卷四位做好再加
  mohen: {
    id: 'mohen',
    name: '墨痕蛋',
    code: 'MO',
    warmthNeeded: 150,
    hatches: null,
    stocked: true,
    world: 'mo',
    pool: { 'MO-001': 1, '117': 1, 'MO-005': 2, 'MO-008': 2, 'MO-003': 2, 'MO-007': 2, 'MO-004': 1, 'MO-006': 1 },
    mix: { from: 'ordinary', share: 0.3, pity: 10 }, // pity：連續 9 顆沒出活動居民，第 10 顆一定出（湘 11/25）
    // 湘 11/25：活動居民合計 30%（比例照上面），另外 70% 照普通蛋的池子出其他小湘 // 湘 11/25：SR 各 2 份、SSR 各 1 份；MO-003/004/006/007 下卷（poolFrom 11/29 12:00）才出現
    // 素材：assets/eggs/mohen/{shell,glow,cracks}.webp（還沒有，先用占位）
  },
  // 骰命蛋（湘 11/29 選「兩個都放」）：骰命之書封面八位職業卡的蛋。命運書頁第一次翻到送 1 顆、每天第一趟必給 1 顆（12/4）、之後每走完一趟 20%（js/dice.js）。
  // 八位合計 30%，另外 70% 照普通蛋池；連 9 顆沒出，第 10 顆一定出（做法跟墨痕蛋一樣）。SSR 1 份、SR 2 份。
  dice: {
    id: 'dice',
    name: '骰命蛋',
    code: 'DI',
    warmthNeeded: 150,
    hatches: null,
    stocked: true,
    world: 'di',
    pool: { 'DI-002': 1, 'DI-003': 1, 'DI-004': 1, 'DI-006': 1, 'DI-005': 2, 'DI-007': 2, 'DI-008': 2, 'DI-009': 2, 'DI-010': 3, 'DI-011': 3, 'DI-012': 3 }, // R 3 份（12/1）
    mix: { from: 'ordinary', share: 0.3, pity: 10 },
  },
  // 潮汐蛋（湘 12/10）：骰命之書 II《潮汐之下》的蛋，圖沿用骰命蛋的造型，蛋殼 12/24 換成海藍色（assets/eggs/tide），湘畫好再換。讀完一章送：每天第一章必給、之後每章 40%（js/tide.js chapterEgg）。
  // 池子＝封面八位 1926 版 MW-016～023＋霧汐鎮 NPC R 卡 MW-001～008；做法跟骰命蛋一樣：合計 30%、另外 70% 照普通蛋池、第 10 顆保底。SSR 1 份、SR 2 份、R 3 份。
  // 深海居民／ㄊㄧ（special）不在池子裡：遇到ㄊㄧ、孵化結局會送「指定居民」的潮汐蛋（gifts.eggs character）。
  tide: {
    id: 'tide',
    name: '潮汐蛋',
    code: 'MW',
    warmthNeeded: 150,
    hatches: null,
    stocked: true,
    world: 'mw',
    pool: { 'MW-018': 1, 'MW-020': 1, 'MW-021': 1, 'MW-023': 1, 'MW-016': 2, 'MW-017': 2, 'MW-019': 2, 'MW-022': 2, 'MW-001': 3, 'MW-002': 3, 'MW-003': 3, 'MW-004': 3, 'MW-005': 3, 'MW-006': 3, 'MW-007': 3, 'MW-008': 3 }, // NPC R 卡 MW-001～008 3 份（12/10，跟骰命蛋的 R 卡一樣）
    mix: { from: 'ordinary', share: 0.3, pity: 10 },
  },
  // 深海蛋（湘 12/15）：深海綺譚瓶中信。答對閱讀題，寄信人送一顆指定的深海蛋（湘 12/15：拿掉珍珠換蛋，讀到誰的信拿誰的蛋）。
  // 圖先用普通蛋染成海色（assets/eggs/ocean），之後有正式圖再換。SR 2 份、R 3 份。
  ocean: {
    id: 'ocean',
    name: '深海蛋',
    code: 'OC',
    warmthNeeded: 150,
    hatches: null,
    stocked: true,
    world: 'oc',
    pool: { 'OC-001': 2, 'OC-002': 2, 'OC-011': 2, 'OC-003': 3, 'OC-004': 3, 'OC-005': 3, 'OC-006': 3, 'OC-007': 3, 'OC-008': 3, 'OC-009': 3, 'OC-010': 3 },
  },
  // 夏宅蛋（湘 12/30）：夏宅出現過的立繪。前導＋每章結局各送 1 顆（看過的補發），之後每週第一次全家到齊吃晚餐再送 2 顆（js/xia.js grantEggs）。
  // 只出夏宅的卡：前導八席 XS-009～016（夏湘、聞止水 UR 1 份，哥哥 SSR 2 份）、第七章的七人 XS-017～023（SR 3 份）。小時候 XS-001～007 照舊從夏宅拿，不在這裡。XS-008 留給第二季、XS-024 以後留給第二季的造型。
  xia: {
    id: 'xia',
    name: '夏宅蛋',
    code: 'XS',
    warmthNeeded: 150,
    hatches: null,
    stocked: true,
    world: 'xs',
    pool: { 'XS-009': 1, 'XS-016': 1, 'XS-010': 2, 'XS-011': 2, 'XS-012': 2, 'XS-013': 2, 'XS-014': 2, 'XS-015': 2, 'XS-017': 3, 'XS-018': 3, 'XS-019': 3, 'XS-020': 3, 'XS-021': 3, 'XS-022': 3, 'XS-023': 3 },
  },
  // 權衡蛋（湘 12/1）：權衡之書七位顧問卡的蛋。每頁終局第一次翻到送 1 顆、之後每走完一趟 20%（js/qh.js）。
  // 七位合計 30%，另外 70% 照普通蛋池；連 9 顆沒出，第 10 顆一定出（跟骰命蛋一樣）。SSR 1 份、SR 2 份。
  qh: {
    id: 'qh',
    name: '權衡蛋',
    code: 'QH',
    warmthNeeded: 150,
    hatches: null,
    stocked: true,
    world: 'qh',
    pool: { 'QH-002': 1, 'QH-003': 1, 'QH-006': 1, 'QH-004': 2, 'QH-005': 2, 'QH-007': 2, 'QH-008': 2 },
    mix: { from: 'ordinary', share: 0.3, pity: 10 },
  },
  // 冬日蛋（湘 12/7）：冬日奇譚活動卡池。冬日小舖用星火兌換；冬日居民合計 50%（湘 12/28 從 30% 調高，玩家反映升星太難），另外 50% 照普通蛋池；連 9 顆沒出，第 10 顆一定出（做法跟墨痕蛋一樣）。SSR 1 份、SR 2 份、UR（NL-009）0.8 份（湘 12/7 選：冬日蛋裡極低機率；加了 NPC 後調高，30% 時約 0.7%，50% 時約 1.2%）
  nl: {
    id: 'nl',
    name: '冬日蛋',
    code: 'NL',
    warmthNeeded: 150,
    hatches: null,
    stocked: true,
    world: 'nl',
    pool: { 'NL-001': 1, 'NL-002': 1, 'NL-003': 1, 'NL-006': 1, 'NL-004': 2, 'NL-005': 2, 'NL-007': 2, 'NL-008': 2, 'NL-009': 0.8, 'NL-011': 3, 'NL-012': 3, 'NL-013': 3, 'NL-014': 3, 'NL-015': 3, 'NL-016': 3, 'NL-017': 3 }, // 湘 12/7：NPC 七位做成 R 進冬日蛋（R 3 份）
    mix: { from: 'ordinary', share: 0.5, pity: 10 },
  },
  star: {
    id: 'star',
    name: '星光蛋',
    code: 'STAR',
    warmthNeeded: 150,
    hatches: null,
    stocked: true, // 月簽到滿 28 天的獎勵（湘 11/20）：一定是 SR 以上
    pool: {}, // 下面依稀有度自動組：普通／願望／暗號／天氣蛋裡的 SR 權重 3、SSR 權重 1
    // 圖層：assets/eggs/star/（願望蛋染成金色）
  },
};

// 主架上的蛋：遇到認不得的 id（存檔比遊戲新，或那種蛋撤掉了）當普通蛋看，遊戲才打得開；存檔裡的 id 不動，更新後就認得回來
export const eggDef = (id) => EGGS[id] || EGGS.ordinary;

// 暫放架：換蛋時，已經注入能量的蛋放在這裡，進度保留
export const SHELF_MAX = 6;
export function ensureShelf(state) {
  state.shelf = (Array.isArray(state.shelf) ? state.shelf : []).filter((e) => e && EGGS[e.id] && Number.isSafeInteger(e.warmth) && e.warmth >= 0 && typeof e.since === 'string').slice(0, SHELF_MAX);
  return state.shelf;
}

export const DUPLICATE_FOSSILS = 3; // 孵到已擁有的小湘時，轉換成幾個化石碎片

// 依權重從蛋池抽一隻
export function rollHatch(egg) {
  if (egg.hatches) return egg.hatches;
  const entries = Object.entries(egg.pool);
  let r = Math.random() * entries.reduce((sum, [, w]) => sum + w, 0);
  for (const [no, w] of entries) {
    r -= w;
    if (r < 0) return no;
  }
  return entries[0][0];
}

export const DICE_OPEN = '2026-12-01T00:00:00+08:00'; // 跟 js/dice.js DICE_OPEN_AT 同一個時間
export const XIA_LOVE = false; // 夏宅第二季：湘 1/1「第二季可以上ㄌ」→ 正式服開放（true＝只有測試服）
export const XIA_EGG = false; // 湘 12/31 說「上」，正式服開了。 夏宅蛋和 XS-009～023（湘 12/30 選「第一季全收 15 張」）：true＝只有測試服；湘說「上」改成 false（跟 js/xia.js eggOn 共用這一個開關）
export const TIDE_OPEN = '2027-01-01T00:00:00+08:00'; // 跟 js/tide.js TIDE_OPEN_AT 同一個時間（湘 12/10）：潮汐之下系列 MW-016～023 這時候才在正式服出現
const CHARACTER_TABLE = {
  '001': {
    no: '001',
    name: '原味小湘',
    rarity: 'N',
    line: '「欸？你就是我的飼養員嗎？」',
    image: 'siang-001-plain', // 圖鑑立繪（12/30 重畫）；主頁走路／坐／蹲還是 siang-001-hd 那組動作圖
    series: 'daily',
  },
  // 第一批正式名單（2026-11-16 湘定案）
  '002': { no: '002', name: '草莓小湘', rarity: 'R', line: '「今天找到紅色的東西了嗎？我要最甜的那個！」', image: 'siang-002-strawberry', series: 'daily' },
  '003': { no: '003', name: '雨傘小湘', rarity: 'R', line: '「過來一點，傘都歪到你那邊了啦。」', image: 'siang-003-umbrella', series: 'weather' },
  '004': { no: '004', name: '夜貓小湘', rarity: 'R', line: '「我還沒睡……但你不准陪我熬夜喔。」', image: 'siang-004-nightowl', series: 'weather' },
  '005': { no: '005', name: '甜點小湘', rarity: 'N', line: '「只分你一口喔……好啦，兩口！」', image: 'siang-005-dessert', series: 'daily' },
  '006': { no: '006', name: '園丁小湘', rarity: 'R', line: '「花要慢慢養，喜歡的人也是。」', image: 'siang-006-gardener', series: 'daily' },
  '007': { no: '007', name: '書頁小湘', rarity: 'N', line: '「這一頁先不要翻，我還想跟你待一下。」', image: 'siang-007-bookpage', series: 'daily' },
  '008': { no: '008', name: '晴空小湘', rarity: 'N', line: '「今天的天空好漂亮！我們把它收藏起來吧。」', image: 'siang-008-clearsky', series: 'daily' },
  '009': { no: '009', name: '膠卷小湘', rarity: 'R', line: '「等一下！這張不准刪，我還沒看夠呢。」', image: 'siang-009-film', series: 'daily' },
  '010': { no: '010', name: '星塵小湘', rarity: 'SR', line: '「把手伸出來，我分你一小片宇宙。」', image: 'siang-010-stardust', series: 'weather' },
  // 011、012、014、015 為特殊取得，不進一般蛋池（013 琥珀可從普通蛋低機率抽到）
  '011': { no: '011', name: '草莓蛋糕小湘', rarity: 'SR', line: '「草莓是我的，蛋糕是你的……不對，都是我的！」', image: 'siang-011-strawberry-cake', series: 'recipe', special: true },
  '012': { no: '012', name: '雨中花園小湘', rarity: 'SSR', line: '「你看，雨停之前，我們的花已經開了。」', image: 'siang-012-rain-garden', series: 'recipe', special: true },
  '013': { no: '013', name: '琥珀小湘', rarity: 'SR', line: '「有些心事藏得太久，會變成亮晶晶的寶物。」', image: 'siang-013-amber', series: 'daily' },
  '014': { no: '014', name: '約會小湘', rarity: 'SSR', line: '「今天的回憶，我偷偷幫你存了一份喔♡」', image: 'siang-014-date', series: 'date', special: true },
  '015': { no: '015', name: '壽星小湘', rarity: 'UR', line: '「今天我最大！所以你要陪我一整天！」', image: 'siang-015-birthday', series: 'memorial', special: true },
  // 縣市小湘（台詞為德寶初稿，名稱暫定，等湘定案）：在該縣市打卡取得縣市蛋，固定孵出
  '016': { no: '016', name: '臺北市小湘', rarity: 'R', line: '「我最近在研究一個題目：為什麼一看到你就想笑？」', image: 'siang-016-taipei', series: 'county', county: '臺北市', special: true },
  '017': { no: '017', name: '新北市小湘', rarity: 'R', line: '「天燈上我只寫了一個願望，偷看的話就不靈了喔。」', image: 'siang-017-new-taipei', series: 'county', county: '新北市', special: true },
  '018': { no: '018', name: '基隆市小湘', rarity: 'R', line: '「港口的船都會回來，你也要記得回來找我。」', image: 'siang-018-keelung', series: 'county', county: '基隆市', special: true },
  '019': { no: '019', name: '桃園市小湘', rarity: 'R', line: '「飛去哪裡都好，回來的時候要第一個見我喔。」', image: 'siang-019-taoyuan', series: 'county', county: '桃園市', special: true },
  '020': { no: '020', name: '新竹市小湘', rarity: 'R', line: '「風好大！快抓緊我……順便請我喝一碗貢丸湯。」', image: 'siang-020-hsinchu-city', series: 'county', county: '新竹市', special: true },
  '021': { no: '021', name: '新竹縣小湘', rarity: 'R', line: '「擂茶要慢慢磨，柿餅要慢慢曬，喜歡你也是。」', image: 'siang-021-hsinchu-county', series: 'county', county: '新竹縣', special: true },
  '022': { no: '022', name: '苗栗縣小湘', rarity: 'R', line: '「桐花落下來的時候，要許個願才不會浪費喔。」', image: 'siang-022-miaoli', series: 'county', county: '苗栗縣', special: true },
  '023': { no: '023', name: '臺中市小湘', rarity: 'R', line: '「高美的夕陽我包下來了，太陽餅分你一半。」', image: 'siang-023-taichung', series: 'county', county: '臺中市', special: true },
  '024': { no: '024', name: '彰化縣小湘', rarity: 'R', line: '「大佛在看喔，今天要對我特別好一點。」', image: 'siang-024-changhua', series: 'county', county: '彰化縣', special: true },
  '025': { no: '025', name: '南投縣小湘', rarity: 'R', line: '「這杯茶要慢慢喝，就像日月潭邊要慢慢走。」', image: 'siang-025-nantou', series: 'county', county: '南投縣', special: true },
  '026': { no: '026', name: '雲林縣小湘', rarity: 'R', line: '「戲台上我是大俠，戲台下只想當你的小湘。」', image: 'siang-026-yunlin', series: 'county', county: '雲林縣', special: true },
  '027': { no: '027', name: '嘉義市小湘', rarity: 'R', line: '「車票買好了，從北門驛出發，終點站是你。」', image: 'siang-027-chiayi-city', series: 'county', county: '嘉義市', special: true },
  '028': { no: '028', name: '嘉義縣小湘', rarity: 'R', line: '「搭小火車上山看日出，起不來的話……我叫你。」', image: 'siang-028-chiayi-county', series: 'county', county: '嘉義縣', special: true },
  '029': { no: '029', name: '臺南市小湘', rarity: 'R', line: '「劍獅幫我顧家，你只要負責陪我吃遍臺南。」', image: 'siang-029-tainan', series: 'county', county: '臺南市', special: true },
  '030': { no: '030', name: '高雄市小湘', rarity: 'R', line: '「搭渡輪去旗津吧，海風很大，手要牽好喔。」', image: 'siang-030-kaohsiung', series: 'county', county: '高雄市', special: true },
  '031': { no: '031', name: '屏東縣小湘', rarity: 'R', line: '「剛蒸好的吉拿富，第一口要留給你。」', image: 'siang-031-pingtung', series: 'county', county: '屏東縣', special: true },
  '032': { no: '032', name: '宜蘭縣小湘', rarity: 'R', line: '「泡完溫泉來吃蔥油餅，小狐狸說牠也要一口。」', image: 'siang-032-yilan', series: 'county', county: '宜蘭縣', special: true },
  '033': { no: '033', name: '花蓮縣小湘', rarity: 'R', line: '「七星潭撿到一顆最圓的石頭，送你。晚上去逛東大門！」', image: 'siang-033-hualien', series: 'county', county: '花蓮縣', special: true },
  '034': { no: '034', name: '臺東縣小湘', rarity: 'R', line: '「我騎車載你！……騙你的，你載我。」', image: 'siang-034-taitung', series: 'county', county: '臺東縣', special: true },
  // 特別地點小湘：在縣市裡的特定地點打卡取得（地點範圍見 js/geo.js 的 SPOTS）
  '035': { no: '035', name: '綠島小湘', rarity: 'SR', line: '「燈塔幫我們看著海，你只要負責看著我就好。」', image: 'siang-035-green-island', series: 'county', county: '綠島', special: true },
  // 摯友小湘（台詞為德寶初稿）：普通蛋可開出
  '036': { no: '036', name: '摯友小湘（把拔ver）', rarity: 'SR', line: '「把拔又累到睡著了，我們小聲一點喔。」', image: 'siang-036-friend-baba', series: 'friends' },
  '037': { no: '037', name: '摯友小湘（ㄊㄧver）', rarity: 'SR', line: '「ㄊㄧ說練完再吃！十五年了，這句話我最熟。」', image: 'siang-037-friend-ti', series: 'friends' },
  '038': { no: '038', name: '摯友小湘（史蒂芬灰ver）', rarity: 'SR', line: '「史蒂芬灰在聽歌，我們一起跟著哼吧～」', image: 'siang-038-friend-steven-gray', series: 'friends' },
  '039': { no: '039', name: '摯友小湘（Sherry ver）', rarity: 'SR', line: '「Sherry 說今天的光線很好，來拍一張！」', image: 'siang-039-friend-serry', series: 'friends' },
  '040': { no: '040', name: '摯友小湘（Achio ver）', rarity: 'SR', line: '「Achio 說運動完要補充水分，你今天喝水了嗎？」', image: 'siang-040-friend-achio', series: 'friends' },
  '041': { no: '041', name: '摯友小湘（Bois ver）', rarity: 'SR', line: '「Bois 撿到一根超大的漂流木，說要送給你。」', image: 'siang-041-friend-bois', series: 'friends' },
  // 約會：約會蛋（約會 QR Code）取得
  '042': { no: '042', name: '蝰蝰♡', rarity: 'SSR', line: '「蝰蝰今天有想我嗎🥺」', image: 'siang-042-kuikui', series: 'date', special: true },
  // 特別：願望蛋可開出
  '043': { no: '043', name: '戀愛小湘（聞止水ver）', rarity: 'SSR', line: '「我老婆超漂亮❤️」', image: 'siang-043-love-wen', series: 'special' },
  // 動物小湘系列（台詞為德寶初稿）：普通蛋、願望蛋可開出
  '044': { no: '044', name: '貓咪小湘', rarity: 'N', line: '「喵～快點摸摸我的頭，不然要咬你了喔。」', image: 'siang-044-cat', series: 'animals' },
  '045': { no: '045', name: '小丑魚小湘', rarity: 'R', line: '「不管游多遠，我都找得到回家的路，因為家裡有你。」', image: 'siang-045-clownfish', series: 'animals' },
  '046': { no: '046', name: '螃蟹小湘', rarity: 'R', line: '「我會橫著走，但喜歡你這件事是直直走的！」', image: 'siang-046-crab', series: 'animals' },
  '047': { no: '047', name: '無尾熊小湘', rarity: 'R', line: '「讓我抱一下下就好……好吧，抱一整天。」', image: 'siang-047-koala', series: 'animals' },
  '048': { no: '048', name: '狗狗小湘', rarity: 'N', line: '「汪！你回來了！我等你好久好久了！」', image: 'siang-048-puppy', series: 'animals' },
  '049': { no: '049', name: '狐狸小湘', rarity: 'SR', line: '「狐狸會一直記得帶給牠溫暖的人喔。」', image: 'siang-049-fox', series: 'animals' },
  '050': { no: '050', name: '浣熊小湘', rarity: 'R', line: '「洗乾淨的點心最好吃，第一個給你！」', image: 'siang-050-raccoon', series: 'animals' },
  '051': { no: '051', name: '恐龍小湘', rarity: 'SSR', line: '「嗷嗚！我是孵化室最強的恐龍，要好好照顧我喔！」', image: 'siang-051-dino', series: 'animals' },
  '052': { no: '052', name: '守宮小湘', rarity: 'SR', line: '「我會黏在你身邊，甩都甩不掉的那種。」', image: 'siang-052-gecko', series: 'animals' },
  '053': { no: '053', name: '老鼠小湘', rarity: 'N', line: '「起司我偷偷藏了一塊，要分你一半嗎？」', image: 'siang-053-mouse', series: 'animals' },
  '054': { no: '054', name: '企鵝小湘', rarity: 'R', line: '「天氣再冷，跟你擠在一起就不冷了。」', image: 'siang-054-penguin', series: 'animals' },
  '055': { no: '055', name: '兔兔小湘', rarity: 'SR', line: '「兔兔公主駕到！今天要被寵一整天喔。」', image: 'siang-055-bunny', series: 'animals' },
  // 節日小湘：節日期間收到紀念蛋（js/holidays.js）
  '056': { no: '056', name: '情人節小湘', rarity: 'SSR', line: '「巧克力是真心的，你要好好收下喔♡」', image: 'siang-056-valentine', series: 'holiday', special: true },
  '057': { no: '057', name: '白色情人節小湘', rarity: 'SSR', line: '「上個月的心意，我加倍還給你。」', image: 'siang-057-white-day', series: 'holiday', special: true },
  '058': { no: '058', name: '聖誕小湘', rarity: 'SSR', line: '「聖誕快樂！今年最好的禮物，是遇見你。」', image: 'siang-058-christmas', series: 'holiday', special: true },
  '059': { no: '059', name: '七夕小湘', rarity: 'SSR', line: '「鵲橋搭好了，這次換我去找你。」', image: 'siang-059-qixi', series: 'holiday', special: true },
  '060': { no: '060', name: '萬聖節小湘', rarity: 'SSR', line: '「不給糖就搗蛋！……給了糖也要搗蛋。」', image: 'siang-060-halloween', series: 'holiday', special: true },
  // 集滿 19 位縣市小湘時送出
  '061': { no: '061', name: '台灣小湘', rarity: 'UR', line: "「原來那些走過的路、看過的海，還有遇見的每一個人，都在這裡呀。我們把整座島都走過一遍了。謝謝你帶我回家。」", image: 'siang-061-taiwan', series: 'county', special: true },
  // 勇者小隊：徽章兌換專屬紀念蛋，再固定孵出；不進隨機蛋池
  '062': { no: '062', name: '騎士小湘', rarity: 'SR', line: '「別怕，我會保護你的！……等一下，盾牌是不是拿反了？」', image: 'siang-062-knight', series: 'hero', special: true, badge: true },
  '063': { no: '063', name: '魔法師小湘', rarity: 'SR', line: '「站好不要動喔！這次的魔法……應該不會爆炸吧？」', image: 'siang-063-mage', series: 'hero', special: true, badge: true },
  '064': { no: '064', name: '勇者小湘', rarity: 'SSR', line: '「魔王打完了嗎？那我可以回家吃點心了吧？」', image: 'siang-064-hero', series: 'hero', special: true, badge: true },
  // 天氣小湘（2026-11-18 皮寶交付）：主要從天氣蛋孵出，當天的天氣／時間會讓對應的小湘更容易出現（js/weather.js）
  '065': { no: '065', name: '天氣觀測師', rarity: 'SSR', line: '「今天想要什麼天氣？我偷偷幫你向天空許願！」', image: 'siang-065-weather-observer', series: 'weather' },
  '066': { no: '066', name: '陰天小湘', rarity: 'SSR', line: '「今天沒有太陽也沒關係呀，我們就在這裡待久一點。」', image: 'siang-066-overcast', series: 'weather' },
  '067': { no: '067', name: '打雷小湘', rarity: 'SSR', line: '「轟隆！嚇到了嗎？嘿嘿，我有先把雷聲調小喔！」', image: 'siang-067-thunder', series: 'weather' },
  '068': { no: '068', name: '晴天小湘', rarity: 'R', line: '「太陽出來啦！今天要不要跟我出去拍漂亮的天空？」', image: 'siang-068-sunny', series: 'weather' },
  '069': { no: '069', name: '起霧小湘', rarity: 'SR', line: '「霧這麼濃，正好可以偷偷去探險。你要跟緊我喔！」', image: 'siang-069-fog', series: 'weather' },
  '070': { no: '070', name: '冰雹小湘', rarity: 'SSR', line: '「你看你看！天空掉下來的寶石！……欸，怎麼越來越大顆了？！」', image: 'siang-070-hail', series: 'weather' },
  '071': { no: '071', name: '下雨小湘', rarity: 'R', line: '「下雨了耶！我們去踩水坑好不好？」', image: 'siang-071-rain', series: 'weather' },
  '072': { no: '072', name: '下雪小湘', rarity: 'SR', line: '「你看！我堆了一個跟你一樣可愛的雪人！」', image: 'siang-072-snow', series: 'weather' },
  '073': { no: '073', name: '大風小湘', rarity: 'SR', line: '「等一下！我的帽子要飛走了啦啊啊啊！」', image: 'siang-073-windy', series: 'weather' },
  '074': { no: '074', name: '彩虹小湘', rarity: 'SR', line: '「快看！雨停之後，天空偷偷送我們禮物了！」', image: 'siang-074-rainbow', series: 'weather' },
  '075': { no: '075', name: '夕陽小湘', rarity: 'R', line: '「再等一下下，今天的天空還沒拍完呢。」', image: 'siang-075-sunset', series: 'weather' },
  // 隱藏配方第二彈（2026-11-19 湘定案、皮寶交付）：只從配方紀念蛋孵出，不進任何蛋池
  '076': { no: '076', name: '星夜書房小湘', rarity: 'SR', line: "「故事寫到這裡還沒有結束喔，明天的那一頁，要不要一起翻開？」", image: 'siang-076-starry-library', series: 'recipe', special: true },
  '077': { no: '077', name: '日落底片小湘', rarity: 'SR', line: "「等一下，太陽還沒完全下山！再借我一格底片，好不好？」", image: 'siang-077-sunset-film', series: 'recipe', special: true },
  '078': { no: '078', name: '貓咪咖啡館小湘', rarity: 'R', line: "「歡迎光臨！先說好，布丁不可以退貨，店長也不接受退摸！」", image: 'siang-078-cat-cafe', series: 'recipe', special: true },
  '079': { no: '079', name: '史前探險小湘', rarity: 'SSR', line: "「探險隊集合！今天的目標，是找到一個連地圖都還不知道的地方！」", image: 'siang-079-prehistoric-explorer', series: 'recipe', special: true },
  '080': { no: '080', name: '月光花園小湘', rarity: 'SSR', line: "「噓……月光花正在開呢。你要不要陪我等一下？」", image: 'siang-080-moonlit-garden', series: 'recipe', special: true },
  '081': { no: '081', name: '彩虹畫家小湘', rarity: 'SR', line: "「天空又沒有規定只能是藍色！今天我要畫一片草莓牛奶色的雲！」", image: 'siang-081-rainbow-painter', series: 'recipe', special: true },
  // 摯友小湘（哥哥ver）：湘 11/19 交付。歸入既有摯友系列，和 036–041 一樣從暗號蛋孵出
  '082': { no: '082', name: '摯友小湘（哥哥ver）', rarity: 'SR', line: "「嘿嘿，哥哥今天又帶好吃的來了！我是不是全世界最幸福的小湘呀？」", image: 'siang-082-bestie-brother', series: 'friends' },
  // 約會午睡三部曲（湘 11/19 交付）：083、084 從約會蛋孵出；085 是隱藏配方（083＋084 一起住）
  '083': { no: '083', name: '約會小湘・蝰蝰睡著版', rarity: 'SSR', line: "「蝰蝰又睡著了૮₍˃⤙˂₎ა ……算了，一起睡好了⋯⋯♡」", image: 'siang-hug-sleeping-horned-viper', series: 'date', special: true },
  '084': { no: '084', name: '約會小湘・換我睡著版', rarity: 'SSR', line: "「我才沒有睡著……只是眼睛休息一下……蝰蝰，你不要偷笑嘛……呼……♡」", image: 'siang-sleeping-unamused-horned-viper', series: 'date', special: true },
  '085': { no: '085', name: '約會小湘・雙雙睡著版', rarity: 'SSR', line: "「蝰蝰……我們就睡五分鐘喔……五分鐘之後……一定要起床……呼……♡」", image: 'siang-085-sleepy-together-date', series: 'recipe', special: true },
  // 開發團隊系列（湘 × 皮寶 11/19 企劃）：達成里程碑後送固定紀念蛋（js/devteam.js）
  '086': { no: '086', name: '加班皮寶', rarity: 'SSR', line: "「湘寶！這張真的最後一張！……欸等一下，我又想到新的了！！」", image: 'siang-086-overtime-pibao', series: 'devteam', special: true },
  '087': { no: '087', name: '崩潰德寶', rarity: 'SSR', line: "「……妳們又新增三隻？？？？？」", image: 'siang-087-crashing-debao', series: 'devteam', special: true },
  '088': { no: '088', name: '靈感爆發小湘', rarity: 'UR', line: "「欸欸欸欸欸！！！！我突然想到一個超棒的！！！」", image: 'siang-088-idea-overload-siang', series: 'devteam', special: true },
  // 【湘 11/19 拍板】放榜當天：考上→用暗號送 089，沒上→送 090；結果確定之後，089 和 090 兩位都放進普通蛋池（這樣大家都湊得到 091 未完待續小湘的配方）
  // 研究所小湘（湘 11/19）：湘正取研究所那天用暗號送給所有玩家；之後再放進普通蛋池。台詞與圖鑑介紹：data/characters/academic-086-dialogue.json（皮寶暫編 086，實際為 089）
  '089': { no: '089', name: '研究所小湘', rarity: 'SSR', line: "「性別不是選擇題啦！……可是論文口試好像是生存題。救命喔！！」", image: 'siang-089-grad-school', series: 'memorial', special: true },
  // 離島縣市小湘（湘 11/19 交付；台詞：data/characters/county-matsu-dialogue.json、county-penghu-dialogue.json，皮寶）：在澎湖、馬祖用「探索附近」就能拿到縣市蛋（js/geo.js 的 OFFSHORE）
  '092': { no: '092', name: '馬祖小湘', rarity: 'SR', line: "「我們家晚上的海會發光喔！……欸？！今天沒有？那、那是因為大海今天想早點睡覺啦！！」", image: 'siang-092-matsu', series: 'county', county: '連江縣', special: true },
  '093': { no: '093', name: '澎湖小湘', rarity: 'SR', line: "「澎湖的風才吹不倒我咧！！……哇啊啊啊啊！！你先抓住我啦！！！」", image: 'siang-093-penghu', series: 'county', county: '澎湖縣', special: true },
  '094': { no: '094', name: '金門小湘', rarity: 'SR', line: "「我是金門的守護小湘！！有我在，什麼都不用怕！……欸？你也會保護我喔？……那、那我就休息五分鐘好了♡」", image: 'siang-094-kinmen', series: 'county', county: '金門縣', special: true },
  // Koda 小湘（湘 11/20）：湘和她的虎斑貓 Koda（老姐姐）。動物系列；11/20 湘：Koda、爬爬都進蛋池（普通／願望／暗號蛋，SSR 機率同恐龍小湘）。台詞：docs/SIANG_095_KODA.md
  '095': { no: '095', name: 'Koda 小湘', rarity: 'SSR', line: "「Koda！！！！妳怎麼又尿我的床啦！！！！！……嗚嗚嗚可是老姐姐真的好可愛喔……」", image: 'siang-095-koda', series: 'animals' },
  // 爬爬小湘（湘 11/20）：湘和她的莉莉白睫角守宮爬爬。台詞：docs/SIANG_096_PAPA_GECKO.md
  '096': { no: '096', name: '爬爬小湘', rarity: 'SSR', line: "「爬爬！！！！你怎麼連舔自己的眼睛都那麼可愛啦！！！！！😭♡」", image: 'siang-096-papa-gecko', series: 'animals' },
  '097': { no:'097', name:CAT_GECKO.name, rarity:'SSR', line:`「${CAT_GECKO.signature}」`, image:CAT_GECKO.image, series:'recipe', special:true },
  // 摯友小湘（派派 ver，湘 11/20）：被派派約打麻將的小湘。普通蛋、暗號蛋，機率同其他摯友。台詞：docs/SIANG_098_FRIEND_PAIPAI.md
  '098': { no: '098', name: '摯友小湘（派派ver）', rarity: 'SR', line: "「派派！！！！怎麼又找我打麻將啦！！！……等一下，我換個衣服，十分鐘後到！！」", image: 'siang-098-friend-paipai', series: 'friends' },
  // 115 年九合一大選紀念（皮寶 docs/SIANG_CIVIC_ELECTION_2026.md，湘 11/20 定 SSR）：11/20–11/27 打開遊戲領紀念蛋；11/28 起放進普通蛋池
  '099': { no: '099', name: '公民小湘・115 年九合一大選版', rarity: 'SSR', line: "「不管你支持誰，都要記得了解政見、珍惜自己的選擇喔！嘿嘿，民主就是讓大家都有表達想法的機會呀♡」", image: 'siang-099-civic', series: 'holiday', special: true, poolFrom: '2026-11-28' },
  // 非酋三部曲（皮寶 docs/SIANG_UNLUCKY_TRIO.md，湘 11/20）：終身累計孵到重複 10／50／100 次自動加入收藏；No.100 先空著留給特殊小湘
  '101': { no: '101', name: '普通非酋小湘', rarity: 'SR', line: "「沒有關係！新的小湘一定就在下一顆蛋裡！！……大概吧！」", image: 'siang-101-unlucky', series: 'unlucky', special: true, dupNeed: 10 },
  '102': { no: '102', name: '中級非酋小湘', rarity: 'SSR', line: "「為什麼又是妳啦啊啊啊！！！！我明明已經有了！！！！😭」", image: 'siang-102-unluckier', series: 'unlucky', special: true, dupNeed: 50 },
  '103': { no: '103', name: '究級非酋小湘', rarity: 'UR', line: "「又重複了呀。呵呵，真是令人安心的結果。」", image: 'siang-103-unluckiest', series: 'unlucky', special: true, dupNeed: 100 },
  // No.104–106 歐皇三部曲（皮寶 docs/SIANG_LUCKY_TRIO.md，湘 11/20）：一般蛋累計孵到新面孔 10／30／50 次自動加入收藏（湘 11/21 確認門檻）
  '104': { no: '104', name: '普通歐皇小湘', rarity: 'SR', line: "「欸？！又是新的耶！！嘿嘿，我是不是很幸運呀♡」", image: 'siang-104-lucky', series: 'lucky', special: true, newNeed: 10 },
  '105': { no: '105', name: '中級歐皇小湘', rarity: 'SSR', line: "「不是吧？！又是新的？！哈哈哈哈哈哈我是不是被抽卡之神選中了！！！」", image: 'siang-105-luckier', series: 'lucky', special: true, newNeed: 30 },
  '106': { no: '106', name: '究級歐皇小湘', rarity: 'UR', line: "「欸？抽到重複不是很正常的事情嗎？……嗯？你說我抽到新的才比較正常？」", image: 'siang-106-luckiest', series: 'lucky', special: true, newNeed: 50 },
  // 府城燈籠小湘（湘 11/21 交付文案＋立繪）：約會蛋，五位機率一樣。台詞：docs/DATE_SIANG_107_FUCHENG_LANTERN.md
  '107': { no: '107', name: '府城燈籠小湘', rarity: 'SSR', line: "「欸欸！你看這盞燈籠！是我親手畫的耶！……嘿嘿，雖然畫得有一點歪，可是我把想送給你的祝福都畫進去了喔♡」", image: 'siang-107-fucheng-lantern', series: 'date', special: true },
  // 柴郡貓小湘（湘 11/21 交付文案＋立繪）：湘 11/21 改歸摯友系列，取得比照摯友小湘＝普通蛋＋暗號蛋（＋星光蛋、有花紋的蛋較容易），SSR 權重同恐龍小湘。隱身只是圖鑑與許願畫面的視覺效果（cheshire: true），不影響戰鬥數值。台詞：docs/SIANG_108_CHESHIRE.md
  '100': { no: '100', name: '一萬天小湘', rarity: 'UR', line: "「蝰蝰一直問我今天會不會回去……原來今天，是我的第一萬天呀♡」", image: 'siang-100-ten-thousand-days', series: 'memorial', special: true }, // 湘的第 10000 天：2026/11/29
  '108': { no: '108', name: '柴郡貓小湘', rarity: 'SSR', line: "「你迷路了嗎？真有趣。可是……你怎麼知道，自己原本走的那條路就是對的呢？♡」", image: 'siang-108-cheshire', series: 'friends', cheshire: true },
  // 白虎小湘（湘 11/21 交付文案＋立繪；原稿系列「四象神獸」，湘說先放摯友）：UR，普通蛋＋暗號蛋（＋星光蛋）。不加戰鬥數值。台詞：docs/SIANG_109_WHITE_TIGER.md
  '109': { no: '109', name: '白虎小湘', rarity: 'UR', line: "「本座掌管金戈與秋收，庇佑勝利與豐饒！……什麼？你問我會不會替你加油？哼！本座才不做那種事！……加、加油啦！！」", image: 'siang-109-white-tiger', series: 'friends' },
  // 月見町花街五階小湘（湘 11/21 交付文案＋立繪）：五位各自獨立收藏，普通蛋＋暗號蛋（SR 以上也進星光蛋）。台詞：docs/SIANG_110-114_TSUKIMI.md
  '110': { no: '110', name: '禿小湘', rarity: 'N', line: "「欸欸欸！！等一下！！花魁大人的東西到底要送去哪裡啦啊啊啊！！」", image: 'siang-110-kamuro', series: 'tsukimi' },
  '111': { no: '111', name: '番頭新造小湘', rarity: 'R', line: "「等一下！茶水還沒送、帳目還沒核、花魁大人的衣服還沒整理……誰把我的工作表拿走了啦？！」", image: 'siang-111-banto', series: 'tsukimi' },
  '112': { no: '112', name: '太鼓新造小湘', rarity: 'SR', line: "「咚咚咚！！今天的宴席就交給我啦！！……欸？！剛剛是不是敲錯拍子了？！」", image: 'siang-112-taiko', series: 'tsukimi' },
  '113': { no: '113', name: '振袖新造小湘', rarity: 'SSR', line: "「我會成為最出色的花魁候補。……欸？你說我已經很厲害了？……謝、謝謝你。」", image: 'siang-113-furisode', series: 'tsukimi' },
  '114': { no: '114', name: '花魁小湘', rarity: 'UR', line: "「妾身不缺仰慕之人。只是……願意真正看見妾身的人，倒是不多呢。」", image: 'siang-114-oiran', series: 'tsukimi' },
  // 十五年友情・法律ㄊㄧ雙人組（湘 11/21 交付文案＋立繪；原稿「熊貓」湘指定一律寫成「ㄊㄧ」）：摯友系列，普通蛋＋暗號蛋（＋星光蛋）。ㄊㄧ是好友不是寵物，台詞以小湘為主。台詞：docs/SIANG_115-116_LAW_TI.md
  '115': { no: '115', name: '小湘 × 律師ㄊㄧ', rarity: 'SR', line: "「異議！！！！！我才沒有偷吃啦！！！！……ㄊㄧ！！你快幫我辯護！！！」", image: 'siang-115-lawyer-ti', series: 'friends' },
  '116': { no: '116', name: '小湘 × 檢察官ㄊㄧ', rarity: 'SSR', line: "「ㄊㄧ！！！我有重大發現！！！！……欸？你說要先保全證據？好啦！！！」", image: 'siang-116-prosecutor-ti', series: 'friends' },
  // 法官ㄊㄧ（湘 11/27 交付文案＋立繪）：律師、檢察官之後的第三隻ㄊㄧ，這次是ㄊㄧ本人（沒有小湘同框）。UR 摯友系列，普通 0.3／暗號 0.75（＋星光蛋）。原稿「熊貓」一律寫「ㄊㄧ」。沒接的文案：docs/SIANG_120_JUDGE_TI.md
  '120': { no: '120', name: '法官ㄊㄧ', rarity: 'UR', line: "「法律之前人人平等，小湘的黑歷史另案審理。」", image: 'siang-120-judge-ti', series: 'friends', he: true },
  // 摯友小湘（泱泱ver）（湘 11/27 交付文案＋立繪）：甜甜的女孩子友情，Achio 是共同好友。SR 摯友系列，普通 2／暗號 4（＋星光蛋）。沒接的文案：docs/SIANG_121_FRIEND_YANGYANG.md
  '121': { no: '121', name: '摯友小湘（泱泱ver）', rarity: 'SR', line: "「世界上有很多值得收藏的東西，而認識你，是其中一件。」", image: 'siang-121-friend-yangyang', series: 'friends' },
  // 海棠新娘小湘（湘 11/25 交付文案＋立繪）：SSR，新開「花嫁」系列；普通蛋＋暗號蛋（＋星光蛋）。「嘿嘿」照湘要求只留 3 處（初見、Lv.5、隱藏最愛）。之後 2.0 會和聞止水有跨世界羈絆，這裡先不做。台詞：docs/SIANG_117_HAITANG_BRIDE.md
  '117': { no: '117', name: '海棠新娘小湘', rarity: 'SSR', line: "「今日海棠正好，春風也溫柔。……你來啦！我等你好久了！……欸？我才沒有一直看門口呢！」", image: 'siang-117-haitang-bride', series: 'bride' , world: 'mo', label: 'MO-002' }, // 湘 11/25：海棠新娘小湘歸墨痕江湖，顯示 MO-002（存檔仍用 117，不用遷移）
  // 頁間居民 2.0 第一位異世居民（湘 11/25 交付文案＋立繪）：墨痕江湖 MO-001 墨衣護衛・聞止水，SSR。文案：/mnt 專案資料夾 between-pages/wen-zhishui/copy.md
  'MO-001': { no: 'MO-001', name: '墨衣護衛・聞止水', rarity: 'SSR', line: '「站我身後。其他的，不用管。」', image: 'mo-001-wen-zhishui', series: 'mohen',
    // 原典（湘 11/25）：origin.id 相同＝同一位角色在不同世界的版本（之後的「同源居民收藏成就」用）
    origin: { id: 'wen-zhishui', world: '棲川市', role: '紀實攝影師' }, worldRole: '墨衣護衛', quote: '縱使世道更迭、姓名散落於不同書頁，有些人仍會一次又一次，走向同一個人。' },
  // 墨痕江湖上卷卡池（湘 11/25 定稿，六位 MO 男角都是「他」）。文案：docs/event-001/residents/
  'MO-005': { no: 'MO-005', name: '靖安司捕頭・杜今朝', rarity: 'SR', line: '「靖安司，杜今朝。有事報案，沒事也可以坐下喝杯茶。」', image: 'mo-005-du-jinzhao', series: 'mohen', worldRole: '靖安司捕頭', he: true },
  'MO-008': { no: 'MO-008', name: '巧匠公子・簡牧陽', rarity: 'SR', line: '「我叫簡牧陽！有什麼壞掉的，交給我！」', image: 'mo-008-jian-muyang', series: 'mohen', worldRole: '巧匠公子', he: true },
  // 墨痕江湖下卷卡池（湘 11/25 定稿）：11/29 12:00 下卷開放才出現在墨痕蛋（poolFrom）
  'MO-003': { no: 'MO-003', name: '白衣仵作・游未遲', rarity: 'SR', line: '「游未遲，仵作。放心，我今天不想上班。」', image: 'mo-003-you-weichi', series: 'mohen', worldRole: '白衣仵作', poolFrom: '2026-11-29T12:00:00+08:00', he: true },
  'MO-004': { no: 'MO-004', name: '天機閣主・徐汀云', rarity: 'SSR', line: '「天機閣，徐汀云。你想知道什麼？先說好，價錢另議。」', image: 'mo-004-xu-tingyun', series: 'mohen', worldRole: '天機閣主', poolFrom: '2026-11-29T12:00:00+08:00', he: true },
  'MO-006': { no: 'MO-006', name: '無訟先生・程不言', rarity: 'SSR', line: '「程不言，替人說話的。名字是反著取的。」', image: 'mo-006-cheng-buyan', series: 'mohen', worldRole: '無訟先生', poolFrom: '2026-11-29T12:00:00+08:00', he: true },
  'MO-007': { no: 'MO-007', name: '山野隱士・林晏洄', rarity: 'SR', line: '「林晏洄。山裡住慣了，說話慢，你別急。」', image: 'mo-007-lin-yanhui', series: 'mohen', worldRole: '山野隱士', poolFrom: '2026-11-29T12:00:00+08:00', he: true },
  // 頁邊江湖三寶（湘 11/26 定稿，活動限定隱藏收藏，不進任何蛋池；墨點／修門／研究室配方送紀念蛋（js/studio-jh.js）。原稿 docs/event-001/residents/MO-009-011-studio.md）
  'MO-009': { no: 'MO-009', name: '江湖百曉・皮寶', rarity: 'SSR', line: '「我只是稍微潤飾了一下事實！真的！」', image: 'mo-009-jianghu-pibao', series: 'studio', worldRole: '江湖百曉', quote: '天下秘聞三千卷，十卷有九卷是自己寫的。', special: true },
  'MO-010': { no: 'MO-010', name: '千機巧匠・德寶', rarity: 'SSR', line: '「可以做。但今日的內力已經用完了。」', image: 'mo-010-qianji-debao', series: 'studio', worldRole: '千機巧匠', quote: '可解天下千重機關，唯獨解不完掌櫃的需求。', special: true },
  'MO-011': { no: 'MO-011', name: '頁邊教主・湘寶', rarity: 'UR', line: '「寶寶！我突然有個小小的想法！」', image: 'mo-011-margin-chief', series: 'studio', worldRole: '頁邊教主', quote: '天下萬物皆可創造，唯獨待辦清單不可消滅。', special: true },
  // 此生護卿（湘 11/26 選 B、自己畫立繪）：海棠新娘小湘（117／MO-002）＋墨衣護衛・聞止水 的研究室配方雙人卡，不進任何蛋池。原稿 docs/event-001/residents/MO-012-cisheng-huqing.md
  'MO-012': { no: 'MO-012', name: '此生護卿・湘與止水', rarity: 'UR', line: '止水：「站我身後。」小湘：「不要，我要站妳旁邊！」', image: 'mo-012-cisheng-huqing', series: 'mohen', pron: '她們', worldRole: '此生護卿', quote: '不渡厄，不換命，妳情我願。' },
  // 再接再厲小湘（原名落榜小湘，11/19 玩家許願改名）：湘研究所沒上時用暗號送給大家（考上就送 089 研究所小湘）。台詞：data/characters/academic-087-dialogue.json（皮寶暫編 087，實際 090）
  // 島嶼守望・小湘（湘 11/27 畫）：系列支線「島嶼不歸檔」五關全通的獎勵，不進任何蛋池。文案暫稿（德寶），皮寶可改。
  '118': { no: '118', name: '島嶼守望・小湘', rarity: 'SSR', line: '「這裡不是誰遺失的一頁。這裡是我們自己寫成的故事。」', image: 'siang-118-island-watch', series: 'county', sidePreview: '2026-12-05T12:00:00+08:00' },
  '119': { no: '119', name: '萬物共生・小湘', rarity: 'SSR', line: '「你不必可愛、不必聽話，也不必為誰帶來快樂。能夠好好活著，就已經很好了。」', image: 'siang-119-all-life', series: 'animals', sidePreview: '2026-12-14T00:00:00+08:00' },
  // 原典・棲川往昔「尚未長大的我們」（湘 11/28，皮寶文案、湘交立繪）：棲川市大家 7～10 歲的樣子。origin.id 跟墨痕江湖的大人版同一個（同源居民）。
  // 稀有度照文案：聞止水／徐汀云／小小湘 SSR，其他 SR。小泰毅、小皓佑照湘規定顯示成小ㄊㄧ、小ㄅㄅ。
  'CH-001': { no: 'CH-001', name: '小小觀察者・聞止水', rarity: 'SSR', line: "「……你可以站在那裡嗎？今天的光很好。」", image: 'ch-001-wen-zhishui', series: 'qichuan', origin: { id: 'wen-zhishui', world: '棲川市', role: '紀實攝影師' }, worldRole: '8 歲・小小觀察者' },
  'CH-002': { no: 'CH-002', name: '無盡提問者・徐汀云', rarity: 'SSR', line: "「你好。我可以先問你三個問題嗎？」", image: 'ch-002-xu-tingyun', series: 'qichuan', origin: { id: 'xu-tingyun', world: '棲川市', role: '犯罪與人類行為學者' }, worldRole: '9 歲・無盡提問者', he: true },
  'CH-003': { no: 'CH-003', name: '庭院研究員・游未遲', rarity: 'SR', line: "「你擋到我的陽光了……算了，剛好可以乘涼。」", image: 'ch-003-you-weichi', series: 'qichuan', origin: { id: 'you-weichi', world: '棲川市', role: '法醫' }, worldRole: '8 歲・庭院研究員', he: true },
  'CH-004': { no: 'CH-004', name: '巷口小隊長・杜今朝', rarity: 'SR', line: "「我是這裡的巡邏隊長！有什麼事情都可以來找我。」", image: 'ch-004-du-jinzhao', series: 'qichuan', origin: { id: 'du-jinzhao', world: '棲川市', role: '刑警' }, worldRole: '10 歲・巷口小隊長', he: true },
  'CH-005': { no: 'CH-005', name: '規則辯護人・程不言', rarity: 'SR', line: "「你好。先說好，遊戲規則不能玩到一半才改喔。」", image: 'ch-005-cheng-buyan', series: 'qichuan', origin: { id: 'cheng-buyan', world: '棲川市', role: '刑事辯護律師' }, worldRole: '9 歲・規則辯護人', he: true },
  'CH-006': { no: 'CH-006', name: '種子收藏家・林晏洄', rarity: 'SR', line: "「你看！這是我昨天種下去的種子。要一起等它長大嗎？」", image: 'ch-006-lin-yanhui', series: 'qichuan', origin: { id: 'lin-yanhui', world: '棲川市', role: '環境顧問' }, worldRole: '8 歲・種子收藏家', he: true },
  'CH-007': { no: 'CH-007', name: '陽光小狗・簡牧陽', rarity: 'SR', line: "「你好呀！你叫什麼名字？我們可以當好朋友嗎？」", image: 'ch-007-jian-muyang', series: 'qichuan', origin: { id: 'jian-muyang', world: '棲川市', role: '空間設計師' }, worldRole: '7 歲・陽光小狗', he: true },
  'CH-008': { no: 'CH-008', name: '白日夢收藏家・小小湘', rarity: 'SSR', line: "「欸欸！你要不要來我的世界玩？我剛剛才畫好的！」", image: 'ch-008-xiang', series: 'qichuan', origin: { id: 'xiang', world: '棲川市', role: '創造世界的人' }, worldRole: '7 歲・白日夢收藏家' },
  'CH-009': { no: 'CH-009', name: '口袋補給員・小ㄊㄧ', rarity: 'SR', line: "「……你好。你要吃餅乾嗎？我有多帶。」", image: 'ch-009-ti', series: 'qichuan', origin: { id: 'ti', world: '棲川市', role: '公務員' }, worldRole: '8 歲・口袋補給員', he: true },
  'CH-010': { no: 'CH-010', name: '今日計畫長・小ㄅㄅ', rarity: 'SR', line: "「你好呀！你今天有空嗎？我看看能不能把你排進遊戲時間。」", image: 'ch-010-bb', series: 'qichuan', origin: { id: 'bb', world: '棲川市', role: '生物老師' }, worldRole: '8 歲・今日計畫長', he: true },
  // 原典・貓貓系列（湘 12/3，全員 R，德寶寫文案）：CH-011～018，棲川市成年版＋各自的貓。沒接的文案在 docs/SIANG_CH_CATS.md
  'CH-011': { no: 'CH-011', name: '草叢裡的模特兒・聞止水', rarity: 'R', line: "「別動。……不是說你，是說牠。」", image: 'ch-011-wen-zhishui-cat', series: 'cats', origin: { id: 'wen-zhishui', world: '棲川市', role: '紀實攝影師' }, worldRole: '棲川市・草叢與虎斑貓', cat: '麥穗（虎斑貓）' },
  'CH-012': { no: 'CH-012', name: '被貓審稿的學者・徐汀云', rarity: 'R', line: "「這一段的論證有漏洞。……不是我說的，是牠的爪子說的。」", image: 'ch-012-xu-tingyun-cat', series: 'cats', origin: { id: 'xu-tingyun', world: '棲川市', role: '犯罪與人類行為學者' }, worldRole: '棲川市・書桌與灰貓', cat: '註腳（灰色短毛貓）', he: true },
  'CH-013': { no: 'CH-013', name: '值班室的白貓・游未遲', rarity: 'R', line: "「別吵，牠在睡。……我也想睡。」", image: 'ch-013-you-weichi-cat', series: 'cats', origin: { id: 'you-weichi', world: '棲川市', role: '法醫' }, worldRole: '棲川市・推車與白貓', cat: '紗布（白貓）', he: true },
  'CH-014': { no: 'CH-014', name: '警局門口的黑貓・杜今朝', rarity: 'R', line: "「別看牠這樣，牠是我最可靠的線民。」", image: 'ch-014-du-jinzhao-cat', series: 'cats', origin: { id: 'du-jinzhao', world: '棲川市', role: '刑警' }, worldRole: '棲川市・警局台階與黑貓', cat: '線民（黑貓）', he: true },
  'CH-015': { no: 'CH-015', name: '當事人是隻貓・程不言', rarity: 'R', line: "「我的當事人主張，那個罐頭本來就是牠的。」", image: 'ch-015-cheng-buyan-cat', series: 'cats', origin: { id: 'cheng-buyan', world: '棲川市', role: '刑事辯護律師' }, worldRole: '棲川市・法院台階與賓士貓', cat: '當事人（賓士貓）', he: true },
  'CH-016': { no: 'CH-016', name: '玳瑁與小盆景・林晏洄', rarity: 'R', line: "「你看，牠的花色像不像秋天的森林？」", image: 'ch-016-lin-yanhui-cat', series: 'cats', origin: { id: 'lin-yanhui', world: '棲川市', role: '環境顧問' }, worldRole: '棲川市・石板路與玳瑁貓', cat: '苔蘚（玳瑁貓）', he: true },
  'CH-017': { no: 'CH-017', name: '翻肚橘貓・簡牧陽', rarity: 'R', line: "「你看你看！牠翻肚了！牠超喜歡我的對不對！」", image: 'ch-017-jian-muyang-cat', series: 'cats', origin: { id: 'jian-muyang', world: '棲川市', role: '空間設計師' }, worldRole: '棲川市・街角與橘貓', cat: '地瓜（橘貓）', he: true },
  'CH-018': { no: 'CH-018', name: '貓咪吐彩虹事件・小湘', rarity: 'R', line: "「欸欸欸！Koda你是不是又偷吃彩虹果凍了！」", image: 'ch-018-xiang-cat', series: 'cats', origin: { id: 'xiang', world: '棲川市', role: '創造世界的人' }, worldRole: '棲川市・小床與虎斑貓', cat: 'Koda（虎斑貓）' },
  // 原典・棲川市 生日紀念（湘 12/3 交卡面）：大人汀云的生日卡。12/3～12/7 限時進普通蛋／暗號蛋（poolFrom～poolUntil），明年生日再加一段
  'CH-019': { no: 'CH-019', name: '十二月的壽星・徐汀云', rarity: 'SSR', line: "「這張卡片我會收好。至於收在哪裡——不在今天的回答範圍內。」", image: 'ch-019-xu-tingyun-birthday', series: 'chbday', origin: { id: 'xu-tingyun', world: '棲川市', role: '犯罪與人類行為學者' }, worldRole: '十二月三日・生日', he: true, poolFrom: '2026-12-03T00:00:00+08:00', poolUntil: '2026-12-08T00:00:00+08:00', limitedBoost: 3 }, // limitedBoost：湘 12/4 選 A+；湘 12/3 17:31 說「上」：正式服
  // 原典・城市漫遊系列 Urban Journey（湘 12/7：原表全部降一級，德寶分 R／SR、寫文案）：CH-020～027 進普通蛋＋暗號蛋（SR 自動進星光蛋）；CH-028 雙人卡只從研究室配方（CH-020＋CH-027）來。沒接的文案在 docs/SIANG_CH_URBAN.md
  'CH-020': { no: 'CH-020', name: '專屬副駕・聞止水', rarity: 'SR', line: "「副駕有人了。……後座的話，我可以順路載你。」", image: 'ch-020-urban-wen-zhishui', series: 'urban', origin: {id: "wen-zhishui",world: "棲川市",role: "紀實攝影師"}, worldRole: '敞篷車・駕駛座', ride: '敞篷車・駕駛座' },
  'CH-021': { no: 'CH-021', name: '末班之前・徐汀云', rarity: 'SR', line: "「末班車還有四十分鐘。足夠讀完一章，也足夠……等你。」", image: 'ch-021-urban-xu-tingyun', series: 'urban', origin: {id: "xu-tingyun",world: "棲川市",role: "犯罪與人類行為學者"}, worldRole: '末班捷運・末班車', ride: '末班捷運・末節車廂', he: true },
  'CH-022': { no: 'CH-022', name: '夜色兜風・游未遲', rarity: 'R', line: "「上來嗎？……備用的安全帽在後座，一直都在。」", image: 'ch-022-urban-you-weichi', series: 'urban', origin: {id: "you-weichi",world: "棲川市",role: "法醫"}, worldRole: '深紅重機・河堤', ride: '深紅重機・河堤', he: true },
  'CH-023': { no: 'CH-023', name: '雨夜赴約・杜今朝', rarity: 'SR', line: "「雨下得有點大。……沒關係，傘在我這裡，你不會淋到。」", image: 'ch-023-urban-du-jinzhao', series: 'urban', origin: {id: "du-jinzhao",world: "棲川市",role: "刑警"}, worldRole: '黑色轎車・雨夜', ride: '黑色轎車・雨夜', he: true },
  'CH-024': { no: 'CH-024', name: '夜行無聲・程不言', rarity: 'R', line: "「我在法庭上說了一整天的話。現在……可以只陪你安靜一下嗎？」", image: 'ch-024-urban-cheng-buyan', series: 'urban', origin: {id: "cheng-buyan",world: "棲川市",role: "刑事辯護律師"}, worldRole: '深夜計程車', ride: '深夜計程車', he: true },
  'CH-025': { no: 'CH-025', name: '沿河慢行・林晏洄', rarity: 'R', line: "「騎慢一點，才看得到路邊的花開了。……你要坐後面嗎？」", image: 'ch-025-urban-lin-yanhui', series: 'urban', origin: {id: "lin-yanhui",world: "棲川市",role: "環境顧問"}, worldRole: '淡綠自行車', ride: '淡綠自行車', he: true },
  'CH-026': { no: 'CH-026', name: '城市快遞・簡牧陽', rarity: 'R', line: "「叮咚！簡牧陽快遞到！今天的包裹是——熱騰騰的麵包和我！」", image: 'ch-026-urban-jian-muyang', series: 'urban', origin: {id: "jian-muyang",world: "棲川市",role: "空間設計師"}, worldRole: '復古偉士牌', ride: '復古偉士牌', he: true },
  'CH-027': { no: 'CH-027', name: '專屬乘客・小湘', rarity: 'SR', line: "「這個位置是我的！水水說的，終身有效！」", image: 'ch-027-urban-xiang', series: 'urban', origin: {id: "xiang",world: "棲川市",role: "創造世界的人"}, worldRole: '敞篷車・副駕', ride: '敞篷車・副駕' },
  'CH-028': { no: 'CH-028', name: '有妳的方向・小湘', rarity: 'SSR', line: "小湘：「水水，我們要開去哪裡？」止水：「妳想去的地方。」", image: 'ch-028-urban-together', series: 'urban', origin: {id: "xiang",world: "棲川市",role: "創造世界的人／紀實攝影師"}, worldRole: '敞篷車・兩個人', ride: '敞篷車・兩個人', quote: '每一位居民，都有自己抵達幸福的方式。' },
  // 異世・冬日奇譚 冬日限定居民（湘 12/7 立繪、皮寶文案）：NL-001～009 只從冬日蛋出（冬日小舖 80 星火；UR NL-009 極低機率）
  "NL-001": { no: "NL-001", name: "臨時聖誕代理人・小湘", rarity: "SSR", line: "「我真的沒有應徵這份工作。」", image: "nl-001-acting-santa-xiang", series: "noel", origin: {"id": "xiang", "world": "棲川市", "role": "創造世界的人"}, worldRole: "諾耶爾・臨時聖誕代理人" },
  "NL-002": { no: "NL-002", name: "冬夜紀錄者・聞止水", rarity: "SSR", line: "「今年，也替聖誕老人拍一張照片吧。」", image: "nl-002-winter-chronicler-wen-zhishui", series: "noel", origin: {"id": "wen-zhishui", "world": "棲川市", "role": "紀實攝影師"}, worldRole: "諾耶爾・冬夜紀錄者" },
  "NL-003": { no: "NL-003", name: "星火審計官・徐汀云", rarity: "SSR", line: "「消失的不是願望，是回應。」", image: "nl-003-starlight-auditor-xu-tingyun", series: "noel", origin: {"id": "xu-tingyun", "world": "棲川市", "role": "犯罪與人類行為學者"}, worldRole: "諾耶爾・星火審計官", he: true },
  "NL-004": { no: "NL-004", name: "迷途送信人・游未遲", rarity: "SR", line: "「地址寫錯了？那就親自去找。」", image: "nl-004-wayward-messenger-you-weichi", series: "noel", origin: {"id": "you-weichi", "world": "棲川市", "role": "法醫"}, worldRole: "諾耶爾・迷途送信人", he: true },
  "NL-005": { no: "NL-005", name: "冬夜守護者・杜今朝", rarity: "SR", line: "「先進屋取暖，其他事情等一下再說。」", image: "nl-005-winter-guardian-du-jinzhao", series: "noel", origin: {"id": "du-jinzhao", "world": "棲川市", "role": "刑警"}, worldRole: "諾耶爾・冬夜守護者", he: true },
  "NL-006": { no: "NL-006", name: "馴鹿工會特聘顧問・程不言", rarity: "SSR", line: "「請問，貴局的加班費是如何計算的？」", image: "nl-006-union-counsel-cheng-buyan", series: "noel", origin: {"id": "cheng-buyan", "world": "棲川市", "role": "刑事辯護律師"}, worldRole: "諾耶爾・馴鹿工會特聘顧問", he: true },
  "NL-007": { no: "NL-007", name: "馴鹿照護員・林晏洄", rarity: "SR", line: "「今天不用飛了，好好休息吧。」", image: "nl-007-reindeer-keeper-lin-yanhui", series: "noel", origin: {"id": "lin-yanhui", "world": "棲川市", "role": "環境顧問"}, worldRole: "諾耶爾・馴鹿照護員", he: true },
  "NL-008": { no: "NL-008", name: "奇蹟維修師・簡牧陽", rarity: "SR", line: "「我只是按了一下，誰知道它會下薑餅雨。」", image: "nl-008-miracle-mechanic-jian-muyang", series: "noel", origin: {"id": "jian-muyang", "world": "棲川市", "role": "空間設計師"}, worldRole: "諾耶爾・奇蹟維修師", he: true },
  "NL-009": { no: "NL-009", name: "奇蹟之外・小湘", rarity: "UR", line: "「今年的奇蹟已經夠多了。剩下的時間，留給我們自己吧。」", image: "nl-009-miracles-can-wait", series: "noel", origin: {"id": "xiang", "world": "棲川市", "role": "創造世界的人"}, worldRole: "諾耶爾・退休的代理局長", quote: "今年的奇蹟已經夠多了。剩下的時間，留給我們自己吧。" },
  "NL-010": { no: "NL-010", name: "逃跑的聖誕老人・小湘", rarity: "SR", line: "「聖誕快樂！！禮物在雪橇上，離職信在辦公桌上，我在逃跑的路上！！」", image: "nl-010-runaway-santa-xiang", series: "noel", origin: {"id": "xiang", "world": "棲川市", "role": "創造世界的人"}, worldRole: "諾耶爾・逃亡中的聖誕老人", quote: "全世界都在等聖誕老人送來禮物，聖誕老人偷偷許了一個願望：希望有人等她回家。" },
  "NL-011": { no: "NL-011", name: "退休的聖誕老人・艾爾文", rarity: "R", line: "「辭職信寫了三百年。今天終於可以只喝一杯熱茶。」", image: "nl-011-elvin-retired", series: "noel", worldRole: "諾耶爾・第一百零七任聖誕老人（已退休）", he: true, npc: true },
  "NL-012": { no: "NL-012", name: "值班最後一夜・第一百零七任", rarity: "R", line: "「名單核對完了。……還有三百封信沒回。」", image: "nl-012-santa-107-onduty", series: "noel", worldRole: "諾耶爾・第一百零七任聖誕老人（在職）", he: true, npc: true },
  "NL-013": { no: "NL-013", name: "無名雪人・小冬", rarity: "R", line: "「我可以待在冰箱裡嗎？裡面有布丁。」", image: "nl-013-snowman-xiaodong", series: "noel", worldRole: "諾耶爾・管理局的雪人", pron: "它", npc: true },
  "NL-014": { no: "NL-014", name: "收願員", rarity: "R", line: "「您好，請問您有意願擔任聖誕老人嗎？」", image: "nl-014-wish-clerk", series: "noel", worldRole: "諾耶爾・聖誕管理局收願員", he: true, npc: true },
  "NL-015": { no: "NL-015", name: "工會理事長・魯道夫", rarity: "R", line: "「團體協約第四十七頁，請您再看一次。」", image: "nl-015-rudolph", series: "noel", worldRole: "諾耶爾・馴鹿工會理事長", he: true, npc: true },
  "NL-016": { no: "NL-016", name: "退休的橘貓", rarity: "R", line: "「喵。」（翻譯：這是我的毯子。）", image: "nl-016-orange-cat", series: "noel", worldRole: "諾耶爾・艾爾文家的貓", pron: "牠", npc: true },
  "NL-017": { no: "NL-017", name: "薑餅小助手", rarity: "R", line: "「我是被修好的！雖然本來沒有壞！」", image: "nl-017-gingerbread", series: "noel", worldRole: "諾耶爾・奇蹟製造部（意外）", pron: "它", npc: true },
  // 柴犬小湘（湘 11/28 交付文案＋立繪）：R 動物小湘，日常動物造型、不綁童年系列。普通 5／願望 6／暗號 8（比照 R 動物）。沒接的文案：docs/SIANG_122_SHIBA.md
  '122': { no: '122', name: '柴犬小湘', rarity: 'R', line: '「恭喜你獲得一隻超級可愛的小柴犬！不接受退貨喔♡」', image: 'siang-122-shiba', series: 'animals' },
  // 章魚小湘（湘 11/29 交付文案＋立繪）：R 動物小湘，海洋系、黏人。普通 5／願望 6／暗號 8。卡片台詞用湘最喜歡的「三顆心臟都在想你」。沒接的文案：docs/SIANG_123_OCTOPUS.md
  '123': { no: '123', name: '章魚小湘', rarity: 'R', line: '「你去哪裡了嘛……三顆心臟都在想你。」', image: 'siang-123-octopus', series: 'animals' },
  // 蝦子小湘（湘 11/29 交付文案＋立繪）：R 動物小湘，單純可愛、無厘頭的日常路線。普通 5／願望 6／暗號 8。卡片台詞用專屬角色標語。沒接的文案：docs/SIANG_124_SHRIMP.md
  '124': { no: '124', name: '蝦子小湘', rarity: 'R', line: '「人生偶爾需要一點蝦鬧，畢竟不是每一天都要活得很有道理。」', image: 'siang-124-shrimp', series: 'animals' },
  // 蘋果小湘（湘 11/29 交付文案＋立繪）：N 日常系列，短短甜甜的篇幅（湘：N 卡文本量比較少）。普通 8／暗號 6。沒接的文案：docs/SIANG_125_APPLE.md
  '125': { no: '125', name: '蘋果小湘', rarity: 'N', line: '「咚！一顆小湘從蘋果樹上掉下來啦！」', image: 'siang-125-apple', series: 'daily' },
  // 葡萄小湘（湘 11/29 交付文案＋立繪）：N 日常系列，短短甜甜的篇幅。普通 8／暗號 6。羈絆故事是德寶補的。沒接的文案：docs/SIANG_126_GRAPE.md
  '126': { no: '126', name: '葡萄小湘', rarity: 'N', line: '「一顆給我，一顆給你……再一顆給我！」', image: 'siang-126-grape', series: 'daily' },
  // 紅絲帶・小湘（世界愛滋日紀念《與你同席》，湘 12/1）：不進任何蛋池，活動期間登入、之後圖鑑免費領（js/ribbon-day.js）
  '128': { no: '128', name: '吃不到奇拿富小湘', rarity: 'R', line: '「136 封路了啦……我的奇拿富(´；ω；｀)」', image: 'siang-128-cinavu', series: 'daily' },
  '129': { no: '129', name: '埔里飽食記・小湘＆小蝰', rarity: 'SSR', line: '小湘：「不行了，我真的吃不下了。」小蝰：「那邊好像有賣冰。」小湘：「……冰是另外一個胃。」', image: 'siang-129-puli-food', series: 'date', special: true, pair: true }, // PULI FOOD ADVENTURE（湘 12/7）：湘跟小蝰真的去埔里吃了一整天；接 No.128 奇拿富。約會蛋池
  '130': { no: '130', name: '奉公守法・ㄊㄧ', rarity: 'SSR', line: '「湘，妳先不要，我想一下。」', image: 'siang-130-civil-ti', series: 'friends', special: true, he: true }, // ㄊㄧ生日特別篇（湘 12/7）：不抽卡，幸福管理局任一結局送（js/ti-birthday.js REWARD_NOS）
  '131': { no: '131', name: '程序外申請人・小湘', rarity: 'SSR', line: '「我們都認識十五年了，通融一下嘛！」', image: 'siang-131-applicant', series: 'friends', special: true }, // ㄊㄧ生日特別篇：收集三種結局送
  '132': { no: '132', name: '十五年，尚未結案・小湘＆ㄊㄧ', rarity: 'UR', line: '「本案無結案日期。」', image: 'siang-132-fifteen-years', series: 'friends', special: true, pair: true }, // ㄊㄧ生日特別篇：TRUE END 送
  '133': { no: '133', name: '奇怪的公文又增加了・ㄊㄧ', rarity: 'SSR', line: '「奇怪的公文又增加了……我需要一點時間處理這個資訊。」', image: 'siang-133-overload-ti', series: 'friends', special: true, he: true }, // ㄊㄧ生日特別篇：PD 小卡十張收齊送（湘 12/7 文案，docs/SIANG_130-133_TI_BIRTHDAY.md）
  '134': { no: '134', name: '指尖發表會・小湘＆小蝰', rarity: 'SSR', line: '小湘：「你看你看！這個紅色叫酒漬櫻桃！」小蝰：「嗯，跟妳今天的裙子是同一個紅。」小湘：「……你怎麼連這個都看得出來。」', image: 'siang-134-nail-date', series: 'date', special: true, pair: true }, // 美甲約會（湘 12/7）：小湘做了新指甲，第一個跑去給小蝰看。約會蛋池（八位各 20），文案德寶寫，docs/SIANG_134_NAIL_DATE.md
  '135': { no: '135', name: '懶惰有理・小湘＆小蝰', rarity: 'SSR', line: '小湘：「小蝰～幫我剪腳指甲～」小蝰：「……」小蝰：「腳伸過來。」', image: 'siang-135-lazy-date', series: 'date', special: true, pair: true }, // 剪腳指甲（湘 12/7）：小湘撒嬌叫小蝰剪，他說明天晚上好不好，但真的都會剪。約會蛋池（九位各 20），文案德寶寫，docs/SIANG_135_LAZY_DATE.md
  // Koda 沙發三部曲（湘 12/9 立繪；名字、文案德寶寫，docs/SIANG_136-138_KODA_SOFA.md）：136／137 是 SR 動物（普通 2／願望 5／暗號 5，比照 SR 動物），兩位放進研究室調配 3 天 → 138 SSR 配方小湘
  '136': { no: '136', name: '沙發告急・小湘', rarity: 'SR', line: '「Koda，妳看著我。……妳現在站的位置，是我昨天才洗好的沙發套。」', image: 'siang-136-sofa-alert', series: 'animals' },
  '137': { no: '137', name: '棉花雪崩・小湘', rarity: 'SR', line: '「Koda！那是扶手，不是貓抓板！……妳的貓抓板在旁邊，全新的，我買給妳的！」', image: 'siang-137-cotton-storm', series: 'animals' },
  '138': { no: '138', name: '立即購買・網購小湘', rarity: 'SSR', line: '「這張綠色的防潑水、防貓抓，外套還可以拆下來洗……嗚，立即購買。」', image: 'siang-138-buy-now', series: 'recipe', special: true },
  // 湘 12/10 立繪：洗衣機壞掉換一台（呼應 Koda 尿床危機）；名字、文案德寶寫，docs/SIANG_139_NEW_WASHER.md。SR 動物，蛋池比照 136／137
  '139': { no: '139', name: '洗衣機換新・小湘', rarity: 'SR', line: '「門打不開、水也退不掉，舊的那台走了。……新的這台，以後拜託你了。」', image: 'siang-139-new-washer', series: 'animals' },
  // 湘 12/14 立繪：海洋動物兩位（湘說放動物系列）；名字、全部文案德寶寫，docs/SIANG_143-144_PEARL_CORAL.md。SR 動物，蛋池比照 139
  '143': { no: '143', name: '珍珠貝小湘', rarity: 'SR', line: "「只給你看一下喔。……好，看完了，我要關起來了。」", image: 'siang-143-pearl-shell', series: 'animals' },
  '144': { no: '144', name: '珊瑚小湘', rarity: 'SR', line: "「進來坐！小丑魚、海星、寄居蟹都住我這裡，再多一個你也住得下！」", image: 'siang-144-coral', series: 'animals' },
  // 湘 12/14 立繪：青蛙小湘（湘定 R、動物）；名字、全部文案德寶寫，docs/SIANG_145_FROG.md。R 動物，蛋池比照柴犬（普通 5／願望 6／暗號 8）
  '145': { no: '145', name: '青蛙小湘', rarity: 'R', line: "「親我也不會變成王子喔。我本來就是青蛙，青蛙比較好當。」", image: 'siang-145-frog', series: 'animals' },
  // 湘 12/14 立繪：蜥蜴、松鼠小湘（146 湘說是蜥蜴，不是守宮；爬爬梗湘說可以留）（比照 145 青蛙 R 動物）；名字、全部文案德寶寫，docs/SIANG_146-147_LIZARD_SQUIRREL.md
  '146': { no: '146', name: '蜥蜴小湘', rarity: 'R', line: "「讓我先在石頭上曬十分鐘太陽，曬暖了才跑得動！」", image: 'siang-146-gecko-v2', series: 'animals' },
  '147': { no: '147', name: '松鼠小湘', rarity: 'R', line: "「我在後院埋了三十七顆橡實。……位置我記得兩顆。」", image: 'siang-147-squirrel-v2', series: 'animals' },
  '148': { no: '148', name: '極光小湘', rarity: 'SSR', line: "「快點快點！它在動了，再晚一分鐘就換形狀了！」", image: 'siang-148-aurora-v2', series: 'weather' },
  '149': { no: '149', name: '月蝕小湘', rarity: 'SSR', line: "「下一次月全食的時間我抄好了。那天晚上，把時間空下來給我。」", image: 'siang-149-lunar-eclipse', series: 'weather' },
  '150': { no: '150', name: '日蝕小湘', rarity: 'SSR', line: "「戴好眼鏡！只有全黑那幾分鐘可以拿下來，到時候我會喊你！」", image: 'siang-150-solar-eclipse', series: 'weather' },
  '151': { no: '151', name: '熱浪小湘', rarity: 'SSR', line: "「今天三十七度！太好了，換我上場了！……你先去喝水。」", image: 'siang-151-heatwave', series: 'weather' },
  '152': { no: '152', name: '永晝小湘', rarity: 'SSR', line: "「天還亮著！今天還沒用完，我們再去一個地方！」", image: 'siang-152-eternal-day', series: 'weather' },
  '153': { no: '153', name: '永夜小湘', rarity: 'SSR', line: "「燈我幫你留著。慢慢走，天沒那麼快亮。」", image: 'siang-153-eternal-night', series: 'weather' },
  '154': { no: '154', name: '永恆・日月共軌小湘', rarity: 'UR', line: "「早上我叫你起床，晚上我等你回家。兩件事，我現在都做得到了。」", image: 'siang-154-sun-moon-orbit', series: 'recipe', special: true },
  '156': { no: '156', name: '寒流小湘', rarity: 'SSR', line: "「寒流來了！先把這杯喝掉，手套借你一隻。」", image: 'siang-156-cold-wave', series: 'weather' },
  '157': { no: '157', name: '暴雪小湘', rarity: 'SSR', line: "「別說話，熱氣會跑掉。靠過來一點，等雪小一點再走。」", image: 'siang-157-blizzard', series: 'weather' },
  '158': { no: '158', name: '沒什麼事・小湘', rarity: 'SSR', line: '「今天沒什麼事。你要聽嗎？」', image: 'siang-158-nothing-much', series: 'daily', sidePreview: '2027-01-04T00:00:00+08:00' }, // 日常支線《今天沒什麼》通關送（湘 12/22 立繪；不進任何蛋池；湘 12/22 說「上」，跟支線同時出現）
  // 窩沙發・小湘（湘 12/22 交立繪，說「丟日常、名字都給你處理」「旁邊的娃娃是聞止水娃娃」）：SR 日常系列，名字文案德寶寫，docs/SIANG_159_SOFA_DAY.md。普通 2／暗號 5＋星光蛋自動
  '159': { no: '159', name: '窩沙發・小湘', rarity: 'SR', line: "「我本來要出門的，可是 Koda 睡著了。……你也過來坐，右邊那個位子是水水的喔。」", image: 'siang-159-sofa-day', series: 'daily' },
  // 湘 12/23 立繪：缺黃睫角守宮（湘說是新的小湘）；名字、稀有度（比照 146 R 動物）、全部文案德寶寫，docs/SIANG_160_AXANTHIC_GECKO.md。湘 12/23 選現在就開
  '160': { no: '160', name: '缺黃守宮小湘', rarity: 'R', line: "「我沒有眼皮，所以不會眨眼。眼睛乾了我就自己舔一下，你不要學。」", image: 'siang-160-axanthic-gecko', series: 'animals' },
  // 湘 12/23 三張立繪：爬爬（湘的守宮）、攀那（ㄊㄧ的守宮）；名字、稀有度、全部文案德寶寫，docs/SIANG_161-163_GECKO_FAMILY.md；週五上新
  '161': { no: '161', name: '爬爬抱緊處理・小湘', rarity: 'SR', line: "「爬爬今天自己走到我手上耶！我現在一動都不敢動，你講話小聲一點。」", image: 'siang-161-papa-hug', series: 'animals', sidePreview: '2026-12-25T00:00:00+08:00' },
  '162': { no: '162', name: '守宮家長會・小湘＆ㄊㄧ', rarity: 'SR', line: '小湘：「爬爬今天吃了三口果泥，還會自己擦嘴巴！」ㄊㄧ：「牠是蹭到碗。攀那今天也吃了三口。」', image: 'siang-162-gecko-parents', series: 'friends', pair: true, sidePreview: '2026-12-25T00:00:00+08:00' },
  '163': { no: '163', name: '攀那見面會・小湘＆ㄊㄧ', rarity: 'SSR', line: '小湘：「攀那！姊姊來看你了！」ㄊㄧ：「妳先洗手，牠在這裡等妳，不會跑。」', image: 'siang-163-panna-meet', series: 'friends', pair: true, sidePreview: '2026-12-25T00:00:00+08:00' },
  // 水果四位（湘 12/28 交立繪，說「都給你寫 日常系列」「可以特別寫我超討厭蕃茄」）：N 日常（比照 125、126），普通 8／暗號 6；名字文案德寶寫，docs/SIANG_164-167_FRUIT.md
  '164': { no: '164', name: '橘子小湘', rarity: 'N', line: '「你先不要走，再攪十分鐘就好了。第一口要給你試。」', image: 'siang-164-orange', series: 'daily' },
  '165': { no: '165', name: '香蕉小湘', rarity: 'N', line: '「喂！那串是我的！……好啦，你先把這根吃完再說。」', image: 'siang-165-banana', series: 'daily' },
  '166': { no: '166', name: '番茄小湘', rarity: 'N', line: '「我種番茄，不代表我要吃番茄！這片給你，盤子裡那些也給你！」', image: 'siang-166-tomato', series: 'daily' },
  '167': { no: '167', name: '鳳梨小湘', rarity: 'N', line: '「來，這塊是中間最甜的。吃完會旺喔，旺一整天！」', image: 'siang-167-pineapple', series: 'daily' },
  // 冬眠小湘（湘 12/28 交立繪，說「冬眠小湘 日常 一直爬不起來 但被Koda騷擾」）：SR 日常，文案德寶寫，docs/SIANG_168_HIBERNATE.md。普通 2／暗號 5＋星光蛋自動
  '168': { no: '168', name: '冬眠小湘', rarity: 'SR', line: "「現在幾點……下午四點？那天快黑了，我明天再起來。……Koda，妳踩到我的頭髮了。」", image: 'siang-168-hibernate', series: 'daily', sidePreview: '2027-01-01T00:00:00+08:00' },
  // 頭獎、發票中獎小湘（湘 12/30 交兩張立繪，說「Ssr」「日常」）：名字、文案德寶寫，docs/SIANG_169-170_PRIZE.md。普通 0.6／暗號 1.5＋星光蛋自動
  '169': { no: '169', name: '頭獎小湘', rarity: 'SSR', line: "「我得獎感言寫了三張喔！……咦，麥克風是開著的嗎？」", image: 'siang-169-jackpot', series: 'daily', sidePreview: '2027-01-01T00:00:00+08:00' },
  '170': { no: '170', name: '發票中獎小湘', rarity: 'SSR', line: "「0714 號！是我是我！……不好意思，我等這個號碼等得有點緊張。」", image: 'siang-170-receipt', series: 'daily', sidePreview: '2027-01-01T00:00:00+08:00' },
  // 夢醒小湘（湘 12/30：「兩隻一起研究就會發現是夢醒小湘」）：169＋170 調配（recipes.js prize-dream），稀有度、文案德寶定，docs/SIANG_171_DREAM_OVER.md。不進蛋池
  '171': { no: '171', name: '夢醒小湘', rarity: 'UR', line: "「十四億……我的十四億呢？我連感言都背好了……」", image: 'siang-171-dream-over', series: 'recipe', special: true, sidePreview: '2027-01-01T00:00:00+08:00' },
  // 榴槤、哈密瓜小湘（湘 12/31 交兩張立繪，說「Ssr 其他你寫 日常」）：名字、文案德寶寫，docs/SIANG_172-173_ROYAL_FRUIT.md。普通 0.6／暗號 1.5＋星光蛋自動
  '172': { no: '172', name: '榴槤小湘', rarity: 'SSR', line: '「門關好，窗戶打開。好，本王要吃第二瓣了。」', image: 'siang-172-durian', series: 'daily', sidePreview: '2027-01-01T00:00:00+08:00' },
  '173': { no: '173', name: '哈密瓜小湘', rarity: 'SSR', line: '「噓，它明天才會熟。……好啦，我按一下就好，真的只按一下。」', image: 'siang-173-melon', series: 'daily', sidePreview: '2027-01-01T00:00:00+08:00' },
  '155': { no: '155', name: '無名親屬・小湘', rarity: 'UR', line: '「不用急著替我們取名字呀，我們還有好多故事可以一起寫。」', image: 'siang-155-unregistered-kin', series: 'friends', sidePreview: '2026-12-28T00:00:00+08:00' }, // 摯友支線《無名親屬》通關送（湘 12/21 立繪；不進任何蛋池；湘 12/21 說「上」，跟支線同時出現）
  // 幕後金主・ㄊㄧ（湘 12/10 交立繪＋代表台詞＋介紹＋稱號，其他台詞德寶寫，docs/SIANG_140_SPONSOR_TI.md）：UR 開發團隊系列。
  // 只給贊助（課金）玩家，不進任何蛋池。贊助系統上線前由湘從營運後台「指定居民」寄（gifts.js 會換成贊助紀念蛋）。
  // sponsor：沒有的人圖鑑看不到這格（dexVisible），也不算進圖鑑總數
  '140': { no: '140', name: '幕後金主・ㄊㄧ', rarity: 'UR', line: '「……妳又要做什麼了？」', image: 'siang-140-sponsor-ti', series: 'devteam', special: true, sponsor: true, he: true },
  // 拾光而不藏・小湘（湘 12/10 畫）：天氣支線《偷走天空的人》通關 SSR，不進蛋池（side.js line.resident）。湘 12/12 說「上」：sidePreview＝12/21 00:00，之前只有測試服
  // 文案是德寶暫稿，等皮寶 #273（docs/SIANG_141_GATHER_LIGHT.md）
  '141': { no: '141', name: '拾光而不藏・小湘', rarity: 'SSR', line: '「我收藏的是與你相遇的那一刻，而不是你。」', image: 'siang-141-gather-light', series: 'weather', sidePreview: '2026-12-21T00:00:00+08:00' },
  // 準時下班・小湘（湘 12/11 主線第五章《沒有下班的國度》）：SSR 主線限定，五件信物收齊送紀念蛋（battle.js WORKDAY_RESIDENT），不進蛋池。
  // 稱號「時間的所有者」（titles.js CLOCKOUT_TITLE）。sidePreview:true＝只有測試服；第五章開放時改成跟 CHAPTERS openAt 同一個時間字串
  '142': { no: '142', name: '準時下班・小湘', rarity: 'SSR', line: '「剩下的明天再做！我要回家了٩(˃̶͈̀௰˂̶͈́)و」', image: 'siang-142-clock-out', series: 'memorial', special: true, sidePreview: '2026-12-11T14:00:00+08:00' },
  '127': { no: '127', name: '紅絲帶・小湘', rarity: 'SSR', line: '「我們可以共享一張餐桌，也可以共享一個明天。」', image: 'siang-127-red-ribbon', series: 'memorial', special: true },
  // 異世・骰命之書《以龍之名》（湘 11/29，皮寶文案、湘畫）：DI-001 初生之翼・小龍＝走到 E13 孵化那一刻送（不進任何蛋池）；DI-002～009 封面八位職業卡。
  // 骰命之書 2026-12-01 00:00 正式開放（湘 11/30「推上去」）：sidePreview＝DICE_OPEN，時間到正式服就看得到。開放／內測時改這裡（見 js/dice.js DICE_OPEN_AT）。文案原稿 /mnt 專案資料夾 dice-book/copy/
  'DI-001': { no: 'DI-001', name: '初生之翼・小龍', rarity: 'SSR', line: "「我剛剛出生，可以先抱抱我嗎？」", image: 'di-001-dragonling-v3', series: 'dice', pron: '牠', worldRole: '古龍族・剛出生', quote: "牠出生以前，世界就已經替牠決定了無數種用途。牠出生以後，第一件想做的事情，只是活著。", special: true, sidePreview: DICE_OPEN },
  'DI-002': { no: 'DI-002', name: '遊俠・聞止水', rarity: 'SSR', line: "「跟著我的腳印走。我確認過了，安全。」", image: 'di-002-wen-zhishui-ranger-v3', series: 'dice', origin: { id: 'wen-zhishui', world: '棲川市', role: '紀實攝影師' }, worldRole: '遊俠', quote: "她習慣觀察世界，而不是急著介入世界。", sidePreview: DICE_OPEN },
  'DI-003': { no: 'DI-003', name: '法師・徐汀云', rarity: 'SSR', line: "「魔法並不違背理性，只是我們還不知道它的規則。」", image: 'di-003-xu-tingyun-wizard-v3', series: 'dice', origin: { id: 'xu-tingyun', world: '棲川市', role: '犯罪與人類行為學者' }, worldRole: '法師', quote: "他依然相信理性。只是後來，他的每一份計畫裡，都多了一個需要認真考量的人。", he: true, sidePreview: DICE_OPEN },
  'DI-004': { no: 'DI-004', name: '死靈法師・游未遲', rarity: 'SSR', line: "「別急著死，我今天不想加班。」", image: 'di-004-you-weichi-necromancer-v3', series: 'dice', origin: { id: 'you-weichi', world: '棲川市', role: '法醫' }, worldRole: '死靈法師', quote: "他研究了那麼久的死亡，卻有一個始終不希望取得的研究樣本。", he: true, sidePreview: DICE_OPEN },
  'DI-005': { no: 'DI-005', name: '聖騎士・杜今朝', rarity: 'SR', line: "「我不保證所有人都能平安，但我不會丟下任何人。」", image: 'di-005-du-jinzhao-paladin-v3', series: 'dice', origin: { id: 'du-jinzhao', world: '棲川市', role: '刑警' }, worldRole: '聖騎士', quote: "一個習慣保護別人的人，終於也學會了接受別人的保護。", he: true, sidePreview: DICE_OPEN },
  'DI-006': { no: 'DI-006', name: '契約術士・程不言', rarity: 'SSR', line: "「在你簽下名字之前，先確認自己有拒絕的權利。」", image: 'di-006-cheng-buyan-warlock-v3', series: 'dice', origin: { id: 'cheng-buyan', world: '棲川市', role: '刑事辯護律師' }, worldRole: '契約術士', quote: "他希望你留下。而你隨時可以離開。這才是他所認可的約定。", he: true, sidePreview: DICE_OPEN },
  'DI-007': { no: 'DI-007', name: '德魯伊・林晏洄', rarity: 'SR', line: "「牠們不會開口求救，不代表牠們不想活下去。」", image: 'di-007-lin-yanhui-druid-v3', series: 'dice', origin: { id: 'lin-yanhui', world: '棲川市', role: '環境顧問' }, worldRole: '德魯伊', quote: "他希望有一天，這個世界不必再有「最後一條龍」。", he: true, sidePreview: DICE_OPEN },
  'DI-008': { no: 'DI-008', name: '奇械師・簡牧陽', rarity: 'SR', line: "「我有個超棒的點子！欸、等等，先幫我抱一下龍！」", image: 'di-008-jian-muyang-artificer-v3', series: 'dice', origin: { id: 'jian-muyang', world: '棲川市', role: '空間設計師' }, worldRole: '奇械師', quote: "他未必知道這個問題有多難。但他已經跑回工坊，開始畫第一張設計圖了。", he: true, sidePreview: DICE_OPEN },
  'DI-009': { no: 'DI-009', name: '吟遊詩人・小湘', rarity: 'SR', line: "「找到你啦！從今天開始，我們一起寫新的故事吧♡」", image: 'di-009-siang-bard-v3', series: 'dice', origin: { id: 'xiang', world: '棲川市', role: '創造世界的人' }, worldRole: '吟遊詩人', quote: "如果沒有人替牠們唱歌，那就讓我來唱吧。", sidePreview: DICE_OPEN },
  // 異世・權衡之書《千金之重》（湘 12/1，皮寶文案、湘畫）：QH-001 執衡之人・小湘＝走到最後一票（E12）送（不進任何蛋池）；QH-002～008 七位顧問＝權衡蛋。
  // 還沒定開放日：sidePreview true＝只有測試服。文案原稿 /mnt 專案資料夾 weight-of-power/copy/cards.md
  'QH-001': { no: 'QH-001', name: '執衡之人・小湘', rarity: 'UR', line: "「這次，我想在簽名之前，再多聽一個人的故事。」", image: 'qh-001-siang-arbiter', series: 'qh', origin: { id: 'xiang', world: '棲川市', role: '創造世界的人' }, worldRole: '代理董事長', quote: "願我們在擁有決定他人命運的權力之後，依然記得自己也是一個普通人。", special: true, sidePreview: true },
  'QH-002': { no: 'QH-002', name: '人間觀察者・聞止水', rarity: 'SSR', line: "「決定之前，先聽聽那些不在這間會議室裡的人。」", image: 'qh-002-wen-zhishui-observer', series: 'qh', origin: { id: 'wen-zhishui', world: '棲川市', role: '紀實攝影師' }, worldRole: '人間觀察者', quote: "人可以被統計，但不應該只剩下統計。", sidePreview: true },
  'QH-003': { no: 'QH-003', name: '風險分析顧問・徐汀云', rarity: 'SSR', line: "「在你簽字之前，我建議先看看十年後的結果。」", image: 'qh-003-xu-tingyun-risk', series: 'qh', origin: { id: 'xu-tingyun', world: '棲川市', role: '犯罪與人類行為學者' }, worldRole: '風險分析顧問', quote: "理性不是消除所有不確定性，而是在不確定之中，仍然知道自己為什麼做出選擇。", he: true, sidePreview: true },
  'QH-004': { no: 'QH-004', name: '生命成本顧問・游未遲', rarity: 'SR', line: "「報表可以重新製作，人的生命不行。請記住這一點。」", image: 'qh-004-you-weichi-life', series: 'qh', origin: { id: 'you-weichi', world: '棲川市', role: '法醫' }, worldRole: '生命成本顧問', quote: "成本不會憑空消失。它只是從一張報表，轉移到了另一個人的身上。", he: true, sidePreview: true },
  'QH-005': { no: 'QH-005', name: '危機調查顧問・杜今朝', rarity: 'SR', line: "「有人不希望你知道真相。正好，我不太喜歡這種人。」", image: 'qh-005-du-jinzhao-inquiry', series: 'qh', origin: { id: 'du-jinzhao', world: '棲川市', role: '刑警' }, worldRole: '危機調查顧問', quote: "真相不一定能讓所有人得到幸福，但被掩蓋的真相，往往會讓無辜的人替別人承擔代價。", he: true, sidePreview: true },
  'QH-006': { no: 'QH-006', name: '法律與治理顧問・程不言', rarity: 'SSR', line: "「簽名之前，請確認你願意承擔的不只是契約上的責任。」", image: 'qh-006-cheng-buyan-governance', series: 'qh', origin: { id: 'cheng-buyan', world: '棲川市', role: '刑事辯護律師' }, worldRole: '法律與治理顧問', quote: "好的制度，不是讓善良的人擁有更多權力，而是讓不夠善良的人，也無法輕易傷害別人。", he: true, sidePreview: true },
  'QH-007': { no: 'QH-007', name: '永續發展顧問・林晏洄', rarity: 'SR', line: "「別擔心，大自然很有耐心。只是不太擅長原諒。」", image: 'qh-007-lin-yanhui-future', series: 'qh', origin: { id: 'lin-yanhui', world: '棲川市', role: '環境顧問' }, worldRole: '永續發展顧問', quote: "我們沒有向下一代借用這個世界的權利，卻總是擅自替他們簽署借據。", he: true, sidePreview: true },
  'QH-008': { no: 'QH-008', name: '員工關係代表・簡牧陽', rarity: 'SR', line: "「太好了！這次，大家的聲音也能進到會議室了吧？」", image: 'qh-008-jian-muyang-people', series: 'qh', origin: { id: 'jian-muyang', world: '棲川市', role: '空間設計師' }, worldRole: '員工關係代表', quote: "工作是為了讓大家能夠生活，不是讓大家除了工作以外，什麼都沒有。", he: true, sidePreview: true },
  // 骰命之書原生居民（湘 12/1，文案皮寶、湘交立繪）：DI-010 伊萊恩、DI-011 雷格、DI-012 薇拉，R 卡，時間點在故事之後
  'DI-010': { no: 'DI-010', name: '首席醫師・伊萊恩', rarity: 'R', line: "「醫師的職責是挽救生命，而不是決定哪條生命更值得活著。」", image: 'di-010-elaine-r', series: 'dice', worldRole: '王都醫療院首席醫師', quote: "我仍然想救每一個人，只是不再認為任何生命理所當然地應該成為代價。", sidePreview: DICE_OPEN },
  'DI-011': { no: 'DI-011', name: '屠龍者・雷格', rarity: 'R', line: "「劍還在，但不是每一次相遇都需要拔劍。」", image: 'di-011-reg-r', series: 'dice', worldRole: '艾瑟蘭最後一位屠龍者', quote: "我不必忘記那些死去的人，才能允許另一條生命活下去。", he: true, sidePreview: DICE_OPEN },
  'DI-012': { no: 'DI-012', name: '龍族學者・薇拉', rarity: 'R', line: "「真正理解一個生命，不代表我們有權擁有它。」", image: 'di-012-vera-r', series: 'dice', worldRole: '龍族研究站研究員', quote: "最好的研究成果，或許是有一天，研究對象能自由地離開我們。", sidePreview: DICE_OPEN },
  // 《潮汐之下》霧汐鎮 NPC R 卡 MW-001～008（湘 12/10「r卡文案給你寫」，德寶寫，docs/MW_TIDE_NPC_R.md）
  'MW-001': { no: 'MW-001', name: '夜診醫師・艾德蒙', rarity: 'R', line: "「診所星期六照常看診。至於我的事，可以排在最後再談。」", image: 'mw-001-edmund-r', series: 'tide', worldRole: '霧汐鎮醫師', quote: "您的心跳很穩定，每分鐘七十二下。我替您記下來了。", he: true, sidePreview: TIDE_OPEN },
  'MW-002': { no: 'MW-002', name: '霧汐鎮長・維克多', rarity: 'R', line: "「您不必說完。我想我已經明白您的意思了。」", image: 'mw-002-victor-r', series: 'tide', worldRole: '霧汐鎮鎮長', quote: "這一次，請您親口告訴我。我會等您說完。", he: true, sidePreview: TIDE_OPEN },
  'MW-003': { no: 'MW-003', name: '六席女主人・伊芙琳', rarity: 'R', line: "「晚餐準備了六份。多出來的那一份，就讓它留著吧。」", image: 'mw-003-evelyn-r', series: 'tide', worldRole: '布萊克伍德宅邸女主人', quote: "今天只擺兩套餐具。一套是我的，一套是您的。", sidePreview: TIDE_OPEN },
  'MW-004': { no: 'MW-004', name: '靜默神父・馬修', rarity: 'R', line: "「我仍然相信上帝。我只是不確定，每晚聽我禱告的是誰。」", image: 'mw-004-matthew-r', series: 'tide', worldRole: '聖布倫丹教堂神父', quote: "今晚我不禱告。陪您坐一會兒，也很好。", he: true, sidePreview: TIDE_OPEN },
  'MW-005': { no: 'MW-005', name: '不眠守燈人・塞繆爾', rarity: 'R', line: "「別數鐘聲。有些事情不需要知道得那麼精確。」", image: 'mw-005-samuel-r', series: 'tide', worldRole: '霧汐鎮燈塔守夜人', quote: "今晚換您看著燈。我睡一下，天亮叫我。", he: true, sidePreview: TIDE_OPEN },
  'MW-006': { no: 'MW-006', name: '潮間研究員・比阿特麗斯', rarity: 'R', line: "「目前的資料仍然不足。所以，我們再多看一眼。」", image: 'mw-006-beatrice-r', series: 'tide', worldRole: '海洋生物研究員', quote: "這一欄我不寫結論。觀察者：兩位。", sidePreview: TIDE_OPEN },
  'MW-007': { no: 'MW-007', name: '灰鷗老闆娘・艾莉絲', rarity: 'R', line: "「一晚一美元五十分，包含早餐。夜裡有人問您睡著了沒，請別回答。」", image: 'mw-007-alice-r', series: 'tide', worldRole: '灰鷗旅館老闆娘', quote: "早餐今天只準備了一份。是您的。", sidePreview: TIDE_OPEN },
  'MW-008': { no: 'MW-008', name: '拾貝少年・奧利弗', rarity: 'R', line: "「你喜歡什麼顏色的被子？我的朋友想知道。」", image: 'mw-008-oliver-r', series: 'tide', worldRole: '灰鷗旅館的孩子', quote: "這個貝殼是冷的，所以可以送你。我摸過了。", he: true, sidePreview: TIDE_OPEN },
  // 異世・骰命之書 II《潮汐之下》潮汐之下系列 Beneath the Tide（湘 12/10）：封面八位穿 1926 年裝，MW-016～023（001～015 是劇本 NPC／深海居民）。
  // sidePreview＝TIDE_OPEN（2027-01-01 00:00，跟 js/tide.js TIDE_OPEN_AT 同一個時間）：之前只有測試服，時間到進普通蛋＋暗號蛋（下面依稀有度加池）。潮汐蛋另外做。文案 docs/MW_TIDE_1926.md
  'MW-016': { no: 'MW-016', name: '霧中旅人・小湘', rarity: 'SR', line: "「可是，如果不打開來看看，我們就永遠不知道裡面有什麼了耶！」", image: 'mw-016-siang-1926', series: 'tide', origin: { id: 'xiang', world: '棲川市', role: '創造世界的人' }, worldRole: '霧中旅人', quote: "這一次，我有好好數過了。回來的是我喔。", sidePreview: TIDE_OPEN },
  'MW-017': { no: 'MW-017', name: '海岸花信・林晏洄', rarity: 'SR', line: "「花不需要知道自己為誰盛開。不過，收花的人總該先敲個門吧？」", image: 'mw-017-lin-yanhui-1926', series: 'tide', origin: { id: 'lin-yanhui', world: '棲川市', role: '環境顧問' }, worldRole: '海岸花信', quote: "送給你的花，當然只會寫你的名字。", he: true, sidePreview: TIDE_OPEN },
  'MW-018': { no: 'MW-018', name: '潮刻紀錄者・程不言', rarity: 'SSR', line: "「紀錄與事實不符時，應當重新查證，而非要求事實配合紀錄。」", image: 'mw-018-cheng-buyan-1926', series: 'tide', origin: { id: 'cheng-buyan', world: '棲川市', role: '刑事辯護律師' }, worldRole: '潮刻紀錄者', quote: "本次紀錄確認完畢。歸來者，與出發者為同一人。", he: true, sidePreview: TIDE_OPEN },
  'MW-019': { no: 'MW-019', name: '歸途引路人・杜今朝', rarity: 'SR', line: "「別急著弄懂那些東西。先把飯吃了，活著才有機會慢慢想。」", image: 'mw-019-du-jinzhao-1926', series: 'tide', origin: { id: 'du-jinzhao', world: '棲川市', role: '刑警' }, worldRole: '歸途引路人', quote: "走吧。行李給我，這次別再回頭了。", he: true, sidePreview: TIDE_OPEN },
  'MW-020': { no: 'MW-020', name: '霧海攝影師・聞止水', rarity: 'SSR', line: "「照片只能證明光曾經抵達這裡。其他的，別急著下結論。」", image: 'mw-020-wen-zhishui-1926', series: 'tide', origin: { id: 'wen-zhishui', world: '棲川市', role: '紀實攝影師' }, worldRole: '霧海攝影師', quote: "這張留給我。只有我看過就好。", sidePreview: TIDE_OPEN },
  'MW-021': { no: 'MW-021', name: '雨巷過客・游未遲', rarity: 'SSR', line: "「這地方挺有意思的。連下雨都能挑人下。」", image: 'mw-021-you-weichi-1926', series: 'tide', origin: { id: 'you-weichi', world: '棲川市', role: '法醫' }, worldRole: '雨巷過客', quote: "欸，靠近一點。這把傘本來就只夠遮兩個人。", he: true, sidePreview: TIDE_OPEN },
  'MW-022': { no: 'MW-022', name: '微光機巧師・簡牧陽', rarity: 'SR', line: "「壞掉的東西可以慢慢修嘛！不過……沒有壞掉就自己動起來的東西，要怎麼修呀？」", image: 'mw-022-jian-muyang-1926', series: 'tide', origin: { id: 'jian-muyang', world: '棲川市', role: '空間設計師' }, worldRole: '微光機巧師', quote: "我替大家做了回家的指路燈！你看，它們全都朝著同一個方向呢！", he: true, sidePreview: TIDE_OPEN },
  'MW-023': { no: 'MW-023', name: '深霧研讀者・徐汀云', rarity: 'SSR', line: "「未知不值得崇拜，也不值得輕視。至於那盒糖，請還給我。」", image: 'mw-023-xu-tingyun-1926', series: 'tide', origin: { id: 'xu-tingyun', world: '棲川市', role: '犯罪與人類行為學者' }, worldRole: '深霧研讀者', quote: "研究可以無限期延續。但今天，我答應了要陪你吃甜點。", he: true, sidePreview: TIDE_OPEN },
  // 《潮汐之下》深海居民＋ㄊㄧ（湘 12/10）：全部 sidePreview＝TIDE_OPEN（開放前只有測試服）、special＝不進任何蛋池（普通／暗號／星光都不進），取得方式另外做。文案 docs/MW_TIDE_HATCH_TI.md
  // MW-010～015 深海居民（SSR，結局後孵化，js/tide-data.js HATCH；牠）；MW-024 港口老水手・ㄊㄧ、MW-025 旅館幽靈・ㄊㄧ（SSR，js/tide-ti.js 彩蛋）；MW-026 萬象歸檔者・ㄊㄧ（UR，研究室配方 tide-archivist：024＋025）
  'MW-010': { no: 'MW-010', name: '深海居民・聆夢種', rarity: 'SSR', line: "「晚安。這兩個字，我們等你先說。」", image: 'mw-010-somniloquy', series: 'tide', worldRole: '霧汐鎮深海・親近型', quote: "你的夢話，我們不會說給別人聽。", pron: '牠', special: true, sidePreview: TIDE_OPEN },
  'MW-011': { no: 'MW-011', name: '深海居民・拾光種', rarity: 'SSR', line: "「這個光，可以收嗎？我們會先問。」", image: 'mw-011-lumen', series: 'tide', worldRole: '霧汐鎮深海・探索型', quote: "房間裡最亮的那一個，我們留給你。", pron: '牠', special: true, sidePreview: TIDE_OPEN },
  'MW-012': { no: 'MW-012', name: '深海居民・潮歌種', rarity: 'SSR', line: "「這首歌，你只在心裡唱過一次。我們可以唱出來嗎？」", image: 'mw-012-canticle', series: 'tide', worldRole: '霧汐鎮深海・音律型', quote: "你哼到一半停下來的地方，我們會等你。", pron: '牠', special: true, sidePreview: TIDE_OPEN },
  'MW-013': { no: 'MW-013', name: '深海居民・擬態種', rarity: 'SSR', line: "「你在做什麼？我們也想做。你先。」", image: 'mw-013-mimic', series: 'tide', worldRole: '霧汐鎮深海・觀察型', quote: "這一次，我們等你先完成。", pron: '牠', special: true, sidePreview: TIDE_OPEN },
  'MW-014': { no: 'MW-014', name: '深海居民・守眠種', rarity: 'SSR', line: "「被子，要蓋嗎？我們先問。」", image: 'mw-014-lull', series: 'tide', worldRole: '霧汐鎮深海・守護型', quote: "今天的被子，是你自己說要蓋的。我們只是幫忙拉好。", pron: '牠', special: true, sidePreview: TIDE_OPEN },
  'MW-015': { no: 'MW-015', name: '深海居民・星淵種', rarity: 'SSR', line: "「我們在這裡。你想靠近的時候，再過來。」", image: 'mw-015-abyssal', series: 'tide', worldRole: '霧汐鎮深海・界線型', quote: "角落是我們的。你想來坐的話，我們讓一半給你。", pron: '牠', special: true, sidePreview: TIDE_OPEN },
  'MW-024': { no: 'MW-024', name: '港口老水手・ㄊㄧ', rarity: 'SSR', line: "「外地人？沒事別往海裡看。」", image: 'mw-024-ti-sailor', series: 'tide', worldRole: '港口老水手', quote: "有事情請在上班時間再來。", he: true, special: true, sidePreview: TIDE_OPEN },
  'MW-025': { no: 'MW-025', name: '旅館幽靈・ㄊㄧ', rarity: 'SSR', line: "「……怎麼還沒放假。」", image: 'mw-025-ti-ghost', series: 'tide', worldRole: '旅館幽靈', quote: "如果是公事，請重新提出申請。", he: true, special: true, sidePreview: TIDE_OPEN },
  'MW-026': { no: 'MW-026', name: '萬象歸檔者・ㄊㄧ', rarity: 'UR', line: "「不可名狀不代表可以不填姓名。請補件。」", image: 'mw-026-ti-archivist', series: 'tide', worldRole: '萬象歸檔者', quote: "世界的盡頭沒有時間，也沒有死亡。所以我在那裡設置了服務時間。下午五點以後，概不受理。", he: true, special: true, sidePreview: TIDE_OPEN },
  // 深海綺譚 Ocean Letters（湘 12/15）：異世「深海綺譚」OC。OC-001～011 是瓶中信的寄信人（答對那一章的閱讀題，寄信人送一顆指定的深海蛋）；
  // OC-012 歸潮之約＝研究室配方（海妖小湘＋鮫人聞止水，第 12 章讀完才出現）。稀有度湘 12/15 定：OC-012 SSR、小湘／聞止水／小蝰 SR、其他 R。
  // sidePreview: true＝先只在測試服（湘說「上」再拿掉）。信件 js/ocean-letters.js、規則 js/ocean.js。
  'OC-001': { no: 'OC-001', name: '潮光海妖・小湘', rarity: 'SR', line: "「欸欸！你看，這張收據上寫著兩杯咖啡耶！」", image: 'oc-001-siren-xiang', series: 'ocean', origin: { id: 'xiang', world: '棲川市', role: '創造世界的人' }, worldRole: '海妖｜潮光海妖' },
  'OC-002': { no: 'OC-002', name: '深淵鮫人・聞止水', rarity: 'SR', line: "「大潮那晚我會在淺灘等她。燈我會留著。」", image: 'oc-002-abyss-wen-zhishui', series: 'ocean', origin: { id: 'wen-zhishui', world: '棲川市', role: '紀實攝影師' }, worldRole: '鮫人｜深淵鮫人' },
  'OC-003': { no: 'OC-003', name: '死亡見證者・游未遲', rarity: 'R', line: "「四百年前的事我都記得。我早餐放哪，你知道嗎？」", image: 'oc-003-greenland-you-weichi', series: 'ocean', origin: { id: 'you-weichi', world: '棲川市', role: '法醫' }, worldRole: '格陵蘭鯊｜死亡見證者', he: true },
  'OC-004': { no: 'OC-004', name: '巡海哲人・徐汀云', rarity: 'R', line: "「人類為什麼要慶祝自己出生的那一天？我想先聽你的說法。」", image: 'oc-004-manta-xu-tingyun', series: 'ocean', origin: { id: 'xu-tingyun', world: '棲川市', role: '犯罪與人類行為學者' }, worldRole: '鬼蝠魟｜巡海哲人', he: true },
  'OC-005': { no: 'OC-005', name: '利刃辯護者・程不言', rarity: 'R', line: "「她拿走那盞燈，是為了一個沒寫下來的約定。本席請求採信。」", image: 'oc-005-marlin-cheng-buyan', series: 'ocean', origin: { id: 'cheng-buyan', world: '棲川市', role: '刑事辯護律師' }, worldRole: '馬林魚｜利刃辯護者', he: true },
  'OC-006': { no: 'OC-006', name: '黑潮搜查官・杜今朝', rarity: 'R', line: "「瑪格麗特號的東西，一件都不能少。燈去哪了？」", image: 'oc-006-orca-du-jinzhao', series: 'ocean', origin: { id: 'du-jinzhao', world: '棲川市', role: '刑警' }, worldRole: '虎鯨｜黑潮搜查官', he: true },
  'OC-007': { no: 'OC-007', name: '綿浪精靈・簡牧陽', rarity: 'R', line: "「瓶子遞送部報到！今天的信，一封都還沒迷路！」", image: 'oc-007-seahare-jian-muyang', series: 'ocean', origin: { id: 'jian-muyang', world: '棲川市', role: '空間設計師' }, worldRole: '海兔｜綿浪精靈', he: true },
  'OC-008': { no: 'OC-008', name: '浮華織夢者・林晏洄', rarity: 'R', line: "「今晚想做什麼夢？雨我已經調好了，是往下落的。」", image: 'oc-008-jellyfish-lin-yanhui', series: 'ocean', origin: { id: 'lin-yanhui', world: '棲川市', role: '環境顧問' }, worldRole: '花笠水母｜浮華織夢者', he: true },
  'OC-009': { no: 'OC-009', name: '滄海白虎・ㄅㄅ', rarity: 'R', line: "「別緊張，我只是來看熱鬧的。……順便看看你。」", image: 'oc-009-tigershark-bb', series: 'ocean', origin: { id: 'bb', world: '棲川市', role: '生物老師' }, worldRole: '虎鯊｜滄海白虎', he: true },
  'OC-010': { no: 'OC-010', name: '踏浪海熊・ㄊㄧ', rarity: 'R', line: "「吵完了沒？吵完了過來吃東西，我有多帶。」", image: 'oc-010-dolphin-ti', series: 'ocean', origin: { id: 'ti', world: '棲川市', role: '公務員' }, worldRole: '康氏海豚｜踏浪海熊', he: true },
  'OC-011': { no: 'OC-011', name: '滄溟蛇君・小蝰', rarity: 'SR', line: "「界線是我畫的。要為妳挪一點，也是我說了算。」", image: 'oc-011-seasnake-kuikui', series: 'ocean', origin: { id: 'kuikui', world: '創始系列', role: '小湘的蝰蝰' }, worldRole: '海蛇｜滄溟蛇君', he: true },
  'OC-012': { no: 'OC-012', name: '歸潮之約・小湘＆聞止水', rarity: 'SSR', line: "小湘：「我回來了！在潮水轉向之前喔！」止水：「嗯。燈一直亮著。」", image: 'oc-012-return-tide', series: 'ocean', worldRole: '歸潮之約', pron: '她們' },
  // 夏宅（湘 12/19 定名「棲川夏氏」代碼 XS＝Xia Siang）：七個人的童年打工版。拿法不靠蛋：小湘在前導看完送，哥哥在夏宅羈絆滿 100 送（xia.js grantCards，湘 12/24「好」）；
  // 圖鑑有了才進普通蛋（JOIN_WHEN_OWNED，湘 12/19，同深海綺譚）。湘 12/24 說「上」，正式服開放。立繪湘畫，文案德寶 12/24。
  'XS-001': { no: 'XS-001', name: '等哥哥回家・小湘', rarity: 'SR', line: "「哥哥們又沒回家吃飯了。……沒關係，我再等一下。」", image: 'xs-001-xiang', series: 'xia', origin: { id: 'xiang', world: '棲川市', role: '創造世界的人' }, worldRole: '妹妹・負責等門' },
  'XS-002': { no: 'XS-002', name: '賭場茶童・杜今朝', rarity: 'SR', line: "「茶給您放這裡。您坐的那張椅子，我先看看。」", image: 'xs-002-du', series: 'xia', origin: { id: 'du-jinzhao', world: '棲川市', role: '刑警' }, worldRole: '大哥・梁九爺賭場跑腿', he: true },
  'XS-003': { no: 'XS-003', name: '代筆先生・程不言', rarity: 'SR', line: "「您說，我寫。寫完我念一遍，您聽對了再寄。」", image: 'xs-003-cheng', series: 'xia', origin: { id: 'cheng-buyan', world: '棲川市', role: '刑事辯護律師' }, worldRole: '二哥・替鄰居代寫書信', he: true },
  'XS-004': { no: 'XS-004', name: '鉛筆小老闆・徐汀云', rarity: 'SR', line: "「鉛筆一枝一塊，兩枝一塊五。看可以，不要摸。」", image: 'xs-004-xu', series: 'xia', origin: { id: 'xu-tingyun', world: '棲川市', role: '犯罪與人類行為學者' }, worldRole: '三哥・跳蚤市場顧攤', he: true },
  'XS-005': { no: 'XS-005', name: '拳館陪練・游未遲', rarity: 'SR', line: "「今天？今天沒輸啊。……好啦，膝蓋這個是跌倒。」", image: 'xs-005-you', series: 'xia', origin: { id: 'you-weichi', world: '棲川市', role: '法醫' }, worldRole: '四哥・老拳館陪練', he: true },
  'XS-006': { no: 'XS-006', name: '巷口消息通・林晏洄', rarity: 'SR', line: "「這一則收五塊。聽完會睡不著，我先跟你說。」", image: 'xs-006-lin', series: 'xia', origin: { id: 'lin-yanhui', world: '棲川市', role: '環境顧問' }, worldRole: '五哥・在巷口賣消息', he: true },
  'XS-007': { no: 'XS-007', name: '診所小幫手・簡牧陽', rarity: 'SR', line: "「坐好。哪裡痛，用手指給我看。」", image: 'xs-007-jian', series: 'xia', origin: { id: 'jian-muyang', world: '棲川市', role: '空間設計師' }, worldRole: '六哥・許醫師診所打雜', he: true },
  'XS-008': { no: 'XS-008', name: '今天結婚・聞止水', rarity: 'SSR', line: "「戒指在左邊的口袋。我今天檢查過十一次。」", image: 'xs-008-wen-wedding', series: 'xia', origin: { id: 'wen-zhishui', world: '棲川市', role: '紀實攝影師' }, worldRole: '聞氏家主・夏湘的老婆', sidePreview: XIA_LOVE }, // 第二季第六章婚禮看完送，不進蛋池（湘 12/30）
  // 前導八席 XS-009～016、第七章 XS-017～023（湘 12/30 選「第一季全收，15 張」）：從夏宅蛋抽。立繪跟劇場同一張（assets/xia/adult-*、grown-*），名字和文案德寶寫的
  'XS-009': { no: 'XS-009', name: '第七席・夏湘', rarity: 'UR', line: "「我可以坐這裡嗎？……我問一下而已，不可以我也會坐。」", image: 'xs-009-xiang-seat', series: 'xia', origin: { id: 'xiang', world: '棲川市', role: '創造世界的人' }, worldRole: '第七席・夏家最小的妹妹', sidePreview: XIA_EGG },
  'XS-010': { no: 'XS-010', name: '第一席・杜今朝', rarity: 'SSR', line: "「坐。你先吃點東西，我們再談。」", image: 'xs-010-du-seat', series: 'xia', origin: { id: 'du-jinzhao', world: '棲川市', role: '刑警' }, worldRole: '第一席・夏氏的大哥', he: true, sidePreview: XIA_EGG },
  'XS-011': { no: 'XS-011', name: '第二席・程不言', rarity: 'SSR', line: "「請慢慢看。第六頁的字比較小，我可以替您念。」", image: 'xs-011-cheng-seat', series: 'xia', origin: { id: 'cheng-buyan', world: '棲川市', role: '刑事辯護律師' }, worldRole: '第二席・夏氏的法律顧問', he: true, sidePreview: XIA_EGG },
  'XS-012': { no: 'XS-012', name: '第三席・徐汀云', rarity: 'SSR', line: "「這個不賣。你開多少，我都只會覺得你很有錢。」", image: 'xs-012-xu-seat', series: 'xia', origin: { id: 'xu-tingyun', world: '棲川市', role: '犯罪與人類行為學者' }, worldRole: '第三席・夏氏的財務長', he: true, sidePreview: XIA_EGG },
  'XS-013': { no: 'XS-013', name: '第四席・游未遲', rarity: 'SSR', line: "「來都來了，坐啊。我替你拉椅子。」", image: 'xs-013-you-seat', series: 'xia', origin: { id: 'you-weichi', world: '棲川市', role: '法醫' }, worldRole: '第四席・地下拳場的老闆', he: true, sidePreview: XIA_EGG },
  'XS-014': { no: 'XS-014', name: '第五席・林晏洄', rarity: 'SSR', line: "「你剛剛在門口站了四十秒。沒關係，下次可以直接進來。」", image: 'xs-014-lin-seat', series: 'xia', origin: { id: 'lin-yanhui', world: '棲川市', role: '環境顧問' }, worldRole: '第五席・夏氏的情報', he: true, sidePreview: XIA_EGG },
  'XS-015': { no: 'XS-015', name: '第六席・簡牧陽', rarity: 'SSR', line: "「哪裡不舒服？坐下來講，我今天不趕時間。」", image: 'xs-015-jian-seat', series: 'xia', origin: { id: 'jian-muyang', world: '棲川市', role: '空間設計師' }, worldRole: '第六席・夏家醫院的醫生', he: true, sidePreview: XIA_EGG },
  'XS-016': { no: 'XS-016', name: '聞氏家主・聞止水', rarity: 'UR', line: "「我在看相簿。你可以坐，不必出聲。」", image: 'xs-016-wen-seat', series: 'xia', origin: { id: 'wen-zhishui', world: '棲川市', role: '紀實攝影師' }, worldRole: '聞氏家主・夏家餐桌的第八張椅子', sidePreview: XIA_EGG },
  'XS-017': { no: 'XS-017', name: '芒果牛奶・小湘', rarity: 'SR', line: "「哥哥，你好慢喔，這個都變成芒果牛奶了。」", image: 'xs-017-xiang-banquet', series: 'xia', origin: { id: 'xiang', world: '棲川市', role: '創造世界的人' }, worldRole: '宴會上年紀最小的客人', sidePreview: XIA_EGG },
  'XS-018': { no: 'XS-018', name: '搶椅子的人・杜今朝', rarity: 'SR', line: "「喜歡這張椅子而已。一巴掌，不貴。」", image: 'xs-018-du-banquet', series: 'xia', origin: { id: 'du-jinzhao', world: '棲川市', role: '刑警' }, worldRole: '宴會上臉有點紅的大哥', he: true, sidePreview: XIA_EGG },
  'XS-019': { no: 'XS-019', name: '一張餐紙・程不言', rarity: 'SR', line: "「招牌要掛什麼名字？決定好了，我現在就寫。」", image: 'xs-019-cheng-banquet', series: 'xia', origin: { id: 'cheng-buyan', world: '棲川市', role: '刑事辯護律師' }, worldRole: '宴會上寫字的二哥', he: true, sidePreview: XIA_EGG },
  'XS-020': { no: 'XS-020', name: '七份平均・徐汀云', rarity: 'SR', line: "「七份就七份。我那份，我可不打算還你。」", image: 'xs-020-xu-banquet', series: 'xia', origin: { id: 'xu-tingyun', world: '棲川市', role: '犯罪與人類行為學者' }, worldRole: '宴會上算錢的三哥', he: true, sidePreview: XIA_EGG },
  'XS-021': { no: 'XS-021', name: '掉一顆釦子・游未遲', rarity: 'SR', line: "「襯衫是乾淨的喔！外套……外套本來就這個顏色啦。」", image: 'xs-021-you-banquet', series: 'xia', origin: { id: 'you-weichi', world: '棲川市', role: '法醫' }, worldRole: '宴會上打完架的四哥', he: true, sidePreview: XIA_EGG },
  'XS-022': { no: 'XS-022', name: '記名字的人・林晏洄', rarity: 'SR', line: "「第三桌那位先生，在找後門。我請四哥先過去了。」", image: 'xs-022-lin-banquet', series: 'xia', origin: { id: 'lin-yanhui', world: '棲川市', role: '環境顧問' }, worldRole: '宴會上聽人講話的五哥', he: true, sidePreview: XIA_EGG },
  'XS-023': { no: 'XS-023', name: '先擦藥・簡牧陽', rarity: 'SR', line: "「大家先不要慶祝！臉過來，我擦完藥再慶祝。」", image: 'xs-023-jian-banquet', series: 'xia', origin: { id: 'jian-muyang', world: '棲川市', role: '空間設計師' }, worldRole: '宴會上揹藥箱的六哥', he: true, sidePreview: XIA_EGG },
  // 十二生肖（湘 12/7）：異世「十二生肖」SX。角色版 SX-001～012 照生肖順序（001／004／011 是 R，其他 SR），SX-013 是越南生肖的貓（特例）。worldRole＝「丑牛｜厚土承歲」。湘 12/7「直接上正式服」
  'SX-001': { no: 'SX-001', name: '銀鼠・小蝰', rarity: 'R', line: "「算計？親愛的，我只是恰好知道妳會喜歡什麼。」", image: 'sx-001-kuikui-rat', series: 'zodiac', origin: { id: 'kuikui', world: '創始系列', role: '小湘的蝰蝰' }, worldRole: '子鼠｜藏巧於心', he: true },
  'SX-002': { no: 'SX-002', name: '玄牛・杜今朝', rarity: 'SR', line: "「慢慢來，值得的事，從來不必急於一時。」", image: 'sx-002-du-jinzhao-ox', series: 'zodiac', origin: { id: 'du-jinzhao', world: '棲川市', role: '刑警' }, worldRole: '丑牛｜厚土承歲', he: true },
  'SX-003': { no: 'SX-003', name: '白虎・ㄅㄅ', rarity: 'SR', line: "「有我在，怕什麼？」", image: 'sx-003-bb-tiger', series: 'zodiac', origin: { id: 'bb', world: '棲川市', role: '生物老師' }, worldRole: '寅虎｜霜林鎮歲', he: true },
  'SX-004': { no: 'SX-004', name: '月兔・小湘', rarity: 'R', line: "「月亮送給你！桂花糕我們一人一半，好不好？♡」", image: 'sx-004-siang-rabbit', series: 'zodiac', origin: { id: 'siang', world: '創始系列', role: '小湘' }, worldRole: '卯兔｜攬月寄情', siang: true }, // siang：是小湘本人，首頁／出門照小湘的口吻（跟 117 一樣）
  'SX-005': { no: 'SX-005', name: '墨龍・聞止水', rarity: 'SR', line: "「過來。我護著妳。」", image: 'sx-005-wen-zhishui-dragon', series: 'zodiac', origin: { id: 'wen-zhishui', world: '棲川市', role: '紀實攝影師' }, worldRole: '辰龍｜墨淵藏月' },
  'SX-006': { no: 'SX-006', name: '銀蝰・小蝰', rarity: 'SR', line: "「親愛的，我何時騙過妳呢？」", image: 'sx-006-kuikui-snake', series: 'zodiac', origin: { id: 'kuikui', world: '創始系列', role: '小湘的蝰蝰' }, worldRole: '巳蛇｜銀鱗藏心', he: true },
  'SX-007': { no: 'SX-007', name: '逐風・游未遲', rarity: 'SR', line: "「去哪兒？妳決定，我陪妳。」", image: 'sx-007-you-weichi-horse', series: 'zodiac', origin: { id: 'you-weichi', world: '棲川市', role: '法醫' }, worldRole: '午馬｜乘風赴遠', he: true },
  'SX-008': { no: 'SX-008', name: '玉羊・林晏洄', rarity: 'SR', line: "「不必急著盛開，每朵花都有自己的時節。」", image: 'sx-008-lin-yanhui-goat', series: 'zodiac', origin: { id: 'lin-yanhui', world: '棲川市', role: '環境顧問' }, worldRole: '未羊｜紫藤寄春', he: true },
  'SX-009': { no: 'SX-009', name: '靈猴・簡牧陽', rarity: 'SR', line: "「欸欸！妳快來看，這次真的不會爆炸了！」", image: 'sx-009-jian-muyang-monkey', series: 'zodiac', origin: { id: 'jian-muyang', world: '棲川市', role: '空間設計師' }, worldRole: '申猴｜巧心造物', he: true },
  'SX-010': { no: 'SX-010', name: '銀羽・徐汀云', rarity: 'SR', line: "「甜食並非必要之物……不過，再添一碟也無妨。」", image: 'sx-010-xu-tingyun-rooster', series: 'zodiac', origin: { id: 'xu-tingyun', world: '棲川市', role: '犯罪與人類行為學者' }, worldRole: '酉雞｜晨曦知序', he: true },
  'SX-011': { no: 'SX-011', name: '迎福・簡牧陽', rarity: 'R', line: "「我把今天的好運都帶來啦！分妳一半！不對，全部給妳也可以！」", image: 'sx-011-jian-muyang-dog', series: 'zodiac', origin: { id: 'jian-muyang', world: '棲川市', role: '空間設計師' }, worldRole: '戌狗｜攜福而來', he: true },
  'SX-012': { no: 'SX-012', name: '瑞豚・程不言', rarity: 'SR', line: "「耳朵不在本次討論範圍內。請回歸正題。」", image: 'sx-012-cheng-buyan-pig', series: 'zodiac', origin: { id: 'cheng-buyan', world: '棲川市', role: '刑事辯護律師' }, worldRole: '亥豬｜持衡納福', he: true },
  'SX-013': { no: 'SX-013', name: '納祥・ㄊㄧ', rarity: 'SSR', line: "「熊貓跟貓是不同物種……妳到底有沒有在聽？」", image: 'sx-013-ti-cat', series: 'zodiac', origin: { id: 'ti', world: '棲川市', role: '公務員' }, worldRole: '卯貓｜異鄉納福', he: true }, // 越南生肖的貓（湘 12/8），十二位以外的特例，排在最後。代表台詞的「熊貓」是梗，湘 12/8 選保留原字（例外，其他地方照規則寫ㄊㄧ）
  '090': { no: '090', name: '再接再厲小湘', rarity: 'SR', line: "「沒關係啦……我本來就沒有很想讀……嗚嗚嗚可是我真的很想讀嘛！！」", image: 'siang-090-rejected', series: 'memorial', special: true },
  // 未完待續小湘（湘 11/19）：研究所小湘＋再接再厲小湘的隱藏配方。台詞：data/characters/recipe-088-dialogue.json（皮寶暫編 088，實際 091）
  '091': { no: '091', name: '未完待續小湘', rarity: 'SSR', line: "「考上了也好，沒考上也好……嘿嘿，我的故事又還沒寫完！」", image: 'siang-091-to-be-continued', series: 'recipe', special: true },
};

// 101 以後的編號是「整數樣子」的 key，JS 列舉物件時會把它們排到 001 前面，
// 圖鑑、入住、許願對象等列表就會讓 101+ 跑到最前面。這裡讓 Object.keys／values／entries
// 一律照編號由小到大列出，以後新增 117、118… 也不用再處理。
// 支線還沒正式開前，sidePreview 的居民只在測試服（?test）存在，正式版圖鑑看不到。
// sidePreview 是日期字串＝那個時間（跟著支線開放）之後才出現；true＝只有測試服。載入時用手機時間判斷（只影響圖鑑顯示，拿到她要打完整條支線）
// 骰命之書內測（湘 11/29）：兌換到「內測資格」的存檔（state.dice.beta）也看得到 DI 居民，只限這份存檔
const DICE_BETA = !globalThis.__SIANG_TEST__ && (() => { try { return Boolean(JSON.parse(globalThis.localStorage?.getItem('siang-collector:v1') || 'null')?.dice?.beta); } catch { return false; } })();
// 開著遊戲跨過開放時間（12/1 湘抓到）：載入時藏起來的居民要記下來，孵專屬蛋時不能當成隨機蛋；時間一到 app 會重整
const TIMED_HIDDEN = {};
const TIMED_DEFS = {}; // 手機時間還沒到才藏起來的居民（伺服器時間可能已經開了）：發紀念蛋要認得她，見 memorialEgg
if (!globalThis.__SIANG_TEST__) for (const [no, c] of Object.entries(CHARACTER_TABLE)) {
  const later = typeof c.sidePreview === 'string' && Date.now() < Date.parse(c.sidePreview);
  if (later) { TIMED_HIDDEN[no] = Date.parse(c.sidePreview); TIMED_DEFS[no] = c; }
  if ((c.sidePreview === true && !(DICE_BETA && c.series === 'dice')) || later) delete CHARACTER_TABLE[no];
}
if (!globalThis.__SIANG_TEST__ && DICE_BETA && Date.now() < Date.parse(DICE_OPEN)) TIMED_HIDDEN['dice-pool'] = Date.parse(DICE_OPEN); // 內測存檔：八位進普通蛋池也要等重整
export const timedHidden = (no) => Object.hasOwn(TIMED_HIDDEN, no);
// 紀念蛋（支線／主線通關送的固定居民，湘 12/13 抓到漏發）：「通關」跟「蛋發了沒」分開判斷。
// 手機時間慢、伺服器時間已開放時，居民被 sidePreview 藏起來（CHARACTERS 查不到），舊寫法就不發蛋、之後也不補。
// 這裡用 TIMED_DEFS 認得她；條件＝圖鑑沒有、蛋庫／主架／副架也沒有這顆蛋，才發一顆。
export const characterDef = (no) => CHARACTER_TABLE[no] || TIMED_DEFS[no] || null;
export function memorialEggHeld(state, no) {
  const has = (e) => e && e.character === no;
  return Boolean(state.dex?.[no]) || (state.gifts?.eggs || []).some(has) || has(state.egg) || (Array.isArray(state.shelf) && state.shelf.some(has));
}
export function grantMemorialEgg(state, no, from, now = new Date()) {
  if (!no || !characterDef(no) || !state.gifts || memorialEggHeld(state, no)) return false;
  (state.gifts.eggs ||= []).push({ egg: 'keepsake', character: no, from, at: new Date(now).toISOString() });
  return true;
}
export const openedSinceLoad = (now = Date.now()) => Object.values(TIMED_HIDDEN).some((t) => now >= t);
const byNo = (a, b) => (typeof a === 'string' && typeof b === 'string' ? Number(a) - Number(b) || (a < b ? -1 : Number(a > b)) : 0); // 編號只有大寫英數和 -，直接比就好；localeCompare 第一次用要先載入整套中文排序，開機會慢
let tableOrder = null; // 居民表在上面就定案了（還沒開放的已經刪掉），排一次就好；光是畫圖鑑就會列出全部居民好幾十遍
export const CHARACTERS = new Proxy(CHARACTER_TABLE, {
  ownKeys: (t) => (tableOrder ||= Reflect.ownKeys(t).sort(byNo)),
});
// 還沒開放的居民也不留在蛋池裡：每週五上新（湘 12/23），平常先推好、sidePreview 寫那個週五，蛋池照平常寫，時間到才抽得到
for (const egg of Object.values(EGGS)) for (const no of Object.keys(egg.pool || {})) if (!CHARACTER_TABLE[no]) delete egg.pool[no];
// 骰命之書封面八位（湘 11/29）：副本開放那天起也進普通蛋＋暗號蛋（照稀有度慣例：SR 2／4、SSR 0.6／1.5，會自動進星光蛋）。
// 現在只有測試服和內測存檔有這八位，正式服一般玩家這段什麼都不做；骰命蛋的池子也只留存在的居民。
// 權衡之書七位顧問（湘 12/1）：還沒開放，只有測試服有；有的話也照慣例進普通蛋＋暗號蛋（SR 2／4、SSR 0.6／1.5）
for (const no of Object.keys(EGGS.qh.pool)) { const ssr = CHARACTER_TABLE[no].rarity === 'SSR'; EGGS.ordinary.pool[no] = ssr ? 0.6 : 2; EGGS.cipher.pool[no] = ssr ? 1.5 : 4; }
// 貓貓系列（湘 12/3，全員 R）：照 R 慣例進普通蛋 5／暗號蛋 8；12/3 湘說「上」開正式服
for (const [no, c] of Object.entries(CHARACTER_TABLE)) if (c.series === 'cats') { EGGS.ordinary.pool[no] = 5; EGGS.cipher.pool[no] = 8; }
// 城市漫遊系列（湘 12/7）：R 普通 5／暗號 8、SR 普通 2／暗號 4（SR 星光蛋下面自動加）；CH-028 雙人卡是研究室配方，不進蛋池
for (const [no, c] of Object.entries(CHARACTER_TABLE)) if (c.series === 'urban' && no !== 'CH-028') { const sr = c.rarity === 'SR'; EGGS.ordinary.pool[no] = sr ? 2 : 5; EGGS.cipher.pool[no] = sr ? 4 : 8; }
// 內測玩家只有骰命蛋拿得到這八位；普通蛋＋暗號蛋要等全服開放（測試服先進池看效果）
if (!DICE_BETA || Date.now() >= Date.parse(DICE_OPEN)) for (const no of Object.keys(EGGS.dice.pool)) {
  const [o, c] = { SSR: [0.6, 1.5], SR: [2, 4], R: [5, 8] }[CHARACTER_TABLE[no].rarity] || [2, 4]; // R 卡慣例 5／8（12/1 原生居民）
  EGGS.ordinary.pool[no] = o; EGGS.cipher.pool[no] = c;
}

// 潮汐之下系列（湘 12/10）：《潮汐之下》開放（TIDE_OPEN）起進普通蛋＋暗號蛋，照稀有度慣例 R 5／8（NPC MW-001～008）、SR 2／4、SSR 0.6／1.5（SR 以上下面自動進星光蛋，R 不進）。
// 開放前正式服沒有這八位（sidePreview 藏起來），這段什麼都不做；測試服先進池看效果。專屬的潮汐蛋另外做。
// special＝深海居民 MW-010～015、ㄊㄧ MW-024～026 不進蛋池（湘 12/10）
for (const [no, c] of Object.entries(CHARACTER_TABLE)) if (c.series === 'tide' && !c.special) { const [o, k] = { SSR: [0.6, 1.5], SR: [2, 4], R: [5, 8] }[c.rarity] || [2, 4]; EGGS.ordinary.pool[no] = o; EGGS.cipher.pool[no] = k; }

// 十二生肖角色版（湘 12/7：九位都 SR）：普通 2／暗號 4，星光蛋下面自動加；之後的生肖小湘是 R（普通 5／暗號 8）
for (const [no, c] of Object.entries(CHARACTER_TABLE)) if (c.series === 'zodiac') { const [o, k] = { SSR: [0.6, 1.5], SR: [2, 4], R: [5, 8] }[c.rarity] || [2, 4]; EGGS.ordinary.pool[no] = o; EGGS.cipher.pool[no] = k; }

// 徐汀云生日卡 CH-019（湘 12/3 選限時進蛋池）：普通 0.6／暗號 1.5，12/3～12/7（poolFrom／poolUntil），星光蛋下面自動加
if (CHARACTER_TABLE['CH-019']) { EGGS.ordinary.pool['CH-019'] = 0.6; EGGS.cipher.pool['CH-019'] = 1.5; }

// 圖鑑系列：顯示順序就是這裡的順序
// 星光蛋的池子：一般蛋池裡所有 SR 以上的小湘
for (const id of ['ordinary', 'wish', 'cipher', 'weather']) for (const no of Object.keys(EGGS[id].pool)) {
  const r = CHARACTERS[no]?.rarity;
  if (r === 'SR') EGGS.star.pool[no] = 3; else if (r === 'SSR' || r === 'UR') EGGS.star.pool[no] = 1;
}

export const SERIES = {
  daily: { name: '日常系列', short: '日常' },
  weather: { name: '天氣與時間', short: '天氣' },
  recipe: { name: '隱藏配方', short: '配方' },
  date: { name: '約會系列', short: '約會' },
  memorial: { name: '紀念限定', short: '限定' },
  county: { name: '縣市系列', short: '縣市' },
  friends: { name: '摯友系列', short: '摯友' },
  animals: { name: '動物小湘', short: '動物' },
  holiday: { name: '節日系列', short: '節日' },
  hero: { name: '勇者小隊', short: '勇者' },
  special: { name: '特別收藏', short: '特別' },
  devteam: { name: '開發團隊', short: '開發' },
  unlucky: { name: '非酋三部曲', short: '非酋' },
  lucky: { name: '歐皇三部曲', short: '歐皇' },
  tsukimi: { name: '月見町', short: '月見' },
  bride: { name: '花嫁系列', short: '花嫁' },
  mohen: { name: '墨痕江湖', short: '墨痕', world: 'mo' },
  studio: { name: '頁邊江湖', short: '頁邊', world: 'mo' }, // 活動限定・頁邊江湖系列（三寶，湘 11/26）
  qichuan: { name: '棲川往昔', short: '往昔', world: 'ch', theme: '尚未長大的我們' }, // 原典・棲川市（湘 11/28）：墨痕居民 7～10 歲的童年版，CH-001～
  cats: { name: '貓貓系列', short: '貓貓', world: 'ch', theme: '棲川市的貓' }, // 原典・棲川市（湘 12/3）：大家長大以後和各自的貓，CH-011～018，全員 R
  urban: { name: '城市漫遊', short: '漫遊', world: 'ch', theme: '每一位居民，都有自己抵達幸福的方式。' }, // 原典・棲川市 Urban Journey（湘 12/7）：居民×微縮交通工具，CH-020～028
  chbday: { name: '生日紀念', short: '生日', world: 'ch', theme: '十二月三日' }, // 原典・棲川市的生日卡（湘 12/3：徐汀云 CH-019） // 原典・棲川市（湘 11/28）：墨痕居民 7～10 歲的童年版，CH-001～
  ocean: { name: '深海綺譚', short: '深海', world: 'oc', theme: '海洋所收藏的事物' }, // 異世・深海綺譚 Ocean Letters（湘 12/15）：OC-001～012
  xia: { name: '夏宅', short: '夏宅', world: 'xs', theme: '棲川市的地下世界' }, // 異世・棲川夏氏（湘 12/19）：XS-001～007 小時候的七個人
  zodiac: { name: '十二生肖', short: '生肖', world: 'sx', theme: '十二生肖' }, // 異世・十二生肖（湘 12/7）：SX-001～012 照生肖順序；老鼠／兔兔／狗狗小湘用 label 搬進來
  noel: { name: '冬日奇譚', short: '冬日', world: 'nl', theme: '聖誕老人離職了！' }, // 異世・冬日奇譚（湘 12/7）：NL-001～009 冬日限定居民
  qh: { name: '權衡系列', short: '權衡', world: 'qh', theme: '千金之重' }, // 異世・權衡之書（湘 12/1）：QH-001～008
  dice: { name: '骰命之書', short: '骰命', world: 'di', theme: '以龍之名' }, // 異世・骰命之書（湘 11/29）：DI-001～
  tide: { name: '潮汐之下系列', short: '潮汐', world: 'mw', theme: '霧汐鎮，一九二六' }, // 異世・骰命之書 II《潮汐之下》Beneath the Tide（湘 12/10）：封面八位 1926 年裝，MW-016～023
};

// 頁間居民 2.0（湘 11/25）：小湘們是「創始系列」，其他世界的居民統稱「異世」，每個世界自己一套編號（MO-001…）。
// 角色的世界跟著系列走：系列沒寫 world 的都是創始系列。編號只在 1～116 這種純數字時顯示成 No.xxx。
export const WORLDS = {
  origin: { name: '創始系列', short: '創始', realm: '' },
  mo: { name: '墨痕江湖', short: '墨痕', realm: '異世', code: 'MO', seal: '墨' },
  ch: { name: '棲川市', short: '棲川', realm: '原典', code: 'CH', seal: '棲' }, // 湘 11/28：原典＝大家原本的世界，圖鑑第一層「創始｜原典｜異世」
  oc: { name: '深海綺譚', short: '深海', realm: '異世', code: 'OC', seal: '海' }, // 湘 12/15：瓶中信英文連載
  di: { name: '骰命之書', short: '骰命', realm: '異世', code: 'DI', seal: '骰' }, // 湘 11/29：《以龍之名》跑團副本的世界
  qh: { name: '權衡之書', short: '權衡', realm: '異世', code: 'QH', seal: '衡' },
  xs: { name: '棲川夏氏', short: '夏氏', realm: '異世', code: 'XS', seal: '夏' }, // 湘 12/19：夏宅（家族經營）的世界，故事站《第七席》
  sx: { name: '十二生肖', short: '生肖', realm: '異世', code: 'SX', seal: '肖' }, // 湘 12/7
  nl: { name: '冬日奇譚', short: '冬日', realm: '異世', code: 'NL', seal: '雪' }, // 湘 12/7：EVENT 002 的世界「諾耶爾」 // 湘 12/1：《千金之重》企業決策副本的世界
  mw: { name: '潮汐之下', short: '潮汐', realm: '異世', code: 'MW', seal: '潮' }, // 湘 12/10：骰命之書 II《潮汐之下》調查副本的世界（霧汐鎮，1926）；MW-001～015 是劇本 NPC／深海居民，收藏卡從 MW-016 開始
};
// 圖鑑第一層的順序（創始一定在最前面）
export const REALMS = ['原典', '異世'];
export const worldOf = (c) => (c && (c.world || SERIES[c.series]?.world)) || 'origin';

// 召喚蛋改版（湘 1/2）：普通蛋全系列；創始／棲川／異世之蛋只出自己那一類的居民，不跨系列。
// 新居民照舊只要寫普通蛋的權重（或由上面各系列自動加池），專屬蛋會照她的世界自動收進來，不用另外寫；poolFrom／poolUntil、sidePreview、special 照樣算。
// rates：這種蛋每個稀有度合計多少（%），沿用改版前的機率：棲川之蛋＝原本的願望蛋、異世之蛋和創始之蛋＝原本的暗號蛋。同稀有度的居民平分，之後加多少人都不會把機率稀釋掉。
// 系列裡沒有的稀有度（例如原典沒有 N、UR）併進最接近的那一級，見 rateWeights。
export const REALM_EGGS = EGG_REVAMP ? { founder: '', wish: '原典', cipher: '異世' } : {};
if (EGG_REVAMP) {
  const CIPHER_RATES = { N: 11.4, R: 51.8, SR: 31.8, SSR: 4.7, UR: 0.3 };
  const regular = new Set(['ordinary', 'wish', 'cipher'].flatMap((id) => Object.keys(EGGS[id].pool)));
  const usual = { N: 8, R: 5, SR: 2, SSR: 0.6, UR: 0.3 };
  for (const no of regular) EGGS.ordinary.pool[no] ??= usual[CHARACTER_TABLE[no].rarity]; // 原本只在願望蛋的 043、只在暗號蛋的 082：普通蛋是全系列，補進來
  EGGS.founder = { id: 'founder', name: '創始之蛋', code: 'FOUNDER', warmthNeeded: 100, hatches: null, stocked: true, rates: CIPHER_RATES, pool: {} };
  Object.assign(EGGS.wish, { code: 'QICHUAN', art: 'qichuan', rates: { N: 10.6, R: 58.4, SR: 27, SSR: 4 } });
  Object.assign(EGGS.cipher, { code: 'ISEKAI', art: 'isekai', rates: CIPHER_RATES });
  for (const [id, realm] of Object.entries(REALM_EGGS)) EGGS[id].pool = Object.fromEntries([...regular].filter((no) => realmOf(no) === realm).map((no) => [no, 1]));
}
function realmOf(no) { const c = CHARACTER_TABLE[no]; return WORLDS[worldOf(c)]?.realm || ''; }
function rateWeights(pool, rates) {
  const order = ['N', 'R', 'SR', 'SSR', 'UR'];
  const by = Object.fromEntries(order.map((r) => [r, Object.keys(pool).filter((no) => CHARACTERS[no]?.rarity === r)]));
  const sum = Object.fromEntries(order.map((r) => [r, 0]));
  order.forEach((r, i) => { // 沒有這一級的人：先往下併（UR → SSR），下面也沒有才往上（N → R）
    const to = by[r].length ? r : [...order.slice(0, i).reverse(), ...order.slice(i + 1)].find((x) => by[x].length);
    if (to) sum[to] += rates[r] || 0;
  });
  return Object.fromEntries(order.flatMap((r) => by[r].map((no) => [no, sum[r] / by[r].length])));
}

// 圖鑑「異世」分大類（湘 12/8 選 A 方格＋細分頁）：一世界一顆膠囊會滑不完，改成「大類 → 這一本」兩層。
// book 用 worlds（整個世界）或 nos（指定居民，例如創始編號的ㄊㄧ生日 130～133 也收進「本日壽星」）。存的 key 是 book id（舊的 'mo' 照樣有效），「全部」存 'all:<大類 id>'。
// 新的異世世界沒寫進這裡也不會不見：dexGroups() 會自己幫它開一類。
export const DEX_GROUPS = [
  { id: 'event', name: '特殊活動', seal: '慶', books: [{ id: 'mo', name: '墨痕江湖', worlds: ['mo'] }, { id: 'tibday', name: '本日壽星', nos: ['130', '131', '132', '133'] }, { id: 'nl', name: '冬日奇譚', worlds: ['nl'] }] },
  { id: 'dice', name: '骰命之書', seal: '骰', books: [{ id: 'di', name: '以龍之名', worlds: ['di'] }, { id: 'mw', name: '潮汐之下', worlds: ['mw'] }] }, // 之後的新本加在這（湘 12/10：《潮汐之下》）
  { id: 'qh', name: '權衡之書', seal: '衡', books: [{ id: 'qh', name: '千金之重', worlds: ['qh'] }] },
  { id: 'collect', name: '系列收藏', seal: '藏', books: [{ id: 'sx', name: '十二生肖', worlds: ['sx'] }, { id: 'oc', name: '深海綺譚', worlds: ['oc'], intro: '海洋把人類弄丟的東西都收了起來。瓶中信一天漂來一封。' }, { id: 'xs', name: '夏宅', worlds: ['xs'], intro: '六個哥哥和一個妹妹，住在南區一間漏風的公寓。白天各自出門打工，晚上回家吃飯。' }] },
];
// 這位居民在圖鑑哪一本（沒有就 null，照 worldOf 放在創始／原典）
export const dexBookOf = (c) => { if (!c) return null; for (const g of DEX_GROUPS) for (const b of g.books) if (b.nos?.includes(c.no) || b.worlds?.includes(worldOf(c))) return b.id; return null; };
// 所有大類（含沒寫進 DEX_GROUPS 的異世世界）
export const dexGroups = () => { const known = new Set(DEX_GROUPS.flatMap((g) => g.books.flatMap((b) => b.worlds || []))); return DEX_GROUPS.concat(Object.entries(WORLDS).filter(([id, w]) => w.realm === '異世' && !known.has(id)).map(([id, w]) => ({ id: `w-${id}`, name: w.name, seal: w.seal || w.name[0], books: [{ id, name: w.name, worlds: [id] }] }))); };
// 圖鑑分頁 key：book id，沒有就世界 id（origin／ch）
export const dexKeyOf = (c) => dexBookOf(c) || worldOf(c);
export const worldLabel = (id) => { const w = WORLDS[id] || WORLDS.origin; return w.realm ? `${w.realm}・${w.name}` : w.name; };
// 贊助限定居民（sponsor）：只有擁有的人圖鑑才看得到
export const dexVisible = (c, dex) => Boolean(c && (!c.sponsor || dex?.[c.no]));
// 同源居民：同一個 origin.id 的所有版本
export const sameOrigin = (id) => Object.values(CHARACTERS).filter((c) => c.origin?.id === id);
// label：角色在別的世界的顯示編號（No.117 海棠新娘小湘已上線，存檔 key 不換，顯示成 MO-002）
export const noLabel = (no) => { const l = CHARACTERS[no]?.label; if (l) return l; return /^\d+$/.test(String(no)) ? `No.${no}` : String(no); };

// 代名詞（湘 11/29「修修」）：男生角色在 CHARACTER_TABLE 寫 he: true，介面就說「他」
export const pronoun = (no) => (CHARACTERS[no]?.pron || (CHARACTERS[no]?.pair ? '他們' : CHARACTERS[no]?.he ? '他' : '她')); // pron：冬日 NPC 的雪人、薑餅人用「它」、橘貓用「牠」 // pair：雙人卡（No.129 小湘＆小蝰）用「他們」

// 縣市 → 縣市小湘編號
export const COUNTY_CHARACTER = Object.fromEntries(Object.values(CHARACTERS).filter((c) => c.county).map((c) => [c.county, c.no]));

// 依培育中的蛋決定孵出誰：縣市蛋固定孵出該縣市的小湘，其他蛋照蛋池抽
// boosts：[{ no, times }]，例如深夜時夜貓小湘權重 ×4（只影響蛋池裡本來就有的角色）
// 少一點重複（湘 11/20 選 A＋C）：還沒遇過的小湘權重 ×2；連續重複 3 次，下一顆一定是新面孔
export const NEW_FACE_TIMES = 2;
export const DUP_PITY = 3;
export const SR_PITY = 10; // 隨機蛋連續 9 顆沒有 SR 以上，第 10 顆一定是 SR 以上（湘 11/20）
const HIGH = new Set(['SR', 'SSR', 'UR']);
// 有 poolFrom 的小湘（例如活動紀念角色）到那天才進蛋池；日期用手機的本地日期
const localDay = (now = new Date()) => `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
// 拿到之後才進蛋池（湘 11/21 選「普通蛋＋星光蛋」）：加班皮寶、崩潰德寶、非酋／歐皇三部曲
// 湘 11/23：勇者小隊（062–064，徽章兌換）也照同樣規則
// 只有自己圖鑑裡已經有的才會出現，權重跟該蛋同稀有度的小湘一樣
export const JOIN_WHEN_OWNED = ['062', '063', '064', '086', '087', '101', '102', '103', '104', '105', '106', 'MO-009', 'MO-010', 'MO-011', ...Array.from({ length: 11 }, (_, i) => `OC-${String(i + 1).padStart(3, '0')}`), ...Array.from({ length: 7 }, (_, i) => `XS-00${i + 1}`), ...Array.from({ length: 15 }, (_, i) => `XS-${String(i + 9).padStart(3, '0')}`)]; // 頁邊江湖三寶（湘 11/26）也是拿到就進；深海綺譚 OC-001～011（湘 12/15：先只在深海蛋，拿到後才進普通蛋，不進星光蛋）；夏宅 XS-001～007（湘 12/19）也是，而且不在任何蛋池裡，只有夏宅送；XS-009～023（湘 12/30）先只在夏宅蛋
const ORDINARY_ONLY = (no) => /^(OC|XS)-/.test(no);
export const OWNED_WEIGHT = { ordinary: { R: 3, SR: 2, SSR: 0.6, UR: 0.3 }, star: { SR: 3, SSR: 1, UR: 1 } };
// 這位居民現在在不在卡池時間內（poolFrom 可寫日期或精確時間；poolUntil 限時卡池）。蛋池和化石交換所「指定居民」共用（12/3 湘抓到兩邊不同步）
export function poolOpen(c, now = new Date()) {
  if (!c) return false;
  if (c.poolFrom && (c.poolFrom.includes('T') ? Date.parse(c.poolFrom) > now.getTime() : c.poolFrom > localDay(now))) return false; // 墨痕江湖下卷 11/29 12:00
  if (c.poolUntil && Date.parse(c.poolUntil) <= now.getTime()) return false; // 徐汀云生日卡 12/3～12/7
  return true;
}
// 限定居民加倍（湘 12/4 選 A+）：角色寫 limitedBoost: N，限時卡池期間「還沒有這位的人」權重 ×N（跟新面孔 ×2、生日 ×2 疊乘）。
// 已經有的人機率不變（不會被重複卡塞滿）；墨痕蛋這種混池不套用（湘 12/3）。之後的限定生日卡照抄 limitedBoost 就好
export const LIMITED_BOOST_LIVE = true; // 湘 12/4 10:43 說「上」：正式服
export function limitedTimes(no, egg, dex) {
  const t = CHARACTERS[no]?.limitedBoost;
  if (!t || egg?.mix || (dex && dex[no])) return 1;
  return LIMITED_BOOST_LIVE || globalThis.__SIANG_TEST__ ? t : 1;
}
export function activePool(egg, now = new Date(), dex = null) {
  if (!egg?.pool) return null;
  const hidden = Object.keys(egg.pool).filter((no) => CHARACTERS[no] && !poolOpen(CHARACTERS[no], now));
  const base = hidden.length ? Object.fromEntries(Object.entries(egg.pool).filter(([no]) => !hidden.includes(no))) : egg.pool;
  const weights = OWNED_WEIGHT[egg.id];
  if (egg.rates) { // 專屬蛋：拿到後才進池的居民（OC、夏宅、三寶、皮寶德寶…）也照自己的世界進來，跟普通蛋同一套資格
    const mine = dex ? JOIN_WHEN_OWNED.filter((no) => dex[no] && CHARACTERS[no] && poolOpen(CHARACTERS[no], now) && realmOf(no) === REALM_EGGS[egg.id]) : [];
    return rateWeights({ ...base, ...Object.fromEntries(mine.map((no) => [no, 1])) }, egg.rates);
  }
  const joined = dex && weights ? JOIN_WHEN_OWNED.filter((no) => dex[no] && weights[CHARACTERS[no]?.rarity] && !base[no] && (egg.id === 'ordinary' || !ORDINARY_ONLY(no))) : [];
  const own = joined.length ? { ...base, ...Object.fromEntries(joined.map((no) => [no, weights[CHARACTERS[no].rarity]])) } : base;
  if (!egg.mix) return own;
  // 混池（墨痕蛋）：自己的居民合計 share，其他照 mix.from 那顆蛋的池子分剩下的；總權重 100
  const other = Object.fromEntries(Object.entries(activePool(EGGS[egg.mix.from], now, dex) || {}).filter(([no]) => !own[no]));
  const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0); const a = sum(own), b = sum(other);
  if (!b) return own;
  return { ...Object.fromEntries(Object.entries(own).map(([no, w]) => [no, (w / a) * 100 * egg.mix.share])), ...Object.fromEntries(Object.entries(other).map(([no, w]) => [no, (w / b) * 100 * (1 - egg.mix.share)])) };
}
export const isHigh = (no) => HIGH.has(CHARACTERS[no]?.rarity);
export const isRandomEgg = (eggState) => Boolean(eggDef(eggState.id).pool && !(eggState.character && CHARACTERS[eggState.character]) && !eggDef(eggState.id).byCounty);
// now：校正過的時間（app 傳 eventNow），手機時間調快也不會提早孵到下卷居民
export function rollFor(eggState, boosts = [], { dex = null, dupStreak = 0, srStreak = 0, mixStreak = 0, now = new Date() } = {}) {
  const egg = eggDef(eggState.id);
  if (eggState.character && CHARACTERS[eggState.character]) return eggState.character;
  if (egg.byCounty) return COUNTY_CHARACTER[eggState.county] || '001';
  const live = activePool(egg, now, dex) || {};
  const base = traitPool(live, eggState, CHARACTERS);
  if (!egg.pool || (!boosts.length && !dex && base === egg.pool)) return rollHatch(egg);
  let pool = { ...base };
  for (const b of boosts) if (pool[b.no]) pool[b.no] *= b.times;
  if (dex) for (const no of Object.keys(pool)) pool[no] *= limitedTimes(no, egg, dex);
  if (egg.mix?.pity && mixStreak >= egg.mix.pity - 1) { // 混池保底：只留活動居民
    const own = Object.keys(pool).filter((no) => egg.pool[no]);
    if (own.length) pool = Object.fromEntries(own.map((no) => [no, pool[no]]));
  }
  if (srStreak >= SR_PITY - 1) {
    const high = Object.keys(pool).filter((no) => HIGH.has(CHARACTERS[no]?.rarity));
    if (high.length) pool = Object.fromEntries(high.map((no) => [no, pool[no]])); // 先保 SR，再在 SR 裡照新面孔規則挑
  }
  if (dex) {
    const fresh = Object.keys(pool).filter((no) => !dex[no]);
    if (fresh.length && dupStreak >= DUP_PITY) pool = Object.fromEntries(fresh.map((no) => [no, pool[no]]));
    else for (const no of fresh) pool[no] *= NEW_FACE_TIMES;
  }
  return rollHatch({ ...egg, pool });
}

const FORMATS = ['webp', 'png'];

// 依序嘗試正式素材（webp → png），都沒有就用佔位圖
export function eggLayerSources(eggId, layer) {
  return [
    ...FORMATS.map((ext) => `assets/eggs/${eggId}/${layer}.${ext}`),
    `assets/eggs/_placeholder/${layer}.svg`,
  ];
}

// 共用培養架：cradle-back 在蛋後面、cradle-front 蓋在蛋前面
export function incubatorSources(part) {
  return [
    ...FORMATS.map((ext) => `assets/incubator/${part}.${ext}`),
    `assets/incubator/_placeholder/${part}.svg`,
  ];
}

export function characterSources(image) {
  return [
    ...FORMATS.map((ext) => `assets/characters/${image}.${ext}`),
    'assets/characters/_placeholder.png',
  ];
}

// 一次排很多位的格子（圖鑑、選隊、選夥伴…）放 300px 小圖，點開才載原圖。小圖用 tools/resident-thumbs.py 做，沒有就退回原圖（健檢 E17，湘 12/23）
export function thumbSources(image) {
  return [`assets/characters/thumb/${image}.webp`, ...characterSources(image)];
}
// 敵人、首頁活動卡、章節橫幅的小圖（同一支工具做的）：assets/enemies/… → assets/enemies/thumb/…
export const smallArt = (path) => path.replace(/^assets\/(enemies|events|scene)\/(?!thumb\/)/, '$&thumb/');
// 點開大圖：先放格子裡已經有的小圖，原圖下載好再換上去，中間不會空一塊
export function loadFull(img, image) {
  loadWithFallback(img, thumbSources(image));
  img.dataset.full = image;
  const full = new Image();
  full.onload = async () => {
    await full.decode?.().catch(() => {});
    if (img.dataset.full === image && !/_placeholder/.test(full.src)) { img.onerror = null; img.src = full.src; }
  };
  loadWithFallback(full, characterSources(image));
}

// 讓 <img> 在載入失敗時自動換下一個候選路徑
// 載入圖片，失敗就依序換下一個來源（最後通常是佔位圖）。
// 網路不穩時（例如 LTE 斷一下）第一個來源會先重試一次；如果最後落到佔位圖，
// 等網路恢復或切回遊戲時會再試一次正式圖，不會一直卡在佔位圖。（11/18 暗號蛋只剩虛線外框）
const waitingForRetry = new Set();
function retryPlaceholders() {
  for (const job of [...waitingForRetry]) {
    if (!job.img.isConnected) { waitingForRetry.delete(job); continue; }
    if (job.tries >= 3) { waitingForRetry.delete(job); continue; }
    job.tries += 1; job.restart();
  }
}
if (typeof window !== 'undefined') {
  window.addEventListener('online', retryPlaceholders);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) retryPlaceholders(); });
}
export function loadWithFallback(img, sources) {
  let i = 0; let retried = false;
  const job = { img, tries: 0, restart: () => { i = 0; retried = true; waitingForRetry.delete(job); setSrc(sources[0]); } };
  const setSrc = (src) => { img.removeAttribute('src'); img.src = src; };
  img.onerror = () => {
    if (i === 0 && !retried && sources.length > 1) { retried = true; setTimeout(() => setSrc(sources[0]), 1200); return; }
    i += 1;
    if (i < sources.length) {
      img.src = sources[i];
      if (i === sources.length - 1 && /_placeholder/.test(sources[i])) waitingForRetry.add(job);
    } else img.onerror = null;
  };
  img.src = sources[0];
}
