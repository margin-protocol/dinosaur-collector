// 冬日奇譚：冬夜回郵（地下第零層三十封信）＋無名雪人（放冰箱／融化／堆朋友）。文案皮寶 12/7、德寶照湘的寫作規則改了幾句回音。
// 只動 state.events.nl（letters、snow）；畫面在 app.js nlLettersCard／nlSnowCard。
// 湘 12/7「做」：回信沒有對錯，A／B 拿到的一樣；雪人融化隔天就回來，不會永久消失。
import { EVENT_DEFS, progressOf, addTokens, localDay, schedule } from './events.js';

export const LETTER_TOKENS = 5; // 每回一封 +5 星火（第 30 封不給，那封是寫給玩家的）
export const LETTERS_PER_DAY = 3; // 打完 NL-05 那天開始，每天多三封，十天收齊

export const LETTERS = [
  { title: '最後一顆布丁', text: '親愛的聖誕老人，我今天把冰箱最後一顆布丁吃掉了，可是那是哥哥留著考完試要吃的。我有點後悔，但又不好意思跟他道歉。你可以送他兩顆布丁嗎？一顆是你的，一顆假裝是我買的。', a: '陪他練習說對不起。', b: '寄出兩顆布丁與一張空白卡片。', echo: '原來道歉也可以是甜甜的。' },
  { title: '媽媽的休假日', text: '我媽媽每天都很晚才回家，有時候坐在沙發上就睡著了。我本來想許願要一個新的玩具，但是今年可以改成讓媽媽休息一天嗎？不用帶我出去玩，她想睡多久就睡多久。', a: '寄給媽媽一張休息邀請函。', b: '告訴孩子，照顧大人不是他的責任。', echo: '願疲憊的人，也有一個不用早起的早晨。' },
  { title: '大人的聖誕襪', text: '我今年三十四歲了，不知道你還收不收大人寫的信。小時候每年都會掛聖誕襪，長大以後就沒有了。其實我沒有特別想要什麼，只是有點懷念醒來時，知道有人記得我的感覺。', a: '寄出一隻成年尺寸的聖誕襪。', b: '寫一封專門給他的聖誕祝福。', echo: '期待驚喜這件事，沒有年齡限制。' },
  { title: '不想吃青椒', text: '我爸爸說不吃青椒的孩子不會收到禮物，可是青椒真的很難吃。我有努力吃其他蔬菜，也有幫忙洗碗。請問我今年還有資格收到禮物嗎？如果沒有，可以先幫我保管到明年嗎？', a: '寄出取消青椒審核的公告。', b: '送一本沒有青椒的蔬菜食譜。', echo: '禮物不會因為青椒而取消。' },
  { title: '沒有寄件地址', text: '我們最近搬家了，媽媽說還不知道下一次會住在哪裡。我有點擔心你找不到我，所以在信封背面畫了我的書包和鞋子。你如果看到一個背黃色書包的小孩，那個可能就是我。', a: '寄出一顆不受地址限制的星火。', b: '寫信告訴他，願望不會因搬家失效。', echo: '黃色書包，我們記住了。' },
  { title: '想當一個普通的人', text: '我今年考試考了第一名，大家都說我明年也一定可以。我其實有點害怕，因為我不知道自己能不能一直這麼厲害。聖誕老人，你可以送我一天，就算什麼都沒有做到也沒關係的日子嗎？', a: '送出一張無條件休息券。', b: '寫下與成績無關的祝福。', echo: '今天不用成為任何人的驕傲。' },
  { title: '我的新名字', text: '我最近替自己取了一個新的名字。我很喜歡它，可是有些人還是會叫我以前的名字。我想收到一封寫著新名字的信，不用很長，只要信封上是我喜歡的那個名字，就已經很好了。', a: '用對方選擇的名字寫一封信。', b: '寄出一枚可以自行刻字的名牌。', echo: '很高興認識現在的你。' },
  { title: '沒有回家的車票', text: '今年聖誕節我沒有辦法回家，因為工作排了班。我本來覺得沒什麼，可是看到車站裡拖著行李的人，突然有一點難過。你可以幫我把一句聖誕快樂送給家裡的人嗎？我很想念他們。', a: '寄出一張跨越距離的明信片。', b: '送一份可以與同事分享的點心。', echo: '明信片會比雪橇早一天到。' },
  { title: '兔子的生日', text: '我養的兔子下個月就滿五歲了。我不知道兔子喜不喜歡聖誕節，也不知道牠會不會許願。如果你有多的禮物，可以送牠一些適合兔子吃的東西嗎？牠平常陪我很多時間，我想謝謝牠。', a: '寄出適合兔子的牧草禮盒。', b: '送一張兔兔專屬生日卡。', echo: '五歲生日快樂。牧草是今年第一批的。' },
  { title: '不會說出口的喜歡', text: '我有一個很喜歡的人，可是我不知道對方喜不喜歡我。我原本想請你讓我們在一起，後來想想，好像不能替別人許願。那你可以送我一點勇氣嗎？我想在適合的時候，把自己的心意說出來。', a: '寄出一張可以自由填寫的告白卡。', b: '寫信祝福他無論結果都能珍惜自己。', echo: '卡片可以先放在抽屜裡，等你想好再拿出來。' },
  { title: '今年沒有哭', text: '我的朋友說長大以後就不可以哭了，所以我最近都躲在棉被裡面哭。我不知道這樣算不算騙人，也不知道你看不看得到。其實我只是很希望，有人可以在我哭的時候不要叫我停止。', a: '送一條柔軟的毯子。', b: '寫一封允許眼淚存在的信。', echo: '哭完可以把毯子拉到下巴，睡一下。' },
  { title: '沒有用的畫', text: '我很喜歡畫畫，但是大家說畫畫不能賺錢，應該把時間拿去做更有用的事情。我最近把畫本收起來了。可是如果你願意，我想把最後一張畫送給你，希望至少有一個人覺得它很漂亮。', a: '將畫放進諾耶爾的展示牆。', b: '寄出一本全新的空白畫冊。', echo: '喜歡畫畫，就是畫下去的理由。' },
  { title: '聽不見的鈴鐺', text: '大家都說聖誕節的鈴鐺很好聽，可是我聽不見。我也想知道聖誕節是什麼感覺。你不用讓我的耳朵變好，可以送我一個摸得到、看得見，或是會輕輕震動的聖誕節嗎？', a: '送出會隨節奏閃爍的星燈。', b: '寄出可以感受振動的音樂盒。', echo: '星燈會跟著鈴鐺的拍子亮。' },
  { title: '今年我失業了', text: '我今年失去了工作，原本想買給家人的禮物也沒有買成。我一直覺得很對不起他們，甚至有點不想參加晚餐。你可以提醒我，沒有帶禮物回家的人，也還是可以坐在餐桌旁邊嗎？', a: '寄出一張不需攜帶禮物的晚餐邀請函。', b: '寫信提醒他，人的價值不等於工作。', echo: '你的位置，不需要用禮物換取。' },
  { title: '想把時間送給自己', text: '我每年都替家人準備禮物，今年突然不知道自己想要什麼。我想了很久，發現我好像只想一個人去咖啡店坐一下午，不需要接電話，也不用幫誰買東西。這樣的願望會不會太自私？', a: '寄出一張自己的下午茶券。', b: '送一張不必向任何人解釋的休息卡。', echo: '一個下午而已，手機可以關靜音。' },
  { title: '那棵沒有裝飾的樹', text: '我們家今年沒有錢買聖誕樹，所以我在紙上畫了一棵，還把它貼在牆壁上。弟弟很喜歡，每天都會在上面多畫一顆星星。你經過我們家時，可以假裝那是一棵真的聖誕樹嗎？', a: '寄出一顆紙製的金色樹頂星。', b: '告訴他，那已經是一棵真正的聖誕樹。', echo: '樹頂星貼最上面，弟弟的星星可以繼續畫。' },
  { title: '沒有和好的朋友', text: '我跟以前最好的朋友已經很久沒有說話了。我有試著道歉，可是對方說不想再聯絡。我知道應該尊重他，只是偶爾還是很想念以前的日子。你可以幫我把那些回憶好好保存起來嗎？', a: '送出一只回憶收藏盒。', b: '寫信陪他向一段關係道別。', echo: '好的那幾年，不會因為結束就作廢。' },
  { title: '請不要送我驚喜', text: '我不太喜歡突然出現的聲音，也不喜歡別人在我不知道的時候碰我。可是大家總說聖誕節就是要有驚喜。如果你今年要送我禮物，可以先告訴我裡面是什麼，再讓我自己決定什麼時候拆嗎？', a: '寄出附有完整內容說明的禮物。', b: '讓收件人自行選擇拆封時間。', echo: '盒子上寫了裡面是什麼。什麼時候拆，你決定。' },
  { title: '我不想長大', text: '我明年就要畢業了，大家都在問我要去哪裡工作、要成為什麼樣的人。我其實還沒有想好，也有點害怕做錯決定。你可以送我一張地圖嗎？最好是一張走錯路也可以重新開始的地圖。', a: '寄出一張沒有固定終點的地圖。', b: '送一枚可以重新選擇方向的指南針。', echo: '走錯了，就從那裡再畫一條。' },
  { title: '另一種家庭', text: '我今年第一次跟自己的伴侶一起過聖誕節。我們沒有得到家人的祝福，所以不知道還能不能算是一個家。我想要兩隻一模一樣的聖誕襪，掛在我們小小的租屋處。這樣應該也很好吧？', a: '寄出一對相同的聖誕襪。', b: '送一張寫著「歡迎回家」的卡片。', echo: '家也可以由彼此選擇的人組成。' },
  { title: '一封沒有寄出的信', text: '我寫了很多封信給一個已經不在的人，但是每次都不知道要寄去哪裡。我不是真的期待他回信，只是有很多事情還想告訴他。你可以替我找一個地方，讓這些沒有地址的信也能被好好收藏嗎？', a: '在地下第零層設置專屬信箱。', b: '寄出一本可以繼續寫信的筆記本。', echo: '沒有地址的信，現在有地方放了。' },
  { title: '不喜歡聖誕節的人', text: '我其實不太喜歡聖誕節。每年這個時候大家都很開心，反而讓我覺得自己很奇怪。我不想收到禮物，也不想被要求快樂。你可以讓我安安靜靜地過完這一天嗎？就像普通的星期四那樣。', a: '送出一張普通日通行證。', b: '尊重願望，不寄送節慶禮物。', echo: '你不需要配合世界的快樂。' },
  { title: '我想說不', text: '我不太會拒絕別人，每次答應以後又覺得很累。我怕如果說不，大家就不喜歡我了。聖誕老人，你可以送我一個練習拒絕的機會嗎？最好是說完不以後，也不會被討厭的那種。', a: '寄出一張可以拒絕拆封的禮物卡。', b: '提供幾句溫柔而清楚的拒絕方式。', echo: '說不之後，喜歡你的人還是會在。' },
  { title: '還沒完成的故事', text: '我寫了一個故事，寫到一半就停下來了。每次打開檔案，都覺得以前寫得很糟糕。我想請你送我一點靈感，但如果沒有也沒關係。你可以告訴我，沒有寫完的故事是不是也有存在的價值嗎？', a: '寄出一枚「未完待續」書籤。', b: '為尚未完成的故事留下一個書架位置。', echo: '寫到一半的故事，書架上也有它的位置。' },
  { title: '今年沒有願望', text: '我想了很久，還是不知道自己想要什麼。以前總有很多想做的事情，最近卻覺得什麼都提不起興趣。我不知道這樣還能不能寫信給你。如果可以，我想先留一個空白的願望，等以後再填上去。', a: '寄出一張沒有期限的空白願望卡。', b: '寫信告訴他，不必急著找到答案。', echo: '空白的地方，也可以暫時保留。' },
  { title: '希望有人相信我', text: '我有一件事情想告訴大人，可是之前說過一次，他們覺得我在說謊。我現在不知道還能不能再說一次。我不需要玩具，也不需要糖果。我只是想遇到一個願意認真聽完我說話的人。', a: '認真接住他的話，鼓勵尋求可信任的協助。', b: '寄出可以慢慢寫下經歷的安全回信紙。', echo: '你的聲音，值得被認真對待。' },
  { title: '我的身體不是禮物', text: '我不喜歡別人評論我胖了還是瘦了，也不喜歡每次聚餐都有人問我吃了多少。我今年不想許願變漂亮，只想好好吃一頓晚餐。你可以讓那頓飯只是一頓飯，不需要有其他意義嗎？', a: '送一張不評論身材的餐桌守則。', b: '寄出一份只需要享受的晚餐邀請。', echo: '你不必改變身體，才能坐在餐桌旁。' },
  { title: '寄給未來的自己', text: '我不知道十年後的我會變成什麼樣子。也許會住在很遠的地方，也許會做著完全不同的工作。我想請你替我保管這封信，告訴未來的我，就算沒有實現現在的夢想，也希望他過得很好。', a: '封存一封十年後的信。', b: '寄出一張允許夢想改變的卡片。', echo: '願未來的你，不必向過去的自己道歉。' },
  { title: '給陌生人的禮物', text: '我今年收到了一個很喜歡的玩具，所以沒有其他想要的東西了。如果你的雪橇上還有我的禮物，可以送給某個沒有收到禮物的人嗎？不過不要告訴他是因為他比較可憐，我只是想跟他分享。', a: '匿名寄出一份分享禮物。', b: '邀請孩子親手寫一張平等的祝福卡。', echo: '禮物送到了，卡片上只寫「分享給你」。' },
  { title: '給正在讀信的你', text: '親愛的收信人，我不知道你是誰，也不知道你今天已經讀了多少封信。我想你可能也有自己的煩惱，可能也會累。這次不用替我準備任何東西了。可以的話，請你去喝一杯熱茶，休息一下吧。', a: '收下這份祝福。', b: '替自己泡一杯熱茶。', echo: '這一次，願望是為你許下的。', forYou: true },
].map((l, i) => ({ ...l, no: i + 1 }));

