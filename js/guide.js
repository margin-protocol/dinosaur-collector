import { CHAPTERS as MAIN_CHAPTERS } from './battle.js';
import { LEVELS } from './affection.js';
import { guguStarsOn } from './gugu.js';
import { homeFossilOn, lineReady } from './side.js';
const workdayOn = () => MAIN_CHAPTERS.some((c) => c.id === 5); // 第五章（測試服／開放後才有）
// 玩家指引（11/18 玩家回饋：功能太多，需要指引）
// 1. 每個功能第一次打開時，小恐龍用一兩句話解說（只出現一次，玩法指南可以重看）
// 2. 新玩家的功能逐步出現：有了小湘才出現出門、轉盤、討伐、檔案館；已經在玩的人直接全部解鎖
// 存在 state.guide = { seen: [功能 id], unlocked: [功能 id] }
export const FEATURES = {
  you: { name: '你是誰', icon: 'archive', tip: '這本手記是你的。家裡的大家叫你飼養員，研究室的人叫你研究者，都是在叫你。「湘」是寫這個故事的人，偶爾會寄紙條給你。',
    named: '這本手記是你的。家裡的大家叫你{你}，有時候也叫飼養員；研究室的人叫你研究者，都是在叫你。「湘」是寫這個故事的人，偶爾會寄紙條給你。' }, // named：告訴過她名字的人看這句。只有新玩家第一次打開手記時解說（12/22 健檢 E8）
  wish: { name: '每日願望', icon: 'wish', tip: '每天三個願望：一個拍顏色、一個陪小湘或回答小恐龍、一個主題拍照。不方便拍照的時候，可以改成挑一個顏色或寫一句話。主題的照片和那句話會收進「每日相簿」，喜歡的可以挑一張掛在房間牆上。三個都完成會蓋印章。' },
  incubate: { name: '培育', icon: 'incubate', tip: '用能量幫蛋保溫，溫度滿了就能破殼。「選擇蛋」可以換別的蛋來孵；點進某一種蛋，用不到的可以「拿去換」：願望蛋、暗號蛋、天氣蛋 1 換 1，5 顆換一顆星光蛋（縣市蛋只換已經遇過的縣市；普通、紀念、約會蛋不能換）。' },
  dex: { name: '圖鑑', icon: 'dex', tip: '遇過的居民都在這裡，上面分創始、原典、異世；異世再分特殊活動、骰命之書等大類。可以照系列、稀有度或戰力排。點她看介紹、好感度和星級；重複遇到會升星，★5 之後再遇到就換成星光糖。滿級的卡會發光。' },
  bond: { name: '好感度', icon: 'bond', tip: '在首頁點小湘、摸摸頭、餵布丁，或帶她出門，好感就會上升（首頁每位每天最多 15 點，點滿了會自動換一位今天還沒滿的小湘上首頁）。升級會解鎖新台詞和小故事，討伐也會變強。第一次出門、一起打贏、合照的日期記在居民頁「我們一起做過的事」，過一兩天可能有人在首頁提起。' },
  errand: { name: '出門', icon: 'errand', tip: '選一個地方派小湘去跑腿，回來會帶能量、化石，偶爾有蛋；遠行每天可能帶回一顆縣市蛋。同時 2 趟，收集 30 位開第 3 趟。★ 是喜歡那裡的小湘；還沒回來也能叫回。', unlock: (s) => met(s) >= 1, unlockText: '有了第一位小湘' },
  wheel: { name: '小恐龍轉盤', icon: 'wheel', tip: '每天 3 次，押一點能量轉轉看，最高 5 倍。也可能槓龜，量力而為！', unlock: (s) => met(s) >= 2, unlockText: '遇見 2 位小湘' },
  battle: { name: '討伐', icon: 'battle', tip: '上面分「主線」「活動」「支線」幾頁。支線每週一換一條（換線後上一條就收起來），帶該系列的小湘（像萬物不標價帶動物小湘）戰力更高' + (homeFossilOn() ? '，打贏時每位還多 +1 化石' : '') + '。' + (lineReady('weather') ? '天氣支線《偷走天空的人》每一章會有一位天氣小湘被封存（⛓），那一章不能出戰，打贏就把她救回來。' : '') + (lineReady('friends') ? '摯友支線《無名親屬》的五個敵人都會放技能，關卡頁寫著怎麼破解（像是帶兩位摯友小湘、三位不同系列、或相遇滿 30 天的居民）。' : '') + (lineReady('daily') ? '日常支線《今天沒什麼》裡 N、R 居民戰力 +60%，平常放著的居民可以帶出來。' : '') + '每隊 1～3 位，收集越多能同時派越多隊（最多 5 隊）。選小湘上面排序點「羈絆」，已收藏的羈絆合照會列出來，成員有空就一鍵選好。長按選隊裡的小湘會跳出特訓小卡，不用離開關卡就能用徽章特訓她。好感、星級越高越強；帶敵人怕的系列（✦）打得更快。打贏過的關卡可以「連戰到天亮」，用夜戰券自動打 8 小時。主線最上面的「野外巡邏」每天換 4 隻野生小怪，打跑一隻拿徽章、能量和化石，4 隻都打跑會自動打開今日巡邏寶箱（願望蛋／星光糖／化石每天輪流，再附一份食材）。出征中的隊伍收成一行，點開看。主線每一關都有開打前、打完後的小劇場，第一次會自動播，關卡頁可以重看；第二章起，尾聲後面還有一小段「小湘的口袋」。第二到四章的 Boss 在第一次打贏以前會放一個技能（⚔️），關卡頁寫著怎麼破解。' + (workdayOn() ? '第五章起敵人會放技能（⚔️，例如扣戰力、關掉剋制或料理），關卡頁寫著怎麼破解；每關第一次打贏拿一件信物，五件收齊送一位主線限定小湘。' : '') + (guguStarsOn() ? '書靈咕咕的書架爬過的層可以點回去重刷，每層記最高星，星星每滿 3 顆自動送獎勵。' : ''), unlock: (s) => met(s) >= 3, unlockText: '遇見 3 位小湘' },
  kitchen: { name: '廚房', icon: 'kitchen', tip: '討伐撿到的食材，選 2～3 種開煮（食材夠的話可以選一次煮幾份），再餵給小湘加好感。合她口味加比較多，口味筆記會慢慢記下來。有些料理還能讓下一場討伐變強（一位只記一份，用完就沒了）。', follows: 'battle' },
  atlas: { name: '羈絆與插畫圖鑑', icon: 'atlas', tip: '出門／討伐／廚房旁邊的「圖鑑」分頁。「羈絆合照」照線索讓三位 LV5 一起出發就能收藏；「特別插畫」打倒每章 Boss、看完活動劇場就會收進來，點一下放大。', follows: 'battle' },
  archive: { name: '故事檔案館', icon: 'archive', tip: '看過的 Boss 故事、線索、支線、小湘和旅行的故事都收在這裡。館長咕咕嘴很壞，但其實都有在看。', unlock: (s) => (s.battle?.total || 0) > 0 || Object.keys(s.errands?.stories || {}).length > 0 || Object.values(s.affection || {}).some((a) => (a?.pts || 0) >= LEVELS[2]), unlockText: '第一次討伐、發現旅行故事，或任一位小湘好感 Lv.3' },
  research: { name: '研究室', icon: 'research', tip: '找到配方線索後，邀請兩位搭檔一起調配，倒數結束就能領紀念蛋。研究筆記會記下「A ＋ B → 成果」，點已找到的配方會自動帶入兩位，按一下就能開始調配。完成的配方可以再調配，再拿一顆紀念蛋讓配方小湘升星。調配中的兩位不能出門或討伐；用化石可以開第二個研究欄位。' },
  fossils: { name: '化石交換所', icon: 'fossils', tip: '重複遇到居民、出門和討伐都會給化石。「換蛋」換能量、指定居民、約會蛋（每週 2 顆）、夜戰券或第二個研究欄位；「糖罐」買星光糖幫居民升星；「小舖」有主題配色（可以先試穿）、送小花束、今日食材，還有骰命補給（冒險卷、幸運護符、命運羽毛）。' },
  titles: { name: '稱號櫃', icon: 'titles', tip: '完成成就、活動或支線拿到的稱號都收在這裡，點研究者等級旁的稱號膠囊就能打開。一次只能戴一個，戴著才有小加成；集越多稱號還有收藏獎勵。打通系列支線點亮的系列徽章，點一下也能戴在首頁「書頁之間」旁邊（純裝飾）。' },
  dice: { name: '骰命之書', icon: 'dice', tip: '異世跑團副本《以龍之名》：選三位同行者，擲骰闖過一個個遭遇，收集八頁命運書頁，還能孵出小龍。冒險卷一天 3 張，每天第一趟走完必給一顆骰命蛋；故事開放到 12/31。', when: 'dice' },
  sudoku: { name: '每日數獨', icon: 'sudoku', tip: '在研究者手記「每天」裡。「每日一題」先挑難度（簡單／普通／困難），一天三題都是那個難度，選同難度的人題目一樣，每題解完送 10／20／30 能量；喜歡挑戰的可以玩不強制的「地獄」，沒有提示、犯錯 2 次內還是三星，三星／兩星／一星送 50／40／30 能量；之後可以一直開練習題；右上角切「頭像」後，每填滿一個 3×3 宮，那一宮就翻成一位居民（好感高的先上場），解完九位各 +3 好感。數獨也有自己的成就。「咕咕的謎題本」30 頁越翻越難，沒用提示又沒填錯就三星，集星星換化石、願望蛋和稱號。點一格再點下面的數字；⚡ 快填可以先選數字再點格子；✎ 筆記先記候選數字，提示每盤 3 次，⟲ 重來可以整盤重新開始。', when: 'sudoku' },
  xia: { name: '夏宅', icon: 'xia', tip: '首頁右邊「夏宅」或研究者手記都能進（測試中）。棲川夏氏的童年：小湘在漏風的公寓等哥哥們回家吃飯。白天在「棲川」派人出門打工，照真實時間回來，帶夏宅資金和副獎（化石、能量、願望蛋碎片…）；狠的工作錢多但惡值會漲，惡值太高容易出事。「餐桌」點名叫哥哥回家，放一道廚房煮好的菜，吃到喜歡的菜惡值和羈絆效果加倍；同一位吃滿 5 次，「起源」會開他的過去。存夠資金翻下一章，就會多一個哥哥回家、家也會升級。家裡的擺設用化石買，擺上去一直有加成。傍晚 5 點後還有哥哥沒回家，首頁會跳出提醒卡。', when: 'xia' },
  ocean: { name: '頁外來信', icon: 'ocean', tip: '首頁房間左邊的瓶子，或研究者手記「每天」都能進。第一個故事是《深海綺譚》：每天岸邊會漂來一個瓶子，裡面是海洋居民寫給你的英文信（中文翻譯點開就有）。看不懂的字點一下，會跳出這句裡的意思，還會念給你聽。讀完回答一題閱讀題：答錯可以重讀再答，不扣東西；答對了，寄信的居民會送你一顆深海蛋。之後寫一封回信（沒有對錯），信裡的東西會收進「海洋失物簿」。讀完十二封信，研究室會出現新的配方。', when: 'ocean' },
  feedback: { name: '問題反饋', icon: 'feedback', tip: '遊戲卡住、看不懂，或想跟湘分享生活，都可以從這裡寄給湘（回報問題可以只寫字）。沒有邀請碼也能寄，照片放 30 天自動刪除。湘的回覆會出現在記憶檔案裡，想收回寄過的東西也在那裡。' },
};
const count = (o) => Object.keys(o || {}).length;
// 解鎖只算自己孵到的：活動直接送的卡（例如世界愛滋日的紅絲帶・小湘，dex 有 from）不會讓新玩家一開始就跳出門
const met = (s) => Object.values(s.dex || {}).filter((d) => !d?.from).length;
export const GATED = Object.keys(FEATURES).filter((id) => FEATURES[id].unlock);

