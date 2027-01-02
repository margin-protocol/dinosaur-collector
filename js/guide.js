import { EGG_REVAMP, CIPHER_EGG, WISH_EGG } from './egg-names.js';
import { CHAPTERS as MAIN_CHAPTERS } from './battle.js';
import { LEVELS } from './affection.js';
import { guguStarsOn } from './gugu.js';
import { homeFossilOn, lineReady } from './side.js';
import { ordersOn } from './kitchen-orders.js';
import { STORY_END_AT } from './dice.js';
import { eggOn as xiaEggOn } from './xia.js';
import { memoryOn } from './xia-memory-rules.js';

const xiaMemory = memoryOn() ? '七章都看完，家宅客廳會多一扇「大哥的房間」，「起源」下面也進得去：派大哥打工、六個哥哥一起吃晚餐，各拿一包碎片，三包拼成一樣舊東西，就能看那一天發生的事。' : ''; // 1/17 大哥生日開
const xiaEgg = xiaEggOn() ? '前導和每一章看完送一顆夏宅蛋，之後每週第一次六個哥哥都回家吃晚餐再送兩顆，到培育室的「選擇蛋」孵，會遇到長大以後的他們。' : ''; // 12/31 正式服開了
const workdayOn = () => MAIN_CHAPTERS.some((c) => c.id === 5); // 第五章（測試服／開放後才有）
// 玩家指引（11/18 玩家回饋：功能太多，需要指引）
// 1. 每個功能第一次打開時，小恐龍用一兩句話解說（只出現一次）。first＝第一次看的短說明，tip＝玩法指南裡的完整說明；沒寫 first 就兩邊都用 tip
// 2. 新玩家的功能逐步出現（12/22 健檢 E7，湘 12/23）：照認識幾位居民打開，不看天數；已經在玩的人維持原本打開的，一樣都不會鎖回去
//    at＝認識幾位才出現；quiet＝跟著同一位數的主角一起出現，不另外跳「新功能」；els＝還沒打開時收起來的入口
//    不在表裡的：骰命之書有期限，隨時能先看開場；稱號櫃拿到第一個稱號才出現；湘的委託、記憶檔案有內容才出現（app.js applyGates）
// 存在 state.guide = { v: 2, seen: [功能 id], unlocked: [功能 id], full: 以前就在玩、或選「我會玩」的人 }
export const FEATURES = {
  you: { name: '你是誰', icon: 'archive', tip: '這本手記是你的。家裡的大家叫你飼養員，研究室的人叫你研究者，都是在叫你。「湘」是寫這個故事的人，偶爾會寄紙條給你。',
    named: '這本手記是你的。家裡的大家叫你{你}，有時候也叫飼養員；研究室的人叫你研究者，都是在叫你。「湘」是寫這個故事的人，偶爾會寄紙條給你。' }, // named：告訴過她名字的人看這句。只有新玩家第一次打開手記時解說（12/22 健檢 E8）
  wish: { name: '每日願望', icon: 'wish', first: '每天三個小願望，做完一個就有能量。不方便拍照的時候，可以改成挑一個顏色，或寫一句話。', tip: '每天三個願望：一個拍顏色、一個陪小湘或回答小恐龍、一個主題拍照。不方便拍照的時候，可以改成挑一個顏色或寫一句話。主題的照片和那句話會收進「每日相簿」，喜歡的可以挑一張掛在房間牆上。三個都完成會蓋印章。' },
  incubate: { name: '培育', icon: 'incubate', first: '用能量幫蛋保溫，溫度滿了就能破殼。「選擇蛋」可以換別的蛋來孵。', tip: '用能量幫蛋保溫，溫度滿了就能破殼。「選擇蛋」可以換別的蛋來孵；' + (EGG_REVAMP ? '普通蛋什麼居民都有，想找特定一邊的，就孵創始之蛋、棲川之蛋（原典）或異世之蛋；' : '') + '點進某一種蛋，用不到的可以「拿去換」：' + (EGG_REVAMP ? '創始之蛋、' : '') + WISH_EGG + '、' + CIPHER_EGG + '、天氣蛋 1 換 1，5 顆換一顆星光蛋（縣市蛋只換已經遇過的縣市；普通、星光、紀念、約會、深海蛋不能換）。' },
  dex: { name: '圖鑑', icon: 'dex', first: '遇過的居民都在這裡。點她看介紹和好感度，重複遇到會升星。', tip: '遇過的居民都在這裡，上面分創始、原典、異世；異世再分特殊活動、骰命之書等大類。可以照系列、稀有度或戰力排。點她看介紹、好感度和星級；重複遇到會升星，★5 之後再遇到就換成星光糖。滿級的卡會發光。' },
  bond: { name: '好感度', icon: 'bond', first: '在首頁點小湘、摸摸頭、餵布丁，好感就會上升。升級會多新的台詞和小故事，討伐也會變強。', tip: '在首頁點小湘、摸摸頭、餵布丁，或帶她出門，好感就會上升（首頁每位每天最多 15 點，點滿了會自動換一位今天還沒滿的小湘上首頁；左邊的 ♡ 點一下，入住的小湘一次加滿，按住不放會一直換人摸）。升級會解鎖新台詞和小故事，討伐也會變強。第一次出門、一起打贏、合照的日期記在居民頁「我們一起做過的事」，過一兩天可能有人在首頁提起。' },
  errand: { name: '出門', icon: 'errand', first: '選一個地方派小湘去跑腿，回來會帶能量和化石，偶爾有蛋。★ 是喜歡那裡的小湘，還沒回來也能叫回。', tip: '選一個地方派小湘去跑腿，回來會帶能量、化石，偶爾有蛋；遠行每天可能帶回一顆縣市蛋。同時 2 趟，收集 30 位開第 3 趟。★ 是喜歡那裡的小湘；還沒回來也能叫回。', at: 1, els: ['home-errand', 'open-errands'] },
  wheel: { name: '小恐龍轉盤', icon: 'wheel', tip: '每天 3 次，押一點能量轉轉看，最高 5 倍。也可能槓龜，量力而為！', at: 2, els: ['home-wheel', 'open-wheel'] },
  achievements: { name: '成就', icon: 'achievements', tip: '平常玩就會慢慢達成，達成的在這裡領獎勵。領過的可以挑稱號戴上。', at: 2, quiet: true, els: ['open-achievements'] },
  checkin: { name: '月簽到', icon: 'checkin', tip: '領今天的見面禮時會一起簽到。同一個月累積 7、14、21、28 天各有獎勵，28 天送一顆星光蛋。', at: 2, quiet: true, els: ['open-checkin'] },
  battle: { name: '討伐', icon: 'battle', first: '每隊 1～3 位，帶敵人怕的系列（✦）打得更快。可以先從「野外巡邏」開始：每天 4 隻小怪，打跑一隻拿徽章、能量和化石。', tip: '派錯隊也沒關係，還在路上的隊伍可以「叫回來」，夜戰券和料理加成會還你。上面分「主線」「活動」「支線」幾頁。支線每週一換一條（換線後上一條就收起來），帶該系列的小湘（像萬物不標價帶動物小湘）戰力更高' + (homeFossilOn() ? '，打贏時每位還多 +1 化石' : '') + '。' + (lineReady('weather') ? '天氣支線《偷走天空的人》每一章會有一位天氣小湘被封存（⛓），那一章不能出戰，打贏就把她救回來。' : '') + (lineReady('friends') ? '摯友支線《無名親屬》的五個敵人都會放技能，關卡頁寫著怎麼破解（像是帶兩位摯友小湘、三位不同系列、或相遇滿 30 天的居民）。' : '') + (lineReady('daily') ? '日常支線《今天沒什麼》裡 N、R 居民戰力 +60%，平常放著的居民可以帶出來。' : '') + '每隊 1～3 位，收集越多能同時派越多隊（最多 5 隊）。選小湘上面排序點「羈絆」，已收藏的羈絆合照會列出來，成員有空就一鍵選好。長按選隊裡的小湘會跳出特訓小卡，不用離開關卡就能用徽章特訓她。好感、星級越高越強；帶敵人怕的系列（✦）打得更快。打贏過的關卡可以「連戰到天亮」，用夜戰券自動打 8 小時。主線最上面的「野外巡邏」每天換 4 隻野生小怪，打跑一隻拿徽章、能量和化石，4 隻都打跑會自動打開今日巡邏寶箱（' + WISH_EGG + '／星光糖／化石每天輪流，再附一份食材）。出征中的隊伍收成一行，點開看。主線每一關都有開打前、打完後的小劇場，第一次會自動播，關卡頁可以重看；第二章起，尾聲後面還有一小段「小湘的口袋」。第二到四章的 Boss 在第一次打贏以前會放一個技能（⚔️），關卡頁寫著怎麼破解。' + (workdayOn() ? '第五章起敵人會放技能（⚔️，例如扣戰力、關掉剋制或料理），關卡頁寫著怎麼破解；每關第一次打贏拿一件信物，五件收齊送一位主線限定小湘。' : '') + (guguStarsOn() ? '書靈咕咕的書架爬過的層可以點回去重刷，每層記最高星，星星每滿 3 顆自動送獎勵。' : ''), at: 3, els: ['open-battle', 'tab-battle'] },
  kitchen: { name: '廚房', icon: 'kitchen', first: '討伐撿到的食材，選 2～3 種開煮，再餵給小湘加好感。合她口味的加比較多。', tip: '討伐撿到的食材，選 2～3 種開煮（食材夠的話可以選一次煮幾份），再餵給小湘加好感。合她口味加比較多，口味筆記會慢慢記下來。有些料理還能讓下一場討伐變強（一位只記一份，用完就沒了）。' + (ordersOn() ? '煮過第一道菜以後，每天會有三位居民點菜，照單煮好送過去，好感另外加；好感滿了的會回送能量。冰箱越滿，點得越多。' : ''), at: 4, els: ['open-kitchen', 'tab-kitchen'] },
  atlas: { name: '羈絆與插畫圖鑑', icon: 'atlas', first: '照「羈絆合照」的線索讓三位 LV5 一起出發，就能收藏合照。打倒每章 Boss、看完活動劇場，會收進「特別插畫」。', tip: '出門／討伐／廚房旁邊的「圖鑑」分頁。「羈絆合照」照線索讓三位 LV5 一起出發就能收藏；研究室調配出來的居民，跟兩位搭檔也有專屬的一張；「特別插畫」打倒每章 Boss、看完活動劇場就會收進來，點一下放大。', at: 3, quiet: true, els: ['tab-atlas'] },
  photo: { name: '外出合照', icon: 'photo', tip: '打開相機，跟居民一起拍照。照片只留在你的手機裡，想存再存。', at: 3, quiet: true, els: ['open-photo'] },
  share: { name: '分享書頁', icon: 'share', tip: '把入住的居民做成一張圖，可以存下來或傳給朋友。', at: 3, quiet: true, els: ['open-share'] },
  archive: { name: '故事檔案館', icon: 'archive', tip: '看過的 Boss 故事、線索、活動、支線、小湘和旅行的故事都收在這裡。活動結束、支線換週之後，也是在這裡重看。館長咕咕嘴很壞，但其實都有在看。', unlock: (s) => (s.battle?.total || 0) > 0 || Object.keys(s.errands?.stories || {}).length > 0 || Object.values(s.affection || {}).some((a) => (a?.pts || 0) >= LEVELS[2]), unlockText: '第一次討伐、發現旅行故事，或任一位小湘好感 Lv.3', els: ['open-archive', 'open-archive-battle'] },
  research: { name: '研究室', icon: 'research', first: '找到配方線索後，請兩位居民一起調配，倒數結束就能領紀念蛋。調配中的兩位不能出門或討伐。', tip: '找到配方線索後，邀請兩位搭檔一起調配，倒數結束就能領紀念蛋。研究筆記會記下「A ＋ B → 成果」，點已找到的配方會自動帶入兩位，按一下就能開始調配。完成的配方可以再調配，再拿一顆紀念蛋讓配方小湘升星。配方居民也算兩位搭檔的系列，討伐剋制、支線加成都吃得到。調配中的兩位不能出門或討伐；用化石可以開第二個研究欄位。', at: 10, els: ['open-research'] },
  fossils: { name: '化石交換所', icon: 'fossils', first: '重複遇到居民、出門和討伐都會給化石。這裡可以換能量、換指定的居民，也有主題配色可以試穿。', tip: '重複遇到居民、出門和討伐都會給化石。「換蛋」換能量、指定居民、約會蛋（每週 2 顆）、夜戰券或第二個研究欄位；「糖罐」合成或買星光糖幫居民升星，認識的 UR 都滿星之後，多的 UR 糖可以換化石；「小舖」有主題配色（可以先試穿）、送小花束、今日食材，還有骰命補給（冒險卷、幸運護符、命運羽毛）。', at: 7 },
  titles: { name: '稱號櫃', icon: 'titles', tip: '完成成就、活動或支線拿到的稱號都收在這裡，點研究者等級旁的稱號膠囊就能打開。一次只能戴一個，戴著才有小加成；集越多稱號還有收藏獎勵。打通系列支線點亮的系列徽章，點一下也能戴在首頁「書頁之間」旁邊（純裝飾）。' },
  dice: { name: '骰命之書', icon: 'dice', get tip() { return Date.now() < Date.parse(STORY_END_AT) ? '異世跑團副本《以龍之名》：選三位同行者，擲骰闖過一個個遭遇，收集八頁命運書頁，還能孵出小龍。冒險卷一天 3 張，每天第一趟走完必給一顆骰命蛋；故事開放到 12/31，買了沒用完的冒險卷和補給會退成化石。' : '跑團副本，現在有兩本。第二本《潮汐之下》：選一位調查員和三位同行居民，在 1926 年的霧汐鎮一章一章查下去，每天讀完第一章送一顆潮汐蛋，每章結束可以存進調查檔。第一本《以龍之名》已經闔上，翻過的命運書頁、遇見的居民和稱號都還在，想重看就點首頁的「骰命之書」再選第一本。'; }, when: 'dice' },
  sudoku: { name: '每日數獨', icon: 'sudoku', first: '先挑難度，每題解完送能量。點一格再點下面的數字；✎ 筆記先記候選數字，提示每盤 3 次。', tip: '在研究者手記「每天」裡。「每日一題」先挑難度（簡單／普通／困難），一天三題都是那個難度，選同難度的人題目一樣，每題解完送 10／20／30 能量；喜歡挑戰的可以玩不強制的「地獄」，沒有提示、犯錯 2 次內還是三星，三星／兩星／一星送 50／40／30 能量；之後可以一直開練習題；右上角切「頭像」後，每填滿一個 3×3 宮，那一宮就翻成一位居民（好感高的先上場），解完九位各 +3 好感。解完一題也算今天的「冒險」。數獨也有自己的成就。「咕咕的謎題本」30 頁越翻越難，沒用提示又沒填錯就三星，集星星換化石、' + WISH_EGG + '和稱號。點一格再點下面的數字；填錯的那格會整格變紅，跟它重複的數字也會框起來；⚡ 快填可以先選數字再點格子；✎ 筆記先記候選數字，提示每盤 3 次，⟲ 重來可以整盤重新開始。', when: 'sudoku', at: 6, els: ['home-sudoku', 'open-sudoku'] },
  xia: { name: '夏宅', icon: 'xia', first: '白天到「棲川」派哥哥出門打工，晚上到「餐桌」叫他們回家吃飯。夏宅資金存夠了，到「起源」翻下一章，就會多一個哥哥回家。', tip: `首頁右邊「夏宅」或研究者手記都能進。棲川夏氏的童年：小湘在漏風的公寓等哥哥們回家吃飯。白天在「棲川」派人出門打工，照真實時間回來，首頁的「夏宅」會寫上幾個人回來了；帶回來的是夏宅資金和副獎（化石、能量、討伐徽章、${WISH_EGG}碎片、R 星光糖，每天各有上限）；狠的工作錢多但惡值會漲，惡值太高容易出事。「餐桌」點名叫哥哥回家，惡值太高的會頂嘴不回來，讓小湘哭哭他就回來了；放一道廚房煮好的菜，吃到喜歡的菜惡值和羈絆效果加倍；同一位吃滿 5 次，「起源」會開他的過去。存夠資金翻下一章，就會多一個哥哥回家、家也會升級。「家宅」最上面是今天家裡發生的事，每天一件，交給誰去處理，小湘的日記就寫成哪一篇；搬家以後，舊公寓沒遇到的事在「相簿」的「舊家回憶」補寫，不用等收齊才搬。哥哥的羈絆滿 100，他的卡片會進圖鑑，之後普通蛋也孵得到他。家裡的擺設用化石買，買了一直有加成，要不要擺出來自己選。搬過家以後，點房間左上房子的名字，住過的家都能換回來展示，晚餐份數和加成不會變少。七章都看完，「起源」下面會打開第二季：按「接著看」就一路演下去，有些事要先跟某位哥哥吃過晚餐，或等到明天；中途離開，下次從同一件事接著看。每看完一章多一張拍立得，收在「相簿」。${xiaMemory}${xiaEgg}傍晚 5 點後還有哥哥沒回家，首頁會跳出提醒卡。`, when: 'xia' },
  ocean: { name: '頁外來信', icon: 'ocean', first: '每天岸邊會漂來一個瓶子，裡面是海洋居民寫給你的英文信，點開就有中文翻譯。看不懂的字點一下，會念給你聽。', tip: '首頁房間左邊的瓶子，或研究者手記「每天」都能進。第一個故事是《深海綺譚》：每天岸邊會漂來一個瓶子，裡面是海洋居民寫給你的英文信（中文翻譯點開就有）。看不懂的字點一下，會跳出這句裡的意思，還會念給你聽。讀完回答一題閱讀題：答錯可以重讀再答，不扣東西；答對了，寄信的居民會送你一顆深海蛋。之後寫一封回信（沒有對錯），信裡的東西會收進「海洋失物簿」。讀完十二封信，研究室會出現新的配方。', when: 'ocean', at: 5, els: ['home-ocean', 'open-ocean'] },
  bingo: { name: '每週賓果', icon: 'bingo', tip: '每週一換一張 3×3，格子都是平常就會做的事，做到會自動打勾。第一條連線送一顆' + WISH_EGG + '，其他條線送能量。', at: 15, els: ['open-bingo'] },
  feedback: { name: '問題反饋', icon: 'feedback', tip: '遊戲卡住、看不懂，或想跟湘分享生活，都可以從這裡寄給湘（回報問題可以只寫字）。沒有邀請碼也能寄，照片放 30 天自動刪除。湘的回覆會出現在記憶檔案裡，想收回寄過的東西也在那裡。' },
};
const count = (o) => Object.keys(o || {}).length;
// 解鎖只算自己孵到的：活動直接送的卡（例如世界愛滋日的紅絲帶・小湘，dex 有 from）不會讓新玩家一開始就跳出門
export const met = (s) => Object.values(s.dex || {}).filter((d) => !d?.from).length;
const opens = (id, s) => (FEATURES[id].at ? met(s) >= FEATURES[id].at : FEATURES[id].unlock(s));
export const GATED = Object.keys(FEATURES).filter((id) => FEATURES[id].at || FEATURES[id].unlock);