const DAY = 86400e3;
const def = () => EVENT_DEFS.nl;
// 打完 NL-05（地下第零層）才開；那天三封，之後每天多三封
export function lettersOpen(state) { return Boolean(progressOf(state, 'nl').stages?.['nl-05']?.clears); }
export function lettersArrived(state, now = new Date()) {
  const first = progressOf(state, 'nl').stages?.['nl-05']?.firstAt; if (!first) return 0;
  const d0 = new Date(localDay(new Date(first)) + 'T00:00:00'); const d1 = new Date(localDay(now) + 'T00:00:00');
  const days = Math.max(0, Math.round((d1 - d0) / DAY));
  return Math.min(LETTERS.length, LETTERS_PER_DAY * (days + 1));
}
export function replyLetter(state, no, pick, now = new Date()) {
  const l = LETTERS.find((x) => x.no === no); if (!l || (pick !== 'a' && pick !== 'b')) return null;
  if (no > lettersArrived(state, now)) return null;
  const p = progressOf(state, 'nl'); p.letters ||= {}; if (p.letters[no]) return null;
  p.letters[no] = pick; const reward = l.forYou ? 0 : LETTER_TOKENS;
  // 湘 12/7：小舖封存後還能回信，但星火已經不能花、也不會再結算，晚到的獎勵直接換成能量（照 leftover 比率）
  const def = EVENT_DEFS.nl;
  const archived = Boolean(p.leftoverAt) || schedule(def, now.getTime()).state === 'archived';
  if (reward && archived) {
    const energy = Math.floor(reward * (def.leftover?.rate ?? 1)); state.energy = (state.energy || 0) + energy;
    return { no, pick, tokens: 0, energy, echo: l.echo, done: Object.keys(p.letters).length };
  }
  if (reward) addTokens(p, reward);
  return { no, pick, tokens: reward, energy: 0, echo: l.echo, done: Object.keys(p.letters).length };
}