// 自動化測試預設全部解鎖、不跳說明（指引自己的測試會打開 __testGuide）
const automated = () => typeof navigator !== 'undefined' && navigator.webdriver && !globalThis.__testGuide;

export function ensureGuide(state) {
  const old = state.guide;
  if (!old || typeof old !== 'object') {
    // 第一次有這個欄位：已經在玩的人（孵過 2 顆以上或有 2 位以上小湘）直接全部解鎖
    const established = (state.hatched || 0) >= 2 || count(state.dex) >= 2;
    state.guide = { seen: [], unlocked: established ? [...GATED] : [] };
  } else {
    state.guide = { seen: Array.isArray(old.seen) ? old.seen.filter((x) => FEATURES[x]) : [], unlocked: Array.isArray(old.unlocked) ? old.unlocked.filter((x) => FEATURES[x]) : [] };
  }
  return state.guide;
}

// follows：跟著別的功能一起出現（廚房、羈絆與插畫圖鑑跟討伐同一排分頁）
export const isUnlocked = (state, id) => FEATURES[id]?.follows ? isUnlocked(state, FEATURES[id].follows) : !FEATURES[id]?.unlock || automated() || Boolean(state.guide?.unlocked?.includes(id));
export const unlockTextOf = (id) => FEATURES[id]?.unlockText || FEATURES[FEATURES[id]?.follows]?.unlockText || '';

// 檢查有沒有新解鎖的功能，有就記下來並回傳（給「新功能」提示用）
export function unlockNew(state) {
  const g = ensureGuide(state);
  const fresh = GATED.filter((id) => !g.unlocked.includes(id) && FEATURES[id].unlock(state));
  g.unlocked.push(...fresh);
  return fresh;
}

export const tipWanted = (state, id) => !automated() && Boolean(FEATURES[id]) && !state.guide?.seen?.includes(id);
export function markSeen(state, id) { const g = ensureGuide(state); if (!g.seen.includes(id)) g.seen.push(id); }