// 自動化測試預設全部解鎖、不跳說明（指引自己的測試會打開 __testGuide）
const automated = () => typeof navigator !== 'undefined' && navigator.webdriver && !globalThis.__testGuide;

const VERSION = 2;
const BEFORE = { errand: 'errand', wheel: 'wheel', battle: 'battle', kitchen: 'battle', atlas: 'battle', archive: 'archive' }; // 12/23 以前會鎖的只有這幾樣（右邊是當時跟著誰開）
const list = (v) => (Array.isArray(v) ? v.filter((x) => FEATURES[x]) : []);
export function ensureGuide(state) {
  const old = state.guide && typeof state.guide === 'object' ? state.guide : null;
  let unlocked = list(old?.unlocked); let full = Boolean(old?.full);
  if (!old && ((state.hatched || 0) >= 2 || count(state.dex) >= 2)) { unlocked = [...GATED]; full = true; } // 還沒有指引的舊存檔，已經在玩：全部打開
  else if (old && old.v !== VERSION && (state.seenIntro || met(state))) { unlocked = GATED.filter((id) => !BEFORE[id] || unlocked.includes(BEFORE[id])); full = true; } // 舊的解鎖表：後來才排進來的他早就看得到，全部留著
  state.guide = { v: VERSION, seen: list(old?.seen), unlocked, ...(full ? { full } : {}) };
  return state.guide;
}
export function unlockAll(state) { const g = ensureGuide(state); g.unlocked = [...GATED]; g.full = true; }

