import { CHARACTERS } from './eggs.js';

// 隱藏配方：找到配方的兩位小湘放進研究室調配 days 天（js/lab.js，湘 11/19），就會送來一顆紀念蛋，固定孵出配方小湘
// 天數一律由研究室換算成連續 24 小時，不限制天氣或時段。
// note：孵化研究室的筆記（標題、短詩、兩位搭檔的線索與找到時的句子）
export const ALL_RECIPES = [
  { id: 'strawberry-cake', target: '011', members: ['002', '005'], days: 3, text: '草莓小湘和甜點小湘一起放進研究室調配 3 天',
    note: { title: '甜甜的相遇', poem: '一位喜歡紅色，一位總把點心留給你。兩份小小的偏愛，會不會有新的味道？', clues: ['尋找喜歡甜甜紅色的夥伴', '尋找熟悉點心香氣的夥伴'], found: ['找到了甜甜的紅色。', '找到了熟悉點心香氣的夥伴。'] } },
  { id: 'rain-garden', target: '012', members: ['006', '003'], days: 2, text: '園丁小湘和雨傘小湘一起放進研究室調配 2 天',
    note: { title: '雨後花圃', poem: '有人細心照料花草，有人總在下雨時出現。雨滴落在花瓣上，會留下什麼故事？', clues: ['尋找熱愛照顧植物的夥伴', '尋找雨天常在身邊的夥伴'], found: ['有人懂得照料花草。', '有人聽得懂雨滴的聲音。'] } },
  { id: 'starry-library', target: '076', members: ['007', '010'], days: 3, text: '書頁小湘和星塵小湘一起放進研究室調配 3 天',
    note: { title: '書頁裡的星光', poem: '一位把故事收進書頁，一位把星星裝進口袋。夜深的時候，書房會不會亮起來？', clues: ['尋找收藏故事的夥伴', '尋找和星星很熟的夥伴'], found: ['書頁翻開了。', '星光落進來了。'] } },
  { id: 'sunset-film', target: '077', members: ['009', '075'], days: 3, text: '膠卷小湘和夕陽小湘一起放進研究室調配 3 天',
    note: { title: '留住黃昏', poem: '一位總是舉著相機，一位最懂黃昏的顏色。快門按下去，天空會不會停一下？', clues: ['尋找喜歡底片的夥伴', '尋找等待黃昏的夥伴'], found: ['底片裝好了。', '天空變成橘色了。'] } },
  { id: 'cat-cafe', target: '078', members: ['044', '005'], days: 2, text: '貓咪小湘和甜點小湘一起放進研究室調配 2 天',
    note: { title: '今日特餐', poem: '一位喵喵地討摸，一位端出剛做好的布丁。如果開一間店，招牌要寫什麼？', clues: ['尋找毛茸茸的夥伴', '尋找會做點心的夥伴'], found: ['有人在打呼嚕。', '布丁香飄出來了。'] } },
  { id: 'prehistoric-explorer', target: '079', members: ['051', '065'], days: 4, text: '恐龍小湘和天氣觀測師一起放進研究室調配 4 天',
    note: { title: '很久很久以前的天氣', poem: '一位來自遠古，一位看得懂天空。那時候的天空，是什麼顏色？', clues: ['尋找來自很久以前的夥伴', '尋找會觀測天空的夥伴'], found: ['地上出現了腳印。', '觀測日誌翻開了。'] } },
  { id: 'moonlit-garden', target: '080', members: ['006', '004'], days: 3, text: '園丁小湘和夜貓小湘一起放進研究室調配 3 天',
    note: { title: '只在夜裡開的花', poem: '一位白天照顧花草，一位晚上還醒著。有些花，是不是在等人說晚安？', clues: ['尋找熱愛照顧植物的夥伴', '尋找深夜還醒著的夥伴'], found: ['有人懂得照料花草。', '有人還沒睡。'] } },
  { id: 'rainbow-painter', target: '081', members: ['074', '008'], days: 3, text: '彩虹小湘和晴空小湘一起放進研究室調配 3 天',
    note: { title: '天空的畫布', poem: '一位帶來七種顏色，一位守著乾淨的藍天。如果天空借你畫畫，你想畫什麼？', clues: ['尋找帶著顏色的夥伴', '尋找喜歡藍天的夥伴'], found: ['顏料準備好了。', '畫布攤開了。'] } },
  { id: 'sleepy-together-date', target: '085', members: ['083', '084'], days: 3, text: '蝰蝰睡著版和換我睡著版一起放進研究室調配 3 天',
    note: { title: '誰先睡著了', poem: '一位看著蝰蝰睡著，一位被蝰蝰看著睡著。如果兩個都睏了，誰來顧誰？', clues: ['尋找抱著熟睡蝰蝰的夥伴', '尋找被蝰蝰守著睡覺的夥伴'], found: ['有人輕輕拍著蝰蝰。', '有人睡得好香。'] } },
  // 未完待續小湘（湘 11/19）：天數 3 天沿用皮寶建議。研究所小湘／再接再厲小湘放榜前只用暗號發送；湘 11/19 拍板：放榜確定後兩位都進普通蛋池，這組配方就人人做得出來
  { id: 'to-be-continued', target: '091', members: ['089', '090'], days: 3, text: '研究所小湘和再接再厲小湘一起放進研究室調配 3 天',
    note: { title: "還沒寫完的那一頁", poem: "有人走進了門，有人停在門外。可是路還很長，誰說故事只能有一種開頭？", clues: ["尋找正在讀性別研究的夥伴", "尋找曾在榜單前難過的夥伴"], found: ['有人抱著一疊文獻，眼睛亮亮的。', '有人把皺巴巴的通知摺好，收進口袋。'] } },
  { id:'cat-gecko', target:'097', members:['095','096'], days:3, text:'Koda 小湘和爬爬小湘一起放進研究室調配 3 天',
    note:{title:'兩個寶寶的照護日記',poem:'一邊是洗不完的床單，一邊是看不完的小腳掌。兩種不同的照顧，會寫出怎樣的一本日記？',clues:['尋找喊著老姐姐、忙著洗床單的夥伴','尋找收藏莉莉白睫角守宮照片的夥伴'],found:['虎斑貓的那一頁翻開了。','莉莉白花紋的那一頁也翻開了。']} },
  // 頁邊江湖（湘 11/26）：江湖百曉・皮寶＋千機巧匠・德寶 → UR 頁邊教主・湘寶。secret：兩位都到手才出現在研究筆記
  { id: 'margin-chief', target: 'MO-011', members: ['MO-009', 'MO-010'], days: 2, secret: true, text: '江湖百曉・皮寶和千機巧匠・德寶一起放進研究室調配 2 天',
    note: { title: '不祥的金光', poem: '一支筆寫盡天下故事，一只匣造出世間萬物。兩樣放在一起，會喚醒誰？', clues: ['尋找執筆說書的夥伴', '尋找精通千機百巧的夥伴'], found: ['話本攤開了。', '齒輪轉起來了。'] } },
  // 此生護卿（湘 11/26）：海棠新娘小湘＋聞止水 → UR 雙人卡 MO-012。secret＋bond：兩位都到手、好感都 Lv.5 才出現在研究筆記、才能調配
  { id: 'cisheng-huqing', target: 'MO-012', members: ['117', 'MO-001'], days: 3, secret: true, bond: 5, text: '海棠新娘小湘和墨衣護衛・聞止水好感都到 Lv.5 後，一起放進研究室調配 3 天',
    note: { title: '此生護卿', poem: '一位穿著嫁衣等人來接，一位帶著劍說要護她一生。這一次，誰也不用再逃。', clues: ['尋找穿著海棠嫁衣的夥伴', '尋找劍不離身的護衛'], found: ['海棠花開了。', '劍收進鞘裡了。'] } },
  // 城市漫遊（湘 12/7：「09 是配方小湘」）：專屬副駕・聞止水＋專屬乘客・小湘 → SSR 雙人卡 CH-028。secret：兩位都到手才出現在研究筆記
  { id: 'urban-together', target: 'CH-028', members: ['CH-020', 'CH-027'], days: 3, secret: true, text: '專屬副駕・聞止水和專屬乘客・小湘一起放進研究室調配 3 天',
    note: { title: '有妳的方向', poem: '一位握著方向盤，一位抱著布丁坐在副駕。沒有目的地的路，會開到哪裡？', clues: ['尋找握著方向盤的夥伴', '尋找副駕上的專屬乘客'], found: ['引擎發動了。', '副駕的安全帶扣好了。'] } },
  // Koda 沙發三部曲（湘 12/9：兩隻合成變成網購小湘）：沙發告急・小湘＋棉花雪崩・小湘 → SSR 立即購買・網購小湘
  { id: 'koda-sofa', target: '138', members: ['136', '137'], days: 3, text: '沙發告急・小湘和棉花雪崩・小湘一起放進研究室調配 3 天',
    note: { title: '那張粉紅色的沙發', poem: '一位指著坐墊上的一灘水，一位抱著滿手的棉花。沙發撐了兩次，還撐得住第三次嗎？', clues: ['尋找指著沙發坐墊的夥伴', '尋找抱著一大團棉花的夥伴'], found: ['坐墊上的水漬找到了。', '滿地的棉花也撿起來了。'] } },
  // 潮汐之下（湘 12/10）：港口老水手・ㄊㄧ＋旅館幽靈・ㄊㄧ → UR 萬象歸檔者・ㄊㄧ。secret：兩位都到手才出現在研究筆記
  { id: 'tide-archivist', target: 'MW-026', members: ['MW-024', 'MW-025'], days: 3, secret: true, text: '港口老水手・ㄊㄧ和旅館幽靈・ㄊㄧ一起放進研究室調配 3 天',
    note: { title: '資料不全', poem: '一位提著煤油燈在碼頭休假，一位抱著文件在走廊找日期。兩份沒辦完的工作，最後會交到誰的桌上？', clues: ['尋找提著煤油燈的夥伴', '尋找沒有辦退房的夥伴'], found: ['港口的燈亮了一些。', '走廊的燈飄過來了。'] } },
  // 深海綺譚（湘 12/15）：潮光海妖・小湘＋深淵鮫人・聞止水 → SSR 雙人卡 OC-012 歸潮之約。story：瓶中信第 12 章讀完（答對）才出現、才能調配
  { id: 'ocean-return', target: 'OC-012', members: ['OC-001', 'OC-002'], days: 3, secret: true, story: 'ocean', text: '讀完深海綺譚十二封信後，潮光海妖・小湘和深淵鮫人・聞止水一起放進研究室調配 3 天',
    note: { title: '請替我留一盞燈', poem: '一位走了六步就跌倒，一位在淺灘等到潮水轉向。燈旁邊，現在放著兩個杯子。', clues: ['尋找收藏人間失物的海妖', '尋找住在光照不到的地方的鮫人'], found: ['紙杯裡裝滿了小珍珠。', '深海的燈亮著。'] } },
  // 永晝・永夜（湘 12/21：「日月共軌放配方」）：永晝小湘＋永夜小湘 → UR 永恆・日月共軌小湘
  { id: 'sun-moon-orbit', target: '154', members: ['152', '153'], days: 3, text: '永晝小湘和永夜小湘一起放進研究室調配 3 天',
    note: { title: '交班的黃昏', poem: '一位不肯讓太陽下山，一位替晚歸的人點燈。她們一天只在黃昏見一次面。', clues: ['尋找不肯讓天黑的夥伴', '尋找在夜裡提燈的夥伴'], found: ['金盞花朝著太陽開了。', '提燈點亮了。'] } },
  // 夢醒小湘（湘 12/30：「兩隻一起研究就會發現是夢醒小湘」）：頭獎小湘＋發票中獎小湘 → UR 夢醒小湘。secret：兩位都到手才出現；筆記不說破是夢
  { id: 'prize-dream', target: '171', members: ['169', '170'], days: 3, secret: true, text: '頭獎小湘和發票中獎小湘一起放進研究室調配 3 天',
    note: { title: '連中兩次', poem: '一位抱著十四億上台領獎，一位拿著一千四百萬排隊兌獎。同一個七月，兩張都中，會不會太巧了一點？', clues: ['尋找穿著長禮服領獎的夥伴', '尋找把發票收進餅乾盒的夥伴'], found: ['台上的麥克風打開了。', '0714 號，請到櫃檯。'] } },
];
// 配方跟著配方小湘一起出現：她還沒開放（eggs.js sidePreview，例如寫好等週五上新的）之前，筆記、研究、調配都看不到這一組。
// 存檔照 ALL_RECIPES 留著，手機時間調來調去也不會弄丟進度。
export const RECIPES = ALL_RECIPES.filter((r) => CHARACTERS[r.target]);
// 系列標籤（湘 1/2）：隱藏配方居民除了自己的系列，也算兩位搭檔的系列（草莓蛋糕＝配方＋日常，貓咪咖啡館＝配方＋動物＋日常）。
// 剋制、主場、同系列、支線技能、系列糖、搜尋都認；圖鑑分組、收集完成度、系列徽章只看自己的 series，不會讓已經集滿的突然少一位。
// 新配方照 members 自動帶，不用另外填。
const BY_TARGET = new Map(ALL_RECIPES.map((r) => [r.target, r]));
export function seriesTags(no) {
  const own = CHARACTERS[no]?.series; if (!own) return [];
  const r = BY_TARGET.get(no);
  return r ? [...new Set([own, ...r.members.map((m) => CHARACTERS[m]?.series)])].filter(Boolean) : [own];
}
export const hasSeries = (no, series) => seriesTags(no).includes(series);
// 這幾位有沒有共同的系列標籤
export const shareSeries = (nos) => nos.length > 0 && seriesTags(nos[0]).some((s) => nos.every((no) => hasSeries(no, s)));
const str = (v) => typeof v === 'string';

// 保留舊存檔的入住日期與完成旗標作歷史資料；不再用日期發放獎勵。
export function ensureRecipes(state) {
  const old = state.recipes || {};
  state.recipes = Object.fromEntries(ALL_RECIPES.map((r) => [r.id, {
    days: Array.isArray(old[r.id]?.days) ? [...new Set(old[r.id].days.filter(str))] : [],
    done: old[r.id]?.done === true,
    ...(old[r.id]?.runs > 0 ? { runs: Math.floor(old[r.id].runs) } : {}),
  }]));
  return state.recipes;
}