// ── 無名雪人 → 小冬（打完 NL-10 改名、可以堆朋友）
export const SNOW_FRIDGE = [
  '這裡好舒服！而且有好多布丁！',
  '冰箱的燈會在關門之後熄滅嗎？我可以幫你確認。',
  '請問這顆布丁有名字嗎？',
  '我今天跟一顆高麗菜交朋友了。它不太愛說話。',
  '冷藏室很好，冷凍室有點太有上進心了。',
  '我沒有偷吃布丁。我只是坐在旁邊欣賞。',
  '你今天回家了嗎？我有幫你留位置喔。',
  '原來冰箱也有冬天，而且不需要聖誕老人。',
  '如果你很累，可以跟我一起待在這裡。雖然可能有點擠。',
  '我現在有自己的家了。就是你每次拿布丁都會看到我的地方。',
];
export const SNOW_MELT = ['咦？我的腳腳怎麼不見了？', '我好像變成一碗沒有味道的湯了。', '不要難過喔。下次下雪的時候，我們再見面吧。'];
export const SNOW_FRIEND = '原來不是只有我在等朋友。謝謝你，現在我們可以一起等春天了。';
export const snowName = (state) => (progressOf(state, 'nl').stages?.['nl-10']?.clears ? '小冬' : '無名雪人');
export function snowState(state, now = new Date()) {
  const s = progressOf(state, 'nl').snow || {}; const today = localDay(now);
  return { name: snowName(state), melted: s.meltDay === today, fridgeToday: s.fridgeDay === today, heard: Math.min(SNOW_FRIDGE.length, s.fridge | 0), friend: Boolean(s.friendAt), canFriend: Boolean(progressOf(state, 'nl').stages?.['nl-10']?.clears) && !s.friendAt };
}
// 放冰箱：每天第一次聽一句新的，之後點從聽過的裡面挑（12/22：避開畫面上正在顯示的那句 shown，不然看起來像沒反應）
export function fridgeSnow(state, now = new Date(), rand = Math.random, shown = '') {
  const p = progressOf(state, 'nl'); const s = (p.snow ||= {}); const today = localDay(now);
  if (s.meltDay === today) return { line: '（雪人還是一攤水。明天就會回來。）', melted: true };
  if (s.fridgeDay !== today && (s.fridge | 0) < SNOW_FRIDGE.length) { s.fridgeDay = today; s.fridge = (s.fridge | 0) + 1; return { line: SNOW_FRIDGE[s.fridge - 1], fresh: true }; }
  s.fridgeDay = today; const heard = SNOW_FRIDGE.slice(0, Math.max(1, s.fridge | 0)); const rest = heard.filter((l) => l !== shown); const pool = rest.length ? rest : heard;
  return { line: pool[Math.floor(rand() * pool.length) % pool.length] };
}
// 融化：當天變成一攤水，隔天就回來（皮寶：不要把照顧雪人變成不能休息的責任）
export function meltSnow(state, now = new Date()) {
  const p = progressOf(state, 'nl'); const s = (p.snow ||= {}); const today = localDay(now);
  if (s.meltDay === today) return { line: SNOW_MELT[2] };
  s.meltDay = today; const i = (s.melt | 0) % 2; s.melt = (s.melt | 0) + 1;
  return { line: SNOW_MELT[i], then: SNOW_MELT[2] };
}
export function buildSnowFriend(state, now = new Date()) {
  const p = progressOf(state, 'nl'); if (!p.stages?.['nl-10']?.clears) return null;
  const s = (p.snow ||= {}); if (s.friendAt) return null; s.friendAt = now.toISOString(); return { line: SNOW_FRIEND };
}
export const nlExtrasOn = () => Boolean(def());