export const isUnlocked = (state, id) => !GATED.includes(id) || automated() || Boolean(state.guide?.unlocked?.includes(id));
export const unlockTextOf = (id) => { const f = FEATURES[id]; return !f?.at ? f?.unlockText || '' : f.at === 1 ? '遇見第一位居民' : `認識 ${f.at} 位居民`; };
export const moreFor = (state, id) => Math.max(1, FEATURES[id].at - met(state));

// 檢查有沒有新解鎖的功能，有就記下來並回傳（給「新功能」提示用）
export const freshOf = (state) => GATED.filter((id) => !state.guide?.unlocked?.includes(id) && opens(id, state));
export function unlockNew(state) {
  const g = ensureGuide(state); const fresh = freshOf(state);
  g.unlocked.push(...fresh);
  return fresh;
}
// 手記最下面那一行：「再認識 2 位，就會打開廚房。」全部打開了就回傳 null
export function nextUnlock(state) {
  const locked = GATED.filter((id) => FEATURES[id].at && !isUnlocked(state, id));
  if (!locked.length) return null;
  const at = Math.min(...locked.map((id) => FEATURES[id].at)); const here = locked.filter((id) => FEATURES[id].at === at);
  const main = here.filter((id) => !FEATURES[id].quiet);
  return { more: Math.max(1, at - met(state)), names: (main.length ? main : here).map((id) => FEATURES[id].name) };
}

export const tipWanted = (state, id) => !automated() && Boolean(FEATURES[id]) && !state.guide?.seen?.includes(id);
export function markSeen(state, id) { const g = ensureGuide(state); if (!g.seen.includes(id)) g.seen.push(id); }
