// 小湘口味（與 data/SIANG_KITCHEN_TASTE_PROFILES.json 對齊，新增角色時同步維護）
// like／dislike 是食物標籤；secret 是隱藏最愛的精確食材組合（順序無關）
export const TASTES = {
  '001': { like: '怪味', dislike: '濃甜', secret: ["mushroom", "strawberry"] }, // 原味小湘
  '002': { like: '果香', dislike: '菇香', secret: ["moon", "strawberry"] }, // 草莓小湘
  '003': { like: '奶香', dislike: '刺激', secret: ["cloud", "milk"] }, // 雨傘小湘
  '004': { like: '濃甜', dislike: '清涼', secret: ["caramel", "gear"] }, // 夜貓小湘
  '005': { like: '濃甜', dislike: '菇香', secret: ["caramel", "milk", "pudding"] }, // 甜點小湘
  '006': { like: '菇香', dislike: '怪味', secret: ["cloud", "mushroom"] }, // 園丁小湘
  '007': { like: '奶香', dislike: '刺激', secret: ["milk", "star"] }, // 書頁小湘
  '008': { like: '清涼', dislike: '濃甜', secret: ["moon", "rainbow"] }, // 晴空小湘
  '009': { like: '濃甜', dislike: '怪味', secret: ["caramel", "moon"] }, // 膠卷小湘
  '010': { like: '星光', dislike: '菇香', secret: ["cloud", "star"] }, // 星塵小湘
  '011': { like: '果香', dislike: '怪味', secret: ["cloud", "pudding", "strawberry"] }, // 草莓蛋糕小湘
  '012': { like: '菇香', dislike: '刺激', secret: ["cloud", "moon", "mushroom"] }, // 雨中花園小湘
  '013': { like: '濃甜', dislike: '刺激', secret: ["caramel", "star"] }, // 琥珀小湘
  '014': { like: '奶香', dislike: '怪味', secret: ["milk", "rainbow"] }, // 約會小湘
  '015': { like: '濃甜', dislike: '菇香', secret: ["caramel", "cloud", "star"] }, // 壽星小湘
  '016': { like: '奶香', dislike: '怪味', secret: ["gear", "milk"] }, // 臺北市小湘
  '017': { like: '星光', dislike: '菇香', secret: ["moon", "star"] }, // 新北市小湘
  '018': { like: '清涼', dislike: '酥脆', secret: ["moon", "mushroom"] }, // 基隆市小湘
  '019': { like: '果香', dislike: '怪味', secret: ["gear", "strawberry"] }, // 桃園市小湘
  '020': { like: '菇香', dislike: '濃甜', secret: ["gear", "mushroom"] }, // 新竹市小湘
  '021': { like: '酥脆', dislike: '刺激', secret: ["cloud", "gear"] }, // 新竹縣小湘
  '022': { like: '星光', dislike: '怪味', secret: ["pudding", "star"] }, // 苗栗縣小湘
  '023': { like: '酥脆', dislike: '菇香', secret: ["caramel", "gear"] }, // 臺中市小湘
  '024': { like: '奶香', dislike: '刺激', secret: ["cloud", "gear", "milk"] }, // 彰化縣小湘
  '025': { like: '清涼', dislike: '怪味', secret: ["moon", "star"] }, // 南投縣小湘
  '026': { like: '菇香', dislike: '刺激', secret: ["gear", "mushroom"] }, // 雲林縣小湘
  '027': { like: '濃甜', dislike: '清涼', secret: ["caramel", "pudding"] }, // 嘉義市小湘
  '028': { like: '星光', dislike: '怪味', secret: ["cloud", "moon", "star"] }, // 嘉義縣小湘
  '029': { like: '濃甜', dislike: '菇香', secret: ["caramel", "gear", "milk"] }, // 臺南市小湘
  '030': { like: '清涼', dislike: '濃甜', secret: ["moon", "rainbow", "star"] }, // 高雄市小湘
  '031': { like: '綿軟', dislike: '刺激', secret: ["cloud", "pudding"] }, // 屏東縣小湘
  '032': { like: '酥脆', dislike: '怪味', secret: ["gear", "moon"] }, // 宜蘭縣小湘
  '033': { like: '清涼', dislike: '濃甜', secret: ["cloud", "moon"] }, // 花蓮縣小湘
  '034': { like: '果香', dislike: '怪味', secret: ["rainbow", "strawberry"] }, // 臺東縣小湘
  '035': { like: '清涼', dislike: '刺激', secret: ["glitch", "moon"] }, // 綠島小湘
  '036': { like: '奶香', dislike: '刺激', secret: ["milk", "pudding"] }, // 摯友小湘（把拔ver）
  '037': { like: '酥脆', dislike: '怪味', secret: ["gear", "lightning"] }, // 摯友小湘（ㄊㄧver）
  '038': { like: '星光', dislike: '菇香', secret: ["rainbow", "star"] }, // 摯友小湘（史蒂芬灰ver）
  '039': { like: '清涼', dislike: '濃甜', secret: ["gear", "moon", "star"] }, // 摯友小湘（Sherry ver）
  '040': { like: '果香', dislike: '濃甜', secret: ["lightning", "strawberry"] }, // 摯友小湘（Achio ver）
  '041': { like: '菇香', dislike: '奶香', secret: ["gear", "moon", "mushroom"] }, // 摯友小湘（Bois ver）
  '042': { like: '綿軟', dislike: '刺激', secret: ["cloud", "milk"] }, // 蝰蝰♡
  '043': { like: '濃甜', dislike: '怪味', secret: ["caramel", "moon", "star"] }, // 戀愛小湘（聞止水ver）
  '044': { like: '奶香', dislike: '刺激', secret: ["milk", "pudding"] }, // 貓咪小湘
  '045': { like: '清涼', dislike: '菇香', secret: ["moon", "rainbow"] }, // 小丑魚小湘
  '046': { like: '酥脆', dislike: '綿軟', secret: ["gear", "mushroom"] }, // 螃蟹小湘
  '047': { like: '綿軟', dislike: '刺激', secret: ["cloud", "milk", "star"] }, // 無尾熊小湘
  '048': { like: '酥脆', dislike: '怪味', secret: ["gear", "pudding"] }, // 狗狗小湘
  '049': { like: '果香', dislike: '菇香', secret: ["moon", "star", "strawberry"] }, // 狐狸小湘
  '050': { like: '清涼', dislike: '怪味', secret: ["gear", "moon"] }, // 浣熊小湘
  '051': { like: '刺激', dislike: '清涼', secret: ["gear", "glitch", "lightning"] }, // 恐龍小湘
  '052': { like: '菇香', dislike: '濃甜', secret: ["mushroom", "star"] }, // 守宮小湘
  '053': { like: '酥脆', dislike: '清涼', secret: ["gear", "milk"] }, // 老鼠小湘
  '054': { like: '綿軟', dislike: '刺激', secret: ["cloud", "moon", "pudding"] }, // 企鵝小湘
  '055': { like: '果香', dislike: '菇香', secret: ["cloud", "strawberry"] }, // 兔兔小湘
  '056': { like: '濃甜', dislike: '菇香', secret: ["caramel", "strawberry"] }, // 情人節小湘
  '057': { like: '奶香', dislike: '刺激', secret: ["cloud", "milk", "star"] }, // 白色情人節小湘
  '058': { like: '酥脆', dislike: '怪味', secret: ["caramel", "cloud", "gear"] }, // 聖誕小湘
  '059': { like: '星光', dislike: '菇香', secret: ["moon", "rainbow", "star"] }, // 七夕小湘
  '060': { like: '怪味', dislike: '奶香', secret: ["glitch", "mushroom"] }, // 萬聖節小湘
  '061': { like: '果香', dislike: '怪味', secret: ["gear", "moon", "strawberry"] }, // 台灣小湘
  '062': { like: '酥脆', dislike: '怪味', secret: ["caramel", "gear"] }, // 騎士小湘
  '063': { like: '刺激', dislike: '綿軟', secret: ["glitch", "lightning", "star"] }, // 魔法師小湘
  '064': { like: '濃甜', dislike: '菇香', secret: ["caramel", "pudding"] }, // 勇者小湘
  '065': { like: '清涼', dislike: '怪味', secret: ["moon", "star"] }, // 天氣觀測師
  '066': { like: '綿軟', dislike: '刺激', secret: ["cloud", "moon"] }, // 陰天小湘
  '067': { like: '刺激', dislike: '奶香', secret: ["gear", "lightning"] }, // 打雷小湘
  '068': { like: '果香', dislike: '菇香', secret: ["star", "strawberry"] }, // 晴天小湘
  '069': { like: '綿軟', dislike: '濃甜', secret: ["cloud", "mushroom"] }, // 起霧小湘
  '070': { like: '清涼', dislike: '濃甜', secret: ["lightning", "moon"] }, // 冰雹小湘
  '071': { like: '清涼', dislike: '刺激', secret: ["cloud", "moon"] }, // 下雨小湘
  '072': { like: '奶香', dislike: '菇香', secret: ["cloud", "milk", "moon"] }, // 下雪小湘
  '073': { like: '酥脆', dislike: '奶香', secret: ["gear", "star"] }, // 大風小湘
  '074': { like: '果凍', dislike: '菇香', secret: ["rainbow", "star"] }, // 彩虹小湘
  '075': { like: '濃甜', dislike: '怪味', secret: ["caramel", "moon"] }, // 夕陽小湘
  '076': { like: '星光', dislike: '刺激', secret: ["milk", "moon", "star"] }, // 星夜書房小湘
  '077': { like: '濃甜', dislike: '怪味', secret: ["caramel", "moon", "star"] }, // 日落底片小湘
  '078': { like: '奶香', dislike: '刺激', secret: ["gear", "milk", "pudding"] }, // 貓咪咖啡館小湘
  '079': { like: '菇香', dislike: '清涼', secret: ["gear", "lightning", "mushroom"] }, // 史前探險小湘
  '080': { like: '菇香', dislike: '濃甜', secret: ["moon", "mushroom", "star"] }, // 月光花園小湘
  '081': { like: '果凍', dislike: '怪味', secret: ["cloud", "rainbow", "star"] }, // 彩虹畫家小湘
  '082': { like: '酥脆', dislike: '怪味', secret: ["gear", "rainbow"] }, // 摯友小湘（哥哥ver）
  '083': { like: '綿軟', dislike: '刺激', secret: ["cloud", "milk", "moon"] }, // 約會小湘・蝰蝰睡著版
  '084': { like: '奶香', dislike: '怪味', secret: ["milk", "pudding", "star"] }, // 約會小湘・換我睡著版
  '085': { like: '綿軟', dislike: '刺激', secret: ["cloud", "moon", "pudding"] }, // 約會小湘・雙雙睡著版
  '086': { like: '刺激', dislike: '菇香', secret: ["lightning", "star"] }, // 加班皮寶
  '087': { like: '怪味', dislike: '濃甜', secret: ["gear", "glitch"] }, // 崩潰德寶
  '088': { like: '刺激', dislike: '奶香', secret: ["lightning", "rainbow", "star"] }, // 靈感爆發小湘
  '089': { like: '奶香', dislike: '刺激', secret: ["gear", "milk", "star"] }, // 研究所小湘
  '090': { like: '濃甜', dislike: '菇香', secret: ["caramel", "cloud", "pudding"] }, // 再接再厲小湘
  '091': { like: '星光', dislike: '怪味', secret: ["cloud", "moon", "star"] }, // 未完待續小湘
  '092': { like: '清涼', dislike: '濃甜', secret: ["gear", "moon", "star"] }, // 馬祖小湘
  '093': { like: '清涼', dislike: '怪味', secret: ["cloud", "moon", "rainbow"] }, // 澎湖小湘
  '094': { like: '濃甜', dislike: '刺激', secret: ["caramel", "gear", "star"] }, // 金門小湘：貢糖＝焦糖＋酥脆，星星是守護
  '095': { like: '奶香', dislike: '刺激', secret: ["cloud", "milk", "pudding"] }, // Koda 小湘：老姐姐貓咪，軟軟的奶味（德寶補）
  '096': { like: '果香', dislike: '怪味', secret: ["moon", "rainbow", "strawberry"] }, // 爬爬小湘：守宮愛吃水果泥（德寶補）
  '097': { like: '綿軟', dislike: '刺激', secret: ["cloud", "milk", "strawberry"] }, // 貓爬小湘：Koda 的牛奶＋爬爬的草莓，中間夾一朵雲（德寶補）
  '098': { like: '酥脆', dislike: '綿軟', secret: ["caramel", "gear", "lightning"] }, // 派派ver：牌桌上的消夜要喀滋喀滋、還要提神（德寶補）
  '099': { like: '清涼', dislike: '怪味', secret: ["milk", "star", "strawberry"] }, // 公民小湘：查證完來一杯草莓牛奶，再撒一點星星（德寶補）
  '101': { like: '綿軟', dislike: '刺激', secret: ["caramel", "pudding", "star"] }, // 普通非酋小湘（德寶依皮寶口味定位補）
  '102': { like: '濃甜', dislike: '怪味', secret: ["caramel", "cloud", "milk"] }, // 中級非酋小湘（德寶依皮寶口味定位補）
  '103': { like: '清涼', dislike: '刺激', secret: ["gear", "moon", "mushroom"] }, // 究級非酋小湘（德寶依皮寶口味定位補）
  '104': { like: '果香', dislike: '怪味', secret: ["milk", "moon", "pudding"] }, // 普通歐皇小湘（德寶依皮寶口味定位補）
  '105': { like: '星光', dislike: '菇香', secret: ["caramel", "rainbow", "star"] }, // 中級歐皇小湘（德寶依皮寶口味定位補）
  '106': { like: '果凍', dislike: '怪味', secret: ["cloud", "pudding", "star"] }, // 究級歐皇小湘（德寶依皮寶口味定位補）
  '107': { like: '濃甜', dislike: '怪味', secret: ["caramel", "moon", "pudding"] }, // 府城燈籠小湘：府城燈火豆花＝布丁粉＋焦糖糖水＋月光露（冰）
  '100': { like: '濃甜', dislike: '怪味', secret: ["caramel", "milk", "star"] }, // 一萬天小湘：一萬天奶油蛋糕＝焦糖＋牛奶（奶油）＋星星糖（蠟燭的光）
  '108': { like: '果香', dislike: '怪味', secret: ["gear", "moon", "strawberry"] }, // 柴郡貓小湘：彎月莓果塔＝齒輪餅乾（酥脆塔皮）＋月光露（彎月）＋草莓（酸甜莓果餡）
  '118': { like: '果香', dislike: '怪味', secret: ["gear", "caramel", "strawberry"] }, // 島嶼守望・小湘：鳳梨酥＝齒輪餅乾（酥皮）＋焦糖（內餡）＋草莓（代替鳳梨的果香）
  '119': { like: '菇香', dislike: '刺激', secret: ["mushroom", "moon", "milk"] }, // 萬物共生・小湘：森林早餐＝魔法蘑菇＋月光露（晨露）＋牛奶
  '120': { like: '清涼', dislike: '刺激', secret: ["matcha", "moon", "mushroom"] }, // 法官ㄊㄧ：竹筍清湯＝抹茶粉（筍的清綠香）＋月光露（清湯）＋魔法蘑菇（鮮味）；雨後竹筍是墨痕江湖活動食材，創始系列不能用
  '121': { like: '滑順', dislike: '怪味', secret: ["caramel", "pudding", "strawberry"] }, // 摯友小湘（泱泱ver）：櫻桃焦糖布丁＝焦糖（焦糖醬）＋布丁粉（布丁）＋草莓（頂端的紅櫻桃）；立繪抱著布丁娃娃
  '122': { like: '滑順', dislike: '果香', secret: ["gear", "pudding", "redbean"] }, // 柴犬小湘：雞蛋布丁＝布丁粉、肉球餅乾＝齒輪餅乾、地瓜＝蜜紅豆（焦糖＋齒輪＋布丁跟 CH-003 撞了）；不喜歡番茄、酸味
  '123': { like: '奶香', dislike: '刺激', secret: ["milk", "pudding", "rainbow"] }, // 章魚小湘：雞蛋布丁＝布丁粉、鮮奶／奶油濃湯＝牛奶、彩虹果凍＝軟綿綿的海底果凍
  '124': { like: '酥脆', dislike: '果香', secret: ["cloud", "gear", "pudding"] }, // 蝦子小湘：布丁＝布丁粉、蝦味先＝齒輪餅乾（酥脆）、奶油吐司＝雲朵棉花糖（軟綿綿）；不喜歡番茄、酸味
  '125': { like: '果香', dislike: '刺激', secret: ["gear", "pudding", "strawberry"] }, // 蘋果小湘：蘋果派／蘋果布丁＝草莓（紅紅的果香）＋齒輪餅乾（派皮）＋布丁粉
  '126': { like: '果香', dislike: '刺激', secret: ["cloud", "rainbow", "strawberry"] }, // 葡萄小湘：紫色果凍＝彩虹果凍、果香＝草莓、軟軟的＝雲朵棉花糖
  '128': { like: '菇香', dislike: '刺激', secret: ["caramel", "mushroom", "tangyuan"] }, // 吃不到奇拿富小湘：奇拿富＝白玉湯圓（糯糯的米）＋焦糖（醬香的肉餡）＋魔法蘑菇（鹹香）
  '129': { like: '濃甜', dislike: '怪味', secret: ["moon", "redbean", "tangyuan"] }, // 埔里飽食記・小湘＆小蝰：另一個胃的紅豆湯圓冰＝蜜紅豆＋白玉湯圓＋月光露（冰）
  '134': { like: '果香', dislike: '刺激', secret: ["caramel", "milk", "strawberry"] }, // 指尖發表會・小湘＆小蝰：下午茶的草莓蛋糕＋焦糖奶茶
  '135': { like: '滑順', dislike: '刺激', secret: ["gear", "matcha", "pudding"] }, // 懶惰有理・小湘＆小蝰：沙發邊的布丁＋小餅乾＋一杯茶
  '136': { like: '清涼', dislike: '怪味', secret: ["cloud", "gear", "moon"] }, // 沙發告急・小湘：雲朵棉花糖＋月光露＋齒輪餅乾：洗完沙發套坐在地板上吃的那一組
  '137': { like: '綿軟', dislike: '刺激', secret: ["cloud", "milk", "sakura"] }, // 棉花雪崩・小湘：雲朵棉花糖＋牛奶＋櫻花蜜：白白粉粉軟軟，像抱在手上的棉花
  '138': { like: '濃甜', dislike: '酥脆', secret: ["caramel", "cloud", "matcha"] }, // 立即購買・網購小湘：焦糖＋抹茶＋上面一層雲朵（奶泡）：按下立即購買那天喝的那杯
  '140': { like: '清涼', dislike: '刺激', secret: ["caramel", "matcha", "star"] }, // 幕後金主・ㄊㄧ：茶几上的熱茶＋金色＝抹茶＋焦糖＋星星糖（金箔抹茶）
  '141': { like: '濃甜', dislike: '刺激', secret: ["pudding", "rainbow", "strawberry"] }, // 拾光而不藏・小湘（皮寶 12/10）：愛吃焦糖布丁、水果果凍、蜂蜜鬆餅；討厭苦、辛辣。隱藏最愛＝玻璃匣裡的彩虹果凍布丁（布丁＋彩虹＋水果）
  '142': { like: '滑順', dislike: '刺激', secret: ["pudding", "redbean", "moon"] }, // 準時下班・小湘（湘 12/11）：提著一袋布丁回家；討厭刺激（雷電糖像提神飲料）。隱藏最愛＝紅豆布丁配月光露（傍晚回家的那一套）
  '139': { like: '奶香', dislike: '怪味', secret: ["cloud", "milk", "rainbow"] }, // 洗衣機換新・小湘：牛奶＋雲朵＋彩虹果凍：白白的泡泡、表面一圈彩光，像洗衣機窗戶
  '143': { like: '奶香', dislike: '怪味', secret: ["milk", "moon", "tangyuan"] }, // 珍珠貝小湘：牛奶裡的白玉湯圓淋月光露，一顆顆發亮像珍珠
  '144': { like: '清涼', dislike: '刺激', secret: ["moon", "rainbow", "sakura"] }, // 珊瑚小湘：櫻花粉＋彩虹果凍＋月光露的冰涼果凍，像一片沒褪色的礁石
  '145': { like: '清涼', dislike: '濃甜', secret: ["matcha", "moon", "rainbow"] }, // 青蛙小湘：抹茶果凍荷葉＋彩虹（雨停的天空）＋月光露
  '146': { like: '濃甜', dislike: '清涼', secret: ["pudding", "redbean", "star"] }, // 蜥蜴小湘：黃布丁點紅豆＋星星糖，像她的黃底咖啡點點
  '147': { like: '酥脆', dislike: '怪味', secret: ["cloud", "gear", "redbean"] }, // 松鼠小湘：齒輪餅乾（橡實）＋紅豆＋雲朵棉花糖（蓬鬆的尾巴）
  '148': { like: '清涼', dislike: '怪味', secret: ["cloud", "matcha", "moon"] }, // 極光小湘：抹茶（綠色極光）＋月光露（夜晚）＋雲朵棉花糖（白白軟軟的麻糬）
  '149': { like: '濃甜', dislike: '刺激', secret: ["moon", "redbean", "strawberry"] }, // 月蝕小湘：蜜紅豆＋草莓（紅色的月亮）＋月光露
  '150': { like: '刺激', dislike: '清涼', secret: ["caramel", "lightning", "star"] }, // 日蝕小湘：焦糖（燒焦的金色日冕）＋雷電糖＋星星糖（鑽石環）
  '151': { like: '奶香', dislike: '怪味', secret: ["milk", "redbean", "strawberry"] }, // 熱浪小湘：牛奶＋蜜紅豆＋草莓（草莓牛奶冰）
  '152': { like: '濃甜', dislike: '清涼', secret: ["caramel", "milk", "sakura"] }, // 永晝小湘：焦糖牛奶＋櫻花蜜（她家那邊夏天早上喝的）
  '153': { like: '清涼', dislike: '刺激', secret: ["moon", "star", "tangyuan"] }, // 永夜小湘：月光露＋星星糖＋白玉湯圓（池塘裡的月亮）
  '154': { like: '濃甜', dislike: '怪味', secret: ["caramel", "moon", "sakura"] }, // 日月共軌小湘：焦糖（太陽）＋月光露（月亮）＋櫻花蜜（金盞花和睡蓮插在同一個杯子）
  '156': { like: '濃甜', dislike: '清涼', secret: ["caramel", "cloud", "redbean"] }, // 寒流小湘：焦糖紅豆湯＋一塊雲朵棉花糖（寒流那晚的保溫瓶）
  '157': { like: '綿軟', dislike: '刺激', secret: ["cloud", "star", "tangyuan"] }, // 暴雪小湘：雲朵棉花糖＋星星糖＋白玉湯圓（全部白色，像窗外的雪）
  '159': { like: '濃甜', dislike: '清涼', secret: ["redbean", "tangyuan"] }, // 窩沙發・小湘：蜜紅豆＋白玉湯圓（冬天端到沙發上吃的紅豆湯圓）
  '160': { like: '果香', dislike: '刺激', secret: ["strawberry", "milk", "moon"] }, // 缺黃守宮小湘：草莓果泥＋牛奶＋月亮（睫角守宮吃果泥、晚上才活動）
  '161': { like: '果香', dislike: '怪味', secret: ["milk", "sakura", "strawberry"] }, // 爬爬抱緊處理・小湘：草莓牛奶果泥淋櫻花蜜
  '162': { like: '酥脆', dislike: '刺激', secret: ["gear", "pudding", "star"] }, // 守宮家長會・小湘＆ㄊㄧ：家長會的點心，布丁配餅乾、撒星星糖
  '163': { like: '滑順', dislike: '刺激', secret: ["milk", "pudding", "strawberry"] }, // 攀那見面會・小湘＆ㄊㄧ：草莓奶酪（panna cotta），名字唸起來像攀那
  '164': { like: '果香', dislike: '怪味', secret: ["sakura", "strawberry"] }, // 橘子小湘：水果加花蜜一起煮＝果醬
  '165': { like: '滑順', dislike: '刺激', secret: ["caramel", "moon", "strawberry"] }, // 香蕉小湘：焦糖淋在冰冰的水果上＝香蕉船
  '166': { like: '濃甜', dislike: '果香', secret: ["cloud", "tangyuan"] }, // 番茄小湘：白湯圓＋棉花糖，全部都是白的，一點紅色都沒有
  '167': { like: '酥脆', dislike: '怪味', secret: ["gear", "sakura"] }, // 鳳梨小湘：餅乾皮＋花果內餡＝鳳梨酥
  '168': { like: '綿軟', dislike: '清涼', secret: ["caramel", "cloud"] }, // 冬眠小湘：焦糖＋棉花糖＝烤棉花糖（躺著就能在提燈旁邊烤）
  '169': { like: '星光', dislike: '怪味', secret: ["caramel", "sakura", "star"] }, // 頭獎小湘：焦糖＋星星糖＋櫻花蜜＝頒獎典禮掉下來的金色彩帶和花瓣
  '170': { like: '滑順', dislike: '刺激', secret: ["pudding", "redbean"] }, // 發票中獎小湘：布丁＋蜜紅豆＝對發票的時候放在旁邊的紅豆布丁
  '171': { like: '綿軟', dislike: '刺激', secret: ["cloud", "pudding", "redbean"] }, // 夢醒小湘：布丁＋蜜紅豆＋雲朵棉花糖＝發票中獎小湘的紅豆布丁，上面放一朵夢裡的雲
  '172': { like: '濃甜', dislike: '清涼', secret: ["caramel", "cloud", "tangyuan"] }, // 榴槤小湘：焦糖＋雲朵棉花糖＋白玉湯圓＝榴槤湯圓，外面軟、裡面又綿又濃
  '173': { like: '清涼', dislike: '刺激', secret: ["milk", "moon", "rainbow"] }, // 哈密瓜小湘：牛奶＋月光露＋彩虹果凍＝冰冰的哈密瓜牛奶凍
  '155': { like: '酥脆', dislike: '怪味', secret: ["gear", "milk", "sakura"] }, // 無名親屬・小湘（德寶暫稿 12/21）：愛吃餅乾、配茶；隱藏最愛＝旅人第一次來家裡做的櫻花蜜牛奶餅乾
  '158': { like: '滑順', dislike: '刺激', secret: ["milk", "mushroom", "pudding"] }, // 沒什麼事・小湘（德寶暫稿 12/22）：冰箱上放著布丁；隱藏最愛＝冰箱裡剩下的三樣
  '133': { like: '奶香', dislike: '刺激', secret: ["glitch", "milk", "moon"] }, // 奇怪的公文又增加了・ㄊㄧ：重開機熱飲＝故障晶片＋牛奶＋月光露
  '130': { like: '菇香', dislike: '刺激', secret: ["gear", "matcha", "milk"] }, // 奉公守法・ㄊㄧ：皮寶口味方向＝家常、口味適中，討厭刺激怪味；隱藏最愛＝保溫杯熱抹茶拿鐵配米果
  '131': { like: '濃甜', dislike: '怪味', secret: ["pudding", "rainbow", "star"] }, // 程序外申請人・小湘：三公尺蛋糕試吃版＝布丁＋彩虹糖＋星星糖
  '132': { like: '奶香', dislike: '怪味', secret: ["caramel", "cloud", "strawberry"] }, // 十五年，尚未結案：長椅上的生日蛋糕＝焦糖＋雲朵棉花糖＋草莓
  '127': { like: '滑順', dislike: '刺激', secret: ["milk", "redbean", "tangyuan"] }, // 紅絲帶・小湘：大家圍著一起吃的紅豆牛奶湯圓
  '109': { like: '酥脆', dislike: '怪味', secret: ["caramel", "gear", "mushroom"] }, // 白虎小湘：金穗豐收飯＝焦糖（金黃）＋齒輪餅乾（烘烤穀物）＋魔法蘑菇（濃郁香氣）
  '110': { like: '濃甜', dislike: '刺激', secret: ["caramel", "cloud", "moon"] }, // 禿小湘：月見糰子＝焦糖（蜜）＋雲朵棉花糖（白白軟軟的糰子）＋月光露（賞月）
  '111': { like: '菇香', dislike: '怪味', secret: ["gear", "milk", "mushroom"] }, // 番頭新造小湘：暖心味噌飯糰＝齒輪餅乾（烤過的米香）＋牛奶（溫暖）＋魔法蘑菇（味噌般的鹹香）
  '112': { like: '濃甜', dislike: '清涼', secret: ["caramel", "pudding", "rainbow"] }, // 太鼓新造小湘：祭典蜜糖糰子＝焦糖（蜜糖）＋布丁粉（Q 彈糰子）＋彩虹果凍（祭典的彩色）
  '113': { like: '清涼', dislike: '怪味', secret: ["cloud", "moon", "strawberry"] }, // 振袖新造小湘：櫻花茶香和菓子＝雲朵棉花糖（柔軟外皮）＋月光露（清爽茶香）＋草莓（櫻花粉色）
  '114': { like: '滑順', dislike: '刺激', secret: ["moon", "pudding", "strawberry"] }, // 花魁小湘：月下櫻花御膳＝月光露（月下）＋布丁粉（層次滑順）＋草莓（櫻花）
  '115': { like: '酥脆', dislike: '怪味', secret: ["gear", "mushroom", "strawberry"] }, // 小湘 × 律師ㄊㄧ：友情無罪雙拼飯糰＝齒輪餅乾（烤米香）＋魔法蘑菇（鹹口味）＋草莓（甜口味），兩種口味一人一顆
  '116': { like: '清涼', dislike: '刺激', secret: ["gear", "milk", "moon"] }, // 小湘 × 檢察官ㄊㄧ：真相大白雙人茶泡飯＝齒輪餅乾（米果）＋牛奶（溫暖）＋月光露（清爽茶湯）
  '117': { like: '果香', dislike: '怪味', secret: ["gear", "sakura", "strawberry"] }, // 海棠新娘小湘：海棠同心酥＝齒輪餅乾（酥脆外皮）＋櫻花蜜（海棠花香）＋草莓（淡淡果香、海棠紅）
  'MO-001': { like: '清涼', dislike: '刺激', secret: ["caramel", "pudding"] },
  'MO-005': { like: '菇香', dislike: '清涼', secret: ["mushroom", "tangyuan"] }, // 靖安司捕頭・杜今朝：最愛家常湯麵；喜歡鹹香（菇香）、不喜歡生冷（清涼）
  'MO-008': { like: '濃甜', dislike: '清涼', secret: ["caramel", "rainbow", "strawberry"] }, // 巧匠公子・簡牧陽：最愛糖葫蘆；喜歡甜（濃甜）、不喜歡苦（抹茶＝清涼） // 墨衣護衛・聞止水：最愛焦糖布丁；喜歡清淡（清涼）、不喜歡過辣（刺激）
  'MO-009': { like: '濃甜', dislike: '清涼', secret: ["osmanthus", "star"] }, // 江湖百曉・皮寶：金桂＋星星糖（桂花糕是游未遲的，湘 11/26 要兩樣）；喜歡甜食，不喜歡苦（抹茶＝清涼）
  'MO-010': { like: '清涼', dislike: '刺激', secret: ["bamboo", "matcha"] }, // 千機巧匠・德寶：竹筍＋抹茶（山筍清湯是林晏洄的）；喜歡清淡，不喜歡辣
  'MO-011': { like: '濃甜', dislike: '怪味', secret: ["osmanthus", "sakura"] }, // 頁邊教主・湘寶：金桂＋櫻花蜜（海棠金冠）；喜歡甜食，不喜歡苦怪的
  'MO-012': { like: '清涼', dislike: '刺激', secret: ["caramel", "sakura"] }, // 此生護卿：合巹酥＝焦糖（止水的布丁）＋櫻花蜜（海棠花香），各取兩人一樣
  'MO-003': { like: '濃甜', dislike: '刺激', secret: ["osmanthus", "tangyuan"] }, // 白衣仵作・游未遲：最愛桂花糕（金桂＋白玉湯圓）；喜歡甜（濃甜）、不喜歡辣（刺激）
  'MO-004': { like: '清涼', dislike: '酥脆', secret: ["matcha", "redbean"] }, // 天機閣主・徐汀云：最愛茶香點心（抹茶＋蜜紅豆）；喜歡清淡（清涼）、不喜歡油膩（酥脆）
  'MO-006': { like: '菇香', dislike: '刺激', secret: ["moon", "mushroom", "tangyuan"] }, // 無訟先生・程不言：最愛清蒸魚（月光露＋蘑菇＋湯圓）；喜歡鹹香（菇香）、不喜歡辣（刺激）
  'MO-007': { like: '菇香', dislike: '酥脆', secret: ["bamboo", "mushroom"] }, // 山野隱士・林晏洄：最愛山筍清湯（雨後竹筍＋魔法蘑菇）；喜歡蔬菜（菇香）、不喜歡酥炸（酥脆）
  // 原典・棲川往昔（湘 11/28，皮寶文案）：CH-001～010。原稿 /mnt 專案資料夾 between-pages/qichuan-ch/，沒接的文案在 docs/SIANG_CH_QICHUAN.md
  'CH-001': { like: '奶香', dislike: '刺激', secret: ["milk", "pudding", "redbean"] }, // 口味方向：雞蛋布丁、牛奶、奶油餅乾、清淡家常料理。
  'CH-002': { like: '濃甜', dislike: '怪味', secret: ["caramel", "pudding", "redbean"] }, // 口味方向：焦糖布丁、雞蛋三明治、鮮奶、奶油吐司。
  'CH-003': { like: '滑順', dislike: '刺激', secret: ["caramel", "gear", "pudding"] }, // 口味方向：蒸蛋、奶油餅乾、巧克力牛奶、飯糰，以及不需要剝殼或挑刺的食物。
  'CH-004': { like: '菇香', dislike: '清涼', secret: ["gear", "mushroom", "redbean"] }, // 口味方向：炸雞腿、咖哩飯、玉米濃湯、飯糰。
  'CH-005': { like: '濃甜', dislike: '怪味', secret: ["caramel", "milk", "redbean"] }, // 口味方向：牛奶糖、奶油餅乾、焗烤通心粉、蜂蜜鬆餅。
  'CH-006': { like: '果香', dislike: '刺激', secret: ["matcha", "sakura", "strawberry"] }, // 口味方向：西瓜、地瓜、玉米濃湯、蜂蜜吐司、蔬菜燉飯。
  'CH-007': { like: '酥脆', dislike: '清涼', secret: ["caramel", "gear", "rainbow"] }, // 口味方向：蜂蜜鬆餅、雞塊、巧克力牛奶、蛋包飯、動物造型餅乾。
  'CH-008': { like: '滑順', dislike: '果香', secret: ["cloud", "pudding", "sakura"] }, // 口味方向：雞蛋布丁、巧克力牛奶、鹽烤雞腿、奶油鬆餅、造型餅乾。
  'CH-009': { like: '酥脆', dislike: '清涼', secret: ["gear", "mushroom", "pudding"] }, // 口味方向：洋芋片、巧克力餅乾、雞腿便當、奶油餐包、布丁。
  'CH-010': { like: '果香', dislike: '怪味', secret: ["milk", "rainbow", "strawberry"] }, // 口味方向：水果拼盤、奶油義大利麵、雞蛋三明治、優格、巧克力蛋糕。
  // 原典・貓貓系列（湘 12/3，全員 R，德寶寫文案）：CH-011～018，棲川市成年版＋各自的貓。沒接的文案在 docs/SIANG_CH_CATS.md
  'CH-011': { like: '奶香', dislike: '刺激', secret: ["caramel","milk","moon"] }, // 外拍時帶的焦糖奶茶，放涼了也好喝
  'CH-012': { like: '濃甜', dislike: '怪味', secret: ["caramel","glitch","milk"] }, // 其實喜歡甜的；故障糖漿是被註腳打翻進去才發現好吃
  'CH-013': { like: '菇香', dislike: '濃甜', secret: ["lightning","mushroom","tangyuan"] }, // 值夜班喝的熱湯：菇、幾顆湯圓，加一點提神的雷電糖
  'CH-014': { like: '酥脆', dislike: '果凍', secret: ["gear","milk","redbean"] }, // 值勤時塞在口袋的餅乾、牛奶和紅豆麵包
  'CH-015': { like: '果香', dislike: '刺激', secret: ["caramel","redbean","strawberry"] }, // 開完庭獎勵自己的甜點：焦糖、紅豆、草莓
  'CH-016': { like: '清涼', dislike: '怪味', secret: ["cloud","matcha","sakura"] }, // 春天的味道：抹茶、櫻花、像雲一樣軟
  'CH-017': { like: '酥脆', dislike: '清涼', secret: ["caramel","gear","redbean"] }, // 冬天街角的烤地瓜味：甜甜的、熱熱的、脆脆的
  'CH-018': { like: '果凍', dislike: '菇香', secret: ["rainbow","star","strawberry"] }, // Koda會偷吃的那種：彩虹果凍、草莓、星星糖
  'CH-019': { like: '濃甜', dislike: '怪味', secret: ["caramel", "moon", "redbean"] }, // 口味方向：巧克力蛋糕、焦糖布丁、黑咖啡加奶。
  'CH-020': { like: '滑順', dislike: '刺激', secret: ["caramel","milk","tangyuan"] }, // 深夜便利商店的焦糖奶茶加白玉
  'CH-021': { like: '濃甜', dislike: '怪味', secret: ["gear","redbean","star"] }, // 末班車上的紅豆餅乾配星星糖
  'CH-022': { like: '刺激', dislike: '綿軟', secret: ["gear","lightning","milk"] }, // 夜班後休息站的餅乾、提神糖和熱牛奶
  'CH-023': { like: '濃甜', dislike: '果凍', secret: ["lightning","redbean","tangyuan"] }, // 雨夜熱紅豆湯圓，加一點提神的雷電糖
  'CH-024': { like: '清涼', dislike: '怪味', secret: ["caramel","matcha","milk"] }, // 開完庭便利商店的焦糖抹茶拿鐵
  'CH-025': { like: '果香', dislike: '刺激', secret: ["cloud","gear","strawberry"] }, // 自行車野餐籃裡的草莓棉花糖餅乾
  'CH-026': { like: '酥脆', dislike: '清涼', secret: ["caramel","gear","tangyuan"] }, // 送完快遞獎勵自己的焦糖酥餅配湯圓
  'CH-027': { like: '滑順', dislike: '怪味', secret: ["pudding","rainbow","sakura"] }, // 副駕專屬甜點：布丁加彩虹果凍和櫻花蜜
  'CH-028': { like: '濃甜', dislike: '刺激', secret: ["caramel","pudding","sakura"] }, // 兜風必買的焦糖布丁加櫻花蜜
  'SX-013': { like: '清涼', dislike: '刺激', secret: ["matcha", "milk", "tangyuan"] }, // 他自己查來的越南過年那碗
  // 深海綺譚 OC-001～012（湘 12/15，德寶寫）
  'OC-001': { like: '滑順', dislike: '刺激', secret: ["milk", "tangyuan"] }, // 牛奶裡泡著一顆一顆的湯圓，像杯子裡裝滿的小珍珠。
  'OC-002': { like: '清涼', dislike: '濃甜', secret: ["matcha", "moon"] }, // 冷、苦、帶一點光，是她門口那片海水的味道。
  'OC-003': { like: '濃甜', dislike: '刺激', secret: ["caramel", "mushroom"] }, // 瑪格麗特號廚房飄出來的味道，焦糖燒焦的甜，加上燉洋菇。
  'OC-004': { like: '奶香', dislike: '怪味', secret: ["milk", "strawberry"] }, // 鮮奶油加草莓，是他在瓶中信裡讀到、人類慶祝出生那天吃的蛋糕。
  'OC-005': { like: '刺激', dislike: '綿軟', secret: ["lightning", "redbean"] }, // 開庭前含一顆紅豆糖配雷電糖，甜的穩住，電的讓腦袋醒。
  'OC-006': { like: '奶香', dislike: '怪味', secret: ["milk", "redbean", "star"] }, // 黑白分明的紅豆牛奶，加上他換氣時才看得到的星星。
  'OC-007': { like: '濃甜', dislike: '怪味', secret: ["caramel", "lightning", "strawberry"] }, // 會在嘴裡跳的派對口味：焦糖的甜、雷電糖的劈啪、草莓的酸。送完一整天的信，他想吃點熱鬧的。
  'OC-008': { like: '果香', dislike: '刺激', secret: ["cloud", "sakura", "star"] }, // 他編好夢用的三樣材料：棉花糖當枕頭，櫻花蜜當香味，星星糖放進深海裡沒有的星星。
  'OC-009': { like: '怪味', dislike: '綿軟', secret: ["gear", "glitch", "strawberry"] }, // 虎鯊什麼都往嘴裡放，他偏愛有咬勁、帶點怪味的；草莓是他唯一承認的正常口味。
  'OC-010': { like: '酥脆', dislike: '怪味', secret: ["gear", "pudding", "rainbow"] }, // 防水小包裡的固定班底。別的點心他都分給別人，只有這一組，他會替自己留一份。
  'OC-011': { like: '清涼', dislike: '濃甜', secret: ["glitch", "matcha", "moon"] }, // 深海泡的茶：抹茶的苦、月光露的涼，最後那一滴故障糖漿，是他替自己加的條款。
  'OC-012': { like: '滑順', dislike: '怪味', secret: ["caramel", "moon", "tangyuan"] }, // 兩個杯子的味道：焦糖是那杯很難喝的咖啡，湯圓是杯子裡裝滿的小珍珠，月光露是門外那盞在水裡燒的燈。
  'XS-001': { like: '滑順', dislike: '怪味', secret: ["pudding", "strawberry"] }, // 三哥帶她去巷口小店，第一次買給她的那個草莓布丁。
  'XS-002': { like: '菇香', dislike: '怪味', secret: ["lightning", "moon", "mushroom"] }, // 他愛喝放很多薑的湯：蘑菇是湯，雷電糖是薑的辣，月光露是散場走回家那段路。
  'XS-003': { like: '清涼', dislike: '濃甜', secret: ["matcha", "milk"] }, // 醬汁不要太甜的二哥：抹茶加牛奶，一顆糖都不放。
  'XS-004': { like: '濃甜', dislike: '怪味', secret: ["caramel", "redbean", "tangyuan"] }, // 喜歡燉到化開的東西：紅豆煮爛、湯圓煮軟，焦糖算他偷偷加價的那一匙。
  'XS-005': { like: '果香', dislike: '綿軟', secret: ["caramel", "strawberry", "tangyuan"] }, // 他最愛的糖醋排骨：草莓是酸、焦糖是甜，湯圓假裝是肉。
  'XS-006': { like: '奶香', dislike: '刺激', secret: ["cloud", "milk", "mushroom"] }, // 奶油燉菜：牛奶、蘑菇，再加一朵煮化的棉花糖。
  'XS-007': { like: '滑順', dislike: '刺激', secret: ["cloud", "pudding", "tangyuan"] }, // 滑嫩的蒸蛋：布丁、湯圓、棉花糖，三樣都不用咬。
  'XS-008': { like: '清涼', dislike: '濃甜', secret: ["moon", "sakura"] }, // 月光露加一點櫻花蜜，顏色像那天捧花的花瓣，喝起來涼涼的，不辣。
  'XS-009': { like: '滑順', dislike: '怪味', secret: ["pudding", "star", "strawberry"] }, // 草莓布丁上面撒星星糖，她說這樣看起來比較貴。
  'XS-010': { like: '菇香', dislike: '怪味', secret: ["caramel", "lightning", "mushroom"] }, // 還是那碗放很多薑的湯：蘑菇熬湯，雷電糖當薑，焦糖是小湘偷偷替他加的紅糖。
  'XS-011': { like: '清涼', dislike: '濃甜', secret: ["matcha", "pudding"] }, // 一點點苦的抹茶布丁，不淋焦糖。二哥說甜度要寫進合約。
  'XS-012': { like: '綿軟', dislike: '怪味', secret: ["cloud", "redbean"] }, // 鬆鬆軟軟的紅豆蛋糕：雲朵棉花糖當鮮奶油，紅豆一顆一顆數過。
  'XS-013': { like: '果香', dislike: '綿軟', secret: ["strawberry", "tangyuan"] }, // 酸酸甜甜的糖醋排骨：草莓做醬汁，湯圓炸過當肉。不加焦糖，長大以後他比較愛酸。
  'XS-014': { like: '奶香', dislike: '刺激', secret: ["milk", "moon"] }, // 半夜的熱牛奶，加一點月光露。他說睡不著的人都喝這個，他自己不喝，因為他沒有要睡。
  'XS-015': { like: '滑順', dislike: '刺激', secret: ["moon", "pudding"] }, // 滑嫩的冷布丁蒸蛋：布丁粉蒸熟，淋上月光露，病人也能吃。
  'XS-016': { like: '清涼', dislike: '濃甜', secret: ["matcha", "star"] }, // 抹茶和星星糖，苦的裡面有一點亮亮的。桌上那個布丁她沒有吃，她說是留給別人的。
  'XS-017': { like: '果凍', dislike: '怪味', secret: ["cloud", "rainbow"] }, // 冰冰涼涼的雲朵配彩虹果凍，很像那天晚上那盒融掉的芒果冰淇淋。
  'XS-018': { like: '菇香', dislike: '怪味', secret: ["lightning", "mushroom", "star"] }, // 熱熱辣辣的蘑菇湯，浮著一點星星糖，很像宴會廳天花板的水晶燈掉進碗裡。
  'XS-019': { like: '清涼', dislike: '濃甜', secret: ["matcha", "rainbow"] }, // 不太甜的抹茶果凍，切成七塊一樣大的，他拿尺量過。
  'XS-020': { like: '濃甜', dislike: '清涼', secret: ["caramel", "redbean", "star"] }, // 一顆金箔包的巧克力：焦糖在外面，紅豆當夾心，最外層一閃一閃的是星星糖。
  'XS-021': { like: '濃甜', dislike: '綿軟', secret: ["caramel", "tangyuan"] }, // 焦糖煮到有點焦，裹著湯圓，外面黏黏脆脆的，他說這叫沒有骨頭的糖醋排骨。
  'XS-022': { like: '奶香', dislike: '刺激', secret: ["milk", "star", "tangyuan"] }, // 牛奶湯圓，上面撒星星糖。他小時候在別人家窗外看過一次，記得那碗是什麼顏色。
  'XS-023': { like: '滑順', dislike: '怪味', secret: ["pudding", "rainbow"] }, // 涼涼滑滑的彩虹果凍布丁，嘴角破皮的人也能吃。
  'SX-001': { like: '星光', dislike: '清涼', secret: ["glitch", "star", "strawberry"] }, // 錦囊裡藏的星星糖
  'SX-004': { like: '綿軟', dislike: '怪味', secret: ["cloud", "moon", "sakura"] }, // 月宮的味道
  'SX-011': { like: '濃甜', dislike: '清涼', secret: ["caramel", "star", "tangyuan"] }, // 過年吃的好運湯圓
  'SX-002': { like: '滑順', dislike: '刺激', secret: ["matcha", "redbean", "tangyuan"] }, // 秋收夜田邊煮的紅豆湯圓甜湯
  'SX-003': { like: '綿軟', dislike: '怪味', secret: ["cloud", "lightning", "milk"] }, // 外面辣、裡面軟的雷電棉花糖牛奶
  'SX-005': { like: '清涼', dislike: '濃甜', secret: ["matcha", "moon", "star"] }, // 像潭水一樣涼的月光抹茶
  'SX-006': { like: '濃甜', dislike: '清涼', secret: ["caramel", "glitch", "strawberry"] }, // 甜裡藏一點怪味，像他的圈套
  'SX-007': { like: '酥脆', dislike: '滑順', secret: ["gear", "lightning", "moon"] }, // 趕夜路的乾糧、提神糖和月光露
  'SX-008': { like: '果香', dislike: '刺激', secret: ["milk", "sakura", "tangyuan"] }, // 花開那天煮的櫻花湯圓牛奶
  'SX-009': { like: '果凍', dislike: '清涼', secret: ["gear", "rainbow", "strawberry"] }, // 喀滋又會晃的工坊點心
  'SX-010': { like: '濃甜', dislike: '怪味', secret: ["redbean", "sakura", "tangyuan"] }, // 書房櫃子裡的紅豆櫻花湯圓
  'SX-012': { like: '滑順', dislike: '怪味', secret: ["cloud", "matcha", "pudding"] }, // 軟、甜、苦剛好平衡的抹茶布丁
  // 異世・冬日奇譚 冬日限定居民 NL-001～009（文案皮寶 12/7，德寶照湘的寫作規則修；UR 在冬日蛋極低機率）
  "NL-001": { like: "濃甜", dislike: "刺激", secret: ["caramel", "pudding", "tangyuan"] }, // 冬至的湯圓掉進焦糖布丁裡
  "NL-002": { like: "酥脆", dislike: "濃甜", secret: ["caramel", "gear", "moon"] }, // 暗房外配熱茶的焦糖脆餅，淋一點月光露
  "NL-003": { like: "濃甜", dislike: "刺激", secret: ["matcha", "milk", "redbean"] }, // 整理登記簿到半夜時喝的抹茶紅豆牛奶
  "NL-004": { like: "清涼", dislike: "怪味", secret: ["moon", "redbean", "star"] }, // 送信路上喝的月光紅豆露，撒一把星星糖
  "NL-005": { like: "菇香", dislike: "濃甜", secret: ["milk", "mushroom"] }, // 巡夜回來喝的蘑菇牛奶濃湯
  "NL-006": { like: "酥脆", dislike: "怪味", secret: ["gear", "matcha", "redbean"] }, // 協商休息時間端出來的抹茶紅豆餅乾
  "NL-007": { like: "奶香", dislike: "刺激", secret: ["cloud", "milk", "sakura"] }, // 馴鹿棚值班時喝的櫻花蜜雲朵熱牛奶
  "NL-008": { like: "酥脆", dislike: "菇香", secret: ["caramel", "gear", "matcha"] }, // 修機器修到一半配的抹茶焦糖齒輪餅乾
  "NL-009": { like: "綿軟", dislike: "怪味", secret: ["pudding", "star", "tangyuan"] }, // 木屋餐桌上的星星湯圓布丁
  "NL-010": { like: "滑順", dislike: "菇香", secret: ["caramel", "lightning", "pudding"] }, // 逃亡途中補充體力的雷電糖焦糖布丁
  "NL-011": { like: "奶香", dislike: "刺激", secret: ["caramel", "redbean"] }, // 小時候媽媽煮的焦糖紅豆湯
  "NL-012": { like: "清涼", dislike: "綿軟", secret: ["matcha", "milk", "star"] }, // 值夜班喝的星星糖抹茶牛奶
  "NL-013": { like: "清涼", dislike: "刺激", secret: ["cloud", "milk", "tangyuan"] }, // 白白軟軟像一碗雪的雲朵湯圓牛奶
  "NL-014": { like: "酥脆", dislike: "菇香", secret: ["gear", "star", "strawberry"] }, // 拆信拆到半夜吃的草莓星星餅乾
  "NL-015": { like: "清涼", dislike: "綿軟", secret: ["caramel", "matcha", "moon"] }, // 下午協商時那杯焦糖抹茶咖啡
  "NL-016": { like: "奶香", dislike: "清涼", secret: ["pudding", "tangyuan"] }, // 艾爾文分給牠的布丁湯圓（遊戲裡）
  "NL-017": { like: "酥脆", dislike: "奶香", secret: ["gear", "lightning", "star"] }, // 維修室裡的雷電星星齒輪餅乾
  // 異世・骰命之書《以龍之名》（湘 11/29，皮寶文案、湘交立繪）：DI-001 通關 SSR 小龍＋封面八位職業卡 DI-002～009。原稿 /mnt 專案資料夾 dice-book/copy/
  'DI-001': { like: '濃甜', dislike: '刺激', secret: ["caramel", "redbean", "sakura"] }, // 會噴火卻怕辣；最愛甜甜的焦糖、紅豆和櫻花蜜
  'DI-002': { like: '滑順', dislike: '刺激', secret: ["matcha", "moon", "pudding"] }, // 野外也帶得走的布丁，配一點清涼的月光露和抹茶
  'DI-003': { like: '濃甜', dislike: '怪味', secret: ["caramel", "matcha", "pudding"] }, // 保留焦糖布丁的偏好，再配一點抹茶的苦
  'DI-004': { like: '菇香', dislike: '刺激', secret: ["milk", "mushroom", "tangyuan"] }, // 研究結束後慢慢喝的菌菇奶油濃湯，加幾顆湯圓
  'DI-005': { like: '酥脆', dislike: '濃甜', secret: ["gear", "redbean"] }, // 烤得酥脆的麵包夾一點紅豆，簡單紮實
  'DI-006': { like: '果香', dislike: '怪味', secret: ["moon", "sakura", "strawberry"] }, // 風味乾淨、層次分明的果香，像一杯淡淡的果茶
  'DI-007': { like: '菇香', dislike: '濃甜', secret: ["matcha", "mushroom", "sakura"] }, // 菌菇、野菜與保留原味的料理；討厭口味湘 11/29 定為濃甜（原稿刺激，避免跟游未遲一樣）
  'DI-008': { like: '奶香', dislike: '怪味', secret: ["gear", "milk", "tangyuan"] }, // 奶油餅乾、牛奶甜點，可以帶進工坊隨手吃的東西
  'DI-009': { like: '濃甜', dislike: '刺激', secret: ["pudding", "sakura", "strawberry"] }, // 旅途中收集各地的布丁，最愛草莓櫻花布丁
  // 《潮汐之下》霧汐鎮 NPC R 卡 MW-001～008（湘 12/10「r卡文案給你寫」，德寶寫，docs/MW_TIDE_NPC_R.md）
  'MW-001': { like: '奶香', dislike: '刺激', secret: ["cloud","matcha","milk"] }, // 他開給失眠病人的睡前熱飲：熱牛奶調一點抹茶，浮兩顆棉花糖
  'MW-002': { like: '濃甜', dislike: '怪味', secret: ["caramel","matcha","redbean"] }, // 書房裡配濃茶的點心：焦糖煮紅豆，旁邊一杯抹茶
  'MW-003': { like: '滑順', dislike: '刺激', secret: ["milk","pudding","sakura"] }, // 晚宴的最後一道：櫻花蜜淋在奶酪上，六份
  'MW-004': { like: '酥脆', dislike: '濃甜', secret: ["gear","moon","redbean"] }, // 教區廚房的簡單點心：硬餅乾抹蜜紅豆，配一杯月光露
  'MW-005': { like: '刺激', dislike: '綿軟', secret: ["gear","lightning","matcha"] }, // 守夜用的：一壺濃茶配齒輪餅乾，再丟一顆雷電糖提神
  'MW-006': { like: '果凍', dislike: '濃甜', secret: ["glitch","moon","rainbow"] }, // 像水母標本的那種：彩虹果凍泡在月光露裡，滴一點故障糖漿
  'MW-007': { like: '果香', dislike: '怪味', secret: ["gear","milk","strawberry"] }, // 她自己的早餐：草莓果醬抹餅乾，配一杯熱牛奶，通常站在廚房裡吃完
  'MW-008': { like: '星光', dislike: '刺激', secret: ["rainbow","star","tangyuan"] }, // 退潮後的沙灘：彩虹果凍是海玻璃，星星糖是海星，白玉湯圓是珍珠
  // 異世・骰命之書 II《潮汐之下》潮汐之下系列 Beneath the Tide（湘 12/10 文案、立繪）：封面八位穿 1926 年裝，MW-016～023。文案記錄 docs/MW_TIDE_1926.md
  'MW-016': { like: '滑順', dislike: '怪味', secret: ["moon","pudding","star"] }, // 霧夜裡的星光布丁：布丁配月光露，撒幾顆星星糖
  'MW-017': { like: '果香', dislike: '刺激', secret: ["moon","sakura","tangyuan"] }, // 花茶湯圓：櫻花蜜兌月光露，煮幾顆白玉湯圓
  'MW-018': { like: '清涼', dislike: '濃甜', secret: ["gear","matcha","moon"] }, // 準時的下午茶：冷泡抹茶兌月光露，配一片齒輪餅乾
  'MW-019': { like: '菇香', dislike: '怪味', secret: ["gear", "mushroom", "tangyuan"] }, // 旅館的蘑菇濃湯，配烤硬的餅乾，再加幾顆湯圓，吃得飽
  'MW-020': { like: '清涼', dislike: '刺激', secret: ["matcha", "milk", "moon"] }, // 暗房外的抹茶牛奶，兌一點月光露放涼了喝
  'MW-021': { like: '濃甜', dislike: '清涼', secret: ["cloud","redbean","star"] }, // 雨天的紅豆湯，丟幾顆棉花糖和星星糖，甜到不想出門
  'MW-022': { like: '酥脆', dislike: '怪味', secret: ["cloud", "gear", "star"] }, // 工具箱裡的點心：齒輪餅乾夾棉花糖，撒幾顆星星糖
  'MW-023': { like: '濃甜', dislike: '怪味', secret: ["caramel","star","strawberry"] }, // 糖果盒裡的那幾顆：草莓、焦糖、星星糖
  // 異世・骰命之書 II《潮汐之下》（湘 12/10）：深海居民 MW-010～015（結局後孵化）、ㄊㄧ MW-024／025（隱藏彩蛋）、MW-026（研究室配方）。文案記錄 docs/MW_TIDE_HATCH_TI.md
  'MW-010': { like: '綿軟', dislike: '刺激', secret: ["cloud","moon","tangyuan"] }, // 睡前的宵夜：月光露煮白玉湯圓，放一顆雲朵棉花糖
  'MW-011': { like: '星光', dislike: '怪味', secret: ["milk","rainbow","star"] }, // 一盤會反光的點心：牛奶彩虹果凍，撒星星糖
  'MW-012': { like: '果凍', dislike: '酥脆', secret: ["rainbow","sakura","tangyuan"] }, // 咬下去沒有聲音的點心：彩虹果凍、白玉湯圓，淋櫻花蜜
  'MW-013': { like: '滑順', dislike: '怪味', secret: ["pudding","redbean","tangyuan"] }, // 照著飼主的點法：布丁、蜜紅豆、白玉湯圓
  'MW-014': { like: '奶香', dislike: '刺激', secret: ["cloud","milk","redbean"] }, // 睡前的熱紅豆牛奶，放一顆雲朵棉花糖
  'MW-015': { like: '清涼', dislike: '濃甜', secret: ["matcha","mushroom","star"] }, // 一個人慢慢吃的：洞裡長的魔法蘑菇配抹茶，放一顆星星糖
  'MW-024': { like: '酥脆', dislike: '刺激', secret: ["gear","matcha"] }, // 船上那種硬餅乾，配一壺濃茶
  'MW-025': { like: '清涼', dislike: '刺激', secret: ["milk","moon","sakura"] }, // 旅館深夜的熱飲：牛奶兌櫻花蜜和月光露
  'MW-026': { like: '奶香', dislike: '刺激', secret: ["gear","glitch","milk"] }, // 辦公桌上那杯：牛奶配齒輪餅乾，加一點故障糖漿（他說是墨水味）
  'QH-001': { like: '滑順', dislike: '怪味', secret: ["milk", "pudding", "tangyuan"] }, // 滑順的布丁和湯圓；皮寶依十二種口味定「滑順／怪味」
  'QH-002': { like: '菇香', dislike: '濃甜', secret: ["matcha", "mushroom", "tangyuan"] }, // 清淡、有鮮味的湯；討厭過甜（皮寶：清淡、鮮味／過甜、重辣）
  'QH-003': { like: '奶香', dislike: '刺激', secret: ["caramel", "milk"] }, // 焦糖布丁；討厭重辣（皮寶：甜味、奶香／重辣、過鹹）
  'QH-004': { like: '清涼', dislike: '怪味', secret: ["matcha", "moon", "tangyuan"] }, // 清淡、沒有負擔的料理（皮寶：清淡、鮮味／油膩、重鹹）
  'QH-005': { like: '刺激', dislike: '濃甜', secret: ["lightning", "mushroom"] }, // 鹹香帶點辣，宵夜型（皮寶：鹹香、辛辣／過甜、酸味）
  'QH-006': { like: '清涼', dislike: '濃甜', secret: ["matcha", "mushroom"] }, // 鮮味與微苦，像一杯濃茶（皮寶：鮮味、苦味／過甜、油膩）
  'QH-007': { like: '菇香', dislike: '怪味', secret: ["moon", "mushroom", "strawberry"] }, // 自己種的香草和菌菇，清淡帶鮮（皮寶：鮮味、清淡／油膩、過鹹）
  'QH-008': { like: '濃甜', dislike: '清涼', secret: ["gear", "redbean", "tangyuan"] }, // 甜甜鹹鹹的點心，最好能分給大家（皮寶：甜味、鹹香／苦味、酸味）
  // 骰命之書原生居民（湘 12/1，文案皮寶、湘交立繪）：DI-010 伊萊恩、DI-011 雷格、DI-012 薇拉，R 卡，時間點在故事之後
  'DI-010': { like: '清涼', dislike: '刺激', secret: ["milk", "redbean"] }, // 溫和奶香＋自然甜味的熱食（熱牛奶煮紅豆），想起和米菈的早餐，想起和米菈的早餐；稿子寫「清爽」，遊戲裡最接近的口味是清涼
  'DI-011': { like: '菇香', dislike: '濃甜', secret: ["mushroom", "gear", "star"] }, // 帶煙燻香氣的樸實熱食（烤菇配硬餅乾，星空下營火邊的味道）；稿子寫「鹹香」，遊戲裡最接近的口味是菇香
  'DI-012': { like: '果香', dislike: '怪味', secret: ["strawberry", "cloud", "matcha"] }, // 濃郁果香、口感柔軟的甜點配茶（草莓、雲朵棉花糖、抹茶）
};
