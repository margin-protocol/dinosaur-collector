import { EGG_REVAMP, FOUNDER_START, FOUNDER_COST, PICKED_EGG, CIPHER_EGG, WISH_EGG, renameEggs } from './egg-names.js';
import './hello.js'; // 新玩家計數：一定要第一個載入（見 hello.js）
import { createEpilogueTheater, epilogueFor } from './chapter-epilogue.js';
import { buildStories } from './event-theater.js';
import { buildNlStories, prepNlLetters, resetNlLetters } from './event-nl-theater.js';
import * as nlx from './event-nl-extras.js';
import * as nlRun from './nl-runaway.js';
import { RIBBON_THEATER } from './ribbon-theater.js';
import { XU_BDAY_THEATER } from './xu-birthday-theater.js';
import { XU_CARD_THEATER } from './xu-card-theater.js'; // CH-019 徐汀云生日卡好感 Lv.5 劇場（湘 12/3）
import * as xuBday from './xu-birthday.js'; // 徐汀云生日（湘 12/3）
import * as tiBday from './ti-birthday.js'; // ㄊㄧ生日特別篇（湘 12/7）
import * as ribbon from './ribbon-day.js'; // 世界愛滋日紀念《與你同席》（湘 12/1）
import { SIANG_100_THEATER } from './siang-100-theater.js'; // No.100 一萬天小湘好感 Lv.5 劇場（湘 11/29）
const EVENT_THEATER_SKIN = 'b'; // 活動劇情劇場外觀（湘選；a 劇場／b 水墨卷軸／c 說書頭像）
await breathe(); // 開機要做的事分成幾小段，中間讓載入畫面和點擊有空回應（12/23）
buildStories(EVENT_THEATER_SKIN);
buildNlStories(''); // 冬日奇譚用一般劇場外觀（不是水墨卷軸）
import { buildPocketStories } from './pocket-theater.js';
buildPocketStories();
import { openBondStory } from './bond-art.js';
import { CG_GROUPS } from './cg-gallery.js';
import { TEAM_BONDS, savePreset, ensureTeamBonds, effectText, teamBond } from './team-bonds.js';
import { featureIcon } from './ui-icons.js';
import { createToast } from './toast.js';
import { setupThemes, THEME_KEY, THEMES, applyTheme, saveTheme, readTheme } from './themes.js';
import * as shop from './shop.js';
import { createTutorial, startTutorial } from './tutorial.js';
import { createFirstRun, wanted as firstTime, clockText, LETTER_ENERGY } from './first-run.js';
import { DEFAULT_NAME, playerName, setPlayerName, withName } from './player-name.js';
import { EGGS, eggDef, SHELF_MAX, CHARACTERS, SERIES, DUPLICATE_FOSSILS, rollFor, limitedTimes, isRandomEgg, isHigh, activePool, JOIN_WHEN_OWNED, NEW_FACE_TIMES, DUP_PITY, SR_PITY, COUNTY_CHARACTER, characterSources, thumbSources, smallArt, loadFull, loadWithFallback, eggLayerSources, WORLDS, REALMS, pronoun, worldOf, worldLabel, noLabel, timedHidden, dexGroups, dexKeyOf, openedSinceLoad, dexVisible } from './eggs.js';
import { createIncubator, createEggView, stageOf, restart, reducedMotion } from './egg-view.js';
import { loadState, updateState, resetState, newEgg, onSave, saveGuarded, unreadableSave, clearUnreadableSave, checkSaveText, noteBuild } from './state.js';
import { RESET_KEY as MIRROR_RESET_KEY, RESCUED_KEY as MIRROR_RESCUED_KEY } from './save-mirror.js';
import { WISH_STAMPS_PER_EGG } from './wish-egg.js';
import { unlockedMilestones, allLetters, unreadCount, lockedMilestones, stampLetters, starredLetters, isStarred, toggleStar } from './letters.js';
import { chatterLine, canOffer, makeTask, taskProgress, completeTask, TASK_REWARD } from './dino.js';
import { activeHolidays, HOLIDAYS, TAIWAN_NO, EVENTS, activeEvents, VOTE_DAYS } from './holidays.js';
import { later, laterPart as latePart } from './later.js';
import { afterBoot, breathe, drawRest, loadAhead, quiet, warmCards } from './after-boot.js';
import { HERO_SHOP } from './badge-heroes.js';
import { createAmbience, startChats, attachSnackDrag } from './home-life.js';
import { photoHash, similarPhoto } from './photo-hash.js';
import { compressPhoto, thumbnail, DATE_CODE } from './commissions.js';
import { dueAnniversaries, markAnniversaries, anniversaryLine, daysSince as daysSinceMet } from './anniversary.js';
import { createDailyAlbum, savePhoto as saveAlbumPhoto, saveNote as saveAlbumNote, saveSnap } from './daily-album.js';
import { drawShareCard, cardBlob } from './share-card.js';
import { putThumb, getThumb, dropThumb, showThumb, thumbKeyFor, offloadThumbs, stripThumbs } from './thumbs.js';
import { sendMail, mailBase, mailName, mailNote, mailboxFull, takeBack, takeBackBox, keepThumb, pastKeep, sentAt, whyNot } from './take-back.js'; // 寄給湘的照片：寄出去、收回來（湘 12/23）
import * as eggTrade from './egg-trade.js'; // 蛋拿去換（湘 12/10）
import { offersFor, pickable, exchange, pickCost, cheapestPick, PICK_COSTS, PICK_TIERS, FOSSIL_ENERGY, dateLeft } from './fossils.js';
import { CANDY_TIERS, CANDY_PRICES, CANDY_WEEKLY, MERGE_CANDY, UR_CANDY_FOSSILS, candyCount, candyNeed, spareCandy, grantDupCandy, nextStarCost, feedCandy, mergeCandy, canSwapCandy, swapCandy, buyCandy, buyLeft } from './candy.js';
import { FLAVORS, makeOffer, eggLabel, naughtyRequest, NAUGHTY_BONUS } from './egg-traits.js';
import { ACHIEVEMENTS, ACHIEVEMENT_GROUPS, achievementStatus, claimAchievement } from './achievements.js';
import { RECIPES, seriesTags, hasSeries } from './recipes.js';
import * as lab from './lab.js';
import { ensureBingo, bingoStatus, bingoReady, claimBingo, REWARDS as BINGO_REWARDS } from './bingo.js';
import { PASSIVE, SNAP, DAILY_GIFT, accruePassive, giftReady, claimGift, snapsToday, takeSnap, greet, pet, feedSnack, snacksLeft, PET, SNACK, photoSeen, rememberPhoto } from './energy.js';
import { checkIn } from './travel.js';
import { cloudConfig, saveCloudConfig, createCloud, isInvite, publicApi, guestConfig, ensureGuest, claimToken, GUEST_KEEP_DAYS } from './cloud.js';
import { verifySigned, normalizeCode, sha256Hex } from './sign.js';
import { REVIEWER_PUBLIC_JWK } from './reviewer-key.js';
import { applyReward, validReward, describeReward, rewardList, rewardIsEgg } from './gifts.js';
import { WEATHER_LINES } from './weather-lines.js';
import { RECIPE_LINES } from './recipe-lines.js';
import { FRIEND_LINES } from './friend-lines.js';
import { NAP_LINES } from './nap-lines.js';
import { DEVTEAM_LINES, DUCK_DROP_LINE, DEVTEAM_EVENT } from './devteam-lines.js';
import * as devteam from './devteam.js';
import { EXTRA_LINES } from './extra-lines.js';
import { fetchWeather, recordWeather, isNight, rainingToday, weatherBoosts, KIND_NAMES, RAIN_BOOST, NIGHT_BOOST } from './weather.js';
import { loadCounties, countyAt, spotAt, offshoreAt, MAIN_ISLAND, currentPosition, geoPermission } from './geo.js';
import { createRoom, residentsFor, saveResidents, welcomeResident, ROOM_KEY, ROOM_LIMIT, autoSwapOn, setAutoSwap } from './room.js';
import { WISH_REWARD, PASS_RATIO, WISH_POOL, todayKey, analyzePhoto, photoStats, judge, actProgress, quizReply, isPhotoWish, inWindow, wishById, lookReply, TELL_REPLY } from './wishes.js';
import { createMissions } from './missions.js';
import { diceOn, repairHatchGift, tixLeft as diceTixLeft, storyOpen as diceStoryOpen, settleSupply, DICE_SHOP, TEAM_SIZE as DICE_TEAM } from './dice.js';
import { BAG as DICE_BAG, BAG_SIZE as DICE_BAG_SIZE } from './dice-data.js';
import { qhOn, urLine as qhUrLine } from './qh-entry.js';
import { xiaOn, homeNow as xiaHome, backFromWork, cardHow as xiaCardHow, cardMet as xiaCardMet, grantEggs as xiaEggs } from './xia.js';
import { tideOn, chapterOpen as tideChapterOpen, openLabel as tideOpenLabel, CHAPTERS as TIDE_CHAPTERS } from './tide-schedule.js';
import { studyPair } from './research-notes.js';
import { DAILY_XP, GROWTH_XP, GROWTH_ENERGY, XP_PER_LEVEL, playerLevel, rankTitle, ensureDaily, completeDaily, wishEnergy, growthGoals, goalProgress, claimGrowth, describeChapterReward, todaysWishList, swapTodayWish } from './progression.js';
import * as install from './install.js';
import { CHARACTER_REPORTS, SERIES_REPORTS } from './errand-copy.js';
import { PLACES, HOME_TASKS, STORIES, errandSlots, errandSlotHint, depart, collect, recall, busyNos, awayNos, returned, isBack, hasAffinity, storyFor, fmtLeft, tossCard, CARD_RECYCLE } from './errands.js';
import { watchForUpdates, loadChangelog, unseen, unseenAll, bigNews, markSeen, noteNewPlayer, serverTime, visibleEntry } from './updates.js';
import * as events from './events.js';
import * as side from './side.js';
import * as titles from './titles.js';
const { noteServerTime } = events;
// 自動化測試才用：在載入前指定活動開始時間（玩家的瀏覽器不會走這裡）
// 測試服（?test）：活動當作已經開跑 73 小時，上卷、下卷都能直接進去
import { IS_TEST, TEST_EVENT_HOURS_IN } from './test-server.js';
if (IS_TEST) for (const def of Object.values(events.EVENT_DEFS)) if (def.start || def.testStart) def.start = new Date(Date.now() - (def.testHoursIn ?? TEST_EVENT_HOURS_IN) * 3600e3).toISOString(); // testStart：還沒排正式時間的活動，測試服照樣開
try { if (navigator.webdriver) for (const id of Object.keys(events.EVENT_DEFS)) { const v = localStorage.getItem(`siang-collector:test-event-start:${id}`); if (v) { events.EVENT_DEFS[id].start = v === 'null' ? null : v; events.EVENT_DEFS[id].retired = false; } } } catch {}
import { SEGMENTS, STAKES, WHEEL_SPINS, spin as spinWheel, spinsLeft } from './wheel.js';
import { sudokuOn, dailyDone, DAILY_Q } from './sudoku.js';
import { nextBottle, oceanSub } from './ocean.js';
import { levelOf, gain as gainBond, homeTick, bondInfo, bondText, bondCopy, LEVELS, MAX_LEVEL, UNLOCK_LABEL, DAILY_CAP, GAIN as BOND_GAIN, describeLevelReward, cookLeft, COOK_CAP, capLeft, capLeftAll } from './affection.js';
import { noteTogether, tripEntry, pickRecall, markRecalled, relayLine, togetherRows } from './together.js';
const GAIN_ERRAND = BOND_GAIN.errand;
import * as battle from './battle.js';
import { siangStatuses, statusCounts } from './siang-status.js';
import * as kitchen from './kitchen.js';
import { ordersToday, ordersStale, orderStatus, serveOrder, ORDERS_CHANGED } from './kitchen-orders.js';
import { renderOrders } from './kitchen-orders-ui.js';
import { talkFor } from './luck-talk.js';
import { isMoVoice, MO_PET_LINES, MO_POKE_LINES, MO_SNACK_LINES } from './world-voice.js';
import { SCENES as UNLUCKY_SCENES, unluckyDue, grantUnlucky } from './unlucky.js';
import { CHECKIN_REWARDS, ensureCheckin, checkIn as monthlyCheckIn, checkedToday, daysInMonth } from './checkin.js';
import { battleArchive, sideArchive, eventArchive, bondArchive, travelArchive } from './archive.js';
import { REVIEW_LABEL } from './gugu-reviews.js';
import * as gugu from './gugu.js';
import { threeOf, doneToday, markToday } from './today.js';
import { createToday } from './today-ui.js';
import * as guide from './guide.js';
import * as studio from './studio-jh.js';
import { playMoSsrFx } from './mo-ssr-fx.js';
import { playTaiwanFx } from './taiwan-fx.js';
import { playTaiwanStory } from './taiwan-story.js';
import { playHatchFx } from './hatch-fx.js';
import { playLabFx } from './lab-fx.js';
import { refreshPush } from './push.js';
import { setupNotify, msgPushOn } from './notify-ui.js';
import { setupEggArrive, clearNewEggs } from './egg-arrive.js';
import { showDone, setupDoneFx } from './done-fx.js';
import { playWildChest } from './wild-chest-fx.js';
import { queueTimerSync, syncTimers } from './push-timers.js';
import { PRESENTER_KEY, selectedPresenter, presenterCopy, recentPresenters, rememberPresenter } from './wish-presenter.js';

const $ = (id) => document.getElementById(id);
// 正在演的（孵化、出貨、劇場、影片、開箱）：小提示不插進去，等演完再出來
const SHOWS = '.hfx, .mo-fx, .lfx, .twx, .tws, .tide-endfx, #chapter-epilogue[open], .side-pv[open], .ks-reveal[open], .wcx[open]';
const toast = createToast($('toast'), { playing: () => Boolean(document.documentElement.dataset.hatchShow || document.querySelector(SHOWS)) });
const bondHold = { on: false }; // 按住「一鍵摸摸」連續摸（湘 12/31），見 startBondHold；開機時 popupBusy 就會讀，要放這麼前面
const TAP_ENERGY = 10; // 每點一下蛋，注入多少能量
const BPM = [48, 64, 82, 104, 120]; // 各階段的心跳，跟蛋的脈動同步
const TITLES = { dex: '圖鑑' }; // 願望頁有自己的書名頁首
const pad = (n, len = 2) => String(Math.round(n)).padStart(len, '0');
const sleep = (ms) => new Promise((r) => setTimeout(r, reducedMotion() ? 0 : ms));

// Android 震動回饋；不支援的裝置會安靜略過
function buzz(pattern) {
  if (navigator.vibrate) navigator.vibrate(pattern);
}

function daysSince(iso) {
  if (!iso) return 0;
  return Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 86400000));
}

let saveWarned = false;
// 開遊戲的第一次存檔：順便結算「住在首頁的小湘每天 ♡+2」，不另外多存一次
// 活動封存後剩下的代幣（墨玉）也在這裡 1:1 換成能量，只換一次
// 12/1：這三件事任何一件出錯，整個遊戲都會停在空白首頁，所以各自包起來，出錯就這次先跳過
const bootStep = (fn, fallback) => { try { return fn(); } catch (e) { console.error('[siang] 開遊戲結算出錯', e); return fallback; } };
const initialSave = await updateState(current => ({ homeBond: bootStep(() => homeTick(current, residentsFor(current.dex), todayKey()), null), leftover: bootStep(() => events.settleLeftovers(current, events.eventNow(structuredClone({ clock: current.clock }))), []), diceSupply: bootStep(() => settleSupply(current, events.eventNow(structuredClone({ clock: current.clock }))), null), dragonFix: bootStep(() => (CHARACTERS['DI-001'] ? repairHatchGift(current) : false), false), memorialFix: bootStep(() => [...side.repairLineResidents(current), ...(battle.grantWorkdayResident(current) ? [battle.WORKDAY_RESIDENT] : [])], []), xiaEggs: bootStep(() => (current.xia ? xiaEggs(current, events.eventNow(structuredClone({ clock: current.clock }))) : 0), 0) })); // xiaEggs：夏宅蛋補發（湘 12/30）； memorialFix：通關紀念蛋漏發的補一顆（湘 12/13）
await breathe();
let state = initialSave.state;
side.setSideClock(() => events.eventNow(structuredClone({ clock: state.clock }))); // 支線開放時間用伺服器校正過的時間
// 舊存檔搬家（11/25）：存檔裡的照片縮圖搬到手機縮圖倉庫，存檔變小，才不會存不進去、備份也不會超過上限
void offloadThumbs(state).then(moved => moved.size ? updateState(current => { stripThumbs(current, moved); }) : null).then(t => { if (t) state = t.state; }).catch(() => {});
// 手機空間滿了存不進去時要講（以前會安靜地只存在記憶體裡，關掉遊戲進度就不見了）
// 12/1：存檔是好的、是新版程式補不齊時（saveGuarded），換一段話：叫玩家先下載存檔，不要清資料
const GUARD_WARNING = ['進度先暫停存檔', '這版遊戲讀你的存檔時出了點狀況。為了保護原本的進度，這次先不存檔。請到「研究者手記 → 雲端與備份」按「下載存檔」，把檔案傳給湘。'];
function showSaveWarning() {
  const el = $('save-warning'); if (!el) return;
  if (saveGuarded()) { el.querySelector('b').textContent = GUARD_WARNING[0]; el.querySelector('span').textContent = GUARD_WARNING[1]; }
  el.hidden = false;
}
globalThis.addEventListener?.('siang-save-failed', () => {
  if (saveWarned) return; saveWarned = true;
  showSaveWarning();
});
if (saveGuarded()) { saveWarned = true; showSaveWarning(); }
$('save-warning-x')?.addEventListener('click', () => { $('save-warning').hidden = true; });
globalThis.addEventListener?.('siang-save-ok', () => { saveWarned = false; const el = $('save-warning'); if (el) el.hidden = true; });
if (!state.egg) state.egg = newEgg('ordinary'); // 培育槽不留空：孵完就送來下一顆
let eggView = null;
let displayedEggId = null;
let exploring = false;
let lastChat = '';
let taskBusy = false;
let busy = false;
let sayTimer = 0;
let bubbleTimer = 0;
let sayOverride = null; // 小恐龍暫時要說的話（提醒、歡呼），幾秒後回到平常的提示
const VIEWS = ['home', 'incubate', 'wish', 'dex', 'research', 'dice', 'qh', 'tide', 'xia'];
let tideBook = null; // 骰命之書 II《潮汐之下》（12/9 試玩版，測試服）
let xiaBook = null; // 夏宅（棲川夏氏 XS，湘 12/19 企劃，12/24 正式服開放）
let qhBook = null; // 權衡之書《千金之重》（湘 12/1，測試服）
let diceBook = null; // 骰命之書（湘 11/29，測試服），劇場建好之後才掛上
// 一整塊玩法：第一次打開才載入程式和樣式，後續共用已建立的畫面。
// 新的整頁玩法照這樣掛：有自己那一頁（data-view）的用 latePage，開視窗的用 latePart＋usePart
const stories = latePart('./battle-stories.js', m => m);
const teamUI = latePart('./team-ui.js', m => m);
const report = latePart('./battle-report.js', m => m.createReport(syncRoomActivity), 'battle-theater');
const battleUI = {
  get now() { return stories.now && teamUI.now && report.now; },
  open: () => Promise.all([stories.open(), teamUI.open(), report.open()]),
};
async function usePart(part, use) {
  if (part.now) return use(part.now);
  const opening = '正在翻開這一頁…', slow = setTimeout(() => toast(opening), 400); let it;
  try { it = await part.open(); } catch (e) { console.error(e); toast('這一頁沒有載好。看看網路再點一次，還是不行就重新整理。'); return; } finally { clearTimeout(slow); }
  toast.clear(opening);
  return use(it);
}
const bureau = latePart('./ti-bureau.js', (m) => m.openBureau);
const residentTalk = later('./resident-lines.js'); // 點首頁居民說的話；還沒載好就先說她自己那句
function latePage(view, file, make) {
  const part = latePart(file, make, view);
  return { update: (then) => usePart(part, (book) => { if (document.body.dataset.view !== view) return; book.update(); then?.(book); }), stop: () => part.now?.stop?.() }; // 還沒載好就換到別頁：不用畫
}
const STAGE_NAMES = ['', '蛋有動靜了', '蛋殼裂開了', '就快出來了', '可以破殼了'];

const incubator = createIncubator();
$('stage-egg').replaceWith(incubator.el);

// 蛋本身就是按鈕：點它注入能量，滿了就破殼
const eggButton = document.createElement('button');
eggButton.type = 'button';
eggButton.className = 'egg-hit';
incubator.el.append(eggButton);

const wishBook = createMissions({ book: $('book'), steps: $('book-gems'), onShoot: (wish, file) => onPhoto(wish, file), onClaim: (wish, choice) => onClaimWish(wish, choice), onLook: (wish, color) => void settleWish(wish, lookReply(wish, color)), onTell: (wish, text) => void onTellWish(wish, text), onSelect: renderWishCompanion, onBack: () => showView('incubate'), onSwap: (wish, i) => void onSwapWish(wish, i) });
let viewedChapter = null;
let wishTab = 'daily';
let claimBusy = false;
let photoBusy = false;
let activePhotoId = null;

// 每日相簿，和從裡面挑一張掛在首頁牆上的照片
const album = createDailyAlbum({ toast, goHome: () => showView('home') });

// 小湘：孵出來以後才出現，在地板上自己走動
const ambience = createAmbience($('companion-room'));
function homeAmbience() {
  const h = new Date().getHours();
  return { rain: rainingToday(state, todayKey()), night: h >= 19 || h < 6, holiday: activeHolidays()[0]?.id || null };
}
const PET_LINES = ['好舒服～', '再摸一下嘛！', '嘿嘿，好害羞……', '最喜歡被你摸頭了！', '呼嚕呼嚕～'];
const petLine = (no) => { const list = MO_PET_LINES[no] || PET_LINES; return list[Math.floor(Math.random() * list.length)]; }; // 異世居民有自己的摸頭台詞（world-voice.js）
// 狂戳小湘：3 秒內戳到第 5 下就會抗議，抗議期間的戳戳不算數（愛要緩慢給予）
const POKE_WINDOW = 3000, POKE_LIMIT = 5, POKE_COOLDOWN = 2500;
const pokes = new Map();
function tooManyPokes(no, now = Date.now()) {
  const p = pokes.get(no) || { times: [], until: 0 };
  if (now < p.until) { pokes.set(no, p); return 'cooldown'; }
  p.times = p.times.filter(t => now - t < POKE_WINDOW); p.times.push(now);
  if (p.times.length >= POKE_LIMIT) { p.times = []; p.until = now + POKE_COOLDOWN; pokes.set(no, p); return 'angry'; }
  pokes.set(no, p); return '';
}
// 歐非彩蛋：兩位輪流冒對話框
const luckTalkAt = new Map(); let luckTalkTimers = [];
let lastTapAt = Date.now(); // 待機台詞：太久沒點居民，聞止水會說「睡著了？」
function playLuckTalk(talk) {
  luckTalkAt.set(talk.pair.join(), Date.now());
  luckTalkTimers.forEach(clearTimeout); luckTalkTimers = [];
  talk.lines.forEach(([no, text], i) => luckTalkTimers.push(setTimeout(() => room.bubble(no, text, 2500), i * 2300)));
}
// 開發團隊三寶有自己的戳戳台詞：連續戳（每下間隔 1.5 秒內）第 1／3／5／10 下各說一句
const streaks = new Map();
function pokeStreak(no, now = Date.now()) {
  const s = streaks.get(no) || { n: 0, at: 0 };
  s.n = now - s.at < 1500 ? s.n + 1 : 1; s.at = now; streaks.set(no, s); return s.n;
}
const room = createRoom($('resident-lanes'), character => {
  const streak = pokeStreak(character.no);
  const dev = DEVTEAM_LINES[character.no];
  const poke = tooManyPokes(character.no);
  if (dev) {
    // 崩潰德寶連戳到第 5 下：小鴨掉下來（湘定稿台詞），第 5 句一般台詞改到第 7 下
    const line = character.no === '087' && streak === 5 ? DUCK_DROP_LINE : character.no === '087' && streak === 7 ? dev.poke[5] : (character.no === '087' && streak === 5) ? null : dev.poke[streak];
    if (character.no === '087' && streak === 5) { room.duck(character.no); buzz([30, 40, 30]); }
    if (line) room.bubble(character.no, line, 3200);
    if (poke) { room.squish(character.no); return; }
    if (line && streak > 1) return; // 連戳時只說戳戳台詞
  } else if (poke) {
    room.squish(character.no);
    if (poke === 'angry') { room.bubble(character.no, MO_POKE_LINES[character.no] || '不要戳啦！！！小湘要扁掉了૮₍˃⤙˂₎ა\n愛要緩慢給予！', 3200); buzz([30, 40, 30]); }
    return;
  }
  if (!residentTalk.now) void residentTalk.load().catch(() => {});
  const talk = talkFor(character.no, room.residents());
  if (talk && Date.now() - (luckTalkAt.get(talk.pair.join()) || 0) > 10 * 60 * 1000) playLuckTalk(talk); // 歐非彩蛋：同一對 10 分鐘演一次
  else say(residentTalk.now?.residentLine(character.no, { level: bondInfo(state, character.no, todayKey()).level, residents: room.residents(), idleMs: Date.now() - lastTapAt }) || character.line, 'happy', 4000);
  lastTapAt = Date.now();
  room.peek(character.no, no => openDexDetail(no));
  // 點一下 = 打招呼，也算摸摸頭一次（很多人是用點的，不是用滑的）
  void updateState(current => ({ greet: greet(current, character.no, todayKey()), pet: pet(current, todayKey()), bond: gainBond(current, character.no, 'tap', todayKey()) })).then(t => {
    state = t.state;
    const { greet: g, pet: pt, bond } = t.result;
    const heart = bond.added ? ` · ♡+${bond.added}` : '';
    if (g) { renderResources(); restart($('chip-energy'), 'is-bump'); toast(`${character.name}很開心！+${g + pt} 能量${heart}`); }
    else if (pt) { renderResources(); restart($('chip-energy'), 'is-bump'); toast(`摸摸頭 +${pt} 能量${heart}`); }
    else if (bond.added) toast(`${character.name} ♡+${bond.added}（好感度 ${bondInfo(state, character.no, todayKey()).pts}）`);
    else bondCapNotice(character.no);
    syncBondAll();
    if (bond.added && capLeft(state, character.no, todayKey()) === 0) rotateFullResidents([character.no]);
    if (bond.up.length) queueBondUps([{ no: character.no, up: bond.up }]);
    const task = state.dino.task;
    if (task?.type === 'greet' && task.accepted !== false && task.target === character.no) void finishTask();
  });
}, character => {
  room.bubble(character.no, petLine(character.no));
  void updateState(current => ({ energy: pet(current, todayKey()), bond: gainBond(current, character.no, 'pet', todayKey()) })).then(t => {
    state = t.state;
    const { energy, bond } = t.result; const heart = bond.added ? ` · ♡+${bond.added}` : '';
    if (energy) { renderResources(); restart($('chip-energy'), 'is-bump'); toast(`摸摸頭 +${energy} 能量${heart}`); }
    else if (bond.added) toast(`${character.name} ♡+${bond.added}（好感度 ${bondInfo(state, character.no, todayKey()).pts}）`);
    else bondCapNotice(character.no);
    syncBondAll();
    if (bond.added && capLeft(state, character.no, todayKey()) === 0) rotateFullResidents([character.no]);
    if (bond.up.length) queueBondUps([{ no: character.no, up: bond.up }]);
  });
});
// 先讓真正留在家的居民開始載入，選角和後續重畫共用同一個判斷。
function updateResidents() {
  const away = new Set([...awayNos(state), ...(state.battle?.active || []).filter(a => !battle.isBack(a)).flatMap(a => a.nos), ...lab.labNos(state)]); // 研究室調配中的不在首頁
  return room.update(away.size ? Object.fromEntries(Object.entries(state.dex).filter(([no]) => !away.has(no))) : state.dex);
}
updateResidents();

const research = latePage('research', './research.js', (m) => m.createResearch({
  root: $('research-root'), getState: loadState,
  getAway: current => ({ errand: new Set((current.errands?.active || []).flatMap(e => e.nos)), battle: battle.battleNos(current) }),
  onCollect: () => showView('incubate'),
  onStudy: async ([a, b]) => {
    const transaction = await updateState(current => studyPair(current, a, b));
    state = transaction.state;
    renderAll();
    return { state: transaction.state, result: transaction.result };
  },
  onBrew: async (recipeId) => {
    const t = await updateState(current => lab.startBrew(current, recipeId, { busy: new Set([...busyNos(current), ...battle.battleNos(current)]) }));
    state = t.state; renderAll();
    if (typeof t.result === 'string') return t.result;
    const names = t.result.recipe.members.map(no => CHARACTERS[no].name).join('和');
    toast(`🧪 ${names}進研究室了！${t.result.days || t.result.recipe.days} 天後見～${t.result.repeat ? '（再調配：紀念蛋孵出來＝★+1）' : ''}`);
    return null;
  },
  onCancelBrew: async (slot = 0) => { const t = await updateState(current => lab.cancelBrew(current, slot)); state = t.state; renderAll(); },
  // 第二個研究欄位（湘 11/25，500 化石）
  onBuyLab: async () => {
    const t = await updateState(current => lab.buyLabSlot(current));
    state = t.state; renderAll();
    if (typeof t.result === 'string') return t.result;
    restart($('chip-fossil'), 'is-bump');
    toast('🧪 第二個研究欄位開好了！現在可以同時調配兩組配方。');
    return null;
  },
}));

const tutorial = createTutorial({
  getState: () => state,
  save: async mutator => { state = (await updateState(mutator)).state; renderAll(); },
  context: () => ({ needed: eggDef(state.egg.id).warmthNeeded, snapsRemaining: SNAP.perDay - snapsToday(state, todayKey()), giftAvailable: giftReady(state, todayKey()), residents: residentsFor(state.dex).length, view: document.body.dataset.view }),
  navigate: showView, collectGift,
  arrange: () => $('open-residents').click(),
  onDialog: syncRoomActivity, notify: toast,
});

// 新玩家的第一次（12/22 健檢 E5＋E8＋E13，湘 12/23 選做）：收信 → 培育 → 願望 → 孵化問名字 → 派她出門 → 去挑下一顆蛋
const firstRun = createFirstRun({
  getState: () => state,
  save: async mutator => { const t = await updateState(mutator); state = t.state; renderAll(); return t.result; },
  needed: () => eggDef(state.egg.id).warmthNeeded,
  showView, pour: showFirstPour, feed: onFeedAll, hatch: onEggTap, tripCard, install, openInstall, pickSave, lost: { find: lostSave, give: giveLostSave, restore: restoreLostSave },
  reveal: () => showReveal(CHARACTERS[Object.keys(state.dex)[0]], false),
  openCloud: () => { renderCloud(); $('cloud-dialog').showModal(); },
  collectTrip: collectErrand, busy: overlayOpen, onOpen: syncRoomActivity, onSkip: () => { showView('home', { replace: true }); toast('功能都打開了，蛋在培育室等你。'); void syncFromCloud(true); },
});

const covered = () => Boolean(document.querySelector('dialog[open]'));
// 有視窗蓋在上面：居民停下來，首頁的雪和發光（companion.css）、圖鑑的反光也一起停，視窗裡捲動才順
function syncRoomActivity() {
  const under = covered(), active = document.body.dataset.view === 'home' && !document.hidden && !under;
  room.setActive(active); $('companion-room').dataset.active = active;
  holdShine(under);
}

/* ---------- 願望 ---------- */

function todaysWishes() {
  ensureDaily(state);
  const id = selectedPresenter(state);
  return todaysWishList(state).map(w => ({ ...w, date: state.wishes.date, done: state.wishes.done.includes(w.id), progress: actProgress(w, state), copy: presenterCopy(w, state.wishes.date, state.wishes.stage, id, state.dex) }));
}

/* ---------- 畫面 ---------- */

function percent() {
  return Math.min(100, (state.egg.warmth / eggDef(state.egg.id).warmthNeeded) * 100);
}

function renderResources() {
  $('energy-value').textContent = state.energy;
  $('incubation-energy').textContent = state.energy;
  $('fossil-value').textContent = state.fossils;
  $('chip-energy').setAttribute('aria-label', `保溫能量 ${state.energy}`); // 報讀軟體也要念得到數字
  $('chip-fossil').setAttribute('aria-label', `化石碎片 ${state.fossils}：打開化石交換所`);
}

function renderHome() {
  const egg = eggDef(state.egg.id);
  if (!eggView || displayedEggId !== egg.id) {
    eggView = createEggView(egg);
    displayedEggId = egg.id;
    incubator.setEgg(eggView);
  }
  const pct = percent();
  const s = stageOf(pct);
  const ready = s === 4;
  eggView.setProgress(pct);
  incubator.setProgress(pct / 100);
  incubator.el.classList.toggle('is-ready', ready);

  $('egg-name').textContent = CHARACTERS[state.egg.character]?.badge ? `${CHARACTERS[state.egg.character].name}專屬蛋` : state.egg.county ? `${egg.name} · ${state.egg.county}` : eggLabel(state.egg, egg.name);
  const stage = document.querySelector('.stage');
  stage.classList.toggle('is-shiny', Boolean(state.egg.shiny));
  stage.classList.toggle('is-naughty', Boolean(state.egg.naughty) && !naughtyDone());
  renderEggRequest();
  const way = wayNow(); const dry = !ready && !state.energy && !state.eggOffer && !way; // 能量用完：大按鈕直接換成最近的一條路
  $('cultivate-label').textContent = ready ? '迎接新夥伴' : way ? `${way.text} +${way.gain}` : '注入能量';
  $('cultivate').disabled = busy || dry;
  const pourAll = Math.max(0, Math.min(state.energy, egg.warmthNeeded - state.egg.warmth));
  $('feed-all').hidden = ready || !state.energy || Boolean(state.eggOffer);
  $('feed-all').disabled = busy || pourAll <= 0;
  $('feed-all-amount').textContent = pourAll > 0 ? `（${pourAll} 能量）` : '（沒有能量了）';
  $('incubator-status').textContent = ['安靜生長中', '感受到小小的動靜', '生命正在甦醒', '快要見面了', '準備好相遇了'][s];
  $('incubation-message').textContent = ['裡面的小小生命，正做著柔軟的夢。', '好像聽見了你的聲音，輕輕回應了一下。', '細小的裂痕裡，藏著即將到來的相遇。', '再一點點溫暖，就能見到你了。', '牠已經準備好了。一起迎接新夥伴吧。'][s];
  $('incubation-percent').textContent = `${Math.round(pct)}%`;
  const omens = [];
  if (egg.pool) {
    if (rainingToday(state, todayKey()) && egg.pool[RAIN_BOOST.no]) omens.push('今天下雨了……雨傘小湘好像比較容易出現');
    if (isNight() && egg.pool[NIGHT_BOOST.no]) omens.push('深夜了……好像有誰還醒著（夜貓小湘比較容易出現）');
    if (egg.id === 'weather') for (const b of weatherBoosts(state, todayKey())) if (egg.pool[b.no]) omens.push(`${b.hint}${CHARACTERS[b.no].name}比較容易出現`);
  }
  if (FLAVORS[state.egg.flavor]) omens.push(`${FLAVORS[state.egg.flavor].hint}……${FLAVORS[state.egg.flavor].tip}`);
  if (state.egg.shiny) omens.push('✨ 閃亮的蛋：稀有的小湘更容易出現');
  if (state.egg.warmth < egg.warmthNeeded) omens.push(`培養架自動保溫中：每小時 +${PASSIVE.perHour}（離開最多累積 ${PASSIVE.maxHours} 小時）`);
  renderSideCradles();
  $('incubation-omen').textContent = omens.join('\n');
  $('incubation-omen').hidden = !omens.length;
  $('vitals').setAttribute('aria-valuenow', String(Math.round(pct)));
  $('incubation-cost').textContent = ready ? '破殼不消耗能量' : state.energy > 0 ? `本次消耗 ${Math.min(TAP_ENERGY, state.energy, egg.warmthNeeded - state.egg.warmth)} 能量` : '能量用完了';
  $('incubate-wishes').disabled = dry;
  $('incubate-wishes-label').textContent = dry ? `今天的能量都拿完了，培養架每小時 +${PASSIVE.perHour}` : '尋找今日的能量';
  $('egg-day').textContent = `DAY ${daysSince(state.egg.since) + 1}`;
  [...$('pips').children].forEach((pip, i) => pip.classList.toggle('is-on', i < s));
  $('pips').setAttribute('aria-label', `孵化階段 ${s}，共 4 階段`);
  $('vitals-value').textContent = pad(state.egg.warmth, 3);
  $('vitals-max').textContent = `/${egg.warmthNeeded}`;
  $('vitals-fill').style.width = `${pct}%`;
  $('ecg-bpm').textContent = BPM[s];
  $('vitals').style.setProperty('--ecg-dur', `${(2 * 60) / BPM[s]}s`);

  const wishes = todaysWishes();
  const open = wishes.filter((w) => !w.done);
  $('home-progress').textContent = `${wishes.length - open.length} / ${wishes.length}`;
  $('incubate-wish-progress').textContent = dry ? '' : $('home-progress').textContent;
  $('incubation-status').textContent = ready ? '可以破殼了 · 迎接新夥伴' : `孵化進度 ${Math.round(pct)}%`;
  $('enter-incubator').classList.toggle('is-ready', ready);
  for (const id of ['wish-dot', 'nav-wish-dot']) {
    $(id).hidden = open.length === 0;
    $(id).textContent = open.length;
  }

  const ids = updateResidents();
  ambience(homeAmbience());
  $('snack').hidden = !ids.length;
  $('snack-left').textContent = Math.max(0, snacksLeft(state, todayKey()));
  $('snack').setAttribute('aria-label', `布丁，今天還有 ${$('snack-left').textContent} 份：按住拖到小湘身上`);
  syncBondAll(ids);
  const owned = Object.keys(CHARACTERS).filter(no => state.dex[no]);
  $('resident-count').textContent = `${ids.length} / ${ROOM_LIMIT}`;
  const you = playerName();
  $('home-subtitle').textContent = !owned.length ? '一起等待，初次相遇。' : `${you && `${you}，`}${ids.length > 1 ? '今天也很熱鬧呢。' : '今日也請多多指教。'}`;
  const trips = ids.length ? [] : owned.map(no => state.errands.active.find(e => e.place && e.nos.includes(no) && !isBack(e))); // 大家都出門了（新玩家只有一位，派出去家裡就空了）
  const out = trips.length > 0 && trips.every(Boolean) ? trips.reduce((a, b) => (a.until < b.until ? a : b)) : null;
  $('room-empty').hidden = ids.length > 0;
  $('room-empty').firstChild.textContent = out ? (owned.length > 1 ? '大家都出門了。' : `${pronoun(owned[0])}去${PLACES[out.place].name}了。`) : owned.length ? '今天想邀請誰，一起在這裡生活？' : '第一位小湘，正等著與你相遇。';
  $('room-empty').lastElementChild.textContent = out ? `${owned.length > 1 ? '最早' : ''}${clockText(out.until)} 左右回來。` : owned.length ? '從入住安排選擇已收集的小湘。' : '完成願望，前往培育迎接她。';
  syncRoomActivity();

  // 小恐龍：告訴玩家現在可以做什麼
  let text;
  let mood = 'idle';
  let mode = 'tap';
  const firstHatched = state.hatched > 0 || Boolean(state.dex['001']);
  if (ready) {
    text = '準備好見面了！一起去培育室吧。';
    mood = 'cheer';
  } else if (giftDue()) {
    text = !giftReady(state, todayKey()) ? '今天還沒簽到，點我幫你簽。' : `我幫你準備了今天的見面禮！點我領 ${DAILY_GIFT} 能量${unlockedNow('checkin') ? '，順便簽到' : ''}。`;
    mood = 'happy'; mode = 'gift';
  } else if (firstHatched && state.bonus.explored !== todayKey() && !state.energy) {
    text = '這附近好像有小湘的訊號……要不要去探索看看？';
    mode = 'explore';
  } else if (state.energy >= 10 && !open.length) {
    text = '有能量了，有空再去培育室餵餵蛋吧。';
    mode = 'energy'; // 安靜的提示：不掛驚嘆號
  } else if (open.length) {
    // 先提現在做得到的願望；顏色願望用「想看○○的東西」，委託、主題、陪伴、小問題等新願望直接說它自己的台詞
    const hour = new Date().getHours(), who = state.dex['001'] ? '小湘' : '蛋';
    const w = open.find(x => !x.window || inWindow(x.window, hour));
    text = !w ? (open[0].kind === 'night' ? '剩下的願望要等晚上 7 點以後喔，晚點再來找我！' : '剩下的是早上的願望，今天的時間過了……明天早點來找我！')
      : w.color ? `${who}想看${w.color}的東西。` : w.line || `${who}還有一個願望，去「今日願望」看看！`;
    mode = 'wish';
  } else {
    text = '今天的願望都完成了，明天見！';
    mode = 'rest';
  }
  const guide = $('guide');
  if (sayOverride) {
    text = sayOverride.text;
    mood = sayOverride.mood;
    if (sayOverride.mode) mode = sayOverride.mode;
  }
  guide.dataset.mode = mode;
  guide.dataset.mood = mood;
  $('bubble-cta').hidden = !['wish', 'gift', 'explore', 'wheel'].includes(mode);
  $('bubble-cta').textContent = { gift: giftReady(state, todayKey()) ? '領取見面禮 ›' : '簽到 ›', explore: '探索附近 ›', wheel: '轉轉盤 ›' }[mode] || '看今日願望 ›';
  $('daily-gift').hidden = !giftDue(); $('daily-gift').lastElementChild.textContent = giftReady(state, todayKey()) ? '見面禮' : '簽到';
  const exploredToday = state.bonus.explored === todayKey();
  $('explore').classList.toggle('is-fresh', firstHatched && !exploredToday);
  const gift = exploredToday ? todayGift(state) : null;
  $('explore').classList.toggle('is-gifted', Boolean(gift)); // 今天的探索禮物收過了（湘 11/25 選 C）
  $('explore').classList.toggle('is-flash', Boolean(gift) && Date.now() < giftFlashUntil);
  $('explore').classList.toggle('is-compact', exploredToday && !exploring);
  $('explore').setAttribute('aria-label', gift ? `探索附近：今天的禮物已收到，${giftLabel(gift)}` : exploredToday ? '探索附近：今天探索過了，可以再試一次' : '探索附近');
  $('explore-tag').textContent = gift ? `${giftShort(gift)} ✓` : '';
  if (!exploring) $('explore-sub').textContent = exploredToday ? '今天探索過了，換個地方再試試' : '看看這裡有沒有小湘的訊號';
  if ($('bubble-text').textContent !== text) {
    $('bubble-text').textContent = text; $('bubble').classList.toggle('is-long', text.length > 27);
    // 同一句話 10 分鐘內不再自己跳出來（小恐龍插話結束、畫面重畫時不會一直重播）
    const shown = bubbleShownAt.get(text) || 0;
    if (sayOverride || Date.now() - shown > 10 * 60 * 1000) { bubbleShownAt.set(text, Date.now()); openBubble(); }
  }
  // 對話框收起時，如果玩家有該處理的事，小恐龍頭上顯示驚嘆號；點過的同一件事不再顯示
  $('guide-alert').hidden = !alertWanted(mode, text);
  eggButton.setAttribute('aria-label', ready ? `讓${egg.name}破殼` : `幫${egg.name}注入能量，目前生命訊號 ${Math.round(pct)}%`);
}

// 對話框有事才出現：打開後依字數停留幾秒，自動收起
const bubbleShownAt = new Map();
let alertDismissed = '';
const ALERT_MODES = ['tap', 'gift', 'explore', 'wish', 'task-offer'];
function alertWanted(mode = $('guide').dataset.mode, text = $('bubble-text').textContent) {
  if ($('bubble').classList.contains('is-open') || sayOverride) return false;
  if (!ALERT_MODES.includes(mode)) return false;
  if (mode === 'tap' && !$('enter-incubator').classList.contains('is-ready')) return false;
  return alertDismissed !== `${mode}|${text}`;
}
function openBubble() {
  const bubble = $('bubble');
  bubble.classList.add('is-open');
  $('guide-alert').hidden = true;
  clearTimeout(bubbleTimer);
  bubbleTimer = setTimeout(() => {
    bubble.classList.remove('is-open');
    $('guide-alert').hidden = !alertWanted();
  }, 3200 + $('bubble-text').textContent.length * 120);
}

function guideAction() {
  const mode = $('guide').dataset.mode;
  alertDismissed = `${mode}|${$('bubble-text').textContent}`;
  $('guide-alert').hidden = true;
  if (mode === 'wish') showView('wish');
  else if (mode === 'tap' || mode === 'energy') showView('incubate');
  else if (mode === 'gift') void collectGift();
  else if (mode === 'explore') startExplore();
  else if (mode === 'wheel') openWheel();
  else if (mode === 'task-offer') void acceptTask();
  else if (mode === 'rest' || mode === 'chat') dinoChat();
}

// 小恐龍暫時換一句話和表情，幾秒後恢復
function say(text, mood, ms = 2200, mode) {
  sayOverride = { text, mood, mode };
  clearTimeout(sayTimer);
  sayTimer = setTimeout(() => {
    sayOverride = null;
    renderHome();
  }, ms);
  renderHome();
}

function renderPlayer() {
  const level = playerLevel(state);
  const xp = state.player.xp % XP_PER_LEVEL;
  { // 稱號櫃（湘 11/27，正式服開放）：戴著的稱號變成小膠囊，點一下打開稱號櫃
    const worn = titles.wornTitle(state); const any = titles.ownedTitles(state).some(t => t.owned);
    const chip = document.createElement('button'); chip.className = `title-chip${worn ? '' : ' is-empty'}`; chip.textContent = worn ? worn.name : any ? '戴稱號' : '稱號櫃'; chip.type = 'button'; chip.id = 'title-chip';
    chip.addEventListener('click', openTitleSheet);
    if (titles.milestones(state).some(m => m.ready)) { const dot = document.createElement('i'); dot.className = 'title-chip__dot'; chip.append(dot); }
    $('player-rank').replaceChildren(`Lv.${level} ${rankTitle(level)}`, chip);
    // 首頁標題旁也放一顆（湘 11/29 選 A）：點一下直接打開稱號櫃換
    const home = $('home-title');
    if (home) {
      home.className = `home-title${worn ? '' : ' is-empty'}`; home.hidden = !worn && !any; // 還沒拿到任何稱號的新玩家先不放，首頁不擠
      home.setAttribute('aria-label', worn ? `目前稱號：${worn.name}，點一下更換` : any ? '戴稱號：打開稱號櫃' : '稱號櫃');
      const star = document.createElement('i'); star.setAttribute('aria-hidden', 'true'); star.textContent = '✦';
      home.replaceChildren(star, worn ? worn.name : any ? '戴稱號' : '稱號櫃');
      if (chip.querySelector('.title-chip__dot')) { const dot = document.createElement('i'); dot.className = 'title-chip__dot'; home.append(dot); }
      if (!home.dataset.bound) { home.dataset.bound = '1'; home.addEventListener('click', openTitleSheet); }
    }
    // 首頁戴徽章（湘 12/8）：亮著的系列徽章挑一枚戴著，點一下打開稱號櫃換
    const hb = $('home-badge');
    if (hb) {
      const wb = titles.wornBadge(state);
      hb.hidden = !wb; hb.className = `home-badge${wb?.gold ? ' is-gold' : ''}`;
      if (wb) {
        hb.setAttribute('aria-label', `戴著的徽章：${wb.name}徽章，點一下更換`);
        const img = document.createElement('img'); img.src = wb.art || ''; img.alt = ''; img.decoding = 'async'; hb.replaceChildren(img);
      }
      if (!hb.dataset.bound) { hb.dataset.bound = '1'; hb.addEventListener('click', (e) => { e.stopPropagation(); openTitleSheet(); }); }
    }
  }
  $('player-xp').textContent = `${xp} / ${XP_PER_LEVEL} XP`;
  $('xp-fill').style.width = `${xp / XP_PER_LEVEL * 100}%`;
  $('xp-track').setAttribute('aria-valuenow', xp);
}

function renderWishCompanion(wish) {
  const id = selectedPresenter(state);
  const image = $('wish-portrait');
  if (image.dataset.presenter !== (id || 'egg')) {
    image.dataset.presenter = id || 'egg';
    image.classList.toggle('is-egg', !id);
    image.classList.toggle('is-cheshire', Boolean(id && CHARACTERS[id].cheshire));
    image.alt = id ? CHARACTERS[id].name : '蛋裡的小湘';
    loadWithFallback(image, id ? characterSources(CHARACTERS[id].image) : eggLayerSources('origin', 'shell'));
  }
  $('wish-line').textContent = `「${wish.copy.line}」`;
  $('wish-speaker').textContent = `— ${wish.copy.speaker}`;
  $('open-presenter').textContent = id ? '切換小湘 ⌄' : '等待初次相遇 ⌄';
}

let swapBusy = false;
async function onSwapWish(wish, index) {
  if (swapBusy || photoBusy) return;
  swapBusy = true;
  try {
    const t = await updateState(current => (current.wishes.date === wish.date ? swapTodayWish(current, index) : { ok: false, reason: '新的一天開始了，請重新選擇願望。' })); // 過了午夜，這一格已經是今天的另一個願望，別把今天那一次用掉
    state = t.state;
    if (t.result.ok) { const next = wishById(t.result.to); toast(`換好了！新的願望：${next?.name || next?.label || '去看看吧'}`); }
    else toast(t.result.reason);
  } finally { swapBusy = false; renderAll(); }
}
function renderWishes(effects = {}) {
  const wishes = todaysWishes();
  const done = wishes.filter(w => w.done).length;
  const now = new Date();
  $('book-day').textContent = `${pad(now.getMonth() + 1)}.${pad(now.getDate())}`;
  $('book-progress').textContent = `今日 ${done} / 3`;
  const feedback = photoBusy ? { scanning: activePhotoId, ...effects } : effects;
  wishBook.update(wishes, wishEnergy(state), feedback, { date: state.wishes.date, canSwap: !state.wishes.swapped, back: firstRun.running() });
  $('book-log-text').textContent = done === 3 ? `今天的願望都實現了，謝謝你陪我。願望印記 ${state.wishEgg?.stamps || 0} / ${WISH_STAMPS_PER_EGG}${state.wishEgg?.stock ? ` · 持有${WISH_EGG} ${state.wishEgg.stock} 顆` : ''}` : done ? `已實現 ${done} 個願望，今天獲得 ${done * wishEnergy(state)} 能量。` : '';
  renderPlayer();
  renderGrowth();
}

function renderGrowth() {
  const level = playerLevel(state);
  if (viewedChapter === null || viewedChapter > level) viewedChapter = level;
  const select = $('chapter-select');
  // 等級是 XP 升的，沒做完的舊章節會留在歷程：選單標出來，目前這章上方提示還有幾章（湘 11/28 選「只改介面提示」）
  const doneChapters = new Set((state.player.chapters || []).map(String));
  const chapterMark = lv => {
    if (doneChapters.has(String(lv))) return '';
    const goals = growthGoals(lv).goals.map(g => goalProgress(state, g));
    return goals.some(p => p.complete && !p.claimed) ? '可領' : lv < level ? '未完成' : '';
  };
  const marks = Array.from({ length: level }, (_, i) => chapterMark(i + 1));
  const labels = marks.map((m, i) => `Lv.${i + 1}${m ? ` · ${m}` : ''}`);
  if (select.options.length !== level || labels.some((t, i) => select.options[i].textContent !== t)) {
    select.replaceChildren(...labels.map((t, i) => new Option(t, i + 1)));
  }
  select.value = viewedChapter;
  const behind = marks.map((m, i) => ({ lv: i + 1, m })).filter(x => x.m && x.lv < level);
  const behindBtn = $('chapter-behind');
  behindBtn.hidden = !behind.length || viewedChapter !== level;
  if (behind.length) {
    const claimable = behind.filter(x => x.m === '可領').length;
    const first = behind.find(x => x.m === '可領') || behind[0];
    behindBtn.dataset.level = first.lv;
    behindBtn.textContent = `📜 前面還有 ${behind.length} 章沒完成${claimable ? `（${claimable} 章可領）` : ''}・去 Lv.${first.lv} ⟶`;
  }
  const chapter = growthGoals(viewedChapter);
  $('chapter-number').textContent = `CHAPTER ${pad(viewedChapter)}`;
  $('chapter-title').textContent = chapter.name;
  const finished = (state.player.chapters || []).includes(String(viewedChapter));
  $('chapter-reward').textContent = `${finished ? '✓ 本章完成，已獲得' : '🎁 完成本章：直接升級，再得'}${describeChapterReward(chapter.reward || {})}`;
  $('chapter-reward').classList.toggle('is-done', finished);
  $('growth-list').replaceChildren(...chapter.goals.map((goal, i) => {
    const progress = goalProgress(state, goal);
    const row = document.createElement('article'); row.className = 'growth-goal'; row.tabIndex = -1; row.dataset.goalRow = goal.id;
    const no = document.createElement('span'); no.className = 'growth-goal__no'; no.textContent = pad(i + 1);
    const content = document.createElement('div');
    const title = document.createElement('h3'); title.textContent = goal.title;
    const hint = document.createElement('p'); hint.textContent = goal.hint;
    content.append(title, hint);
    const status = document.createElement('div'); status.className = 'growth-goal__state';
    const count = document.createElement('p'); count.className = 'growth-goal__progress'; count.textContent = `${progress.current} / ${goal.target}`; content.append(count);
    if (progress.claimed) { const label = document.createElement('span'); label.textContent = '✓ 已領取'; status.append(label); }
    else if (progress.complete) {
      const claim = document.createElement('button'); claim.type = 'button'; claim.className = 'growth-claim'; claim.dataset.goal = goal.id; claim.setAttribute('aria-label', `領取 ${goal.title}的 ${GROWTH_XP} XP 與 ${GROWTH_ENERGY} 能量獎勵`);
      const reward = document.createElement('span'); reward.className = 'growth-claim__reward'; reward.textContent = `+${GROWTH_XP} XP`;
      const energy = document.createElement('span'); energy.className = 'growth-claim__energy'; energy.textContent = `+${GROWTH_ENERGY} 能量`; reward.append(energy);
      const action = document.createElement('span'); action.className = 'growth-claim__action'; action.textContent = '領取';
      const arrow = document.createElement('span'); arrow.className = 'growth-claim__arrow'; arrow.textContent = '↗'; arrow.setAttribute('aria-hidden', 'true');
      action.append(arrow); claim.append(action, reward); claim.disabled = claimBusy; status.append(claim);
    } else { const label = document.createElement('span'); label.textContent = '進行中'; status.append(label); }
    row.append(no, content, status); return row;
  }));
  const pending = chapter.goals.find(g => !goalProgress(state, g).complete);
  $('growth-action').textContent = pending ? ({ daily: '去實現今日願望 ⟶', incubate: '前往培育 ⟶', errands: '派小湘出門 ⟶', home: '回首頁 ⟶', dex: '看看圖鑑 ⟶', kitchen: '去小湘廚房 ⟶', battle: '去對戰 ⟶', achievements: '看看成就 ⟶' }[pending.destination] || '前往培育 ⟶') : chapter.goals.some(g => !goalProgress(state, g).claimed) ? '領取已完成的願望' : '看看今日願望 ⟶';
}

// 存在 gifts.eggs 裡的蛋（暗號、紀念、約會、星光、墨痕）
const GIFT_EGGS = ['founder', 'cipher', 'keepsake', 'date', 'star', 'mohen', 'dice', 'qh', 'nl', 'tide', 'ocean', 'xia']; // xia：夏宅蛋（湘 12/30）；ocean：深海蛋（瓶中信，湘 12/15） // tide：潮汐蛋（湘 12/10）；dice：骰命蛋（命運書頁送，湘 11/29）
renameEggs(document.getElementById('bingo-dialog'));
// 從蛋庫取出的蛋（願望蛋、縣市蛋）
function eggStock(s, id) {
  if (id === 'wish') return s.wishEgg?.stock || 0;
  if (id === 'county') return s.travel?.eggs?.length || 0;
  if (id === 'weather') return s.weather?.stock || 0;
  if (GIFT_EGGS.includes(id)) return s.gifts?.eggs?.filter(e => e.egg === id).length || 0;
  return 0;
}
function returnEgg(s, egg) {
  if (egg.id === 'wish') s.wishEgg.stock += 1;
  if (egg.id === 'county' && egg.county) s.travel.eggs.unshift(egg.county);
  if (egg.id === 'weather') s.weather.stock += 1;
  if (GIFT_EGGS.includes(egg.id)) s.gifts.eggs.unshift({ egg: egg.id, ...(egg.character ? { character: egg.character } : {}), from: 'returned', at: egg.since });
}
function takeEgg(s, egg, county, character) {
  if (egg.id === 'wish') s.wishEgg.stock -= 1;
  if (egg.id === 'county') {
    const i = county ? s.travel.eggs.indexOf(county) : 0;
    egg.county = s.travel.eggs.splice(Math.max(i, 0), 1)[0];
  }
  if (egg.id === 'weather') s.weather.stock -= 1;
  if (GIFT_EGGS.includes(egg.id)) {
    let i = character ? s.gifts.eggs.findIndex(e => giftMatch(e, egg.id, character)) : -1;
    if (i < 0) i = s.gifts.eggs.findIndex(e => e.egg === egg.id);
    const [gift] = s.gifts.eggs.splice(i, 1);
    if (gift?.character) egg.character = gift.character;
    if (gift?.from) egg.from = gift.from;
  }
}

// 目前會影響孵化結果的天氣／時間
function hatchBoosts(s, now = new Date()) {
  const boosts = [];
  if (rainingToday(s, todayKey(now))) boosts.push(RAIN_BOOST);
  if (isNight(now)) boosts.push(NIGHT_BOOST);
  if (s.egg?.id === 'weather') boosts.push(...weatherBoosts(s, todayKey(now), now));
  if (s.egg?.id !== 'mohen') boosts.push(...xuBday.bdayBoosts(now.getTime())); // 徐汀云生日：汀云們 ×2（到 12/7）；湘 12/3：墨痕蛋機率不要動
  return boosts;
}

// 換掉目前的蛋：有進度的放上暫放架，蛋庫拿出來還沒餵的放回蛋庫，全新的普通蛋直接收起來
function stowCurrent(current) {
  const prev = current.egg;
  if (prev.warmth > 0) current.shelf.unshift(prev); // 剛換下來的蛋放最前面：有副架的話，它會在副架上繼續保溫
  else if (EGGS[prev.id]?.stocked) returnEgg(current, prev);
}
const shelfFull = (current) => current.egg.warmth > 0 && current.shelf.length >= SHELF_MAX;

function canChooseEgg(current, id) {
  if (current.egg.id === id) return true;
  if (shelfFull(current)) return false;
  const firstHatched = current.hatched > 0 || Boolean(current.dex['001']);
  if (id === 'origin') return !firstHatched;
  if (EGGS[id]?.stocked) return firstHatched && eggStock(current, id) > 0;
  return firstHatched;
}

// 選擇蛋：先選六個分類（普通、願望、天氣、縣市、暗號、紀念），再選那一類裡的蛋
// 改版後（湘 1/2）：四種召喚蛋放最上面大格，其他的蛋在下面
const SUMMON_EGGS = EGG_REVAMP ? [['ordinary', '全系列'], ['founder', '創始系列'], ['wish', '原典・棲川市'], ['cipher', '異世']] : [];
const EGG_CATEGORIES = EGG_REVAMP ? [...SUMMON_EGGS.map(([id]) => id), 'weather', 'county', 'keepsake', 'date', 'star'] : ['ordinary', 'wish', 'weather', 'county', 'cipher', 'keepsake', 'date', 'star'];
// 異世活動的蛋：有排活動、或手上／架上有這種蛋才顯示分類
const eggCategories = () => EGG_CATEGORIES.concat(['mohen', 'nl', 'dice', 'qh', 'tide', 'ocean', 'xia'].filter(id => eggStock(state, id) || state.egg.id === id || state.shelf.some(x => x.id === id) || events.activeEvents(state, Date.now()).some(x => x.def.world === EGGS[id].world)));
let eggCategory = null;
const eggArt = (egg, pct = 0) => { const art = document.createElement('div'); art.className = 'egg-choice__art'; art.setAttribute('aria-hidden', 'true'); const v = createEggView(egg); v.setProgress(pct); art.append(v.el); return art; };
const swapLabel = () => sideTarget !== null ? (pickBlocked() ? '暫放架滿了，先孵完一顆' : state.shelf[sideTarget] ? '換進這一格副架' : '放進這一格副架') : shelfFull(state) ? '暫放架滿了，先孵完一顆' : state.egg.warmth > 0 ? '換這顆（目前的蛋會暫放）' : '選擇這顆蛋';

// 副架換蛋（湘 11/22）：點副架某一格 → 打開選蛋清單，選的蛋放進「那一格副架」，主架的蛋不動；
// 原本那顆回暫放架（還沒孵過的庫存蛋收回蛋庫），保溫進度都跟著蛋走
let sideTarget = null;
const sideSlots = (s) => Math.max(0, (s.cradle?.slots || 1) - 1);
const sideKeepsOld = (s, i) => { const old = s.shelf[i]; return Boolean(old) && !(old.warmth === 0 && EGGS[old.id]?.stocked); };
const sideRoom = (s, i) => !sideKeepsOld(s, i) || s.shelf.length < SHELF_MAX;
const pickBlocked = () => sideTarget === null ? shelfFull(state) : !sideRoom(state, sideTarget);
function canSideEgg(s, id) {
  if (!EGGS[id] || id === 'origin' || !(s.hatched > 0 || s.dex['001'])) return false;
  if (EGGS[id].stocked && eggStock(s, id) <= 0) return false;
  return sideRoom(s, sideTarget);
}
function placeOnSide(current, i, ds) {
  if (i === null || i >= sideSlots(current)) return false;
  const here = state.shelf[i];
  const sameHere = () => current.shelf[i] && current.shelf[i].id === here?.id && current.shelf[i].since === here?.since;
  if (ds.sideMain !== undefined) { // 跟主架互換
    if (!sameHere()) return false;
    const next = current.shelf[i]; current.shelf[i] = current.egg; current.egg = next; return 'main';
  }
  if (ds.shelf !== undefined) { // 暫放架上的蛋換進這一格，原本這格的蛋去它的位置
    const saved = state.shelf[Number(ds.shelf)];
    const j = current.shelf.findIndex(e => e.id === saved?.id && e.since === saved?.since);
    if (j < sideSlots(current) || !sameHere()) return false;
    [current.shelf[i], current.shelf[j]] = [current.shelf[j], current.shelf[i]];
    return 'shelf';
  }
  if (here && !sameHere()) return false;
  if (!sideRoom(current, i)) return false;
  const { egg: id, county, character } = ds;
  let next;
  if (county) {
    if (!current.travel?.eggs?.includes(county)) return false;
    next = newEgg('county'); takeEgg(current, next, county);
  } else {
    if (!canSideEgg(current, id)) return false;
    if (character && !current.gifts.eggs.some(g => giftMatch(g, id, character))) return false;
    next = newEgg(id); if (EGGS[id].stocked) takeEgg(current, next, null, character);
  }
  const old = i < current.shelf.length ? current.shelf.splice(i, 1)[0] : null;
  current.shelf.splice(Math.min(i, current.shelf.length), 0, next);
  if (!old) return 'placed';
  if (old.warmth === 0 && EGGS[old.id]?.stocked) { returnEgg(current, old); return 'stock'; }
  const at = Math.min(sideSlots(current), current.shelf.length);
  current.shelf.splice(at, 0, old);
  return at < sideSlots(current) ? 'side' : 'back';
}
function openSidePicker(i) {
  state = loadState(); sideTarget = i; eggCategory = null; renderEggChoices(); $('egg-picker-feedback').textContent = ''; $('egg-picker').showModal(); syncRoomActivity();
}

// 副架：用化石擴充後，培養架旁邊多出來的保溫位置（放暫放架最前面的蛋）
function renderSideCradles() {
  const host = $('side-cradles'); if (!host) return;
  const extra = Math.max(0, (state.cradle?.slots || 1) - 1);
  host.hidden = !extra;
  if (!extra) { host.replaceChildren(); return; }
  const head = document.createElement('p'); head.className = 'side-cradles__head'; head.textContent = `副架 · ${extra} 格（點一下換蛋，放這裡也會自動保溫）`;
  const row = document.createElement('div'); row.className = 'side-cradles__row';
  for (let i = 0; i < extra; i++) {
    const saved = state.shelf[i];
    const b = document.createElement('button'); b.type = 'button'; b.className = `side-cradle${saved ? '' : ' is-empty'}`;
    if (saved) {
      const egg = EGGS[saved.id]; const pct = Math.min(100, Math.round(100 * saved.warmth / egg.warmthNeeded));
      b.dataset.sideShelf = String(i); b.disabled = busy;
      const t = document.createElement('span'); t.className = 'side-cradle__name'; t.textContent = saved.county ? `${egg.name}·${saved.county}` : eggLabel(saved, egg.name);
      const s = document.createElement('span'); s.className = 'side-cradle__pct'; s.textContent = `保溫中 ${pct}%`;
      b.setAttribute('aria-label', `副架上的${t.textContent}，孵化進度 ${pct}%，點一下換這一格的蛋`);
      const go = document.createElement('span'); go.className = 'side-cradle__swap'; go.setAttribute('aria-hidden', 'true'); go.textContent = '換這格的蛋';
      b.append(eggArt(egg, pct), t, s, go);
    } else {
      b.dataset.sideEmpty = String(i);
      const t = document.createElement('span'); t.className = 'side-cradle__name'; t.textContent = '空的副架';
      const s = document.createElement('span'); s.className = 'side-cradle__pct'; s.textContent = '點一下，選一顆蛋放上來保溫';
      b.append(t, s);
    }
    row.append(b);
  }
  host.replaceChildren(head, row);
}
function shelfCard(saved, index) {
  const egg = EGGS[saved.id];
  const onSide = sideTarget !== null && index < sideSlots(state);
  const card = document.createElement('button'); card.type = 'button'; card.className = 'egg-choice egg-choice--shelf'; card.dataset.shelf = String(index); card.disabled = busy || (sideTarget !== null ? onSide || !state.shelf[sideTarget] : shelfFull(state));
  const pct = Math.min(100, Math.round(100 * saved.warmth / egg.warmthNeeded));
  const content = document.createElement('div');
  const title = document.createElement('h3'); title.textContent = CHARACTERS[saved.character]?.badge ? `${CHARACTERS[saved.character].name}專屬蛋` : saved.county ? `${egg.name} · ${saved.county}` : eggLabel(saved, egg.name);
  const detail = document.createElement('p'); detail.textContent = `${index < (state.cradle?.slots || 1) - 1 ? '副架保溫中' : '暫放中'} · 孵化進度 ${pct}%（${saved.warmth} / ${egg.warmthNeeded}）`;
  const label = document.createElement('span'); label.className = 'egg-choice__state'; label.textContent = sideTarget !== null ? (index === sideTarget ? '就是這一格' : onSide ? '已經在副架上' : state.shelf[sideTarget] ? '換進這一格副架' : '已經在暫放架') : shelfFull(state) ? '暫放架滿了，先孵完一顆' : '繼續培育這顆';
  content.append(title, detail, label); card.append(eggArt(egg, pct), content); return card;
}
function countyCard(county) {
  const egg = EGGS.county;
  const card = document.createElement('button'); card.type = 'button'; card.className = 'egg-choice'; card.dataset.egg = 'county'; card.dataset.county = county; card.disabled = busy || pickBlocked();
  const content = document.createElement('div');
  const title = document.createElement('h3'); title.textContent = `${egg.name} · ${county}`;
  const detail = document.createElement('p'); detail.textContent = `固定遇見${CHARACTERS[COUNTY_CHARACTER[county]]?.name || '這裡的小湘'}`;
  const cost = document.createElement('p'); cost.textContent = `孵化需要 ${egg.warmthNeeded} 能量`;
  const label = document.createElement('span'); label.className = 'egg-choice__state'; label.textContent = swapLabel();
  content.append(title, detail, cost, label); card.append(eggArt(egg), content); return card;
}
// 禮物蛋（紀念、約會；暗號蛋是驚喜不列）一顆一顆列出來，同一位的疊成一張，可以自己選先孵哪顆（湘 11/20）
const giftKey = (gift) => gift.character || 'random';
const giftMatch = (gift, id, key) => gift.egg === id && giftKey(gift) === key;
function giftCards(id) {
  const groups = new Map();
  for (const g of state.gifts.eggs.filter(g => g.egg === id)) groups.set(giftKey(g), (groups.get(giftKey(g)) || 0) + 1);
  return [...groups].map(([key, n]) => giftCard(id, key, n));
}
function giftCard(id, key, n = 1) {
  const egg = EGGS[id]; const c = CHARACTERS[key];
  const card = document.createElement('button'); card.type = 'button'; card.className = 'egg-choice'; card.dataset.egg = id; card.dataset.character = key; card.disabled = busy || pickBlocked();
  const content = document.createElement('div');
  const title = document.createElement('h3'); title.textContent = c?.badge ? `${c.name}專屬蛋` : egg.name;
  const detail = document.createElement('p'); detail.textContent = c ? `裡面是${c.name}` : '隨機遇見一位約會小湘';
  const cost = document.createElement('p'); cost.textContent = `孵化需要 ${egg.warmthNeeded} 能量${n > 1 ? ` · 持有 ${n} 顆` : ''}`;
  const label = document.createElement('span'); label.className = 'egg-choice__state'; label.textContent = swapLabel();
  content.append(title, detail, cost, label); card.append(eggArt(egg), content); return card;
}
// 每一類：正在培育的、暫放中的、還沒拿出來的數量
function categoryInfo(id) {
  const current = state.egg.id === id;
  const shelved = state.shelf.filter(e => e.id === id).length;
  const stock = id === 'ordinary' ? null : eggStock(state, id);
  return { current, shelved, stock };
}

function renderEggChoices() {
  const firstHatched = state.hatched > 0 || Boolean(state.dex['001']);
  const heading = (text) => Object.assign(document.createElement('h3'), { className: 'egg-choices__heading', textContent: text });
  if (!firstHatched) eggCategory = null;
  const side = sideTarget !== null ? state.shelf[sideTarget] : null;
  const sideName = side ? (side.county ? `${EGGS[side.id].name}·${side.county}` : eggLabel(side, EGGS[side.id].name)) : '';
  if (!eggCategory) {
   if (sideTarget !== null) {
    $('egg-picker-title').textContent = `換副架第 ${sideTarget + 1} 格的蛋`;
    $('egg-picker-note').textContent = side ? `選一顆蛋放進這一格，主架的蛋不會動。原本的「${sideName}」會回到暫放架，進度都還在。` : '選一顆蛋放進這一格副架，主架的蛋不會動；放在副架的蛋也會自動保溫。';
   } else {
    $('egg-picker-title').textContent = '選擇培育的蛋';
    $('egg-picker-note').textContent = firstHatched ? `先選一個分類。換蛋時，已經注入能量的蛋會放上暫放架（最多 ${SHELF_MAX} 顆），進度不會消失。用不到的蛋：點進那一種蛋，最下面有「⇄ 拿去換」。` : '本源蛋是首次相遇的禮物；完成第一次孵化後，就能培育其他的蛋。';
   }
    const tiles = eggCategories().map(id => {
      const egg = EGGS[id]; const info = categoryInfo(id);
      const tile = document.createElement('button'); tile.type = 'button'; tile.className = 'egg-cat'; tile.dataset.cat = id; tile.disabled = !firstHatched;
      tile.setAttribute('aria-pressed', String(info.current && sideTarget === null));
      const name = document.createElement('b'); name.textContent = egg.name;
      const sub = document.createElement('small');
      sub.textContent = !firstHatched ? '首次孵化後解鎖' : [info.current && sideTarget === null && '培育中', info.shelved && `暫放 ${info.shelved}`, info.stock !== null && `持有 ${info.stock}`].filter(Boolean).join(' · ') || (id === 'ordinary' ? '隨時都有' : '還沒有');
      tile.append(eggArt(egg), name, sub);
      if (info.stock || info.shelved) tile.classList.add('has-eggs');
      return tile;
    });
    const grid = document.createElement('div'); grid.className = 'egg-cats';
    const summon = document.createElement('div'); summon.className = 'egg-cats egg-cats--summon';
    for (const tile of tiles) {
      const range = SUMMON_EGGS.find(([id]) => id === tile.dataset.cat)?.[1];
      if (range) { tile.querySelector('b').after(Object.assign(document.createElement('em'), { textContent: range })); summon.append(tile); } else grid.append(tile);
    }
    const grids = SUMMON_EGGS.length ? [heading('召喚蛋'), summon, heading('其他的蛋'), grid] : [grid];
    const extras = [];
    if (sideTarget !== null && side) { // 想要的話也可以直接跟主架互換
      const mainEgg = eggDef(state.egg.id); const pct = Math.min(100, Math.round(100 * side.warmth / EGGS[side.id].warmthNeeded));
      const card = document.createElement('button'); card.type = 'button'; card.className = 'egg-choice egg-choice--shelf'; card.dataset.sideMain = '1'; card.disabled = busy || Boolean(state.eggOffer);
      const content = document.createElement('div');
      const title = document.createElement('h3'); title.textContent = `⇄ 跟主架互換`;
      const detail = document.createElement('p'); detail.textContent = `「${sideName}」（${pct}%）換到主架，主架的「${state.egg.county ? `${mainEgg.name}·${state.egg.county}` : eggLabel(state.egg, mainEgg.name)}」放到這一格`;
      const label = document.createElement('span'); label.className = 'egg-choice__state'; label.textContent = '互換';
      content.append(title, detail, label); card.append(eggArt(EGGS[side.id], pct), content); extras.push(card);
    }
    if (sideTarget !== null && !sideRoom(state, sideTarget)) $('egg-picker-note').textContent += `（暫放架滿了，最多 ${SHELF_MAX} 顆，只能跟暫放中的蛋或主架互換）`;
    $('egg-choices').replaceChildren(...(firstHatched ? [] : [eggCard(EGGS.origin)]), ...extras, ...grids);
    return;
  }
  const egg = EGGS[eggCategory];
  $('egg-picker-title').textContent = sideTarget !== null ? `副架第 ${sideTarget + 1} 格 · ${egg.name}` : egg.name;
  const back = document.createElement('button'); back.type = 'button'; back.className = 'egg-back'; back.dataset.back = '1'; back.textContent = '‹ 所有分類';
  const shelved = state.shelf.map((saved, index) => [saved, index]).filter(([saved]) => saved.id === eggCategory).map(([saved, index]) => shelfCard(saved, index));
  let fresh;
  const mainHere = (id) => sideTarget === null && state.egg.id === id;
  if (eggCategory === 'county') fresh = [...(mainHere('county') ? [eggCard(egg)] : []), ...(state.travel?.eggs || []).map(countyCard)];
  else if (['keepsake', 'date'].includes(eggCategory) && state.gifts.eggs.some(g => g.egg === eggCategory)) fresh = [...(mainHere(eggCategory) ? [eggCard(egg)] : []), ...giftCards(eggCategory)];
  else fresh = [eggCard(egg)];
  if (!fresh.length) fresh = [eggCard(egg)];
  const detailText = { ordinary: '隨時都能培育的蛋，隨機遇見各種小湘。', wish: '三個願望全部完成的日子各得一枚願望印記，集滿 3 枚換一顆。', weather: '每天第一次感應到天氣時取得（需允許定位），每天最多一顆、最多存 2 顆。孵化時，當天的天氣會讓對應的天氣小湘更容易出現：晴天、陰天、下雨、打雷、起霧、大風、下雪、冰雹；雨後放晴有彩虹、黃昏有夕陽；感應過 4 種天氣後，天氣觀測師也會來。', county: '每天第一次按「探索附近」都會收到一顆蛋，大多是當地的縣市蛋（固定孵出當地的小湘），偶爾是' + WISH_EGG + '或天氣蛋。第一次到新縣市一定是縣市蛋。', cipher: '輸入湘給的暗號、完成她的委託時取得；化石交換所用 15 化石也買得到，或拿別的蛋來換。', keepsake: '節日、小湘生日、走遍臺灣或徽章兌換時收到，固定孵出蛋裡指定的小湘。', mohen: '異世活動「墨痕江湖」的活動卡池：活動期間在墨玉閣用墨玉兌換，會遇見墨痕江湖的居民。活動已結束，手上的蛋照樣能孵，也能拿去換。', nl: '異世活動「冬日奇譚」的活動卡池：在冬日小舖用星火兌換，會遇見穿上冬裝的諾耶爾居民。', dice: `異世副本「骰命之書」：${diceStoryOpen() ? '每天第一趟走完必給一顆，第一次翻到新的命運書頁也有，之後每走完一趟還有機會。' : '《以龍之名》的故事已經闔上，手上的蛋照樣能孵，也能拿去換。'}會遇見穿上職業裝的封面八位。`, tide: '骰命之書 II《潮汐之下》：每天讀完第一章必給一顆，之後每讀完一章也有機會。會遇見穿 1926 年裝束的旅人和霧汐鎮的鎮民。', ocean: '頁外來信《深海綺譚》：讀到哪一位海洋居民的信，就收到那一位的蛋。', qh: '異世副本「權衡之書」：第一次翻到某個終局時收到。', date: '見面時掃描湘的約會 QR Code，或到化石交換所用 500 化石換（每週 2 顆），會遇見約會小湘或蝰蝰♡。', star: '月簽到同一個月累積 28 天就會收到，裡面一定是 SR 以上的小湘。' }[eggCategory];
  $('egg-picker-note').textContent = (EGG_REVAMP && { ordinary: '隨時都能培育的蛋，創始、原典、異世的居民都遇得到。', founder: `只會遇見創始系列的小湘。${FOUNDER_COST ? `化石交換所用 ${FOUNDER_COST} 化石換得到，或拿別的蛋來換。` : ''}`, wish: `只會遇見原典・棲川市的居民。三個願望全部完成的日子各得一枚願望印記，集滿 ${WISH_STAMPS_PER_EGG} 枚換一顆。`, cipher: '只會遇見異世的居民，像骰命之書、潮汐之下、十二生肖。輸入湘給的暗號、完成她的委託時取得；化石交換所用 15 化石也買得到，或拿別的蛋來換。' }[eggCategory]) || detailText;
  const odds = egg.pool ? Object.assign(document.createElement('button'), { type: 'button', className: 'egg-odds-link', textContent: '📊 看這種蛋的機率表' }) : null;
  if (odds) odds.dataset.odds = egg.id;
  const trade = sideTarget === null ? tradeBox(eggCategory) : null;
  $('egg-choices').replaceChildren(back, ...(odds ? [odds] : []), ...(shelved.length ? [heading('暫放中'), ...shelved, heading('可以培育')] : []), ...fresh, ...(trade ? [trade] : []));
}

// 蛋拿去換（湘 12/10）：願望／暗號／天氣 1 換 1，星光蛋 5 換 1
let tradeArmed = '';
function tradeBox(from) {
  const have = eggTrade.tradeable(state, from);
  if (!have) return null;
  const box = el('section', 'candy-jar egg-trade');
  box.append(el('h3', '', '⇄ 拿去換'), el('p', 'egg-trade__note', `用不到的${EGGS[from].name}可以換成想要的蛋。換了就不能換回來喔。`));
  const btns = el('div', 'candy-jar__btns');
  for (const t of eggTrade.tradeTargets(state, from)) {
    const b = Object.assign(document.createElement('button'), { type: 'button' });
    b.dataset.trade = t.to; b.disabled = busy || !t.ok;
    const key = `${from}>${t.to}`;
    b.textContent = tradeArmed === key ? `再按一次：${t.cost} 換 1` : t.cost > 1 ? `${t.cost} 顆換${EGGS[t.to].name}` : `換${EGGS[t.to].name}`;
    if (t.ok) b.classList.add('candy-jar__buy');
    btns.append(b);
  }
  box.append(btns, el('small', 'candy-jar__left', `可以拿去換 ${have} 顆${!EGG_REVAMP && from === 'cipher' && eggStock(state, 'cipher') > have ? ' · 湘指定小湘的' + CIPHER_EGG + '不能換' : ''}${from === 'county' && eggStock(state, 'county') > have ? ' · 還沒遇過的縣市小湘，蛋會留著不換' : ''}`));
  return box;
}
$('egg-choices').addEventListener('click', async (e) => {
  const b = e.target.closest('[data-trade]'); if (!b) return;
  e.stopPropagation();
  if (b.disabled || busy) return;
  const from = eggCategory; const to = b.dataset.trade; const key = `${from}>${to}`;
  if (tradeArmed !== key) { tradeArmed = key; renderEggChoices(); return; }
  tradeArmed = ''; busy = true;
  try {
    const { state: latest, result } = await updateState(current => eggTrade.tradeEgg(current, from, to));
    state = latest;
    $('egg-picker-feedback').textContent = result ? `換好了！${result.cost} 顆${EGGS[from].name}換成 1 顆${EGGS[to].name}，放進蛋庫了。` : '換不了，數量可能變了，再看一次。';
  } finally { busy = false; renderEggChoices(); renderAll(); }
}, true);

// 機率表（玩家想看，11/20）：基本機率＋「你現在」的機率（含沒遇過 ×2），沒遇過的名字先藏起來
const RARITY_ORDER = ['UR', 'SSR', 'SR', 'R', 'N'];
function openEggOdds(id) {
  const egg = EGGS[id]; if (!egg?.pool) return;
  const pool = activePool(egg, new Date(events.eventNow(structuredClone({ clock: state.clock }))), state.dex); const total = Object.values(pool).reduce((a, b) => a + b, 0);
  const mine = Object.fromEntries(Object.entries(pool).map(([no, w]) => [no, state.dex[no] ? w : w * NEW_FACE_TIMES * limitedTimes(no, egg, state.dex)]));
  const mineTotal = Object.values(mine).reduce((a, b) => a + b, 0);
  const pct = (v) => { const x = v * 100; return x >= 10 ? `${x.toFixed(0)}%` : x >= 1 ? `${x.toFixed(1)}%` : `${x.toFixed(2)}%`; };
  const body = $('egg-odds-body');
  const world = WORLDS[egg.world]?.name || '活動'; // 混池的蛋各寫各的世界（12/25 湘抓到冬日蛋寫成墨痕江湖）
  const intro = el('p', 'residents-intro', `${egg.name}裡共有 ${Object.keys(pool).length} 位居民。${egg.mix ? `其中「${world}」的居民合計 ${Math.round(egg.mix.share * 100)}%，其他居民合計 ${Math.round((1 - egg.mix.share) * 100)}%。` : ''}「你現在」已經算進沒遇過的居民 ×${NEW_FACE_TIMES}${Object.keys(pool).some(no => limitedTimes(no, egg, state.dex) > 1) ? '，限定居民還沒遇過的話再加倍' : ''}；蛋的個性、天氣和時間的加成另外算。`);
  const luck = el('div', 'egg-odds__luck');
  if (egg.mix?.pity) luck.append(el('span', '', `沒出「${world}」居民 ${Math.min(state.mixStreak?.[egg.id] || 0, egg.mix.pity - 1)} / ${egg.mix.pity - 1}（到了下一顆必定是「${world}」居民）`));
  luck.append(el('span', '', `連續重複 ${Math.min(state.dupStreak || 0, DUP_PITY)} / ${DUP_PITY}（到了下一顆必定是新面孔）`), el('span', '', `沒出 SR 以上 ${Math.min(state.srStreak || 0, SR_PITY - 1)} / ${SR_PITY - 1}（到了下一顆必定 SR 以上）`));
  const sections = RARITY_ORDER.map(r => {
    const list = Object.keys(pool).filter(no => CHARACTERS[no]?.rarity === r);
    if (!list.length) return null;
    const sec = el('section', 'egg-odds__group');
    const sum = list.reduce((a, no) => a + pool[no], 0) / total; const sumMine = list.reduce((a, no) => a + mine[no], 0) / mineTotal;
    const h = el('h3', 'egg-odds__rarity'); h.append(el('b', '', r), el('span', '', `基本 ${pct(sum)} · 你現在 ${pct(sumMine)}`));
    const ul = el('ul', 'egg-odds__list');
    for (const no of list.sort((a, b) => pool[b] - pool[a] || a.localeCompare(b))) {
      const met = Boolean(state.dex[no]);
      const li = el('li', met ? '' : 'is-new');
      li.append(el('span', '', met ? CHARACTERS[no].name : `？？？（${noLabel(no)}）`), el('small', '', met ? pct(pool[no] / total) : `${pct(pool[no] / total)} → ${pct(mine[no] / mineTotal)}`));
      ul.append(li);
    }
    sec.append(h, ul); return sec;
  }).filter(Boolean);
  body.replaceChildren(intro, luck, ...sections);
  $('egg-odds-title').textContent = `${egg.name}的機率表`;
  const back = $('egg-picker').open; $('egg-odds').dataset.back = back ? '1' : '';
  if (back) $('egg-picker').close(); // 不疊在選蛋視窗上（半透明會透出底下的字），關掉再回去
  $('egg-odds').showModal(); $('egg-odds').scrollTop = 0;
}
$('close-egg-odds').addEventListener('click', () => $('egg-odds').close());
$('egg-odds').addEventListener('close', () => { if ($('egg-odds').dataset.back) { $('egg-odds').dataset.back = ''; renderEggChoices(); $('egg-picker').showModal(); } });
$('egg-choices').addEventListener('click', (e) => { const b = e.target.closest('[data-odds]'); if (b) { e.stopPropagation(); openEggOdds(b.dataset.odds); } }, true);

function eggCard(egg) {
  const firstHatched = state.hatched > 0 || Boolean(state.dex['001']);
  {
    const current = sideTarget === null && state.egg.id === egg.id;
    const card = document.createElement('button'); card.type = 'button'; card.className = 'egg-choice'; card.dataset.egg = egg.id; card.setAttribute('aria-pressed', String(current)); card.disabled = busy || !(sideTarget !== null ? canSideEgg(state, egg.id) : canChooseEgg(state, egg.id));
    const art = document.createElement('div'); art.className = 'egg-choice__art'; art.setAttribute('aria-hidden', 'true');
    const preview = createEggView(egg); preview.setProgress(0); art.append(preview.el);
    const content = document.createElement('div');
    const title = document.createElement('h3'); title.textContent = current && CHARACTERS[state.egg.character]?.badge ? `${CHARACTERS[state.egg.character].name}專屬蛋` : current && state.egg.county ? `${egg.name} · ${state.egg.county}` : egg.name;
    const detail = document.createElement('p'); detail.textContent = egg.rates ? `隨機遇見 ${Object.keys(activePool(egg, new Date(), state.dex)).length} 位${{ founder: '創始系列的小湘', wish: '棲川市的居民', cipher: '異世的居民' }[egg.id]}` : egg.id === 'origin' ? '固定遇見原味小湘' : egg.id === 'keepsake' ? '紀念特別日子的蛋，固定遇見那一天的小湘' : egg.id === 'cipher' ? '湘準備的驚喜，裡面也許是她指定的小湘' : egg.id === 'star' ? `月簽到的獎勵，一定是 SR 以上（${Object.keys(activePool(egg, new Date(), state.dex)).length} 種）` : egg.id === 'weather' ? `天氣的蛋，今天的天氣決定誰比較容易出現（${Object.keys(activePool(egg, new Date(), state.dex)).length} 種）` : egg.byCounty ? `固定遇見打卡縣市的小湘${current && state.egg.county ? `（${state.egg.county}）` : ''}` : `隨機遇見 ${Object.keys(activePool(egg, new Date(), state.dex)).length} 種小湘${egg.id === 'wish' ? '，R 與 SR 機率較高' : '，可能重複'}`;
    const cost = document.createElement('p'); cost.textContent = `孵化需要 ${egg.warmthNeeded} 能量`;
    const stock = eggStock(state, egg.id);
    const label = document.createElement('span'); label.className = 'egg-choice__state'; label.textContent = current ? '✓ 正在培育' : egg.id === 'origin' && firstHatched ? '首次相遇限定 · 已完成' : !firstHatched && egg.id !== 'origin' ? '首次孵化後解鎖' : egg.stocked && !stock ? '尚未持有' : swapLabel();
    content.append(title, detail, cost);
    if (egg.stocked) {
      const own = document.createElement('p'); own.className = 'egg-choice__stock';
      own.textContent = egg.id === 'wish'
        ? `持有 ${stock} 顆 · 願望印記 ${state.wishEgg?.stamps || 0} / ${WISH_STAMPS_PER_EGG}（三個願望全部完成的日子各得一枚）`
        : egg.id === 'weather' ? `持有 ${stock} 顆（每天第一次感應到天氣時取得）`
        : egg.id === 'cipher' ? `持有 ${stock} 顆（湘的暗號、委託，或化石交換所 15 化石）`
        : egg.id === 'founder' ? `持有 ${stock} 顆${FOUNDER_COST ? `（化石交換所 ${FOUNDER_COST} 化石，或拿別的蛋來換）` : ''}`
        : egg.id === 'star' ? `持有 ${stock} 顆（月簽到滿 28 天取得，一定是 SR 以上）`
        : egg.id === 'mohen' ? `持有 ${stock} 顆（墨痕江湖活動已結束，手上的蛋照樣能孵，也能拿去換）`
        : egg.id === 'nl' ? `持有 ${stock} 顆（冬日奇譚活動期間，在冬日小舖用星火兌換）`
        : egg.id === 'dice' ? `持有 ${stock} 顆${diceStoryOpen() ? '（骰命之書：每天第一趟必給，翻到新書頁也有）' : '（《以龍之名》已闔上，手上的蛋照樣能孵，也能拿去換）'}`
        : egg.id === 'qh' ? `持有 ${stock} 顆（權衡之書：第一次翻到終局時收到）`
        : egg.id === 'tide' ? `持有 ${stock} 顆（潮汐之下：讀完一章有機會收到，每天第一章必給）`
        : egg.id === 'ocean' ? `持有 ${stock} 顆（頁外來信：讀到誰的信，就收到誰的蛋）`
        : egg.id === 'xia' ? `持有 ${stock} 顆（夏宅：前導和每一章看完各 1 顆，之後每週第一次全家到齊吃晚餐再 2 顆）`
        : egg.id === 'date' ? (stock ? `持有 ${stock} 顆：${state.gifts.eggs.filter(e => e.egg === 'date').map(e => CHARACTERS[e.character]?.name || '隨機').join('、')}` : '見面時掃描湘的約會 QR Code，或到化石交換所用 500 化石換')
        : egg.id === 'keepsake' ? (stock ? `持有 ${stock} 顆：${state.gifts.eggs.filter(e => e.egg === 'keepsake').map(e => CHARACTERS[e.character]?.name || '紀念蛋').join('、')}` : '節日、小湘生日、走遍臺灣時會收到')
        : stock ? `另外還有 ${stock} 顆，列在下面，可以自己選` : '到新的縣市按「探索」，那裡的小湘就會想出現';
      content.append(own);
    }
    content.append(label); card.append(art, content); return card;
  }
}

function showWishTab(name, focus = false) {
  wishTab = name;
  for (const tab of ['daily', 'growth']) {
    $(`tab-${tab}`).setAttribute('aria-selected', String(name === tab));
    $(`tab-${tab}`).tabIndex = name === tab ? 0 : -1;
    $(`panel-${tab}`).hidden = name !== tab;
  }
  if (focus) $(`tab-${name}`).focus();
}

let presenterFilter = 'all';
function presenterTile(character, selected, extraClass = '') {
  const button = document.createElement('button'); button.type = 'button';
  button.className = `presenter-tile${extraClass}`; button.dataset.presenter = character.no;
  const on = selected === character.no;
  button.setAttribute('aria-pressed', String(on));
  button.setAttribute('aria-label', `${character.name}，${character.rarity}${on ? '，陪伴中' : ''}`);
  const image = document.createElement('img'); image.alt = ''; image.loading = 'lazy'; image.decoding = 'async'; loadWithFallback(image, thumbSources(character.image));
  const name = document.createElement('span'); name.className = 'presenter-tile__name'; name.textContent = character.name.replace(/小湘$/, '') || character.name;
  const rarity = document.createElement('i'); rarity.className = 'presenter-tile__rarity'; rarity.dataset.rarity = character.rarity; rarity.textContent = character.rarity;
  button.append(image, name, rarity);
  if (on) button.append(Object.assign(document.createElement('i'), { className: 'presenter-tile__check', textContent: '✓' }));
  return button;
}
function renderPresenterNow(selected, total) {
  const box = $('presenter-now'); const c = CHARACTERS[selected];
  box.hidden = !c; if (!c) return;
  const img = document.createElement('img'); img.alt = ''; loadWithFallback(img, thumbSources(c.image));
  const text = document.createElement('div'); text.className = 'presenter-now__text';
  text.append(
    Object.assign(document.createElement('small'), { textContent: '現在陪著你' }),
    Object.assign(document.createElement('b'), { textContent: c.name }),
    Object.assign(document.createElement('span'), { textContent: `${noLabel(c.no)} · ${c.rarity} · ${seriesText(c)}` }),
  );
  const count = Object.assign(document.createElement('em'), { className: 'presenter-now__count', textContent: `共 ${total} 位` });
  box.replaceChildren(img, text, count);
}
function renderPresenterList() {
  const selected = selectedPresenter(state);
  const owned = Object.values(CHARACTERS).filter(c => state.dex[c.no]);
  const rawQuery = $('presenter-search').value.trim().toLowerCase();
  const query = rawQuery.replace(/^no\.?\s*/, '');
  const exactNo = /^no\.?\s*\d+$/.test(rawQuery) ? query.padStart(3, '0') : null; // 打「No.002」只找創始 No.002（12/2，研究室選人同一套）
  const recent = recentPresenters(state).filter(no => no !== selected);
  const list = $('presenter-list');
  // 篩選鈕：全部、最近（有紀錄才出現）、各系列
  const series = Object.keys(SERIES).filter(id => owned.some(c => hasSeries(c.no, id)));
  if (presenterFilter === 'recent' && !recent.length) presenterFilter = 'all';
  if (presenterFilter !== 'all' && presenterFilter !== 'recent' && !series.includes(presenterFilter)) presenterFilter = 'all';
  const chips = [['all', `全部 ${owned.length}`], ...(recent.length ? [['recent', '最近']] : []), ...series.map(id => [id, `${SERIES[id].short} ${owned.filter(c => hasSeries(c.no, id)).length}`])];
  $('presenter-filters').replaceChildren(...chips.map(([id, label]) => {
    const chip = document.createElement('button'); chip.type = 'button'; chip.className = 'presenter-filter'; chip.dataset.filter = id; chip.textContent = label;
    chip.setAttribute('aria-pressed', String(presenterFilter === id)); return chip;
  }));
  let pool = owned;
  if (exactNo) pool = owned.filter(c => c.no === exactNo);
  else if (query) pool = owned.filter(c => c.name.toLowerCase().includes(query) || c.no.includes(query) || seriesText(c).includes(query) || c.rarity.toLowerCase() === query);
  else if (presenterFilter === 'recent') pool = recent.map(no => CHARACTERS[no]);
  else if (presenterFilter !== 'all') pool = owned.filter(c => hasSeries(c.no, presenterFilter));
  const grid = items => { const g = document.createElement('div'); g.className = 'presenter-grid'; g.append(...items.map(c => presenterTile(c, selected, ' presenter-choice'))); return g; };
  const head = text => Object.assign(document.createElement('p'), { className: 'residents-series presenter-series', textContent: text });
  if (!pool.length) { list.replaceChildren(Object.assign(document.createElement('p'), { className: 'presenter-empty', textContent: query ? `找不到「${$('presenter-search').value.trim()}」，換個字試試看。` : '這裡還沒有小湘。' })); return; }
  if (query || presenterFilter !== 'all') { list.replaceChildren(grid(pool)); return; }
  const groups = Object.keys(SERIES).map(id => [id, owned.filter(c => c.series === id)]).filter(([, l]) => l.length);
  if (groups.length === 1) { list.replaceChildren(grid(owned)); return; }
  const parts = [];
  if (recent.length && owned.length > 8) {
    const row = document.createElement('div'); row.className = 'presenter-grid presenter-grid--recent';
    row.append(...recent.slice(0, 4).map(no => presenterTile(CHARACTERS[no], selected, ' is-recent')));
    parts.push(head('最近陪伴'), row);
  }
  for (const [id, l] of groups) parts.push(head(`${SERIES[id].name} · ${l.length}`), grid(l));
  list.replaceChildren(...parts);
}
function renderPresenters() {
  const selected = selectedPresenter(state);
  const owned = Object.values(CHARACTERS).filter(c => state.dex[c.no]);
  renderPresenterNow(selected, owned.length);
  $('presenter-tools').hidden = owned.length < 2;
  if (!owned.length) {
    const text = document.createElement('p'); text.className = 'residents-intro'; text.textContent = '先前往培育，迎接第一位小湘。孵化後就能選擇陪伴你的角色。';
    const action = document.createElement('button'); action.type = 'button'; action.className = 'btn'; action.textContent = '前往培育'; action.addEventListener('click', () => showView('incubate')); $('presenter-list').replaceChildren(text, action);
    return;
  }
  renderPresenterList();
}

function announceLevel(result) {
  if (result?.levelBefore && playerLevel(state) > result.levelBefore) {
    restart(document.querySelector('.player-progress'), 'is-level-up');
    $('growth-feedback').textContent = `升級為 Lv.${playerLevel(state)}！新的成長願望已解鎖，先前的願望仍可在歷程完成。`;
  }
}

const DEX_MODE_KEY = 'siang-collector:dex-mode:v1';
function dexMode() {
  try { const m = localStorage.getItem(DEX_MODE_KEY); return ['series', 'rarity', 'power'].includes(m) ? m : 'all'; } catch { return 'all'; }
}
document.querySelectorAll('[data-dex-mode]').forEach((button) => button.addEventListener('click', () => {
  try { localStorage.setItem(DEX_MODE_KEY, button.dataset.dexMode); } catch {}
  renderDex();
}));

// 圖鑑分世界（頁間居民 2.0，湘 11/25）：創始系列＝小湘們，其他是「異世」的各個世界
const DEX_WORLD_KEY = 'siang-collector:dex-world:v1';
// key：'origin'／'ch'（世界）或 'all:<大類 id>'（異世一類全部；湘 12/8：不要細分頁，本來就有「依系列」）。舊存的 'mo' 等 book id 換成它的大類
function dexWorld() {
  let w = 'origin'; try { w = localStorage.getItem(DEX_WORLD_KEY) || 'origin'; } catch {}
  const g = dexGroups().find((x) => `all:${x.id}` === w || x.books.some((b) => b.id === w));
  if (g) return `all:${g.id}`;
  return WORLDS[w] && WORLDS[w].realm !== '異世' ? w : 'origin';
}
// 這個 key 底下的居民（異世照 book 順序、每本照顯示編號排）
function dexMembers(key) {
  const all = Object.values(CHARACTERS).filter((c) => dexVisible(c, state.dex)), byNo = (a, b) => noLabel(a.no).localeCompare(noLabel(b.no), 'en', { numeric: true });
  if (key.startsWith('all:')) { const g = dexGroups().find((x) => `all:${x.id}` === key); return (g?.books || []).flatMap((b) => all.filter((c) => dexKeyOf(c) === b.id).sort(byNo)); }
  const m = all.filter((c) => dexKeyOf(c) === key);
  return key === 'origin' ? m : m.sort(byNo); // MO-002 海棠新娘小湘存檔 key 是 117
}
const bookName = (id) => dexGroups().flatMap((g) => g.books).find((b) => b.id === id)?.name || '';
// 系列名稱：隱藏配方居民連搭檔的系列一起寫（隱藏配方・日常系列）
const seriesText = (c) => seriesTags(c.no).map(s => SERIES[s]?.name).filter(Boolean).join('・');
const sectionOf = (c) => { const id = dexKeyOf(c); return dexGroups().some((g) => g.books.some((b) => b.id === id && b.nos)) ? `book:${id}` : c.series; };
function renderDexWorlds(current) {
  // 每一本收了幾位、共幾位：全部居民走一遍就數完，不用每個分頁各找一次（12/23 效能）
  const count = {};
  for (const c of Object.values(CHARACTERS)) if (dexVisible(c, state.dex)) { const n = count[dexKeyOf(c)] ||= [0, 0]; if (state.dex[c.no]) n[0] += 1; n[1] += 1; }
  const tally = (key) => (key.startsWith('all:') ? dexGroups().find((x) => `all:${x.id}` === key).books.map((b) => b.id) : [key]).reduce(([g, n], k) => (count[k] ? [g + count[k][0], n + count[k][1]] : [g, n]), [0, 0]);
  const sum = (keys) => keys.reduce((a, k) => { const [g, n] = tally(k); return [a[0] + g, a[1] + n]; }, [0, 0]);
  // 異世：有居民的大類、每類有居民的本
  const groups = dexGroups().filter((g) => tally(`all:${g.id}`)[1]);
  const groupOf = (key) => groups.find((g) => `all:${g.id}` === key);
  const yuan = Object.keys(WORLDS).filter((id) => WORLDS[id].realm === '原典' && tally(id)[1]);
  const pick = (id) => { try { localStorage.setItem(DEX_WORLD_KEY, id); } catch {} renderDex(); };
  const tab = (cls, selected, onClick) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(selected)); b.addEventListener('click', onClick); return b; };
  const el = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls, textContent: text });
  // 第一層：創始｜原典｜異世（湘 11/25 選兩層、11/28 加原典）；沒有居民的那層不顯示
  const curGroup = groupOf(current), cur = curGroup ? '異世' : (WORLDS[current]?.realm || '');
  const realms = $('dex-realms'); realms.hidden = !yuan.length && !groups.length;
  const realm = (label, [g, n], sel, go) => { const b = tab('dex-realm', sel, go); b.append(label, el('small', '', `${g}/${n}`)); return b; };
  realms.replaceChildren(realm('創始', tally('origin'), !cur, () => pick('origin')),
    yuan.length ? realm('原典', sum(yuan), cur === '原典', () => pick(cur === '原典' ? current : yuan[0])) : '',
    groups.length ? realm('異世', sum(groups.map((g) => `all:${g.id}`)), cur === '異世', () => pick(cur === '異世' ? current : `all:${groups[0].id}`)) : '');
  // 第二層：原典＝各個世界的膠囊；異世＝大類方格（湘 12/8 選 A，一排放得下不用滑）
  const box = $('dex-worlds'); box.hidden = !cur; box.dataset.realm = cur; box.classList.toggle('is-groups', cur === '異世'); box.style.setProperty('--groups', groups.length);
  if (cur === '原典') box.replaceChildren(...yuan.map((id) => {
    const w = WORLDS[id], [g, n] = tally(id);
    const b = tab(`dex-world dex-world--${id}`, id === current, () => pick(id)); b.dataset.dexWorld = id;
    b.append(el('span', 'dex-world__seal', w.seal || w.name[0]), el('b', '', w.name), el('small', '', `${g}/${n}`));
    return b;
  }));
  else box.replaceChildren(...(cur === '異世' ? groups : []).map((gr) => {
    const [g, n] = tally(`all:${gr.id}`);
    const b = tab('dex-group', gr === curGroup, () => pick(`all:${gr.id}`)); b.dataset.dexGroup = gr.id;
    b.append(el('span', 'dex-group__seal', gr.seal), el('b', '', gr.name), el('small', '', `${g}/${n}`));
    return b;
  }));
}

// 卡片做好就留著：好感、星級沒變就用原本那張，換分頁、再進來都不用重做（12/23 效能）。卡上加了會變的東西，dexLook 要一起加
const dexCards = new Map();
const dexLook = (c) => { if (!state.dex[c.no]) return ''; const { level, max } = bondInfo(state, c.no, todayKey()); return `♥${level}${max ? '滿' : ''}★${state.dex[c.no].dup || 0}`; };
function dexCard(c) {
  const look = dexLook(c), kept = dexCards.get(c.no);
  if (kept?.look === look && !/_placeholder/.test(kept.card.querySelector('img').src)) { kept.card.querySelector('.dex__power')?.remove(); return kept.card; } // 網路斷過、只剩佔位圖的那張重做，圖才會再載一次
  const has = Boolean(state.dex[c.no]);
  const li = document.createElement('div'); // 整張卡就是一顆按鈕，不用 li（li 不能當按鈕，報讀軟體會念亂）
  li.className = `dex__card card${has ? ' is-owned' : ''}`;
  li.dataset.dexNo = c.no; li.tabIndex = 0; li.setAttribute('role', 'button'); li.setAttribute('aria-label', `${noLabel(c.no)} ${has ? `${c.rarity} ${c.name}` : '尚未收集的小湘'}`);
  li.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDexDetail(c.no); } });
  const img = document.createElement('img');
  img.className = `dex__img${has ? '' : ' is-locked'}`;
  img.alt = has ? c.name : '尚未收集的小湘';
  img.loading = 'lazy'; img.decoding = 'async'; // 11/28：圖鑑一百多張圖不要一開遊戲就全部下載（GitHub Pages 會擋 Rate limit）
  loadWithFallback(img, thumbSources(c.image));
  const series = SERIES[c.series];
  if (series && !has) { // 收集到的左上角放好感，系列點開或選「依系列」看；還沒收集的留著，才知道要孵哪種蛋
    const tag = document.createElement('span');
    tag.className = `dex__tag dex__tag--${c.series}`;
    tag.textContent = series.short;
    li.append(tag);
  }
  const no = document.createElement('div');
  no.className = 'dex__no';
  no.textContent = noLabel(c.no);
  if (has) { // 稀有度寫在編號旁邊（健檢 E11，湘 12/23 選 A），跟選陪伴者、選研究搭檔同一種寫法；還沒收集的不寫
    const rarity = document.createElement('span');
    rarity.className = 'dex__rarity'; rarity.dataset.rarity = c.rarity; rarity.textContent = c.rarity;
    no.append(rarity);
  }
  const name = document.createElement('div');
  name.className = 'dex__name';
  // 名字太長時只在這些地方換行：「・」「，」後面，沒有「・」的在「（」或最後的「小湘」前面（樣式是 keep-all，別處不斷，人名不會切成兩截）
  const parts = has ? c.name.replace(c.name.includes('・') ? /[・，]/g : /(?=（|小湘$)/g, '$&\n').split('\n').filter(Boolean) : ['???'];
  name.append(...parts.flatMap((t, i) => (i ? [document.createElement('wbr'), t] : [t])));
  li.append(img, no, name);
  if (has) {
    const b = bondInfo(state, c.no, todayKey());
    if (b.level > 1) { const tag = document.createElement('span'); tag.className = 'dex__bond'; tag.textContent = `♥ ${b.level}`; li.append(tag); }
    const stars = state.dex[c.no]?.dup || 0;
    if (stars) { const tag = document.createElement('span'); tag.className = `dex__stars${stars >= battle.MAX_STARS ? ' is-full' : ''}`; tag.textContent = `★ ${stars}`; tag.title = `星級 ${stars}`; li.append(tag); }
    li.classList.toggle('is-shiny', b.max);
    li.setAttribute('aria-label', `${li.getAttribute('aria-label')}，好感 Lv.${b.level}${stars ? `，星級 ${stars}` : ''}`);
  }
  if (kept?.card.isConnected) { kept.card.replaceWith(li); dexShine.unobserve(kept.card); dexAhead.unobserve(kept.card); if (has && shownView() === 'dex') watchCard(li); } // 圖鑑裡已經有這張：就地換掉，捲到哪裡不會跑掉
  dexCards.set(c.no, { look, card: li });
  return li;
}

function dexList(characters) {
  const ul = document.createElement('div');
  ul.className = 'dex__grid';
  ul.append(...characters.map(dexCard));
  return ul;
}

// 卡片的反光每一格都要重畫卡片（12/23 效能）：只給看得到的卡；捲動的時候、有視窗蓋在上面的時候先停住，之後再接著動。
// 節拍用同一個時鐘算（扣掉停住的時間），後來才捲到的卡跟旁邊的同時亮
let shineRest = 0, shineStopped = 0, shineTimer = 0;
const dexShine = new IntersectionObserver((seen) => {
  const beat = `-${Math.round((shineStopped || performance.now()) - shineRest)}ms`;
  for (const { target, isIntersecting } of seen) { if (isIntersecting) target.style.setProperty('--beat', beat); target.classList.toggle('is-near', isIntersecting); }
}, { rootMargin: '60px 0px' });
function holdShine(still) {
  if (still === Boolean(shineStopped)) return;
  if (still) shineStopped = performance.now(); else { shineRest += performance.now() - shineStopped; shineStopped = 0; }
  $('dex-grid').classList.toggle('is-still', still);
}
addEventListener('scroll', () => {
  if (shownView() !== 'dex') return;
  holdShine(true);
  clearTimeout(shineTimer); shineTimer = setTimeout(() => holdShine(covered()), 160);
}, { passive: true });
const dexAhead = loadAhead(), watchCard = (card) => { dexShine.observe(card); dexAhead.observe(card); };
const dexOwned = () => [...$('dex-grid').querySelectorAll('.dex__card.is-owned')];
// 開著圖鑑的時候才盯著卡片：盯幾百張，瀏覽器每一格都要全部算一次，圖鑑關了還盯著，選隊、戰鬥、首頁都會跟著變慢
function watchDex() {
  dexShine.disconnect(); dexAhead.disconnect();
  if (shownView() !== 'dex') { $('dex-grid').querySelectorAll('.is-near').forEach((card) => card.classList.remove('is-near')); return; }
  const cards = dexOwned(); cards.forEach(watchCard); void warmCards(cards);
}
function showDex(...parts) {
  $('dex-grid').replaceChildren(...parts);
  if (shownView() === 'dex') watchDex(); // 還沒走進圖鑑就先排好的，等 showView 再做
}
let dexLaid = '';
function renderDex() {
  dexStale = false;
  const world = dexWorld();
  renderDexWorlds(world);
  const all = dexMembers(world);
  const owned = all.filter((c) => state.dex[c.no]);
  $('dex-count').textContent = `已收集 ${owned.length} / ${all.length}`;
  const mode = dexMode();
  document.querySelectorAll('[data-dex-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.dexMode === mode)));
  const laid = [todayKey(), world, mode, ...all.map((c) => (state.dex[c.no] ? '+' : '-') + c.no)].join('');
  if (laid === dexLaid && mode !== 'power') { all.forEach(dexCard); return; } // 順序跟上次一樣：只換有變的那幾張，不用整本重排（戰力會一直變，照舊重排）
  dexLaid = laid;
  if (mode === 'all') { showDex(dexList(all)); return; }
  if (mode === 'power') {
    // 依戰力：已收集的照戰力高到低（同分照編號），還沒收集的放後面照編號（湘 11/22）
    const power = new Map(owned.map((c) => [c.no, battle.siangPower(state, c.no).power]));
    const sorted = [...owned].sort((a, b) => power.get(b.no) - power.get(a.no) || a.no.localeCompare(b.no));
    const rest = all.filter((c) => !state.dex[c.no]).sort((a, b) => a.no.localeCompare(b.no));
    const ul = dexList([...sorted, ...rest]);
    ul.classList.add('is-power');
    ul.querySelectorAll('[data-dex-no]').forEach((li) => { if (power.has(li.dataset.dexNo)) li.querySelector('.dex__name').after(Object.assign(document.createElement('div'), { className: 'dex__power', textContent: `戰力 ${power.get(li.dataset.dexNo)}` })); });
    showDex(ul); return;
  }
  const groups = mode === 'rarity'
    ? RARITY_ORDER.map((r) => [r, { name: r }])
    : world.startsWith('all:') ? [...new Map(all.map((c) => { const k = sectionOf(c); return [k, [k, { name: k.startsWith('book:') ? bookName(k.slice(5)) : SERIES[c.series]?.name || '' }]]; })).values()] // 異世大類：照本的順序；指定居民收進來的本（本日壽星）用本名當小標
    : Object.entries(SERIES).filter(([id]) => all.some((c) => c.series === id));
  const key = mode === 'rarity' ? 'rarity' : 'series';
  showDex(...groups.map(([id, series]) => {
    const members = all.filter((c) => (key === 'series' && world.startsWith('all:') ? sectionOf(c) : c[key]) === id);
    if (mode === 'rarity' && world === 'origin') members.sort((a, b) => a.no.localeCompare(b.no));
    if (!members.length) return '';
    const section = document.createElement('section');
    section.className = 'dex__section';
    const title = document.createElement('h2');
    title.className = 'dex__section-title';
    const got = members.filter((c) => state.dex[c.no]).length;
    title.innerHTML = `<span></span><small>${got} / ${members.length}</small>`;
    title.firstChild.textContent = series.name;
    section.append(title, dexList(members));
    return section;
  }));
}
// 下一步常常是翻圖鑑：還在看選單的時候先排好，點了就開。一次做一小疊，才不會擋到點擊
async function readyDex() {
  const left = dexMembers(dexWorld()), waiting = () => dexStale && $('function-center').open;
  while (left.length && waiting()) { await quiet(40); left.splice(0, 30).forEach(dexCard); }
  if (waiting()) renderDex();
}

// 不在家的小湘：出門中或討伐中，這段時間不能安排入住（已經入住的可以先讓她休息）
function awayReasons() {
  const map = new Map();
  for (const no of awayNos(state)) map.set(no, '出門中');
  for (const a of state.battle?.active || []) if (!battle.isBack(a)) for (const no of a.nos) map.set(no, '討伐中');
  for (const no of lab.labNos(state)) map.set(no, '調配中');
  return map;
}
const residentsAhead = loadAhead($('residents-list'));
function renderResidents() {
  const selected = residentsFor(state.dex);
  const owned = Object.values(CHARACTERS).filter(character => state.dex[character.no]);
  const away = awayReasons();
  const today = todayKey();
  const interacted = owned.filter(c => bondInfo(state, c.no, today).left < DAILY_CAP).length;
  $('residents-bond-summary').hidden = !owned.length;
  $('residents-bond-summary').textContent = `今日已互動 ${interacted} / ${owned.length} 位 · 點她、摸頭、餵布丁每天共 ${DAILY_CAP} 點`;
  $('residents-auto').setAttribute('aria-checked', String(autoSwapOn()));
  album.renderRow();
  // 上方三個入住位置：點一下讓她休息
  $('residents-current').hidden = !owned.length;
  $('residents-current').replaceChildren(...Array.from({ length: ROOM_LIMIT }, (_, i) => {
    const no = selected[i];
    const slot = document.createElement('button'); slot.type = 'button'; slot.className = `residents-slot${no ? '' : ' is-empty'}`;
    if (no) {
      slot.dataset.current = no; slot.setAttribute('aria-label', `${CHARACTERS[no].name}，點一下讓${pronoun(no)}休息`);
      slot.classList.toggle('is-shiny', bondInfo(state, no, today).max);
      const img = document.createElement('img'); img.alt = ''; loadWithFallback(img, thumbSources(CHARACTERS[no].image));
      slot.append(img, Object.assign(document.createElement('span'), { textContent: CHARACTERS[no].name.replace(/小湘$/, '') || CHARACTERS[no].name }), Object.assign(document.createElement('i'), { textContent: away.has(no) ? away.get(no) : '×', className: `residents-slot__x${away.has(no) ? ' is-away' : ''}` }));
    } else { slot.disabled = true; slot.append(Object.assign(document.createElement('span'), { textContent: '空位' })); }
    return slot;
  }));
  // 下方依系列排成小格子
  const groups = Object.keys(SERIES).map(id => [id, owned.filter(c => c.series === id)]).filter(([, list]) => list.length);
  $('residents-list').replaceChildren(...groups.flatMap(([id, list]) => {
    const head = document.createElement('p'); head.className = 'residents-series'; head.textContent = `${SERIES[id].name} · ${list.length}`;
    const grid = document.createElement('div'); grid.className = 'residents-grid'; grid.style.setProperty('--rows', Math.ceil(list.length / 4));
    grid.append(...list.map(character => {
      const inRoom = selected.includes(character.no); const why = away.get(character.no);
      const button = document.createElement('button'); button.type = 'button';
      button.className = `resident-choice${why ? ' is-away' : ''}`; button.dataset.no = character.no;
      button.setAttribute('aria-pressed', String(inRoom));
      const bond = bondInfo(state, character.no, today);
      const left = bond.left;
      const earned = DAILY_CAP - left;
      button.classList.toggle('is-shiny', bond.max);
      const daily = document.createElement('span'); daily.className = 'resident-choice__bond';
      daily.dataset.status = !earned ? 'new' : left ? 'partial' : 'full';
      const label = !earned ? '未互動' : left ? `今日 ${earned}/${DAILY_CAP}` : '今日已滿';
      daily.append(featureIcon('bond'), document.createTextNode(label));
      button.setAttribute('aria-label', `${character.name}${inRoom ? '，入住中' : ''}${why ? `，${why}` : ''}${bond.max ? '，好感度滿級' : ''}，今日首頁互動 ${earned} / ${DAILY_CAP} 點，${label}`);
      if (why && !inRoom) button.disabled = true;
      const image = document.createElement('img'); image.alt = ''; image.loading = 'lazy'; loadWithFallback(image, thumbSources(character.image));
      const name = document.createElement('span'); name.className = 'resident-choice__name'; name.textContent = character.name.replace(/小湘$/, '') || character.name;
      button.append(image, name, daily);
      if (inRoom) button.append(Object.assign(document.createElement('i'), { className: 'resident-choice__check', textContent: '✓' }));
      if (why) button.append(Object.assign(document.createElement('i'), { className: 'resident-choice__away', textContent: why }));
      return button;
    }));
    return [head, grid];
  }));
  residentsAhead.disconnect(); for (const grid of $('residents-list').querySelectorAll('.residents-grid')) residentsAhead.observe(grid);
  if (!owned.length) {
    const text = document.createElement('p');
    text.textContent = '第一位小湘還在等待孵化，先去培育室迎接她吧。';
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'btn'; button.textContent = '前往培育';
    button.addEventListener('click', () => showView('incubate'));
    $('residents-list').append(text, button);
  }
}

// 好感 Lv5 的小湘：首頁腳邊偶爾冒小閃光
function renderMaxBondResidents() {
  document.querySelectorAll('.resident-slot[data-character]').forEach(slot => {
    const no = slot.dataset.character;
    const max = Boolean(state.dex?.[no]) && bondInfo(state, no, todayKey()).max;
    slot.classList.toggle('is-maxbond', max);
    if (max && !slot.querySelector('.maxbond-sparks')) {
      const s = document.createElement('div'); s.className = 'maxbond-sparks'; s.setAttribute('aria-hidden', 'true');
      for (let i = 0; i < 5; i++) s.append(document.createElement('i'));
      slot.append(s);
    } else if (!max) slot.querySelector('.maxbond-sparks')?.remove();
  });
}
let dexStale = true; // 圖鑑畫面跟存檔對不上，下次走進圖鑑要重畫
const shownView = () => document.body.dataset.view;
// 畫面分兩段畫：先入口和小紅點，再頁面內容。平常一次畫完；開機時兩段中間讓瀏覽器喘口氣（12/23）
function renderAll() { renderBadges(); renderPages(); }
function renderBadges() {
  if ($('open-dice')) $('open-dice').hidden = !diceOn(state) || tideOn(); // 手記只放現在這一本（湘 12/31）：潮汐之下開了就收起《以龍之名》，要回顧從首頁骰命鍵 openDiceShelf 進
  if ($('home-dice')) $('home-dice').hidden = !diceOn(state) && !tideOn();
  if (typeof renderHomeSudoku === 'function') try { renderHomeSudoku(); } catch {}
  if ($('home-ribbon')) { $('home-ribbon').hidden = !(state.seenIntro && ribbon.ribbonOn()); $('ribbon-badge').hidden = ribbon.hasKeepsake(state); }
  if ($('open-qh')) $('open-qh').hidden = !qhOn();
  if ($('open-xia')) $('open-xia').hidden = !xiaOn();
  if ($('open-tide')) $('open-tide').hidden = !tideOn();
  renderHomeEvent();
  if ($('checkin-badge')) $('checkin-badge').hidden = !state.seenIntro || checkedToday(state);
  if (document.getElementById('missions-badge')) renderMissionsBadge();
  if (document.getElementById('bingo-badge')) { renderBingoBadge(); checkRecipes(); checkDevteam(); checkUnlucky(); checkRibbonCard(); checkXuBirthday(); checkTiBirthday(); }
  if (document.getElementById('achievement-badge')) renderAchievementBadge();
  if (document.getElementById('dex-detail')) { grantKeepsakes(); grantFounder(); }
  if (document.getElementById('dino-task')) renderDinoTask();
  if (document.getElementById('letter-badge')) renderLetterBadge();
  if (document.getElementById('errand-badge')) renderErrandBadge();
  if (document.getElementById('xia-badge')) renderXiaBadge();
  if (document.getElementById('wheel-badge')) renderWheelBadge();
}
function renderPages() {
  applyGates(); renderToday();
  if (document.getElementById('snap-count')) renderSnap();
  if (document.getElementById('explore')) $('explore').hidden = !(state.hatched > 0 || Boolean(state.dex['001']));
  renderResources();
  renderHome();
  if (shownView() === 'wish') renderWishes(); else renderPlayer();
  // 圖鑑和研究室內容多，沒在看就先不畫，走進去的時候 showView 會畫（每次領獎勵、出發都會跑到這裡）
  if (shownView() === 'dex') renderDex(); else dexStale = true;
  if (shownView() === 'research') void research.update();
  if ($('residents').open) renderResidents();
  tutorial.render();
  firstRun.render();
  renderMaxBondResidents();
  renderHomeXia();
}

function showView(name, options = {}) {
  name = firstRun.viewFor(name);
  if (!VIEWS.includes(name) || (name === 'dice' && !diceOn(state)) || (name === 'qh' && !qhOn()) || (name === 'xia' && !xiaOn()) || (name === 'tide' && !tideOn())) name = 'home';
  if (name === 'dice' && diceBetaPending()) { location.hash = '#dice'; location.reload(); return; }
  for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close();
  if (name === 'dex' && dexStale) renderDex();
  for (const view of document.querySelectorAll('.view')) view.hidden = view.dataset.view !== name;
  for (const item of document.querySelectorAll('.nav__item')) {
    if (item.dataset.view === name) item.setAttribute('aria-current', 'page');
    else item.removeAttribute('aria-current');
  }
  if ($('function-center').open) $('function-center').close();
  $('back-home').hidden = name === 'home';
  if (['wish', 'incubate', 'dex'].includes(name)) setTimeout(() => showTip(name, document.querySelector(`.view[data-view="${name}"]`)), 50);
  $('location-label').textContent = { home: '書頁之間 / HOME', incubate: '培育 / INCUBATION', wish: '願望 / WISHES', dex: '圖鑑 / COLLECTION', research: '研究 / RESEARCH', dice: '骰命之書 / DICE', qh: '權衡之書 / QH', tide: '潮汐之下 / MW', xia: '夏宅 / XS' }[name];
  const nextHash = name === 'home' ? '#home' : `#${name}`;
  if (location.hash !== nextHash) history[options.replace ? 'replaceState' : 'pushState'](null, '', nextHash);
  $('header').hidden = !TITLES[name];
  $('page-title').textContent = TITLES[name] || '';
  document.body.dataset.view = name;
  watchDex();
  if (name === 'research') void research.update(() => setTimeout(() => showTip('research', $('research-root')), 50));
  if (name === 'dice') void diceBook?.update();
  // 骰命之書整頁會重畫，解說放在頁面外面；離開就收起來
  if (name === 'dice') setTimeout(() => showTip('dice', $('dice-root'), 'before'), 50); else document.querySelector('.guide-tip[data-tip="dice"]')?.remove();
  if (name === 'qh') void qhBook?.update();
  if (name === 'xia') void xiaBook?.update(); else xiaBook?.stop();
  if (name === 'xia' && state.xia?.chapter) setTimeout(xiaTip, 50); else document.querySelector('.guide-tip[data-tip="xia"]')?.remove(); // 還在封面就先不解說，看完第一章再講
  if (name === 'tide') void tideBook?.update();
  if (name === 'incubate') { incubator.loadLayers(); setTimeout(showEggOffer, 60); }
  if (name === 'home' && globalThis.__siangBooted) queueRecall(); // 居民記得你：回到首頁再看一次有沒有要說的
  if (!options.initial || window.scrollX || window.scrollY) window.scrollTo(0, 0);
  syncRoomActivity();
  if (name === 'wish') {
    renderWishes();
    wishBook.openAtFirstUndone();
  }
  tutorial.clearTarget();
  tutorial.render();
  if (name === 'incubate' && state.tutorial?.status === 'active' && !state.tutorial.visitedEgg) {
    void updateState(current => { if (current.tutorial?.status === 'active') current.tutorial.visitedEgg = true; }).then(t => { state = t.state; tutorial.render(); });
  }
}

function showGain(text) {
  const el = $('float-gain');
  el.textContent = text;
  restart(el);
}

/* ---------- 玩法 ---------- */

// 能量球從資源列飛到蛋上；抵達時 resolve
function flyOrb() {
  const from = $('chip-energy').getBoundingClientRect();
  const to = eggButton.getBoundingClientRect();
  const orb = document.createElement('div');
  orb.className = 'orb';
  if (reducedMotion() || !orb.animate) return Promise.resolve();
  document.body.append(orb);
  const x0 = from.left + 16;
  const y0 = from.top + from.height / 2;
  const x1 = to.left + to.width / 2;
  const y1 = to.top + to.height / 2;
  const anim = orb.animate(
    [
      { transform: `translate(${x0}px, ${y0}px) scale(0.6)`, opacity: 0.6 },
      { transform: `translate(${x0 + (x1 - x0) * 0.35}px, ${y0 + (y1 - y0) * 0.15 - 20}px) scale(1.2)`, opacity: 1, offset: 0.4 },
      { transform: `translate(${x1}px, ${y1}px) scale(0.7)`, opacity: 1 },
    ],
    { duration: 380, easing: 'cubic-bezier(0.4, 0, 0.6, 1)' },
  );
  return anim.finished.catch(() => {}).then(() => orb.remove());
}

function celebrateStage(stage) {
  $('banner-en').textContent = `STAGE ${stage} / 4`;
  $('banner-zh').textContent = STAGE_NAMES[stage];
  restart($('banner'));
  incubator.stageUp();
  say(`${STAGE_NAMES[stage]}！`, stage === 4 ? 'cheer' : 'happy', 2000);
  buzz([18, 40, 28]);
}

// 點蛋：把能量注入蛋裡；生命訊號滿了就破殼
async function onEggTap() {
  if (busy) return;
  if (state.eggOffer) { showEggOffer(); return; }
  busy = true;
  $('cultivate').disabled = true;
  incubator.press();
  try {
    const transaction = await updateState(current => {
      const egg = eggDef(current.egg.id);
      if (current.egg.warmth >= egg.warmthNeeded) return { type: 'hatch', egg: { ...current.egg } };
      if (current.energy <= 0) return { type: 'empty' };
      const before = stageOf(100 * current.egg.warmth / egg.warmthNeeded);
      const amount = Math.min(TAP_ENERGY, current.energy, egg.warmthNeeded - current.egg.warmth);
      current.energy -= amount; current.egg.warmth += amount; current.player.stats.fed += amount;
      return { type: 'feed', amount, before, after: stageOf(100 * current.egg.warmth / egg.warmthNeeded) };
    });
    state = transaction.state;
    const result = transaction.result;
    if (result.type === 'hatch') { await hatch(result.egg); return; }
    if (result.type === 'empty') {
      tellDry(); return;
    }
    if (!state.energy) wayFrom = Date.now() + 1800;
    renderResources(); buzz(12); restart($('chip-energy'), 'is-bump');
    await flyOrb(); renderHome(); renderWishes(); incubator.feed(); showGain(`+${result.amount}`);
    if (result.after > result.before) celebrateStage(result.after);
  } finally { busy = false; state = loadState(); renderAll(); }
}

function unlockedNow(id) { return guide.isUnlocked(state, id); }
// 能量剛用完的那一秒，手指還在連點：先別把人帶走
var wayFrom = 0;
function wayNow() { return !state.energy && !state.eggOffer && state.egg.warmth < eggDef(state.egg.id).warmthNeeded ? energyWay() : null; }
function tellDry() {
  const way = energyWay();
  toast(way ? `能量用完了。下面可以${way.text}，+${way.gain}。` : `今天的能量都拿完了。培養架每小時 +${PASSIVE.perHour}，晚點再來。`);
}
// 一鍵餵養：把需要的能量一次注入（最多注到可以破殼為止）
async function onFeedAll() {
  if (busy || state.eggOffer) return;
  busy = true;
  $('cultivate').disabled = true; $('feed-all').disabled = true;
  try {
    const transaction = await updateState(current => {
      const egg = eggDef(current.egg.id);
      const amount = Math.max(0, Math.min(current.energy, egg.warmthNeeded - current.egg.warmth));
      if (!amount) return { type: current.energy <= 0 ? 'empty' : 'full' };
      const before = stageOf(100 * current.egg.warmth / egg.warmthNeeded);
      current.energy -= amount; current.egg.warmth += amount; current.player.stats.fed += amount;
      return { type: 'feed', amount, before, after: stageOf(100 * current.egg.warmth / egg.warmthNeeded), ready: current.egg.warmth >= egg.warmthNeeded };
    });
    state = transaction.state;
    const result = transaction.result;
    if (result.type !== 'feed') { if (result.type === 'empty') tellDry(); return; }
    if (!state.energy) wayFrom = Date.now() + 1800;
    renderResources(); buzz([12, 30, 12]); restart($('chip-energy'), 'is-bump');
    incubator.press(); await flyOrb(); renderHome(); renderWishes(); incubator.feed(); showGain(`+${result.amount}`);
    if (result.after > result.before) celebrateStage(result.after);
    if (result.ready && !firstRun.running()) toast('蛋已經準備好了！按「迎接新夥伴」破殼吧');
  } finally { busy = false; state = loadState(); renderAll(); }
}

// 新玩家收下信：信裡的 35 和見面禮 30 已經存進蛋裡，畫面分兩次演給他看（中途關掉也不會少）
async function showFirstPour(parts) {
  const real = state; let left = parts.reduce((a, b) => a + b, 0); let warmth = real.egg.warmth - left;
  const at = () => { state = { ...real, energy: left, egg: { ...real.egg, warmth } }; renderResources(); renderHome(); };
  if (busy || warmth < 0) return;
  busy = true;
  try {
    at(); await sleep(reducedMotion() ? 0 : 500);
    for (const amount of parts) {
      const before = stageOf(percent());
      incubator.press(); await flyOrb();
      warmth += amount; left -= amount; at(); incubator.feed(); showGain(`+${amount}`); buzz(12);
      if (stageOf(percent()) > before) celebrateStage(stageOf(percent()));
      await sleep(reducedMotion() ? 0 : 1100);
    }
  } finally { busy = false; state = loadState(); renderAll(); }
}

// 相遇的故事：記下這位小湘是從哪顆蛋、在什麼樣的日子孵出來的（只記第一次相遇）
function meetingStory(current) {
  const egg = current.egg;
  const today = todayKey();
  return {
    egg: egg.id,
    ...(egg.county ? { county: egg.county } : {}),
    ...(egg.from && egg.from !== 'returned' ? { from: egg.from } : {}),
    since: egg.since,
    rain: rainingToday(current, today) || undefined,
    night: isNight() || undefined,
    wishes: current.wishes?.date === today ? current.wishes.done.length : 0,
    nth: current.hatched + 1,
  };
}
function storyText(c, entry, now = new Date()) {
  const st = entry?.story;
  const ta = pronoun(c.no);
  if (!st) return '';
  const when = new Date(entry.at);
  const date = `${when.getFullYear()} 年 ${when.getMonth() + 1} 月 ${when.getDate()} 日`;
  // 相遇：從破殼那天算到今天（照日曆，破殼當天是第 1 天）
  const midnight = d => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const metDay = Math.max(1, Math.round((midnight(now) - midnight(when)) / 864e5) + 1);
  const met = metDay === 1 ? '今天是你們相遇的第一天。' : `今天是你們相遇的第 ${metDay} 天。`;
  if (st.from === 'badge') return `${date}，你用 ${st.cost} 枚討伐徽章，把${ta}迎進了隊伍。${met}`;
  if (st.from === 'xia') return `${xiaCardMet(c.no, date, st.meals || 0)}${met}`;
  // 蛋陪伴：從拿到蛋到破殼（滿 24 小時才算 1 天）
  const days = st.since && !Number.isNaN(Date.parse(st.since)) ? Math.max(0, Math.floor((Date.parse(entry.at) - Date.parse(st.since)) / 864e5)) : null;
  const source = st.county ? `在${st.county}探索時收到的縣市蛋`
    : st.from?.startsWith('badge:') ? '用討伐徽章換來的勇者小隊專屬蛋'
    : st.from?.startsWith('recipe:') ? '兩位小湘在研究室一起調配出來的紀念蛋'
    : st.from?.startsWith('devteam:') ? '開發團隊悄悄送來的紀念蛋'
    : st.from?.startsWith('sponsor:') ? '工作室回送給贊助者的紀念蛋'
    : st.from?.startsWith('studio:') ? '頁邊茶肆悄悄送來的紀念蛋'
    : st.from?.startsWith('side:') ? `打通「${side.SIDE_LINES[st.from.slice(5)]?.name || '支線'}」收到的紀念蛋`
    : st.from === 'taiwan' ? '走遍臺灣時收到的紀念蛋'
    : st.from === 'code' ? '湘藏在暗號裡的蛋'
    : st.from === 'letter' ? '湘夾在紙條裡的蛋'
    : st.from && HOLIDAYS.some(h => st.from.startsWith(h.id)) ? `${HOLIDAYS.find(h => st.from.startsWith(h.id)).name}收到的紀念蛋`
    : EGGS[st.egg]?.name || '一顆蛋';
  const mood = [st.night && '深夜裡', st.rain && '下著雨的日子'].filter(Boolean).join('、');
  return `${date}${mood ? `，${mood}` : ''}，${ta}從${source}裡孵出來。${days !== null ? `這顆蛋陪了你${days ? ` ${days} 天` : '不到一天'}才破殼，` : ''}是你孵化的第 ${st.nth} 顆蛋${st.wishes ? `；那天你完成了 ${st.wishes} 個願望` : ''}。${met}`;
}

// 孵化（抽卡）演出：分析→出貨演出→相遇畫面，整段都算「忙」。好感度升級、收到新蛋、其他自動跳的視窗
// 先排隊，等相遇畫面關掉才依序出來，不要蓋住出貨畫面（湘 11/29 回報）
function setHatchShow(on) { if (on) document.documentElement.dataset.hatchShow = '1'; else delete document.documentElement.dataset.hatchShow; }
// overlayOpen：畫面上真的有視窗或演出。popupBusy 多算一件事：新玩家的第一次還沒走完、或第一趟的伴手禮還沒交給他（js/first-run.js），別的視窗都先等
function popupBusy() { return overlayOpen() || firstRun.holding() || bondHold.on; } // 按住 ♡ 連續摸摸時，別的視窗等放手再出來
function overlayOpen() { return Boolean(document.querySelector('dialog[open]') || document.querySelector('.hfx, .mo-fx, .lfx, .twx') || document.documentElement.dataset.hatchShow); }

async function hatch(expected) {
  setHatchShow(true);
  try { await hatchShow(expected); } catch (e) { setHatchShow(false); throw e; }
  if (!$('reveal').open) { setHatchShow(false); afterHatchShow(); }
}
// 相遇畫面關掉：解除忙碌，排隊中的好感度升級馬上接著出來（收到新蛋的小卡會等它關掉再出來）
function afterHatchShow() { showNextBondUp(); }
$('reveal').addEventListener('close', () => { if (!document.documentElement.dataset.hatchShow) return; setHatchShow(false); afterHatchShow(); });

async function hatchShow(expected) {
  buzz([30, 50, 30, 50, 60]);
  await runAnalysis();
  const eggId = state.egg.id;
  const transaction = await updateState(current => {
    if (current.egg.id !== expected.id || current.egg.since !== expected.since || current.egg.warmth < eggDef(current.egg.id).warmthNeeded) return null;
    if (current.egg.character && !CHARACTERS[current.egg.character] && timedHidden(current.egg.character)) return { reload: true }; // 開著遊戲跨過開放時間：專屬蛋留著，重整後再孵
    const random = isRandomEgg(current.egg);
    const character = CHARACTERS[rollFor(current.egg, hatchBoosts(current), random ? { dex: current.dex, dupStreak: current.dupStreak || 0, srStreak: current.srStreak || 0, mixStreak: current.mixStreak?.[current.egg.id] || 0, now: new Date(events.eventNow(structuredClone({ clock: current.clock }))) } : {})];
    const duplicate = Boolean(current.dex[character.no]);
    if (random) { current.dupStreak = duplicate ? (current.dupStreak || 0) + 1 : 0; current.srStreak = isHigh(character.no) ? 0 : (current.srStreak || 0) + 1;  if (eggDef(current.egg.id).mix) { const ms = current.mixStreak && typeof current.mixStreak === 'object' ? current.mixStreak : (current.mixStreak = {}); ms[current.egg.id] = eggDef(current.egg.id).pool[character.no] ? 0 : (ms[current.egg.id] || 0) + 1; } }
    let bondUp = []; let candy = 0;
    if (random && duplicate) current.dupTotal = (current.dupTotal || 0) + 1; // 非酋三部曲：一般（隨機）蛋孵到重複才算
    if (random && !duplicate) current.newTotal = (current.newTotal || 0) + 1; // 歐皇三部曲：一般（隨機）蛋孵到新面孔才算
    if (duplicate) { current.fossils += DUPLICATE_FOSSILS; candy = grantDupCandy(current, character.rarity, current.dex[character.no].dup || 0); current.dex[character.no].dup = Math.min(battle.MAX_STARS, (current.dex[character.no].dup || 0) + 1); bondUp = gainBond(current, character.no, 'duplicate', todayKey()).up; }
    else current.dex[character.no] = { at: new Date().toISOString(), story: meetingStory(current) };
    current.hatched += 1; if (isNight()) current.bonus.total.nightHatch += 1; const resumed = current.shelf.shift(); current.egg = resumed || newEgg('ordinary'); current.eggOffer = resumed ? null : makeOffer();
    return { character, duplicate, bondUp, candy };
  });
  if (transaction.result?.reload) { location.reload(); return new Promise(() => {}); }
  state = transaction.state; eggView = null; sayOverride = null;
  if (transaction.result && !transaction.result.duplicate) welcomeResident(transaction.result.character.no, state.dex);
  if (transaction.result?.bondUp?.length) queueBondUps([{ no: transaction.result.character.no, up: transaction.result.bondUp }]);
  renderAll();
  if (transaction.result) {
    const { character: c, duplicate, candy } = transaction.result;
    // 墨痕蛋出 SSR／UR：江湖出貨演出（湘 11/26）。存檔已寫好，演出只是畫面；重複的播快轉版
    // 其他蛋出 SSR／UR：櫻花綻放（湘 11/26 選 B），顏色跟著主題、UR 更華麗
    if (c.rarity === 'SSR' || c.rarity === 'UR') {
      const fx = { name: c.name, image: characterSources(c.image)[0], rarity: c.rarity, fast: duplicate || reducedMotion() };
      try { buzz([20, 40, 90]); await (eggId === 'mohen' ? playMoSsrFx(fx) : c.no === TAIWAN_NO ? playTaiwanFx({ variant: 'c', fast: fx.fast }) : playHatchFx(fx)); } catch { /* 演出失敗也要看到結果 */ }
    }
    showReveal(c, duplicate, candy);
  } else toast('這顆蛋已經完成孵化，進度已更新。');
}

// Skipping only ends the presentation; the shared hatch transaction still runs once.
async function runAnalysis() {
  const box = $('analysis');
  const preview = createEggView(eggDef(state.egg.id));
  preview.setProgress(100);
  $('hatch-egg').replaceChildren(preview.el);
  $('hatch-title').textContent = '有個小小的聲音……';
  $('hatch-caption').textContent = '你的溫暖，正在被回應。';
  $('analysis-fill').style.width = '0%';
  $('analysis-pct').textContent = '000%';
  box.showModal(); syncRoomActivity();
  try {
    await new Promise(resolve => {
      let frame = 0, finished = false, opened = false;
      const start = performance.now();
      const finish = () => {
        if (finished) return;
        finished = true; cancelAnimationFrame(frame);
        $('hatch-skip').removeEventListener('click', finish);
        box.removeEventListener('cancel', skip);
        resolve();
      };
      const skip = event => { event.preventDefault(); finish(); };
      $('hatch-skip').addEventListener('click', finish);
      box.addEventListener('cancel', skip);
      const tick = now => {
        const p = reducedMotion() ? 1 : Math.min(1, (now - start) / 2800);
        $('analysis-fill').style.width = `${p * 100}%`;
        $('analysis-pct').textContent = `${Math.round(p * 100)}%`;
        if (p >= .55 && !opened) {
          opened = true;
          $('hatch-title').textContent = '終於，要見面了。';
          $('hatch-caption').textContent = '新的故事，從這一刻開始。';
          preview.hatch();
        }
        if (p >= 1) finish(); else frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });
  } finally { box.close(); }
}

// 星級：重複孵到同一位小湘 +1 星（最多 5 星），每星討伐戰力 +10%
const starText = (n) => `${'★'.repeat(n)}${'☆'.repeat(Math.max(0, battle.MAX_STARS - n))}`;
function showReveal(c, duplicate, candy = 0) {
  loadWithFallback($('reveal-img'), characterSources(c.image));
  $('reveal-img').alt = c.name;
  $('reveal').dataset.duplicate = String(duplicate);
  $('reveal-en').textContent = duplicate ? 'HELLO AGAIN' : 'A NEW COMPANION';
  $('reveal-greeting').textContent = duplicate ? '是你呀，我們又見面了。' : '初次見面，請多指教。';
  if (c.no === 'QH-001') { const g = qhUrLine(state); if (g) $('reveal-greeting').textContent = g; } // 執衡之人・小湘：帶著翻過的終局入住（皮寶 12/1）
  $('reveal-no').textContent = `${noLabel(c.no)} ｜ ${c.rarity}`;
  $('reveal-name').textContent = c.name;
  const hatchLine = WEATHER_LINES[c.no]?.hatch || RECIPE_LINES[c.no]?.hatch || FRIEND_LINES[c.no]?.hatch || NAP_LINES[c.no]?.hatch || DEVTEAM_LINES[c.no]?.hatch || EXTRA_LINES[c.no]?.hatch;
  $('reveal-line').textContent = hatchLine ? `「${hatchLine}」` : c.line;
  $('reveal-bonus').hidden = !duplicate;
  const stars = state.dex[c.no]?.dup || 0;
  $('reveal-bonus').textContent = `再次相遇的禮物 · 化石碎片 +${DUPLICATE_FOSSILS}${duplicate ? ` · ${stars >= battle.MAX_STARS ? `星級已滿 ${starText(stars)}` : `星級 +1 → ${starText(stars)}`}${candy ? ` · 🍬 ${c.rarity} 星光糖 +${candy}（現在 ${candyCount(state, c.rarity)} 顆）` : ''}` : ''}`;
  // 第一次相遇（新手引導）才回首頁看她入住；之後孵完留在原本的畫面，可以接著孵下一顆（湘 11/29）
  const firstMeet = state.hatched <= 1;
  $('reveal-ok').textContent = duplicate ? '收下化石' : firstMeet ? '一起回家' : '太好了';
  $('reveal').dataset.next = firstMeet ? 'home' : (document.body.dataset.view || 'incubate');
  firstRun.onReveal(); // 新玩家的第一位：下面換成「我要怎麼叫你？」
  $('reveal').showModal();
  syncRoomActivity();
  buzz([40, 60, 80]);
}

// 能量球從委託卡飛到資源列的能量膠囊；抵達時 resolve
function flyOrbToChip(fromEl) {
  const from = fromEl.getBoundingClientRect();
  const to = $('chip-energy').getBoundingClientRect();
  const orb = document.createElement('div');
  orb.className = 'orb';
  if (reducedMotion() || !orb.animate) return Promise.resolve();
  document.body.append(orb);
  const x0 = from.left + from.width / 2;
  const y0 = from.top + from.height / 2;
  const x1 = to.left + 16;
  const y1 = to.top + to.height / 2;
  const anim = orb.animate(
    [
      { transform: `translate(${x0}px, ${y0}px) scale(0.6)`, opacity: 0.7 },
      { transform: `translate(${x0 + (x1 - x0) * 0.5 + 30}px, ${y0 + (y1 - y0) * 0.45}px) scale(1.3)`, opacity: 1, offset: 0.45 },
      { transform: `translate(${x1}px, ${y1}px) scale(0.7)`, opacity: 1 },
    ],
    { duration: 620, easing: 'cubic-bezier(0.4, 0, 0.4, 1)' },
  );
  return anim.finished.catch(() => {}).then(() => orb.remove());
}

// 書頁上散開的幾顆星光
function pageSparks(anchor) {
  if (reducedMotion() || !anchor) return;
  const host = $('book');
  const a = anchor.getBoundingClientRect();
  const h = host.getBoundingClientRect();
  for (let i = 0; i < 7; i += 1) {
    const sp = document.createElement('i');
    sp.className = 'spark';
    const angle = (i / 7) * Math.PI * 2 + Math.random() * 0.5;
    const dist = 34 + Math.random() * 26;
    sp.style.left = `${a.left - h.left + a.width / 2}px`;
    sp.style.top = `${a.top - h.top + a.height / 2}px`;
    sp.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
    sp.style.setProperty('--dy', `${Math.sin(angle) * dist}px`);
    sp.addEventListener('animationend', () => sp.remove(), { once: true });
    host.append(sp);
  }
}

// 拍照完成願望。判定規則、獎勵與存檔都由原本的邏輯處理，這裡只負責演出：
// 0ms 書頁發光 → 250ms 寶石點亮 → 650ms 印章落下、書頁一震 → 950ms 星光與「能量 +35」→ 1400ms 光點飛向能量計
async function onPhoto(wish, file) {
  if (photoBusy) return;
  const photoDate = wish.date;
  if (photoDate !== todayKey()) {
    state = (await updateState(() => {})).state; renderAll(); toast('新的一天開始了，請重新選擇願望。'); return;
  }
  if (todaysWishes().some(w => w.id === wish.id && w.done)) return;
  photoBusy = true;
  activePhotoId = wish.id;
  try {
    await processPhoto(wish, file, photoDate);
  } finally { photoBusy = false; activePhotoId = null; state = loadState(); renderAll(); }
}

async function processPhoto(wish, file, photoDate) {
  renderWishes({ scanning: wish.id });
  let verdict;
  try {
    const [stats] = await Promise.all([photoStats(file, $('photo-thumb')), sleep(700)]);
    verdict = judge(wish, stats, new Date());
  } catch {
    renderWishes();
    toast('這張照片讀不出來，再拍一次試試。');
    return;
  }
  if (!verdict.pass) {
    renderWishes();
    $('photo-fill').style.width = `${Math.min(100, Math.round((verdict.pct / Math.max(1, verdict.need)) * 100))}%`;
    $('photo-fill').style.background = wish.swatch;
    $('photo-title').textContent = verdict.title;
    $('photo-text').textContent = verdict.text;
    $('photo-ok').textContent = verdict.early ? '知道了' : '再試一次';
    $('photo').showModal();
    buzz(8);
    return;
  }

  // 先結算並存檔（只會執行這一次），之後才是動畫；動畫中途關掉也不會重複領獎
  if (photoDate !== todayKey()) { state = (await updateState(() => {})).state; renderAll(); toast('新的一天開始了，請重新選擇願望。'); return; }
  const photo = await freshPhoto(file);
  if (photo.duplicate) { renderWishes(); toast('這張照片今天已經用過了喔，換一張新的吧～'); return; }
  const transaction = await updateState(current => { const r = completeDaily(current, photoDate, wish.id); if (r.awarded && photo.hash) rememberPhoto(current, photo.hash, todayKey()); return r; });
  const kept = transaction.result.awarded && wish.kind === 'theme';
  if (kept) saveAlbumPhoto(wish, photoDate, $('photo-thumb'));
  await celebrateWish(wish, transaction);
  if (kept) setTimeout(album.hint, 2800); // 等上面的提示說完
}

// 願望達成的演出（拍照、陪伴、小恐龍的問題共用）
async function celebrateWish(wish, transaction, extra = '') {
  state = transaction.state;
  if (!transaction.result.awarded) { renderAll(); return; }
  renderHome();
  renderWishes({ fresh: wish.id });
  restart($('book'), 'is-fresh');
  buzz([20, 40, 60]);

  await sleep(950);
  const gem = $(firstRun.running() ? 'book' : 'book-gems').querySelector(firstRun.running() ? '.mission:not([hidden]) .mission-complete' : '[aria-pressed="true"] .progress-gem');
  pageSparks(gem);
  toast(`${extra ? `${extra} · ` : ''}願望達成 · +${wishEnergy(state)} 能量 · +${DAILY_XP} XP`);
  announceLevel(transaction.result);
  await sleep(450);
  if (gem) await flyOrbToChip(gem);
  renderResources();
  restart($('chip-energy'), 'is-bump');
  if (state.wishes.done.length >= todaysWishes().length) buzz([30, 60, 30, 60, 90]);
  const stamp = transaction.result.stamp;
  if (stamp) {
    await sleep(900);
    toast(stamp.egg ? '集滿願望印記！獲得一顆' + WISH_EGG + '，到「選擇蛋」把它拿出來吧。' : `獲得願望印記 ${stamp.stamps} / ${WISH_STAMPS_PER_EGG}，集滿就能換一顆${WISH_EGG}。`);
  }
}

/* ---------- 願望操作 ---------- */
$('tab-daily').addEventListener('click', () => showWishTab('daily'));
$('tab-growth').addEventListener('click', () => showWishTab('growth'));
for (const tab of ['daily', 'growth']) $(`tab-${tab}`).addEventListener('keydown', event => {
  if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
    event.preventDefault(); showWishTab(event.key === 'Home' ? 'daily' : event.key === 'End' ? 'growth' : tab === 'daily' ? 'growth' : 'daily', true);
  }
});
$('chapter-select').addEventListener('change', () => { viewedChapter = Number($('chapter-select').value); renderGrowth(); });
$('chapter-behind').addEventListener('click', event => { viewedChapter = Number(event.currentTarget.dataset.level) || null; renderGrowth(); $('chapter-title').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
// 領取成長願望：ids 可一次多項（「領取已完成的願望」按鈕一次全領）
async function claimGoals(ids, focusId) {
  if (claimBusy || !ids.length) return;
  claimBusy = true;
  document.querySelectorAll('#growth-list .growth-claim').forEach(b => { b.disabled = true; });
  $('growth-action').disabled = true;
  const chapter = viewedChapter;
  try {
    const transaction = await updateState(current => {
      const results = ids.map(id => claimGrowth(current, chapter, id)).filter(r => r.awarded);
      return { awarded: results.length, levelBefore: results[0]?.levelBefore, chapter: results.find(r => r.chapter)?.chapter };
    });
    state = transaction.state; renderAll();
    if (transaction.result.awarded) {
      const n = transaction.result.awarded;
      $('growth-feedback').textContent = n > 1 ? `${n} 個心願達成，獲得 ${GROWTH_XP * n} XP 與 ${GROWTH_ENERGY * n} 能量。` : `心願達成，獲得 ${GROWTH_XP} XP 與 ${GROWTH_ENERGY} 能量。`;
      const ch = transaction.result.chapter;
      if (ch) {
        viewedChapter = null;
        renderGrowth();
        $('growth-feedback').textContent = `第 ${ch.level} 章「${ch.name}」完成！獲得${ch.reward}。現在是 Lv.${playerLevel(state)}，新的一章開始了。`;
        restart(document.querySelector('.player-progress'), 'is-level-up');
        buzz([20, 40, 30, 40, 40]);
      } else { announceLevel(transaction.result); buzz([15, 30, 25]); }
    }
  } finally {
    claimBusy = false; $('growth-action').disabled = false; state = loadState(); renderAll();
    if (focusId) $('growth-list').querySelector(`[data-goal-row="${focusId}"]`)?.focus({ preventScroll: true });
  }
}
$('growth-list').addEventListener('click', event => {
  const button = event.target.closest('[data-goal]');
  if (button) claimGoals([button.dataset.goal], button.dataset.goal);
});
$('growth-action').addEventListener('click', () => {
  const goals = growthGoals(viewedChapter).goals;
  const pending = goals.find(g => !goalProgress(state, g).complete);
  if (pending?.destination === 'incubate') showView('incubate');
  else if (pending?.destination === 'errands') openErrands();
  else if (pending?.destination === 'home') showView('home');
  else if (pending?.destination === 'dex') showView('dex');
  else if (pending?.destination === 'kitchen') { openErrands(); showErrandTab('kitchen'); }
  else if (pending?.destination === 'battle') { openErrands(); showErrandTab('battle'); }
  else if (pending?.destination === 'achievements') openAchievements();
  else if (!pending && goals.some(g => !goalProgress(state, g).claimed)) claimGoals(goals.filter(g => !goalProgress(state, g).claimed).map(g => g.id));
  else showWishTab('daily', true);
});
$('open-presenter').addEventListener('click', () => { $('presenter-search').value = ''; renderPresenters(); $('presenter-feedback').textContent = ''; $('presenter').showModal(); $('presenter-list').scrollTop = 0; syncRoomActivity(); });
$('presenter-search').addEventListener('input', () => { renderPresenterList(); $('presenter-list').scrollTop = 0; });
$('presenter-search').addEventListener('keydown', event => { if (event.key === 'Enter') { event.preventDefault(); event.currentTarget.blur(); } });
$('presenter-filters').addEventListener('click', event => {
  const chip = event.target.closest('[data-filter]'); if (!chip) return;
  presenterFilter = chip.dataset.filter; $('presenter-search').value = '';
  renderPresenterList(); $('presenter-list').scrollTop = 0;
});
$('close-presenter').addEventListener('click', () => $('presenter').close());
$('presenter-list').addEventListener('click', event => {
  const button = event.target.closest('[data-presenter]');
  if (!button) return;
  state = loadState();
  const id = button.dataset.presenter;
  if (!CHARACTERS[id] || !state.dex[id]) return;
  const before = selectedPresenter(state);
  try { localStorage.setItem(PRESENTER_KEY, id); }
  catch { $('presenter-feedback').textContent = '這次選擇無法儲存，請再試一次。'; return; }
  if (before && before !== id) rememberPresenter(before);
  rememberPresenter(id);
  renderWishes(); $('presenter').close();
});

/* ---------- 事件 ---------- */

// 調皮的蛋想被摸摸：點蛋只算摸摸，不花能量（12/23）；「注入能量」按鈕照舊
eggButton.addEventListener('click', () => { if (!state.eggOffer && currentRequest()?.type === 'pet') petNaughtyEgg(); else void onEggTap(); });
$('open-eggs').addEventListener('click', () => {
  state = loadState(); sideTarget = null; eggCategory = null; renderEggChoices(); $('egg-picker-feedback').textContent = ''; $('egg-picker').showModal(); syncRoomActivity();
  clearNewEggs();
});
$('egg-picker').addEventListener('close', () => { if (!$('egg-odds').dataset.back) sideTarget = null; });
$('close-eggs').addEventListener('click', () => $('egg-picker').close());
$('egg-choices').addEventListener('click', async event => {
  const nav = event.target.closest('[data-cat], [data-back]');
  if (nav && !nav.disabled) { eggCategory = nav.dataset.cat || null; renderEggChoices(); $('egg-picker-feedback').textContent = ''; return; }
  const choice = event.target.closest('[data-egg], [data-shelf], [data-side-main]');
  if (!choice || choice.disabled || busy) return;
  busy = true;
  if (sideTarget !== null) {
    try {
      const { state: latest, result } = await updateState(current => placeOnSide(current, sideTarget, choice.dataset));
      state = latest;
      if (result) {
        $('egg-picker').close();
        toast({ main: '換好了！副架的蛋換到主架，主架那顆放上副架繼續保溫。', shelf: '換好了！原本那顆回到暫放架，進度都還在。', back: '換好了！原本那顆回到暫放架，進度都還在。', side: '換好了！原本那顆移到另一格副架，一樣會保溫。', stock: '換好了！原本那顆還沒開始孵，先收回蛋庫了。', placed: '放好了！這顆蛋在副架上也會自動保溫。' }[result]);
      } else { renderEggChoices(); $('egg-picker-feedback').textContent = '培育進度已更新，請再選一次。'; }
    } finally { busy = false; state = loadState(); renderAll(); }
    return;
  }
  try {
    const shelved = state.egg.warmth > 0;
    const { state: latest, result } = await updateState(current => {
      if (choice.dataset.shelf !== undefined) {
        const saved = state.shelf[Number(choice.dataset.shelf)];
        const index = current.shelf.findIndex(e => e.id === saved?.id && e.since === saved?.since);
        if (index < 0 || shelfFull(current)) return false;
        const [next] = current.shelf.splice(index, 1);
        stowCurrent(current); current.egg = next;
        return true;
      }
      const id = choice.dataset.egg;
      const county = choice.dataset.county;
      if (county) {
        if (!current.travel.eggs.includes(county) || shelfFull(current)) return false;
        stowCurrent(current);
        const next = newEgg('county'); takeEgg(current, next, county); current.egg = next;
        return true;
      }
      if (!EGGS[id] || !canChooseEgg(current, id)) return false;
      const character = choice.dataset.character;
      if (current.egg.id !== id || (character && (current.egg.character || 'random') !== character)) {
        if (character && !current.gifts.eggs.some(g => giftMatch(g, id, character))) return false;
        stowCurrent(current);
        const next = newEgg(id);
        if (EGGS[id].stocked) takeEgg(current, next, null, character);
        current.egg = next;
      }
      return true;
    });
    state = latest;
    if (result) { $('egg-picker').close(); toast(shelved ? '換好了！剛才的蛋放在暫放架，進度都還在。' : '這顆蛋正等著你的照顧。'); }
    else { renderEggChoices(); $('egg-picker-feedback').textContent = '培育進度已更新，請再選一次。'; }
  } finally { busy = false; state = loadState(); renderAll(); }
});
$('cultivate').addEventListener('click', () => { const way = busy ? null : wayNow(); if (!way) void onEggTap(); else if (Date.now() > wayFrom) way.go(); });
$('side-cradles')?.addEventListener('click', event => {
  const b = event.target.closest('[data-side-shelf], [data-side-empty]'); if (!b || busy) return;
  // 點副架哪一格，就換那一格的蛋（湘 11/22）
  openSidePicker(Number(b.dataset.sideShelf ?? b.dataset.sideEmpty));
});
$('feed-all').addEventListener('click', () => void onFeedAll());
$('home-wishes').addEventListener('click', () => showView('wish'));
$('incubate-wishes').addEventListener('click', () => showView('wish'));
$('enter-incubator').addEventListener('click', () => showView('incubate'));
$('home-letter').addEventListener('click', openLetterBox);
$('open-residents').addEventListener('click', () => { renderResidents(); $('residents-feedback').textContent = ''; $('residents').showModal(); syncRoomActivity(); });
$('close-residents').addEventListener('click', () => $('residents').close());
$('residents-done').addEventListener('click', () => $('residents').close());
$('residents-current').addEventListener('click', event => {
  const slot = event.target.closest('[data-current]'); if (!slot) return;
  $('residents-list').querySelector(`[data-no="${slot.dataset.current}"]`)?.click();
});
$('residents-list').addEventListener('click', event => {
  const button = event.target.closest('button[data-no]');
  if (!button) return;
  const no = button.dataset.no;
  const latest = loadState();
  if (!CHARACTERS[no] || !latest.dex[no]) return;
  state = latest;
  let ids = residentsFor(state.dex);
  const why = awayReasons().get(no);
  if (ids.includes(no)) ids = ids.filter(id => id !== no);
  else if (why) { $('residents-feedback').textContent = `${CHARACTERS[no].name}${why}，回來之後才能入住喔。`; return; }
  else if (ids.length < ROOM_LIMIT) ids.push(no);
  else { $('residents-feedback').textContent = '首頁最多入住三位，先讓一位休息，再邀請她吧。'; return; }
  if (!saveResidents(ids)) { $('residents-feedback').textContent = '這次安排無法儲存，請再試一次。'; return; }
  $('residents-feedback').textContent = '';
  renderHome(); renderResidents(); tutorial.render();
  $('residents-list').querySelector(`[data-no="${no}"]`)?.focus({ preventScroll: true });
});
// 視窗打開、關掉都在這裡抓（12/23）：稱號小卡、巡邏寶箱這些臨時做的視窗，關掉就整張拿走，不會來說一聲，首頁會一直停著
new MutationObserver(syncRoomActivity).observe(document.body, { subtree: true, attributeFilter: ['open'] });
$('residents-auto').addEventListener('click', () => { const on = !autoSwapOn(); setAutoSwap(on); $('residents-auto').setAttribute('aria-checked', String(on)); });
$('back-home').addEventListener('click', () => showView('home'));
$('open-center').addEventListener('click', () => {
  $('function-center').showModal(); syncRoomActivity(); if (state.firstRun) showTip('you', $('nav'), 'before');
  void readyDex();
});
$('close-center').addEventListener('click', () => $('function-center').close());
$('function-center').addEventListener('click', (event) => { if (event.target === $('function-center')) { const r = event.target.getBoundingClientRect(); if (event.clientY < r.top || event.clientX < r.left || event.clientX > r.right) event.target.close(); } });
addEventListener('popstate', () => { const view = location.hash.slice(1); showView(VIEWS.includes(view) ? view : 'home', { replace: true }); });
addEventListener('storage', (event) => { if ([PRESENTER_KEY, ROOM_KEY, 'siang-collector:v1'].includes(event.key) && !busy && !photoBusy) { state = loadState(); eggView = null; renderAll(); } });
$('nav').addEventListener('click', (e) => {
  const item = e.target.closest('.nav__item');
  if (item && !item.disabled && item.dataset.view) showView(item.dataset.view);
});
$('fab-wish').addEventListener('click', () => showView('wish'));
// 點小恐龍：對話框收著就先打開；已經打開就照牠說的去做
$('guide').addEventListener('click', () => {
  if ($('bubble').classList.contains('is-open')) guideAction();
  else { alertDismissed = `${$('guide').dataset.mode}|${$('bubble-text').textContent}`; openBubble(); }
});
$('bubble').addEventListener('click', guideAction);
// 切到別的 App 或關螢幕時暫停角色
document.addEventListener('visibilitychange', () => {
  syncRoomActivity();
  if (!document.hidden) void syncFromCloud();
});
// 回到畫面時重新收信、收委託（加到主畫面的 App 切回來不會重新整理）；兩分鐘內不重複
let lastCloudSync = 0;
function syncFromCloud(force = false) {
  if (firstRun.quiet() || (!force && Date.now() - lastCloudSync < 2 * 60 * 1000)) return Promise.resolve(); // 新玩家的第一次：給大家的信等第二次打開再跳
  lastCloudSync = Date.now();
  return fetchBroadcast().catch(() => 0).then(() => fetchMail()).then(() => syncMissions()).then(() => syncPostcardReplies()).catch(() => {});
}
$('fab-letter').addEventListener('click', openLetterBox);
$('intro-ok').addEventListener('click', () => {
  if (firstTime(state)) { void firstRun.accept(); return; }
  void updateState(current => { current.seenIntro = true; if (!current.tutorial) startTutorial(current); }).then(transaction => { state = transaction.state; $('intro').close(); renderAll(); });
});
$('photo-ok').addEventListener('click', () => $('photo').close());
$('book-home').addEventListener('click', () => {
  showView('incubate');
  say('太棒了！拿到能量了，點蛋餵給它！', 'happy', 2400);
});
$('reveal-arrange').addEventListener('click', () => {
  $('reveal').close();
  showView('home');
  renderResidents(); $('residents-feedback').textContent = '選擇想留在首頁陪伴你的小湘，最多三位。';
  $('residents').showModal(); syncRoomActivity();
});
$('reveal-ok').addEventListener('click', () => {
  $('reveal').close();
  showView($('reveal').dataset.next);
  if ($('reveal').dataset.kind === 'gift') { $('reveal').dataset.kind = ''; return; } // 非酋小湘這類直接加入收藏的，不是蛋孵出來的
  const here = $('reveal').dataset.next === 'incubate';
  if (here && state.eggOffer) { setTimeout(() => { if (!$('egg-offer').open) toast('小恐龍找到三顆新蛋，點「選擇蛋」挑一顆吧！'); }, 120); return; } // 挑蛋的視窗自己打開了就不用再說
  toast(state.egg.warmth > 0 ? '暫放的蛋回到培養架上了，繼續加油！' : state.eggOffer ? '小恐龍找到三顆新蛋，到培育室挑一顆吧！' : (here ? '新的蛋放上培養架了。' : '新的蛋已送達培育室。'));
});
$('reset-btn').addEventListener('click', () => {
  state = resetState();
  try { localStorage.removeItem(ROOM_KEY); localStorage.removeItem(PRESENTER_KEY); } catch {}
  eggView = null;
  sayOverride = null;
  setPlayerName('');
  renderAll();
  showView('home');
  openIntro();
});
// 開場的信：附的能量用禮物格子排（跟湘寄給大家的信同一種）
function openIntro() { renderGiftChips($('intro-gift'), [{ type: 'energy', amount: LETTER_ENERGY }], false); firstRun.openLetter(); }

/* ---------- 探索：定位所在縣市，讓那裡的小湘出現 ---------- */
const firstHatchedNow = () => state.hatched > 0 || Boolean(state.dex['001']);

function renderExplore() {
  $('explore').hidden = !firstHatchedNow();
}

function showCountyCall({ county, result, error, weather }) {
  const img = $('county-img');
  const no = county && COUNTY_CHARACTER[county];
  const c = no && CHARACTERS[no];
  const owned = Boolean(c && state.dex[no]);
  const waiting = county && (state.travel.eggs.includes(county) || state.egg.county === county);
  img.hidden = !c;
  if (c) { img.className = `county-call__img${owned ? '' : ' is-locked'}`; loadWithFallback(img, characterSources(c.image)); img.alt = owned ? c.name : '還看不清楚的小湘'; }
  $('county-eyebrow').textContent = county ? `LOCAL SIGNAL · ${county}` : 'LOCAL SIGNAL';
  let title; let text; let note = '';
  if (error === 'denied') { title = '小湘感應不到你在哪裡'; text = '需要允許定位，才能知道你在哪個縣市。'; note = 'iPhone：設定 › 隱私權與安全性 › 定位服務，打開定位，並允許 Safari 網站（或這個遊戲）使用位置。\nAndroid：在 Chrome 網址列左邊的圖示 › 權限 › 位置，改成允許。'; }
  else if (error === 'unsupported') { title = '這個瀏覽器不能定位'; text = '換成 Safari 或 Chrome 打開遊戲，再按一次「探索附近」試試。'; }
  else if (error === 'data') { title = '地圖還沒載好'; text = '縣市地圖沒有下載成功，等網路穩一點再試一次。'; }
  else if (error) { title = '訊號有點微弱'; text = 'WiFi 和 GPS 都試過了，還是沒抓到。'; note = '可以這樣試試：\n・手機的定位服務要打開，iPhone 也要打開「精確位置」\n・連著 WiFi 抓不到時，先關掉 WiFi，用行動網路試一次\n・走到窗邊或室外，GPS 比較收得到'; }
  else if (!county) { title = '這裡還沒有小湘的訊號'; text = '臺灣 22 個縣市和綠島都有小湘，到別的地方再試試看吧。'; }
  else if (!c) { title = `${county}的訊號`; text = `${county}的小湘還在路上，之後再來找她吧！`; }
  else if (result?.egg) { title = `${c.name}想出現！`; text = c.line; note = `獲得一顆「縣市蛋 · ${county}」，到培育室的「選擇蛋」把它拿出來吧。`; }
  else if (result?.daily === 'county') { title = owned ? `${c.name}：又見面了！` : `${c.name}的蛋又出現了`; text = owned ? `「你又來${county}啦，這顆蛋送你，說不定會孵出新朋友喔。」` : '「快點把我孵出來嘛……」'; note = `今天的探索禮物：一顆「縣市蛋 · ${county}」，到「選擇蛋」把它拿出來吧。${owned ? '（已經有她了的話，孵出來會變成化石）' : ''}`; }
  else if (result?.daily === 'wish' || result?.daily === 'weather') { title = owned ? `${c.name}：又見面了！` : `${county}的訊號`; text = owned ? `「你又來${county}啦，我在路上撿到一顆蛋，給你！」` : '這附近好像有什麼東西在閃閃發光……'; note = `今天的探索禮物：一顆「${result.daily === 'wish' ? WISH_EGG : '天氣蛋'}」，到「選擇蛋」把它拿出來吧。`; }
  else if (owned) { title = `${c.name}：又見面了！`; text = `「你又來${county}啦，今天也一起走走吧。」${todayGift(state) ? '' : '明天再來探索，還會有一顆蛋喔。'}`; }
  else if (waiting) { title = `${c.name}還在蛋裡等你`; text = '「快點把我孵出來嘛……我已經準備好了！」'; }
  else { title = `${county}的訊號`; text = '這裡的小湘已經和你打過招呼了。'; }
  // 今天的禮物已經收過（常常是開遊戲時自動探索拿走的）：講清楚收過什麼，湘 11/23
  const gift = todayGift(state);
  if (!error && county && c && !result?.egg && !result?.daily && gift) note = `今天的探索禮物已經收過了\n${giftTime(gift) ? `${giftTime(gift)} ` : ''}${gift.auto ? '開遊戲時自動感應到' : '探索時收到'}\n一顆「${giftLabel(gift)}」，在「選擇蛋」裡\n明天再來，還會有一顆喔。`;
  if (result?.auto && result.daily) $('county-eyebrow').textContent = `打開遊戲時自動感應 · ${county}`;
  $('county-title').textContent = title;
  $('county-text').textContent = text;
  note = [note, weatherNote(weather)].filter(Boolean).join('\n');
  if (error) $('county-note').replaceChildren(...note.split('\n').map(line => Object.assign(document.createElement('span'), { className: line.startsWith('・') ? 'is-item' : '', textContent: line }))); // 提示一行一條，換行時縮排對齊
  else $('county-note').textContent = note;
  $('county-note').hidden = !note;
  $('county-note').classList.toggle('is-tips', Boolean(error));
  $('county-go').hidden = !(result?.egg || result?.daily || weather?.egg);
  $('county-note').classList.toggle('is-gift', Boolean(!error && (result?.daily || (gift && county && c))));
  $('county-retry').hidden = !error || error === 'unsupported';
  $('county-call').showModal(); syncRoomActivity();
}

// 查天氣（失敗就算了，不影響探索）；每天第一次感應到天氣送天氣蛋
async function checkWeather(pos) {
  let kind;
  try { kind = await fetchWeather(pos.lat, pos.lon); } catch { return null; }
  const transaction = await updateState(current => recordWeather(current, kind, todayKey()));
  state = transaction.state; renderAll();
  return transaction.result;
}
// 每日探索禮物（travel.gift）：今天收過什麼、幾點收的
let giftFlashUntil = 0; // 剛收到禮物時標籤亮 8 秒就收起，不擋畫面（湘 11/25 選 B）
const todayGift = (s) => (s.travel?.gift?.date === todayKey() ? s.travel.gift : null);
const giftLabel = (g) => (g.kind === 'county' ? `縣市蛋 · ${g.county}` : g.kind === 'wish' ? WISH_EGG : '天氣蛋');
const giftShort = (g) => (g.kind === 'county' ? '縣市蛋' : g.kind === 'wish' ? WISH_EGG : '天氣蛋');
function giftTime(g) { const d = new Date(g.at); if (!g.at || Number.isNaN(+d)) return ''; const h = d.getHours(); return `${h < 12 ? '上午' : '下午'} ${h % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')} `.trim(); }
const WEATHER_GIFT = { rain: '外面在下雨，雨裡撿到一顆「天氣蛋」！', thunder: '外面在打雷！雷聲裡滾來一顆「天氣蛋」！', hail: '外面下冰雹了！冰塊堆裡有一顆「天氣蛋」！', snow: '外面在下雪！雪地裡撿到一顆「天氣蛋」！', fog: '外面起霧了，霧裡撿到一顆「天氣蛋」！', windy: '外面風好大，一顆「天氣蛋」被吹到你腳邊！', clear: '今天是晴天，陽光下撿到一顆「天氣蛋」！', cloudy: '今天陰陰的，窗邊多了一顆「天氣蛋」。' };
const weatherNote = (w) => (w?.egg ? `${w.rainbow ? '雨停了，天空出現彩虹！' : ''}${WEATHER_GIFT[w.kind] || '撿到一顆「天氣蛋」！'}到「選擇蛋」把它拿出來吧。` : '');
function announceWeather(w) { if (w?.egg) toast(weatherNote(w)); }

async function explore({ silent = false } = {}) {
  if (exploring || !firstHatchedNow()) return;
  exploring = true;
  $('explore').disabled = true;
  $('explore-label').textContent = '感應中…'; $('explore-sub').textContent = '正在確認你在哪裡';
  try {
    let pos;
    try { pos = await currentPosition(); }
    catch (err) { if (!silent) showCountyCall({ error: err?.code === 1 ? 'denied' : err?.code === 'unsupported' ? 'unsupported' : 'failed' }); return; }
    let counties;
    try { counties = await loadCounties(); } catch { if (!silent) showCountyCall({ error: 'data' }); return; }
    const county = spotAt(pos.lon, pos.lat) || offshoreAt(pos.lon, pos.lat) || countyAt(counties, pos.lon, pos.lat);
    state = (await updateState(current => { if (current.bonus.explored !== todayKey()) current.bonus.total.explores += 1; current.bonus.explored = todayKey(); })).state;
    const weather = await checkWeather(pos);
    if (!county || !COUNTY_CHARACTER[county]) { if (!silent) showCountyCall({ county: county || null, weather }); else announceWeather(weather); return; } // 還沒有小湘的地方（例如金門）先不送蛋
    const transaction = await updateState(current => { const r = checkIn(current, county, todayKey()); if (silent && r.daily) { current.travel.gift.auto = true; r.auto = true; } return r; });
    if (transaction.result.daily) giftFlashUntil = Infinity; // 彈窗關掉後才開始算 8 秒
    state = transaction.state; renderAll();
    if (!silent || transaction.result.egg || transaction.result.daily) showCountyCall({ county, result: transaction.result, weather });
    else announceWeather(weather);
  } finally {
    exploring = false; $('explore').disabled = false; $('explore-label').textContent = '探索附近'; renderHome();
  }
}

const EXPLORE_INTRO_KEY = 'siang-collector:explore-intro:v1';
function startExplore() {
  let seen = false; try { seen = Boolean(localStorage.getItem(EXPLORE_INTRO_KEY)); } catch {}
  if (seen) { void explore(); return; }
  $('explore-intro').showModal(); syncRoomActivity();
}
$('explore').addEventListener('click', startExplore);
$('explore-intro-ok').addEventListener('click', () => { try { localStorage.setItem(EXPLORE_INTRO_KEY, '1'); } catch {} $('explore-intro').close(); void explore(); });
$('explore-intro-later').addEventListener('click', () => $('explore-intro').close());
$('explore-intro').addEventListener('close', syncRoomActivity);
$('county-ok').addEventListener('click', () => $('county-call').close());
$('county-call').addEventListener('close', () => { if (giftFlashUntil === Infinity) { giftFlashUntil = Date.now() + 8000; renderHome(); setTimeout(renderHome, 8100); } });
$('county-retry').addEventListener('click', () => { $('county-call').close(); void explore(); });
$('county-go').addEventListener('click', () => { $('county-call').close(); showView('incubate'); });
$('county-call').addEventListener('close', syncRoomActivity);

/* ---------- 長按小湘看她是誰（出門、討伐選人時） ---------- */
let pressTimer = null, pressShown = false;
function hidePressTip() { document.querySelector('.press-tip')?.remove(); }
function showPressTip(btn) {
  hidePressTip();
  const tip = document.createElement('div'); tip.className = 'press-tip'; tip.setAttribute('role', 'tooltip');
  if (btn.dataset.more) tip.append(Object.assign(document.createElement('b'), { textContent: '也吃過' }), Object.assign(document.createElement('span'), { className: 'press-tip__list', textContent: btn.dataset.more })); // 料理小書「+N」
  else {
    const c = CHARACTERS[btn.dataset.siang]; if (!c) return;
    if (btn.dataset.taste) tip.append(Object.assign(document.createElement('b'), { textContent: c.name }), Object.assign(document.createElement('span'), { textContent: `吃過，覺得 ${btn.dataset.taste}` })); // 料理小書吃過的小湘
    else {
      const p = battle.siangPower(state, c.no);
      const b = bondInfo(state, c.no, todayKey());
      tip.append(Object.assign(document.createElement('b'), { textContent: c.name }), Object.assign(document.createElement('span'), { textContent: `${c.rarity} · ${seriesText(c)} · 戰力 ${p.power} · ♥ Lv.${b.level}${p.stars ? ` · ★${p.stars}` : ''}` }));
      if (btn.classList.contains('train-tile')) tip.append(Object.assign(document.createElement('span'), { textContent: `特訓 Lv.${p.train}/${battle.MAX_TRAIN}` })); // 特訓格子多一行特訓等級
    }
  }
  const host = btn.closest('dialog') || document.body; host.append(tip);
  const r = btn.getBoundingClientRect(); const hr = host.getBoundingClientRect();
  const half = tip.offsetWidth / 2 + 8; // 不要超出畫面左右
  tip.style.left = `${Math.min(Math.max(half, r.left - hr.left + r.width / 2), hr.width - half)}px`;
  tip.style.top = `${r.top - hr.top + host.scrollTop - 6}px`;
  buzz(15);
}
const PRESS_SEL = '.errand-siang[data-siang], .cookbook-eater[data-siang], .cookbook-eater-more, .train-tile[data-siang]';
document.addEventListener('pointerdown', e => {
  if (!e.target.closest('.press-train')) closePressTrain();
  const btn = e.target.closest(PRESS_SEL); if (!btn) return;
  pressShown = false; clearTimeout(pressTimer);
  // 湘 12/14：討伐選隊長按 → 直接特訓她（不用記名字再去特訓找）
  const toTrain = btn.closest('#battle-siangs') && !btn.classList.contains('is-sealed');
  pressTimer = setTimeout(() => { pressShown = true; if (toTrain) pressToTrain(btn); else showPressTip(btn); }, 450);
}, { passive: true });
for (const type of ['pointerup', 'pointercancel', 'pointerleave', 'scroll']) document.addEventListener(type, () => { clearTimeout(pressTimer); if (pressShown) setTimeout(hidePressTip, 1600); }, { capture: true, passive: true });
// 長按完不要順便選到她
document.addEventListener('click', e => { if (pressShown && e.target.closest(PRESS_SEL)) { e.stopPropagation(); e.preventDefault(); pressShown = false; } }, true);
document.addEventListener('contextmenu', e => { if (e.target.closest(PRESS_SEL)) e.preventDefault(); });
// 討伐選隊長按去特訓（湘 12/14 選 B）：原地跳出特訓小卡，不離開關卡、選好的人留著
function closePressTrain() { document.querySelector('.press-train')?.remove(); }
function pressToTrain(btn) {
  const no = btn.dataset.siang; buzz(15);
  closePressTrain(); hidePressTip();
  const card = el('div', 'press-train'); card.setAttribute('role', 'dialog'); card.setAttribute('aria-label', `特訓${CHARACTERS[no].name}`);
  const host = btn.closest('dialog') || document.body; host.append(card);
  const paint = () => {
    const c = CHARACTERS[no]; const p = battle.siangPower(state, no); const cost = battle.trainCost(state, no);
    const top = el('div', 'press-train__top'); const info = el('div', 'press-train__info');
    info.append(el('b', null, c.name), el('span', null, `${c.rarity} · 戰力 ${p.power}${p.stars ? ` · ★${p.stars}` : ''}`));
    const lv = el('span', 'press-train__lv', `特訓 Lv.${p.train}/${battle.MAX_TRAIN} `); lv.append(trainPips(p.train)); info.append(lv);
    top.append(siangImg(no), info);
    const x = el('button', 'press-train__x', '×'); x.type = 'button'; x.setAttribute('aria-label', '關閉'); x.addEventListener('click', closePressTrain);
    const go = el('button', 'btn press-train__go', cost === null ? '已經特訓滿級' : `🛡️${cost} 特訓（+8%）`); go.type = 'button';
    go.disabled = cost === null || state.battle.badges < cost;
    go.addEventListener('click', async () => {
      const t = await updateState(current => battle.train(current, no)); state = t.state;
      $('battle-badges').textContent = state.battle.badges;
      if (typeof t.result === 'string') toast(t.result); else { buzz([15, 30, 15]); toast(`${c.name}特訓到 Lv.${t.result.level}！戰力 ${battle.siangPower(state, no).power}`); }
      if (battleEnemy) renderBattleStage(); paint();
    });
    const foot = el('small', 'press-train__foot', cost === null ? '' : state.battle.badges < cost ? `徽章 ${state.battle.badges}，還差 ${cost - state.battle.badges} 枚` : `徽章 ${state.battle.badges} 枚`);
    card.replaceChildren(x, top, go, foot);
  };
  paint();
  const r = btn.getBoundingClientRect(); const hr = host.getBoundingClientRect();
  const half = card.offsetWidth / 2 + 8;
  card.style.left = `${Math.min(Math.max(half, r.left - hr.left + r.width / 2), hr.width - half)}px`;
  const above = r.top - hr.top > card.offsetHeight + 16; // 上面放不下就放下面
  card.classList.toggle('is-below', !above);
  card.style.top = `${(above ? r.top - hr.top - 6 : r.bottom - hr.top + 6) + host.scrollTop}px`;
}
// 料理小書的頭像本來點了沒反應，輕點也顯示是誰
document.addEventListener('click', e => { const el = e.target.closest('.cookbook-eater[data-siang], .cookbook-eater-more'); if (!el || pressShown) return; showPressTip(el); setTimeout(hidePressTip, 1800); });
// 特訓格子：點頭像／名字（不是特訓鈕）也顯示是誰
document.addEventListener('click', e => { const el = e.target.closest('.train-tile[data-siang]'); if (!el || pressShown || e.target.closest('button')) return; showPressTip(el); setTimeout(hidePressTip, 2200); });

/* ---------- 外出合照 ---------- */
const photoBooth = latePart('./photo-booth.js', (m) => m.createPhotoBooth({ dialog: $('photo-dialog'), getState: () => state, onTaken: no => {
  void updateState(current => { current.player.stats.photos = (current.player.stats.photos || 0) + 1; noteTogether(current, [no], { k: 'photo' }, todayKey()); return gainBond(current, no, 'photo', todayKey()); }).then(t => {
    state = t.state; const bond = t.result;
    if (bond.added) toast(`和${CHARACTERS[no].name}拍了合照！♡+${bond.added}`);
    if (bond.up.length) queueBondUps([{ no, up: bond.up }]);
  });
} }));
$('open-photo').addEventListener('click', () => { $('function-center').close(); void usePart(photoBooth, (booth) => booth.open()); });
$('dex-photo').addEventListener('click', () => { const no = $('dex-photo').dataset.no; $('dex-detail').close(); void usePart(photoBooth, (booth) => booth.open(no)); });
$('dex-ribbon').addEventListener('click', async () => {
  if (!state.dex[ribbon.RIBBON_NO]) {
    const t = await updateState(current => ribbon.grantCard(current)); state = t.state;
    $('dex-detail').close(); if (t.result) showRibbonCard(); else renderAll();
    return;
  }
  $('dex-detail').close(); ribbonTable.open();
});
$('dex-story-anim').addEventListener('click', async () => { $('dex-detail').close(); if ($('dex-story-anim').dataset.no === '100') { epilogue.play(SIANG_100_THEATER); return; } if ($('dex-story-anim').dataset.no === 'CH-019') { epilogue.play(XU_CARD_THEATER); return; } const t = await introText.load().catch(() => null); if (t) await playTaiwanStory({ text: t.INTROS[TAIWAN_NO] }); else toast('故事沒有載到，等網路穩一點再試一次。'); openDexDetail(TAIWAN_NO); });

/* ---------- 焦點框：手指點不畫、鍵盤才畫 ---------- */
document.addEventListener('pointerdown', () => { document.documentElement.dataset.input = 'pointer'; }, { capture: true, passive: true });
document.addEventListener('keydown', (e) => { if (e.key === 'Tab') document.documentElement.dataset.input = 'keyboard'; }, { capture: true });

/* ---------- 開發團隊系列 ---------- */
let devteamBusy = false;
const DEVTEAM_GIFT = {
  '086': '有人抱著畫板敲門，留下一顆沾著顏料的蛋就跑了……「再畫一隻就好！」',
  '087': '門口出現一顆頭頂著小鴨的蛋，旁邊貼著便利貼：「這個也要做嗎？！」',
  '088': '一顆閃閃發光的蛋從天而降：「欸欸欸！我又想到一個！」',
};
// 非酋三部曲：重複次數達標就自動加入收藏，用相遇畫面介紹她（不在其他視窗開著的時候跳）
let unluckyBusy = false;
function checkUnlucky() {
  if (unluckyBusy || !state.seenIntro || !unluckyDue(state).length || popupBusy()) return;
  unluckyBusy = true;
  void updateState(current => grantUnlucky(current)).then(t => {
    state = t.state; unluckyBusy = false;
    if (!t.result) return;
    const c = CHARACTERS[t.result];
    showReveal(c, false);
    $('reveal-en').textContent = c.newNeed ? 'LUCKY STAR' : 'UNLUCKY BUT HOPEFUL';
    $('reveal-greeting').textContent = UNLUCKY_SCENES[c.no];
    $('reveal').dataset.kind = 'gift';
    welcomeResident(c.no, state.dex); renderAll();
  }, () => { unluckyBusy = false; });
}
// 徐汀云生日（12/3）：打開遊戲收到他的生日信（附化石）；生日當天登入送稱號
let xuBdayBusy = false;
function checkXuBirthday() {
  if (navigator.webdriver && !window.__testXuBday) return; // 自動化測試不送（不然其他測試的紙條數會多一封）
  if (xuBdayBusy || popupBusy() || !(xuBday.letterDue(state) || xuBday.titleDue(state))) return;
  xuBdayBusy = true;
  void updateState(current => xuBday.checkIn(current)).then(t => {
    state = t.state; xuBdayBusy = false; const r = t.result || {};
    if (!r.letter && !r.title) return;
    renderAll();
    toast(r.letter && r.title ? '徐汀云寄來一封生日信，還收到稱號「第一百零一個問題」！到首頁的紙條看看吧。' : r.letter ? '徐汀云寄來一封生日信！到首頁的紙條看看吧。' : '今天是徐汀云生日，收到稱號「第一百零一個問題」！');
  }, () => { xuBdayBusy = false; });
}
// ㄊㄧ生日（12/16）：活動期間打開遊戲收到小湘的紙條（介紹活動）＋12/16 當天登入送稱號「本日壽星」
let tiBdayBusy = false;
function checkTiBirthday() {
  if (navigator.webdriver && !window.__testTiBday) return;
  if (tiBdayBusy || popupBusy() || !(tiBday.letterDue(state) || tiBday.titleDue(state) || tiBday.tiLetterDue(state))) return;
  tiBdayBusy = true;
  void updateState(current => tiBday.checkIn(current)).then(t => {
    state = t.state; tiBdayBusy = false; const r = t.result || {};
    if (!r.letter && !r.ti && !r.title) return;
    renderAll();
    if (r.ti && !r.letter) { toast(`ㄊㄧ寄來一封信：續約申請書，他核准了。到首頁的紙條看看吧。${r.title ? `（也收到稱號「${tiBday.TITLE_NAME}」）` : ''}`); return; }
    const who = r.letter && r.ti ? '小湘和ㄊㄧ各寄來一封信' : '小湘寄來一張紙條';
    toast(r.letter ? `${who}：今天是ㄊㄧ生日${r.title ? `，還收到稱號「${tiBday.TITLE_NAME}」` : ''}！到首頁的紙條看看吧。` : `今天是ㄊㄧ生日，收到稱號「${tiBday.TITLE_NAME}」！`);
  }, () => { tiBdayBusy = false; });
}
// 世界愛滋日：活動期間打開遊戲，紅絲帶・小湘直接加入收藏（不必孵化、不必抽卡）
let ribbonBusy = false;
function checkRibbonCard() {
  if (navigator.webdriver && !window.__testRibbon) return; // 自動化測試不跳（12/1：活動期間其他測試的點擊會被這張卡擋住）
  if (ribbonBusy || !ribbon.cardDue(state) || popupBusy()) return;
  ribbonBusy = true;
  void updateState(current => ribbon.cardDue(current) && ribbon.grantCard(current)).then(t => {
    state = t.state; ribbonBusy = false;
    if (t.result) showRibbonCard();
  }, () => { ribbonBusy = false; });
}
function showRibbonCard() {
  const c = CHARACTERS[ribbon.RIBBON_NO];
  showReveal(c, false);
  $('reveal-en').textContent = 'WORLD AIDS DAY';
  $('reveal-greeting').textContent = ribbon.CARD_GREETING;
  $('reveal').dataset.kind = 'gift';
  welcomeResident(c.no, state.dex); renderAll();
}
setInterval(() => { if (state.seenIntro) { checkRibbonCard(); checkXuBirthday(); checkTiBirthday(); } }, 4000); // 「有什麼新東西」之類的視窗關掉後也會補送
const ribbonTable = ribbon.initRibbonTable({
  getState: () => state,
  commit: async (fn) => { const t = await updateState(fn); state = t.state; renderAll(); return t; },
  onClose: () => syncRoomActivity(),
  onTheater: () => epilogue.play(RIBBON_THEATER),
});
$('chapter-epilogue').addEventListener('epilogue-end', async (e) => {
  if (e.detail?.chapter !== 'ribbon-day' || state.ribbon?.cg) return;
  const t = await updateState(current => ribbon.grantCg(current)); state = t.state; renderAll(); // 收進特別插畫的提示：setupDoneFx 那段比對存檔後會跳
});
function checkDevteam() {
  if (devteamBusy || !state.seenIntro) return;
  const ctx = { residents: residentsFor(state.dex), today: todayKey() };
  const due = devteam.devteamDue(state, ctx), ev = devteam.eventDue(state, ctx) && !popupBusy();
  if (!due && !ev) return;
  devteamBusy = true;
  void updateState(current => ({ tick: due ? devteam.tickDevteam(current, ctx) : { eggs: [], day: null }, show: ev ? devteam.rollEvent(current, ctx.today) : false })).then(t => {
    state = t.state; devteamBusy = false; renderAll();
    const { tick, show } = t.result;
    if (tick.eggs.length) { toast(`${DEVTEAM_GIFT[tick.eggs[0]]}到「選擇蛋」看看吧。`); say('好像有什麼特別的東西送來了！', 'cheer', 3500); }
    else if (tick.day) say(`加班皮寶和崩潰德寶好像在偷偷開會……（${tick.day} / ${devteam.NEED.days}）`, 'happy', 4500);
    if (show) showDevteamEvent();
  }, () => { devteamBusy = false; });
}
function showDevteamEvent() {
  const list = $('devteam-event-lines'); list.replaceChildren(); let i = 0;
  // 湘 11/30：每多一句就把台詞區捲到最底，最新那句一定看得到
  const toBottom = () => requestAnimationFrame(() => list.scrollTo({ top: list.scrollHeight, behavior: reducedMotion() ? 'auto' : 'smooth' }));
  const next = () => {
    if (i < DEVTEAM_EVENT.lines.length) {
      const [who, text] = DEVTEAM_EVENT.lines[i++];
      const p = document.createElement('p'); p.className = who === '系統' ? 'devteam-line is-system' : 'devteam-line';
      if (who !== '系統') p.append(Object.assign(document.createElement('b'), { textContent: who }));
      p.append(document.createTextNode(text)); list.append(p); toBottom();
      $('devteam-event-next').textContent = i < DEVTEAM_EVENT.lines.length ? '繼續 ›' : '……然後呢？';
    } else if (i === DEVTEAM_EVENT.lines.length) {
      i++; list.append(Object.assign(document.createElement('p'), { className: 'devteam-caption', textContent: DEVTEAM_EVENT.caption })); toBottom();
      $('devteam-event-next').textContent = '關掉，讓她們睡覺';
    } else $('devteam-event').close();
  };
  $('devteam-event-next').onclick = next;
  $('devteam-event-close').onclick = () => $('devteam-event').close();
  $('devteam-event').showModal(); next();
}

/* ---------- 隱藏配方：研究室調配（js/lab.js，湘 11/19：放在研究室才有調配的感覺，不再是一起入住首頁） ---------- */
let recipeBusy = false;
function checkRecipes() {
  if (recipeBusy || !state.seenIntro || !lab.anyReady(state)) return;
  recipeBusy = true;
  void updateState(current => lab.finishBrews(current)).then(t => {
    state = t.state; recipeBusy = false; renderAll();
    const done = t.result || [];
    if (done.length) void showLabDone(done);
  }).catch(() => { recipeBusy = false; });
}
// 調配完成演出（湘 11/27）：存檔已經寫好，演出只是畫面；兩格同時完成就一組一組播，最後再提示
async function showLabDone(done) {
  for (const r of done) {
    const members = r.members.map(no => ({ name: CHARACTERS[no].name, image: characterSources(CHARACTERS[no].image)[0] }));
    try { buzz([15, 30, 60]); await playLabFx({ members, title: r.note?.title || CHARACTERS[r.target]?.name || '', poem: r.note?.poem, secret: Boolean(r.secret), fast: reducedMotion() }); } catch { /* 演出失敗也要看到提示 */ }
  }
  const names = done.map(r => r.members.map(no => CHARACTERS[no].name).join('和')).join('、');
  toast(`🧪 ${names}在研究室調配完成！收到${done.length > 1 ? ` ${done.length} 顆` : '一顆'}紀念蛋，到「選擇蛋」看看吧。`);
  say('研究室那邊傳來好香的味道……好像有新的蛋！', 'happy', 5200);
}
setInterval(() => { if (!document.hidden) checkRecipes(); }, 60 * 1000);

/* ---------- 每週賓果 ---------- */
function renderBingoBadge() {
  const n = bingoReady(state);
  $('bingo-badge').hidden = !n; $('bingo-badge').textContent = n;
}
function openBingo() {
  if (state.bingo.week !== ensureBingo(structuredClone(state)).week) { void updateState(current => { ensureBingo(current); }).then(t => { state = t.state; openBingo(); }); return; }
  const st = bingoStatus(state);
  const lineCells = new Set(st.lines.filter(l => l.done).flatMap(l => l.cells));
  $('bingo-grid').replaceChildren(...st.cells.map((c, i) => {
    const cell = document.createElement('div'); cell.className = `bingo-cell${c.done ? ' is-done' : ''}${lineCells.has(i) ? ' is-line' : ''}`;
    const text = document.createElement('span'); text.textContent = c.text;
    const prog = document.createElement('small'); prog.textContent = c.done ? '✓' : `${c.value} / ${c.goal}`;
    cell.append(text, prog); return cell;
  }));
  const lines = st.lines.filter(l => l.done).length;
  const ready = bingoReady(state);
  const end = new Date(state.bingo.week + 'T00:00:00'); end.setDate(end.getDate() + 6);
  $('bingo-week').textContent = `${state.bingo.week.slice(5).replace('-', '/')} – ${end.getMonth() + 1}/${end.getDate()} · 已連成 ${lines} 條線`;
  $('bingo-claim').hidden = !ready;
  $('bingo-claim').textContent = `領取獎勵（${ready}）`;
  if (!$('bingo-dialog').open) { $('bingo-dialog').showModal(); syncRoomActivity(); }
}
$('open-bingo').addEventListener('click', () => { $('function-center').close(); openBingo(); });

/* ---------- 月簽到（湘 11/20） ---------- */
function renderCheckin() {
  const now = new Date(); const c = state.checkin?.month ? state.checkin : ensureCheckin({ ...state });
  const signed = new Set(state.checkin?.month === c.month ? c.days : []); const total = daysInMonth(now);
  const first = new Date(now.getFullYear(), now.getMonth(), 1).getDay();
  const count = signed.size; const next = CHECKIN_REWARDS.find(r => count < r.days);
  $('checkin-title').textContent = `${now.getMonth() + 1} 月簽到`;
  $('checkin-intro').textContent = `這個月已經簽到 ${count} 天${next ? `，再 ${next.days - count} 天可以拿「${next.label}」` : '，獎勵全部拿到了！'}。每個月 1 號重新開始，漏掉的日子不能補簽喔。`;
  const cells = [];
  for (let i = 0; i < first; i++) cells.push(mkEl('span', 'checkin-day is-blank'));
  for (let d = 1; d <= total; d++) {
    const cell = mkEl('span', `checkin-day${signed.has(d) ? ' is-signed' : ''}${d === now.getDate() ? ' is-today' : ''}${d < now.getDate() && !signed.has(d) ? ' is-missed' : ''}`);
    cell.append(mkEl('b', '', String(d)), mkEl('i', '', signed.has(d) ? '✓' : ''));
    cells.push(cell);
  }
  $('checkin-grid').replaceChildren(...cells);
  $('checkin-rewards').replaceChildren(...CHECKIN_REWARDS.map(r => {
    const got = state.checkin?.claimed?.includes(r.days); const box = mkEl('div', `checkin-reward${got ? ' is-got' : ''}${r.egg ? ' is-egg' : ''}`);
    const [main, note] = r.label.replace('）', '').split('（'); // 「星光蛋（SR 以上）」在 360px 會擠成四行，括號裡的拆成小字
    box.append(mkEl('b', '', `${r.days} 天`), mkEl('span', '', main), ...(note ? [mkEl('small', 'checkin-reward__note', note)] : []), mkEl('small', '', got ? '✓ 已領取' : `${Math.min(count, r.days)} / ${r.days}`));
    return box;
  }));
  const done = checkedToday(state, now);
  $('checkin-sign').disabled = done; $('checkin-sign').textContent = done ? '今天簽過了 ✓' : '簽到';
  $('checkin-badge').hidden = done;
}
function openCheckin() { $('checkin-status').textContent = ''; renderCheckin(); $('checkin-dialog').showModal(); syncRoomActivity(); }
$('open-checkin').addEventListener('click', () => { $('function-center').close(); openCheckin(); });
$('close-checkin').addEventListener('click', () => $('checkin-dialog').close());
$('checkin-dialog').addEventListener('close', syncRoomActivity);
$('checkin-sign').addEventListener('click', async () => {
  $('checkin-sign').disabled = true;
  const t = await updateState(current => monthlyCheckIn(current));
  state = t.state; renderAll();
  if (t.result) {
    const egg = t.result.rewards.find(r => r.egg);
    $('checkin-status').textContent = t.result.rewards.length ? `簽到成功！累積 ${t.result.count} 天，拿到${t.result.rewards.map(r => r.label).join('、')}${egg ? '，到「選擇蛋」把星光蛋拿出來吧！' : '！'}` : `簽到成功！這個月第 ${t.result.count} 天。`;
    buzz([10, 30, 10]); if (t.result.rewards.length) say(egg ? '一整個月都有來找我！這顆星光蛋送你♡' : '簽到獎勵送到囉！', 'cheer', 3500);
  }
  renderCheckin();
});
$('close-bingo').addEventListener('click', () => $('bingo-dialog').close());
$('bingo-dialog').addEventListener('close', syncRoomActivity);
$('bingo-claim').addEventListener('click', async () => {
  $('bingo-claim').disabled = true;
  const t = await updateState(current => claimBingo(current));
  state = t.state; renderAll(); $('bingo-claim').disabled = false;
  const got = [t.result.wishEgg && `${t.result.wishEgg} 顆${WISH_EGG}`, t.result.energy && `${t.result.energy} 能量`].filter(Boolean).join('、');
  if (got) { restart($('chip-energy'), 'is-bump'); toast(`賓果！獲得 ${got}`); }
  openBingo();
});

/* ---------- 成就 ---------- */
const ACH_NOTIFIED = 'siang-collector:achievements-notified:v1';
const achTold = new Set(); let achWaiting = []; // 這次開遊戲排過的成就／卡片還沒跳出來的。真的跳出來才記進 ACH_NOTIFIED，排隊時關掉遊戲下次還會提醒
const achSeen = () => { try { const l = JSON.parse(localStorage.getItem(ACH_NOTIFIED) || '[]'); return Array.isArray(l) ? l : []; } catch { return []; } };
function renderAchievementBadge() {
  const list = achievementStatus(state, CHARACTERS);
  const ready = list.filter(a => a.done && !a.claimed).length;
  $('achievement-badge').hidden = !ready; $('achievement-badge').textContent = ready;
  const seen = achSeen();
  const fresh = list.filter(a => a.done && !a.claimed && !seen.includes(a.id) && !achTold.has(a.id));
  if (fresh.length && state.seenIntro && !firstRun.quiet() && guide.isUnlocked(state, 'achievements')) {
    if (!achWaiting.length) showDone({ kind: 'ach', fill: achCard, go: openAchievements }, 'b'); // 已經有一張在排隊就併進那張
    for (const a of fresh) { achTold.add(a.id); achWaiting.push(a.id); }
  }
}
// 完成時刻（湘 12/6 選 B 蓋章）：輪到它跳出來時才寫內容，一次達成好幾個、排隊時陸續達成的都合成一張；等待時已經領走的不再提醒
function achCard() {
  const got = achievementStatus(state, CHARACTERS).filter(a => achWaiting.includes(a.id) && a.done && !a.claimed); achWaiting = [];
  if (!got.length) return null;
  try { localStorage.setItem(ACH_NOTIFIED, JSON.stringify([...new Set([...achSeen(), ...got.map(a => a.id)])])); } catch {}
  return got.length > 1 ? { title: `達成 ${got.length} 個成就`, sub: got.slice(0, 3).map(a => `「${a.title}」`).join('') + (got.length > 3 ? '…' : '') }
    : { title: `達成成就「${got[0].title}」`, sub: '到研究者手記的「成就」領取獎勵' };
}
function achievementTile(a) {
  const tile = document.createElement('button'); tile.type = 'button';
  const ready = a.done && !a.claimed;
  tile.className = `ach-tile${a.claimed ? ' is-claimed' : ''}${ready ? ' is-ready' : ''}${!a.done ? ' is-locked' : ''}`;
  tile.dataset.ach = a.id;
  const icon = document.createElement('span'); icon.className = 'ach-tile__icon'; icon.textContent = a.claimed ? '🏆' : ready ? '🎁' : a.secret ? '❔' : '🔒';
  const title = document.createElement('b'); title.textContent = a.secret && !a.done ? '？？？' : a.title;
  const bar = document.createElement('span'); bar.className = 'ach__bar'; const fill = document.createElement('i'); fill.style.width = `${Math.round(100 * a.value / a.goal)}%`; bar.append(fill);
  const foot = document.createElement('small'); foot.textContent = ready ? `領取 +${a.reward}` : a.claimed ? '已領取' : a.secret ? '隱藏' : `${a.value}/${a.goal}`;
  tile.append(icon, title);
  if (!(a.secret && !a.done)) tile.append(el('span', 'ach-tile__hint', a.secret ? a.reveal : a.hint));
  tile.append(bar, foot);
  return tile;
}
// 說明直接展開在被點那格的那一排下面（湘 12/13 選 C；原本在視窗最上面，格子在下面要往上滑才看得到）
// 12/14 湘選 B：格子上直接寫條件；點開的說明也寫出獎勵、送的稱號和戴著的效果
function achTitleOf(a) {
  const t = titles.ownedTitles(state).find(x => x.key === `ach:${a.id}`);
  return t ? { name: t.name, buff: titles.buffOf(t.key, t.group) } : null;
}
function achInfoNodes(a) {
  const hidden = a.secret && !a.done;
  const out = [el('b', 'ach-info__head', hidden ? '？？？' : a.title)];
  const row = (k, v, cls) => { const r = el('span', `ach-info__row${cls ? ` ${cls}` : ''}`); r.append(el('i', null, k), el('span', null, v)); return r; };
  out.push(row(a.done ? '達成原因' : '達成條件', hidden ? '隱藏成就，達成後才知道' : a.secret ? a.reveal : a.hint));
  if (!a.done) out.push(row('目前進度', hidden ? '?' : `${a.value} / ${a.goal}`));
  const t = achTitleOf(a);
  out.push(row('獎勵', `+${a.reward} 能量${t && !hidden ? `＋稱號「${t.name}」` : ''}${a.claimed ? '（已領取）' : ''}`));
  if (t && !hidden) out.push(row('戴著效果', t.buff ? t.buff.text : '純紀念，沒有加成', 'is-buff'));
  return out;
}
function showAchievementInfo(a, tile) {
  const info = $('achievement-info');
  if (!info.hidden && info.dataset.ach === a.id) { hideAchievementInfo(); return; }
  info.hidden = false; info.dataset.ach = a.id;
  info.replaceChildren(...achInfoNodes(a));
  const grid = tile?.closest('.ach-grid');
  if (!grid) return;
  const tiles = [...grid.querySelectorAll('.ach-tile')];
  const cols = Math.max(1, getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length);
  const i = tiles.indexOf(tile);
  tiles[Math.min(tiles.length - 1, i - i % cols + cols - 1)].after(info);
  grid.querySelectorAll('.ach-tile.is-picked').forEach(t => t.classList.remove('is-picked'));
  tile.classList.add('is-picked');
  info.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}
function hideAchievementInfo() {
  const info = $('achievement-info');
  info.hidden = true; delete info.dataset.ach;
  document.querySelectorAll('#achievement-list .ach-tile.is-picked').forEach(t => t.classList.remove('is-picked'));
  $('achievement-list').before(info);
}
function openAchievements() {
  const list = achievementStatus(state, CHARACTERS);
  const done = list.filter(a => a.done).length;
  const ready = list.filter(a => a.done && !a.claimed);
  $('achievement-summary').textContent = `已達成 ${done} / ${list.length}${ready.length ? ` · ${ready.length} 個待領取` : ''}`;
  const section = (title, items) => {
    const sec = document.createElement('section'); sec.className = 'ach-group';
    const h = document.createElement('h3'); h.textContent = title;
    const grid = document.createElement('div'); grid.className = 'ach-grid'; grid.append(...items.map(achievementTile));
    sec.append(h, grid); return sec;
  };
  const groups = ACHIEVEMENT_GROUPS.map(group => {
    const items = list.filter(a => a.group === group && !(a.done && !a.claimed));
    const all = list.filter(a => a.group === group);
    return items.length ? section(`${group} · ${all.filter(a => a.done).length}/${all.length}`, items) : null;
  }).filter(Boolean);
  hideAchievementInfo();
  $('achievement-list').replaceChildren(...(ready.length ? [section('🎁 待領取', ready)] : []), ...groups);
  if (!$('achievement-dialog').open) { $('achievement-dialog').showModal(); syncRoomActivity(); }
}
$('achievement-list').addEventListener('click', async event => {
  const tile = event.target.closest('[data-ach]');
  if (!tile) return;
  const a = achievementStatus(state, CHARACTERS).find(x => x.id === tile.dataset.ach);
  if (!a) return;
  if (!(a.done && !a.claimed)) { showAchievementInfo(a, tile); if (a.claimed && a.story) showAchievementStory(a); return; }
  tile.disabled = true;
  const t = await updateState(current => claimAchievement(current, a.id, CHARACTERS));
  state = t.state; renderAll();
  const tt = achTitleOf(a);
  if (t.result) { restart($('chip-energy'), 'is-bump'); toast(`🏆 ${a.title} · +${t.result} 能量${tt ? `｜獲得稱號「${tt.name}」${tt.buff ? `（戴著：${tt.buff.text}）` : ''}` : ''}`); }
  openAchievements();
  if (t.result && a.story) showAchievementStory(a);
});
$('open-achievements').addEventListener('click', () => { $('function-center').close(); openAchievements(); });
$('close-achievements').addEventListener('click', () => $('achievement-dialog').close());
$('achievement-dialog').addEventListener('close', syncRoomActivity);

/* ---------- 紀念蛋：節日、生日、走遍臺灣 ---------- */
let keepsakeBusy = false;
function pendingKeepsakes(current) {
  const got = current.gifts?.keepsakes || [];
  const quiet = navigator.webdriver && !window.__testHoliday; // 自動化測試不送節日蛋（日期一到，別的測試的蛋會多一顆）；要測節日的自己打開
  const list = (quiet ? [] : activeHolidays()).filter(h => !got.includes(h.key)).map(h => ({ key: h.key, no: h.no, message: h.id === 'birthday' ? '今天是小湘的生日！收到一顆紀念蛋，只有今天才有喔。' : `${h.name}快樂！收到一顆${h.name}的紀念蛋。` }));
  if (!quiet) for (const e of activeEvents()) if (!got.includes(e.key)) list.push({ key: e.key, no: e.no, message: `${e.name}！收到一顆紀念蛋，裡面是${CHARACTERS[e.no].name}。` });
  const counties = Object.values(CHARACTERS).filter(c => c.county && MAIN_ISLAND.has(c.county));
  if (!got.includes('taiwan') && !current.dex[TAIWAN_NO] && counties.every(c => current.dex[c.no])) list.push({ key: 'taiwan', no: TAIWAN_NO, message: '你走遍了整個臺灣！收到一顆紀念蛋，裡面是台灣小湘。' });
  return list;
}
function grantKeepsakes() {
  if (keepsakeBusy || !state.seenIntro || firstRun.quiet() || firstRun.holding() || !pendingKeepsakes(state).length) return; // 新玩家的節日蛋等第二次打開、收完伴手禮再送
  keepsakeBusy = true;
  void updateState(current => {
    const list = pendingKeepsakes(current);
    for (const k of list) { current.gifts.eggs.push({ egg: 'keepsake', character: k.no, from: k.key, at: new Date().toISOString() }); current.gifts.keepsakes.push(k.key); }
    return list;
  }).then(t => {
    state = t.state; keepsakeBusy = false; renderAll();
    if (t.result.length) { toast(`${t.result[0].message}${state.hatched > 0 || state.dex['001'] ? '到「選擇蛋」把它拿出來吧。' : '先孵出第一位小湘，之後就能到「選擇蛋」把它拿出來。'}`); say('有特別的禮物送到了！', 'cheer', 3000); }
  });
}

// 創始之蛋上線禮（湘 1/2 改版）：每份存檔送一次 FOUNDER_START 顆；新玩家孵出第一位之後才送
let founderBusy = false;
function grantFounder() {
  if (navigator.webdriver && !window.__testHoliday) return; // 自動化測試不送（跟節日蛋一樣，新蛋視窗會擋住別的測試）；要測的自己打開
  const due = (s) => EGG_REVAMP && FOUNDER_START > 0 && (s.hatched > 0 || Boolean(s.dex['001'])) && !s.gifts?.keepsakes?.includes('founder-start');
  if (founderBusy || !state.seenIntro || firstRun.quiet() || firstRun.holding() || !due(state)) return;
  founderBusy = true;
  void updateState(current => {
    if (!due(current)) return false;
    for (let i = 0; i < FOUNDER_START; i += 1) current.gifts.eggs.push({ egg: 'founder', from: 'founder-start', at: new Date().toISOString() });
    current.gifts.keepsakes.push('founder-start'); return true;
  }).then(t => { state = t.state; founderBusy = false; if (t.result) renderAll(); });
}

/* ---------- 投票日提醒（湘 11/20）：當天第一次打開遊戲跳一次，公民小湘提醒 ---------- */
function voteDayDue(s, now = new Date()) {
  const d = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  return VOTE_DAYS.find(v => v.date === d && !(s.notices || []).includes(v.key)) || null;
}
function showVoteDay() {
  if (navigator.webdriver && !window.__testVoteDay) return; // 自動化測試不跳
  const v = voteDayDue(state); if (!v || $('vote-day').open) return;
  if (!state.seenIntro || popupBusy()) return; // 有別的視窗開著，等下一輪再看
  loadWithFallback($('vote-day-img'), characterSources(CHARACTERS[v.no].image));
  $('vote-day-text').textContent = '你去投票了嗎？還沒的話記得要去喔♡ 投票到下午 4 點，記得帶身分證、印章和投票通知單！';
  $('vote-day-note').textContent = '有投票資格的人才需要喔。投票所在哪裡，可以到中選會網站查詢。要投給誰，由你自己決定。';
  $('vote-day').dataset.key = v.key;
  $('vote-day').showModal();
}
async function markVoteDay() {
  const key = $('vote-day').dataset.key; if (!key) return;
  $('vote-day').dataset.key = '';
  const t = await updateState(current => { current.notices = [...new Set([...(current.notices || []), key])]; });
  state = t.state;
}
$('vote-day-ok').addEventListener('click', () => $('vote-day').close());
$('vote-day').addEventListener('close', () => void markVoteDay());
setTimeout(() => showVoteDay(), 2500);
setInterval(() => showVoteDay(), 4000); // 別的視窗開很久、或過了午夜才到投票日，也還是會跳

/* ---------- 圖鑑：小湘介紹 ---------- */
function howToGet(c) {
  if (c.no === '001') return '從小湘本源蛋孵出';
  if (c.county) return `到${c.county}探索，或派居民遠行，收到縣市蛋後孵出`;
  if (c.no === TAIWAN_NO) return '集滿 19 位縣市小湘時收到紀念蛋';
  const sideLine = Object.values(side.SIDE_LINES).find(l => l.resident === c.no);
  if (sideLine) return `討伐「支線」的「${sideLine.name}」五關全部打贏、五件信物收齊時收到紀念蛋${sideLine.retired ? '（支線限定，活動已結束）' : '（支線每週換一條，輪到的那週才能打）'}`;
  if (c.no === battle.WORKDAY_RESIDENT) return '主線第五章「沒有下班的國度」五關全部打贏、五件信物收齊時收到紀念蛋';
  if (Object.values(tiBday.REWARD_NOS).includes(c.no)) return `ㄊㄧ生日特別篇《本日壽星，依法不得上班》限定${tiBday.bdayOn() ? '：在首頁的公文裡走到結局就能遇見' : '（12/16～12/19，今年的活動已結束）'}`;
  const ev = EVENTS.find(x => x.no === c.no);
  if (ev) return `${ev.when} 打開遊戲收到紀念蛋；${CHARACTERS[c.no].poolFrom ? `${CHARACTERS[c.no].poolFrom.slice(5).replace('-', '/')} 起普通蛋也孵得到` : ''}`;
  const h = HOLIDAYS.find(x => x.no === c.no);
  if (h) return h.window ? `${h.name}（${h.when}）前後 3 天打開遊戲，收到紀念蛋` : `只在小湘生日（${h.when}）收到紀念蛋`;
  if (c.series === 'studio' && state.dex[c.no]) { const eggs = Object.values(EGGS).filter(e => !e.mix && activePool(e, new Date(), state.dex)?.[c.no]).map(e => e.name); return `頁邊江湖隱藏收藏（墨痕江湖活動限定）${eggs.length ? `；已經加入收藏，現在${eggs.join('、')}也孵得到` : ''}`; } // 湘 11/26：拿到就進蛋池
  if (c.series === 'studio' && events.EVENT_DEFS.mo.retired && (c.no !== studio.CHIEF || !(state.dex[studio.PIBAO] && state.dex[studio.DEBAO]))) return `異世活動「墨痕江湖」限定（活動已結束）：${c.no === studio.CHIEF ? '要有當時藏起來的兩位，才能在研究室調配出來' : '當時藏在活動裡的隱藏收藏'}`;
  if (c.series === 'studio' && c.no !== studio.CHIEF) return '頁邊江湖隱藏收藏：在墨痕江湖活動裡仔細找找看……';
  const recipe = RECIPES.find(r => r.target === c.no);
  if (recipe) { const st = lab.labStatusFor(state, recipe.id); const brewing = Boolean(st); return `隱藏配方：${state.dex[c.no] || brewing ? recipe.text : '找到某兩位小湘的配方，放進研究室調配，就會發生什麼……'}${brewing ? `（調配中，還要 ${lab.fmtLeft(st.left)}）` : ''}`; }
  if (c.badge) { const h = battle.heroStatus(state, c.no); const joined = JOIN_WHEN_OWNED.includes(c.no) && state.dex[c.no] ? Object.values(EGGS).filter(e => (e.mix ? e.pool[c.no] : activePool(e, new Date(), state.dex)?.[c.no])).map(e => e.name) : []; return `在討伐的「特訓與兌換」用 ${h.cost} 枚討伐徽章兌換專屬蛋，培育後固定孵出${h.requireText ? `（${h.requireText}）` : ''}${joined.length ? `；已經加入收藏，現在${joined.join('、')}也孵得到` : ''}`; }
  if (JOIN_WHEN_OWNED.includes(c.no) && state.dex[c.no]) { const eggs = Object.values(EGGS).filter(e => (e.mix ? e.pool[c.no] : activePool(e, new Date(), state.dex)?.[c.no])).map(e => e.name); if (eggs.length) return `已經加入收藏，現在${eggs.join('、')}也孵得到`; }
  if (c.newNeed) return `一般的蛋累計孵到新朋友 ${c.newNeed} 次，她會自己來找你（目前 ${Math.min(state.newTotal || 0, c.newNeed)} / ${c.newNeed}）`;
  if (c.dupNeed) return `累計孵到重複的小湘 ${c.dupNeed} 次，她會自己來找你（目前 ${Math.min(state.dupTotal || 0, c.dupNeed)} / ${c.dupNeed}）`;
  if (c.no === '090') return state.dex[c.no] ? '湘研究所沒考上時，用暗號送給大家的紀念（沒關係，先吃蛋糕）' : '湘有心事的時候，會用暗號送給大家……';
  if (c.no === '089') return state.dex[c.no] ? '湘考上研究所時，用暗號送給大家的紀念' : '湘有好消息的時候，會用暗號送給大家……';
  if (c.sponsor) return '贊助限定：謝謝你請工作室喝茶，這是工作室回送的紀念蛋';
  if (c.series === 'devteam') {
    const p = devteam.progress(state, c.no).map(x => `${x.label} ${Math.min(x.now, x.need)} / ${x.need}${x.unit || ''}`).join('、');
    return state.dex[c.no] ? '開發團隊限定：達成條件後收到紀念蛋' : `開發團隊限定：${p}`;
  }
  if (c.series === 'date') return '見面時掃描湘的約會 QR Code，或到化石交換所用化石換約會蛋來孵';
  if (c.no === ribbon.RIBBON_NO) return '世界愛滋日（12/1）紀念：不必孵化、不必抽卡，隨時都能在這裡免費領取。關懷沒有期限。';
  if (c.no === 'DI-001') return '異世副本「骰命之書」：走到最後一格、小龍孵化的那一刻相遇';
  if (c.no === 'QH-001') return '異世副本「權衡之書」：走到董事會的最後一票時相遇';
  if (/^XS-/.test(c.no)) return xiaCardHow(state, c.no);
  if (/^MW-01[0-5]$/.test(c.no)) return '異世副本「潮汐之下」：走到結局之後，那隻盒子裡孵出的生命（照護的方式決定是哪一種）';
  if (c.no === 'MW-024' || c.no === 'MW-025') return state.dex[c.no] ? '異世副本「潮汐之下」：在霧汐鎮偶然遇見他' : '異世副本「潮汐之下」：霧汐鎮裡，好像有人一直在休假……';
  if (c.no === nlRun.RUNAWAY_NO) return '異世活動「冬日奇譚」：活動期間她會突然從畫面跑過去，抓到三次就會來你家';
  if (EGGS.nl.pool[c.no]) return '異世活動「冬日奇譚」：冬日蛋（活動卡池），在冬日小舖用星火兌換';
  if (c.no === '117' || c.no === 'MO-001' || EGGS.mohen.pool[c.no]) return '異世活動「墨痕江湖」限定（活動已結束）：當時的墨痕蛋卡池' + (c.no === 'MO-001' ? '，或墨玉閣直接兌換' : '');
  const eggs = Object.values(EGGS).filter(e => (e.mix ? e.pool[c.no] : activePool(e)?.[c.no])).map(e => e.name);
  // 限時進蛋池的生日卡（徐汀云 CH-019）：日期過了就不在任何蛋裡，寫清楚是哪幾天
  const { poolFrom, poolUntil } = CHARACTERS[c.no];
  if (!eggs.length && poolUntil) return `生日卡限定（${tpeDay(Date.parse(poolFrom))}～${tpeDay(Date.parse(poolUntil) - 1)}，今年的活動已結束）：當時普通蛋、${CIPHER_EGG}都孵得到`;
  return eggs.length ? `${eggs.join('、')}可能孵出` : '特殊方式取得';
}
// 星光糖膠囊（湘 11/26 選 A）：星星下面一行，顯示持有幾顆＋餵糖升一星
function renderDexCandy(no, owned) {
  const box = $('dex-detail-candy'); const c = CHARACTERS[no];
  const stars = owned ? Math.min(battle.MAX_STARS, state.dex[no]?.dup || 0) : 0;
  const cost = nextStarCost(stars);
  box.hidden = !owned || !cost || !CANDY_TIERS.includes(c?.rarity);
  if (box.hidden) return;
  const have = candyCount(state, c.rarity);
  $('dex-candy-have').textContent = `🍬 ${c.rarity} 糖 ×${have}`;
  const btn = $('dex-candy-feed'); btn.dataset.no = no;
  btn.disabled = have < cost;
  btn.textContent = have < cost ? `還差 ${cost - have} 顆` : `餵 ${cost} 顆 → ★${stars + 1}`;
}
// 系列星光糖（只限該系列居民）：這種糖拿得到、或手上有糖就一直顯示；0 顆寫還差幾顆、★5 寫已滿星（湘 2027/1/2：藏起來會以為不能吃）
const seriesCandyInShop = (series) => events.activeEvents(state, events.eventNow(structuredClone({ clock: state.clock }))).some(x => ['battle', 'shop'].includes(x.sch.state) && x.def.shop.some(i => i.reward?.type === 'series-candy' && i.reward.series === series));
function renderSeriesCandy(no, owned) {
  const box = $('dex-series-candy');
  const sr = side.candySeries(state, no); // 配方居民也能吃搭檔系列的糖
  const have = owned && side.sideOn() ? side.seriesCandyCount(state, sr) : 0;
  box.hidden = !owned || !side.sideOn() || !(have || side.seriesCandyOpen(sr) || seriesCandyInShop(sr)); if (box.hidden) return;
  const cost = side.seriesCandyCost(state, no);
  $('dex-series-candy-have').textContent = `🍬 ${SERIES[sr]?.short || ''}糖 ×${have}`;
  const btn = $('dex-series-candy-feed'); btn.dataset.no = no; btn.disabled = !cost || have < cost;
  btn.textContent = !cost ? '已滿星' : have < cost ? `還差 ${cost - have} 顆` : `餵 ${cost} 顆 → ★${Math.min(battle.MAX_STARS, state.dex[no]?.dup || 0) + 1}`;
}
$('dex-series-candy-feed').addEventListener('click', async () => {
  const no = $('dex-series-candy-feed').dataset.no; if (!no) return;
  const t = await updateState(current => side.feedSeriesCandy(current, no)); state = t.state;
  if (!t.result) { toast('系列糖不夠喔。'); renderSeriesCandy(no, Boolean(state.dex[no])); return; }
  buzz([20, 30, 40]); toast(`${CHARACTERS[no].name} 升到 ${starText(t.result.stars)}！（${SERIES[t.result.series]?.short || ''}糖剩 ${t.result.left} 顆）`);
  renderAll(); openDexDetail(no);
});
$('dex-candy-feed').addEventListener('click', async () => {
  const no = $('dex-candy-feed').dataset.no; if (!no) return;
  const t = await updateState(current => feedCandy(current, CHARACTERS, no));
  state = t.state;
  if (!t.result) { toast('星光糖不夠喔。'); renderDexCandy(no, Boolean(state.dex[no])); return; }
  buzz([20, 30, 40]);
  toast(`${CHARACTERS[no].name} 升到 ${starText(t.result.stars)}！（${t.result.rarity} 糖剩 ${t.result.left} 顆）`);
  renderAll(); openDexDetail(no);
});
// 兩百多位的長介紹約 93 KB，開機時不載入（js/after-boot.js 會先帶進來）；還沒到就先空著，到了再補上
const introText = later('./intros.js');
function fillIntro(no, owned) {
  const box = $('dex-detail-intro'), t = introText.now; box.dataset.no = no;
  if (!t) void introText.load().then(() => { if (box.dataset.no === no) fillIntro(no, owned); }).catch(() => {});
  setParas(box, !t ? '' : owned ? (t.INTROS[no] || '') : (t.MYSTERY_INTROS[no] || '遠處好像有誰探了一下頭。再靠近一點，下次也許就能打個招呼。'), 90, true); // 長介紹照句子分段（11/21）
}
function openDexDetail(no) {
  const c = CHARACTERS[no];
  const owned = Boolean(state.dex[no]);
  const img = $('dex-detail-img');
  img.className = `dex-detail__img${owned ? '' : ' is-locked'}${owned && c.cheshire ? ' is-cheshire' : ''}`; img.alt = owned ? c.name : '尚未收集的小湘'; // is-cheshire：柴郡貓小湘慢慢隱身只剩笑容（純視覺）
  loadFull(img, c.image);
  $('dex-photo').hidden = !owned; $('dex-photo').dataset.no = no; $('dex-photo').textContent = `📷 跟${pronoun(no)}合照`; $('dex-story-anim').textContent = `▶ 看${pronoun(no)}的故事動畫`;
  $('dex-story-anim').hidden = !(owned && no === TAIWAN_NO); // 台灣小湘故事動畫（湘 11/28）
  // 一萬天小湘：好感 Lv.5 才出現劇場按鈕（湘 11/29）
  const rb = no === ribbon.RIBBON_NO; $('dex-ribbon').hidden = !rb; // 紅絲帶・小湘：沒有的話免費領，有了就能再坐一次餐桌
  if (rb) $('dex-ribbon').textContent = owned ? `坐上餐桌《與你同席》${ribbon.hasKeepsake(state) ? '' : ` ${ribbon.readCount(state)}/${ribbon.TABLE.length}`}` : '免費領取紅絲帶・小湘';
  const td = owned && no === '100'; $('dex-story-anim').dataset.no = no;
  if (td) { const lv5 = bondInfo(state, no, todayKey()).level >= 5; $('dex-story-anim').hidden = !lv5; $('dex-story-anim').textContent = '▶ 看 Lv.5 劇場《第 10000 天的蛋糕》'; }
  if (owned && no === 'CH-019') { const lv5 = bondInfo(state, no, todayKey()).level >= 5; $('dex-story-anim').hidden = !lv5; $('dex-story-anim').textContent = '▶ 看 Lv.5 生日劇場《兩人份的蛋糕》'; }
  $('dex-detail-no').textContent = `${noLabel(c.no)} · ${owned ? c.rarity : '?'} · ${worldOf(c) === 'origin' ? seriesText(c) : [worldLabel(worldOf(c)), ...seriesTags(no).slice(1).map(s => SERIES[s]?.name)].filter(Boolean).join('・')}`;
  const stars = owned ? state.dex[no]?.dup || 0 : 0;
  $('dex-detail-stars').hidden = !owned;
  $('dex-detail-stars').replaceChildren(Object.assign(document.createElement('b'), { textContent: starText(stars) }), Object.assign(document.createElement('span'), { textContent: stars >= battle.MAX_STARS ? `星級 ${stars} / ${battle.MAX_STARS} · 已滿星！討伐戰力 +${stars * 10}%，再遇見${pronoun(c.no)}會變成 2 顆 ${c.rarity} 星光糖` : `星級 ${stars} / ${battle.MAX_STARS} · 再孵到${pronoun(c.no)}一次或餵星光糖 +1 星${stars ? `（目前討伐戰力 +${stars * 10}%）` : '（每星討伐戰力 +10%）'}` }));
  renderDexCandy(no, owned); renderSeriesCandy(no, owned);
  $('dex-detail-name').textContent = owned ? c.name : '???';
  // 雙人卡（pair）台詞一人一行，免得「」小／蝰：」被拆在兩行（湘 12/7 No.135）
  if (owned && c.pair) $('dex-detail-line').replaceChildren(...c.line.split(/(?<=」)(?=[^「」]{1,6}：「|（)/).map(t => { const s = el('span', 'para', t); s.style.display = 'block'; return s; }));
  else $('dex-detail-line').textContent = owned ? c.line : '';
  $('dex-detail-line').hidden = !owned;
  // 居民檔案／原典（湘 11/25）：有原典資料的居民，收集後才看得到
  $('dex-detail-origin').hidden = !(owned && c.origin);
  if (owned && c.origin) {
    $('dex-origin-eyebrow').textContent = `居民檔案 / ${c.no}`;
    // 原典・棲川往昔的小朋友（湘 11/28）：原典身分＝長大以後、異世身分＝現在
    // 貓貓系列（湘 12/3）是棲川市長大以後的大家：職業＋身邊的貓
    const cat = c.series === 'cats', urban = c.series === 'urban', ch = worldOf(c) === 'ch', young = ch && c.series === 'qichuan', bday = c.series === 'chbday', dt = (id, t) => { const el = $(id).previousElementSibling; if (el) el.textContent = t; };
    const zodiac = c.series === 'zodiac';
    dt('dex-origin-role', cat || urban ? '職業' : young ? '長大以後' : '原典身分'); dt('dex-origin-series', '所屬系列'); dt('dex-origin-now', cat ? '身邊的貓' : urban ? '交通工具' : zodiac ? '生肖' : young ? '現在' : bday ? '這一天' : '異世身分'); // CH-019 生日卡（12/3）：「這一天」寫那張卡的情境
    $('dex-origin-world').textContent = c.origin.world || '—';
    $('dex-origin-role').textContent = c.origin.role || (young ? '還是秘密' : '—');
    $('dex-origin-series').textContent = ch ? (SERIES[c.series]?.name || '') : worldLabel(worldOf(c));
    $('dex-origin-now').textContent = (cat ? c.cat : c.worldRole) || '—';
    $('dex-origin-quote').textContent = c.quote || '';
    $('dex-origin-quote').hidden = !c.quote;
  }
  fillIntro(no, owned);
  $('dex-detail-how').textContent = `取得方式：${howToGet(c)}`;
  const at = state.dex[no]?.at;
  const story = owned ? storyText(c, state.dex[no]) : '';
  $('dex-detail-story').textContent = story;
  $('dex-detail-story').hidden = !story;
  renderTogether(no, owned);
  $('dex-detail-at').textContent = !story && owned && at && !Number.isNaN(Date.parse(at)) ? `相遇日期：${new Date(at).toLocaleDateString('zh-TW')}` : '';
  renderBond(no, owned);
  renderTaste(no, owned);
  if (owned) showTip('bond', $('dex-detail-bond'));
  $('dex-detail').classList.toggle('is-shiny', owned && bondInfo(state, no, todayKey()).max);
  if (!$('dex-detail').open) { $('dex-detail').showModal(); syncRoomActivity(); }
}
// 我們一起做過的事（健檢 E9，湘 12/23）：每種第一次的日期，加上最近答過的兩題
function renderTogether(no, owned) {
  const rows = owned ? togetherRows(state, no) : [];
  $('dex-together').hidden = !owned;
  $('dex-together-empty').hidden = rows.length > 0;
  $('dex-together-empty').textContent = `還沒有。派${pronoun(no)}出門、一起打贏、拍張合照，都會記在這裡。`;
  $('dex-together-list').replaceChildren(...rows.map(r => {
    const li = el('li', 'together'); li.dataset.kind = r.k;
    const date = el('time', 'together__date', r.date); date.dateTime = r.at;
    const body = el('div', 'together__body'); const what = el('p', 'together__what', r.title);
    if (r.what) what.append(el('b', null, r.what));
    body.append(what); if (r.detail) body.append(el('p', 'together__detail', r.detail));
    li.append(date, body); return li;
  }));
}
$('dex-grid').addEventListener('click', event => { const card = event.target.closest('[data-dex-no]'); if (card) openDexDetail(card.dataset.dexNo); });
$('close-dex-detail').addEventListener('click', () => $('dex-detail').close());

/* ---------- 小恐龍：閒聊與小委託 ---------- */
const firstHatchedState = () => state.hatched > 0 || Boolean(state.dex['001']);
const taskCtx = () => ({ today: todayKey(), residents: room.residents(), todaysWishIds: todaysWishes().map(w => w.id), snapsToday: snapsToday(state, todayKey()), snapCap: SNAP.perDay, firstHatched: firstHatchedState(), chars: CHARACTERS });

// 相遇紀念日（12/1）：今天有居民滿 30／100 天、週年……小恐龍先講這個，每位每個紀念日只講一次
let annivBusy = false;
async function sayAnniversary() {
  if (annivBusy || !state.seenIntro) return false;
  const due = dueAnniversaries(state, CHARACTERS, todayKey());
  if (!due.length) return false;
  annivBusy = true;
  try {
    const t = await updateState(current => { const list = dueAnniversaries(current, CHARACTERS, todayKey()); markAnniversaries(current, list); return list; });
    state = t.state;
    if (!t.result.length) return false;
    lastChat = (playerName() ? `${playerName()}，` : '') + anniversaryLine(t.result);
    say(lastChat, 'happy', 7000, 'chat');
    return true;
  } finally { annivBusy = false; }
}
// 居民記得你（健檢 E9，湘 12/23）：進首頁幾秒後，在場的居民提起昨天一起做過的事；不在首頁的請小恐龍轉達。三天最多一次
let recallBusy = false;
function queueRecall(delay = 2500, tries = 8) {
  if (navigator.webdriver && !window.__testRecall) return; // 自動化測試不自己冒出來
  clearTimeout(queueRecall.timer);
  queueRecall.timer = setTimeout(() => {
    const hit = pickRecall(state, room.residents(), todayKey()); if (!hit) return;
    const free = !document.hidden && document.body.dataset.view === 'home' && !popupBusy() && !document.querySelector('.dfx-stamp, .dfx-mark') && !firstRun.quiet() && !(hit.relay && $('bubble').classList.contains('is-open'));
    if (free) void sayRecall().catch(() => {}); else if (tries > 1) queueRecall(5000, tries - 1); // 有視窗開著、小恐龍正在講話，就等一下
  }, delay);
}
async function sayRecall() {
  if (recallBusy) return;
  recallBusy = true;
  try {
    const today = todayKey();
    const t = await updateState(current => { const hit = pickRecall(current, room.residents(), today); if (hit) markRecalled(current, hit, today); return hit; });
    state = t.state; const hit = t.result; if (!hit) return;
    const line = (playerName() ? `${playerName()}，` : '') + hit.text;
    if (hit.relay) { say(relayLine(pickName(hit.no), line), 'happy', 9000, 'chat'); return; }
    room.tell(hit.no, line, 8000); room.peek(hit.no, no => openDexDetail(no), 8000);
  } finally { recallBusy = false; }
}
function dinoChat() {
  if (dueAnniversaries(state, CHARACTERS, todayKey()).length) { void sayAnniversary(); return; }
  if (firstHatchedState() && canOffer(state, todayKey()) && Math.random() < 0.4) { offerTask(); return; }
  lastChat = chatterLine(state, CHARACTERS, { today: todayKey(), residents: room.residents(), last: lastChat });
  say(lastChat, 'happy', 5000, 'chat');
}
function offerTask() { say('我有一個小委託……可以幫我嗎？點我看看！', 'happy', 8000, 'task-offer'); }

async function acceptTask() {
  if (taskBusy) return;
  taskBusy = true;
  try {
    const ctx = taskCtx();
    const t = await updateState(current => { if (current.dino.task || !canOffer(current, ctx.today)) return null; current.dino.task = { ...makeTask(current, ctx), accepted: false }; return current.dino.task; });
    state = t.state; sayOverride = null; renderAll();
    if (t.result) say(`要接下這個委託嗎？完成給你 ${TASK_REWARD} 能量！`, 'happy', 4000, 'chat');
  } finally { taskBusy = false; }
}

async function finishTask() {
  if (taskBusy) return;
  taskBusy = true;
  try {
    const t = await updateState(current => completeTask(current));
    state = t.state; renderAll();
    if (t.result) { restart($('chip-energy'), 'is-bump'); say(`謝謝你！這是我的謝禮 +${t.result} 能量`, 'cheer', 3500); toast(`小恐龍的委託完成 · +${t.result} 能量`); }
  } finally { taskBusy = false; }
}

// 委託卡（湘 11/20）：先問「接下／先不要」；接下之後縮成旁邊的小恐龍圓鈕，點一下才展開，不會一直擋住小湘
let dinoTaskOpen = false; let dinoTaskTimer = 0;
function setDinoTaskOpen(open) {
  dinoTaskOpen = open; clearTimeout(dinoTaskTimer);
  if (open) dinoTaskTimer = setTimeout(() => { dinoTaskOpen = false; renderDinoTask(); }, 6000);
  renderDinoTask();
}
function renderDinoTask() {
  const task = state.dino?.task;
  $('dino-task').hidden = !task;
  if (!task) { dinoTaskOpen = false; return; }
  const pending = task.accepted === false; // 舊存檔沒有這個欄位＝已經接下
  const mini = !pending && !dinoTaskOpen;
  const progress = taskProgress(state, task, { today: todayKey(), snapsToday: snapsToday(state, todayKey()) });
  $('dino-task').classList.toggle('is-mini', mini); $('dino-task').classList.toggle('is-pending', pending);
  $('dino-task-toggle').setAttribute('aria-expanded', String(!mini));
  $('dino-task-toggle').setAttribute('aria-label', mini ? `小恐龍的委託：${task.text}（點一下展開）` : '收起小恐龍的委託');
  $('dino-task-mini').textContent = task.goal > 1 ? `${Math.max(0, progress)}/${task.goal}` : '';
  $('dino-task-choice').hidden = !pending; $('dino-task-skip').hidden = pending;
  const away = task.type === 'greet' && awayReasons().get(task.target); // 接了委託才派她出門的，說一聲
  $('dino-task-text').textContent = away ? `${task.text}（${pronoun(task.target)}現在${away}，回來再說也可以）` : task.text;
  $('dino-task-progress').textContent = task.goal > 1 ? `${Math.max(0, progress)} / ${task.goal}` : '';
  $('dino-task-photo').hidden = task.type !== 'color' || pending;
  if (!pending && task.type !== 'color' && task.type !== 'greet' && progress >= task.goal) void finishTask();
}
$('dino-task-toggle').addEventListener('click', () => { if (state.dino?.task?.accepted !== false) setDinoTaskOpen(!dinoTaskOpen); });
$('dino-task-accept').addEventListener('click', async () => {
  const t = await updateState(current => { if (current.dino.task) current.dino.task.accepted = true; });
  state = t.state; dinoTaskOpen = false; renderAll(); say('謝謝你！我在旁邊等你喔～', 'happy', 2500);
});
$('dino-task-decline').addEventListener('click', async () => {
  const t = await updateState(current => { current.dino.task = null; });
  state = t.state; renderAll(); say('好～那下次再拜託你！', 'idle', 2500);
});
$('dino-task-skip').addEventListener('click', async () => {
  const t = await updateState(current => { current.dino.task = null; });
  state = t.state; renderAll(); say('沒關係，下次再拜託你！', 'idle', 2500);
});
$('dino-task-input').addEventListener('change', async () => {
  const file = $('dino-task-input').files?.[0];
  $('dino-task-input').value = '';
  const task = state.dino.task;
  if (!file || task?.type !== 'color') return;
  const wish = WISH_POOL.find(w => w.id === task.target);
  const photo = await freshPhoto(file);
  if (photo.duplicate) { say(DUPLICATE_PHOTO, 'remind', 3500, 'chat'); return; }
  if (photo.hash) state = (await updateState(current => rememberPhoto(current, photo.hash, todayKey()))).state;
  let ratio = 0;
  try { ratio = await analyzePhoto(file, wish, $('photo-thumb')); } catch { toast('這張照片讀不出來，再拍一次試試。'); return; }
  if (ratio >= PASS_RATIO) void finishTask();
  else say(`嗯……${wish.color}只佔了 ${Math.round(ratio * 100)}%，再靠近一點拍拍看！`, 'remind', 4000, 'chat');
});
// 首頁閒置時，小恐龍偶爾自己說話或提出委託
setInterval(() => {
  if (document.hidden || document.body.dataset.view !== 'home' || document.querySelector('dialog[open]') || sayOverride || $('bubble').classList.contains('is-open')) return;
  if (!state.seenIntro) return;
  dinoChat();
}, 25 * 1000);

/* ---------- 紙條收藏 ---------- */
const LETTER_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18v12H3zM3 7l9 7 9-7"/></svg>';
const NOTIFIED_KEY = 'siang-collector:letters-notified:v1'; // 已提醒過的里程碑紙條（不放進遊戲存檔）
function renderLetterBadge() {
  const n = unreadCount(state, CHARACTERS);
  $('letter-badge').hidden = !n; $('letter-badge').textContent = n;
  let notified = [];
  try { notified = JSON.parse(localStorage.getItem(NOTIFIED_KEY) || '[]'); } catch {}
  const fresh = unlockedMilestones(state, CHARACTERS).filter(m => !notified.includes(m.id) && !state.letters.read.includes(m.id));
  if (fresh.length && !firstRun.quiet() && !firstRun.holding()) {
    try { localStorage.setItem(NOTIFIED_KEY, JSON.stringify([...notified, ...fresh.map(m => m.id)])); } catch {}
    toast(`你收到一張新紙條：「${fresh[0].title}」，到首頁的紙條看看吧。`);
  }
}
function openLetterBox() {
  if (unlockedMilestones(state, CHARACTERS).some(m => !state.letters.seen?.[m.id])) void updateState(current => stampLetters(current, CHARACTERS)).then(t => { state = t.state; if ($('letter-box').open) renderLetterList(); });
  renderLetterList();
  $('letter-box').showModal(); syncRoomActivity();
}
let letterTab = 'all';
function setLetterTab(tab) {
  letterTab = tab;
  $('letter-tab-all').setAttribute('aria-selected', String(tab === 'all'));
  $('letter-tab-starred').setAttribute('aria-selected', String(tab === 'starred'));
  renderLetterList();
}
const letterSub = (letter) => letter.kind === 'mail' ? `${letter.all ? '湘寄給大家的' : '湘寄來的'} · ${new Date(letter.at).toLocaleDateString('zh-TW')}`
  : letter.kind === 'note' ? `${Array.isArray(letter.by) && letter.by.some(isMoVoice) ? `${letter.by.map(no => CHARACTERS[no]?.name || no).join('和')}寫的` : '小湘寫的'} · ${new Date(letter.at).toLocaleDateString('zh-TW')}`
  : letter.kind === 'intro' ? '最初的紙條' : `里程碑 · ${letter.hint}`;
function renderLetterList() {
  const read = state.letters.read;
  const starred = starredLetters(state, CHARACTERS);
  $('letter-starred-count').textContent = starred.length ? String(starred.length) : '';
  const list = letterTab === 'starred' ? starred : allLetters(state, CHARACTERS);
  if (!list.length) {
    $('letter-list').replaceChildren(Object.assign(document.createElement('p'), { className: 'letter-empty', textContent: '還沒有重要紙條。\n讀紙條時按「☆ 收藏成重要紙條」，就會放到這裡。' }));
  } else $('letter-list').replaceChildren(...list.map(letter => {
    const unread = letter.kind !== 'intro' && !read.includes(letter.id);
    const star = isStarred(state, letter.id);
    const item = document.createElement('button'); item.type = 'button'; item.className = `letter-item${letter.kind === 'mail' || letter.kind === 'note' ? ' is-mail' : ''}${unread ? ' is-unread' : ''}${star ? ' is-starred' : ''}`;
    item.innerHTML = LETTER_ICON;
    const text = document.createElement('span'); text.textContent = letter.title || '湘寄來的紙條';
    const sub = document.createElement('small'); sub.textContent = letterSub(letter);
    text.append(sub);
    const badge = document.createElement('span'); badge.className = 'letter-new';
    if (star) badge.append(Object.assign(document.createElement('b'), { className: 'letter-star', textContent: '★', title: '重要紙條' }));
    if (state.letters.mail.some(m => m.id === letter.id && mailGifts(m).length && !m.giftAt)) badge.append(Object.assign(document.createElement('b'), { className: 'letter-gift-dot', textContent: '🎁', title: '附了禮物' }));
    if (unread) badge.append('未讀');
    item.append(text, badge);
    if (star) item.setAttribute('aria-label', `${letter.title || '湘寄來的紙條'}（重要紙條）`);
    item.addEventListener('click', () => readLetter(letter));
    return item;
  }));
  const locked = lockedMilestones(state, CHARACTERS).length;
  $('letter-locked').hidden = letterTab === 'starred';
  $('letter-locked').textContent = locked ? `還有 ${locked} 張紙條等你發現。` : '所有里程碑紙條都收齊了！';
}
let readingLetter = null;
function renderLetterStar() {
  const on = Boolean(readingLetter && isStarred(state, readingLetter.id));
  $('letter-read-star').setAttribute('aria-pressed', String(on));
  $('letter-read-star').textContent = on ? '★ 已是重要紙條' : '☆ 收藏成重要紙條';
}
// 湘隨紙條附的禮物（11/21）：第一次拆開紙條時收下，只會收一次
// 全服信（11/27）可以附好幾樣：gifts 陣列；舊的紙條只有一樣 gift
const mailGifts = (m) => (Array.isArray(m?.gifts) ? m.gifts : m?.gift ? [m.gift] : []);
const giftText = (list) => list.map(r => describeReward(r, CHARACTERS, EGGS)).join('、');
// 全服信禮物的樣式（湘 11/27 挑）：a＝紙條＋一行字、拆開就收；b＝紙條＋禮物格子＋「收下禮物」；c＝b＋一收到就跳信封小卡
const MAIL_STYLE = globalThis.__MAIL_STYLE || 'c'; // 湘 11/27 選 C
const GIFT_SVG = {
  energy: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c1 4 5 5.500 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z"/></svg>',
  fossils: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 6-3 11H8L5 9zM5 9h14"/></svg>',
  badges: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/></svg>',
};
function giftChip(r) {
  const chip = document.createElement('span'); chip.className = 'gift-chip';
  const icon = document.createElement('i'); icon.className = 'gift-chip__icon';
  const img = (src) => { const im = document.createElement('img'); im.src = src; im.alt = ''; im.loading = 'lazy'; icon.append(im); };
  let n = r.amount; let name = describeReward(r, CHARACTERS, EGGS);
  if (r.type === 'energy' || r.type === 'fossils' || r.type === 'badges') { icon.innerHTML = GIFT_SVG[r.type]; name = { energy: '能量', fossils: '化石碎片', badges: '討伐徽章' }[r.type]; }
  else if (r.type === 'token') { const t = events.eventDef(r.event)?.token; if (t?.art) img(t.art); else icon.textContent = t?.icon || '🪙'; name = t?.name || '活動代幣'; }
  else if (r.type === 'candy') { icon.textContent = '🍬'; name = `${r.rarity} 星光糖`; }
  else if (r.type === 'egg') { icon.classList.add('is-egg'); img(`assets/eggs/${EGGS[r.egg]?.art || r.egg}/shell.webp`); n = r.count || 1; name = EGGS[r.egg]?.name || '蛋'; }
  else if (r.type === 'character') { icon.classList.add('is-egg'); img(`assets/eggs/${EGG_REVAMP ? 'keepsake' : 'cipher'}/shell.webp`); n = 1; name = `${PICKED_EGG}・${CHARACTERS[r.no]?.name || '小湘'}`; }
  else if (r.type === 'beta') { icon.classList.add('is-egg'); img('assets/eggs/dice/shell.webp'); n = 1; name = '骰命之書內測'; }
  chip.append(icon, Object.assign(document.createElement('b'), { textContent: `×${n}` }), Object.assign(document.createElement('small'), { textContent: name }));
  return chip;
}
function renderGiftChips(box, gifts, got) {
  box.hidden = !gifts.length; box.classList.toggle('is-got', Boolean(got));
  box.replaceChildren(...gifts.map(giftChip));
}
function renderLetterGift(letter) {
  const mail = state.letters.mail.find(m => m.id === letter.id);
  const gifts = mailGifts(mail);
  const chips = MAIL_STYLE !== 'a' && Boolean(mail?.all || mail?.gifts); // 12/8 後台寄的禮物紙條也用禮物格子＋「收下禮物」
  $('letter-read-gift').hidden = !gifts.length || chips;
  if (gifts.length && !chips) $('letter-read-gift').textContent = `🎁 隨信附上：${giftText(gifts)}${mail.giftAt ? '（已收下）' : ''}`;
  renderGiftChips($('letter-read-chips'), chips ? gifts : [], mail?.giftAt);
  $('letter-read-claim').hidden = !chips || !gifts.length;
  $('letter-read-claim').disabled = Boolean(mail?.giftAt);
  $('letter-read-claim').textContent = mail?.giftAt ? '已收下 ✓' : '收下禮物';
}
function claimLetterGift(letter) {
  const mail = state.letters.mail.find(m => m.id === letter.id);
  const gifts = mailGifts(mail);
  if (!gifts.length || mail.giftAt) return Promise.resolve(false);
  return updateState(current => {
    const m = current.letters.mail.find(x => x.id === letter.id);
    const list = mailGifts(m);
    if (!list.length || m.giftAt || !list.every(r => validReward(r, CHARACTERS))) return false;
    for (const r of list) applyReward(current, r, m.all ? 'broadcast' : 'letter');
    m.giftAt = new Date().toISOString(); return true;
  }).then(t => {
    state = t.state; if (!t.result) return false; renderAll(); if (readingLetter?.id === letter.id) renderLetterGift(letter);
    if (mail.all) void publicApi('POST', `/broadcast/${encodeURIComponent(mail.id.slice(4))}/claim`);
    toast(`收下${mail.from || '湘'}附的禮物：${giftText(gifts)}！${gifts.some(rewardIsEgg) ? '蛋在培育室的「選擇蛋」。' : ''}`);
    return true;
  });
}
$('letter-read-claim').addEventListener('click', () => { if (readingLetter) { $('letter-read-claim').disabled = true; void claimLetterGift(readingLetter); } });
function readLetter(letter) {
  readingLetter = letter;
  $('letter-read-title').textContent = letter.kind === 'intro' ? '' : letter.title || '湘寄來的紙條';
  $('letter-read-title').hidden = letter.kind === 'intro';
  $('letter-read-body').textContent = playerName() ? letter.body.replace(/^致飼養員：/, () => withName('致{你}：')) : letter.body;
  renderLetterGift(letter);
  renderLetterStar();
  $('letter-read').showModal();
  if (MAIL_STYLE === 'a' || !(letter.all || state.letters.mail.find(m => m.id === letter.id)?.gifts)) void claimLetterGift(letter);
  if (letter.kind !== 'intro' && !state.letters.read.includes(letter.id)) {
    void updateState(current => { if (!current.letters.read.includes(letter.id)) current.letters.read.push(letter.id); }).then(t => { state = t.state; renderLetterBadge(); });
  }
}
$('letter-read-star').addEventListener('click', async () => {
  if (!readingLetter) return;
  const id = readingLetter.id;
  const t = await updateState(current => { toggleStar(current, id); });
  state = t.state; renderLetterStar();
  if ($('letter-box').open) renderLetterList();
});
$('letter-tab-all').addEventListener('click', () => setLetterTab('all'));
$('letter-tab-starred').addEventListener('click', () => setLetterTab('starred'));
$('close-letter-box').addEventListener('click', () => $('letter-box').close());
$('letter-box').addEventListener('close', syncRoomActivity);
$('letter-read-ok').addEventListener('click', () => { $('letter-read').close(); if ($('letter-box').open) renderLetterList(); });

// 紙條附的禮物：形狀對就先收著。指定居民的蛋只要編號像樣（舊版遊戲可能還不認得剛上架的居民），拆的時候再用 validReward 檢查
function letterGift(r) {
  if (!r || typeof r !== 'object') return null;
  if (validReward(r, CHARACTERS)) return r;
  return r.type === 'character' && typeof r.no === 'string' && /^[A-Z]{0,3}-?\d{1,4}$/.test(r.no) ? { type: 'character', no: r.no } : null;
}
// 暗號／兌換碼的章是對的，但裡面指定的居民這一版還不認得（12/7 玩家兌換剛上架的居民，被當成「印章不對」）：請他重新整理
function newerGiftText(list) {
  if (!list.some((r) => r?.type === 'character' && !validReward(r, CHARACTERS) && letterGift(r))) return null;
  $('update-pill').hidden = false;
  return '這個禮物裡是剛上架的新居民，這一版遊戲還不認得。\n點上方「頁間居民更新了」重新整理（或把遊戲關掉重開），再兌換一次就好。';
}
// 湘從審核室寄來的紙條：letters/<id>.json，驗證印章後存到本機（離線也能看）
async function fetchMail() {
  const config = cloudConfig();
  if (!config || !REVIEWER_PUBLIC_JWK) return 0;
  const cloud = createCloud(config);
  const files = (await cloud.list('letters')).filter(f => f.name.endsWith('.json'));
  const byId = new Map(state.letters.mail.map(m => [m.id, m]));
  const fresh = [];
  const regift = []; // 12/7：舊版遊戲還不認得新居民時，紙條收下了、附的蛋被丟掉；沒附禮物的舊紙條重新看一次（每張只看一次，giftScan）
  for (const f of files) {
    const id = f.name.slice(0, -5);
    const old = byId.get(id);
    if (old && (old.gift || old.gifts || old.giftScan && old.rwScan)) continue;
    const file = await cloud.getJSON(f.path);
    const p = file?.data?.payload;
    if (!file || p?.type !== 'letter' || p.id !== id || typeof p.body !== 'string' || p.body.length > 3000) continue;
    if (!(await verifySigned(REVIEWER_PUBLIC_JWK, file.data))) continue;
    // 禮物先照原樣收著，拆的時候才檢查（還不認得的居民等遊戲更新後再拆，不會不見）
    // 12/8 後台寄禮物：一張紙條附好幾樣（rewards 陣列，能量／化石／討伐徽章…），存成 gifts；舊版遊戲看不懂 rewards 時會收成沒禮物的紙條，rwScan 讓新版再看一次
    const many = Array.isArray(p.rewards) && p.rewards.length <= 8 ? p.rewards.map(letterGift).filter(Boolean) : [];
    const gift = many.length ? null : letterGift(p.reward);
    if (old) { regift.push({ id, gift, gifts: many.length ? many : null }); continue; }
    fresh.push({ id, title: typeof p.title === 'string' ? p.title.slice(0, 40) : '', body: p.body, at: p.createdAt || new Date().toISOString(), giftScan: true, rwScan: true, ...(many.length ? { gifts: many } : gift ? { gift } : {}) });
  }
  if (regift.length) {
    const t = await updateState(current => {
      for (const r of regift) { const m = current.letters.mail.find(x => x.id === r.id); if (!m || m.gift || m.gifts || m.giftScan && m.rwScan) continue; m.giftScan = true; m.rwScan = true; if (!m.giftAt) { if (r.gifts) m.gifts = r.gifts; else if (r.gift) m.gift = r.gift; } }
    });
    state = t.state;
    const found = regift.filter(r => r.gift || r.gifts);
    if (found.length && !fresh.length) { renderAll(); toast(`湘之前紙條附的禮物找回來了🎁 到首頁的紙條打開「${state.letters.mail.find(m => m.id === found[0].id)?.title || '紙條'}」收下吧。`); }
  }
  if (!fresh.length) return 0;
  const t = await updateState(current => { const ids = new Set(current.letters.mail.map(m => m.id)); for (const m of fresh) if (!ids.has(m.id)) current.letters.mail.push(m); });
  state = t.state; renderAll();
  const gifts = fresh.filter(m => m.gift || m.gifts).length;
  toast(fresh.length > 1 ? `湘寄來 ${fresh.length} 張新紙條！${gifts ? '裡面還附了禮物🎁' : ''}` : `湘寄來一張新紙條！${gifts ? '還附了禮物🎁 ' : ''}到首頁的紙條看看吧。`);
  say('有一張新紙條送到了！', 'happy', 3000);
  return fresh.length;
}

// 全服信箱（湘 11/27）：不用邀請碼，所有玩家打開遊戲都會來問。驗過湘的印章才收；每封信 id 前面加 all-，存進紙條收藏，禮物拆開時收一次
async function fetchBroadcast() {
  if (!REVIEWER_PUBLIC_JWK || IS_TEST) return 0; // 測試服不連後台
  const { status, data } = await publicApi('GET', '/broadcast');
  if (status !== 200 || !Array.isArray(data?.mail)) return 0;
  const now = Date.parse(data.now) || Date.now();
  const known = new Set(state.letters.mail.map(m => m.id));
  const fresh = [];
  for (const signed of data.mail) {
    const p = signed?.payload;
    if (p?.type !== 'broadcast' || !/^[\w-]{6,40}$/.test(p.id || '') || known.has(`all-${p.id}`)) continue;
    if (typeof p.body !== 'string' || p.body.length > 3000 || (p.expires && now > Date.parse(p.expires))) continue;
    const gifts = rewardList(p, CHARACTERS);
    if (!gifts || !(await verifySigned(REVIEWER_PUBLIC_JWK, signed))) continue;
    fresh.push({ id: `all-${p.id}`, all: true, title: typeof p.title === 'string' ? p.title.slice(0, 40) : '', body: p.body, at: p.createdAt || new Date(now).toISOString(), ...(gifts.length ? { gifts } : {}) });
  }
  if (!fresh.length) return 0;
  const t = await updateState(current => { const ids = new Set(current.letters.mail.map(m => m.id)); for (const m of fresh) if (!ids.has(m.id)) current.letters.mail.push(m); });
  state = t.state; renderAll();
  announceBroadcast(fresh);
  return fresh.length;
}
// c：一收到就跳信封小卡，一次一封；按「收下禮物」就領、算已讀
const bcQueue = [];
function nextBroadcastPop() {
  const m = bcQueue.shift();
  if (!m) return;
  const mail = state.letters.mail.find(x => x.id === m.id);
  if (!mail || mail.giftAt && state.letters.read.includes(m.id)) { nextBroadcastPop(); return; }
  $('bc-pop').dataset.id = m.id;
  $('bc-pop-title').textContent = mail.title || '給大家的信';
  $('bc-pop-body').textContent = mail.body;
  renderGiftChips($('bc-pop-chips'), mailGifts(mail), false);
  $('bc-pop-ok').textContent = mailGifts(mail).length ? '收下禮物' : '收好';
  $('bc-pop').showModal(); syncRoomActivity();
}
$('bc-pop-ok').addEventListener('click', async () => {
  const id = $('bc-pop').dataset.id; const mail = state.letters.mail.find(x => x.id === id);
  $('bc-pop-ok').disabled = true;
  try {
    if (mail) await claimLetterGift(mail);
    if (mail && !state.letters.read.includes(id)) { const t = await updateState(current => { if (!current.letters.read.includes(id)) current.letters.read.push(id); }); state = t.state; renderLetterBadge(); }
  } finally { $('bc-pop-ok').disabled = false; $('bc-pop').close(); }
});
$('bc-pop').addEventListener('close', () => { syncRoomActivity(); setTimeout(nextBroadcastPop, 250); });
function announceBroadcast(fresh) {
  if (MAIL_STYLE === 'c') {
    bcQueue.push(...fresh);
    // 開場、教學或別的彈窗開著時先等一下，不要疊在上面
    const tryPop = (n = 0) => { if ($('bc-pop').open) return; if (popupBusy() && n < 40) { setTimeout(() => tryPop(n + 1), 1500); return; } nextBroadcastPop(); };
    tryPop(); return;
  }
  const gifts = fresh.some(m => m.gifts);
  toast(fresh.length > 1 ? `湘寄了 ${fresh.length} 封信給大家！${gifts ? '裡面附了禮物🎁' : ''}` : `湘寄了一封信給大家：「${fresh[0].title || '給大家'}」${gifts ? '，還附了禮物🎁' : ''}到首頁的紙條看看吧。`);
  say('有一封給大家的信送到了！', 'happy', 3000);
}

/* ---------- 湘的委託、記憶檔案、約會碼 ---------- */
// 審核結果小卡（湘 11/21）：通過或退回都跳一張要按按鈕才會關的小卡，附照片和湘的批註，一次一張
const reviewQueue = [];
function showReviewResults(list) {
  reviewQueue.push(...list);
  if (!$('review-result').open) nextReviewResult();
}
function nextReviewResult() {
  const r = reviewQueue.shift();
  if (!r) return;
  $('review-result-kicker').textContent = r.approved ? 'COMMISSION APPROVED' : 'COMMISSION RETURNED';
  $('review-result-title').textContent = r.approved ? '委託通過了！' : '委託被退回了';
  $('review-result-mission').textContent = `「${r.mission.title}」`;
  $('review-result-img').hidden = true; $('review-result-img').removeAttribute('src');
  void showThumb($('review-result-img'), { thumb: r.thumb, key: r.thumbKey, cloud: storeFor(r) }).then(how => { if (how !== 'fallback') $('review-result-img').hidden = false; });
  $('review-result-img').alt = `${r.mission.title} 的照片`;
  $('review-result-reward').hidden = !r.approved;
  $('review-result-reward').textContent = r.approved ? `🎁 獲得 ${describeReward(r.mission.reward, CHARACTERS, EGGS)}，照片收進記憶檔案` : '';
  const note = String(r.note || '').trim();
  $('review-result-note').hidden = !note && r.approved;
  $('review-result-note').textContent = note ? `湘的批註：\n${note}` : '湘沒有寫批註，換個角度再拍一張試試吧！';
  $('review-result-ok').textContent = r.approved ? '收下' : '知道了，再拍一次';
  $('review-result').dataset.approved = r.approved ? '1' : '';
  $('review-result').showModal();
  say(r.approved ? '委託通過了！好開心～' : '沒關係，再拍一次吧！', r.approved ? 'happy' : 'cheer', 3000);
}
$('review-result-ok').addEventListener('click', () => $('review-result').close());
$('review-result').addEventListener('close', () => setTimeout(nextReviewResult, 200));

// 沒有邀請碼的玩家（湘 12/1）：委託從公開的 GET /missions 讀，第一次寄照片時拿一組訪客碼（只存在這支手機）
function ready2() { return Boolean(REVIEWER_PUBLIC_JWK); }
const guestCloud = () => { const g = guestConfig(); return g ? createCloud(g) : null; };
// 照片放在哪裡：用訪客碼寄的記在 guest: true
const storeFor = (x) => (x?.guest ? guestCloud() : thumbCloud());
let missionsSyncing = null;
// 讀取湘的委託與審核結果（驗證印章後才採用）
async function syncMissions() {
  if (!ready2()) return { fresh: 0, results: [] };
  if (missionsSyncing) return missionsSyncing;
  missionsSyncing = (async () => {
    const main = cloudConfig() ? createCloud(cloudConfig()) : null;
    const guest = guestCloud();
    let raw = [];
    if (main || guest) {
      const src = main || guest;
      const files = (await src.list('missions')).filter(f => f.name.endsWith('.json'));
      for (const f of files) raw.push({ name: f.name, data: (await src.getJSON(f.path))?.data });
    } else {
      const r = await publicApi('GET', '/missions');
      if (r.status === 200 && Array.isArray(r.data?.missions)) raw = r.data.missions.map(data => ({ name: `${data?.payload?.id}.json`, data }));
    }
    const list = []; let badSeal = 0;
    for (const f of raw) {
      const p = f.data?.payload;
      if (!p || p.type !== 'mission' || p.id !== f.name.slice(0, -5) || typeof p.title !== 'string' || !validReward(p.reward, CHARACTERS)) continue;
      if (!(await verifySigned(REVIEWER_PUBLIC_JWK, f.data))) { badSeal += 1; continue; }
      list.push({ id: p.id, title: p.title.slice(0, 60), body: String(p.body || '').slice(0, 600), reward: p.reward, expires: p.expires || null, createdAt: p.createdAt || '' });
    }
    const results = [];
    for (const cloud of [main, guest].filter(Boolean)) {
      const reviews = (await cloud.list('reviews')).filter(f => f.name.endsWith('.json') && !state.gifts.reviews.includes(f.name));
      for (const f of reviews) {
        const file = await cloud.getJSON(f.path); const p = file?.data?.payload;
        if (!p || p.type !== 'review' || `${p.mission}__${p.submission}.json` !== f.name) continue;
        if (!(await verifySigned(REVIEWER_PUBLIC_JWK, file.data))) continue;
        results.push({ file: f.name, ...p });
      }
    }
    // 訪客的照片放滿 30 天會自動刪（湘 12/23）：還沒審到就刪掉的，回到可以重拍的樣子，不要一直寫審核中
    const late = Object.entries(state.missions.pending).filter(([, p]) => p.guest && guest && pastKeep(Date.parse(p.at))); const cleared = new Set();
    for (const [id, p] of late) if (!(await guest.list(`submissions/${id}`)).some(f => f.name === `${p.sid}.jpg`)) cleared.add(p.sid);
    const t = await updateState(current => {
      const known = new Set(current.missions.list.map(m => m.id));
      const fresh = list.filter(m => !known.has(m.id)).length;
      current.missions.list = [...current.missions.list.filter(m => current.missions.status[m.id] === 'approved' && !list.some(x => x.id === m.id)), ...list];
      const applied = [];
      for (const r of results) {
        if (current.gifts.reviews.includes(r.file)) continue;
        const mission = current.missions.list.find(m => m.id === r.mission);
        const pending = current.missions.pending[r.mission];
        if (!mission || !pending || pending.sid !== r.submission) continue;
        current.gifts.reviews.push(r.file);
        if (r.approved) {
          applyReward(current, mission.reward, 'mission');
          current.missions.status[r.mission] = 'approved';
          current.memories.push({ id: `m-${r.mission}`, kind: 'mission', title: mission.title, note: String(r.note || '').slice(0, 600), at: r.createdAt || new Date().toISOString(), ...(pending.thumb ? { thumb: pending.thumb } : {}), photo: `submissions/${r.mission}/${r.submission}.jpg`, ...(pending.guest ? { guest: true } : {}) });
          delete current.missions.pending[r.mission]; delete current.missions.notes[r.mission];
        } else {
          current.missions.status[r.mission] = 'rejected';
          current.missions.notes[r.mission] = String(r.note || '').slice(0, 600);
          delete current.missions.pending[r.mission];
        }
        applied.push({ ...r, mission, thumb: pending.thumb || '', thumbKey: thumbKeyFor(r.mission, r.submission), guest: Boolean(pending.guest) });
      }
      let gone = 0;
      for (const [id, p] of Object.entries(current.missions.pending)) if (cleared.has(p.sid)) { delete current.missions.pending[id]; current.missions.status[id] = 'lapsed'; gone += 1; }
      return { fresh, applied, badSeal, gone };
    });
    state = t.state; renderAll();
    if (t.result.applied.length) showReviewResults(t.result.applied);
    if (t.result.gone) toast(`有 ${t.result.gone} 張委託照片放滿 ${GUEST_KEEP_DAYS} 天，自動刪掉了。到「湘的委託」看看。`);
    else if (!t.result.applied.length && t.result.fresh) toast(`湘出了 ${t.result.fresh} 個新委託！在研究者手記的「湘的委託」。`);
    return t.result;
  })().finally(() => { missionsSyncing = null; });
  return missionsSyncing;
}
function missionStatus(m) { return state.missions.pending[m.id] ? 'submitted' : state.missions.status[m.id] || 'open'; }
function openMissionCount() { return state.missions.list.filter(m => !['approved', 'submitted'].includes(missionStatus(m)) && !(m.expires && Date.now() > Date.parse(m.expires))).length; }
function renderMissionsBadge() { const n = openMissionCount(); $('missions-badge').hidden = !n; $('missions-badge').textContent = n; }

// 審核中、被退回的照片都可以收回（湘 12/23），收回就回到「等你拍」。列表重畫時沿用同一塊，展開到一半、寫著沒成功的原因都不會不見
const missionBacks = new Map();
function missionBack(m, sid, expired) {
  const key = `${m.id}/${sid || ''}`;
  if (!missionBacks.has(key)) missionBacks.set(key, takeBackBox({
    label: sid ? '收回照片' : '收回上一張',
    ask: sid ? `收回後，湘那邊就看不到這張照片了。${expired ? '這個委託已經過期，收回後不能再寄。' : '你可以重拍再寄。'}` : '收回後，湘那邊就看不到你之前寄的照片了。',
    act: () => takeBackMission(m, sid),
  }));
  return missionBacks.get(key);
}
async function takeBackMission(m, sid) {
  if (sid) {
    await syncMissions(); // 先看湘是不是剛審完，審完了結果會自己跳出來
    const pending = state.missions.pending[m.id];
    if (pending?.sid !== sid) { renderMissions(); return; }
    const cloud = storeFor(pending);
    if (!cloud || !(await takeBack(cloud, `submissions/${m.id}/${sid}`))) throw new Error(whyNot({ guest: pending.guest, photo: true }, cloud));
  } else {
    let n = 0;
    for (const cloud of [thumbCloud(), guestCloud()].filter(Boolean)) {
      const files = (await cloud.list(`submissions/${m.id}`)).sort((a, b) => Number(b.name.endsWith('.jpg')) - Number(a.name.endsWith('.jpg'))); // 先刪照片
      for (const f of files) { await cloud.remove(f.path, 'take back'); n += 1; }
    }
    if (!n) throw new Error('你現在連的雲端裡沒有這個委託的照片');
  }
  const t = await updateState(current => {
    if (sid && current.missions.pending[m.id]?.sid !== sid) return;
    delete current.missions.pending[m.id]; delete current.missions.status[m.id];
  });
  state = t.state; missionBacks.delete(`${m.id}/${sid || ''}`); renderAll(); renderMissions();
  if (sid) void dropThumb(thumbKeyFor(m.id, sid));
  missionSay(`「${m.title}」的照片收回了，湘那邊看不到了。`);
}
// 狀態寫在視窗最上面，委託很多的時候人在下面，捲上去才看得到
function missionSay(text) { $('missions-status').textContent = text; $('missions-status').scrollIntoView({ block: 'nearest' }); }

let missionTarget = null;
function renderMissions() {
  const list = [...state.missions.list].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  $('missions-list').replaceChildren(...list.map(m => {
    const st = missionStatus(m), todo = !['approved', 'submitted'].includes(st);
    const expired = st !== 'approved' && m.expires && Date.now() > Date.parse(m.expires);
    const el = document.createElement('article'); el.className = `commission${todo ? ' is-open' : ''}`;
    const pend = st === 'submitted' && state.missions.pending[m.id];
    if (pend) { const img = document.createElement('img'); img.className = 'commission__thumb'; img.alt = ''; img.hidden = true; el.append(img); void showThumb(img, { thumb: pend.thumb, key: pend.sid && thumbKeyFor(m.id, pend.sid), cloud: storeFor(pend), fallback: () => img.remove() }).then(how => { if (how !== 'fallback') img.hidden = false; }); }
    const h = document.createElement('h3'); h.textContent = m.title;
    const body = document.createElement('p'); body.textContent = m.body;
    const info = document.createElement('small');
    info.textContent = `獎勵：${describeReward(m.reward, CHARACTERS, EGGS)}${m.expires ? ` · 期限 ${new Date(m.expires).toLocaleDateString('zh-TW')}` : ''} · ${expired ? '已過期' : { open: '等你拍', submitted: '等湘審核中', approved: '已完成 ✓', rejected: '被退回，可以再拍一次', lapsed: `照片放滿 ${GUEST_KEEP_DAYS} 天自動刪了，可以再拍一次` }[st]}`;
    el.append(h, body, info);
    if (todo && state.missions.notes[m.id]) { const n = document.createElement('p'); n.className = 'commission__note'; n.textContent = `湘：${state.missions.notes[m.id]}`; el.append(n); }
    if (todo && !expired) {
      const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'btn'; btn.textContent = st === 'open' ? '拍照上傳' : '重新拍一張';
      btn.addEventListener('click', () => { missionTarget = m.id; $('mission-input').click(); });
      el.append(btn);
    }
    if (st === 'submitted' || st === 'rejected') el.append(missionBack(m, pend?.sid, expired));
    return el;
  }));
  if (!list.length) $('missions-list').replaceChildren(Object.assign(document.createElement('p'), { className: 'residents-intro', textContent: '湘還沒有出委託，等等看吧～' }));
}
async function openMissions() {
  missionBacks.clear(); renderMissions(); $('missions-status').textContent = '';
  $('missions-keep').textContent = cloudConfig() ? '照片不會自動刪除，可以自己收回。' : `照片放 ${GUEST_KEEP_DAYS} 天會自動刪除，也可以自己收回。`;
  if (!$('missions-dialog').open) { $('missions-dialog').showModal(); syncRoomActivity(); }
  if (!ready2()) return;
  $('missions-status').textContent = '同步中…';
  try { const r = await syncMissions(); $('missions-status').textContent = r.badSeal ? `有 ${r.badSeal} 個委託的印章對不上，遊戲先不收。把遊戲完全關掉再打開試試；還是不行請湘檢查審核室的印章。` : ''; } catch (err) { $('missions-status').textContent = `同步失敗：${err.message}`; }
  renderMissions();
}
$('open-missions').addEventListener('click', () => { $('function-center').close(); void openMissions(); });
$('close-missions').addEventListener('click', () => $('missions-dialog').close());
$('missions-dialog').addEventListener('close', syncRoomActivity);
$('mission-input').addEventListener('change', async () => {
  const file = $('mission-input').files?.[0]; $('mission-input').value = '';
  const id = missionTarget; missionTarget = null;
  if (!file || !id || !ready2()) return;
  $('missions-status').textContent = '上傳中…';
  try {
    const [bytes, thumb] = await Promise.all([compressPhoto(file), thumbnail(file)]);
    const sid = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    const cfg = cloudConfig() || await ensureGuest(); const viaGuest = !cloudConfig();
    await sendMail(createCloud(cfg), `submissions/${id}/${sid}`, bytes, { mission: id, sid, at: new Date().toISOString() }, 'submit photo');
    const kept = await putThumb(thumbKeyFor(id, sid), thumb); // 縮圖放倉庫；倉庫不能用才退回存在存檔裡
    const t = await updateState(current => { current.missions.pending[id] = { sid, ...(kept ? {} : { thumb }), ...(viaGuest ? { guest: true } : {}), at: new Date().toISOString() }; delete current.missions.status[id]; });
    state = t.state; renderAll(); renderMissions();
    $('missions-status').textContent = '上傳好了！等湘審核，通過會收進記憶檔案。';
    if (cloudConfig()?.kind === 'siang' && !(await msgPushOn().catch(() => true))) $('missions-status').textContent += '\n想在審完時收到通知？到「手機通知」打開「湘的消息」🔔';
  } catch (err) { missionSay(mailboxFull(err) ? `${err.message}。` : `上傳失敗：${err.message}`); }
});

// 記憶檔案
// 縮圖：存檔裡的舊縮圖 → 手機縮圖倉庫 → 雲端原圖重做一張 → 角色立繪（約會紀念本來就沒有照片）
function thumbCloud() { const c = cloudConfig(); return c ? createCloud(c) : null; }
function showMemoryThumb(img, m) {
  const fallback = () => loadWithFallback(img, characterSources(CHARACTERS[m.character]?.image || 'siang-014-date')); // 訪客的原圖放 30 天就刪，小圖也不見的話放小湘，不留空白
  return showThumb(img, { thumb: m.thumb, key: m.photo, cloud: m.photo && !m.taken ? storeFor(m) : null, fallback });
}
function openMemories() {
  const list = [...state.memories].sort((a, b) => String(b.at).localeCompare(String(a.at)));
  $('memories-intro').textContent = list.length ? `一共 ${list.length} 份記憶。` : '完成湘的委託、跟湘約會、在「問題反饋」寄東西給湘，回憶就會收在這裡。';
  $('memories-grid').replaceChildren(...list.map(m => {
    const el = document.createElement('button'); el.type = 'button'; el.className = `memory memory--${m.kind}${m.taken ? ' is-taken' : ''}`;
    const img = document.createElement('img'); img.alt = ''; void showMemoryThumb(img, m);
    const t = document.createElement('span'); t.textContent = m.title;
    const d = document.createElement('small'); d.textContent = m.taken ? '已收回' : new Date(m.at).toLocaleDateString('zh-TW');
    el.append(img, t, d); el.addEventListener('click', () => void openMemory(m)); return el;
  }));
  if (!$('memories-dialog').open) { $('memories-dialog').showModal(); syncRoomActivity(); }
}
// 收回寄給湘的照片或訊息（湘 12/23）：湘那邊刪掉，這支手機的小圖留著，拿到的獎勵也留著
async function takeBackMemory(m) {
  const cloud = storeFor(m); const thumb = cloud ? await keepThumb(m, cloud) : '';
  if (!cloud || !(await takeBack(cloud, mailBase(m)))) throw new Error(whyNot(m, cloud));
  const t = await updateState(current => { const x = current.memories.find(v => v.id === m.id); if (x) { x.taken = new Date().toISOString(); if (thumb) x.thumb = thumb; } });
  state = t.state; renderAll();
  if ($('memories-dialog').open) openMemories();
  if ($('memory-view').open && $('memory-view').dataset.id === m.id) void openMemory(state.memories.find(v => v.id === m.id) || m);
}
function paintMemoryBack(m, { gone = false, thumb = false } = {}) {
  const slot = $('memory-view-back'); slot.replaceChildren();
  if (!mailBase(m)) return; // 約會紀念沒有寄東西給湘
  if (m.taken) { slot.append(mkEl('p', 'take-back__note', `${new Date(m.taken).toLocaleDateString('zh-TW')} 收回了，湘那邊看不到${mailName(m)}。`)); return; }
  const connected = Boolean(storeFor(m)); const note = mailNote(m, { connected, gone, thumb });
  if (note) slot.append(mkEl('p', 'take-back__note', note));
  const words = gone && m.guest && m.text && pastKeep(sentAt(m)); // 照片自動刪了，寫的話還在湘那邊
  if (!connected || (gone && !words)) return;
  slot.append(takeBackBox({
    label: words ? '收回你寫的話' : `收回${mailName(m)}`,
    ask: m.photo && !words ? `收回後，湘那邊就看不到這張照片${m.text ? '和你寫的話' : ''}了。這支手機的小圖會留著${m.kind === 'mission' ? '，拿到的獎勵也不會收回' : ''}。` : '收回後，湘那邊就看不到你寫的話了。這支手機上的文字會留著。',
    act: () => takeBackMemory(m),
  }));
}
// 看完的大圖要放掉：blob: 網址沒收回，那張圖會一直佔著記憶體，直到關掉遊戲
function freeBlob(img) { if (img.src.startsWith('blob:')) URL.revokeObjectURL(img.src); }
// 每次打開、原圖到了，都換一個新的 <img>：比較晚到的小圖（或上一份的原圖）只會寫到已經拿掉的那個，清楚的照片不會又變糊
async function openMemory(m) {
  const old = $('memory-view-img'), img = old.cloneNode(); img.removeAttribute('src'); freeBlob(old); old.replaceWith(img);
  void showMemoryThumb(img, m);
  $('memory-view').dataset.id = m.id; paintMemoryBack(m);
  $('memory-view-date').textContent = `${m.kind === 'postcard' && m.feedback === 'bug' ? '回報給湘的問題' : { date: '約會紀念', postcard: m.photo ? '寄給湘的照片' : '寄給湘的話' }[m.kind] || '委託'} · ${new Date(m.at).toLocaleDateString('zh-TW')}`;
  $('memory-view-title').textContent = m.kind === 'postcard' ? (m.text || '寄給湘的照片') : m.title;
  $('memory-view-note').textContent = m.note || '';
  $('memory-view-note').hidden = !m.note;
  $('memory-view-note').dataset.label = m.kind === 'postcard' ? '湘的回覆' : '首席研究員的批註';
  if (!$('memory-view').open) $('memory-view').showModal();
  const store = m.photo && !m.taken ? storeFor(m) : null;
  if (store) {
    try {
      const bytes = await store.getBytes(m.photo);
      if (!bytes) { const thumb = Boolean(m.thumb || await getThumb(m.photo)); if (img.isConnected) paintMemoryBack(m, { gone: true, thumb }); return; }
      const big = img.cloneNode(); big.src = URL.createObjectURL(new Blob([bytes], { type: 'image/jpeg' }));
      const ok = await big.decode().then(() => true, () => false);
      if (ok && img.isConnected) img.replaceWith(big); else freeBlob(big); // 已經改看別份就不換
    } catch {} // 抓不到或打不開：留著小圖
  }
}
$('open-memories').addEventListener('click', () => { $('function-center').close(); openMemories(); void syncPostcardReplies().then(n => { if (n && $('memories-dialog').open) openMemories(); }).catch(() => {}); });
$('close-memories').addEventListener('click', () => $('memories-dialog').close());
$('memories-dialog').addEventListener('close', syncRoomActivity);
$('close-memory-view').addEventListener('click', () => $('memory-view').close());

// 約會碼：dates/<CODE>.json，湘蓋章、幾分鐘內有效、只能用一次
async function redeemDate(code) {
  if (!cloudConfig()) return '要先到「雲端與備份」連線，才能使用約會碼。';
  if (!REVIEWER_PUBLIC_JWK) return '審核員的印章還沒設定好。';
  if (state.gifts.dates.includes(code)) return '這個約會碼已經用過了。';
  const cloud = createCloud(cloudConfig());
  const file = await cloud.getJSON(`dates/${code}.json`);
  const p = file?.data?.payload;
  if (!p || p.type !== 'date' || p.code !== code || !(await verifySigned(REVIEWER_PUBLIC_JWK, file.data))) return null;
  if (Date.now() > Date.parse(p.expires)) return '這個約會碼過期了，請湘再產生一個新的。';
  if (await cloud.exists(`used/date-${code}.json`)) return '這個約會碼已經用過了。';
  await cloud.putJSON(`used/date-${code}.json`, { at: new Date().toISOString() }, 'use date code');
  const t = await updateState(current => {
    if (current.gifts.dates.includes(code)) return false;
    current.gifts.dates.push(code);
    const pick = EGGS.date.pool[p.character] ? p.character : null; // 湘在審核室可以指定孵出誰，不指定就隨機
    current.gifts.eggs.push({ egg: 'date', ...(pick ? { character: pick } : {}), from: 'date', at: new Date().toISOString() });
    current.memories.push({ id: `d-${code}`, kind: 'date', title: p.title || '今天的約會', note: String(p.note || '').slice(0, 600), at: new Date().toISOString(), character: pick || '014' });
    return pick || true;
  });
  state = t.state; renderAll();
  if (!t.result) return '這個約會碼已經用過了。';
  say('約會快樂！我收到一顆特別的蛋喔♡', 'cheer', 4000);
  return `約會快樂♡ 獲得一顆約會蛋${typeof t.result === 'string' ? `（會孵出${CHARACTERS[t.result].name}）` : ''}，今天的約會也收進記憶檔案了。到「選擇蛋」把它拿出來吧！`;
}
async function handleDateHash(url = location.href) {
  const m = String(url).match(/#.*date=([A-Za-z0-9]{6})/);
  if (!m) return;
  if (/date=/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);
  const code = m[1].toUpperCase();
  try { toast((await redeemDate(code)) || '這個約會碼不對喔。'); } catch (err) { toast(`約會碼讀取失敗：${err.message}`); }
}

/* ---------- 問題反饋（原本的寄照片給湘，湘 12/1）：回報問題（可以只寫字）、分享生活（要附照片） ---------- */
// postcards/<id>.jpg（可能沒有）、.json：玩家寄出；postcard-replies/<id>.json：湘蓋章的回覆
// 沒有邀請碼的玩家第一次寄時拿一組訪客碼（ensureGuest），寄到湘的審核室
let postcardFile = null;
let postcardKind = 'bug';
const POSTCARD_COPY = {
  bug: { intro: '遊戲哪裡怪怪的、卡住了、看不懂，都可以跟湘說。截圖可以不附。湘回覆後會出現在記憶檔案裡。', placeholder: '發生了什麼事？在哪個畫面、按了什麼？', pick: '附上截圖（可不附）', send: '送出回報' },
  life: { intro: '想跟湘分享什麼都可以，拍照或從相簿選。寄出的照片會收進記憶檔案，湘回覆後也會出現在那裡。', placeholder: '想說的話（可不填）', pick: '選一張照片', send: '寄出' },
};
function setPostcardKind(kind) {
  postcardKind = kind === 'life' ? 'life' : 'bug';
  const c = POSTCARD_COPY[postcardKind];
  $('postcard-dialog').dataset.kind = postcardKind;
  document.querySelectorAll('[data-postcard-kind]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.postcardKind === postcardKind)));
  $('postcard-intro').textContent = c.intro; $('postcard-text').placeholder = c.placeholder; $('postcard-pick-text').textContent = c.pick; $('postcard-send').textContent = c.send;
  $('postcard-status').textContent = ''; $('postcard-text-only').hidden = true;
}
document.querySelectorAll('[data-postcard-kind]').forEach(b => b.addEventListener('click', () => setPostcardKind(b.dataset.postcardKind)));
function deviceInfo() {
  let ver = ''; try { ver = localStorage.getItem('siang-collector:seen-version') || ''; } catch {}
  return [ver, `${innerWidth}×${innerHeight}`, navigator.userAgent].filter(Boolean).join(' · ').slice(0, 300);
}
$('open-postcard').addEventListener('click', () => {
  $('function-center').close();
  postcardFile = null; $('postcard-preview').hidden = true; $('postcard-pick-text').hidden = false; $('postcard-text').value = '';
  setPostcardKind(postcardKind);
  $('postcard-keep').textContent = cloudConfig() ? '照片不會自動刪除，想收回可以到記憶檔案。' : `照片放 ${GUEST_KEEP_DAYS} 天自動刪除，也能到記憶檔案收回。`;
  $('postcard-dialog').showModal(); syncRoomActivity(); showTip('feedback', $('postcard-dialog').querySelector('.postcard-kinds'), 'before');
});
$('close-postcard').addEventListener('click', () => $('postcard-dialog').close());
$('postcard-dialog').addEventListener('close', syncRoomActivity);
$('postcard-input').addEventListener('change', () => {
  const file = $('postcard-input').files?.[0]; $('postcard-input').value = '';
  if (!file) return;
  postcardFile = file;
  freeBlob($('postcard-preview')); const url = URL.createObjectURL(file); $('postcard-preview').src = url; $('postcard-preview').hidden = false; $('postcard-pick-text').hidden = true;
});
$('postcard-form').addEventListener('submit', event => { event.preventDefault(); void sendPostcard(); });
$('postcard-text-only').addEventListener('click', () => void sendPostcard(true));
async function sendPostcard(textOnly = false) { // textOnly：信箱放不下照片時，只寄寫的字
  const bug = postcardKind === 'bug';
  const text = $('postcard-text').value.trim().slice(0, 500);
  if (bug && text.length < 2) { $('postcard-status').textContent = '先寫一下發生了什麼事吧。'; $('postcard-text').focus(); return; }
  if (!bug && !postcardFile) { $('postcard-status').textContent = '先選一張照片吧。'; return; }
  $('postcard-send').disabled = true; $('postcard-text-only').hidden = true; $('postcard-status').textContent = '寄送中…';
  try {
    const cfg = cloudConfig() || await ensureGuest(); const viaGuest = !cloudConfig();
    const [bytes, thumb] = postcardFile && !textOnly ? await Promise.all([compressPhoto(postcardFile), thumbnail(postcardFile)]) : [null, ''];
    const id = `${new Date().toISOString().replace(/[-:.TZ]/g, '').slice(0, 14)}-${Math.random().toString(36).slice(2, 6)}`;
    await sendMail(createCloud(cfg), `postcards/${id}`, bytes, { id, kind: postcardKind, text, ...(bytes ? {} : { noPhoto: true }), ...(bug ? { device: deviceInfo() } : {}), at: new Date().toISOString() }, 'send postcard');
    const kept = bytes ? await putThumb(`postcards/${id}.jpg`, thumb) : true;
    const title = text ? text.split('\n')[0].slice(0, 30) : '寄給湘的照片';
    const t = await updateState(current => { current.memories.push({ id: `p-${id}`, kind: 'postcard', feedback: postcardKind, title, text, note: '', at: new Date().toISOString(), ...(kept ? {} : { thumb }), ...(bytes ? { photo: `postcards/${id}.jpg` } : {}), ...(viaGuest ? { guest: true } : {}), postcard: id }); });
    state = t.state; renderAll();
    postcardFile = null; $('postcard-preview').hidden = true; $('postcard-pick-text').hidden = false; $('postcard-text').value = '';
    $('postcard-status').textContent = textOnly ? '文字寄到了，照片這次沒有寄。湘回覆的話會出現在記憶檔案裡。' : bug ? '收到了！謝謝你告訴湘，她回覆的話會出現在記憶檔案裡。' : '寄出了！湘回覆的話會出現在記憶檔案裡。';
    say(bug || textOnly ? '已經幫你告訴湘了！' : '照片寄出去了！湘一定會很開心♡', 'happy', 3000);
  } catch (err) {
    const words = mailboxFull(err) && err.photo && text.length > 1; // 信箱放不下照片，寫的字還寄得出去
    $('postcard-status').textContent = mailboxFull(err) ? `${err.message}。${words ? '\n可以先只寄文字。' : ''}` : `寄送失敗：${err.message}`;
    $('postcard-text-only').hidden = !words;
    if (words) $('postcard-text-only').scrollIntoView({ block: 'nearest' });
  }
  finally { $('postcard-send').disabled = false; }
}
async function syncPostcardReplies() {
  if (!REVIEWER_PUBLIC_JWK) return 0;
  const waiting = state.memories.filter(m => m.kind === 'postcard' && !m.note && storeFor(m));
  if (!waiting.length) return 0;
  const lists = new Map();
  const replies = [];
  for (const m of waiting) {
    const key = m.guest ? 'guest' : 'main';
    if (!lists.has(key)) { const c = storeFor(m); lists.set(key, { cloud: c, names: new Set((await c.list('postcard-replies')).map(f => f.name)) }); }
    const { cloud, names } = lists.get(key);
    if (!names.has(`${m.postcard}.json`)) continue;
    const file = await cloud.getJSON(`postcard-replies/${m.postcard}.json`); const p = file?.data?.payload;
    if (p?.type !== 'postcard-reply' || p.id !== m.postcard || typeof p.note !== 'string' || !(await verifySigned(REVIEWER_PUBLIC_JWK, file.data))) continue;
    replies.push({ id: m.id, note: p.note.slice(0, 600) });
  }
  if (!replies.length) return 0;
  const t = await updateState(current => { for (const r of replies) { const m = current.memories.find(x => x.id === r.id); if (m && !m.note) m.note = r.note; } });
  state = t.state; renderAll();
  toast(replies.length > 1 ? `湘回覆了 ${replies.length} 則！到記憶檔案看看。` : '湘回覆你了！到記憶檔案看看。');
  return replies.length;
}

/* ---------- 挑蛋（三選一）、調皮的蛋 ---------- */
function showEggOffer() {
  const offer = state.eggOffer;
  if (!offer || $('egg-offer').open || popupBusy() || document.body.dataset.view !== 'incubate') return; // 已經離開培育室就不跳
  $('egg-offer-list').replaceChildren(...offer.map((o, i) => {
    const f = FLAVORS[o.flavor];
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = `offer-egg${o.shiny ? ' is-shiny' : ''}${o.naughty ? ' is-naughty' : ''}`; btn.dataset.offer = String(i);
    const art = document.createElement('div'); art.className = 'egg-choice__art'; const v = createEggView(EGGS.ordinary); v.setProgress(0); art.append(v.el);
    const b = document.createElement('b'); b.textContent = eggLabel(o, f.name);
    const sm = document.createElement('small'); sm.textContent = o.shiny ? '閃閃發光！' : o.naughty ? '一直在晃，好像有話想說' : f.hint;
    btn.append(art, b, sm); return btn;
  }));
  $('egg-offer').showModal(); syncRoomActivity();
}
$('egg-offer').addEventListener('cancel', event => event.preventDefault());
$('egg-offer').addEventListener('close', syncRoomActivity);
$('egg-offer-list').addEventListener('click', async event => {
  const btn = event.target.closest('[data-offer]'); if (!btn) return;
  const t = await updateState(current => {
    const o = current.eggOffer?.[Number(btn.dataset.offer)];
    if (!o) return null;
    if (current.egg.id !== 'ordinary' || current.egg.warmth > 0 || current.egg.flavor) { current.eggOffer = null; return null; }
    Object.assign(current.egg, o, { asks: [] }); current.eggOffer = null;
    current.bonus.passiveAt = new Date().toISOString();
    return o;
  });
  state = t.state; $('egg-offer').close(); renderAll();
  if (t.result) toast(t.result.shiny ? '你選了閃亮的蛋！好像會有好事發生✨' : t.result.naughty ? '這顆蛋好調皮……孵化途中它可能會提出要求喔。' : `${FLAVORS[t.result.flavor].name}放上培養架了。`);
});

function naughtyDone() { const asks = state.egg.asks || []; return asks.includes(1) && asks.includes(2); }
let eggPets = 0;
function currentRequest() { return naughtyRequest(state.egg, eggDef(state.egg.id).warmthNeeded, WISH_POOL); }
function renderEggRequest() {
  const req = currentRequest();
  $('egg-request').hidden = !req;
  if (!req) return;
  $('egg-request-text').textContent = req.type === 'pet' ? `調皮的蛋想被摸摸！點蛋 5 下（${eggPets} / 5）` : `調皮的蛋想看${req.color.color}的東西！拍給它看`;
  $('egg-request-photo').hidden = req.type !== 'color';
}
async function grantRequest(step) {
  const t = await updateState(current => {
    if (!current.egg.naughty || (current.egg.asks || []).includes(step)) return 0;
    current.egg.asks = [...(current.egg.asks || []), step];
    const need = eggDef(current.egg.id).warmthNeeded; const add = Math.min(NAUGHTY_BONUS, need - current.egg.warmth);
    current.egg.warmth += add; return add;
  });
  state = t.state; eggPets = 0; renderAll();
  if (t.result >= 0) { showGain(`+${t.result}`); toast(`調皮的蛋很滿意！溫度 +${t.result}`); }
}
function petNaughtyEgg() {
  if (eggPets >= 5) return; // 第五下已經在記了
  eggPets += 1; incubator.press(); renderEggRequest();
  if (eggPets >= 5) void grantRequest(currentRequest().step);
}
$('egg-request-input').addEventListener('change', async () => {
  const file = $('egg-request-input').files?.[0]; $('egg-request-input').value = '';
  const req = currentRequest(); if (!file || req?.type !== 'color') return;
  let ratio = 0;
  try { ratio = await analyzePhoto(file, req.color, $('photo-thumb')); } catch { toast('這張照片讀不出來，再試一次。'); return; }
  if (ratio >= PASS_RATIO) void grantRequest(req.step);
  else toast(`蛋晃了晃……${req.color.color}好像不夠多（${Math.round(ratio * 100)}%），再找找看。`);
});

/* ---------- 化石交換所 ---------- */
function openFossils() {
  $('fossil-have').textContent = `你有 ${state.fossils} 個化石碎片。抽到重複的小湘，每次會得到 ${DUPLICATE_FOSSILS} 個。`;
  $('fossil-offers').replaceChildren(...offersFor(state).map(o => {
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'fossil-offer'; btn.dataset.offer = o.id;
    // 指定小湘：化石不夠也能點進去看清單（湘 11/23：灰掉卻不知道為什麼）；只有全部收集完才停用
    const pickMin = o.id === 'pick' ? cheapestPick(state, EGGS, CHARACTERS) : 0;
    const dLeft = o.id === 'date' ? dateLeft(state) : 1;
    btn.disabled = o.id === 'pick' ? pickMin === Infinity : state.fossils < o.cost || !dLeft;
    const text = document.createElement('div'); const b = document.createElement('b'); b.textContent = o.name; const sm = document.createElement('small'); sm.textContent = o.id === 'pick' && pickMin === Infinity ? '蛋裡能孵出的小湘你都遇見了！' : o.id === 'date' ? `${o.desc}・${dLeft ? `本週還能買 ${dLeft} 顆` : '本週買完了，星期一再來'}` : o.desc; text.append(b, sm);
    const cost = document.createElement('span'); cost.textContent = o.from ? `${o.cost} 化石起` : `${o.cost} 化石`;
    btn.append(text, cost); return btn;
  }));
  renderNightShop(); renderCandyJar(); renderShop();
  $('fossil-pick').hidden = true; showFossilTab();
  if (!$('fossil-dialog').open) { $('fossil-status').textContent = ''; $('fossil-dialog').showModal(); syncRoomActivity(); showTip('fossils', $('fossil-have'), 'before'); }
}
async function doExchange(offerId, no) {
  const t = await updateState(current => exchange(current, offerId, { eggs: EGGS, chars: CHARACTERS, no }));
  state = t.state; renderAll();
  if (!t.result) { $('fossil-status').textContent = '化石不夠喔。'; return; }
  restart($('chip-fossil'), 'is-bump');
  $('fossil-status').textContent = offerId === 'lab' ? '第二個研究欄位開好了！到「研究」就能同時調配兩組配方。' : offerId === 'slot' ? `蛋架擴充到 ${state.cradle.slots} 格！到培育室就能看到副架：換蛋時，正在孵的那顆會放上去繼續保溫。` : offerId === 'energy' ? `換到 ${FOSSIL_ENERGY} 能量了！` : offerId === 'pick' ? `用 ${t.result.cost} 化石換到一顆${PICKED_EGG}，裡面是${CHARACTERS[no].name}！到「選擇蛋」把它拿出來吧。` : `換到${t.result.name}了！到「選擇蛋」把它拿出來吧。`;
  openFossils();
}
// 夜戰券（湘 11/29 選 C）：每天中午補 1 張、最多存 3 張，也能用 500 化石買
function renderNightShop() {
  const have = battle.nightTickets(state); const max = battle.NIGHT.maxTickets; const full = have >= max;
  $('night-shop-have').textContent = `持有 ${have} / ${max} 張`;
  Object.assign($('night-shop-buy'), { textContent: full ? `已經存滿 ${max} 張了` : `${battle.NIGHT.price} 化石買 1 張`, disabled: full || state.fossils < battle.NIGHT.price });
  $('night-shop-note').textContent = `討伐時打開「🌙 連戰到天亮」會用掉 1 張。每天中午 12 點補 1 張，最多存 ${max} 張`;
}
$('night-shop-buy').addEventListener('click', async () => {
  const t = await updateState(current => battle.buyNightTicket(current));
  state = t.state; renderAll();
  $('fossil-status').textContent = t.result ? `買到 1 張夜戰券！（現在 ${t.result.tickets} 張）` : '化石不夠，或夜戰券已經存滿了。';
  if (t.result) restart($('chip-fossil'), 'is-bump');
  openFossils();
});
// 星光糖罐（湘 11/26）：每種糖持有幾顆、3 顆合成高一階、用化石買（每種每週 3 顆）。
// 12/23：糖堆多了點不完 → 可以選一次合幾份；最高階的 UR 糖，認識的 UR 都 ★5 之後可以換化石
let candyBatch = 1; // 1、5 份，或 'spare'＝多的全部（留下讓認識的居民都 ★5 要用的）
const candyTimes = (r, per) => Math.min(candyBatch === 'spare' ? Infinity : candyBatch, Math.floor((candyBatch === 'spare' ? spareCandy(state, CHARACTERS, r) : candyCount(state, r)) / per));
function renderCandyJar() {
  $('candy-jar-note').textContent = `這裡的「R 糖、SR 糖…」就是星光糖。已經 ★5 的居民再遇見，會變成 2 顆同稀有度的糖，可以在圖鑑餵給同稀有度的居民升星。${MERGE_CANDY} 顆可以合成 1 顆高一階；認識的 UR 都 ★5 之後，UR 糖可以換化石。`;
  for (const b of $('candy-jar-batch').querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.dataset.batch === String(candyBatch)));
  $('candy-jar-spare').hidden = candyBatch !== 'spare';
  // 湘 11/26：原本一列塞三樣太擠 → A 一種一列：上面糖名＋持有，下面合成／買兩顆一樣大的按鈕
  $('candy-jar-rows').replaceChildren(...CANDY_TIERS.map((r, i) => {
    const have = candyCount(state, r); const top = i === CANDY_TIERS.length - 1; const left = buyLeft(state, r); const price = CANDY_PRICES[r]; const need = candyNeed(state, CHARACTERS, r);
    const row = el('div', 'candy-jar__row');
    const head = el('div', 'candy-jar__head'); head.append(el('b', null, `🍬 ${r} 糖`), el('small', null, `持有 ${have} 顆${need === null ? '' : need ? `・全部升滿要 ${need} 顆` : '・都 ★5 了'}`));
    const swap = top && canSwapCandy(state, CHARACTERS); const n = top ? (swap ? candyTimes(r, 1) : 0) : candyTimes(r, MERGE_CANDY); const show = Math.max(1, n);
    const none = !n && candyBatch === 'spare' && have >= (top ? 1 : MERGE_CANDY) && need !== 0;
    const label = top ? (swap ? `${show} 顆換 ${show * UR_CANDY_FOSSILS} 化石` : '滿星後換化石') : none ? '沒有多的' : `合成 ${show * MERGE_CANDY} → ${show} ${CANDY_TIERS[i + 1]}`;
    const merge = Object.assign(el('button', 'candy-jar__merge', label), { type: 'button', disabled: !n }); merge.dataset[top ? 'swap' : 'merge'] = r;
    const buy = Object.assign(el('button', 'candy-jar__buy', left ? `${price} 化石買 1 顆` : '本週買完了'), { type: 'button', disabled: !left || state.fossils < price }); buy.dataset.buy = r;
    const btns = el('div', 'candy-jar__btns'); btns.append(merge, buy);
    row.append(head, btns); return row;
  }));
  $('candy-jar-left').textContent = `化石購買：每種每週 ${CANDY_WEEKLY} 顆，本週還能買 ${CANDY_TIERS.map(r => `${r} ${buyLeft(state, r)}`).join('・')}`;
}
$('candy-jar-batch').addEventListener('click', event => {
  const b = event.target.closest('[data-batch]'); if (!b) return;
  candyBatch = b.dataset.batch === 'spare' ? 'spare' : Number(b.dataset.batch); renderCandyJar();
});
$('candy-jar-rows').addEventListener('click', async event => {
  const btn = event.target.closest('[data-merge],[data-swap],[data-buy]'); if (!btn || btn.disabled) return;
  const { merge, swap, buy } = btn.dataset; const r = merge || swap || buy; const times = merge ? candyTimes(r, MERGE_CANDY) : swap ? candyTimes(r, 1) : 1;
  const t = await updateState(current => merge ? mergeCandy(current, r, times) : swap ? swapCandy(current, CHARACTERS, times) : buyCandy(current, r));
  state = t.state; renderAll(); const got = t.result;
  $('fossil-status').textContent = !got ? (buy ? '化石不夠，或這週已經買完了。' : '糖不夠喔。')
    : merge ? `合成了 ${got.times} 顆 ${got.to} 星光糖！（現在 ${candyCount(state, got.to)} 顆）`
      : swap ? `${got.times} 顆 UR 星光糖換成 ${got.fossils} 化石！（還有 ${candyCount(state, 'UR')} 顆）`
        : `買到 1 顆 ${r} 星光糖！（現在 ${candyCount(state, r)} 顆，本週還能買 ${got.left} 顆）`;
  if (got && !merge) restart($('chip-fossil'), 'is-bump');
  openFossils();
});
$('chip-fossil').addEventListener('click', () => { if (guide.isUnlocked(state, 'fossils')) openFossils(); else toast(`再認識 ${guide.moreFor(state, 'fossils')} 位，就會打開「化石交換所」。`); });
$('close-fossil').addEventListener('click', () => $('fossil-dialog').close());
$('fossil-dialog').addEventListener('close', () => { endTryOn(); syncRoomActivity(); });
// 化石小舖（湘 11/29 選 B：交換所分頁「換蛋｜糖罐｜小舖」）。測試服先開
let fossilTab = 'eggs'; let tryOn = null; let bouquetOpen = false;
function showFossilTab() {
  const on = shop.shopOn; $('fossil-tabs').hidden = !on;
  for (const b of $('fossil-tabs').children) b.setAttribute('aria-selected', String(b.dataset.fossilTab === fossilTab));
  for (const pane of $('fossil-dialog').querySelectorAll('[data-fossil-pane]')) {
    if (pane.id === 'fossil-pick') { if (on && fossilTab !== 'eggs') pane.hidden = true; continue; }
    pane.hidden = on ? pane.dataset.fossilPane !== fossilTab : pane.dataset.fossilPane === 'shop';
  }
}
$('fossil-tabs').addEventListener('click', event => {
  const b = event.target.closest('[data-fossil-tab]'); if (!b) return;
  if (fossilTab === 'shop' && b.dataset.fossilTab !== 'shop') endTryOn();
  fossilTab = b.dataset.fossilTab; $('fossil-status').textContent = ''; showFossilTab();
});
function endTryOn() { if (!tryOn) return; tryOn = null; applyTheme(readTheme()); $('shop-tryon').hidden = true; renderShop(); }
function renderShop() {
  if (!shop.shopOn) return;
  const today = todayKey(); const now = readTheme();
  $('shop-themes').replaceChildren(...shop.openThemes(state).map(id => {
    const t = THEMES.find(x => x.id === id); const owned = shop.ownsShopTheme(state, id);
    const b = el('button', 'shop-theme'); b.type = 'button'; b.dataset.shopTheme = id; b.dataset.palette = id;
    b.classList.toggle('is-trying', tryOn === id); b.setAttribute('aria-pressed', String(tryOn === id));
    const pv = el('span', 'shop-theme__pv'); pv.setAttribute('aria-hidden', 'true'); pv.append(el('i'), el('i'));
    b.append(pv, el('b', null, t.name), el('small', null, owned ? (now === id ? '✓ 使用中' : '已擁有・點了套用') : tryOn === id ? '試穿中' : `🦴 ${shop.THEME_PRICE}`));
    return b;
  }));
  if (tryOn) {
    const t = THEMES.find(x => x.id === tryOn); $('shop-tryon').hidden = false;
    $('shop-tryon-text').textContent = `試穿中：${t.name}。整個畫面先換成這個顏色，關掉小舖就會換回來。`;
    Object.assign($('shop-tryon-buy'), { textContent: state.fossils < shop.THEME_PRICE ? `還差 ${shop.THEME_PRICE - state.fossils} 化石` : `${shop.THEME_PRICE} 化石買下`, disabled: state.fossils < shop.THEME_PRICE });
  } else $('shop-tryon').hidden = true;
  const sendable = Object.keys(state.dex || {}).filter(no => shop.canBouquet(state, no, today));
  $('shop-bouquet-note').textContent = `送一位居民，好感 +${BOND_GAIN.gift}。每位每天 1 束${sendable.length ? `，今天還能送 ${sendable.length} 位` : Object.keys(state.dex || {}).some(no => CHARACTERS[no] && !bondInfo(state, no, today).max) ? '，今天大家都收到了' : '。大家的好感都滿級了，不用再送'}。`;
  Object.assign($('shop-bouquet'), { textContent: `${shop.BOUQUET.cost} 化石`, disabled: false }); // 湘 11/23：灰掉卻不知道為什麼 → 都能點開名單，看是誰、為什麼不能送
  $('shop-bouquet-pick').hidden = !bouquetOpen;
  if (bouquetOpen) {
    const home = residentsFor(state.dex);
    const nos = Object.keys(state.dex || {}).filter(no => CHARACTERS[no]).sort((a, b) => (home.includes(b) - home.includes(a)) || (shop.canBouquet(state, b, today) - shop.canBouquet(state, a, today)) || a.localeCompare(b));
    $('shop-bouquet-list').replaceChildren(...nos.map(no => {
      const c = CHARACTERS[no]; const info = bondInfo(state, no, today); const b = el('button', 'fossil-pick shop-bouquet-who'); b.type = 'button'; b.dataset.bouquet = no;
      b.disabled = !shop.canBouquet(state, no, today) || state.fossils < shop.BOUQUET.cost;
      const img = document.createElement('img'); img.alt = ''; img.loading = 'lazy'; loadWithFallback(img, thumbSources(c.image));
      b.append(img, el('b', null, c.name), el('small', null, info.max ? '好感滿級' : shop.bouquetSent(state, no, today) ? '今天送過了' : `好感 Lv.${info.level}${home.includes(no) ? '・入住中' : ''}`));
      return b;
    }));
  }
  const ings = shop.todaysIngredients(state, today); const k = state.kitchen || {};
  $('shop-ings').replaceChildren(...ings.map(i => {
    const left = shop.ingredientLeft(state, i.id, today); const row = el('div', 'shop-card');
    const ic = el('span', 'shop-card__ic', i.icon); ic.setAttribute('aria-hidden', 'true');
    const text = el('div'); text.append(el('b', null, i.name), el('small', null, `今日食材・廚房有 ${k.ingredients?.[i.id] || 0} 份・還能買 ${left} 份`));
    const buy = el('button', 'shop-buy', left ? `${shop.ING_SHOP.price} 化石` : '今天買完了'); buy.type = 'button'; buy.dataset.shopIng = i.id; buy.disabled = !left || state.fossils < shop.ING_SHOP.price;
    row.append(ic, text, buy); return row;
  }));
  $('shop-ings-note').textContent = `每天換 ${shop.ING_SHOP.kinds} 種，每種限買 ${shop.ING_SHOP.perKind} 份。只賣已經解鎖章節的食材。`;
  renderDiceShop();
}
// 骰命補給（湘 12/5 選 C）：冒險卷＋帶進下一趟的護符／羽毛
function renderDiceShop() {
  const on = shop.diceShopOn(state); $('shop-dice').hidden = !on; if (!on) return;
  const sup = state.dice?.supply || []; const extra = state.dice?.extra || 0;
  $('shop-dice-note').textContent = `《以龍之名》的補給。${extra ? `加購的冒險卷還有 ${extra} 張。` : ''}${sup.length ? `下一趟會帶上：${sup.map(k => DICE_BAG[k].name).join('、')}（背包 ${sup.length}／${DICE_BAG_SIZE}）。` : '護符和羽毛會放進下一趟的背包，背包最多 3 格。'}`;
  $('shop-dice-list').replaceChildren(...Object.entries(DICE_SHOP).map(([id, it]) => {
    const left = shop.diceBuyLeft(state, id); const full = id !== 'tix' && shop.supplyFull(state); const row = el('div', 'shop-card');
    let ic; if (id === 'tix') { ic = el('span', 'shop-card__ic', '🎫'); } else { ic = el('img', 'shop-card__ic'); ic.src = `assets/storybooks/dice/icons/item-${id}.webp`; ic.alt = ''; }
    ic.setAttribute('aria-hidden', 'true');
    const txt = el('div'); txt.append(el('b', null, it.name), el('small', null, `${it.desc}這週還能買 ${left} 個。`));
    const buy = el('button', 'shop-buy', !left ? '這週買完了' : full ? '背包滿了' : `${it.price} 化石`); buy.type = 'button'; buy.dataset.shopDice = id; buy.disabled = !left || full || state.fossils < it.price;
    row.append(ic, txt, buy); return row;
  }));
  $('shop-dice-left').textContent = '每週一補貨。用到 12/31，故事收起來時沒用完的會照原價退成化石。';
}
$('shop-dice-list').addEventListener('click', async event => {
  const b = event.target.closest('[data-shop-dice]'); if (!b || b.disabled) return; const id = b.dataset.shopDice; const it = DICE_SHOP[id];
  await shopDo(current => shop.buyDiceItem(current, id), r => id === 'tix' ? `買到 1 張冒險卷！（加購的還有 ${r.extra} 張）` : `買到${it.name}！下一趟出發時會放進背包。`, '化石不夠，或這週買完了。');
});
async function shopDo(fn, ok, fail) {
  const t = await updateState(current => fn(current));
  state = t.state; renderAll();
  $('fossil-status').textContent = t.result ? ok(t.result) : fail;
  if (t.result) restart($('chip-fossil'), 'is-bump');
  renderShop(); return t.result;
}
$('shop-themes').addEventListener('click', event => {
  const b = event.target.closest('[data-shop-theme]'); if (!b) return; const id = b.dataset.shopTheme; const t = THEMES.find(x => x.id === id);
  if (shop.ownsShopTheme(state, id)) { tryOn = null; saveTheme(id); $('fossil-status').textContent = `已換成${t.name}。`; renderShop(); return; }
  if (tryOn === id) { endTryOn(); return; }
  tryOn = id; applyTheme(id); $('fossil-status').textContent = ''; renderShop();
});
$('shop-tryon-cancel').addEventListener('click', () => { endTryOn(); $('fossil-status').textContent = '換回原本的顏色了。'; });
$('shop-tryon-buy').addEventListener('click', async () => {
  const id = tryOn; if (!id) return; const name = THEMES.find(x => x.id === id).name;
  const r = await shopDo(current => shop.buyTheme(current, id), () => `買下「${name}」了！已經換上，之後也能在「主題配色」切換。`, '化石不夠喔。');
  if (r) { tryOn = null; saveTheme(id); renderShop(); }
});
$('shop-bouquet').addEventListener('click', () => { bouquetOpen = !bouquetOpen; renderShop(); if (bouquetOpen) $('shop-bouquet-pick').scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' }); });
$('shop-bouquet-list').addEventListener('click', async event => {
  const b = event.target.closest('[data-bouquet]'); if (!b || b.disabled) return; const no = b.dataset.bouquet; const name = CHARACTERS[no].name;
  await shopDo(current => shop.sendBouquet(current, no, todayKey()), r => `${name}收下花束了！好感 +${r.added}${r.up.length ? `，升到 Lv.${r.level}` : ''}♡`, `化石不夠，或${pronoun(no)}今天已經收過了。`);
});
$('shop-ings').addEventListener('click', async event => {
  const b = event.target.closest('[data-shop-ing]'); if (!b || b.disabled) return; const i = kitchen.ING[b.dataset.shopIng];
  await shopDo(current => shop.buyIngredient(current, i.id, todayKey()), r => `買到 1 份${i.name}！（廚房有 ${r.have} 份）`, '化石不夠，或今天這種買完了。');
});
$('fossil-offers').addEventListener('click', event => {
  const btn = event.target.closest('[data-offer]'); if (!btn || btn.disabled) return;
  if (btn.dataset.offer !== 'pick') { void doExchange(btn.dataset.offer); return; }
  const list = pickable(state, EGGS, CHARACTERS);
  const min = cheapestPick(state, EGGS, CHARACTERS);
  const note = document.createElement('p'); note.className = 'fossil-pick-note';
  note.textContent = state.fossils < min ? `現在最便宜的一位要 ${min} 化石，還差 ${min - state.fossils} 個，先存起來吧！` : '';
  $('fossil-pick-list').replaceChildren(...(note.textContent ? [note] : []), ...PICK_TIERS.flatMap(r => {
    const nos = list.filter(no => CHARACTERS[no].rarity === r); if (!nos.length) return [];
    const cost = PICK_COSTS[r];
    const head = document.createElement('p'); head.className = 'fossil-pick-tier'; head.textContent = `${r} · 每位 ${cost} 化石${state.fossils < cost ? `（還差 ${cost - state.fossils}）` : ''}`;
    return [head, ...nos.map(no => {
      const c = CHARACTERS[no]; const b = document.createElement('button'); b.type = 'button'; b.className = 'fossil-pick'; b.dataset.pick = no;
      b.disabled = state.fossils < pickCost(CHARACTERS, no);
      const img = document.createElement('img'); img.alt = ''; loadWithFallback(img, thumbSources(c.image));
      b.append(img, `${noLabel(c.no)} · ${pickCost(CHARACTERS, no)}`); return b;
    })];
  }));
  $('fossil-pick').hidden = false;
  $('fossil-pick').scrollIntoView({ block: 'nearest' });
});
$('fossil-pick-list').addEventListener('click', event => { const b = event.target.closest('[data-pick]'); if (b && !b.disabled) void doExchange('pick', b.dataset.pick); });

/* ---------- 額外能量：見面禮、隨手收藏、自動保溫 ---------- */
// 見面禮和簽到一次領完（健檢 E15）；轉盤要押能量，只問要不要轉，不自動轉
function giftDue() { return state.seenIntro && (giftReady(state, todayKey()) || !checkedToday(state)); }
async function collectGift() {
  const t = await updateState(current => ({ energy: claimGift(current, todayKey()), sign: monthlyCheckIn(current) }));
  state = t.state; renderAll();
  const { energy, sign } = t.result; if (!energy && !sign) return;
  if (energy) restart($('chip-energy'), 'is-bump');
  const won = sign?.rewards || []; const told = sign && (won.length || guide.isUnlocked(state, 'checkin'));
  toast([energy && `見面禮 +${energy} 能量`, told && `簽到第 ${sign.count} 天${won.length ? `，拿到${won.map(r => r.label).join('、')}` : ''}`].filter(Boolean).join('，'));
  const spin = guide.isUnlocked(state, 'wheel') && spinsLeft(state) > 0;
  say(`${won.some(r => r.egg) ? '一整個月都有來找我！這顆星光蛋送你♡' : '見面禮送到了！'}${spin ? '要順便轉一下轉盤嗎？' : ''}`, 'happy', spin ? 7000 : 2600, spin ? 'wheel' : undefined);
  queueRecall(spin ? 8000 : 4000);
}
$('daily-gift').addEventListener('click', collectGift);

function renderSnap() {
  const n = snapsToday(state, todayKey());
  $('snap-count').textContent = `今天 ${n} / ${SNAP.perDay}`;
  $('snap-label').classList.toggle('is-done', n >= SNAP.perDay);
  $('snap-label').firstChild.textContent = n >= SNAP.perDay ? '明天再拍' : '拍一張';
}
const SNAP_CHEERS = [
  '第一張收藏！今天也一起發現小美好吧～', '好可愛的東西！你的眼光真好。', '收藏冊越來越熱鬧了！', '這張我好喜歡，可以偷偷存起來嗎？', '已經五張了！今天的世界很漂亮對吧？',
  '你連這個都注意到了，好厲害！', '小湘們排隊在看你拍的照片喔。', '每一張都是今天的小禮物。', '再一張就收集滿了，加油！', '今天的十張都收集好了！謝謝你帶我看見這麼多。',
];
// 拍照共用：今天拍過幾乎一樣的照片就提醒
async function freshPhoto(file) {
  let hash;
  try { hash = await photoHash(file); } catch { return { error: true }; }
  if (photoSeen(state, hash, todayKey(), similarPhoto)) return { duplicate: true, hash };
  return { hash };
}
const DUPLICATE_PHOTO = '這張好像今天拍過了，換一個東西拍拍看吧～';
$('snap-input').addEventListener('change', async () => {
  const file = $('snap-input').files?.[0];
  $('snap-input').value = '';
  if (!file) return;
  const photo = await freshPhoto(file);
  if (photo.error) { toast('這張照片讀不出來，再拍一次試試。'); return; }
  if (photo.duplicate) { toast(DUPLICATE_PHOTO); return; }
  const t = await updateState(current => { const r = takeSnap(current, todayKey()); if (r) rememberPhoto(current, photo.hash, todayKey()); return r; });
  state = t.state; renderAll();
  if (t.result) { void saveSnap(file); restart($('chip-energy'), 'is-bump'); toast(`${SNAP_CHEERS[Math.min(SNAP_CHEERS.length, state.bonus.snaps.count) - 1]} +${t.result} 能量`); }
  else toast('今天的隨手收藏已經滿了，明天再拍吧。');
});

async function tickPassive() {
  const t = await updateState(current => accruePassive(current, EGGS));
  state = t.state;
  if (t.result) { renderAll(); if (document.body.dataset.view === 'incubate') showGain(`+${t.result}`); }
  return t.result;
}

/* ---------- 雲端：備份、還原與暗號 ---------- */
const BACKUP_KEYS = [THEME_KEY, 'siang-collector:v1', ROOM_KEY, PRESENTER_KEY, 'siang-collector:dex-mode:v1'];
const LAST_BACKUP_KEY = 'siang-collector:cloud-backup:v1';
const lastBackup = () => { try { return localStorage.getItem(LAST_BACKUP_KEY); } catch { return null; } };

function renderCloud(message = '') {
  const config = cloudConfig();
  const siang = config?.kind === 'siang';
  $('cloud-invite').value = '';
  $('cloud-invite').placeholder = siang ? '已儲存（要更換再貼上新的）' : 'SIANG-……';
  $('cloud-repo').value = config?.repo || $('cloud-repo').value;
  $('cloud-token').value = '';
  $('cloud-token').placeholder = config && !siang ? '已儲存（要更換再貼上新的）' : 'github_pat_…';
  if (config && !siang) $('cloud-legacy').open = true;
  $('cloud-save').textContent = config ? '更新連線' : '連線';
  $('cloud-backup').hidden = !config;
  $('cloud-restore-confirm').hidden = true;
  const last = lastBackup();
  $('cloud-last').textContent = last ? `上次備份：${new Date(last).toLocaleString('zh-TW')}（每天打開遊戲時自動備份）` : '還沒有備份過';
  $('cloud-status').textContent = message;
  renderLocalSave();
  void renderPush();
}
// 手機通知（11/25 起）：開關都在「手機通知」（js/notify-ui.js），這裡只放一個入口給有邀請碼的玩家
async function renderPush() {
  $('cloud-push').hidden = cloudConfig()?.kind !== 'siang';
}
$('push-toggle').addEventListener('click', () => { $('cloud-dialog').close(); notifyUI.open(); });

// 進度大小：圖鑑幾位為主，孵化次數次之。用來防止「進度不見的新手機」一連上雲端就把舊備份蓋掉（11/19）
function progressOf(saveText) {
  try { const s = typeof saveText === 'string' ? JSON.parse(saveText) : saveText; return Object.keys(s?.dex || {}).length * 10000 + (s?.hatched || 0); } catch { return 0; }
}
function describeSave(data) {
  try { const s = JSON.parse(data.keys['siang-collector:v1']); return `${new Date(data.at).toLocaleString('zh-TW')}：圖鑑 ${Object.keys(s.dex || {}).length} 位、孵化 ${s.hatched || 0} 次`; } catch { return new Date(data.at).toLocaleString('zh-TW'); }
}
// 雲端上進度最多的那份備份（latest 和每天的備份都看）
async function bestCloudBackup(cloud) {
  const files = new Set(['backups/latest.json']);
  try { for (const f of await cloud.list('backups')) if (f.type === 'file' && /\.json$/.test(f.name)) files.add(`backups/${f.name}`); } catch {}
  let best = null;
  for (const path of files) {
    try {
      const file = await cloud.getJSON(path); const data = file?.data;
      if (data?.app !== 'siang-collector' || !data.keys?.['siang-collector:v1']) continue;
      const score = progressOf(data.keys['siang-collector:v1']);
      if (!best || score > best.score || (score === best.score && data.at > best.data.at)) best = { path, data, score };
    } catch {}
  }
  return best;
}
let forceBackup = false;
async function backupNow({ auto = false } = {}) {
  const config = cloudConfig();
  if (!config) throw new Error('還沒連線');
  const cloud = createCloud(config);
  const local = progressOf(localStorage.getItem('siang-collector:v1'));
  const best = await bestCloudBackup(cloud);
  if (best && best.score > local && !forceBackup) {
    const err = new Error(`雲端上有進度比這支手機多的備份（${describeSave(best.data)}），先不備份，免得蓋掉它。要找回進度請按「從雲端還原」。${auto ? '' : '確定要用這支手機的進度覆蓋，請再按一次「立即備份」。'}`);
    err.regress = true; if (!auto) forceBackup = true; throw err;
  }
  forceBackup = false;
  const keys = {};
  for (const k of BACKUP_KEYS) { try { const v = localStorage.getItem(k); if (v !== null) keys[k] = v; } catch {} }
  const data = { app: 'siang-collector', v: 1, at: new Date().toISOString(), keys };
  await cloud.putJSON('backups/latest.json', data, 'backup: latest', { overwrite: true });
  await cloud.putJSON(`backups/${todayKey()}.json`, data, `backup: ${todayKey()}`, { overwrite: true });
  try { localStorage.setItem(LAST_BACKUP_KEY, data.at); } catch {}
  await pruneBackups(cloud, best?.path);
  return data.at;
}
// 每天的備份只留最近 7 份（湘 11/20：雲端容量有限）；latest 和進度最多的那份永遠不刪
const BACKUP_KEEP = 7;
async function pruneBackups(cloud, keepPath) {
  try {
    const dated = (await cloud.list('backups')).filter(f => f.type === 'file' && /^\d{4}-\d{2}-\d{2}\.json$/.test(f.name)).map(f => f.name).sort().reverse();
    for (const name of dated.slice(BACKUP_KEEP)) if (`backups/${name}` !== keepPath) await cloud.remove(`backups/${name}`, 'prune old backup');
  } catch {} // 刪不掉就下次再說，不影響備份本身
}

async function autoBackup() {
  const last = lastBackup();
  if (!cloudConfig() || (last && todayKey(new Date(last)) === todayKey())) return;
  try { await backupNow({ auto: true }); } catch (err) { if (err.regress) renderCloud(err.message); }
}

// 12/8 ㄊ一：結果那行字原本固定在視窗最底下，按「從雲端還原」後要滑到底才看得到，以為沒反應。
// 改成：按了哪一區的按鈕，訊息就搬到那一區下面，並捲到看得到的地方
{
  let near = null;
  $('cloud-dialog').addEventListener('click', (e) => { const b = e.target.closest?.('button'); if (b) near = b.closest('.cloud-backup, .cloud-local, form') || null; }, true);
  new MutationObserver(() => {
    const st = $('cloud-status'); if (!st.textContent || !$('cloud-dialog').open) return;
    if (near && near.nextElementSibling !== st && near.parentNode) near.after(st);
    try { st.scrollIntoView({ block: 'nearest' }); } catch {}
  }).observe($('cloud-status'), { childList: true, characterData: true, subtree: true });
}
$('open-cloud').addEventListener('click', () => { $('function-center').close(); renderCloud(); $('cloud-dialog').showModal(); syncRoomActivity(); });
$('close-cloud').addEventListener('click', () => $('cloud-dialog').close());
$('cloud-dialog').addEventListener('close', syncRoomActivity);
$('cloud-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const invite = $('cloud-invite').value.trim();
  if (invite || (cloudConfig()?.kind === 'siang' && !$('cloud-repo').value.trim())) {
    const token = invite || cloudConfig().token;
    if (!isInvite(token)) { $('cloud-status').textContent = '邀請碼看起來不太對，要是 SIANG- 開頭的那一串。'; return; }
    $('cloud-save').disabled = true; $('cloud-status').textContent = '連線中…';
    try {
      const me = await createCloud({ kind: 'siang', token }).test();
      saveCloudConfig({ kind: 'siang', token, name: me.name });
      renderCloud(`連線成功！歡迎，${me.name}～`);
      void autoBackup().then(() => renderCloud($('cloud-status').textContent));
    } catch (err) { $('cloud-status').textContent = `連不上：${err.message}`; }
    finally { $('cloud-save').disabled = false; }
    return;
  }
  const repo = $('cloud-repo').value.trim().replace(/^https:\/\/github\.com\//, '').replace(/\/$/, '');
  const token = $('cloud-token').value.trim() || cloudConfig()?.token || '';
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo) || !token) { $('cloud-status').textContent = '請貼上湘給你的邀請碼（舊方式才需要資料庫名稱和通行碼）。'; return; }
  $('cloud-save').disabled = true; $('cloud-status').textContent = '連線中…';
  try {
    const info = await createCloud({ repo, token }).test();
    saveCloudConfig({ repo, token });
    renderCloud(info.private ? '連線成功！' : '連線成功，但這個資料庫是公開的。照片和備份請改放在私人資料庫。');
    void autoBackup().then(() => renderCloud($('cloud-status').textContent));
  } catch (err) { $('cloud-status').textContent = `連不上：${err.message}`; }
  finally { $('cloud-save').disabled = false; }
});
$('cloud-backup-now').addEventListener('click', async () => {
  $('cloud-backup-now').disabled = true; $('cloud-status').textContent = '備份中…';
  try { await backupNow(); renderCloud('備份完成。'); } catch (err) { $('cloud-status').textContent = err.regress ? err.message : `備份失敗：${err.message}`; }
  finally { $('cloud-backup-now').disabled = false; }
});
let pendingRestore = null;
// 還原後重新整理，打開「雲端與備份」告訴玩家有沒有成功、現在有幾位小湘（11/19 湘：按了還原不知道有沒有成功）
const RESTORED_KEY = 'siang-collector:restored:v1';
function showRescued() {
  let info = null; try { info = JSON.parse(localStorage.getItem(MIRROR_RESCUED_KEY) || 'null'); localStorage.removeItem(MIRROR_RESCUED_KEY); } catch {}
  if (!info) return;
  toast(`剛剛的存檔不見了，已經用手機裡的備份救回來（圖鑑 ${Object.keys(state.dex || {}).length} 位）。`);
}
function showRestoreResult() {
  let info = null; try { info = JSON.parse(localStorage.getItem(RESTORED_KEY) || 'null'); localStorage.removeItem(RESTORED_KEY); } catch {}
  if (!info) return;
  const now = progressOf(localStorage.getItem('siang-collector:v1'));
  const ok = now >= info.expect;
  renderCloud(ok ? `✅ 還原成功！現在圖鑑有 ${Object.keys(state.dex || {}).length} 位小湘、孵化 ${state.hatched || 0} 次。（用的是 ${info.from} 的備份）` : '⚠️ 還原好像沒有成功，進度跟備份對不起來。請截圖給湘，先不要按「立即備份」。');
  $('cloud-dialog').showModal(); syncRoomActivity();
}
$('cloud-restore').addEventListener('click', async () => {
  $('cloud-status').textContent = '讀取雲端備份…';
  try {
    const best = await bestCloudBackup(createCloud(cloudConfig()));
    if (!best) { $('cloud-status').textContent = '雲端還沒有備份。'; return; }
    pendingRestore = best.data;
    const saved = JSON.parse(best.data.keys['siang-collector:v1']);
    $('cloud-status').textContent = `找到進度最多的備份（${describeSave(best.data)}、能量 ${saved.energy || 0}）。`;
    $('cloud-restore-confirm').hidden = false;
  } catch (err) { $('cloud-status').textContent = `讀取失敗：${err.message}`; }
});
// 還原：一份一份寫進去，中途寫不進去（通常是手機空間滿了）就把已經寫的換回原本的，並告訴玩家（12/1）
function applyBackup(data) {
  const before = {};
  for (const k of BACKUP_KEYS) { try { before[k] = localStorage.getItem(k); } catch { before[k] = null; } }
  try {
    for (const [k, v] of Object.entries(data.keys)) if (BACKUP_KEYS.includes(k) && typeof v === 'string') localStorage.setItem(k, v);
  } catch (err) {
    for (const [k, v] of Object.entries(before)) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch {} }
    return `還原失敗：手機的儲存空間好像不夠（${err.name || err.message}）。清出一點空間再試一次，原本的進度沒有動到。`;
  }
  if (typeof data.local?.name === 'string') setPlayerName(data.local.name); // 只有「下載存檔」的檔案有名字
  try { localStorage.setItem(RESTORED_KEY, JSON.stringify({ from: describeSave(data), expect: progressOf(data.keys['siang-collector:v1']) })); } catch {}
  try { localStorage.setItem(MIRROR_RESET_KEY, '1'); } catch {} // 玩家自己選的還原：手機裡的第二份別把它換回去（js/save-mirror.js）
  location.reload();
  return '';
}
$('cloud-restore-confirm').addEventListener('click', () => {
  if (!pendingRestore) return;
  const msg = applyBackup(pendingRestore);
  if (msg) { $('cloud-status').textContent = msg; $('cloud-restore-confirm').hidden = true; pendingRestore = null; }
});

/* ---------- 本機存檔檔案（12/1）：沒有邀請碼也能把進度帶走 ---------- */
// 檔案格式跟雲端備份一樣（{ app, v, at, keys }），所以還原走同一條路
const SAVE_FILE_MAX = 20_000_000; // 手機最多存得下五百萬字左右，比這大的一定不是存檔，不讀進來（免得手機卡死）
function backupData() {
  const keys = {};
  for (const k of BACKUP_KEYS) { try { const v = localStorage.getItem(k); if (v !== null) keys[k] = v; } catch {} }
  // 存檔被保護、沒寫回的時候，localStorage 裡的就是原本那份，照樣帶走
  return { app: 'siang-collector', v: 1, at: new Date().toISOString(), keys };
}
async function giveFile(name, text) {
  const blob = new Blob([text], { type: 'application/json' });
  // iPhone 的主畫面 App 有時候不能直接下載：能分享檔案就用分享（存到「檔案」或傳給湘）
  try {
    const file = new File([blob], name, { type: 'application/json' });
    if (navigator.canShare?.({ files: [file] }) && matchMedia('(display-mode: standalone)').matches) { await navigator.share({ files: [file], title: name }); return true; }
  } catch (err) { if (err?.name === 'AbortError') return false; } // 他自己關掉分享選單
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  return true;
}
function renderLocalSave() {
  const lost = unreadableSave();
  $('local-rescue').hidden = !lost;
  $('local-confirm').hidden = true;
}
// 下載存檔：設定、放到主畫面、認識十位的提醒都用這個。名字只跟著這個檔案走，不進雲端備份。
// 回傳 null＝這支手機還沒有存檔、false＝他在分享選單按了取消
async function downloadSave() {
  const data = backupData();
  if (!data.keys['siang-collector:v1']) return null;
  if (playerName()) data.local = { name: playerName() };
  return await giveFile(`between-pages-save-${todayKey()}.json`, JSON.stringify(data)) && data;
}
$('local-export').addEventListener('click', async () => {
  const data = await downloadSave();
  if (data !== false) $('cloud-status').textContent = data ? `已經做好存檔檔案（${describeSave(data)}）。換手機時在這裡按「從檔案還原」就好。` : '這支手機還沒有存檔。';
});
// 開場信的「我有存檔」：這時候還沒開始玩，選好檔案就直接還原，不用再確認一次
let pickTell = null;
function pickSave(tell) { pickTell = tell; $('local-import-file').click(); }
$('local-import').addEventListener('click', () => { pickTell = null; $('local-import-file').click(); });
$('local-import-file').addEventListener('change', async (e) => {
  const file = e.target.files?.[0]; e.target.value = '';
  const direct = pickTell; pickTell = null;
  const tell = direct || (message => { $('cloud-status').textContent = message; });
  if (!file) return;
  if (file.size > SAVE_FILE_MAX) { tell('這個檔案太大了，不像是頁間居民的存檔。'); return; }
  let data = null;
  try { data = JSON.parse(await file.text()); } catch {}
  const save = data?.app === 'siang-collector' ? data.keys?.['siang-collector:v1'] : null;
  if (!save) { tell('這不是頁間居民的存檔檔案。'); return; }
  if (!checkSaveText(save).ok) { tell('這份存檔這一版的遊戲讀不懂，先不還原。請把檔案傳給湘。'); return; }
  if (direct) { const message = applyBackup(data); if (message) tell(message); return; }
  pendingRestore = data;
  const local = progressOf(localStorage.getItem('siang-collector:v1'));
  $('cloud-status').textContent = `檔案裡是 ${describeSave(data)}。${progressOf(save) < local ? '⚠️ 比這支手機現在的進度少，' : ''}確定要用它覆蓋這支手機的進度嗎？`;
  $('local-confirm').hidden = false;
});
// 之前讀不懂而另存的舊存檔：先下載給湘；如果這版讀得懂了，也可以直接救回來。開場信的「我有存檔」也用這三個
function lostBackup() { return { app: 'siang-collector', v: 1, at: new Date().toISOString(), keys: { 'siang-collector:v1': unreadableSave() } }; }
function lostSave() {
  const raw = unreadableSave(); if (!raw) return null;
  const { ok, state: saved } = checkSaveText(raw);
  return { ok, count: ok ? Object.keys(saved.dex || {}).length : 0 };
}
async function giveLostSave() {
  const given = await giveFile(`between-pages-old-save-${todayKey()}.json`, JSON.stringify({ ...lostBackup(), rescue: true }));
  return given && '下載好了，把這個檔案傳給湘就好。舊存檔還留在這支手機裡。';
}
function restoreLostSave() { return applyBackup(lostBackup()); }
$('local-rescue-get').addEventListener('click', () => { if (unreadableSave()) void giveLostSave(); });
$('local-rescue-try').addEventListener('click', () => {
  const raw = unreadableSave(); if (!raw) return;
  if (!checkSaveText(raw).ok) { $('cloud-status').textContent = '這份舊存檔這一版還是讀不懂，請先按「下載」傳給湘。'; return; }
  pendingRestore = lostBackup();
  $('cloud-status').textContent = `找回來的舊存檔：圖鑑 ${Object.keys(JSON.parse(raw).dex || {}).length} 位。確定要用它覆蓋現在的進度嗎？（現在的進度建議先按「下載存檔」留一份）`;
  $('local-confirm').hidden = false;
});
$('local-confirm').addEventListener('click', () => {
  if (!pendingRestore) return;
  const msg = applyBackup(pendingRestore);
  if (msg) { $('cloud-status').textContent = msg; $('local-confirm').hidden = true; pendingRestore = null; }
});
$('local-rescue-drop').addEventListener('click', () => {
  if (!confirm('確定不要這份舊存檔了嗎？刪掉就找不回來了。')) return;
  clearUnreadableSave(); renderLocalSave();
});
$('cloud-disconnect').addEventListener('click', () => { saveCloudConfig(null); $('cloud-repo').value = ''; $('cloud-invite').value = ''; renderCloud('已中斷連線，這支手機不再保存通行碼。'); });

// 暗號：正規化 → 雜湊 → 讀 codes/<雜湊>.json → 驗證湘的簽章 → 檢查期限與是否用過 → 發獎勵
async function redeemCode(text) {
  const maybeDate = String(text || '').trim().toUpperCase();
  if (DATE_CODE.test(maybeDate)) { const r = await redeemDate(maybeDate); if (r) return r; }
  const phrase = normalizeCode(text);
  if (!phrase) return '先輸入暗號喔。';
  if (!REVIEWER_PUBLIC_JWK) return '審核員的印章還沒設定好，請湘先完成審核頁的設定。';
  const hash = await sha256Hex(phrase);
  const gift = await redeemGiftCode(hash);
  if (gift) return gift;
  const config = cloudConfig();
  if (!config) return '暗號好像不對……再想想看？\n（湘私下給你的暗號，要先到「雲端與備份」連線才能兌換）';
  const cloud = createCloud(config);
  const file = await cloud.getJSON(`codes/${hash}.json`);
  if (!file) return state.gifts.redeemed.includes(hash) ? '這個暗號已經兌換過了。' : '暗號好像不對……再想想看？';
  const signed = file.data;
  const p = signed.payload;
  if (!(await verifySigned(REVIEWER_PUBLIC_JWK, signed)) || p?.type !== 'code' || p.hash !== hash) return '這個暗號的印章不對，無法兌換。';
  if (!validReward(p.reward, CHARACTERS)) return newerGiftText([p.reward]) || '這個暗號的禮物這一版遊戲讀不懂，請把畫面截圖傳給湘。';
  if (p.expires && Date.now() > Date.parse(p.expires)) return '這個暗號已經過期了。';
  const once = p.once !== false;
  // 一次性暗號：全世界只能兌換一次；可重複的暗號：每天可以兌換一次
  const mark = once ? hash : `${hash}:${todayKey()}`;
  if (state.gifts.redeemed.includes(mark)) return once ? '這個暗號已經兌換過了。' : '這個暗號今天已經兌換過了，明天再來吧。';
  if (once && await cloud.exists(`redeemed/${hash}.json`)) return '這個暗號已經被兌換過了。';
  if (once) await cloud.putJSON(`redeemed/${hash}.json`, { at: new Date().toISOString() }, 'redeem code');
  const transaction = await updateState(current => {
    if (current.gifts.redeemed.includes(mark)) return false;
    applyReward(current, p.reward, 'code'); current.gifts.redeemed.push(mark); return true;
  });
  state = transaction.state; renderAll();
  if (!transaction.result) return '這個暗號已經兌換過了。';
  return `兌換成功！獲得${describeReward(p.reward, CHARACTERS, EGGS)}。${p.reward.type === 'energy' ? '' : '\n到培育室的「選擇蛋」把它拿出來吧。'}`;
}
// 全服兌換碼（湘 11/27）：湘在脆或 LINE 公布，不用邀請碼；每份存檔只能領一次（記在 gifts.redeemed 的 gc:<雜湊>）
// 回傳要顯示的文字；這組碼不存在時回傳 null，交給下面的舊暗號流程
async function redeemGiftCode(hash) {
  if (IS_TEST) return null; // 測試服不連後台
  const mark = `gc:${hash}`;
  const { status, data } = await publicApi('GET', `/giftcode/${hash}`);
  if (status === 404) return state.gifts.redeemed.includes(mark) ? '這組兌換碼已經領過了。' : null;
  if (status !== 200) return status === 0 && !cloudConfig() ? '網路連線不穩，等一下再試試看。' : null;
  const p = data?.signed?.payload;
  if (p?.type !== 'giftcode' || p.hash !== hash || !(await verifySigned(REVIEWER_PUBLIC_JWK, data.signed))) return '這組兌換碼的印章不對，無法兌換。';
  const gifts = rewardList(p, CHARACTERS);
  if (!gifts?.length) return newerGiftText(Array.isArray(p.rewards) ? p.rewards : [p.reward]) || '這組兌換碼的禮物這一版遊戲讀不懂，請把畫面截圖傳給湘。';
  if (state.gifts.redeemed.includes(mark)) return '這組兌換碼已經領過了，每個人只能領一次喔。';
  if (p.expires && Date.now() > Date.parse(p.expires)) return '這組兌換碼已經過期了。';
  const claim = await publicApi('POST', `/giftcode/${hash}/claim`, { token: claimToken() });
  if (claim.status === 409) return claim.data?.claimed ? '這組兌換碼已經領過了，每個人只能領一次喔。' : '這組兌換碼已經被領完了，下次早點來！';
  if (claim.status === 429) return '這個網路今天已經領過好幾次這組碼了，明天再試試看。';
  if (claim.status !== 200) return '兌換失敗，等一下再試試看。';
  const transaction = await updateState(current => {
    if (current.gifts.redeemed.includes(mark)) return false;
    for (const r of gifts) applyReward(current, r, 'giftcode');
    current.gifts.redeemed.push(mark); return true;
  });
  state = transaction.state; renderAll();
  if (!transaction.result) return '這組兌換碼已經領過了。';
  return `兌換成功！獲得${giftText(gifts)}。${gifts.some(rewardIsEgg) ? '\n到培育室的「選擇蛋」把它拿出來吧。' : ''}${gifts.some(r => r.type === 'beta') ? '\n關掉這個視窗後遊戲會重新整理一次，之後到選單「冒險」就能翻開骰命之書。' : ''}`;
}
$('open-code').addEventListener('click', () => { $('function-center').close(); $('code-input').value = ''; $('code-status').textContent = ''; $('code-dialog').showModal(); syncRoomActivity(); });
$('close-code').addEventListener('click', () => $('code-dialog').close());
$('code-dialog').addEventListener('close', syncRoomActivity);
// 骰命之書內測（湘 11/29）：剛拿到資格的存檔要重新載入一次，DI 居民和骰命蛋才會出現（eggs.js 載入時讀 state.dice.beta）
function diceBetaPending() { return Boolean(state?.dice?.beta) && !CHARACTERS['DI-002']; }
$('code-dialog').addEventListener('close', () => { if (diceBetaPending()) location.reload(); });
$('code-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  $('code-submit').disabled = true; $('code-status').textContent = '確認中…';
  try { $('code-status').textContent = await redeemCode($('code-input').value); }
  catch (err) { $('code-status').textContent = `兌換失敗：${err.message || '連線問題'}`; }
  finally { $('code-submit').disabled = false; }
});

startChats(room, () => homeAmbience());
attachSnackDrag($('snack'), {
  canDrag: () => snacksLeft(state, todayKey()) > 0 && room.residents().length > 0,
  onTap: () => toast(snacksLeft(state, todayKey()) > 0 ? '按住布丁，拖到小湘身上餵她吃吧！' : '今天的布丁吃完了，明天再來～'),
  onBlocked: () => toast(snacksLeft(state, todayKey()) > 0 ? '家裡現在沒有人可以餵，先安排居民入住吧～' : '今天的布丁吃完了，明天再來～'),
  onDrop: async (no) => {
    if (!no) { toast('要把布丁放到小湘身上喔。'); return; }
    const t = await updateState(current => { const energy = feedSnack(current, todayKey()); return { energy, bond: energy ? gainBond(current, no, 'snack', todayKey()) : null }; });
    state = t.state; renderAll();
    if (!t.result.energy) { toast('今天的布丁吃完了，明天再來～'); return; }
    if (t.result.bond?.up.length) queueBondUps([{ no, up: t.result.bond.up }]);
    if (t.result.bond?.added && capLeft(state, no, todayKey()) === 0) rotateFullResidents([no], 2200);
    room.happy(no); room.hearts(no, 6); room.bubble(no, MO_SNACK_LINES[no] || ['布丁好好吃！謝謝你～', '是我最喜歡的焦糖口味！', '再一口……就一口！'][Math.floor(Math.random() * 3)]);
    restart($('chip-energy'), 'is-bump'); toast(`${CHARACTERS[no].name}吃得好開心！+${t.result.energy} 能量${t.result.bond?.added ? ` · ♡+${t.result.bond.added}` : ''}`);
  },
});

setupThemes({ onOpen: syncRoomActivity, owned: () => new Set([...events.ownedThemes(state), ...(state.shop?.themes || [])]), visible: t => !t.shop || shop.themeOpen(state, t.id) || (state.shop?.themes || []).includes(t.id) });
const notifyUI = setupNotify({ getState: loadState, onOpen: syncRoomActivity });
for (const id of ['home-errand', 'open-errands']) $(id).querySelector('svg')?.replaceWith(featureIcon('errand'));
await breathe();
renderBadges();
await breathe();
renderPages();
renderExplore();
globalThis.__siangBootDone ? globalThis.__siangBootDone() : (globalThis.__siangBooted = true); // index.html 的開機守門員看這個：首頁畫好了（12/1）
void afterBoot({ residentTalk, hasResidents: Boolean(Object.keys(state.dex).length) }).catch(() => {});
// 開遊戲後不久，如果今天有相遇紀念日、首頁也沒有別的視窗，就先講紀念日（12/1）
setTimeout(async () => {
  const free = !document.hidden && document.body.dataset.view === 'home' && !document.querySelector('dialog[open]') && !$('bubble').classList.contains('is-open');
  const said = free && await sayAnniversary().catch(() => false);
  queueRecall(said ? 12000 : 0);
}, 6000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) queueRecall(4000); }); // 隔天切回遊戲（沒有重開）也會提
setTimeout(showRescued, 1000); // 12/8：存檔從手機裡的第二份救回來時，告訴玩家一聲
setTimeout(showRestoreResult, 900); // 等開場切換畫面（showView 會關掉所有彈窗）跑完再打開
void autoBackup().catch(() => {}).then(() => syncFromCloud(true));
if (cloudConfig()?.kind === 'siang') void msgPushOn().then((on) => on && refreshPush(cloudConfig().token)).catch(() => {});
// 回家／討伐提醒：存檔一變就重排（等 1.5 秒、內容一樣不送）；打開遊戲時也送一次
onSave(() => queueTimerSync(loadState));
// 收到蛋的提示（湘 11/28）：任何地方發了蛋都會跳出來，並在「研究者手記／培育／選擇蛋」標新蛋數
const EGG_NOTICE_STYLE = globalThis.__EGG_STYLE || (() => { try { return localStorage.getItem('siang-collector:egg-style') || 'a'; } catch { return 'a'; } })();
// 完成時刻的回饋（湘 12/6）：圖鑑新登錄、拿到稱號跳 A 小卡；研究者升級蓋 B 章（成就在 renderAchievementBadge）
// 12/27 湘「解鎖圖鑑的話跳個提示」：特別插畫也跳 A 小卡。羈絆合照不在這裡：出發那一刻直接打開合照演小劇情（goBattle）
// 每次存檔後比對：開遊戲時記基準，只提示這次玩的時候發生的；一次多一大堆（雲端換存檔、測試服全滿存檔）不跳
// 副本裡（選隊、遭遇、終局）也先排隊，回到封面或離開副本才跳（12/22 健檢 E2，湘選做）。只管完成時刻的卡片，popupBusy 不動：等新功能、好感升級那些只試幾十次，算忙會漏掉
const IN_RUN = { dice: '.dice-cover', qh: '.qh-cover', tide: '.tide-cover' };
const inRun = () => { const view = document.body.dataset.view; return Boolean(IN_RUN[view]) && !document.querySelector(`.view--${view} ${IN_RUN[view]}`); };
setupDoneFx({ busy: () => popupBusy() || inRun() });
{
  const snap = s => ({ dex: new Set(Object.keys(s.dex || {})), titles: new Set(titles.ownedTitles(s).filter(t => t.owned).map(t => t.key)), lv: playerLevel(s),
    cgs: new Set(CG_GROUPS.filter(g => g.got(s)).map(g => g.id)) });
  let base = null; let timer = 0;
  try { base = snap(loadState()); } catch {}
  onSave(() => { clearTimeout(timer); timer = setTimeout(() => {
    let now; try { now = snap(loadState()); } catch { return; }
    const before = base; base = now;
    if (!before) return;
    const s = loadState();
    const newDex = [...now.dex].filter(no => !before.dex.has(no) && CHARACTERS[no]);
    const newTitles = titles.ownedTitles(s).filter(t => t.owned && now.titles.has(t.key) && !before.titles.has(t.key));
    const tutoring = s.tutorial?.status === 'active' || !s.seenIntro || firstRun.quiet();
    // 第一位在相遇的流程裡介紹；第二位起，教學卡片還沒按完也要提示（12/27）
    const dexQuiet = tutoring && (!s.seenIntro || firstRun.quiet() || guide.met(s) < 2);
    if (newDex.length && newDex.length <= 6 && !dexQuiet) {
      const c = CHARACTERS[newDex[0]]; const w = worldOf(c);
      const all = Object.values(CHARACTERS).filter(x => worldOf(x) === w && dexVisible(x, s.dex));
      const owned = all.filter(x => s.dex[x.no]).length;
      showDone(newDex.length > 1
        ? { kind: 'dex', img: characterSources(c.image).filter(u => !/_placeholder/.test(u)), title: `${newDex.length} 位居民收進圖鑑了`, sub: newDex.map(no => CHARACTERS[no].name).join('、'), go: () => showView('dex') }
        : { kind: 'dex', img: characterSources(c.image).filter(u => !/_placeholder/.test(u)), tag: `${noLabel(c.no)} · ${c.rarity}`, title: `${c.name} 收進圖鑑了`, sub: `圖鑑 ${owned} / ${all.length} ·「相遇的故事」打開了`, go: () => { showView('dex'); setTimeout(() => openDexDetail(c.no), 80); } }, 'a');
    }
    const newCgs = CG_GROUPS.filter(g => now.cgs.has(g.id) && !before.cgs.has(g.id));
    if (!tutoring && newDex.length <= 6 && newCgs.length <= 2) { // 一次多一大堆＝換了存檔
      for (const g of newCgs) showDone({ kind: 'cg', img: [(g.items[1] || g.items[0]).thumb, (g.items[1] || g.items[0]).src], title: `${g.name.startsWith('第') ? g.name : `《${g.name}》`}的插畫收進圖鑑了`, sub: `特別插畫多了 ${g.items.length} 張，隨時可以翻出來看`,
        go: () => { state = loadState(); openErrands(); showErrandTab('atlas', { cg: true, onShown: () => document.querySelector(`#team-bond-atlas [data-cg-id="${g.id}"]`)?.scrollIntoView({ block: 'start' }) }); } }, 'a');
    }
    if (newTitles.length && newTitles.length <= 6 && !tutoring) {
      showDone({ kind: 'title', title: newTitles.length > 1 ? `獲得 ${newTitles.length} 個稱號` : `獲得稱號「${newTitles[0].name}」`, sub: newTitles.length > 1 ? newTitles.map(t => `「${t.name}」`).join('') : '到研究者手記的「稱號櫃」戴上，戴著才有加成', go: openTitleSheet }, 'a');
    }
    if (now.lv > before.lv && now.lv - before.lv <= 5 && !tutoring) {
      showDone({ kind: 'level', title: `研究者升到 Lv.${now.lv}`, sub: '新的成長願望解鎖了', go: () => { showView('wish'); showWishTab('growth'); } }, 'b');
    }
  }, 500); });
}
setupEggArrive({ eggs: EGGS, characters: CHARACTERS, style: () => EGG_NOTICE_STYLE, buzz, openPicker: () => { showView('incubate'); setTimeout(() => $('open-eggs').click(), 60); } });
void syncTimers(loadState()).catch(() => {});
setInterval(() => { if (!document.hidden) void syncFromCloud(); }, 10 * 60 * 1000);
void handleDateHash();
addEventListener('hashchange', event => { if (/date=/.test(event.newURL)) void handleDateHash(event.newURL); });
void tickPassive().then(added => { if (added) toast(`你不在的時候，培養架幫蛋保溫了 +${added}`); });
setInterval(() => { if (!document.hidden) void tickPassive(); }, 60 * 1000);
// 已經允許過定位的話，打開遊戲時自動感應；只有第一次來到的縣市才會跳出來
void geoPermission().then(p => { if (p === 'granted') setTimeout(() => { if (!firstRun.quiet()) void explore({ silent: true }); }, 1200); });
showView(VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'home', { replace: true, initial: true });
if (initialSave.state?.player?.chapterNotes?.length) {
  const notes = initialSave.state.player.chapterNotes;
  toast(notes.length > 1 ? `完成了 ${notes.length} 個章節，已補發章節獎勵並升級為 Lv.${playerLevel(state)}！` : `第 ${notes[0].level} 章完成！獲得${notes[0].reward}，升級為 Lv.${playerLevel(state)}`);
}
if (initialSave.growthEnergyAdded > 0) {
  $('growth-feedback').textContent = `先前已完成的成長願望，已補發 ${initialSave.growthEnergyAdded} 能量。`;
  toast(`成長願望獎勵更新，已補發 ${initialSave.growthEnergyAdded} 能量。`);
}
if (!state.seenIntro) openIntro(); else firstRun.resume(); // 第一次走到一半關掉的，接回那個畫面

// 開著遊戲過了午夜：畫面換成今天的（今日願望；廚房開著的話，點菜單也換）。shownDay＝畫面上是哪一天：別的動作先把存檔換成今天的，這裡也會補畫
let shownDay = state.wishes.date;
function tickDay() {
  if (document.hidden || shownDay === todayKey()) return; shownDay = todayKey();
  void updateState(() => {}).then(t => { state = t.state; renderAll(); if ($('errand-dialog').open && !$('kitchen-pane').hidden) renderKitchen(); });
}
setInterval(tickDay, 30000); document.addEventListener('visibilitychange', tickDay);

// ── 放到主畫面（Android 跳安裝卡；其他瀏覽器顯示手動步驟）
const INSTALL_STEPS = {
  // iPhone 主畫面的遊戲跟 Safari 是兩份存檔（12/23 查證），所以先下載、再到主畫面的遊戲裡選檔案
  ios: ['先帶走進度：主畫面的遊戲讀不到這裡的存檔<button class="btn install-save" type="button" data-save-file>下載存檔</button>', '點瀏覽器的<b>分享</b>（方框加箭頭）。沒看到的話，先點網址列旁的 <b>⋯</b>', '往下找<b>加入主畫面</b>，按<b>加入</b>', '從主畫面打開遊戲，按信下面的<b>我有存檔</b>，選剛剛下載的檔案'],
  android: ['點右上角的 <b>⋮</b> 選單', '選<b>安裝應用程式</b>或<b>加到主畫面</b>', '按<b>安裝</b>，桌面就會出現頁間居民'],
  other: ['打開瀏覽器選單', '找<b>安裝</b>或<b>加到主畫面</b>', '照著提示完成就好'],
};
function openInstall(auto = false) {
  const prompt = install.canPrompt();
  const steps = $('install-steps');
  steps.hidden = prompt;
  steps.innerHTML = prompt ? '' : INSTALL_STEPS[install.platform()].map(t => `<li>${t}</li>`).join('');
  $('install-go').textContent = prompt ? '放到主畫面' : '知道了';
  $('install-later').hidden = !auto && !prompt;
  if (!$('install-dialog').open) $('install-dialog').showModal();
}
$('open-install').addEventListener('click', () => {
  $('function-center').close();
  if (install.isInstalled()) { toast('頁間居民已經在主畫面上了！'); return; }
  openInstall();
});
$('install-steps').addEventListener('click', async event => {
  const button = event.target.closest('[data-save-file]'); if (!button) return;
  const data = await downloadSave();
  if (data !== false) button.textContent = data ? '下載好了，再按一次可以重新下載' : '這支手機還沒有存檔';
});
$('install-go').addEventListener('click', async () => {
  if (!install.canPrompt()) { $('install-dialog').close(); return; }
  const outcome = await install.promptInstall();
  $('install-dialog').close();
  if (outcome === 'dismissed') install.snooze();
});
$('install-later').addEventListener('click', () => { install.snooze(); $('install-dialog').close(); });
$('install-dialog').addEventListener('cancel', () => install.snooze());
let installTries = 0;
function maybeOfferInstall() {
  if (!install.canPrompt() || install.isInstalled() || install.snoozed()) return;
  if (!state.seenIntro || popupBusy()) { if (installTries++ < 24) setTimeout(maybeOfferInstall, 5000); return; }
  openInstall(true);
}
install.onChange(type => {
  if (type === 'available') setTimeout(maybeOfferInstall, 1500);
  if (type === 'installed') { if ($('install-dialog').open) $('install-dialog').close(); toast('頁間居民放到主畫面囉！之後點圖示就能打開～'); }
});
if (install.isInstalled()) $('open-install').hidden = true;

// ── 認識十位居民時提醒下載一次存檔（12/22 健檢 E13）：只出現一次，連了雲端的每天會自動備份，不用提醒
const KEEP_NOTE = 'keep-save-10';
const keepDue = () => Object.keys(state.dex).length >= 10 && !(state.notices || []).includes(KEEP_NOTE) && !cloudConfig();
function maybeKeepSave() {
  if (navigator.webdriver && !window.__testFirstRun) return; // 其他自動化測試不跳
  if (!keepDue() || document.hidden || document.body.dataset.view !== 'home' || popupBusy()) return;
  $('keep-title').textContent = `你認識 ${Object.keys(state.dex).length} 位居民了`;
  $('keep-dialog').showModal(); syncRoomActivity();
}
$('keep-go').addEventListener('click', async () => { if (await downloadSave() === false) return; $('keep-dialog').close(); toast('存檔下載好了，找個不會忘記的地方放著。'); });
$('keep-later').addEventListener('click', () => $('keep-dialog').close());
$('keep-dialog').addEventListener('close', async () => { state = (await updateState(current => { current.notices = [...new Set([...(current.notices || []), KEEP_NOTE])]; })).state; syncRoomActivity(); });
setInterval(maybeKeepSave, 8000);

// ── 你的稱呼（12/22 健檢 E8）：第一位居民問過之後，隨時可以在研究者手記改
const nameNote = () => { $('name-sub').textContent = playerName() ? `現在叫你${/^[A-Za-z0-9]/.test(playerName()) ? ' ' : ''}${playerName()}` : `現在叫你${DEFAULT_NAME}`; };
nameNote();
$('open-center').addEventListener('click', nameNote);
$('open-name').addEventListener('click', () => { $('function-center').close(); $('name-input').value = playerName(); $('name-dialog').showModal(); syncRoomActivity(); });
$('close-name').addEventListener('click', () => $('name-dialog').close());
$('name-dialog').addEventListener('close', syncRoomActivity);
$('name-form').addEventListener('submit', event => {
  event.preventDefault();
  const name = setPlayerName($('name-input').value); nameNote(); renderAll();
  $('name-dialog').close(); toast(name ? withName('好，以後就叫你{你}。') : '好，還是叫你飼養員。');
});

// ── 派小湘出門
var errandChoice = null; // { place } 或 { task }
var errandPicked = [];
var recallAsk = null; // 正在問「要叫回來嗎？」的那趟 id
var announcedBack; // var：renderAll 在檔案尾端宣告之前就會跑
function siangImg(no, cls = '', big = false, lazy = false) { // 格子裡用小圖；旅行照片、明信片這種大張的 big；一次列出全部居民的清單用 lazy，捲到附近才載圖
  const img = document.createElement('img'); img.alt = CHARACTERS[no].name; img.draggable = false; if (cls) img.className = cls; if (lazy) img.loading = 'lazy';
  loadWithFallback(img, (big ? characterSources : thumbSources)(CHARACTERS[no].image)); return img;
}
function tripCard(entry) {
  const card = document.createElement('div'); card.className = 'trip-card'; card.dataset.place = entry.place || 'home';
  const bg = document.createElement('img'); bg.className = 'trip-card__img'; bg.alt = ''; bg.src = `assets/places/${entry.place || (entry.task ? `home-${entry.task}` : 'home')}.webp`; bg.onerror = () => bg.remove();
  const who = document.createElement('div'); who.className = 'trip-card__who'; who.append(...entry.nos.map(no => siangImg(no, '', true)));
  const tag = document.createElement('span'); tag.className = 'trip-card__tag'; const spot = PLACES[entry.place] || HOME_TASKS[entry.task]; tag.textContent = `${spot?.emoji || ''} ${spot?.name || ''}`;
  card.append(bg, who, tag);
  if (entry.story) { const st = document.createElement('span'); st.className = 'trip-card__story'; st.textContent = '📖'; card.append(st); }
  return card;
}
function renderErrandBadge() {
  const owned = Object.keys(state.dex || {}).length;
  $('home-errand').hidden = !owned;
  const battlesBack = (state.battle?.active || []).filter(a => battle.isBack(a)).length;
  const back = returned(state).length + battlesBack;
  $('errand-badge').hidden = !back; $('errand-badge').textContent = back;
  $('battle-tab-badge').hidden = !battlesBack; $('battle-tab-badge').textContent = battlesBack;
  $('home-errand').classList.toggle('is-back', back > 0);
  for (const e of returned(state)) {
    announcedBack ||= new Set();
    if (announcedBack.has(e.id)) continue; announcedBack.add(e.id);
    if (firstRun.isFirstTrip(e.id)) { setTimeout(firstRun.welcomeBack, 900); continue; } // 新玩家的第一趟：直接打開伴手禮卡
    const names = e.nos.map(no => CHARACTERS[no].name).join('和');
    toast(e.place ? `${names}從${PLACES[e.place].name}回來了！點「出門」收下帶回來的東西。` : `${names}的「${HOME_TASKS[e.task].name}」做好了！`);
  }
}
// 夏宅按鈕的小數字（湘 12/27「他們回來了可以在首頁給個提示嗎」「有個小小的數字」）：幾個人打工回來、東西還沒收。跟「出門」同一套：寫數字、按鈕亮、講一次誰回來了
var announcedXia; // var：理由同 announcedBack
function renderXiaBadge() {
  const back = xiaOn() ? backFromWork(state) : [];
  $('xia-badge').hidden = !back.length; $('xia-badge').textContent = back.length;
  $('home-xia').classList.toggle('is-back', back.length > 0); $('home-xia').setAttribute('aria-label', back.length ? `夏宅：${back.length} 個人打工回來了` : '夏宅');
  announcedXia ||= new Set(); const fresh = back.filter((j) => !announcedXia.has(j.key)); fresh.forEach((j) => announcedXia.add(j.key));
  if (!fresh.length || shownView() === 'xia') return; // 就在夏宅裡：那一頁自己會跳出收東西的按鈕
  toast(`${fresh.length > 2 ? `${fresh[0].name}等 ${fresh.length} 個人` : fresh.map((j) => j.name).join('和')}打工回來了！點「夏宅」收下帶回來的東西。`);
}
function renderErrands() {
  const er = state.errands;
  const now = Date.now();
  $('errand-active').replaceChildren(...er.active.map(e => {
    const row = document.createElement('div'); const back = isBack(e, now); row.className = `errand-trip${back ? ' is-back' : ''}`;
    const who = document.createElement('div'); who.className = 'errand-trip__who'; who.append(...e.nos.map(no => siangImg(no)));
    const text = document.createElement('div'); const b = document.createElement('b'); const small = document.createElement('small');
    const names = e.nos.map(no => CHARACTERS[no].name).join('和');
    b.textContent = e.place ? `${names}去${PLACES[e.place].name}` : `${names}在${HOME_TASKS[e.task].name}`;
    small.textContent = back ? '回來了！' : `還要 ${fmtLeft(e, now)}`;
    text.append(b, small); row.append(who, text);
    if (back) { const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'btn'; btn.textContent = '收下'; btn.addEventListener('click', () => void collectErrand(e.id)); row.append(btn); }
    else if (recallAsk === e.id) {
      // 二次確認：避免誤按把小湘叫回來
      row.classList.add('is-asking');
      const ask = document.createElement('div'); ask.className = 'errand-recall';
      const p = document.createElement('p'); p.textContent = `要叫${names}回來嗎？這趟不會帶東西回來，下次出門要重新計時。`;
      const yes = document.createElement('button'); yes.type = 'button'; yes.className = 'btn btn--danger errand-recall__yes'; yes.textContent = '叫回來';
      yes.addEventListener('click', () => void recallErrand(e.id));
      const no = document.createElement('button'); no.type = 'button'; no.className = 'btn btn--quiet errand-recall__no'; no.textContent = '再等等';
      no.addEventListener('click', () => { recallAsk = null; renderErrands(); });
      const acts = document.createElement('div'); acts.className = 'errand-recall__acts'; acts.append(no, yes);
      ask.append(p, acts); row.append(ask);
    } else {
      const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'btn btn--quiet errand-trip__recall'; btn.textContent = e.place ? '叫回來' : '先不做了';
      btn.addEventListener('click', () => { recallAsk = e.id; renderErrands(); });
      row.append(btn);
    }
    return row;
  }));
  const slots = errandSlots(state); const full = er.active.length >= slots;
  const placeBtn = (key, info, kind) => {
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'errand-place';
    btn.setAttribute('aria-pressed', String(errandChoice?.[kind] === key)); btn.disabled = full;
    btn.innerHTML = `<span aria-hidden="true">${info.emoji}</span>${info.name}<small>${info.hours} 小時</small>`;
    { // 地點縮圖（皮寶的地點背景；在家幫忙是 home-*.webp）；圖載不到就留 emoji
      const img = document.createElement('img'); img.className = 'errand-place__img'; img.alt = ''; img.loading = 'lazy'; img.src = `assets/places/${kind === 'task' ? `home-${key}` : key}.webp`;
      img.onload = () => btn.classList.add('has-img'); img.onerror = () => img.remove(); btn.prepend(img);
    }
    btn.addEventListener('click', () => { errandChoice = { [kind]: key }; errandPicked = []; $('errand-status').textContent = ''; renderErrands(); $('errand-pick').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
    return btn;
  };
  $('errand-places').replaceChildren(...Object.entries(PLACES).map(([k, v]) => placeBtn(k, v, 'place')));
  $('errand-tasks').replaceChildren(...Object.entries(HOME_TASKS).map(([k, v]) => placeBtn(k, v, 'task')));
  $('errand-status').textContent = full && !$('errand-status').textContent ? `同時最多 ${slots} 趟，等有人回來再派吧。${errandSlotHint(state)}` : $('errand-status').textContent;
  // 選小湘
  const pick = $('errand-pick'); pick.hidden = !errandChoice || full;
  if (errandChoice && !full) {
    const place = errandChoice.place; const max = place ? 2 : 1;
    const info = place ? PLACES[place] : HOME_TASKS[errandChoice.task];
    const fav = place ? info.affinity.map(sr => SERIES[sr]?.short).filter(Boolean).join('、') : '';
    const busy = new Set([...busyNos(state), ...battle.battleNos(state), ...lab.labNos(state)]); // 研究室調配中的也不能出門
    errandPicked = errandPicked.filter(no => !busy.has(no)); // 選好之後才派去討伐的，不留著
    const story = storyFor(errandPicked);
    $('errand-pick-hint').textContent = place
      ? `${info.emoji} ${info.name}（${info.hours} 小時）：選 1～2 位。★ 是${fav}系列，特別喜歡這裡，帶回的東西更多。${place === 'faraway' ? '縣市小湘遠行會帶回家鄉明信片，偶爾撿到縣市蛋（先找還沒遇過的縣市，都收齊了就隨機帶一顆；每天最多一顆）。' : ''}${errandPicked.length === 2 ? (story ? (state.errands.stories[story.id] ? `（這組會發生「${story.title}」）` : '（這組好像會發生什麼事…）') : '' ) : ''}`
      : `${info.emoji} ${info.name}（${info.hours} 小時）：${info.desc}。選一位。`;
    const owned = Object.keys(CHARACTERS).filter(no => state.dex[no]);
    // 好感還沒滿的排前面（湘 1/3），同一段裡再讓 ★ 喜歡這裡的先
    const maxed = new Set(owned.filter(no => bondInfo(state, no, todayKey()).max));
    owned.sort((a, b) => (Number(maxed.has(a)) - Number(maxed.has(b))) || (place ? Number(hasAffinity(place, b)) - Number(hasAffinity(place, a)) : 0));
    $('errand-siangs').replaceChildren(...owned.map(no => {
      const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'errand-siang'; btn.dataset.siang = no;
      btn.setAttribute('aria-pressed', String(errandPicked.includes(no)));
      btn.disabled = busy.has(no);
      const bondMax = maxed.has(no); btn.classList.toggle('is-shiny', bondMax); // 好感滿級標示（湘 12/3 選 A）
      if (bondMax) btn.setAttribute('aria-label', `${CHARACTERS[no].name}，好感度滿級`);
      btn.append(siangImg(no, '', false, true), Object.assign(document.createElement('span'), { textContent: busy.has(no) ? '忙碌中' : CHARACTERS[no].name.replace(/小湘.*/, '') || CHARACTERS[no].name }));
      if (place && hasAffinity(place, no)) btn.append(Object.assign(document.createElement('i'), { className: 'star', textContent: '★' }));
      btn.addEventListener('click', () => {
        if (errandPicked.includes(no)) errandPicked = errandPicked.filter(x => x !== no);
        else errandPicked = max === 1 ? [no] : [...errandPicked, no].slice(-max);
        renderErrands();
      });
      return btn;
    }));
    $('errand-go').disabled = !errandPicked.length;
    $('errand-go').textContent = place ? (errandPicked.length === 2 ? '一起出發' : '出發') : '拜託你了';
  }
  // 相簿與收藏
  const counties = Object.keys(state.errands.cards).length;
  $('errand-collection').textContent = `旅行故事 ${Object.keys(er.stories).length} / ${STORIES.length} · 家鄉明信片 ${counties} / ${Object.keys(COUNTY_CHARACTER).length} · 一共出門 ${er.total} 次`;
  renderCardBox();
  $('errand-album').replaceChildren(...(er.album.length ? albumNodes(er.album) : [Object.assign(document.createElement('p'), { className: 'residents-intro', textContent: '還沒有旅行照片，派小湘出門看看吧！' })]));
}
// 旅行相簿：同一個地點合併成一張「×N」，點開再看每一趟（湘 11/21）
let albumOpen = null;
function tripBtn(entry, cls = 'trip-card-btn') {
  const btn = mkEl('button', cls); btn.type = 'button';
  btn.append(tripCard(entry)); btn.setAttribute('aria-label', `${entry.nos.map(no => CHARACTERS[no].name).join('和')}去${PLACES[entry.place]?.name}`);
  btn.addEventListener('click', () => showErrandResult({ ...entry, names: entry.nos.map(no => CHARACTERS[no].name).join('和') }, true));
  return btn;
}
function albumNodes(album) {
  const groups = [];
  for (const entry of album) { let g = groups.find(x => x.place === entry.place); if (!g) groups.push(g = { place: entry.place, list: [] }); g.list.push(entry); }
  if (!groups.some(g => g.place === albumOpen && g.list.length > 1)) albumOpen = null;
  const nodes = [];
  for (const g of groups) {
    if (g.list.length === 1) { nodes.push(tripBtn(g.list[0])); continue; }
    const open = albumOpen === g.place; const name = PLACES[g.place]?.name || '';
    const btn = mkEl('button', `trip-group-btn${open ? ' is-open' : ''}`); btn.type = 'button';
    btn.setAttribute('aria-expanded', String(open)); btn.setAttribute('aria-label', `${name}的 ${g.list.length} 趟旅行`);
    const card = tripCard({ ...g.list[0], story: g.list.some(e => e.story) });
    card.append(mkEl('span', 'trip-card__count', `×${g.list.length}`)); btn.append(card);
    btn.addEventListener('click', () => { albumOpen = open ? null : g.place; renderErrands(); if (albumOpen) revealBelow(document.querySelector('.errand-album__more')); });
    nodes.push(btn);
    if (open) {
      const more = mkEl('div', 'errand-album__more');
      more.append(mkEl('p', 'errand-album__more-title', `${PLACES[g.place]?.emoji || ''} ${name} · ${g.list.length} 趟`));
      const grid = mkEl('div', 'errand-album__more-grid');
      grid.append(...g.list.map(entry => { const b = tripBtn(entry); b.append(mkEl('small', 'trip-card__date', new Date(entry.at).toLocaleDateString('zh-TW', { month: 'numeric', day: 'numeric' }))); return b; }));
      more.append(grid); nodes.push(more);
    }
  }
  return nodes;
}
function openErrands() {
  errandChoice = null; errandPicked = []; recallAsk = null; battleRecallAsk = null; $('errand-status').textContent = '';
  renderErrands();
  if (!$('errand-dialog').open) { $('errand-dialog').showModal(); syncRoomActivity(); }
  showTip('errand', $('errand-pane'));
}
function mkEl(tag, cls, text) { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; } // 函式宣告會提前，開遊戲時就能用
// 重複的家鄉明信片：當場選「留下」或「丟掉（+1 化石）」；沒選就是留下，之後也能在明信片盒丟（湘 11/20）
function renderResultDupes(list) {
  const box = $('errand-result-dupes'); box.hidden = !list.length;
  box.replaceChildren(...list.map(county => {
    const row = mkEl('div', 'card-dupe'); row.append(mkEl('span', '', `📮 ${county}的明信片重複了`));
    const keep = mkEl('button', 'btn btn--quiet', '留下'); keep.type = 'button';
    const toss = mkEl('button', 'btn btn--quiet', `丟掉（+${CARD_RECYCLE} 化石）`); toss.type = 'button';
    keep.addEventListener('click', () => { row.replaceChildren(mkEl('span', '', `📮 ${county}的明信片收進明信片盒了`)); });
    toss.addEventListener('click', async () => { keep.disabled = toss.disabled = true; const n = await doToss(county, 1); row.replaceChildren(mkEl('span', '', n ? `📮 丟掉了一張${county}的明信片，化石 +${n * CARD_RECYCLE}` : '這張已經處理過了')); });
    const btns = mkEl('div', 'card-dupe__btns'); btns.append(keep, toss); row.append(btns); return row;
  }));
}
async function doToss(county, count) {
  const t = await updateState(current => tossCard(current, county, count));
  state = t.state; renderAll(); if ($('errand-dialog').open) renderErrands();
  return t.result || 0;
}
// 明信片盒用按鈕開關（iPhone Safari 上 <details> 點了不會展開，湘 11/21）
$('card-box-summary').addEventListener('click', () => {
  const open = $('card-box-summary').getAttribute('aria-expanded') !== 'true';
  $('card-box-summary').setAttribute('aria-expanded', String(open)); $('card-box-grid').hidden = !open;
  if (open) revealBelow($('card-box-grid'), $('card-box-summary'));
});
function renderCardBox() {
  const er = state.errands; const got = Object.keys(er.cards || {});
  const dupTotal = Object.values(er.cardDupes || {}).reduce((a, b) => a + b, 0);
  $('card-box').hidden = !got.length;
  $('card-box-summary').textContent = `📮 明信片盒 · ${got.length} 種${dupTotal ? ` · 重複 ${dupTotal} 張` : ''}`;
  const order = Object.keys(COUNTY_CHARACTER).filter(c => got.includes(c));
  $('card-box-grid').replaceChildren(...order.map(county => {
    const n = er.cardDupes?.[county] || 0;
    const card = mkEl('div', `card-box__card${n ? ' has-dupes' : ''}`);
    const open = mkEl('button', 'card-box__open'); open.type = 'button'; open.setAttribute('aria-label', `看${county}的明信片`);
    open.append(siangImg(COUNTY_CHARACTER[county]), mkEl('b', '', county), mkEl('small', '', n ? `重複 ${n} 張` : '收藏中'));
    open.addEventListener('click', () => showPostcard(county)); card.append(open);
    if (n) {
      const toss = mkEl('button', 'card-box__toss', `丟掉 1 張 +${CARD_RECYCLE} 化石`); toss.type = 'button';
      toss.addEventListener('click', async () => { toss.disabled = true; await doToss(county, 1); });
      card.append(toss);
      if (n > 1) { const all = mkEl('button', 'card-box__toss', `全部丟掉 +${n * CARD_RECYCLE} 化石`); all.type = 'button'; all.addEventListener('click', async () => { all.disabled = true; await doToss(county, n); }); card.append(all); }
    }
    return card;
  }));
}
// 點明信片：放大成一張明信片，正面是家鄉小湘，下面是她的話和旅途中的一句（湘 11/21，用現有台詞）
function postcardTrip(no, county) {
  const c = CHARACTERS[no]; const mine = CHARACTER_REPORTS[no] || {};
  const pool = mine.faraway?.length ? mine.faraway : Object.values(mine).flat();
  const list = pool.length ? pool : (SERIES_REPORTS[c.series]?.faraway || []).map(t => `${c.name}${t}`);
  if (!list.length) return '';
  const h = [...county].reduce((a, ch) => a + ch.codePointAt(0), 0); // 同一張明信片每次打開都是同一句
  return list[h % list.length];
}
function showPostcard(county) {
  const no = COUNTY_CHARACTER[county]; const c = CHARACTERS[no]; const at = state.errands.cards?.[county];
  const card = $('postcard-view-card'); const bg = mkEl('img', 'postcard-view__bg'); bg.alt = ''; bg.src = 'assets/places/faraway.webp'; bg.onerror = () => bg.remove();
  card.replaceChildren(bg, siangImg(no, 'postcard-view__siang', true), mkEl('span', 'postcard-view__stamp', county));
  $('postcard-view-date').textContent = at ? `${new Date(at).toLocaleDateString('zh-TW')} 收到` : '';
  $('postcard-view-title').textContent = `${county}的家鄉明信片`;
  const msg = $('postcard-view-msg'); msg.replaceChildren(document.createTextNode(c.line || ''), mkEl('span', 'postcard-view__sign', `— ${c.name}`));
  const trip = postcardTrip(no, county); $('postcard-view-trip').textContent = trip; $('postcard-view-trip').hidden = !trip;
  $('postcard-view').showModal(); $('postcard-view').scrollTop = 0;
}
$('close-postcard-view').addEventListener('click', () => $('postcard-view').close());
function showErrandResult(r, replay = false) {
  // 出門和在家幫忙都用同一種照片卡（在家幫忙的背景是 assets/places/home-*.webp）
  $('errand-result-card').replaceChildren(tripCard(r));
  $('errand-result-eyebrow').textContent = replay ? new Date(r.at).toLocaleDateString('zh-TW') : playerName() ? withName('給{你}的伴手禮') : 'WELCOME BACK';
  $('errand-result-title').textContent = r.place ? `${r.names}從${PLACES[r.place].name}回來了` : `${r.names}的${HOME_TASKS[r.task].name}完成了`;
  $('errand-result-line').textContent = r.line ? `「${r.line}」${r.place && r.boost ? `${r.nos?.length > 1 ? '大家' : pronoun(r.nos?.[0])}好像特別喜歡那裡。` : ''}` : '';
  $('errand-result-story').hidden = !r.story;
  if (r.story) { $('errand-story-title').textContent = `📖 ${r.story.title}${r.storyFirst ? '（新故事！）' : ''}`; setParas($('errand-story-text'), r.story.text); }
  $('errand-result-gains').replaceChildren(...(r.gains || []).map(g => Object.assign(document.createElement('li'), { textContent: g })));
  renderResultDupes(replay ? [] : (r.dupes || []));
  $('errand-result-ok').textContent = replay ? '關閉' : '收下';
  $('errand-result').showModal(); $('errand-result').scrollTop = 0;
}
async function recallErrand(id) {
  recallAsk = null;
  const t = await updateState(current => recall(current, id));
  state = t.state;
  const e = t.result;
  if (e) {
    const names = e.nos.map(no => CHARACTERS[no].name).join('和');
    $('errand-status').textContent = e.place ? `${names}從半路回來了，這趟沒有帶東西。現在可以再派${e.nos.length > 1 ? "她們" : "她"}出門或去討伐。` : `${names}先不${HOME_TASKS[e.task].name}了，隨時可以再拜託她。`;
  }
  renderAll(); renderErrands(); syncRoomActivity();
}
async function collectErrand(id) {
  const t = await updateState(current => {
    const r = collect(current, id, { eggs: EGGS });
    if (r) {
      const today = todayKey();
      r.bondUps = r.nos.map(no => ({ no, up: [...gainBond(current, no, 'errand', today).up, ...(r.story ? gainBond(current, no, 'story', today).up : [])] })).filter(x => x.up.length);
      r.gains = [...r.gains, `${r.nos.length > 1 ? '每位' : ''}好感度 ♡+${GAIN_ERRAND + (r.story ? 2 : 0)}`];
      if (r.place) noteTogether(current, r.nos, tripEntry(r, today), today);
    }
    return r;
  });
  state = t.state;
  if (!t.result) { renderErrands(); return; }
  renderAll(); renderErrands(); restart($('chip-energy'), 'is-bump');
  showErrandResult(t.result);
  if (t.result.bondUps?.length) queueBondUps(t.result.bondUps);
  if (t.result.nos.some(no => room.residents().includes(no))) { room.happy(t.result.nos[0]); room.hearts(t.result.nos[0], 5); }
}
$('errand-go').addEventListener('click', async () => {
  if (!errandChoice || !errandPicked.length) return;
  const choice = { ...errandChoice, nos: [...errandPicked] };
  const t = await updateState(current => { const r = depart(current, { ...choice, busy: battle.battleNos(current) }); return typeof r === 'string' ? { error: r } : { errand: r }; });
  state = t.state;
  if (t.result.error) { $('errand-status').textContent = t.result.error; return; }
  const e = t.result.errand; const names = e.nos.map(no => CHARACTERS[no].name).join('和');
  errandChoice = null; errandPicked = [];
  $('errand-status').textContent = e.place ? `${names}出發去${PLACES[e.place].name}了！${fmtLeft(e)}後回來。` : `${names}開始${HOME_TASKS[e.task].name}了，${fmtLeft(e)}後完成。`;
  renderAll(); renderErrands();
});
$('home-errand').addEventListener('click', openErrands);
$('open-battle').addEventListener('click', () => { $('function-center').close(); openErrands(); showErrandTab('battle'); });
$('open-errands').addEventListener('click', () => { $('function-center').close(); openErrands(); });
$('open-kitchen').addEventListener('click', () => { $('function-center').close(); openErrands(); showErrandTab('kitchen'); });
$('close-errands').addEventListener('click', () => $('errand-dialog').close());
$('errand-dialog').addEventListener('close', syncRoomActivity);
$('errand-result-ok').addEventListener('click', () => $('errand-result').close());
const tickBack = () => { if (!document.hidden) { renderErrandBadge(); renderXiaBadge(); if ($('errand-dialog').open) renderErrands(); } };
setInterval(tickBack, 30 * 1000); document.addEventListener('visibilitychange', tickBack); // 切回遊戲就先看一次，不用等 30 秒

// ── 更新通知
// 更新提示（湘 12/10 試玩：一直貼在頂端遮住能量／化石）：出現 8 秒後收起，下次切回遊戲再提醒；右邊 × 也能關
let pillTimer = 0;
function showUpdatePill() { const p = $('update-pill'); p.hidden = false; clearTimeout(pillTimer); pillTimer = setTimeout(() => { p.hidden = true; }, 8000); }
document.addEventListener('visibilitychange', () => { if (!document.hidden && $('update-pill').dataset.ready) showUpdatePill(); });
const updateWatcher = watchForUpdates(() => { $('update-pill').dataset.ready = '1'; showUpdatePill(); buzz([10, 30, 10]); });
$('update-pill').addEventListener('click', (e) => { if (e.target.closest('.update-pill__x')) { e.stopPropagation(); clearTimeout(pillTimer); $('update-pill').hidden = true; return; } location.reload(); });
window.__checkUpdates = updateWatcher.check; // 給測試用
const isReturning = () => state.hatched > 0 || Object.keys(state.dex || {}).length > 0;
noteNewPlayer(isReturning());
function fillWhatsNew(entries, freshVersions = new Set()) {
  $('whats-new-list').replaceChildren(...entries.map(entry => {
    const box = document.createElement('section'); box.className = `whats-new__entry${freshVersions.has(entry.version) ? ' is-new' : ''}`;
    const h = document.createElement('h3'); h.textContent = entry.title ? `${entry.title}` : entry.version;
    const date = document.createElement('small'); date.textContent = `${entry.date || entry.version}${freshVersions.has(entry.version) ? ' · NEW' : ''}`;
    const ul = document.createElement('ul'); ul.append(...entry.items.map(t => Object.assign(document.createElement('li'), { textContent: t })));
    box.append(date, h, ul); return box;
  }));
}
// 隔很久回來（MASTER AUDIT MA-11）：只跳最新三筆，下面寫還有幾筆，並列出這段時間開的大事（changelog 寫 big 的）
function fillWhatsMore(list, shown) {
  const box = $('whats-new-more'); const rest = unseenAll(list, { returning: isReturning() }).filter(e => !shown.includes(e));
  box.hidden = !rest.length; if (!rest.length) return;
  const big = bigNews(rest).slice(0, 6);
  $('whats-new-big').hidden = !big.length;
  $('whats-new-big').replaceChildren(...big.map(e => Object.assign(document.createElement('li'), { textContent: e.big === true ? e.title : e.big })));
  $('whats-new-lead').textContent = big.length ? '你不在的時候，還多了這些' : '';
  $('whats-new-all').textContent = `還有 ${rest.length} 筆更新，全部看看`;
  $('whats-new-all').onclick = () => { $('whats-new').close(); $('open-updates').click(); };
}
async function showWhatsNew(tries = 0, got = null) {
  if (navigator.webdriver && !window.__testWhatsNew && !window.__testBuild) return; // 自動化測試不跳更新內容
  const list = got || await loadChangelog(); // 等別的視窗關掉再試的時候，用剛剛讀到的那份，不要每 4 秒重抓一次整份紀錄
  noteBuild(list[0]?.version); // 12/16：記下這頁的版本，舊版分頁存檔前會發現自己過期（state.js staleBuild）
  if (navigator.webdriver && !window.__testWhatsNew) return;
  if (serverTime) { const t = serverTime; void updateState(c => { noteServerTime(c, t.serverMs, t.deviceMs); }); }
  const fresh = unseen(list, { returning: isReturning() });
  $('updates-new').hidden = !fresh.length;
  if (!fresh.length) return;
  if (!state.seenIntro || popupBusy()) { if (tries < 30) setTimeout(() => void showWhatsNew(tries + 1, list), 4000); return; }
  $('whats-new-title').textContent = '更新了什麼';
  fillWhatsNew(fresh); fillWhatsMore(list, fresh);
  $('whats-new').showModal();
  $('whats-new-ok').onclick = () => { markSeen(list); $('updates-new').hidden = true; $('whats-new').close(); };
  $('whats-new').addEventListener('cancel', () => { markSeen(list); $('updates-new').hidden = true; }, { once: true });
}
$('close-whats-new').addEventListener('click', () => $('whats-new-ok').click());
// 研究者手記「更新紀錄」：隨時翻看全部更新，還沒看過的標 NEW
$('open-updates').addEventListener('click', async () => {
  $('function-center').close();
  // 先打開視窗再讀紀錄：網路慢的時候不會在別的視窗打開後才突然跳出來
  $('whats-new-title').textContent = '更新紀錄'; $('whats-new-more').hidden = true;
  $('whats-new-list').replaceChildren(Object.assign(document.createElement('p'), { textContent: '讀取中……' }));
  $('whats-new').showModal(); $('whats-new').scrollTop = 0;
  let list = [];
  try { list = await loadChangelog(); } catch {}
  if (!$('whats-new').open) return;
  const fresh = new Set(unseenAll(list, { returning: isReturning() }).map(e => e.version));
  if (list.length) fillWhatsNew(list.filter(visibleEntry), fresh);
  else $('whats-new-list').replaceChildren(Object.assign(document.createElement('p'), { textContent: '更新紀錄暫時讀不到，等一下再試試看。' }));
  const done = () => { if (list.length) markSeen(list); $('updates-new').hidden = true; };
  $('whats-new-ok').onclick = () => { done(); $('whats-new').close(); };
  $('whats-new').addEventListener('cancel', done, { once: true });
});
setTimeout(() => void showWhatsNew(), 1500);
// 稱號加成（湘 11/27）：舊存檔戴著活動稱號的人，開遊戲時補上加成
if (titles.wornTitle(state) && !state.title?.buff) void updateState(cur => { titles.syncBuff(cur); }).then(t => { state = t.state; });

// ── 不用拍照的願望：陪伴、小恐龍的問題，還有「現在不方便拍」挑顏色、寫一句話（湘 12/23）
let claimWishBusy = false;
const onClaimWish = (wish, choice) => {
  if (wish.kind !== 'quiz') return settleWish(wish, '');
  const heard = selectedPresenter(state); // 小恐龍問的，陪你許願的那位在旁邊聽到
  return settleWish(wish, quizReply(wish, choice), null, current => { if (heard) noteTogether(current, [heard], { k: 'quiz', d: `${wish.id.split(':')[1]}:${choice === 1 ? 1 : 0}` }, wish.date); });
};
async function onTellWish(wish, text) {
  let kept = false;
  await settleWish(wish, TELL_REPLY, () => { kept = true; saveAlbumNote(wish, wish.date, text); });
  if (kept) setTimeout(album.hint, 2800); // 等上面的提示說完
}
async function settleWish(wish, reply, onAwarded = null, remember = null) {
  if (claimWishBusy) return;
  claimWishBusy = true;
  try {
    if (wish.date !== todayKey()) { await updateState(() => {}); toast('新的一天開始了，請重新選擇願望。'); return; }
    const transaction = await updateState(current => { const r = completeDaily(current, wish.date, wish.id); if (r.awarded) remember?.(current); return r; });
    if (!transaction.result.awarded) { state = transaction.state; renderAll(); if (wish.kind === 'act') toast('還沒完成喔，再加油一下！'); return; }
    onAwarded?.();
    if (reply) say(reply, 'happy', 5000);
    await celebrateWish(wish, transaction, reply ? `小恐龍：「${reply}」` : '');
  } finally { claimWishBusy = false; state = loadState(); renderAll(); }
}

/* ---------- 分享我的書頁（12/1） ---------- */
let shareFile = null;
async function openShare() {
  $('function-center').close();
  $('share-status').textContent = '畫圖中…'; freeBlob($('share-img')); $('share-img').removeAttribute('src'); $('share-send').disabled = true;
  $('share-dialog').showModal(); syncRoomActivity();
  try {
    const today = todayKey();
    const firstMet = Math.max(0, ...Object.values(state.dex || {}).map(d => daysSinceMet(d?.at, today) ?? 0));
    const level = playerLevel(state);
    const canvas = await drawShareCard({
      residents: residentsFor(state.dex).map(no => CHARACTERS[no]).filter(Boolean),
      met: Object.keys(state.dex || {}).filter(no => CHARACTERS[no]).length,
      total: 0,
      level, rank: rankTitle(level),
      title: titles.wornTitle(state)?.name || '',
      days: firstMet + 1,
      date: today.replace(/-/g, '.'),
    });
    const blob = await cardBlob(canvas);
    shareFile = new File([blob], `between-pages-${today}.png`, { type: 'image/png' });
    $('share-img').src = URL.createObjectURL(blob);
    $('share-status').textContent = ''; $('share-send').disabled = false;
  } catch (err) { $('share-status').textContent = `畫不出來：${err.message}`; }
}
$('open-share').addEventListener('click', () => void openShare());
$('close-share').addEventListener('click', () => $('share-dialog').close());
$('share-send').addEventListener('click', async () => {
  if (!shareFile) return;
  try {
    if (navigator.canShare?.({ files: [shareFile] })) { await navigator.share({ files: [shareFile], title: '我的書頁' }); return; }
  } catch (err) { if (err?.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = $('share-img').src; a.download = shareFile.name; document.body.append(a); a.click(); a.remove();
  $('share-status').textContent = '已經存下來了。iPhone 也可以長按上面的圖「加到照片」。';
});

// ── 小恐龍轉盤
let wheelStake = STAKES[0];
let wheelTurn = 0; // 累計角度，轉盤不會倒轉回去
let wheelBusy = false;
function drawWheel() {
  const svg = $('wheel'); const n = SEGMENTS.length; const r = 96;
  const pt = (deg, rad) => { const a = (deg - 90) * Math.PI / 180; return [Math.cos(a) * rad, Math.sin(a) * rad]; };
  svg.innerHTML = SEGMENTS.map((seg, i) => {
    const a0 = i * 360 / n; const a1 = (i + 1) * 360 / n; const [x0, y0] = pt(a0, r); const [x1, y1] = pt(a1, r);
    const mid = (a0 + a1) / 2; const [tx, ty] = pt(mid, r * 0.64);
    const dark = ['#ffd36b', '#f0b03a', '#7fb0d8', '#8a7aa8', '#e07ac0', '#b08a5a'].includes(seg.color);
    return `<path d="M0 0L${x0.toFixed(2)} ${y0.toFixed(2)}A${r} ${r} 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)}Z" fill="${seg.color}" stroke="#1c1520" stroke-width="1.5"/>`
      + `<text x="${tx.toFixed(2)}" y="${ty.toFixed(2)}" transform="rotate(${mid} ${tx.toFixed(2)} ${ty.toFixed(2)})" text-anchor="middle" dominant-baseline="central" font-size="${seg.short.length > 2 ? 12 : 15}" font-weight="700" fill="${dark ? '#1c1520' : '#fff'}">${seg.short}</text>`;
  }).join('') + `<circle r="${r}" fill="none" stroke="#ffd9a8" stroke-width="3"/>`;
}
function renderWheel(resultText) {
  const left = spinsLeft(state);
  $('wheel-left').textContent = left ? `今天還可以轉 ${left} 次 · 目前能量 ${state.energy}` : `今天的 ${WHEEL_SPINS} 次都轉完了，明天再來！`;
  $('wheel-stakes').replaceChildren(...STAKES.map(stake => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'wheel-stake';
    b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(stake === wheelStake));
    b.disabled = wheelBusy || !left; b.innerHTML = `押 <b>${stake}</b>`;
    b.addEventListener('click', () => { wheelStake = stake; renderWheel(); });
    return b;
  }));
  $('wheel-spin').disabled = wheelBusy || !left || state.energy < wheelStake;
  $('wheel-spin').textContent = !left ? '明天再來' : state.energy < wheelStake ? '能量不夠' : `押 ${wheelStake} 能量，轉！`;
  if (resultText !== undefined) $('wheel-result').textContent = resultText;
  const t = state.wheel?.total;
  $('wheel-total').textContent = t?.spins ? `一共轉了 ${t.spins} 次 · 贏 ${t.won} · 輸 ${t.lost}${t.jackpots ? ` · 大獎 ${t.jackpots} 次` : ''}` : '';
}
function openWheel() {
  if (!$('wheel').childElementCount) drawWheel();
  renderWheel('');
  if (!$('wheel-dialog').open) { $('wheel-dialog').showModal(); syncRoomActivity(); }
  showTip('wheel', $('wheel-dialog').querySelector('.wheel-wrap'), 'before');
}
$('wheel-spin').addEventListener('click', async () => {
  if (wheelBusy) return;
  wheelBusy = true;
  const stake = wheelStake;
  const t = await updateState(current => { const r = spinWheel(current, stake); return typeof r === 'string' ? { error: r } : r; });
  state = t.state;
  if (t.result.error) { wheelBusy = false; renderWheel(t.result.error); return; }
  const { index, payout, fossils, net } = t.result; const seg = SEGMENTS[index];
  renderWheel('轉呀轉……');
  const center = (index + 0.5) * 360 / SEGMENTS.length;
  const jitter = (Math.random() - 0.5) * (360 / SEGMENTS.length) * 0.4;
  wheelTurn += 360 * 5 + ((360 - center - jitter - (wheelTurn % 360)) % 360 + 360) % 360;
  const wheelEl = $('wheel');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  wheelEl.style.transition = reduce ? 'none' : 'transform 3.2s cubic-bezier(.17,.67,.21,1)';
  wheelEl.style.transform = `rotate(${wheelTurn}deg)`;
  buzz(10);
  await sleep(reduce ? 50 : 3300);
  wheelBusy = false;
  const gain = net > 0 ? `+${net}` : net < 0 ? `${net}` : '±0';
  renderWheel(`${seg.label}！${seg.line}（能量 ${gain}${fossils ? `，化石 +${fossils}` : ''}）`);
  renderResources(); restart($('chip-energy'), 'is-bump');
  if (net > 0) buzz(seg.id === 'jackpot' ? [40, 60, 40, 60, 120] : [20, 40, 30]);
  if (seg.id === 'jackpot') say('大獎！我們發財了！', 'happy', 5000);
  if (payout === 0) say('沒關係，明天再轉一次！', 'normal', 3500);
});
$('open-wheel').addEventListener('click', () => { $('function-center').close(); openWheel(); });
// 每日數獨（湘 12/7，12/8 直接上正式服）
const sudoku = latePart('./sudoku-ui.js', (m) => m.setupSudoku({
  $, getState: () => state, todayKey, showTip, onOpenChange: syncRoomActivity,
  commit: async (fn) => { const t = await updateState(fn); state = t.state; return t; },
  onReward: () => { renderResources(); restart($('chip-energy'), 'is-bump'); },
}), 'sudoku');
const openSudoku = () => void usePart(sudoku, (open) => open());
// 深海綺譚｜瓶中信（湘 12/15）：先只開測試服（oceanOn），湘說「上」再開正式服
const OCEAN_LIVE = true; // 湘 12/15 21:30 說「上」
const oceanOn = () => IS_TEST || OCEAN_LIVE;
const oceanBook = latePart('./ocean-ui.js', (m) => m.setupOcean({
  $, getState: () => state, todayKey, test: IS_TEST, toast, onOpenChange: () => { syncRoomActivity(); renderOceanEntry(); },
  commit: async (fn) => { const t = await updateState(fn); state = t.state; return t; },
  onReward: () => { renderResources(); },
}), 'ocean');
const openOcean = (n) => void usePart(oceanBook, (open) => open(n));
function renderOceanEntry() { $('open-ocean').hidden = !oceanOn(); if (oceanOn()) $('ocean-sub').textContent = oceanSub(state, todayKey(), IS_TEST); renderHomeOcean(); }
// 首頁瓶中信入口（湘 12/15 系統名「頁外來信」，深海綺譚是第一個故事；瓶子圖湘畫的 assets/ocean/bottle.webp；底下卡片太多 → 放房間左側布丁、愛心那排，用瓶子 emoji；有新瓶子時發藍光，不用紅點）
function renderHomeOcean() {
  const room = $('home-ocean'); if (!room) return;
  const on = oceanOn() && state.seenIntro;
  room.hidden = !on;
  const ready = on && !!nextBottle(state, todayKey(), { test: IS_TEST })?.ready;
  room.classList.toggle('is-ready', ready);
  if ($('ocean-new')) $('ocean-new').hidden = !ready; // 12/17 湘：新信只有淡淡藍光看不出來 → 跟布丁、愛心一樣掛小數字（同色細框，不是紅點）
  if (on) room.setAttribute('aria-label', `頁外來信：${oceanSub(state, todayKey(), IS_TEST)}`);
}
renderOceanEntry();
$('open-ocean').addEventListener('click', () => { $('function-center').close(); openOcean(); });
$('home-ocean')?.addEventListener('click', () => openOcean());
$('open-center').addEventListener('click', renderOceanEntry);
$('open-sudoku').hidden = !sudokuOn();
// 首頁捷徑（湘 12/8：放在骰命下面）；今天三種難度都解完就變淡，跟轉盤一樣
function renderHomeSudoku() {
  const el = $('home-sudoku'); if (!el) return;
  el.hidden = !(sudokuOn() && state.seenIntro);
  el.classList.toggle('is-spent', ['q1', 'q2', 'q3'].every((l) => state.sudoku?.paid?.date === todayKey() && state.sudoku.paid.levels.includes(l))); // 今天三題都解完（地獄不算）
}
renderHomeSudoku();
$('home-sudoku').addEventListener('click', () => openSudoku());
// 有人打工回來就直接翻到「家宅」：收東西的按鈕在那一頁最上面
const goXia = (tab) => { showView('xia'); if (tab) void xiaBook.update((book) => book.open(tab)); };
$('home-xia')?.addEventListener('click', () => goXia(backFromWork(state).length ? 'home' : ''));
$('sudoku-dialog').addEventListener('close', renderHomeSudoku);
$('open-sudoku').addEventListener('click', () => { $('function-center').close(); openSudoku(); });
$('home-wheel').addEventListener('click', openWheel);
// 骰命之書有兩本以後（湘 12/10 試玩：潮汐之下藏在研究者手記，第一次都進錯本）：首頁骰命鍵先選要翻哪一本
function openDiceShelf() {
  if (!tideOn() || !diceOn(state)) return showView(tideOn() ? 'tide' : 'dice');
  let d = document.getElementById('dice-shelf');
  if (!d) {
    d = document.createElement('dialog'); d.id = 'dice-shelf'; d.className = 'sheet dice-shelf'; d.setAttribute('aria-label', '骰命之書');
    d.innerHTML = '<h2>骰命之書</h2><p>要翻開哪一本？</p><div class="dice-shelf__list"><button type="button" data-go="dice"><b>《以龍之名》</b><small>' + (diceStoryOpen() ? '卷一・最後一條龍' : '卷一・故事已收起，書頁和居民還在') + '</small></button><button type="button" data-go="tide"><b>《潮汐之下》</b><small>卷二・霧汐鎮，一九二六</small></button></div><button type="button" class="dice-shelf__close" data-go="">先不要</button>';
    d.addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (!b && e.target !== d) return; d.close(); if (b?.dataset.go) showView(b.dataset.go); });
    document.body.append(d);
  }
  d.showModal();
}
$('home-dice').addEventListener('click', openDiceShelf);
$('home-ribbon').addEventListener('click', () => ribbonTable.open());
// 首頁的活動鍵（湘 11/25）：活動開跑後（討伐中、墨玉閣還開著）直接點進討伐頁的活動區；名字用活動名
// 首頁活動卡（湘 11/25 選 C 寬卡片；湘 12/23 選 A）：放在「培育／今日願望」下面，大卡只放一張，其他收成一行「還有 N 個活動」，點開是原本的卡片
function openEventHub(id) {
  // 12/2：討伐分成主線／活動／支線分頁之後，要先切到「活動」分頁，不然會停在主線、看不到活動區
  try { localStorage.setItem(BATTLE_TAB_KEY, 'event'); } catch {}
  battleEnemy = null; eventView = null; $('battle-train').hidden = true; openErrands(); showErrandTab('battle', { onShown: () => requestAnimationFrame(() => document.querySelector(`.event-hub[data-event="${id}"]`)?.scrollIntoView({ block: 'start', behavior: 'smooth' })) });
}
function renderHomeEvent() {
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; }; // renderAll 很早就會跑，不能用檔尾的 el
  const cards = []; homeEventCards(el, card => cards.push(card));
  // 大卡放哪一張：壽星 → 正在進行的活動 → 本週支線 → 潮汐、夏宅 → 還沒開始的預告
  const rank = c => c.classList.contains('home-bday') ? 0 : c.dataset.event && !c.classList.contains('is-soon') ? 1 : c.dataset.sidePv && c.classList.contains('is-open') ? 2 : c.dataset.event || c.dataset.sidePv ? 4 : 3;
  const [top, ...rest] = cards.sort((a, b) => rank(a) - rank(b));
  $('home-events').hidden = !top; $('home-events-top').replaceChildren(...(top ? [top] : [])); $('home-events-list').replaceChildren(...rest);
  const more = $('home-events-more'); more.hidden = !rest.length; $('home-events-list').hidden = more.getAttribute('aria-expanded') !== 'true';
  $('home-events-count').textContent = `還有 ${rest.length} 個活動`; $('home-events-names').textContent = rest.map(c => c.querySelector('b').textContent.replace(/\s+/g, '')).join('・');
}
$('home-events-more').addEventListener('click', () => { const more = $('home-events-more'); const open = more.getAttribute('aria-expanded') !== 'true'; more.setAttribute('aria-expanded', String(open)); $('home-events-list').hidden = !open; });
function homeEventCards(el, add) {
  if (state.seenIntro) { homeXuBday(el, add); homeTiBday(el, add); homeTide(el, add); homeXia(el, add); }
  try { renderHomeOcean(); } catch {} // renderAll 很早就跑，深海綺譚的 const 可能還沒初始化；之後 renderOceanEntry 會再畫
  if (!state.seenIntro || !guide.isUnlocked(state, 'battle')) return;
  const nowMs = events.eventNow(structuredClone({ clock: state.clock })); const list = events.activeEvents(state, nowMs);
  homeSidePv(el, add, nowMs);
  // 開跑前 7 天內：首頁放預告卡（湘 11/25），寫開始時間（台北時間）
  // 湘 12/10：討伐結束只剩商店的活動，讓位給下一檔的預告（商店入口在討伐頁活動區）；teaser＝只有首頁預告、還沒排正式開跑（14 天內）
  const live = list.find(x => x.sch.state === 'battle') || list.find(x => x.sch.state === 'upcoming' && x.sch.startMs - nowMs <= 7 * 24 * 3600e3)
    || events.teaserEvents(nowMs).find(x => x.sch.startMs - nowMs <= 14 * 24 * 3600e3) || list.find(x => x.sch.state === 'shop');
  if (!live) return;
  const { def, sch } = live; const name = def.name.replace(/^異世・/, ''); const soon = sch.state === 'upcoming';
  const btn = el('button', `home-event home-event--c home-event--${def.id}`); btn.type = 'button'; btn.dataset.event = def.id; if (def.keyArt) { btn.classList.add('has-art'); btn.style.setProperty('--key-art', `url("${new URL(smallArt(def.keyArt), document.baseURI).href}")`); } btn.setAttribute('aria-label', `前往活動：${name}`);
  const seal = el('i', `home-event__seal${def.postmark ? ' is-postmark' : ''}`, def.postmark ? '✉' : '墨'); seal.setAttribute('aria-hidden', 'true');
  const sub = soon ? '活動預告' : sch.state === 'shop' ? `${def.shopName || '墨玉閣'}開放中` : '活動進行中';
  const txt = el('span', 'home-event__text'); txt.append(el('small', null, `${name} · ${sub}`), el('b', null, def.subtitle));
  const withPv = soon && def.pv; // 湘 12/10：開跑前有宣傳片的活動，預告卡點了播影片（像島嶼預告卡）
  if (soon) { btn.classList.add('is-soon'); txt.append(el('small', 'home-event__when', `${new Intl.DateTimeFormat('zh-TW', { timeZone: 'Asia/Taipei', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }).format(sch.startMs)} 開始`)); }
  if (withPv) { btn.classList.add('has-pv'); btn.setAttribute('aria-label', `${name}宣傳影片`); }
  btn.append(seal, txt, el('span', 'home-event__go', withPv ? '▶ 看預告' : '⟶')); add(btn);
  btn.addEventListener('click', () => withPv ? openPvDialog(`event-${def.id}`, { label: `${name}宣傳影片`, src: def.pv.src, poster: def.pv.poster, note: `${name}《${def.subtitle}》・${txt.lastChild.textContent}` })
    : sch.teaser ? toast(`${name}《${def.subtitle}》${txt.lastChild.textContent}，敬請期待！`) : openEventHub(def.id));
}
// 徐汀云生日橫幅（湘 12/3 改選 C 筆記本紙條，配主題 A）：12/3～12/7，點了播生日小劇場
function homeXuBday(el, add) {
  if (!xuBday.bdayOn()) return;
  const btn = el('button', 'home-bday'); btn.type = 'button'; btn.setAttribute('aria-label', '徐汀云生日：看生日小劇場《四個汀云的生日會》');
  const q = el('i', 'home-bday__q', '?'); q.setAttribute('aria-hidden', 'true');
  const txt = el('span', 'home-event__text'); txt.append(el('small', null, '第一百零二個問題'), el('b', null, '「今天，是誰的生日？」'), el('small', 'home-bday__tip', '聽說壽星喜歡焦糖布丁 🍮'));
  btn.append(q, txt, el('span', 'home-bday__go', '翻開看看'));
  add(btn);
  btn.addEventListener('click', () => epilogue.play(XU_BDAY_THEATER));
}
// 夏宅首頁入口（湘 12/19 選 B1）：平常右側「夏宅」小按鈕；傍晚 5 點後還有哥哥沒回家吃飯，才跳活動卡
function renderHomeXia() {
  const b = $('home-xia'); if (!b) return;
  b.hidden = !(state.seenIntro && xiaOn());
  if (b.hidden) return;
  // 右側按鈕各自用 top 排，數量會變：接在最後一顆看得到的按鈕下面（首頁沒顯示時量不到就先不動）
  const base = b.offsetParent?.getBoundingClientRect(); if (!base) return;
  const tops = [...b.parentElement.querySelectorAll('.room-letter:not([hidden])')].filter(n => n !== b).map(n => n.getBoundingClientRect().top - base.top);
  if (tops.length) b.style.top = `${Math.max(...tops) + 46}px`;
}
function homeXia(el, add) {
  if (!xiaOn()) return;
  const { started, night, away, family } = xiaHome(state); if (!started || !night || !away.length) return;
  const btn = el('button', 'home-event home-event--c home-event--xia has-art'); btn.type = 'button'; btn.style.setProperty('--key-art', `url("${new URL('assets/xia/xs-001-xiang.webp', document.baseURI).href}")`); btn.setAttribute('aria-label', '前往夏宅：叫哥哥們回家吃飯');
  const seal = el('i', 'home-event__seal', '夏'); seal.setAttribute('aria-hidden', 'true');
  const txt = el('span', 'home-event__text'); txt.append(el('small', null, '夏宅・傍晚'), el('b', null, '哥哥們又沒回家吃飯了'), el('small', 'home-event__when', `今晚 ${family - away.length}／${family} 人回家`));
  btn.append(seal, txt, el('span', 'home-event__go', '⟶'));
  add(btn);
  btn.addEventListener('click', () => showView('xia'));
}
// 骰命之書 II《潮汐之下》首頁入口卡（湘 12/10 第二輪試玩：首頁找不到，只能從研究者手記進）：開放後一直留著，寫今天開到第幾章
function homeTide(el, add) {
  if (!tideOn()) return;
  const open = TIDE_CHAPTERS.filter((c) => tideChapterOpen(c)); const next = TIDE_CHAPTERS.find((c) => !tideChapterOpen(c));
  const btn = el('button', 'home-event home-event--c home-event--tide has-art'); btn.type = 'button'; btn.style.setProperty('--key-art', `url("${new URL('assets/storybooks/tide/cover.webp', document.baseURI).href}")`); btn.setAttribute('aria-label', '前往骰命之書《潮汐之下》');
  const seal = el('i', 'home-event__seal', '潮'); seal.setAttribute('aria-hidden', 'true');
  const txt = el('span', 'home-event__text'); txt.append(el('small', null, '骰命之書・卷二'), el('b', null, '潮汐之下'));
  txt.append(el('small', 'home-event__when', next ? `已開放到第 ${Number(open[open.length - 1] || '01')} 章・${tideOpenLabel(next)}第 ${Number(next)} 章` : '十章全部開放'));
  btn.append(seal, txt, el('span', 'home-event__go', '⟶'));
  add(btn);
  btn.addEventListener('click', () => showView('tide'));
}
// ㄊㄧ生日特別篇《本日壽星，依法不得上班》（湘 12/7）：12/16～12/19，點了進幸福管理局審公文（js/ti-bureau.js）
function homeTiBday(el, add) {
  if (!tiBday.bdayOn()) return;
  const btn = el('button', 'home-bday home-bday--ti has-art'); btn.type = 'button'; btn.setAttribute('aria-label', 'ㄊㄧ生日特別篇：進入幸福管理局審公文');
  const q = el('i', 'home-bday__q', '准'); q.setAttribute('aria-hidden', 'true');
  const txt = el('span', 'home-event__text'); txt.append(el('small', null, '頁間居民幸福管理局・來文'), el('b', null, '本日壽星，\n依法不得上班'), el('small', 'home-bday__tip', '今天ㄊㄧ生日，公文卻卡住了'));
  btn.append(q, txt, el('span', 'home-bday__go', '審公文'));
  add(btn);
  btn.addEventListener('click', () => void usePart(bureau, (open) => open({ getState: () => state, update: async (fn) => { const t = await updateState(fn); state = t.state; return t; }, toast, characters: CHARACTERS, onChange: () => renderAll() })));
}
// 支線預告片（島嶼 湘 11/28；萬物不標價 湘 12/9）：開放前首頁放預告卡、開放後變入口再留一週；影片壓小放 assets/video
// 函式（renderAll 很早就跑，const 還沒初始化）
function sidePvList() {
  return [
    { line: 'animals', src: 'assets/video/animals-pv.mp4', poster: 'assets/video/animals-pv-poster.jpg', card: 'assets/events/side/animals-key.webp', openMs: side.WEEKLY_ANCHOR, showMs: Date.parse('2026-12-09T00:00:00+08:00'), seal: '萬', when: '12/14（一）00:00 開放', go: '五關等你挑戰 · 本週支線' },
    // 天氣（湘 12/10 要入口卡）：萬物開跑那天起掛，測試服一直掛；湘 12/15 宣傳片（收藏目錄＋碎裂上色，44 秒）接上 → 開放前點了播預告
    { line: 'weather', src: 'assets/video/weather-pv.mp4', poster: 'assets/video/weather-pv-poster.jpg', card: 'assets/events/side/weather-key.webp', openMs: side.WEEKLY_ANCHOR + 7 * 24 * 3600e3, showMs: globalThis.__SIANG_TEST__ ? 0 : side.WEEKLY_ANCHOR, seal: '天', when: '12/21（一）00:00 開放', go: '五座收藏室等你解封' },
    // 摯友《無名親屬》（湘 12/21 劇本）：12/25 宣傳片「寫在頁邊」（配樂 Dear Friends，50 秒）接上 → 開放前點了播預告
    { line: 'friends', src: 'assets/video/friends-pv.mp4', poster: 'assets/video/friends-pv-poster.jpg', card: 'assets/events/side/friends-cast.webp', openMs: side.WEEKLY_ANCHOR + 14 * 24 * 3600e3, showMs: globalThis.__SIANG_TEST__ ? 0 : side.WEEKLY_ANCHOR + 7 * 24 * 3600e3, seal: '親', when: '12/28（一）00:00 開放', go: '五場討伐，同一群居民' },
    // 日常《今天沒什麼》（湘 12/22 主視覺）
    { line: 'daily', card: 'assets/events/side/daily-key.webp', openMs: side.WEEKLY_ANCHOR + 21 * 24 * 3600e3, showMs: globalThis.__SIANG_TEST__ ? 0 : side.WEEKLY_ANCHOR + 14 * 24 * 3600e3, seal: '日', when: '1/4（一）00:00 開放', go: '一通四十秒的電話' },
    { line: 'island', src: 'assets/video/island-pv.mp4', poster: 'assets/video/island-pv-poster.jpg', openMs: side.SIDE_OPEN_MS, showMs: 0, seal: '島', when: '12/5 中午 12:00 開放', go: '五位將軍等你挑戰 · 常駐', home: false }, // 湘 12/14：島嶼下了，首頁不再放入口（影片仍留在支線卡）
  ];
}
const sidePvOf = (lineId) => sidePvList().find(p => p.line === lineId) || null;
// 湘 12/14：支線每週輪替，首頁只留本週那條——開放前照 showMs 掛預告；開放後只有 side.weeklyNow 輪到的那條留「出發」入口，下一條一開舊的自動收（不用再手動改）
// 常駐線 retired（島嶼 12/14 下檔）或 home: false 就不放
function homeSidePvConfs(nowMs) {
  const cur = side.weeklyNow(nowMs)?.line?.id;
  return sidePvList().filter(p => {
    const line = side.SIDE_LINES[p.line];
    if (!line || p.home === false || line.retired || nowMs < p.showMs) return false;
    if (line.permanent) return true;
    if (!side.lineReady(p.line)) return false;
    return nowMs < p.openMs || cur === p.line;
  });
}
function homeSidePv(el, add, nowMs) { homeSidePvConfs(nowMs).forEach(c => homeSidePvCard(el, add, nowMs, c)); }
function homeSidePvCard(el, add, nowMs, SIDE_PV) {
  const open = nowMs >= SIDE_PV.openMs; const line = side.SIDE_LINES[SIDE_PV.line];
  const locked = open && !state.battle?.stages?.[side.SIDE_UNLOCK]?.clears; // 開放了但還沒打完第 2 章：先講條件，不寫「出發」（12/22 健檢 E2，湘選做）
  const noPv = !SIDE_PV.src; // 沒預告片的線：開放前顯示日期，點了一樣進支線頁
  const art = SIDE_PV.card || SIDE_PV.poster; // 主視覺還沒交的線（無名親屬）就不放底圖
  const btn = el('button', `home-event home-event--c home-event--pv${art ? ' has-art' : ''}`); btn.type = 'button'; btn.dataset.sidePv = SIDE_PV.line;
  if (art) btn.style.setProperty('--key-art', `url("${new URL(smallArt(art), document.baseURI).href}")`);
  // 湘 12/5：開放後這張卡改成遊戲入口（點了直接進討伐頁的支線），宣傳影片移到支線卡上
  if (open) btn.classList.add('is-open');
  btn.setAttribute('aria-label', locked ? `系列支線：${line.name}，打完第 2 章開放` : open ? `前往系列支線：${line.name}` : `${line.name}宣傳影片`);
  const seal = el('i', 'home-event__seal', open || noPv ? SIDE_PV.seal : '▶'); seal.setAttribute('aria-hidden', 'true');
  const txt = el('span', 'home-event__text'); txt.append(el('small', null, locked ? '系列支線' : open ? '系列支線 · 開放了' : noPv ? '系列支線 · 即將開放' : '系列支線 · 預告片'), el('b', null, line.name));
  txt.append(el('small', 'home-event__when', locked ? '打完第 2 章開放' : open ? SIDE_PV.go : SIDE_PV.when));
  btn.append(seal, txt, el('span', 'home-event__go', open && !locked ? '出發' : open || noPv ? '看看' : '看預告'));
  add(btn);
  btn.addEventListener('click', () => open || noPv ? openSideHub(SIDE_PV.line) : openSidePv(SIDE_PV.line, false));
}
// 首頁直接進支線：切到討伐頁「支線」分頁，捲到那條線
function openSideHub(id) {
  try { localStorage.setItem(BATTLE_TAB_KEY, 'side'); } catch {}
  battleEnemy = null; eventView = null; $('battle-train').hidden = true; openErrands(); showErrandTab('battle', { onShown: () => requestAnimationFrame(() => document.querySelector(`.side-line[data-side-line="${id}"]`)?.scrollIntoView({ block: 'start', behavior: 'smooth' })) });
}
function openSidePv(lineId, open) {
  const SIDE_PV = sidePvOf(lineId); if (!SIDE_PV?.src) return;
  const name = side.SIDE_LINES[lineId].name;
  openPvDialog(lineId, { label: `${name}宣傳影片`, src: SIDE_PV.src, poster: SIDE_PV.poster, note: open ? '已經開放囉！到討伐頁的「系列支線」出發。' : `${name}・${SIDE_PV.when}` });
}
// 宣傳影片彈窗（支線預告、活動預告共用）
function openPvDialog(key, { label, src, poster, note }) {
  let d = document.getElementById('side-pv');
  if (!d) {
    d = document.createElement('dialog'); d.id = 'side-pv'; d.className = 'side-pv';
    d.innerHTML = '<button class="close-button" type="button" aria-label="關閉影片">×</button><video playsinline controls preload="none"></video><p class="side-pv__note"></p>';
    document.body.append(d);
    const v = d.querySelector('video');
    d.querySelector('.close-button').addEventListener('click', () => d.close());
    d.addEventListener('click', e => { if (e.target === d) d.close(); });
    d.addEventListener('close', () => v.pause());
  }
  d.setAttribute('aria-label', label);
  const v = d.querySelector('video');
  if (d.dataset.line !== key) { d.dataset.line = key; v.poster = poster; v.src = src; }
  d.querySelector('.side-pv__note').textContent = note;
  d.showModal(); v.currentTime = 0; v.play().catch(() => {});
}
function renderWheelBadge() {
  const left = spinsLeft(state);
  $('home-wheel').hidden = !state.seenIntro;
  $('wheel-badge').hidden = !left; $('wheel-badge').textContent = left;
  $('home-wheel').classList.toggle('is-spent', !left);
}
$('wheel-dialog').addEventListener('close', () => renderWheelBadge());
$('close-wheel').addEventListener('click', () => $('wheel-dialog').close());
$('wheel-dialog').addEventListener('close', syncRoomActivity);

// ── 小湘好感度
function renderBond(no, owned, waited = false) {
  const box = $('dex-detail-bond'); box.hidden = !owned; box.dataset.no = no;
  if (!owned) return;
  const ready = Boolean(bondCopy.now) || waited; // 她自己的文案還沒載入：先不寫，到了再補（真的載不到才用系列的通用文案）
  if (!ready) void bondCopy.load().catch(() => {}).then(() => { if (box.dataset.no === no) renderBond(no, owned, true); });
  const b = bondInfo(state, no, todayKey());
  const pct = b.max ? 100 : Math.round(((b.pts - b.prev) / (b.next - b.prev)) * 100);
  $('bond-hearts').textContent = '♥'.repeat(b.level) + '♡'.repeat(MAX_LEVEL - b.level);
  $('bond-level').textContent = b.max ? `好感度 Lv.${b.level} · 滿級` : `好感度 Lv.${b.level} · ${b.pts} / ${b.next}`;
  $('bond-bar').style.setProperty('--p', `${pct}%`);
  $('bond-today').textContent = b.max ? '已經是最好的朋友了！' : b.left ? `今天在首頁還能增加 ${b.left} 點（點${pronoun(no)}、摸摸頭、餵布丁）· 一起出門 +${BOND_GAIN.errand}` : `今天在首頁的好感度滿了（每天 ${DAILY_CAP} 點），可以帶她出門，或明天再來。`;
  const texts = ready ? bondText(no) : { 2: '……', 3: '……', 4: '……', 5: '……' };
  $('bond-unlocks').replaceChildren(...[2, 3, 4, 5].map(lv => {
    const li = document.createElement('li'); const open = b.level >= lv;
    li.className = open ? 'is-open' : '';
    const tag = document.createElement('b'); tag.textContent = `Lv.${lv} ${UNLOCK_LABEL[lv]}`;
    const body = document.createElement('span'); if (open && lv === 3) { body.className = 'bond-unlocks__story'; setParas(body, texts[lv], 50); } else body.textContent = open ? `「${texts[lv]}」` : '🔒 再親近一點就能看到';
    li.append(tag, body); return li;
  }));
}
// 口味筆記：只顯示玩家餵過推理出來的東西（js/kitchen.js tasteNotes）
const tasteChip = (text, cls) => Object.assign(document.createElement('span'), { className: `dex-taste__chip ${cls}`, textContent: text });
const tagIcons = tag => kitchen.tagIngredients(tag).map(i => i.icon).join('');
function renderTaste(no, owned) {
  const box = $('dex-detail-taste'); box.hidden = !owned;
  if (!owned) return;
  const n = kitchen.tasteNotes(state, no);
  $('taste-tries').textContent = n.tries ? `吃過 ${n.tries} 道` : '';
  const row = (label, fill) => { const r = document.createElement('div'); r.className = 'dex-taste__row'; const v = document.createElement('span'); fill(v); r.append(Object.assign(document.createElement('b'), { textContent: label }), v); return r; };
  const tagRow = (label, sure, list) => row(label, v => {
    if (sure) v.append(tasteChip(sure, 'is-on'), Object.assign(document.createElement('span'), { className: 'dex-taste__ings', textContent: kitchen.tagIngredients(sure).map(i => i.icon + i.name).join('、') }));
    else if (list.length <= 4) v.append(...list.map(t => tasteChip(`${tagIcons(t)} ${t}？`, 'is-maybe')));
    else v.append(Object.assign(document.createElement('span'), { className: 'dex-taste__unknown', textContent: n.tries ? `還在找（${list.length} 種可能）` : '還不知道' }));
  });
  $('taste-rows').replaceChildren(
    tagRow('😋 喜歡', n.like, n.likes),
    tagRow('🤢 討厭', n.dislike, n.dislikes),
    row('💖 最愛', v => v.append(n.secret ? tasteChip(n.secret.name, 'is-on') : Object.assign(document.createElement('span'), { className: 'dex-taste__unknown', textContent: '？＋？（吃到才知道）' }))),
  );
  $('taste-hint').textContent = !n.tries ? `在小湘廚房餵${pronoun(no)}吃東西，就會慢慢知道${pronoun(no)}的口味。`
    : n.like && n.dislike ? '' : (!n.like && n.likes.length <= 4) || (!n.dislike && n.dislikes.length <= 4) ? '再餵一道只有其中一種口味的料理，就知道是哪個了。' : '多餵幾道不一樣的料理，範圍會越來越小。';
}
let bondQueue = [];
function queueBondUps(list) {
  for (const { no, up } of list) for (const u of up) bondQueue.push({ no, ...u });
  showNextBondUp();
}
function showNextBondUp(tries = 0, waited = false) {
  if (!bondQueue.length || $('bond-up').open) return;
  if (!bondCopy.now && !waited) { void bondCopy.load().catch(() => {}).then(() => showNextBondUp(tries, true)); return; } // 她自己的文案到了再講
  if (document.documentElement.dataset.hatchShow) return; // 孵化演出中：相遇畫面關掉時會再叫一次
  if (popupBusy()) { if (tries < 40) setTimeout(() => showNextBondUp(tries + 1), 1500); return; }
  const next = bondQueue.shift();
  if (next.many) { showManyBondUps(next.many); return; }
  const { no, level, reward, unlock } = next, text = bondText(no)[level];
  const c = CHARACTERS[no];
  loadWithFallback($('bond-up-img'), characterSources(c.image)); $('bond-up-img').alt = c.name;
  $('bond-up').querySelector('.county-call__eyebrow').textContent = 'BOND LEVEL UP'; $('bond-up-ok').textContent = '好開心';
  // 「好感度升到 Lv.3！」黏在一起，名字太長時從名字後面換行，不會只剩等級孤單一行（11/21）
  const lv = document.createElement('span'); lv.className = 'bond-up__lv'; lv.textContent = `好感度升到 Lv.${level}！`;
  $('bond-up-title').replaceChildren(`${c.name}的`, lv);
  $('bond-up-unlock').textContent = level === 3 ? unlock : `解鎖：${unlock}`;
  // 小故事照句子分段（約 50 字一段），台詞維持一句（11/21）
  if (level === 3) setParas($('bond-up-text'), text, 50); else $('bond-up-text').textContent = `「${text}」`;
  // Lv.3 小故事用靠左的故事卡片呈現；台詞維持置中引號
  $('bond-up').classList.toggle('is-story', level === 3);
  const r = describeLevelReward(reward);
  $('bond-up-reward').textContent = r ? `${playerName() ? withName('給{你}的') : ''}禮物：${r}` : '';
  $('bond-up').classList.toggle('is-shiny', level >= MAX_LEVEL);
  $('bond-up').showModal(); $('bond-up').scrollTop = 0; syncRoomActivity(); buzz([20, 40, 20]); // 長故事從頭讀，不要被按鈕的焦點捲到底
  renderResources();
}
// 按住連續摸，一次升級太多位：收成一張，不用一張一張按掉。台詞和小故事都在圖鑑
function showManyBondUps(ups) {
  const SHOW = 8, sum = { energy: 0, fossils: 0 };
  for (const { up } of ups) for (const { reward } of up) { sum.energy += reward?.energy || 0; sum.fossils += reward?.fossils || 0; }
  const c = CHARACTERS[ups[0].no];
  loadWithFallback($('bond-up-img'), characterSources(c.image)); $('bond-up-img').alt = c.name;
  $('bond-up').querySelector('.county-call__eyebrow').textContent = 'BOND LEVEL UP'; $('bond-up-ok').textContent = '好開心';
  $('bond-up-title').textContent = `${ups.length} 位居民好感升級了！`;
  $('bond-up-unlock').textContent = '新的台詞和小故事，到圖鑑點居民就看得到';
  const lines = ups.slice(0, SHOW).map(({ no, up }) => `${CHARACTERS[no].name} Lv.${up.at(-1).level}`);
  if (ups.length > SHOW) lines.push(`還有 ${ups.length - SHOW} 位`);
  $('bond-up-text').replaceChildren(...lines.flatMap((t, i) => i ? [document.createElement('br'), t] : [t]));
  const r = describeLevelReward(sum); $('bond-up-reward').textContent = r ? `禮物：${r}` : '';
  $('bond-up').classList.remove('is-story', 'is-shiny');
  $('bond-up').showModal(); $('bond-up').scrollTop = 0; syncRoomActivity(); buzz([20, 40, 20]);
  renderResources();
}
$('bond-up-ok').addEventListener('click', () => $('bond-up').close());
// 成就附帶的故事（例如集齊月見町五位的《月見町的最後一盞燈》）：借用好感升級的故事卡片
function showAchievementStory(a) {
  if (!a?.story || $('bond-up').open) return;
  loadWithFallback($('bond-up-img'), characterSources(a.storyArt)); $('bond-up-img').alt = '';
  $('bond-up').querySelector('.county-call__eyebrow').textContent = 'SPECIAL EVENT';
  $('bond-up-title').textContent = a.storyTitle;
  $('bond-up-unlock').textContent = `稱號「${a.title}」`;
  setParas($('bond-up-text'), a.story, 50, true);
  $('bond-up-reward').textContent = '';
  $('bond-up-ok').textContent = a.storyOk || '今日辛苦了';
  $('bond-up').classList.add('is-story', 'is-shiny');
  $('bond-up').showModal(); $('bond-up').scrollTop = 0; buzz([20, 40, 20]);
}
$('bond-up').addEventListener('close', () => { syncRoomActivity(); renderAll(); setTimeout(showNextBondUp, 300); });
const bondCapTold = new Set();
function bondCapNotice(no) {
  const key = `${todayKey()}:${no}`;
  if (bondCapTold.has(key) || !state.dex[no]) return;
  bondCapTold.add(key);
  toast(`${CHARACTERS[no].name}今天跟你已經很親了（好感度今天滿了）。換別的小湘入住，或帶${pronoun(no)}出門吧！`);
}
// 好感今天滿了就自動換人（湘 12/4）：首頁入住的小湘今天點滿 DAILY_CAP，就換一位今天還能加好感的小湘上來（滿級的也算，湘 12/6）。
// 只在「這次互動剛好點滿」時換，玩家自己安排了已經滿的小湘不會被馬上換掉；沒有人可換就維持原樣。
function swapCandidates(taken, today) {
  const away = awayReasons();
  return Object.keys(CHARACTERS).filter(no => state.dex[no] && !taken.includes(no) && !away.has(no))
    .map(no => ({ no, info: bondInfo(state, no, today) }))
    .filter(c => c.info.left > 0) // Lv.5 滿級的也會輪到（湘 12/6）
    .sort((a, b) => b.info.left - a.info.left || a.info.pts - b.info.pts);
}
function swapFullResidents(nos) {
  if (!autoSwapOn()) return [];
  const today = todayKey();
  const ids = residentsFor(state.dex);
  const swaps = [];
  for (const no of nos) {
    const i = ids.indexOf(no);
    if (i < 0 || capLeft(state, no, today) > 0) continue;
    const next = swapCandidates(ids, today)[0];
    if (!next) break;
    ids[i] = next.no; swaps.push([no, next.no]);
  }
  if (!swaps.length || !saveResidents(ids)) return [];
  swaps.forEach(([no]) => bondCapTold.add(`${today}:${no}`));
  renderAll();
  return swaps;
}
function rotateFullResidents(nos, delay = 1400) {
  if (!autoSwapOn()) return;
  setTimeout(() => {
    if (bondHold.on) return; // 正按著 ♡：換人交給連續摸摸
    const swaps = swapFullResidents(nos);
    if (!swaps.length) return;
    swaps.forEach(([, no], i) => setTimeout(() => { room.happy(no); room.hearts(no, 4); }, 300 + i * 180));
    toast(swaps.length === 1
      ? `${CHARACTERS[swaps[0][0]].name}今天好感滿了，換${CHARACTERS[swaps[0][1]].name}來陪你 ♡`
      : `今天好感滿了，換${swaps.map(([, no]) => CHARACTERS[no].name).join('、')}來陪你 ♡`);
  }, delay);
}
// 一鍵摸摸（湘 11/25）：等於把首頁每位入住小湘點到今天的上限——打招呼、摸頭能量、好感都照原本規則，不會超過每天上限
function syncBondAll(ids = room.residents()) {
  const left = capLeftAll(state, ids, todayKey());
  $('bond-all').hidden = !bondHold.on && (!ids.length || left <= 0); // 按著的時候不能藏，藏了就收不到放手
  $('bond-all-left').textContent = left;
  $('bond-all').setAttribute('aria-label', `一鍵摸摸：入住的小湘今天的好感一次加滿，還有 ${left} 點。按住會一直換人摸`);
}
// 把這幾位點到今天的上限（單點、按住共用）
async function fillBonds(nos) {
  const today = todayKey();
  const t = await updateState(current => {
    let energy = 0; const per = [];
    for (const no of nos) {
      if (!current.dex?.[no]) continue;
      let added = 0; const up = [];
      for (let n = capLeft(current, no, today); n > 0; n = capLeft(current, no, today)) {
        energy += greet(current, no, today) + pet(current, today);
        const r = gainBond(current, no, 'tap', today);
        if (!r.added) break;
        added += r.added; up.push(...r.up);
      }
      if (added) per.push({ no, added, up });
    }
    return { energy, per };
  });
  state = t.state;
  const task = state.dino.task;
  if (task?.type === 'greet' && task.accepted !== false && t.result.per.some(p => p.no === task.target)) void finishTask();
  return t.result;
}
const HOLD_HINT_KEY = 'siang-collector:bond-hold-hint:v1';
// 還沒用過按住的人，單點時提醒最多 3 次
function holdHint() {
  try {
    const n = Number(localStorage.getItem(HOLD_HINT_KEY)) || 0;
    if (n >= 3 || !autoSwapOn()) return false;
    localStorage.setItem(HOLD_HINT_KEY, String(n + 1)); return true;
  } catch { return false; }
}
async function bondAll() {
  const nos = room.residents();
  if (!nos.length) return;
  const { energy, per } = await fillBonds(nos);
  if (!per.length) { toast('今天大家都跟你很親了，明天再來摸摸吧！'); renderAll(); return; }
  per.forEach(({ no }, i) => setTimeout(() => { room.happy(no); room.hearts(no, 7); }, i * 180));
  const total = per.reduce((n, p) => n + p.added, 0);
  toast(`${per.map(p => CHARACTERS[p.no].name).join('、')} ♡+${total}${energy ? ` · +${energy} 能量` : ''}${holdHint() ? '\n按住 ♡ 不放，會一直換人摸' : ''}`);
  buzz([15, 30, 15]);
  renderAll();
  const ups = per.filter(p => p.up.length).map(({ no, up }) => ({ no, up }));
  if (ups.length) queueBondUps(ups);
  rotateFullResidents(per.map(p => p.no), 1800);
}
// 按住 ♡ 連續摸（湘 12/31）：加滿 → 換下一批 → 再加滿，放手、沒人可換、離開首頁就停。每位每天的上限照舊；
// 「滿了自動換人」關著就只摸首頁這三位。升級的視窗等放手再出來，超過 3 個收成一張。
const HOLD_MS = 400;
const waitMs = ms => new Promise(done => setTimeout(done, ms));
async function startBondHold() {
  if (bondHold.on || !room.residents().length || overlayOpen()) return;
  bondHold.on = true; bondHold.stop = false;
  $('bond-all').classList.add('is-holding');
  const ups = [], touched = []; let total = 0, energy = 0, ranOut = false;
  try {
    for (let round = 0; !bondHold.stop; round++) {
      const nos = room.residents();
      const got = await fillBonds(nos);
      if (!got.per.length) { ranOut = true; break; }
      energy += got.energy;
      for (const { no, added, up } of got.per) {
        total += added; touched.push(no); if (up.length) ups.push({ no, up });
        room.happy(no); room.hearts(no, 5);
      }
      toast(`摸了 ${touched.length} 位 ♡+${total}${energy ? ` · +${energy} 能量` : ''}`);
      buzz(15); renderResources(); syncBondAll();
      const beat = round < 3 ? 420 : 260; // 前幾批慢一點看得清楚是誰，之後加快
      await waitMs(beat);
      if (bondHold.stop || document.hidden || document.body.dataset.view !== 'home' || overlayOpen()) break;
      if (!swapFullResidents(got.per.map(p => p.no)).length) { ranOut = true; break; }
      await waitMs(beat);
    }
  } finally {
    bondHold.on = false;
    $('bond-all').classList.remove('is-holding');
    renderAll(); syncBondAll();
  }
  if (touched.length) {
    const end = !ranOut ? '' : autoSwapOn() ? '\n今天能摸的都摸過了' : '\n打開入住安排的「滿了自動換人」，就能一直摸下去';
    toast(`摸了 ${touched.length} 位 ♡+${total}${energy ? ` · +${energy} 能量` : ''}${end}`);
    try { localStorage.setItem(HOLD_HINT_KEY, '3'); } catch { /* 存不了就下次再提醒 */ }
    // 放手時首頁那幾位剛好滿了：照平常的規則換下一批上來
    if (!ranOut) rotateFullResidents(room.residents().filter(no => touched.includes(no)), 1800);
  }
  if (ups.reduce((n, u) => n + u.up.length, 0) > 3) bondQueue.push({ many: ups });
  else for (const { no, up } of ups) for (const u of up) bondQueue.push({ no, ...u });
  showNextBondUp(); // 按著的時候別處排進來的也一起出來
}
{
  const btn = $('bond-all'); let timer = 0, held = false;
  const release = () => { clearTimeout(timer); bondHold.stop = true; };
  btn.addEventListener('pointerdown', e => {
    if (e.button) return;
    held = false; clearTimeout(timer);
    try { btn.setPointerCapture(e.pointerId); } catch { /* 手指滑開一點也不算放手；抓不到就算了 */ }
    timer = setTimeout(() => { held = true; void startBondHold(); }, HOLD_MS);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) btn.addEventListener(type, release);
  window.addEventListener('blur', release);
  document.addEventListener('visibilitychange', () => { if (document.hidden) release(); });
  btn.addEventListener('contextmenu', e => e.preventDefault());
  btn.addEventListener('click', e => { if (held && e.detail) { held = false; return; } held = false; if (!bondHold.on) void bondAll(); });
}
// 住在首頁的小湘每天 ♡+2
function tickHomeBond() {
  const residents = room.residents();
  if (!residents.length) return;
  const today = todayKey();
  if (residents.every(no => state.affection?.[no]?.home === today)) return;
  void updateState(current => homeTick(current, residents, today)).then(t => { state = t.state; if (t.result.length) queueBondUps(t.result); });
}
if (initialSave.result?.homeBond?.length) setTimeout(() => queueBondUps(initialSave.result.homeBond), 1200);
// 活動商店關門後剩下的代幣換成能量（開著遊戲跨過關門時間，切回來也會換）
function leftoverToast(list) {
  if (!list?.length) return;
  renderResources(); restart($('chip-energy'), 'is-bump');
  toast(list.map(x => { const d = events.EVENT_DEFS[x.eventId]; return `${d?.name ? `「${d.name}」` : '活動'}結束：剩下的 ${x.tokens} ${d?.token?.name || '代幣'}換成 +${x.energy} 能量`; }).join('　'));
}
if (initialSave.result?.leftover?.length) setTimeout(() => leftoverToast(initialSave.result.leftover), 1500);
// 《以龍之名》收起來後，沒用完的冒險卷和補給退成化石（湘 12/23）
function supplyToast(r) {
  if (!r) return;
  renderResources(); restart($('chip-fossil'), 'is-bump');
  toast(`《以龍之名》收起來了：沒用完的${[r.tix && `冒險卷 ${r.tix} 張`, r.items && `補給 ${r.items} 個`].filter(Boolean).join('、')}換成 +${r.fossils} 化石`);
}
if (initialSave.result?.diceSupply) setTimeout(() => supplyToast(initialSave.result.diceSupply), initialSave.result.leftover?.length ? 5000 : 1500);
if (initialSave.result?.dragonFix) setTimeout(() => toast('🐉 小龍蛋補發了！上次被當成一般蛋孵掉，這次送回蛋架，到培育收下牠吧。'), 2000);
// 開著遊戲跨過新居民／副本開放時間：自動重整一次，蛋池和圖鑑才會跟上（孵蛋演出中先不重整）
function tickOpened() { if (openedSinceLoad() && !document.documentElement.dataset.hatchShow) location.reload(); }
setInterval(tickOpened, 30000);
function tickLeftover() {
  const probe = structuredClone({ events: state.events, clock: state.clock });
  if (!events.settleLeftovers(probe, events.eventNow(probe)).length) return;
  void updateState(current => events.settleLeftovers(current, events.eventNow(structuredClone({ clock: current.clock })))).then(t => { state = t.state; leftoverToast(t.result); });
}
function tickSupply() {
  const now = events.eventNow(structuredClone({ clock: state.clock }));
  if (!settleSupply({ dice: structuredClone(state.dice) }, now)) return;
  void updateState(current => settleSupply(current, now)).then(t => { state = t.state; supplyToast(t.result); });
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) { tickOpened(); tickHomeBond(); tickLeftover(); tickSupply(); } });
// 冬日奇譚・逃跑的聖誕老人（湘 12/7）：活動期間偶爾從畫面跑過去，點到三次就寄一顆 NL-010 的蛋（js/nl-runaway.js）
const RUNAWAY_OPENED = Date.now(); let runawayEl = null;
function tickRunaway() {
  if (runawayEl || document.hidden || document.querySelector('dialog[open], .theater.is-on, .chapter-epilogue.is-on')) return;
  if (!nlRun.canAppear(state, Date.now(), { characters: CHARACTERS, test: IS_TEST, openedMs: RUNAWAY_OPENED })) return;
  if (!IS_TEST && Math.random() > nlRun.CHANCE) return;
  void updateState(cur => nlRun.markAppear(cur)).then(t => { state = t.state; showRunaway(); });
}
setInterval(tickRunaway, IS_TEST ? 10e3 : 30e3);
function showRunaway() {
  const c = CHARACTERS[nlRun.RUNAWAY_NO]; if (!c || runawayEl) return;
  const b = el('button', 'nl-runaway'); b.type = 'button'; b.setAttribute('aria-label', '抓住逃跑的聖誕老人');
  const img = document.createElement('img'); img.src = `assets/characters/${c.image}.webp`; img.alt = ''; b.append(img);
  const caught = nlRun.runawayState(state).caught;
  b.append(el('small', 'nl-runaway__tag', `抓到我？ ${caught}/${nlRun.NEED}`));
  if (Math.random() < 0.5) b.classList.add('is-rtl'); // 從右邊跑過來（圖翻面）
  b.style.setProperty('--y', `${Math.round(22 + Math.random() * 46)}vh`);
  b.style.setProperty('--dur', `${nlRun.RUN_MS}ms`);
  runawayEl = b; document.body.append(b);
  let done = false;
  const bye = () => { if (done) return; done = true; b.remove(); runawayEl = null; };
  b.addEventListener('animationend', (e) => { if (e.animationName !== 'nl-runaway-run' || done) return; bye(); toast(nlRun.ESCAPE_LINES[Math.floor(Math.random() * nlRun.ESCAPE_LINES.length)]); });
  b.addEventListener('click', async () => {
    if (done) return; done = true; b.classList.add('is-caught'); buzz(30);
    const t = await updateState(cur => nlRun.catchRunaway(cur)); state = t.state; const r = t.result;
    if (r) toast(r.gift ? `抓到第三次了！「${r.line}」她跳進了你的蛋架` : `抓到了 ${r.caught}/${r.need}！「${r.line}」`);
    setTimeout(() => { b.remove(); runawayEl = null; }, 700);
    if (r?.gift) renderAll();
  });
}

// ── 討伐
let battleEnemy = null; let battlePicked = []; let lastBattleView = null;
const enemyArt = (id, cls = '') => {
  const e = battle.enemyFor(state, id) || battle.ENEMIES[id];
  const box = document.createElement('div'); box.className = `enemy-art ${cls}${e?.trait?.shiny ? ' is-shiny' : ''}`;
  if (e?.trait) { box.style.setProperty('--hue', `${e.trait.hue}deg`); box.style.setProperty('--scale', e.trait.scale); }
  const img = document.createElement('img'); img.alt = e.name; const full = battle.enemyArtPath(id, state);
  const toEmoji = () => { img.remove(); const em = document.createElement('span'); em.className = 'enemy-art__emoji'; em.textContent = e.emoji; box.prepend(em); };
  const useFull = () => { img.onerror = toEmoji; img.src = full; };
  img.onerror = useFull; img.src = smallArt(full); // 地圖、檔案館的小圖示用小圖；沒有小圖就用原圖，再沒有就顯示 emoji
  if (cls === 'is-big') { const hd = new Image(); hd.onload = () => (hd.decode?.() ?? Promise.resolve()).catch(() => {}).then(useFull); hd.src = full; } // 關卡頁的大圖：原圖下載好才換上去，中間不會空一塊
  box.append(img);
  if (e?.trait) box.append(Object.assign(document.createElement('i'), { className: 'enemy-art__trait', textContent: e.trait.icon }));
  return box;
};
function allBusy() { return new Set([...busyNos(state), ...battle.battleNos(state), ...lab.labNos(state)]); } // 研究室調配中的也不能討伐
let tabIntent = 0;
function showErrandTab(tab, options = {}) {
  const intent = ++tabIntent;
  const part = tab === 'battle' ? battleUI : tab === 'atlas' ? teamUI : null;
  if (part && !part.now) {
    return usePart(part, () => {
      if (intent === tabIntent && $('errand-dialog').open) showErrandTab(tab, options);
    });
  }
  for (const t of ['errand', 'battle', 'kitchen', 'atlas']) { $(`tab-${t}`).setAttribute('aria-selected', String(tab === t)); $(`${t}-pane`).hidden = tab !== t; }
  $('errand-title').textContent = { battle: '討伐', kitchen: '小湘廚房', atlas: '羈絆與插畫圖鑑' }[tab] || '派小湘出門';
  $('errand-title').previousElementSibling.textContent = { battle: 'BATTLE', kitchen: 'SIANG KITCHEN', atlas: 'MOMENTS WE KEPT' }[tab] || 'ERRANDS';
  if (tab === 'atlas') { if (options.cg) teamUI.now.setAtlasTab('cg'); renderAtlasPane(); showTip('atlas', $('atlas-pane')); } // 湘 12/1：羈絆合照＋特別插畫放在出門／討伐／廚房旁邊
  if (tab === 'battle') { renderBattle(); showTip('battle', $('battle-pane')); }
  if (tab === 'kitchen') { kitchenResult = null; kitchenMeal = null; cookbookPage = 0; ordersNote = ''; renderKitchen(); showTip('kitchen', $('kitchen-pane')); }
  options.onShown?.();
}
$('tab-errand').addEventListener('click', () => showErrandTab('errand'));
$('tab-battle').addEventListener('click', () => showErrandTab('battle'));
$('tab-kitchen').addEventListener('click', () => showErrandTab('kitchen'));
$('tab-atlas').addEventListener('click', () => showErrandTab('atlas'));
$('battle-active-toggle').addEventListener('click', () => { try { localStorage.setItem(TRIPS_KEY, tripsOpen() ? '0' : '1'); } catch {} renderBattle(); });
function renderAtlasPane() { teamUI.now.renderAtlas($('team-bond-atlas'), state); }

/* ---------- 小湘廚房（皮寶企劃，11/20）：選食材開煮 → 餵小湘 ---------- */
// 餵食名單：依系列分組、系列可以收起來（湘 11/25 選 C），收起來的系列記在這裡
const FEED_FOLD_KEY = 'siang-collector:feed-fold:v1';
let feedFolded = (() => { try { return JSON.parse(localStorage.getItem(FEED_FOLD_KEY)) || []; } catch { return []; } })();
let kitchenPicked = []; let kitchenTimes = 1; let kitchenMeal = null; let kitchenResult = null; let kitchenBusy = false;
// 一次煮幾份（湘 12/6）：上限＝挑的食材裡最少的那種；只能煮 1 份時不出現
function renderKitchenQty(dish) {
  const box = $('kitchen-qty'); const max = dish ? kitchen.maxCook(state, kitchenPicked) : 0;
  kitchenTimes = Math.max(1, Math.min(kitchenTimes, max || 1));
  $('kitchen-cook').textContent = kitchenTimes > 1 ? `開煮 ×${kitchenTimes}` : '開煮！';
  box.hidden = max < 2; $('kitchen-pot').classList.toggle('has-qty', max >= 2);
  if (max < 2) { box.replaceChildren(); return; }
  const set = (n) => { kitchenTimes = n; renderKitchenQty(dish); };
  const mk = (tag, cls, text) => { const el = document.createElement(tag); if (cls) el.className = cls; if (text != null) el.textContent = text; return el; };
  const minus = mk('button', 'kitchen-qty__step', '－'), plus = mk('button', 'kitchen-qty__step', '＋'), all = mk('button', 'kitchen-qty__all', `最多 ${max}`);
  for (const b of [minus, plus, all]) b.type = 'button';
  minus.setAttribute('aria-label', '少煮一份'); plus.setAttribute('aria-label', '多煮一份');
  minus.disabled = kitchenTimes <= 1; plus.disabled = kitchenTimes >= max; all.disabled = kitchenTimes >= max;
  minus.addEventListener('click', () => set(kitchenTimes - 1)); plus.addEventListener('click', () => set(kitchenTimes + 1)); all.addEventListener('click', () => set(max));
  const num = mk('b', 'kitchen-qty__num', String(kitchenTimes)); num.setAttribute('aria-live', 'polite');
  box.replaceChildren(mk('small', 'kitchen-qty__label', '煮幾份'), minus, num, plus, all);
}
// 居民點菜（12/23）：規則在 kitchen-orders.js。單子是讀存檔時寫的，所以剛煮完第一道菜、或開著遊戲過了午夜，先存一次再畫（一天只試一次）
let ordersAsked = ''; let ordersNote = ''; // ordersNote：點菜單右上角的一句話，留著慢慢看（小提示兩秒多就不見了）
function drawOrders() {
  const today = todayKey();
  renderOrders($('kitchen-orders'), { state, today, name: no => CHARACTERS[no].name, busy: kitchenBusy, note: ordersNote, onServe: sendOrder });
  if (ordersAsked === today || !ordersStale(state, today)) return;
  ordersAsked = today; void updateState(() => null).then(t => { state = t.state; drawOrders(); });
}
async function sendOrder(seen) {
  if (kitchenBusy) return; kitchenBusy = true; ordersNote = '';
  try {
    const t = await updateState(current => serveOrder(current, seen, todayKey())); state = t.state; const r = t.result;
    if (r === ORDERS_CHANGED) { // 換過單：什麼都沒煮，畫面換成今天的三張。按鈕先停 0.7 秒，連按兩下才不會按到新的單
      $('kitchen-status').textContent = ''; ordersNote = r; renderKitchen(); await new Promise(ok => setTimeout(ok, 700)); return;
    }
    if (typeof r === 'string') { $('kitchen-status').textContent = r; return; }
    $('kitchen-status').textContent = ''; buzz([12, 30, 12]);
    ordersNote = [r.added ? `好感 +${r.added}` : `回送了 ${r.energy} 能量`, r.buff && `下一次討伐${kitchen.buffText(r.buff)}`, (r.learned.like || r.learned.dislike) && '口味筆記有新發現'].filter(Boolean).join('，');
    if (r.up.length) queueBondUps([{ no: r.no, up: r.up }]);
    renderAll();
  } finally { kitchenBusy = false; renderKitchen(); }
}
function renderKitchen() {
  const k = state.kitchen; drawOrders();
  $('kitchen-ings').replaceChildren(...kitchen.INGREDIENTS.filter(i => !i.event || k.ingredients[i.id] || kitchenPicked.includes(i.id)).map(i => { // 活動食材有拿到才顯示
    const n = k.ingredients[i.id] || 0;
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'kitchen-ing'; btn.dataset.ing = i.id;
    btn.disabled = !n && !kitchenPicked.includes(i.id); btn.setAttribute('aria-pressed', String(kitchenPicked.includes(i.id)));
    btn.innerHTML = '<span class="kitchen-ing__icon" aria-hidden="true"></span><b></b><small></small>';
    if (i.art) { const img = document.createElement('img'); img.src = i.art; img.alt = ''; btn.querySelector('span').append(img); } else btn.querySelector('span').textContent = i.icon; btn.querySelector('b').textContent = i.name;
    btn.querySelector('small').textContent = n ? `× ${n}` : i.event ? '活動限定' : `第 ${i.chapter} 章`;
    btn.addEventListener('click', () => { kitchenTimes = 1; kitchenPicked = kitchenPicked.includes(i.id) ? kitchenPicked.filter(x => x !== i.id) : [...kitchenPicked, i.id].slice(-3); renderKitchen(); });
    return btn;
  }));
  const dish = kitchenPicked.length >= 2 ? kitchen.dishOf(kitchenPicked) : null;
  $('kitchen-preview').textContent = !kitchenPicked.length ? '選 2～3 種食材' : !dish ? `${kitchenPicked.map(id => kitchen.ING[id].name).join(' ＋ ')} ＋ …` : k.known[dish.id] ? dish.name : `${kitchenPicked.map(id => kitchen.ING[id].icon).join(' ＋ ')} → ？？？`;
  $('kitchen-cook').disabled = !dish || kitchenBusy;
  renderKitchenQty(dish);
  const meals = Object.entries(k.meals).map(([id, n]) => ({ dish: kitchen.dishById(id), n })).filter(m => m.dish);
  if (kitchenMeal && !k.meals[kitchenMeal]) kitchenMeal = null;
  $('kitchen-meals').replaceChildren(...(meals.length ? meals.map(({ dish: d, n }) => {
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = `kitchen-meal${d.dark ? ' is-dark' : ''}`; btn.setAttribute('aria-pressed', String(kitchenMeal === d.id));
    btn.innerHTML = '<span aria-hidden="true"></span><b></b><small></small>';
    if (d.art) { const img = document.createElement('img'); img.src = d.art; img.alt = ''; img.className = 'kitchen-meal__art'; btn.querySelector('span').append(img); } else btn.querySelector('span').textContent = d.dark ? '🫕' : d.recipe ? '🍽️' : '🥣';
    btn.querySelector('b').textContent = `${d.name} × ${n}`;
    btn.querySelector('small').textContent = d.effect ? `${d.type}｜吃了：${kitchen.buffText(d.effect)}` : d.type;
    btn.addEventListener('click', () => { kitchenMeal = kitchenMeal === d.id ? null : d.id; kitchenResult = null; renderKitchen(); if (kitchenMeal) revealBelow($('kitchen-feed')); });
    return btn;
  }) : [Object.assign(document.createElement('p'), { className: 'residents-intro', textContent: '還沒有料理，先挑食材開煮吧。' })]));
  // 選好料理 → 選小湘
  $('kitchen-feed').hidden = !kitchenMeal;
  if (kitchenMeal) {
    const d = kitchen.dishById(kitchenMeal);
    $('kitchen-feed-hint').textContent = `要把「${d.name}」給誰吃？（料理的好感另外算，每位每天最多 ${COOK_CAP} 點；滿了也還是可以餵）`;
    const bdayNow = xuBday.bdayOn(); // 徐汀云生日（到 12/7）：提示焦糖＋布丁有加成（湘 12/3）
    if (bdayNow) $('kitchen-feed-hint').textContent += `\n🎂 生日期間（到 12/7）：有焦糖＋布丁的料理餵汀云，好感另外 +${xuBday.PUDDING_BONUS}（不算在每日上限，每位每天一次）${xuBday.isCaramelPudding(d) ? '——這道就是！' : ''}`;
    const owned = Object.keys(CHARACTERS).filter(no => state.dex[no]);
    const tile = no => {
      const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'errand-siang'; btn.dataset.siang = no;
      const r = k.tasted[no]?.[d.id]; const left = cookLeft(state, no, todayKey());
      const guess = r === undefined ? kitchen.guessRating(state, no, d) : null; // 口味筆記猜得出來就先提示（秘密最愛猜不到，所以說「應該」）
      const hint = guess === 2 ? '😋 喜歡？' : guess === 0 ? '🤢 討厭？' : '';
      btn.append(siangImg(no, '', false, true));
      const c = CHARACTERS[no]; btn.append(Object.assign(document.createElement('b'), { className: 'errand-siang__name', textContent: c.name.replace(/小湘.*/, '') || c.name }));
      btn.append(Object.assign(document.createElement('span'), { textContent: r !== undefined ? `${kitchen.RATINGS[r].icon} ${kitchen.RATINGS[r].label}` : [hint, left ? `今天還能 +${left}` : '今天料理好感已滿'].filter(Boolean).join('\n') }));
      if (k.buffs[no]) {
        btn.append(Object.assign(document.createElement('i'), { className: 'star', textContent: '🍳' }));
        const swap = kitchen.replacesBuff(state, no, d); // 餵下去會換掉原本的料理加成就先講
        btn.append(Object.assign(document.createElement('em'), { className: `errand-siang__food${swap !== false ? ' is-swap' : ''}`, textContent: `${swap === true ? '會換掉' : swap === null ? '可能換掉' : '目前'}\n${kitchen.buffShort(k.buffs[no]).replace('🍳', '')}` }));
      }
      if (bdayNow && xuBday.XU_NOS.includes(no)) { const tag = Object.assign(document.createElement('i'), { className: 'errand-siang__bday', textContent: xuBday.isCaramelPudding(d) ? '🎂+10' : '🎂' }); tag.title = '生日：焦糖＋布丁料理好感 +10'; btn.append(tag); }
      btn.addEventListener('click', () => void feedKitchen(no, d.id));
      return { btn, like: hint.startsWith('😋'), left };
    };
    // 依系列分組（11/25 玩家：像出勤狀態一樣，每次都找不到人）
    const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
    const out = [];
    for (const sid of Object.keys(SERIES)) {
      const part = owned.filter(no => CHARACTERS[no].series === sid).map(tile); if (!part.length) continue;
      const grid = el('div', 'kitchen-feed__grid'); grid.append(...part.map(t => t.btn));
      const open = !feedFolded.includes(sid);
      const head = el('button', 'kitchen-feed__series'); head.type = 'button'; head.dataset.series = sid; head.setAttribute('aria-expanded', String(open));
      const likes = part.filter(t => t.like).length;
      head.append(el('span', null, `${SERIES[sid].name} · ${part.length}`), ...(likes ? [el('em', null, `😋 ${likes}`)] : []), el('i', null, open ? '收起 ▾' : '展開 ▸'));
      head.addEventListener('click', () => { feedFolded = open ? [...feedFolded, sid] : feedFolded.filter(x => x !== sid); try { localStorage.setItem(FEED_FOLD_KEY, JSON.stringify(feedFolded)); } catch {} renderKitchen(); if (!open) { const h = () => document.querySelector(`.kitchen-feed__series[data-series="${sid}"]`); revealBelow(() => h()?.nextElementSibling, h); } });
      out.push(head); if (open) out.push(grid);
    }
    $('kitchen-siangs').replaceChildren(...out);
  }
  let res = $('kitchen-result'); res.hidden = true; res.replaceChildren();
  document.querySelectorAll('.kitchen-result--inline').forEach(n => n.remove());
  if (kitchenResult) {
    const r = kitchenResult; const rt = kitchen.RATINGS[r.rating];
    // 結果直接出現在被餵那格的同一排下方（11/28 玩家：餵完要往上滑才看到喜不喜歡，湘選 A）
    const tileEl = !$('kitchen-feed').hidden && $('kitchen-siangs').querySelector(`[data-siang="${r.no}"]`);
    if (tileEl) {
      res = document.createElement('div'); res.className = 'kitchen-result kitchen-result--inline'; res.setAttribute('aria-live', 'polite');
      const grid = tileEl.parentElement; const tiles = [...grid.children].filter(n => n.matches('.errand-siang'));
      const cols = getComputedStyle(grid).gridTemplateColumns.split(' ').length || 4;
      tiles[Math.min(tiles.length - 1, Math.ceil((tiles.indexOf(tileEl) + 1) / cols) * cols - 1)].after(res); tileEl.classList.add('is-fed');
    } else res.hidden = false; // 料理吃完、名單收起來了：用原本的位置，下面會捲過去
    res.replaceChildren(siangImg(r.no, 'kitchen-result__img'));
    const box = document.createElement('div');
    box.innerHTML = '<small></small><b></b><p></p><span></span>';
    box.querySelector('small').textContent = `${CHARACTERS[r.no].name} · ${r.dish.name}`;
    box.querySelector('b').textContent = `${rt.icon} ${rt.label}${r.secretFound ? '　💖 找到秘密最愛！' : ''}`;
    box.querySelector('p').textContent = `「${r.line}」`;
    box.querySelector('span').textContent = [r.added ? `♡ +${r.added}` : '今天的料理好感滿了（明天再來）', r.bday && `🎂 生日布丁 ♡ +${r.bday}`, r.buff && `下一次討伐：${kitchen.buffText(r.buff)}${r.replaced ? `（換掉了原本的${kitchen.buffText(r.replaced)}）` : ''}`].filter(Boolean).join(' · ');
    const found = [r.learned?.like && `喜歡「${r.learned.like}」${tagIcons(r.learned.like)}`, r.learned?.dislike && `討厭「${r.learned.dislike}」${tagIcons(r.learned.dislike)}`].filter(Boolean);
    if (found.length) box.append(Object.assign(document.createElement('span'), { className: 'kitchen-learned', textContent: `📒 口味筆記新發現：${CHARACTERS[r.no].name}${found.join('，')}` }));
    res.append(box);
    if (kitchenResult.fresh) { kitchenResult.fresh = false; requestAnimationFrame(() => document.querySelector('.kitchen-result--inline, #kitchen-result:not([hidden])')?.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })); }
  }
  // 圖鑑
  const known = Object.keys(k.known).filter(kitchen.isBaseDish).length;
  $('kitchen-stats').replaceChildren(...[`做過 ${known} / ${kitchen.COMBO_TOTAL} 道`, `特色料理 ${kitchen.recipesFound(state)} / 8`, `秘密最愛 ${kitchen.secretsFound(state)} 個`].flatMap((t, i) => [...(i ? [' '] : []), Object.assign(document.createElement('span'), { textContent: i ? `· ${t}` : t })])); // 「·」跟著後一段，換行時不會落單在行首
  renderCookbook();
  const evLive = events.activeEvents(state, events.eventNow(structuredClone({ clock: state.clock }))).filter(x => x.sch.state === 'battle').map(x => x.def.id);
  $('kitchen-book').replaceChildren(...kitchen.RECIPES.filter(rc => !rc.event || evLive.includes(rc.event) || k.known[[...rc.ings].sort().join('+')]).map(rc => { // 活動限定料理：活動期間或做過才顯示
    const id = [...rc.ings].sort().join('+'); const got = Boolean(k.known[id]);
    const card = document.createElement('div'); card.className = `kitchen-recipe${got ? ' is-found' : ''}${rc.dark ? ' is-dark' : ''}${rc.event ? ' is-event' : ''}`;
    card.innerHTML = '<b></b><small></small><p></p>';
    if (rc.art) { const img = document.createElement('img'); img.src = rc.art; img.alt = ''; img.className = 'kitchen-recipe__art'; card.prepend(img); }
    card.querySelector('b').textContent = got ? rc.name : '？？？';
    card.querySelector('small').textContent = got ? `${rc.ings.map(x => kitchen.ING[x].icon + kitchen.ING[x].name).join(' ＋ ')}` : rc.event ? `${rc.type}｜墨痕限定` : rc.type;
    card.querySelector('p').textContent = got ? (rc.effect ? `${rc.type}｜${kitchen.buffText(rc.effect)}（看小湘喜不喜歡）` : rc.dark ? '黑暗料理｜勇氣可嘉' : `${rc.type}｜好感度專用`) : rc.clue;
    return card;
  }));
  const secrets = Object.entries(k.tasted).flatMap(([no, list]) => Object.entries(list).filter(([, r]) => r === 3).map(([id]) => ({ no, dish: kitchen.dishById(id) })));
  $('kitchen-secrets').replaceChildren(...(secrets.length ? secrets.map(({ no, dish: d }) => {
    const row = document.createElement('div'); row.className = 'kitchen-secret';
    row.append(siangImg(no), Object.assign(document.createElement('span'), { textContent: `💖 ${CHARACTERS[no].name}：${d.name}` }));
    return row;
  }) : [Object.assign(document.createElement('p'), { className: 'residents-intro', textContent: '還沒找到任何一位的秘密最愛。找到的時候，那位居民會把那道料理畫成小愛心貼在這裡。' })]));
}
// 料理小書：做過的每一道，一頁 6 道，新做的在前
const COOKBOOK_PER_PAGE = 6;
// 料理小書一排四個切換（11/28 湘）：全部／類型／食材／口味，選了後三個再點小按鈕篩選
const COOKBOOK_TABS = [['all', '全部'], ['kind', '類型'], ['ing', '食材'], ['tag', '口味']];
const COOKBOOK_KINDS = [['recipe', '✨特色'], ['home', '🥣家常'], ['dark', '🫕黑暗']];
let cookbookBy = 'all'; let cookbookPick = null; let cookbookPage = 0;
const cookbookHas = (e, by, id) => by === 'kind' ? e.kind === id : by === 'ing' ? e.dish.ings.includes(id) : e.dish.tags.includes(id);
function renderCookbook() {
  const all = kitchen.cookbook(state);
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  $('cookbook-tabs').replaceChildren(...COOKBOOK_TABS.map(([id, label]) => {
    const btn = el('button'); btn.type = 'button'; btn.role = 'tab'; btn.setAttribute('aria-selected', String(cookbookBy === id)); btn.dataset.tab = id;
    btn.append(label); if (id === 'all') btn.append(el('small', null, String(all.length)));
    btn.addEventListener('click', () => { cookbookBy = id; cookbookPick = null; cookbookPage = 0; renderCookbook(); });
    return btn;
  }));
  const opts = cookbookBy === 'kind' ? COOKBOOK_KINDS
    : cookbookBy === 'ing' ? kitchen.INGREDIENTS.map(i => [i.id, `${i.icon}${i.short}`])
    : cookbookBy === 'tag' ? kitchen.TAGS.map(t => [t, `${kitchen.tagIngredients(t)[0]?.icon || ''}${t}`]) : [];
  const shownOpts = opts.map(([id, label]) => ({ id, label, n: all.filter(e => cookbookHas(e, cookbookBy, id)).length })).filter(o => o.n);
  if (cookbookPick && !shownOpts.some(o => o.id === cookbookPick)) cookbookPick = null;
  $('cookbook-filter').replaceChildren(...(shownOpts.length ? [Object.assign(el('div', 'cookbook-chips'), { role: 'group' })] : []));
  $('cookbook-filter').firstChild?.append(...shownOpts.map(o => {
    const b = el('button', 'cookbook-chip'); b.type = 'button'; b.dataset.pick = o.id; b.setAttribute('aria-pressed', String(cookbookPick === o.id));
    b.append(o.label, el('small', null, String(o.n)));
    b.addEventListener('click', () => { cookbookPick = cookbookPick === o.id ? null : o.id; cookbookPage = 0; renderCookbook(); });
    return b;
  }));
  const list = cookbookPick ? all.filter(e => cookbookHas(e, cookbookBy, cookbookPick)) : all;
  const pages = Math.max(1, Math.ceil(list.length / COOKBOOK_PER_PAGE));
  cookbookPage = Math.min(Math.max(0, cookbookPage), pages - 1);
  const shown = list.slice(cookbookPage * COOKBOOK_PER_PAGE, (cookbookPage + 1) * COOKBOOK_PER_PAGE);
  const md = (iso) => { const d = new Date(iso); return Number.isNaN(d.getTime()) ? '' : `${d.getMonth() + 1}/${d.getDate()}`; };
  $('cookbook-pages').replaceChildren(...(shown.length ? shown.map(e => {
    const d = e.dish;
    const card = document.createElement('article'); card.className = `cookbook-page is-${e.kind}`; card.dataset.dish = d.id;
    card.innerHTML = '<div class="cookbook-page__head"><span class="cookbook-page__icons" aria-hidden="true"></span><span class="cookbook-page__no"></span></div><b></b><span class="cookbook-page__tag"></span><p class="cookbook-page__meta"></p><div class="cookbook-page__eaters"></div>';
    card.querySelector('.cookbook-page__no').textContent = `No.${String(e.no).padStart(3, '0')}`;
    card.querySelector('.cookbook-page__icons').textContent = d.ings.map(x => kitchen.ING[x].icon).join('');
    card.querySelector('b').textContent = d.name;
    card.querySelector('.cookbook-page__tag').textContent = e.kind === 'recipe' ? `特色｜${d.type}` : e.kind === 'dark' ? '黑暗料理' : '家常料理';
    card.querySelector('.cookbook-page__meta').append(
      Object.assign(document.createElement('span'), { textContent: `做過 ${e.times} 次` }),
      Object.assign(document.createElement('span'), { textContent: md(e.at) && `${md(e.at)} 初登場` }),
      Object.assign(document.createElement('span'), { className: 'cookbook-page__left', textContent: e.left ? `🍽 手上還有 ${e.left} 份` : '' }));
    const eat = card.querySelector('.cookbook-page__eaters');
    if (e.eaters.length) {
      const MAX = 4;
      eat.append(...e.eaters.slice(0, MAX).map(({ no, rating }) => {
        const who = document.createElement('span'); who.className = 'cookbook-eater'; who.dataset.siang = no; who.dataset.taste = `${kitchen.RATINGS[rating].icon} ${kitchen.RATINGS[rating].label}`; who.title = `${CHARACTERS[no].name}：${kitchen.RATINGS[rating].label}`;
        const face = document.createElement('span'); face.className = 'cookbook-eater__face'; face.append(siangImg(no));
        who.append(face, Object.assign(document.createElement('i'), { textContent: kitchen.RATINGS[rating].icon }));
        return who;
      }));
      if (e.eaters.length > MAX) { const more = Object.assign(document.createElement('small'), { className: 'cookbook-eater-more', textContent: `+${e.eaters.length - MAX}` }); more.dataset.more = e.eaters.slice(MAX).map(({ no, rating }) => `${kitchen.RATINGS[rating].icon} ${CHARACTERS[no].name}`).join('\n'); eat.append(more); }
    } else eat.append(Object.assign(document.createElement('small'), { textContent: '還沒給小湘吃過' }));
    return card;
  }) : [Object.assign(document.createElement('p'), { className: 'cookbook__empty', textContent: all.length ? '這一類還沒有做過喔。' : '小書還是空白的。煮出第一道料理，就會寫在第一頁。' })]));
  $('cookbook-nav').hidden = pages <= 1;
  $('cookbook-page').textContent = `第 ${cookbookPage + 1} / ${pages} 頁`;
  $('cookbook-prev').disabled = cookbookPage === 0; $('cookbook-next').disabled = cookbookPage >= pages - 1;
}
// 料理小書可以整本收起來（湘 11/21），開關記在這台裝置，預設打開
const COOKBOOK_KEY = 'siang-collector:cookbook:v1';
let cookbookOpen = (() => { try { return localStorage.getItem(COOKBOOK_KEY) !== 'closed'; } catch { return true; } })();
function syncCookbook() {
  $('cookbook-toggle').setAttribute('aria-expanded', String(cookbookOpen));
  $('cookbook-body').hidden = !cookbookOpen;
  $('kitchen-cookbook').classList.toggle('is-closed', !cookbookOpen);
  $('cookbook-caret').textContent = cookbookOpen ? '收起 ▾' : '打開 ▸';
}
syncCookbook();
$('cookbook-toggle').addEventListener('click', () => { cookbookOpen = !cookbookOpen; try { localStorage.setItem(COOKBOOK_KEY, cookbookOpen ? 'open' : 'closed'); } catch {} syncCookbook(); if (cookbookOpen) revealBelow($('cookbook-body'), $('cookbook-toggle')); });
$('cookbook-prev').addEventListener('click', () => { cookbookPage -= 1; renderCookbook(); });
$('cookbook-next').addEventListener('click', () => { cookbookPage += 1; renderCookbook(); });
$('kitchen-cook').addEventListener('click', async () => {
  if (kitchenBusy) return; kitchenBusy = true; $('kitchen-cook').disabled = true;
  try {
    const times = kitchenTimes; const t = await updateState(current => kitchen.cook(current, kitchenPicked, new Date(), times));
    state = t.state;
    if (typeof t.result === 'string') { $('kitchen-status').textContent = t.result; }
    else { const d = t.result.dish; kitchenPicked = []; kitchenTimes = 1; kitchenMeal = d.id; kitchenResult = null; $('kitchen-status').textContent = `${d.dark ? '🫕 ……煮出了黑暗料理：' : '🍳 煮好了：'}${d.name}${t.result.times > 1 ? ` × ${t.result.times}` : ''}${t.result.first ? '（第一次做出來！）' : ''}`; }
  } finally { kitchenBusy = false; renderKitchen(); }
});
async function feedKitchen(no, dishId) {
  if (kitchenBusy) return; kitchenBusy = true;
  try {
    const t = await updateState(current => kitchen.feed(current, no, dishId, todayKey()));
    state = t.state;
    if (typeof t.result === 'string') { $('kitchen-status').textContent = t.result; return; }
    kitchenResult = { ...t.result, fresh: true }; $('kitchen-status').textContent = '';
    if (t.result.up.length) queueBondUps([{ no, up: t.result.up }]);
    renderAll();
  } finally { kitchenBusy = false; renderKitchen(); }
}
let battleRecallAsk = null; // 正在問「要叫回來嗎？」的那一隊 id
function battleTripRow(a, now) { // 討伐中的一隊（上方清單、關卡頁共用）
  const row = document.createElement('div'); const back = battle.isBack(a, now); row.className = `errand-trip${back ? ' is-back' : ''}`;
  const who = document.createElement('div'); who.className = 'errand-trip__who'; who.append(enemyArt(a.enemy, 'is-mini'));
  const text = document.createElement('div'); const t = document.createElement('b'); const sm = document.createElement('small');
  t.textContent = `${a.night ? '🌙 連戰' : '討伐'} ${(battle.enemyFor(state, a.enemy) || battle.ENEMIES[a.enemy]).name}`; sm.textContent = back ? '回來了！看戰報' : `還要 ${battle.fmtMinutes(Date.parse(a.until) - now)} · ${a.nos.map(no => pickName(no)).join('、')}`;
  text.append(t, sm); row.append(who, text);
  if (back) { const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'btn'; btn.textContent = '戰報'; btn.addEventListener('click', () => void collectBattle(a.id)); row.append(btn); }
  else if (battleRecallAsk === a.id) { // 二次確認，跟出門的「叫回來」同一個樣子
    row.classList.add('is-asking');
    const ask = el('div', 'errand-recall'); const acts = el('div', 'errand-recall__acts');
    const no = el('button', 'btn btn--quiet errand-recall__no', '繼續打'); no.type = 'button'; no.addEventListener('click', () => { battleRecallAsk = null; renderBattle(); });
    const yes = el('button', 'btn btn--danger errand-recall__yes', '叫回來'); yes.type = 'button'; yes.addEventListener('click', () => void recallBattle(a.id));
    const back2 = [a.night && '夜戰券', a.meal && '料理加成'].filter(Boolean).join('和');
    acts.append(no, yes);
    ask.append(el('p', null, `要叫這一隊回來嗎？這場不算，沒有獎勵，回來不用休息。${back2 ? `${back2}會還你。` : ''}${battle.canRetry(state, a.id) ? '' : '這個對手已經離開了，叫回來就不能再打。'}`), acts);
    row.append(ask);
  } else {
    const btn = el('button', 'btn btn--quiet errand-trip__recall', '叫回來'); btn.type = 'button'; btn.addEventListener('click', () => { battleRecallAsk = a.id; renderBattle(); }); row.append(btn);
  }
  return row;
}
async function recallBattle(id) {
  battleRecallAsk = null;
  const t = await updateState(current => battle.recallBattle(current, id));
  state = t.state; const r = t.result;
  renderAll(); renderBattle(); syncRoomActivity();
  if (!r) { toast('這一隊剛好打完了，看看戰報吧。'); return; }
  const gave = [r.ticket && '夜戰券', r.meal && '料理加成'].filter(Boolean).join('和');
  toast(`${r.battle.nos.map(no => pickName(no)).join('、')}回來了，現在就能再出發。${gave ? `${gave}還你了。` : ''}`);
}
let battleBackTimer = 0;
function renderBattle() {
  renderPresetGlance();
  if (!$('atlas-pane').hidden) renderAtlasPane();
  const b = state.battle; const now = Date.now();
  $('battle-badges').textContent = b.badges;
  const su = battle.slotUse(state);
  $('battle-slots').textContent = `隊伍 ${su.used} / ${battle.teamSlots(state)}${su.extra ? ` · 支線 ${su.sideUsed} / ${su.extra}` : ''}`;
  { const nx = battle.nextTeamSlot(state); const hint = $('battle-slot-hint'); hint.hidden = !nx || su.used < battle.teamSlots(state); hint.textContent = nx ? `隊伍都派出去了。收集 ${nx.need} 位小湘可以開第 ${nx.slots} 隊（還差 ${nx.left} 位）。` : ''; }
  $('battle-active').classList.toggle('is-compact', b.active.length >= 4); // 4 隊以上改精簡列，手機上不把關卡地圖擠下去
  $('battle-active').replaceChildren(...b.active.map(a => battleTripRow(a, now)));
  // 出征中收成一行（湘 12/1）：點開看每一隊；有隊伍回來就自動展開
  { const tg = $('battle-active-toggle'); const backN = b.active.filter(a => battle.isBack(a, now)).length; const fold = b.active.length > 0;
    const open = fold && (backN > 0 || tripsOpen()); tg.hidden = !fold;
    if (fold) { const soon = Math.min(...b.active.map(a => Date.parse(a.until) - now)); tg.replaceChildren(el('b', null, `出征中 ${b.active.length} 隊`), el('small', null, backN ? `${backN} 隊回來了，看戰報` : `最快 ${battle.fmtMinutes(soon)}回來`), el('i', null, open ? '▾' : '▸')); tg.setAttribute('aria-expanded', String(open)); tg.classList.toggle('has-back', backN > 0);
      // 湘 12/12：快回來的隊伍（測試服 15 秒）到點就重畫，不用等 30 秒的定時更新
      clearTimeout(battleBackTimer); if (!backN && soon > 0 && soon < 30e3) battleBackTimer = setTimeout(() => { if (!document.hidden && !$('battle-pane').hidden && $('errand-dialog').open && !battleEnemy) renderBattle(); }, soon + 300); }
    $('battle-active').hidden = fold && !open; }
  // 關卡畫面和特訓只能開一個：從戰報「再打一次」、通知等地方選了關卡就收起特訓（玩家 11/28 回報兩個疊在一起）
  if (battleEnemy) $('battle-train').hidden = true;
  const inStage = Boolean(battleEnemy); const inTrain = !$('battle-train').hidden;
  if (!inStage) $('team-presets-glance').hidden = false;
  $('battle-map').hidden = inStage || inTrain; $('battle-stage').hidden = !inStage; $('battle-tabbar').hidden = inStage || inTrain;
  if (!inStage && !inTrain) {
    const wild = state.battle.wild?.list || [];
    const wildSec = document.createElement('section'); wildSec.className = 'battle-chapter battle-wild';
    const wh = document.createElement('h3'); wh.className = 'egg-choices__heading'; wh.textContent = '野外巡邏 · 今天的野生小怪';
    const wnote = document.createElement('p'); wnote.className = 'residents-intro';
    const wb = battle.weekBest(state);
    const wchest = battle.wildChestOf(state.battle.wild?.date); const wopen = Boolean(state.battle.wild?.chest);
    wnote.textContent = `每天換一批，強度跟著你的隊伍變化。打跑一隻拿徽章、能量和化石。${wopen ? `🎁 今天的巡邏寶箱開過了（${wchest.label}）。` : `🎁 ${wild.length || battle.WILD_PER_DAY} 隻都打跑開巡邏寶箱，今天會開出 ${wchest.label}＋一份食材。`}${wb ? ` 本週最高分 ${wb}` : ''}`;
    const wgrid = document.createElement('div'); wgrid.className = 'battle-stages';
    const busyKeys = new Set(state.battle.active.map(a => a.enemy));
    wgrid.append(...wild.map(w => {
      const e = battle.wildEnemy(w);
      const btn = document.createElement('button'); btn.type = 'button'; btn.className = `battle-stage-card${e.boss ? ' is-boss' : ''}${e.trait.shiny ? ' is-shiny' : ''}${w.defeated ? ' is-done' : ''}`;
      btn.disabled = w.defeated || busyKeys.has(w.key);
      btn.append(enemyArt(w.key));
      const info = document.createElement('div'); info.className = 'battle-stage-card__info';
      info.innerHTML = '<small></small><b></b><span></span>';
      info.querySelector('small').textContent = e.boss ? '流浪 Boss' : e.trait.shiny ? '稀有！' : '野生';
      info.querySelector('b').textContent = e.name;
      info.querySelector('span').textContent = w.defeated ? '✓ 已經打跑了' : `戰力 ${e.power}`;
      btn.append(info);
      if (!w.defeated) stageFight(btn, info, w.key);
      btn.addEventListener('click', () => { battleEnemy = w.key; battlePicked = []; $('battle-status').textContent = ''; renderBattle(); });
      return btn;
    }));
    wildSec.dataset.group = 'wild';
    foldable(wh, [wnote, wgrid], 'wild', { summary: `打跑 ${wild.filter(w => w.defeated).length} / ${wild.length}`, done: wild.length > 0 && wild.every(w => w.defeated), minis: wild.map(w => ({ key: w.key, done: w.defeated, locked: w.defeated })) });
    wildSec.append(wh, wnote, wgrid);
    const evNow = events.eventNow(structuredClone({ clock: state.clock }));
    const evList = events.activeEvents(state, evNow);
    const shopFor = eventView && evList.find(x => x.def.id === eventView.id && x.sch.state !== 'archived' && x.sch.state !== 'upcoming');
    if (eventView && !shopFor) eventView = null;
    if (shopFor) { $('battle-map').replaceChildren(eventShop(shopFor.def, evNow)); return; }
    const chapterSecs = battle.CHAPTERS.map(ch => {
      const sec = document.createElement('section'); sec.className = 'battle-chapter';
      const h = document.createElement('h3'); h.className = 'egg-choices__heading'; h.textContent = `第 ${ch.id} 章 · ${ch.name}`;
      const chScene = sceneOf(ch, smallArt); if (chScene) { sec.classList.add('has-scene'); sec.style.setProperty('--scene', `url("${chScene}")`); }
      const grid = document.createElement('div'); grid.className = 'battle-stages';
      grid.append(...ch.stages.map(id => {
        const e = battle.ENEMIES[id]; const st = b.stages[id]; const open = battle.unlocked(state, id);
        const btn = document.createElement('button'); btn.type = 'button'; btn.className = `battle-stage-card${e.boss ? ' is-boss' : ''}${open ? '' : ' is-locked'}`; btn.disabled = !open;
        btn.append(enemyArt(id));
        const info = document.createElement('div'); info.className = 'battle-stage-card__info';
        info.innerHTML = `<small>${e.stage}${e.boss ? ' · BOSS' : ''}</small><b></b><span></span>`;
        info.querySelector('b').textContent = open ? e.name : '？？？';
        info.querySelector('span').textContent = !open ? '🔒 先打贏前一關' : st?.clears ? `${'★'.repeat(st.stars)}${'☆'.repeat(3 - st.stars)} · 最高 ${st.best}` : `建議戰力 ${e.power}`;
        btn.append(info);
        if (open) stageFight(btn, info, id);
        btn.addEventListener('click', () => { battleEnemy = id; battlePicked = []; $('battle-status').textContent = ''; renderBattle(); });
        return btn;
      }));
      const clears = ch.stages.filter(id => b.stages[id]?.clears).length; const stars = ch.stages.reduce((n, id) => n + (b.stages[id]?.stars || 0), 0);
      sec.dataset.group = 'story';
      foldable(h, grid, `chapter:${ch.id}`, { summary: clears ? `${clears} / ${ch.stages.length} · ★${stars}` : `0 / ${ch.stages.length}`, done: clears === ch.stages.length, minis: ch.stages.map(id => ({ key: id, done: Boolean(b.stages[id]?.clears), locked: !battle.unlocked(state, id) })) });
      const ksList = battle.WORKDAY_KEEPSAKES.filter(k => ch.stages.includes(k.stage)); // 第五章信物列（湘 12/11）
      if (ksList.length) {
        const owned = state.battle?.keepsakes || {}; const n = ksList.filter(k => owned[k.id]).length;
        const row = el('p', 'battle-keepsakes', `信物 ${n} / ${ksList.length}`);
        const icons = el('span', 'battle-keepsakes__icons'); // 信物圖（湘 12/11 交），沒拿到是灰色剪影
        ksList.forEach(k => { const im = document.createElement('img'); im.src = k.art; im.alt = owned[k.id] ? k.name : '？'; im.loading = 'lazy'; im.className = owned[k.id] ? '' : 'is-locked'; im.onerror = () => im.replaceWith(document.createTextNode(owned[k.id] ? k.emoji : '▫️')); icons.append(im); });
        row.append(icons, `${n === ksList.length ? '收齊了' : `收齊送${CHARACTERS[battle.WORKDAY_RESIDENT]?.name || '主線限定居民'}`}`);
        row.title = ksList.map(k => owned[k.id] ? `${k.name}｜${k.tag}：${k.text}` : '？？？').join('\n');
        row.hidden = grid.hidden; sec.append(h, grid, row); return sec;
      }
      sec.append(h, grid); return sec;
    });
    // 分頁（湘 12/1）：📖 主線＝野外巡邏＋章節＋EX；🏮 活動＝異世活動；🗺️ 支線＝系列支線（12/5 島嶼開放後才出現）
    const tab = battleTab();
    placeBattleExtras(tab !== 'main');
    $('battle-tabbar').replaceChildren(battleTabs(tab)); // 分頁放在最上面（湘 12/1：不要被擠到下面）
    $('open-archive-battle').querySelector('small').textContent = tab === 'side' ? '看過的支線，收攤之後也能重讀' : tab === 'event' ? eventEntryText() : '重讀解鎖過的故事、看討伐紀錄';
    if (tab === 'event') {
      const hubs = evList.map(x => eventHub(x.def, x.sch, evNow));
      if (!hubs.length) { const empty = el('p', 'residents-intro battle-tab-empty', '現在沒有進行中的活動。下一個活動開跑時，會出現在這裡。'); hubs.push(empty); }
      $('battle-map').replaceChildren(...hubs, ...battleExtras()); return;
    }
    if (tab === 'side') { $('battle-map').replaceChildren(...sideSections(evNow), ...battleExtras()); return; }
    $('battle-map').replaceChildren(siangRoster(), wildSec, ...chapterSecs);
    // 特殊關卡（EX）：還沒解鎖時整區不出現，避免劇透
    for (const x of battle.EXTRA_STAGES) {
      if (!battle.unlocked(state, x.id)) continue;
      const e = battle.enemyFor(state, x.id) || battle.ENEMIES[x.id]; const st = b.stages[x.id];
      const sec = document.createElement('section'); sec.className = 'battle-chapter battle-extra';
      const h = document.createElement('h3'); h.className = 'egg-choices__heading'; h.textContent = x.title;
      const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'battle-stage-card is-extra';
      btn.append(enemyArt(x.id));
      const info = document.createElement('div'); info.className = 'battle-stage-card__info'; info.innerHTML = '<small></small><b></b><span></span>';
      info.querySelector('small').textContent = e.floor ? `${e.stage} · 書架第 ${e.floor} 層` : `${e.stage} · 可重複挑戰`; info.querySelector('b').textContent = e.name;
      info.querySelector('span').textContent = e.floor ? `戰力 ${e.power} · 📜 禁書 ${gugu.pagesOwned(state).length} / ${gugu.GUGU_PAGES.length}` : st?.clears ? `${'★'.repeat(st.stars)}${'☆'.repeat(3 - st.stars)} · 最高 ${st.best}` : `建議戰力 ${e.power}`;
      btn.append(info);
      stageFight(btn, info, x.id);
      btn.addEventListener('click', () => { battleEnemy = x.id; battlePicked = []; $('battle-status').textContent = ''; renderBattle(); });
      const grid = document.createElement('div'); grid.className = 'battle-stages'; grid.append(btn);
      sec.dataset.group = 'extra'; foldable(h, grid, `extra:${x.id}`, { summary: st?.clears ? `★${st.stars}` : '', done: false, minis: [{ key: x.id, done: Boolean(st?.clears) }] });
      sec.append(h, grid); $('battle-map').append(sec);
    }
  }
  if (inStage) renderBattleStage();
  // 點關卡後畫面換成關卡內容，捲回關卡最上面，不然常停在半路看不到敵人（湘 11/29）
  const view = inStage ? `stage:${battleEnemy}` : inTrain ? 'train' : 'map';
  if (view !== lastBattleView && inStage && $('errand-dialog').open) smoothInto($('battle-stage'));
  lastBattleView = view;
}
function smoothInto(node, block = 'start') { requestAnimationFrame(() => node?.scrollIntoView({ block, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })); }
// 點了內容長在下面：已經看得到就不動，太下面（或看不到）才捲過去
function revealBelow(target, anchor) { requestAnimationFrame(() => {
  const pick = x => (typeof x === 'function' ? x() : x); const node = pick(target); if (!node || node.hidden) return;
  const r = node.getBoundingClientRect(); const box = node.closest('dialog')?.getBoundingClientRect() || { top: 0, bottom: innerHeight };
  if (r.top > box.top + (box.bottom - box.top) * 0.6 || r.bottom < box.top) (pick(anchor) || node).scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}); }
// ── 稱號櫃＋圖鑑系列徽章（湘 11/27 A＋B）
const BADGE_ICON = { county: '🗺️', animals: '🐾', weather: '☁️', holiday: '🎄', friends: '💌', daily: '🍓', recipe: '🍰', tsukimi: '🌙' };
// 稱號怎麼拿到的（湘 12/14）：成就稱號寫成「成就「名字」：條件」
function titleHow(t) {
  if (t.key.startsWith('ach:')) { const a = ACHIEVEMENTS.find(x => `ach:${x.id}` === t.key); if (a) return `成就「${a.title}」：${a.secret ? a.reveal : a.hint}`; }
  if (t.key.startsWith('event:')) return `活動《${t.how}》`;
  return t.how;
}
function openTitleSheet() {
  let d = $('title-sheet');
  if (!d) { d = el('dialog', 'residents-dialog sheet title-sheet'); d.id = 'title-sheet'; d.setAttribute('aria-labelledby', 'title-sheet-h'); document.body.append(d); d.addEventListener('click', ev => { if (ev.target === d) d.close(); }); }
  const close = el('button', 'close-button', '×'); close.type = 'button'; close.setAttribute('aria-label', '關閉'); close.addEventListener('click', () => d.close());
  const h = el('h2', null, '我的稱號'); h.id = 'title-sheet-h'; const heading = el('div', 'drawer-heading'); heading.append(h, close);
  const worn = titles.wornTitle(state); const list = titles.ownedTitles(state);
  const buffNow = state.title?.buff;
  const body = [heading, el('p', 'residents-intro', '點一下戴上，再點一次拿下來。戴著的稱號會顯示在研究者等級旁邊，一次只能戴一個，戴著才有加成。')];
  const wearing = el('div', 'title-sheet__worn'); wearing.append(el('small', null, '戴著'), el('b', null, worn ? `「${worn.name}」` : '還沒戴'), el('span', null, buffNow ? `✦ 戴著效果：${buffNow.text}` : worn ? '這個稱號只是紀念，沒有加成' : '戴上稱號就有小加成'));
  const wornT = worn && list.find(t => t.key === worn.key); if (wornT) wearing.append(el('em', null, titleHow(wornT)));
  body.push(wearing);
  // C：集稱號獎勵
  const n = titles.titleCount(state); const ms = titles.milestones(state); const next = ms.find(m => !m.done);
  const prize = el('div', 'title-sheet__prize');
  const bar = el('span', 'event-keepsakes__bar'); const fill = el('i'); const top = next?.n || ms[ms.length - 1].n; fill.style.width = `${Math.min(100, Math.round(n / top * 100))}%`; bar.append(fill);
  const head = el('div', 'event-keepsakes__prog'); head.append(el('span', null, `已收集 ${n} 個稱號`), bar, el('span', 'event-keepsakes__left', next ? `${next.n} 個：${next.text}` : '全部領完 ✦'));
  prize.append(head);
  const ready = ms.filter(m => m.ready);
  if (ready.length) { const go = el('button', 'btn title-sheet__claim', `領取集稱號獎勵（${ready.map(m => m.text).join('、')}）`); go.type = 'button'; go.addEventListener('click', () => void updateState(cur => ({ got: titles.claimMilestones(cur) })).then(r => { state = r.state; toast(`🎖️ ${r.result.got.map(m => m.text).join('、')}`); renderAll(); openTitleSheet(); })); prize.append(go); }
  else { const row = el('div', 'title-sheet__steps'); for (const m of ms) row.append(el('span', m.done ? 'is-done' : null, `${m.n}｜${m.text}`)); prize.append(row); }
  body.push(prize);
  for (const g of titles.TITLE_GROUPS) {
    const items = list.filter(t => t.group === g); if (!items.length) continue;
    const owned = items.filter(t => t.owned); const locked = items.length - owned.length;
    const sample = titles.buffOf(items[0].key, g);
    body.push(el('small', 'title-sheet__group', `${g} · ${owned.length} / ${items.length}${g !== '活動' && sample ? `｜戴著：${sample.text}` : ''}`)); const row = el('div', 'title-sheet__list');
    const wear = (t) => void updateState(cur => ({ name: titles.wearTitle(cur, worn?.key === t.key ? null : t.key) })).then(r => { state = r.state; const bf = state.title?.buff; toast(r.result.name ? `戴上稱號「${r.result.name}」${bf ? `｜${bf.text}` : ''}` : '拿下稱號了'); renderPlayer(); openTitleSheet(); });
    for (const t of owned) {
      const bf = titles.buffOf(t.key, g);
      // B：一行一個，名字、怎麼拿到、戴著效果直接寫出來，點一下戴上
      const b = el('button', 'title-row'); b.type = 'button'; b.setAttribute('aria-pressed', String(worn?.key === t.key));
      b.append(el('b', null, t.name), el('span', 'title-row__how', titleHow(t)), el('span', 'title-row__buff', bf ? `✦ ${bf.text}` : '純紀念'));
      b.addEventListener('click', () => wear(t));
      row.append(b);
    }
    if (locked) { const b = el('button', 'title-pill is-off', `還有 ${locked} 個`); b.type = 'button'; const hints = items.filter(t => !t.owned).slice(0, 4).map(t => t.secret ? '？？？（隱藏成就）' : t.how.replace(/^成就：/, '')); b.addEventListener('click', () => toast(`在「成就」領取就會拿到：${hints.join('、')}${locked > 4 ? '……' : ''}`)); row.append(b); }
    body.push(row);
  }
  if (side.sideOn()) {
  const badges = titles.seriesBadges(state);
  body.push(el('small', 'title-sheet__group', `圖鑑系列徽章 · ${badges.filter(x => x.lit).length} / ${badges.length}`));
  const grid = el('div', 'title-sheet__badges');
  const wornB = state.title?.badge;
  for (const x of badges) { const b = el(x.lit ? 'button' : 'div', `series-badge${x.lit ? ' is-lit' : ''}${x.gold ? ' is-gold' : ''}${x.soon ? ' is-soon' : ''}`); if (x.lit) { b.type = 'button'; b.setAttribute('aria-pressed', String(wornB === x.series)); b.addEventListener('click', () => void updateState(cur => ({ b: titles.wearBadge(cur, wornB === x.series ? null : x.series) })).then(r => { state = r.state; toast(r.result.b ? `把「${r.result.b.name}」徽章戴在首頁了` : '拿下徽章了'); renderPlayer(); openTitleSheet(); })); } const art = titles.badgeArt(x.series); const ic = el('i', art ? 'has-art' : null, art ? '' : BADGE_ICON[x.series] || '✦'); if (art) { const img = el('img'); img.src = art; img.alt = ''; img.loading = 'lazy'; ic.append(img); } b.append(ic, el('span', null, x.name)); if (x.soon) b.append(el('small', null, '之後開放')); b.title = x.soon ? `${x.name}：支線之後開放` : x.lit ? `${x.name}：支線已打通` : `${x.name}：打通支線就會亮`; grid.append(b); }
  body.push(grid, el('p', 'residents-intro', '亮＝打通那個系列的支線；金框＝系列居民也收齊了。點亮著的徽章可以戴在首頁，再點一次拿下'));
  }
  d.replaceChildren(...body); if (!d.open) d.showModal();
  showTip('titles', h, 'after');
}
// 預估列上的將軍技能狀態
function sideSkillShort(skill, eff) {
  const k = side.SKILL_INFO[skill]; if (!k) return '';
  if (eff.countered) return `✦ ${k.name}已破解${eff.mult > 1 ? ` +${Math.round((eff.mult - 1) * 100)}%` : ''}`;
  if (skill === 'rumor' && eff.out) return `📢 ${CHARACTERS[eff.out].name}會被謠言帶走`;
  if (skill === 'evaluate' && eff.low) return `📗 ${CHARACTERS[eff.low].name}會被評為沒價值`;
  const cutN = Object.keys(eff.cut || {}).length;
  if (skill === 'unanswered' && eff.out) return `✉️ ${CHARACTERS[eff.out].name}會被信堆埋住`;
  if (skill === 'fade' && eff.low) return `🖋️ ${CHARACTERS[eff.low].name}會慢慢變淡`;
  if (skill === 'smileFix' && eff.low) return `☺ ${CHARACTERS[eff.low].name}會被帶去校正`;
  const short = { loudest: ' −15%', signedAway: '：羈絆技能料理稱號不算', rename: ' −10%', noBond: '：羈絆不算', sanction: '：掉落減半', silence: '：技能料理稱號不算', price: `：${cutN} 位 −30%`, selective: `：${cutN} 位 −20%`, fad: `：${cutN} 位不算戰力`, clearcut: '：同系列、羈絆不算',
    retain: `：${cutN} 位戰力減半`, clause: '：羈絆不算', stamp: `：${cutN} 位 −30%`, mass: '：同系列不算、−10%', noanswer: '：技能料理稱號不算', nav: ' −15%', dark: ' −20%', role: '：羈絆技能料理稱號不算' };
  return `⚔️ ${k.name}${short[skill] || ''}`;
}
// ── 主線／副本分頁（湘 11/27 選 A）。停在哪一頁只存在這支手機
const BATTLE_TAB_KEY = 'siang-collector:battle-tab:v1';
const TRIPS_KEY = 'siang-collector:battle-trips-open:v1';
const tripsOpen = () => { try { return localStorage.getItem(TRIPS_KEY) === '1'; } catch { return false; } };
function battleTab() { let t = 'main'; try { t = localStorage.getItem(BATTLE_TAB_KEY) || 'main'; } catch {} return t === 'event' || (t === 'side' && side.sideOn()) ? t : 'main'; }
// 活動、支線分頁：內容先出現，常用隊伍、檔案館、出勤狀態排在最下面（湘 12/24 選 A）；主線照舊放上面
function placeBattleExtras(below) {
  const map = $('battle-map'); const archive = $('open-archive-battle'); const presets = $('team-presets-glance');
  if (below === (map.nextElementSibling === presets)) return; // 已經在對的位置就不搬，焦點才不會跑掉
  if (below) map.after(presets, archive);
  else { $('battle-tabbar').after(archive); map.before(presets); }
}
const battleExtras = () => [el('h3', 'egg-choices__heading', '隊伍和紀錄'), siangRoster()];
function battleTabs(cur) {
  const bar = el('div', 'battle-tabs'); bar.setAttribute('role', 'tablist');
  const now = events.eventNow(structuredClone({ clock: state.clock }));
  const tabs = [['main', '主線'], ['event', '活動'], ...(side.sideOn() ? [['side', '支線']] : [])]; // 湘 12/1：紅點很躁、拿掉
  bar.style.setProperty('--n', tabs.length);
  for (const [id, label] of tabs) {
    const b = el('button', null, label); b.type = 'button'; b.setAttribute('role', 'tab'); b.dataset.battleTab = id; b.setAttribute('aria-selected', String(cur === id));
    b.addEventListener('click', () => { try { localStorage.setItem(BATTLE_TAB_KEY, id); } catch {} renderBattle(); });
    bar.append(b);
  }
  return bar;
}
// 副本有還沒打贏、已經解鎖的支線關卡＝分頁亮小紅點
function sideNews(now) {
  const lines = [side.weeklyNow(now)?.line, ...Object.values(side.SIDE_LINES).filter(l => l.permanent && !l.retired)].filter(Boolean);
  return lines.some(l => l.stages.some(s => !side.stageWon(state, l.id, s.id) && !side.stageLock(state, l.id, s.id, now)));
}
function sideFaces(series) {
  const nos = Object.keys(CHARACTERS).filter(no => CHARACTERS[no].series === series || (state.dex[no] && hasSeries(no, series))); // 配方居民也算搭檔的系列，遇見了才排進來
  const box = el('div', 'side-faces');
  for (const no of nos) { const w = el('span', state.dex[no] ? '' : 'is-off'); const img = document.createElement('img'); img.alt = state.dex[no] ? CHARACTERS[no].name : '還沒遇見'; img.loading = 'lazy'; loadWithFallback(img, thumbSources(CHARACTERS[no].image)); w.append(img); box.append(w); }
  return box;
}
function sideLineSection(line, now, { weekly = null, preview = false } = {}) {
  const sec = el('section', 'battle-chapter side-line'); sec.dataset.group = 'side'; sec.dataset.sideLine = line.id;
  const hero = el('div', `side-line__hero${line.keyArt ? ' has-key' : ''}`); const heroArt = line.keyArt ? smallArt(line.keyArt) : line.scene; if (heroArt) hero.style.setProperty('--scene', `url("${new URL(heroArt, document.baseURI).href}")`);
  const time = weekly ? `剩 ${leftText(weekly.endsMs - now)} · 每週一換系列` : preview ? '測試服預覽 · 正式服照輪替日期開' : '常駐 · 隨時都能打';
  hero.append(el('small', null, line.kicker), el('b', null, line.name), el('span', null, time));
  if (line.disclaimer) hero.append(el('em', 'side-line__note', line.disclaimer));
  if (sidePvOf(line.id)?.src) { const pv = el('button', 'side-line__pv', '▶ 宣傳影片'); pv.type = 'button'; pv.addEventListener('click', () => openSidePv(line.id, side.sideNowMs() >= sidePvOf(line.id).openMs)); hero.append(pv); } // 湘 12/5：首頁卡改成入口，影片留在這
  const prog = state.side?.lines?.[line.id] || {}; const won = line.stages.filter(s => prog.stages?.[s.id]?.clears).length;
  const h = el('h3', 'egg-choices__heading', line.permanent ? '五位將軍' : '本週關卡');
  const body = [];
  const intro = el('p', 'residents-intro side-line__intro', line.intro || line.tagline || ''); body.push(intro);
  if (line.mechanic) body.push(el('p', 'side-line__mechanic', `${line.mechanic.icon || '⛓'} ${line.mechanic.name}：${line.mechanic.text}`)); // 天氣支線（湘 12/10）
  const sn = SERIES[line.series]?.short || '';
  const bonus = line.countyBonus || line.seriesBonus;
  const box = el('div', 'side-line__bonus'); box.append(el('span', null, `🏠 ${sn}小湘出戰：每位戰力 +${Math.round(bonus.per * 100)}%（最多 +${Math.round(bonus.cap * 100)}%），其他居民也能上${side.homeFossilOn() ? `；打贏時每位${sn}小湘再 +${side.HOME_FOSSIL} 化石` : ''}`), sideFaces(line.series)); body.push(box);
  let rw; { // 湘 12/5：讓玩家知道打支線有什麼獎勵（放在主視覺下面，收起來也看得到）
    const res = CHARACTERS[line.resident]; const nKs = line.stages.filter(s => s.keepsake).length;
    rw = el('div', 'side-line__rewards'); rw.append(el('b', null, '🎁 通關獎勵'));
    const ul = el('ul');
    if (res) ul.append(el('li', null, `全部通關：${res.rarity}「${res.name}」`));
    const foeW = line.id === 'island' ? '將軍' : '敵人'; // 島嶼才是將軍（天氣、動物是收藏家、管理局）
    if (nKs) ul.append(el('li', null, `${nKs} 件${foeW}信物（第一次打贏必得）`));
    ul.append(el('li', null, `化石＋${sn}系列星光糖`));
    ul.append(el('li', null, `每次打贏徽章 ${side.SIDE_BADGES.win} 枚（${line.id === 'island' ? '將軍王' : '魔王'} ${side.SIDE_BADGES.boss} 枚）；三位都帶${sn}小湘再 +${side.SIDE_BADGES.full}`));
    if (side.homeFossilOn()) ul.append(el('li', null, `帶${sn}小湘：打贏時每位再 +${side.HOME_FOSSIL} 化石`));
    if (line.title) ul.append(el('li', null, `全關三星：稱號「${line.title}」`));
    rw.append(ul);
    if (line.series) { // 湘 12/6 選 A＋C：玩家說刷了都沒拿到糖＝糖有發但看不到 → 支線卡直接顯示持有數
      const have = side.seriesCandyCount(state, line.series); const cw = state.side?.candyWeek; const used = cw?.week === side.twWeekKey(new Date(now)) ? (cw.n?.[line.id] | 0) : 0;
      const pill = el('div', 'side-line__candy'); pill.append(el('b', null, `🍬 我的${sn}糖 ×${have}`), el('small', null, `重複打贏機率掉糖：本週 ${used} / ${side.CANDY_WEEKLY_CAP}・到圖鑑點${sn}小湘就能餵它升星`));
      rw.append(pill);
    }
  }
  const grid = el('div', 'battle-stages');
  for (const s of line.stages) {
    const key = side.stageKey(line.id, s.id); const lock = side.stageLock(state, line.id, s.id, now); const st = prog.stages?.[s.id];
    const btn = el('button', `battle-stage-card${s.boss ? ' is-boss' : ''}${lock ? ' is-locked' : ''}`); btn.type = 'button'; btn.disabled = Boolean(lock); btn.dataset.sideStage = s.id;
    btn.append(enemyArt(key));
    const info = el('div', 'battle-stage-card__info'); info.innerHTML = '<small></small><b></b><span></span>';
    info.querySelector('small').textContent = `${s.label}${s.boss ? ' · BOSS' : ''}${s.skill ? ` · ${side.SKILL_INFO[s.skill].name}` : ''}`;
    info.querySelector('b').textContent = lock && !st?.clears ? '？？？' : s.name;
    info.querySelector('span').textContent = lock ? (/第 2 章/.test(lock) ? '🔒 打完第 2 章開放' : '🔒 先打贏前一關') : st?.clears ? `${'★'.repeat(st.stars)}${'☆'.repeat(3 - st.stars)} · 最高 ${st.best}` : `建議戰力 ${s.power}`;
    btn.append(info);
    if (!lock) stageFight(btn, info, key);
    btn.addEventListener('click', () => { battleEnemy = key; battlePicked = []; $('battle-status').textContent = ''; renderBattle(); });
    grid.append(btn);
  }
  body.push(grid);
  const kss = line.stages.filter(s => s.keepsake);
  if (kss.length) {
    const owned = prog.keepsakes || {}; const n = kss.filter(s => owned[s.keepsake.id]).length;
    const shelf = el('div', 'event-keepsakes side-keepsakes'); const row = el('div', 'event-keepsakes__row');
    const bar = el('span', 'event-keepsakes__bar'); const fill = el('i'); fill.style.width = `${Math.round(n / kss.length * 100)}%`; bar.append(fill);
    const meter = el('div', 'event-keepsakes__prog'); meter.append(el('span', null, `信物 ${n} / ${kss.length}`), bar, el('span', 'event-keepsakes__left', n === kss.length ? '全部收齊 ✦' : '首勝必得'));
    const note = el('p', 'event-keepsakes__note', n ? '點信物看它的故事。' : `第一次打贏${line.id === 'island' ? '將軍' : '每一關'}就會拿到${line.id === 'island' ? '他手上的' : '那一關的'}信物。`);
    const scroll = el('div', 'ks-scroll'); scroll.hidden = true; let open = null;
    for (const s of kss) {
      const k = s.keepsake; const got = owned[k.id];
      const b = el('button', `event-keepsake${got ? ' is-got' : ''}`); b.type = 'button'; b.dataset.keepsake = k.id; b.setAttribute('aria-label', got ? k.name : '還沒拿到的信物');
      if (k.art) { const img = el('img'); img.src = k.art; img.alt = ''; img.loading = 'lazy'; b.append(img); }
      b.append(el('small', null, got ? k.name : '？'));
      b.addEventListener('click', () => {
        if (open === k.id) { open = null; b.classList.remove('is-on'); scroll.hidden = true; note.hidden = false; return; }
        open = k.id; row.querySelectorAll('.is-on').forEach(x => x.classList.remove('is-on')); b.classList.add('is-on'); note.hidden = true; scroll.hidden = false;
        scroll.classList.toggle('is-locked', !got); scroll.replaceChildren();
        const head = el('div', 'ks-scroll__head'); if (k.art) { const img = el('img'); img.src = k.art; img.alt = ''; head.append(img); }
        const txt = el('div'); txt.append(el('h4', null, got ? k.name : '？？？'), el('p', null, got ? k.text : `打贏「${s.name}」第一次就會拿到。`)); head.append(txt); scroll.append(head);
        if (got) { const foot = el('div', 'ks-scroll__foot'); const d = new Date(got); foot.append(el('span', null, `從${s.name}手上取回`), el('span', null, Number.isNaN(d.getTime()) ? '' : `${d.getMonth() + 1}/${d.getDate()} 拾得`)); scroll.append(foot); }
      });
      row.append(b);
    }
    shelf.append(row, meter, note, scroll);
    body.push(shelf);
  }
  if (prog.doneAt && epilogue.has(`side:${line.id}:finale`)) { const r = el('div', 'event-keepsakes__all'); r.append(epilogueButton(`side:${line.id}:finale`, `▶ 重看終章《${line.finale?.title || ''}》`)); body.push(r); }
  if (weekly?.next && weekly.next.id !== line.id) body.push(el('p', 'side-line__next', `下週：${SERIES[weekly.next.series]?.name || ''}「${weekly.next.name}」`));
  foldable(h, body, `side:${line.id}`, { summary: `${won} / ${line.stages.length}`, done: won === line.stages.length, minis: line.stages.map(s => ({ key: side.stageKey(line.id, s.id), done: Boolean(prog.stages?.[s.id]?.clears), locked: Boolean(side.stageLock(state, line.id, s.id, now)) })) });
  sec.append(hero, rw, h, ...body);
  return sec;
}
function sideSections(now) {
  const out = [];
  const wk = side.weeklyNow(now);
  if (wk) out.push(sideLineSection(wk.line, now, { weekly: wk }));
  for (const l of side.previewLines(now)) out.push(sideLineSection(l, now, { preview: true })); // 測試服：還沒輪到的新線先給湘跑
  for (const l of Object.values(side.SIDE_LINES)) if (l.permanent && !l.retired) out.push(sideLineSection(l, now));
  return out;
}
// ── 討伐頁收合（湘 11/25：頁面太長）。收合狀態只存在這支手機
// 湘 11/25 選 C：收起來留一排小怪圖示（打過的有勾），點圖示直接進那一關；全部打完的區塊預設收起
const FOLD_KEY = 'siang-collector:battle-fold:v1';
const foldSaved = () => { try { return JSON.parse(localStorage.getItem(FOLD_KEY) || '{}') || {}; } catch { return {}; } };
// head：區塊標題；body：要收起來的元素；done：全部打完的區塊預設收起
function foldable(head, body, key, { summary = '', done = false, minis = null } = {}) {
  const bodies = [].concat(body); const saved = foldSaved();
  const closed = key in saved ? Boolean(saved[key]) : done;
  const title = head.textContent; head.textContent = ''; head.classList.add('fold-head'); head.dataset.fold = key;
  const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'fold-head__btn'; btn.setAttribute('aria-expanded', String(!closed));
  btn.append(el('span', 'fold-head__title', title), el('span', 'fold-head__sum', summary), el('i', 'fold-head__caret', closed ? '▸' : '▾'));
  btn.addEventListener('click', () => { const next = foldSaved(); next[key] = !closed; try { localStorage.setItem(FOLD_KEY, JSON.stringify(next)); } catch {} renderBattle(); if (closed) { const h = () => document.querySelector(`.fold-head[data-fold="${CSS.escape(key)}"]`); revealBelow(() => h()?.nextElementSibling, h); } });
  head.append(btn);
  for (const b of bodies) b.hidden = closed;
  if (closed && minis?.length) head.classList.add('has-minis');
  if (closed && minis?.length) {
    // 湘 11/25：點小圖示直接進那一關；還沒解鎖的點了就展開整章
    const strip = el('div', 'fold-minis');
    strip.append(...minis.map(m => { const w = el('button', `fold-minis__one${m.done ? ' is-done' : ''}${m.locked ? ' is-locked' : ''}`); w.type = 'button'; w.setAttribute('aria-label', m.locked ? `${title}：展開` : `進入關卡`); w.append(enemyArt(m.key, 'is-mini')); if (m.done) w.append(el('i', null, '✓'));
      w.addEventListener('click', () => { if (m.locked) { btn.click(); return; } battleEnemy = m.key; battlePicked = []; $('battle-status').textContent = ''; renderBattle(); }); return w; }));
    head.append(strip);
  }
}
// ── 異世活動（2.0 · 湘 11/25）：討伐頁最上面一區；資料全在 events.js，這裡只負責畫
let eventView = null; // null＝關卡；{ id, view: 'shop' }＝墨玉閣
const tpeDate = ms => new Intl.DateTimeFormat('zh-TW', { timeZone: 'Asia/Taipei', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }).format(ms);
const leftText = ms => { const m = Math.max(1, Math.ceil(ms / 60e3)); const d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60); return d ? `${d} 天 ${h} 小時` : h ? `${h} 小時 ${m % 60} 分` : `${m} 分鐘`; };
function eventScene(e) { if (e?.side) { const sc = side.stageDef(e.side, e.sideStage)?.scene || side.lineDef(e.side)?.scene; return sc ? new URL(sc, document.baseURI).href : null; } const s = events.eventDef(e.event)?.stages[e.eventStage]; return s?.scene ? new URL(s.scene, document.baseURI).href : null; }
function eventStageCard(def, stageId, now) {
  const key = events.stageKey(def.id, stageId); const e = events.eventEnemy(def.id, stageId);
  const st = state.events?.[def.id]?.stages?.[stageId]; const lock = events.stageLock(state, def, stageId, now);
  const btn = el('button', `battle-stage-card${e.boss ? ' is-boss' : ''}${lock ? ' is-locked' : ''}`); btn.type = 'button'; btn.disabled = Boolean(lock); btn.dataset.eventStage = stageId;
  btn.append(enemyArt(key));
  const info = el('div', 'battle-stage-card__info'); info.innerHTML = '<small></small><b></b><span></span>';
  info.querySelector('small').textContent = `${e.stage}${e.boss ? ' · BOSS' : ''}${e.skill && side.SKILL_INFO[e.skill] ? ` · ${side.SKILL_INFO[e.skill].name}` : ''}`;
  info.querySelector('b').textContent = lock ? def.stages[stageId].title : e.name;
  info.querySelector('span').textContent = lock ? (/前一關|要先打完/.test(lock) ? '🔒 未解鎖' : '🔒 未開放') : st?.clears ? `${'★'.repeat(st.stars)}${'☆'.repeat(3 - st.stars)} · 最高 ${st.best}` : `建議戰力 ${e.power}`;
  btn.append(info);
  if (!lock) stageFight(btn, info, key);
  if (stageId === studio.INK_STAGE && !lock) { const ink = studioInk('stage'); if (ink) btn.append(ink); }
  btn.addEventListener('click', () => { battleEnemy = key; battlePicked = []; $('battle-status').textContent = ''; renderBattle(); });
  return btn;
}
// 代幣小籤：有圖用圖，沒圖用 emoji
function tokenChip(def, n) {
  const c = el('span', 'event-chip');
  if (def.token.art) { const img = el('img', 'event-chip__icon'); img.src = def.token.art; img.alt = ''; c.append(img, `${def.token.name} ${n}`); } else c.textContent = `${def.token.icon} ${def.token.name} ${n}`;
  return c;
}
// 活動稱號：點一下戴上（顯示在研究者等級旁），再點一下拿下來
function titleRow(def, prog) {
  const row = el('div', 'event-titles'); row.append(el('small', null, '稱號'));
  for (const id of prog.titles) {
    const name = def.titles[id]; if (!name) continue;
    const b = el('button', 'event-title', `「${name}」`); b.type = 'button'; b.dataset.title = id; b.setAttribute('aria-pressed', String(prog.wornTitle === id));
    b.addEventListener('click', () => void updateState(cur => ({ worn: titles.wearTitle(cur, prog.wornTitle === id ? null : `event:${def.id}:${id}`) })).then(t => { state = t.state; toast(t.result.worn ? `戴上稱號「${t.result.worn}」` : '拿下稱號了'); renderAll(); renderBattle(); }));
    row.append(b);
  }
  return row;
}
const keepsakePerkText = p => `${p.kind === 'token' ? '墨玉掉落' : p.who === 'origin' ? '隊上有小湘時戰力' : p.who === 'event-food' ? '吃了活動限定料理時戰力' : `${CHARACTERS[p.who]?.name || p.who}出戰時戰力`} +${Math.round(p.value * 100)}%`;
// 信物櫃（湘 11/27 選 B）：點信物在櫃子下方攤開一卷（圖、說明、加成、小劇情、▶ 劇場）；沒拿到的給一句謎面
// 進度條＋保底「最多再贏 N 場」＋收齊獎勵；新拿到、還沒點開的掛「新」
function keepsakeLines(text) {
  const box = el('div', 'ks-lines');
  for (const line of String(text || '').split('\n').filter(Boolean)) {
    const m = line.trim().match(/^([^（：「]{1,8})：(「.*」)$/);
    const p = el('p', m ? 'ks-lines__say' : 'ks-lines__note');
    if (m) p.append(el('b', null, m[1]), m[2]); else p.textContent = line.trim();
    box.append(p);
  }
  return box;
}
function keepsakeShelf(def, prog) {
  const ks = def.keepsakes; const owned = prog.keepsakes || {}; const seen = prog.keepsakeSeen || {};
  const count = ks.list.filter(k => owned[k.id]).length; const gotAll = count === ks.list.length;
  const box = el('div', 'event-keepsakes'); const row = el('div', 'event-keepsakes__row');
  const prog_ = el('div', 'event-keepsakes__prog'); const bar = el('span', 'event-keepsakes__bar'); const fill = el('i'); fill.style.width = `${Math.round(count / ks.list.length * 100)}%`; bar.append(fill);
  const unlocked = events.phaseDone(state, def, ks.after); const left = events.keepsakePityLeft(def, prog);
  // 討伐收掉後（墨玉閣期／封存）不再掉信物：別再顯示「最多再贏 N 場」「打完上卷開始掉落」（湘 12/8）
  const ended = ['shop', 'archived'].includes(events.schedule(def, events.eventNow(state)).state);
  prog_.append(el('span', null, `信物 ${count} / ${ks.list.length}`), bar, el('span', 'event-keepsakes__left', gotAll ? '五件收齊 ✦' : ended ? '討伐已結束' : !unlocked ? `打完${def.phases.find(x => x.id === ks.after)?.name || '上卷'}開始掉落` : `最多再贏 ${left} 場`));
  const reward = gotAll || ended ? null : el('p', 'event-keepsakes__reward', `收齊得：${ks.completeBonus} ${def.token.name}＋稱號「${def.titles?.[ks.completeTitle] || ''}」${epilogue.has(`${def.id}:keepsake:complete`) ? '＋收齊劇情' : ''}`);
  const note = el('p', 'event-keepsakes__note', gotAll ? '五件信物都收齊了。點信物重看它們的故事。' : ended ? '討伐已結束，已取得的信物故事仍可重看。' : '點信物看它背後的故事。打完上卷後重複討伐，打贏有機會拿到。');
  let open = null; const scroll = el('div', 'ks-scroll'); scroll.hidden = true;
  const show = (k, btn) => {
    if (open === k.id) { open = null; btn.classList.remove('is-on'); scroll.hidden = true; note.hidden = false; return; }
    open = k.id; row.querySelectorAll('.is-on').forEach(x => x.classList.remove('is-on')); btn.classList.add('is-on'); note.hidden = true; scroll.hidden = false;
    const got = Boolean(owned[k.id]); scroll.classList.toggle('is-locked', !got); scroll.replaceChildren();
    const head = el('div', 'ks-scroll__head'); const img = el('img'); img.src = k.art; img.alt = ''; head.append(img);
    const txt = el('div'); txt.append(el('h4', null, got ? k.name : '？？？'), el('p', null, got ? k.text : `謎面：${k.hint || '還不知道是什麼。'}`)); head.append(txt); scroll.append(head);
    if (!got) { scroll.append(el('p', 'ks-scroll__perk', ended ? '討伐已結束，這件信物沒能拿到。' : '還沒拿到。打完上卷後重複討伐，打贏有機會掉落。')); return; }
    if (k.perk) scroll.append(el('p', 'ks-scroll__perk', `✦ 加成：${keepsakePerkText(k.perk)}（只在活動關卡）`));
    if (k.story) { const st = el('div', 'ks-scroll__story'); st.append(keepsakeLines(k.story)); scroll.append(st); }
    const foot = el('div', 'ks-scroll__foot'); const d = new Date(owned[k.id]); foot.append(el('span', null, Number.isNaN(d.getTime()) ? '' : `${d.getMonth() + 1}/${d.getDate()} 拾得`));
    if (epilogue.has(ksStory(def, k.id))) foot.append(epilogueButton(ksStory(def, k.id), '▶ 用劇場看'));
    scroll.append(foot);
    if (!seen[k.id]) { seen[k.id] = 'now'; btn.querySelector('.event-keepsake__new')?.remove(); void updateState(cur => events.markKeepsakeSeen(cur, def.id, k.id)).then(t => { state = t.state; }); }
  };
  for (const k of ks.list) {
    const got = Boolean(owned[k.id]);
    const b = el('button', `event-keepsake${got ? ' is-got' : ''}`); b.type = 'button'; b.dataset.keepsake = k.id; b.setAttribute('aria-label', got ? k.name : '還沒拿到的信物');
    if (k.art) { const img = el('img'); img.src = k.art; img.alt = ''; img.loading = 'lazy'; b.append(img); }
    b.append(el('small', null, got ? k.name : '？'));
    if (got && !seen[k.id]) b.append(el('span', 'event-keepsake__new', '新'));
    b.addEventListener('click', () => show(k, b));
    row.append(b);
  }
  box.append(row, prog_); if (reward) box.append(reward); box.append(note, scroll);
  if (gotAll && epilogue.has(ksStory(def, 'complete'))) { const r = el('div', 'event-keepsakes__all'); r.append(epilogueButton(ksStory(def, 'complete'), '▶ 重看收齊劇情')); box.append(r); }
  const ink = studioInk('keepsake'); if (ink) box.append(ink); return box;
}
// 信物劇場的編號：每個活動各有自己的（mo:keepsake:…、nl:keepsake:…）
const ksStory = (def, id) => `${def.id}:keepsake:${id}`;
// 拾得信物演出（湘 11/27 ①）：收下戰報後全螢幕跳出，再接信物劇場
function showKeepsakeReveal(def, id, complete) {
  const ks = def.keepsakes; const k = ks.list.find(x => x.id === id); if (!k) return;
  let dlg = $('keepsake-reveal'); if (!dlg) { dlg = el('dialog', 'ks-reveal'); dlg.id = 'keepsake-reveal'; document.body.append(dlg); }
  const owned = state.events?.[def.id]?.keepsakes || {}; const count = ks.list.filter(x => owned[x.id]).length;
  const inner = el('div', 'ks-reveal__in'); const rays = el('div', 'ks-reveal__rays'); rays.setAttribute('aria-hidden', 'true');
  const art = el('div', 'ks-reveal__art'); const img = el('img'); img.src = k.art; img.alt = ''; art.append(img, el('span', 'ks-reveal__seal', complete ? '收齊' : '拾得'));
  const dots = el('div', 'ks-reveal__dots'); for (const x of ks.list) { const d = el('img', owned[x.id] ? (x.id === id ? 'is-new' : '') : 'is-off'); d.src = x.art; d.alt = ''; dots.append(d); }
  const go = el('button', 'ks-reveal__go', '看信物的故事'); go.type = 'button';
  const later = el('button', 'ks-reveal__later', '先收著'); later.type = 'button';
  inner.append(el('p', 'ks-reveal__kicker', complete ? '五 件 收 齊' : '拾 得 信 物'), art, el('h3', null, k.name), el('p', 'ks-reveal__perk', k.perk ? `✦ ${keepsakePerkText(k.perk)}` : ''), dots,
    el('p', 'ks-reveal__sum', complete ? `收齊獎勵：${def.token.name} +${ks.completeBonus}・稱號「${def.titles?.[ks.completeTitle] || ''}」` : `已收 ${count} / ${ks.list.length}・收齊得 ${ks.completeBonus} ${def.token.name}＋稱號「${def.titles?.[ks.completeTitle] || ''}」`), go, later);
  dlg.replaceChildren(rays, inner);
  // 這個活動沒有信物劇場（冬日奇譚）：故事直接在這張卡上翻開
  const last = ksStory(def, `${id}:last`); const story = complete && epilogue.has(last) ? last : ksStory(def, id);
  go.addEventListener('click', () => {
    if (!epilogue.has(story) && go.dataset.open !== '1') {
      const read = el('div', 'ks-reveal__story'); read.append(el('p', null, k.text)); if (k.story) read.append(keepsakeLines(k.story));
      dots.replaceWith(read); later.hidden = true; go.textContent = '收好'; go.dataset.open = '1'; return;
    }
    dlg.close(); void updateState(cur => events.markKeepsakeSeen(cur, def.id, id)).then(t => { state = t.state; renderBattle(); }); if (epilogue.has(story)) epilogue.play(story);
  });
  later.addEventListener('click', () => dlg.close());
  dlg.showModal(); go.focus({ preventScroll: true });
}
// ── 頁邊江湖三寶（湘 11/26）：墨點、修門、隱藏劇情；邏輯在 studio-jh.js，下卷開放（測試服立刻）才出現
const STUDIO_TEST_KEY = 'siang-collector:test-studio-open';
let studioStoryQueued = false;
function studioOpen() {
  if (IS_TEST) return true;
  try { if (navigator.webdriver) { const v = localStorage.getItem(STUDIO_TEST_KEY); if (v) return v === 'open'; } } catch {}
  const sch = events.schedule(events.EVENT_DEFS[studio.EVENT_ID], events.eventNow(state));
  return (sch.state === 'battle' || sch.state === 'shop') && studio.isOpen(events.eventNow(state));
}
const studioActive = () => events.eventDef(studio.EVENT_ID) && studioOpen();
const studioPortrait = no => { const img = el('img', 'studio-bubble__face'); img.alt = ''; loadWithFallback(img, thumbSources(CHARACTERS[no].image)); return img; };
// 底部的小對話泡泡：頭像（還沒遇見＝剪影）＋名字＋台詞，點一下或 7 秒後收起
function studioBubble(no, text, { who = null, sub = '' } = {}) {
  document.querySelector('.studio-bubble')?.remove();
  const known = Boolean(state.dex?.[no]);
  const box = el('div', `studio-bubble${known ? '' : ' is-unknown'}`); box.setAttribute('role', 'status');
  const face = el('span', 'studio-bubble__art'); face.append(studioPortrait(no));
  const body = el('div', 'studio-bubble__body'); body.append(el('small', null, `${who || (known ? CHARACTERS[no].name : '？？？')}${sub ? ` · ${sub}` : ''}`), el('p', null, text));
  box.append(face, body); box.setAttribute('popover', 'manual'); document.body.append(box);
  try { box.showPopover(); } catch {} // 討伐頁是 modal dialog（最上層），用 popover 才浮得到它上面
  const close = () => box.remove(); box.addEventListener('click', close); setTimeout(close, 7000);
}
function studioGotEgg(no) {
  const ach = no === studio.PIBAO ? '江湖怎麼都是你的傳聞？' : '江湖也有技術債';
  setTimeout(() => toast(`隱藏成就《${ach}》！收到一顆紀念蛋：${CHARACTERS[no].name}（放在「選擇蛋」裡）`), 2600);
}
function studioInk(id) {
  if (!studioActive() || state.studioJh?.ink?.[id]) return null;
  const ink = el('span', `studio-ink studio-ink--${id}`); ink.setAttribute('role', 'button'); ink.tabIndex = 0; ink.setAttribute('aria-label', '一滴墨漬');
  const tap = e => {
    e.stopPropagation(); e.preventDefault();
    void updateState(cur => studio.tapInk(cur, id)).then(t => {
      state = t.state; const r = t.result; if (!r) return;
      ink.classList.add('is-wiped'); setTimeout(() => { renderAll(); renderBattle(); }, 450);
      studioBubble(studio.PIBAO, r.egg ? `${r.rumor}\n\n${studio.PIBAO_REVEAL}` : r.rumor, { who: r.egg ? CHARACTERS[studio.PIBAO].name : '？？？', sub: `江湖傳聞 ${r.count} / ${studio.INKS.length}` });
      if (r.egg) studioGotEgg(r.egg);
    });
  };
  ink.addEventListener('click', tap); ink.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') tap(e); });
  return ink;
}
const DOOR_TILT = { fix: [-9, 0], today: [-9, 0], wood: [-2, 3], install: [-2, 3], done: [0, 3] };
function doorSvg(step, n) {
  const fixed = step === 'done'; const tilt = fixed ? 0 : [-9, -6, -3, -2][Math.min(n, 3)];
  const planks = Array.from({ length: Math.min(n, 3) }, (_, i) => `<rect x="12" y="${58 + i * 9}" width="44" height="4" rx="1" fill="#d9b680"/>`).join('');
  return `<svg viewBox="0 0 74 96" aria-hidden="true"><rect x="4" y="4" width="66" height="90" rx="3" fill="#cdb79a" stroke="#6b5240" stroke-width="2"/><g transform="rotate(${tilt} 12 90)"><rect x="12" y="10" width="${fixed ? 50 : 44}" height="82" rx="2" fill="#a77d55" stroke="#5a3b2e" stroke-width="2"/><rect x="18" y="18" width="${fixed ? 38 : 32}" height="24" fill="none" stroke="#5a3b2e" stroke-width="1.5"/>${fixed ? '<text x="37" y="35" font-size="11" text-anchor="middle" fill="#3b2a22">茶</text>' : ''}${planks}<circle cx="${fixed ? 54 : 49}" cy="52" r="2.5" fill="#e9c98a"/></g></svg>`;
}
function studioCard() {
  const today = studio.tpeDay(events.eventNow(state)); const ds = studio.doorState(state, today);
  const card = el('section', `studio-card${ds.step === 'done' ? ' is-open' : ''}`); card.dataset.studio = ds.step;
  const door = el('button', 'studio-card__door'); door.type = 'button'; door.innerHTML = doorSvg(ds.step, ds.n); door.setAttribute('aria-label', ds.step === 'done' ? '頁邊茶肆的門' : '歪掉的門');
  const info = el('div', 'studio-card__info');
  info.append(el('b', null, ds.step === 'done' ? '頁邊茶肆' : '頁邊茶肆（施工中）'));
  const pips = el('div', 'studio-pips'); pips.setAttribute('aria-label', `修門 ${ds.n} / ${studio.DOOR_DAYS} 天`);
  for (let i = 0; i < studio.DOOR_DAYS; i++) pips.append(el('i', i < ds.n || ds.step === 'done' ? 'is-on' : null, i < ds.n || ds.step === 'done' ? '✓' : String(i + 1)));
  if (ds.n || ds.step === 'done') info.append(pips); else info.append(el('small', null, '門好像還沒裝好……'));
  const label = { fix: ds.n ? '再扶一把' : '扶一把', today: '明天再來', wood: '還差一塊木料', install: '裝上門板', done: '' }[ds.step];
  if (label) { const b = el('button', `btn studio-card__act${ds.step === 'today' || ds.step === 'wood' ? ' is-off' : ''}`, label); b.type = 'button'; b.addEventListener('click', fixStudioDoor); info.append(b); }
  door.addEventListener('click', fixStudioDoor);
  const head = el('div', 'studio-card__head'); head.append(door, info);
  card.append(head);
  const inks = studio.inkCount(state);
  if (inks) { const book = el('button', 'studio-card__book', `📖 江湖傳聞 ${inks} / ${studio.INKS.length}`); book.type = 'button'; book.addEventListener('click', () => { const got = studio.INKS.filter(id => state.studioJh?.ink?.[id]); studioBubble(studio.PIBAO, got.map(id => studio.RUMORS[id]).join('\n'), { sub: `江湖傳聞 ${got.length} / ${studio.INKS.length}` }); }); card.append(book); }
  const seen = state.studioJh?.seen || {};
  if (seen.opening && !state.dex?.[studio.CHIEF]) card.append(el('p', 'studio-card__hint', studio.MERGE_HINT));
  const replays = el('div', 'studio-card__replay');
  if (seen.opening) replays.append(epilogueButton('studio:opening', '重看〈江湖開業第一日〉'));
  if (seen.merge) replays.append(epilogueButton('studio:merge', '重看〈不祥的金光〉'));
  if (replays.childElementCount) card.append(replays);
  { const ink = studioInk('door'); if (ink) card.append(ink); } // 門修好後也要留著，不然先修門的人會拿不到皮寶
  if (events.schedule(events.EVENT_DEFS[studio.EVENT_ID], events.eventNow(state)).state !== 'battle') { const ink = studioInk('stage'); if (ink) { ink.classList.add('studio-ink--late'); card.append(ink); } } // 討伐結束後關卡卡片收起來了，那滴改藏在茶肆卡
  const due = studio.storyDue(state);
  const busy = () => document.querySelector('dialog.epilogue[open], #battle-result[open]');
  if (due && !busy() && !studioStoryQueued) { studioStoryQueued = true; setTimeout(() => { if (busy()) { studioStoryQueued = false; return; } epilogue.play(`studio:${due}`); void updateState(cur => studio.markSeen(cur, due)).then(t => { state = t.state; studioStoryQueued = false; renderBattle(); }); }, 300); }
  return card;
}
async function fixStudioDoor() {
  const today = studio.tpeDay(events.eventNow(state));
  const t = await updateState(cur => studio.fixDoor(cur, today)); state = t.state;
  const r = t.result;
  if (typeof r === 'string') { studioBubble(studio.DEBAO, r); return; }
  renderAll(); renderBattle();
  studioBubble(studio.DEBAO, r.line, { who: r.egg ? CHARACTERS[studio.DEBAO].name : '？？？', sub: r.egg ? '門裝好了' : `修門 ${r.n} / ${studio.DOOR_DAYS}` });
  if (r.egg) studioGotEgg(r.egg);
}
function eventHub(def, sch, now) {
  const prog = state.events?.[def.id] || {}; const ks = def.keepsakes;
  const sec = el('section', 'battle-chapter event-hub'); sec.dataset.event = def.id; sec.dataset.group = 'event';
  const ban = el('div', 'event-banner');
  if (def.keyArt) { ban.classList.add('has-art'); ban.style.setProperty('--key-art', `url("${new URL(def.keyArt, document.baseURI).href}")`); }
  const seal = def.postmark ? el('i', 'event-banner__postmark') : el('i', 'event-banner__seal', '墨'); seal.setAttribute('aria-hidden', 'true');
  if (def.postmark) def.postmark.forEach((t, i) => { if (i) seal.append(el('br')); seal.append(t); });
  if (def.keyArtPos) ban.style.setProperty('--key-pos', def.keyArtPos);
  const time = sch.state === 'upcoming' ? `${tpeDate(sch.startMs)} 開始 · 還有 ${leftText(sch.startMs - now)}`
    : sch.state === 'battle' ? `討伐開到 ${tpeDate(sch.battleEndMs)} · 剩 ${leftText(sch.battleEndMs - now)}`
    : sch.state === 'shop' ? `討伐已結束 · ${def.shopName || '墨玉閣'}開到 ${tpeDate(sch.shopEndMs)}` : '活動已封存，已經拿到的都會留著';
  ban.append(seal, el('small', 'event-banner__kicker', `${def.code} · ${def.name}`), el('h3', 'event-banner__title', def.subtitle), el('p', 'event-banner__tag', def.tagline), el('p', 'event-banner__time', time));
  const bar = el('div', 'event-banner__bar');
  bar.append(tokenChip(def, prog.tokens || 0));
  if (ks) bar.append(el('span', 'event-chip', `信物 ${Object.keys(prog.keepsakes || {}).length} / ${ks.list.length}`));
  if (sch.state === 'battle' && def.dailyWin) { const ready = events.dailyWinReady(prog, def); const c = el('span', `event-chip event-chip--daily${ready ? '' : ' is-done'}`, ready ? `☀️ 今日首勝 +${def.dailyWin}` : '☀️ 今日首勝 ✓'); c.title = ready ? `今天第一場打贏，額外 +${def.dailyWin} ${def.token.name}` : '今天的首勝獎勵拿過了，明天再來'; bar.append(c); }
  if (sch.state === 'battle' || sch.state === 'shop') { const shop = el('button', 'text-action event-banner__shop', `${def.shopName || '墨玉閣'} ⟶`); shop.type = 'button'; shop.addEventListener('click', () => { eventView = { id: def.id, view: 'shop' }; renderBattle(); }); bar.append(shop); }
  ban.append(bar); { const ink = studioInk('banner'); if (ink) ban.append(ink); } sec.append(ban);
  if (ks && ks.list.some(k => k.art)) sec.append(keepsakeShelf(def, prog));
  if (def.id === 'nl') { sec.append(nlSnowCard()); if (nlx.lettersOpen(state)) sec.append(nlLettersCard(def)); }
  if (def.id === studio.EVENT_ID && studioOpen()) sec.append(studioCard());
  if (prog.titles?.length && def.titles) sec.append(titleRow(def, prog));
  if (sch.state !== 'battle') return sec;
  for (const ph of def.phases) {
    const p = sch.phases.find(x => x.id === ph.id);
    const h = el('h4', 'event-phase', ph.name);
    if (!p.open) h.append(el('small', null, ` · ${leftText(p.leftMs)}後開放`));
    const grid = el('div', 'battle-stages'); grid.append(...ph.stages.map(id => eventStageCard(def, id, now)));
    const cleared = ph.stages.filter(id => prog.stages?.[id]?.clears).length;
    foldable(h, grid, `event:${def.id}:${ph.id}`, { summary: `${cleared} / ${ph.stages.length}`, done: cleared === ph.stages.length, minis: p.open ? ph.stages.map(id => ({ key: events.stageKey(def.id, id), done: Boolean(prog.stages?.[id]?.clears), locked: Boolean(events.stageLock(state, def, id, now)) })) : null });
    sec.append(h, grid);
  }
  return sec;
}
// 冬日奇譚：無名雪人（湘 12/7「做」）——放冰箱聽一句、融化（隔天回來）、打完 NL-10 堆個朋友
let nlSnowLine = ''; let nlSnowHop = false;
function nlSnowCard() {
  const s = nlx.snowState(state);
  const card = el('section', `nl-snow${s.melted ? ' is-melted' : ''}${s.friend ? ' has-friend' : ''}${nlSnowHop ? ' is-hop' : ''}`); nlSnowHop = false;
  const stage = el('div', 'nl-snow__stage'); stage.setAttribute('aria-hidden', 'true');
  const img = el('img', 'nl-snow__me'); img.src = 'assets/events/nl/npc-snowman.webp'; img.alt = ''; img.loading = 'lazy'; stage.append(img);
  if (s.friend) { const f = el('img', 'nl-snow__friend'); f.src = 'assets/events/nl/npc-snowman.webp'; f.alt = ''; f.loading = 'lazy'; stage.append(f); }
  const info = el('div', 'nl-snow__info');
  // 12/22 湘回報「點放冰箱沒反應」：第一天只有一句，再點還是同一句。放過之後按鈕要變、寫清楚明天才有新的
  const total = nlx.SNOW_FRIDGE.length; const inFridge = s.fridgeToday && !s.melted;
  const say = nlSnowLine || (s.melted ? '（一攤水。明天就會回來。）' : inFridge && s.heard ? `「${nlx.SNOW_FRIDGE[s.heard - 1]}」` : s.heard ? `冰箱語錄 ${s.heard} / ${total}` : '它好像想找個涼快的地方待著。');
  info.append(el('b', null, s.name), el('p', 'nl-snow__say', say));
  if (inFridge) info.append(el('small', 'nl-snow__back', `❄ 冰箱語錄 ${s.heard} / ${total}${s.heard < total ? '，明天說新的' : '，全聽完了'}`));
  if (s.melted) info.append(el('small', 'nl-snow__back', '融化只是暫時的，明天一早它就會回來。'));
  const acts = el('div', 'nl-snow__acts');
  const act = (label, fn, off) => { const b = el('button', 'btn nl-snow__btn', label); b.type = 'button'; b.disabled = Boolean(off); b.addEventListener('click', () => void nlSnowDo(fn)); acts.append(b); };
  const fridge = cur => nlx.fridgeSnow(cur, new Date(), Math.random, say.replace(/^「|」$/g, ''));
  if (s.melted) act('等它回來', fridge, true); else if (!inFridge) act('放進冰箱', fridge); else if (s.heard > 1) act('再聽一句', fridge); else act('在冰箱裡', fridge, true);
  if (!s.melted) act('融化', nlx.meltSnow); // 融化中只留「等它回來」（湘 12/7 以為按了融化就不會回來）
  if (s.canFriend) act('堆個朋友', nlx.buildSnowFriend);
  info.append(acts); card.append(stage, info); return card;
}
async function nlSnowDo(fn) {
  const t = await updateState(cur => fn(cur)); state = t.state; const r = t.result;
  if (r) { nlSnowHop = true; nlSnowLine = `「${r.line}」`; if (r.then) setTimeout(() => { nlSnowLine = `「${r.then}」`; renderBattle(); }, 2200); }
  renderBattle();
}
// 冬夜回郵（湘 12/7「做」）：打完 NL-05 開，一天三封；回信沒有對錯，A／B 都一樣（+5 星火，第 30 封不給）
function nlLettersCard(def) {
  const prog = state.events?.nl || {}; const got = prog.letters || {}; const arrived = nlx.lettersArrived(state); const done = Object.keys(got).length;
  const card = el('section', 'nl-letters');
  const head = el('div', 'nl-letters__head'); head.append(el('b', null, '冬夜回郵'), el('small', null, `已回 ${done} / ${nlx.LETTERS.length}${arrived < nlx.LETTERS.length ? ` · 明天再來 ${Math.min(nlx.LETTERS_PER_DAY, nlx.LETTERS.length - arrived)} 封` : ''}`));
  card.append(head, el('p', 'nl-letters__note', '地下第零層沒回過的信。怎麼回都可以，沒有標準答案。'));
  const grid = el('div', 'nl-letters__grid');
  for (const l of nlx.LETTERS) {
    const on = l.no <= arrived; const b = el('button', `nl-letter${got[l.no] ? ' is-done' : on ? ' is-new' : ' is-off'}`); b.type = 'button'; b.disabled = !on;
    b.append(el('span', 'nl-letter__no', String(l.no).padStart(3, '0')), el('small', null, on ? l.title : '　'));
    b.setAttribute('aria-label', on ? `第 ${l.no} 封：${l.title}${got[l.no] ? '（已回）' : ''}` : `第 ${l.no} 封，還沒寄到`);
    if (on) b.addEventListener('click', () => openNlLetter(def, l.no)); grid.append(b);
  }
  card.append(grid); return card;
}
function openNlLetter(def, no) {
  const l = nlx.LETTERS.find(x => x.no === no); if (!l) return;
  let dlg = $('nl-letter-dialog'); if (!dlg) { dlg = el('dialog', 'nl-letter-dlg'); dlg.id = 'nl-letter-dialog'; document.body.append(dlg); dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); }); }
  const render = (res) => {
    const pick = state.events?.nl?.letters?.[no];
    const box = el('div', 'nl-letter-dlg__in');
    box.append(el('p', 'nl-letter-dlg__kicker', `LETTER ${String(no).padStart(3, '0')}`), el('h3', null, l.title), el('p', 'nl-letter-dlg__text', l.text));
    if (pick) {
      box.append(el('p', 'nl-letter-dlg__mine', `你的回信：${l[pick]}`), el('p', 'nl-letter-dlg__echo', l.echo));
      if (res?.tokens) box.append(el('p', 'nl-letter-dlg__gain', `✦ ${def.token.name} +${res.tokens}`));
      if (res?.energy) box.append(el('p', 'nl-letter-dlg__gain', `能量 +${res.energy}（冬日小舖已關，星火直接換成能量）`));
      if (l.forYou && res) box.append(el('p', 'nl-letter-dlg__gain', '✦ 一顆星火亮了起來。'));
    } else {
      for (const k of ['a', 'b']) { const b = el('button', 'btn nl-letter-dlg__pick', l[k]); b.type = 'button'; b.addEventListener('click', async () => { const t = await updateState(cur => nlx.replyLetter(cur, no, k)); state = t.state; render(t.result); renderBattle(); }); box.append(b); }
    }
    const close = el('button', 'text-action nl-letter-dlg__close', pick ? '收好' : '先放著'); close.type = 'button'; close.addEventListener('click', () => dlg.close()); box.append(close);
    dlg.replaceChildren(box);
  };
  render(null); if (!dlg.open) dlg.showModal();
}
function eventShop(def, now) {
  const prog = state.events?.[def.id] || {};
  const sec = el('section', 'battle-chapter event-shop');
  const back = el('button', 'text-action', '⟵ 回關卡列表'); back.type = 'button'; back.addEventListener('click', () => { eventView = null; renderBattle(); });
  const head = el('div', 'event-shop__head'); head.append(el('h3', 'egg-choices__heading', def.shopName || '墨玉閣'), tokenChip(def, prog.tokens || 0));
  { const ink = studioInk('shop'); if (ink) head.append(ink); }
  const list = el('div', 'event-shop__list');
  list.append(...events.shopList(state, def, now).map(item => {
    const row = el('div', `event-shop__item${item.soldOut ? ' is-sold' : ''}`);
    const txt = el('div'); txt.append(el('b', null, item.name), el('small', null, `${item.cost} ${def.token.name}${item.limit ? ` · 已換 ${item.bought} / ${item.limit}` : ''}`));
    const btn = el('button', 'btn', item.soldOut ? '換完了' : item.ready ? '兌換' : `差 ${item.short}`); btn.type = 'button'; btn.disabled = !item.ready;
    btn.addEventListener('click', () => void buyEventItem(def.id, item.id));
    row.append(txt, btn); return row;
  }));
  const status = el('p', 'cloud-status'); status.id = 'event-shop-status'; status.setAttribute('role', 'status');
  if (def.poolArt) {
    // 討伐結束後 phase.open 會變 false，但墨痕蛋池還有下卷居民：改看「下卷開過了沒」（湘 12/8）
    const sch = events.schedule(def, now); const ended = sch.state === 'shop' || sch.state === 'archived';
    const down = ended || sch.phases?.find(x => x.id === 'down')?.open;
    const img = el('img', 'event-shop__pool'); img.alt = ended ? '墨痕蛋卡池：上、下卷居民' : down ? '下卷卡池：游未遲、徐汀云、程不言、林晏洄' : '上卷卡池：杜今朝、聞止水、簡牧陽'; img.loading = 'lazy'; img.src = down ? def.poolArt.down : def.poolArt.up;
    const fig = el('figure', 'event-shop__banner'); fig.append(img, el('figcaption', null, ended ? '墨痕蛋 · 含上、下卷居民' : down ? '墨痕蛋 · 下卷居民加入卡池' : '墨痕蛋 · 上卷卡池（下卷居民 11/29 12:00 加入）'));
    sec.append(back, head, fig, list, status); return sec;
  }
  sec.append(back, head, list, status); return sec;
}
async function buyEventItem(eventId, itemId) {
  const t = await updateState(c => { return events.buy(c, events.eventDef(eventId), itemId, events.eventNow(c)); });
  state = t.state; renderAll(); renderBattle();
  const msg = typeof t.result === 'string' ? t.result : t.result.result.egg ? `換到了「${t.result.item.name}」！蛋放在「選擇蛋」裡。` : t.result.result.theme ? `換到了「${t.result.item.name}」！到選單的「主題配色」就能換上。` : `換到了「${t.result.item.name}」！`;
  const box = $('event-shop-status'); if (box) box.textContent = msg;
}
// 小湘出勤狀態：不用點進關卡就能看誰可以出戰、誰在休息（還要多久）、誰出門了；收合狀態記在這台裝置
const ROSTER_KEY = 'siang-collector:battle-roster:v1';
let rosterOpen = (() => { try { return localStorage.getItem(ROSTER_KEY) === 'open'; } catch { return false; } })();
const shortLeft = ms => { if (ms < 60e3) return `${Math.max(1, Math.ceil(ms / 1e3))} 秒`; const m = Math.max(1, Math.ceil(ms / 60e3)); return m >= 60 ? (m % 60 ? `${Math.floor(m / 60)} 時 ${m % 60} 分` : `${m / 60} 小時`) : `${m} 分`; };
// 關卡卡片上的「討伐中」標記（湘 11/21：不用點進去就知道這關已經有隊伍在打）
function stageFight(btn, info, id) {
  const now = Date.now(); const list = (state.battle?.active || []).filter(a => a.enemy === id);
  if (!list.length) return;
  const going = list.filter(a => Date.parse(a.until) > now);
  const box = document.createElement('div'); box.className = 'battle-stage-card__fight';
  const tag = document.createElement('em');
  if (going.length < list.length) { box.classList.add('is-back'); tag.textContent = '📜 戰報待收'; box.append(tag); }
  else {
    tag.textContent = `⚔ ${list.length > 1 ? `${list.length} 隊` : ''}討伐中`;
    box.append(tag, Object.assign(document.createElement('small'), { textContent: `還要 ${shortLeft(Math.min(...going.map(a => Date.parse(a.until))) - now)}` }));
  }
  btn.classList.add('is-fighting'); info.querySelector('b').after(box);
}
function siangRoster() {
  const list = siangStatuses(state, Date.now()); const n = statusCounts(list);
  const sec = document.createElement('section'); sec.className = `siang-roster${rosterOpen ? ' is-open' : ''}`; sec.id = 'siang-roster';
  const head = document.createElement('button'); head.type = 'button'; head.className = 'siang-roster__head'; head.setAttribute('aria-expanded', String(rosterOpen));
  const title = el('b', null, '小湘出勤狀態');
  const sum = el('span', 'siang-roster__sum');
  sum.append(el('em', 'is-ready', `可出戰 ${n.ready}`), el('em', 'is-rest', `休息 ${n.rest}`), el('em', 'is-busy', `忙碌 ${n.busy}`));
  head.append(title, el('i', 'siang-roster__caret', rosterOpen ? '收起 ▾' : '展開 ▸'), sum);
  head.addEventListener('click', () => { rosterOpen = !rosterOpen; try { localStorage.setItem(ROSTER_KEY, rosterOpen ? 'open' : 'closed'); } catch {} $('siang-roster').replaceWith(siangRoster()); if (rosterOpen) revealBelow($('siang-roster').querySelector('.siang-roster__head')?.nextElementSibling, $('siang-roster')); });
  sec.append(head);
  if (!rosterOpen) return sec;
  const body = document.createElement('div'); body.className = 'siang-roster__body';
  const groups = [['ready', '可出戰', '點進關卡就能派她們'], ['rest', '休息中', '打完要休息 1 小時'], ['busy', '忙碌中', '出門、討伐或調配中']];
  for (const [kind, label, hint] of groups) {
    const items = list.filter(s => s.kind === kind); if (!items.length) continue;
    const h = el('h4', 'siang-roster__group'); h.append(el('span', null, `${label} ${items.length}`), el('small', null, hint));
    body.append(h);
    // 同一個狀態裡再依系列分組（湘 11/22），組內維持原本的排序（可出戰照戰力、其他照誰先回來）
    for (const sid of Object.keys(SERIES)) {
      const part = items.filter(s => CHARACTERS[s.no].series === sid); if (!part.length) continue;
      body.append(el('p', 'siang-roster__series', `${SERIES[sid].name} · ${part.length}`), rosterGrid(part));
    }
  }
  if (!list.length) body.append(el('p', 'residents-intro', '還沒有小湘，先去孵蛋吧。'));
  sec.append(body); return sec;
}
function rosterGrid(items) {
    const grid = document.createElement('div'); grid.className = 'siang-roster__grid';
    grid.append(...items.map(s => {
      const tile = document.createElement('div'); tile.className = `siang-roster__tile is-${s.kind}`; tile.dataset.siang = s.no;
      const name = CHARACTERS[s.no].name.replace(/小湘.*/, '') || CHARACTERS[s.no].name;
      // 第二行是狀態，休息／忙碌有倒數就再多一行時間（360px 寬也不會擠出格子）
      tile.append(siangImg(s.no, '', false, true), el('span', 'siang-roster__name', name), el('small', 'siang-roster__state', s.kind === 'ready' ? `戰力 ${s.power}` : s.kind === 'rest' ? `還要 ${shortLeft(s.left)}` : s.label));
      if (s.kind === 'busy' && s.left) tile.append(el('small', 'siang-roster__state', shortLeft(s.left)));
      return tile;
    }));
    return grid;
}
// 討伐場景：章節的 bg 剛好是出門地點（conv 便利商店、mountain 山上）時，借用那張地點背景；沒有圖的章節維持原樣
// 注意：CSS 變數裡的 url() 會以 css/ 資料夾為起點解析，所以要給完整網址
function placeUrl(key) { return new URL(`assets/places/${key}.webp`, document.baseURI).href; } // function：renderAll 可能在這行之前就跑
// 章節自己有 scene 圖就用它（第 3 章玩具星球），不然借用同名的出門地點圖（第 1 章便利商店、第 2 章山上）
function sceneOf(ch, size = (path) => path) { return ch?.scene ? new URL(size(ch.scene), document.baseURI).href : ch && PLACES[ch.bg] ? placeUrl(ch.bg) : null; } // 章節橫幅傳 smallArt，關卡和劇場用原圖
function mainTheaterOn() { return IS_TEST || stories.now?.MAIN_THEATER_LIVE; } // 主線小劇場（MAIN_THEATER_LIVE 關掉就只剩測試服）
function chapterScene(id) { return sceneOf(battle.CHAPTERS.find(c => c.stages.includes(id))); }
const BOOST_STYLE = 'c'; // 選隊加成樣式（湘 11/28）：a 角落金牌、b 下方小標、c 分區＋金牌
// 選隊排序（玩家 11/29：想依系列或戰力排），記在這台裝置上；頭像下面寫短名字
const PICK_KEY = 'siang-collector:battle-pick:v1';
const PICK_SORTS = [['boost', '推薦'], ['series', '系列'], ['power', '戰力'], ['bond', '羈絆']];
function readPickSort() { try { const v = JSON.parse(localStorage.getItem(PICK_KEY) || '{}').sort; return PICK_SORTS.some(([k]) => k === v) ? v : 'boost'; } catch { return 'boost'; } }
// 選隊格子的短名字（湘 11/29）：摯友小湘（把拔ver）→把拔、墨衣護衛・聞止水→聞止水、小湘 × 律師ㄊㄧ→律師ㄊㄧ
// 12/22 健檢 E3（湘選做）：「紅絲帶・小湘」以前只剩「小湘」，19 位長得一樣 → 後半是小湘的改寫前半段
function pickName(no) {
  const n = CHARACTERS[no].name; const ver = n.match(/（(.+?)\s*ver）/i); if (ver) return ver[1];
  let x = n.includes(' × ') ? n.split(' × ').pop() : n;
  if (x.includes('・')) { const [a, ...rest] = x.split('・'); const who = rest.join('・'); x = a.includes('小湘') || who.startsWith('小湘') ? a : who; }
  return x.replace(/小湘.*/, '') || x;
}
// 名單裡短名字一樣的（程不言有冬日、生肖、深海…），名字下面加一行小字：異世寫系列，創始系列或系列也一樣的寫稱呼（奉公守法、靈猴／迎福）
function pickTags(nos) {
  const same = {}; for (const no of nos) (same[pickName(no)] ||= []).push(no);
  const tags = {};
  for (const [name, list] of Object.entries(same)) {
    if (list.length < 2) continue;
    const series = list.map(no => worldOf(CHARACTERS[no]) === 'origin' ? '' : SERIES[CHARACTERS[no].series]?.short || '');
    const title = no => CHARACTERS[no].name.replace(/（.*）/, '').split('・').map(t => t.replace(/小湘$/, '')).filter(t => t && t !== name).join('・') || noLabel(no);
    list.forEach((no, i) => { tags[no] = series[i] && series.filter(s => s === series[i]).length === 1 ? series[i] : title(no); });
  }
  return tags;
}
function renderPickBar(bar, rerender) {
  const cur = readPickSort();
  const seg = el('div', 'train-groups__seg pick-bar__seg'); seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', '排序方式');
  for (const [k, t] of PICK_SORTS) { const btn = el('button', null, t); btn.type = 'button'; btn.dataset.pick = k; btn.setAttribute('aria-pressed', String(cur === k));
    btn.addEventListener('click', () => { try { localStorage.setItem(PICK_KEY, JSON.stringify({ sort: k })); } catch {} rerender(); }); seg.append(btn); }
  bar.replaceChildren(el('span', 'pick-bar__label', '排序'), seg);
  return cur;
}
// 羈絆小隊（湘 12/14 選 A）：選隊排序多一顆「羈絆」，列出已收藏合照的羈絆，成員有空就一鍵選好；不改數值、不加隊伍數
function renderBondTeams(on, id, e, grid) {
  let host = $('battle-bond-teams');
  if (!host) { host = el('div', 'battle-bond-teams'); host.id = 'battle-bond-teams'; grid.before(host); }
  host.hidden = !on; if (!on) { host.replaceChildren(); return; }
  const known = state.teamBonds?.unlocked || {}; const tags = pickTags(Object.keys(CHARACTERS).filter(no => state.dex[no]));
  const free = new Set(battle.available(state, Date.now(), allBusy()).filter(no => no !== e.sealed));
  const list = TEAM_BONDS.filter(b => known[b.id] && b.nos.every(no => state.dex[no])).map(b => ({ b, away: b.nos.filter(no => !free.has(no)) }))
    .sort((x, y) => x.away.length - y.away.length || (y.b.power + y.b.speed) - (x.b.power + x.b.speed));
  if (!list.length) { host.replaceChildren(el('p', 'team-glance__empty', '還沒收藏羈絆合照。到「圖鑑」→「羈絆合照」看線索，讓三位 Lv.5 一起出發就能收藏，收藏後會出現在這裡一鍵組隊。')); return; }
  const row = ({ b, away }) => {
    const r = el('article', 'team-glance__row'); r.dataset.bondTeam = b.id;
    const picked = b.nos.every(no => battlePicked.includes(no));
    const head = el('div', 'team-glance__head'); head.append(el('b', null, `♡ ${b.name}`), el('small', away.length ? 'is-away' : 'is-ok', away.length ? `${away.length} 位休息或忙碌` : picked ? '已選好' : '都可以出發'));
    const faces = el('div', 'team-glance__faces');
    faces.append(...b.nos.map(no => { const f = el('span', `team-glance__face is-max${free.has(no) ? '' : ' is-away'}`); f.append(siangImg(no), el('small', null, tags[no] ? `${pickName(no)}・${tags[no]}` : pickName(no))); return f; }));
    if (b.nos.length < 3) { const f = el('span', 'team-glance__face is-any'); f.append(el('b', null, '＋'), el('small', null, '任一位')); faces.append(f); }
    const fc = !away.length && b.nos.length >= 3 ? battle.forecast(state, b.nos, id) : null;
    r.append(head, faces, el('p', 'team-glance__bond is-bond', `${effectText(b)}${fc ? ` · 這一關戰力 ${Math.round(fc.total)} vs ${e.power}` : ''}`));
    const btn = el('button', 'btn btn--quiet team-preset__btn is-main', picked ? '已選這一隊' : b.nos.length < 3 ? '選這兩位' : '選用這一隊'); btn.type = 'button';
    btn.disabled = Boolean(away.length) || picked;
    btn.addEventListener('click', () => { battlePicked = [...b.nos]; if (b.nos.length < 3) toast('再從下面選一位，就能一起出發。'); renderBattleStage(); });
    const act = el('div', 'team-preset__actions'); act.append(btn); r.append(act);
    return r;
  };
  const ready = list.filter(x => !x.away.length), rest = list.filter(x => x.away.length);
  const box = el('div', 'team-glance battle-bond-teams__box');
  box.append(el('p', 'team-glance__empty', `已收藏的羈絆 ${list.length} 組${ready.length ? `，${ready.length} 組現在可以出發` : '，現在都有人休息或忙碌'}。`), ...ready.map(row));
  if (rest.length) { const more = el('details', 'battle-bond-teams__more'); more.append(el('summary', null, `有人休息或忙碌 · ${rest.length} 組`), ...rest.map(row)); box.append(more); }
  host.replaceChildren(box);
}
let stageState = null; // 關卡畫面是照哪一份存檔畫的：存檔換了，選人時就整頁重畫
const sameStage = (t) => { if (state === stageState) stageState = t.state; state = t.state; }; // 只多記一筆「看過劇情」的存檔：關卡畫面沒有東西會變，不用重畫
function renderBattleStage() {
  const id = battleEnemy; const e = battle.enemyFor(state, id);
  if (!e) { battleEnemy = null; renderBattle(); return; }
  const st = e.wild ? null : e.event ? state.events?.[e.event]?.stages?.[e.eventStage] : e.side ? side.stageProgress(state, e.side, e.sideStage) : state.battle.stages[id];
  const bigArt = enemyArt(id, 'is-big'); const scene = e.wild ? null : e.event || e.side ? eventScene(e) : chapterScene(id);
  if (scene) { bigArt.classList.add('has-scene'); bigArt.style.setProperty('--scene', `url("${scene}")`); }
  $('battle-enemy-art').replaceChildren(bigArt);
  $('battle-enemy-stage').textContent = e.wild ? e.stage : `${e.stage}${e.boss ? ' · BOSS' : ''}${e.floor ? ` · 書架第 ${e.floor} 層` : ''}`;
  $('battle-enemy-name').textContent = e.name;
  const fs = e.floor && gugu.guguStarsOn() ? gugu.floorStars(state, e.floor) : null; // 咕咕書架：顯示這一層自己的最高星
  $('battle-enemy-meta').textContent = `戰力 ${e.power} · 怕：${e.weak.map(sr => SERIES[sr]?.short).join('、')}系列${fs !== null ? (fs ? ` · 這層最高 ${'★'.repeat(fs)}${'☆'.repeat(3 - fs)}` : '') : st?.tries ? ` · 最高 ${st.best} 分（${'★'.repeat(st.stars)}${'☆'.repeat(3 - st.stars)}）` : ''}`;
  $('battle-story').hidden = !e.story; if (e.story) setParas($('battle-story'), e.side ? [`${e.code}《${e.title}》`, e.story.before, ...(st?.clears ? ['── 打完後 ──', e.story.after] : [])].join('\n') : e.event && st?.clears ? [e.story.before, '── 打完後 ──', e.story.after, e.story.ending && (['mo-05', 'nl-05'].includes(e.eventStage) ? '── 上卷結尾 ──' : '── 尾聲 ──'), e.story.ending].filter(Boolean).join('\n') : e.story.before); // 異世活動：通關後在關卡頁可以重看整段
  if (e.story && e.event) { // 劇情劇場：開打前隨時看；打完後要先通關
    const row = el('div', 'battle-story__play'); const base = `${e.event}:${e.eventStage}`;
    if (epilogue.has(`${base}:before`)) row.append(epilogueButton(`${base}:before`, '▶ 看開打前劇情'));
    if (st?.clears && epilogue.has(`${base}:after`)) row.append(epilogueButton(`${base}:after`, '▶ 重看打完後'));
    if (row.children.length) $('battle-story').prepend(row);
    // 湘 11/25：第一次點進這一關就自動播開打前；看過記在 state.events[id].story['mo-01:before']，之後只用按鈕重看
    const seenKey = `${e.eventStage}:before`;
    if (epilogue.has(`${base}:before`) && !state.events?.[e.event]?.story?.[seenKey] && !document.querySelector('dialog.epilogue[open]')) {
      epilogue.play(`${base}:before`);
      void updateState(cur => { events.progressOf(cur, e.event).story[seenKey] ||= new Date().toISOString(); }).then(sameStage);
    }
  }
  if (e.story && e.side) { // 系列支線（皮寶 11/27 劇本）：第一次點進這關自動播開打前，看過記在 state.side.seen
    const row = el('div', 'battle-story__play'); const base = `side:${e.side}:${e.sideStage}`;
    if (epilogue.has(`${base}:before`)) row.append(epilogueButton(`${base}:before`, '▶ 看開打前劇情'));
    if (st?.clears && epilogue.has(`${base}:after`)) row.append(epilogueButton(`${base}:after`, '▶ 重看打完後'));
    if (row.children.length) $('battle-story').prepend(row);
    if (epilogue.has(`${base}:before`) && !state.side?.seen?.[`${e.sideStage}:before`] && !document.querySelector('dialog.epilogue[open]')) {
      epilogue.play(`${base}:before`);
      void updateState(cur => { side.ensureSide(cur).seen[`${e.sideStage}:before`] ||= new Date().toISOString(); }).then(sameStage);
    }
  }
  const mainBase = mainTheaterOn() && !e.wild && !e.event && !e.side && !e.extra ? `main:${id}` : null; // 主線小劇場（湘 12/8）：每關開打前＋打完後
  if (mainBase && epilogue.has(`${mainBase}:before`)) {
    const row = el('div', 'battle-story__play');
    row.append(epilogueButton(`${mainBase}:before`, '▶ 看開打前劇情'));
    if (st?.clears && epilogue.has(`${mainBase}:after`)) row.append(epilogueButton(`${mainBase}:after`, '▶ 重看打完後'));
    if (st?.clears && e.boss && epilogue.has(id)) row.append(epilogueButton(id, '▶ 重看尾聲劇場')); // Boss：打完後＝章節尾聲（湘 12/9：第四章找不到後日談）
    if (st?.clears && e.boss) row.append(...afterStoryButtons(id)); // 後日談、小湘的口袋
    $('battle-story').replaceChildren(row); $('battle-story').hidden = false; // Boss 開場長文改用劇場看
    if (!state.battle.story?.[`${mainBase}:before`] && !document.querySelector('dialog.epilogue[open]')) { // 第一次點進這關自動播，看過記在 battle.story['main:<關>:before']
      epilogue.play(`${mainBase}:before`);
      void updateState(cur => { cur.battle.story ||= {}; cur.battle.story[`${mainBase}:before`] ||= new Date().toISOString(); }).then(sameStage);
    }
  }
  { // 湘 11/28：點進關卡也能直接收這一關的戰報（不用回最上面找）
    const mine = (state.battle.active || []).filter(a => a.enemy === id); const now0 = Date.now();
    const box = $('battle-stage-trips'); box.hidden = !mine.length;
    box.replaceChildren(...mine.sort((a, b2) => Number(battle.isBack(b2, now0)) - Number(battle.isBack(a, now0))).map(a => battleTripRow(a, now0)));
  }
  $('battle-enemy-intro').textContent = e.intro;
  $('battle-gift-hint').hidden = Boolean(e.wild || e.event || (e.side && !e.skill && !e.sealed));
  if (e.side && e.sealed) $('battle-gift-hint').textContent = `⛓ 天候缺席：${CHARACTERS[e.sealed]?.name || ''}已被收藏家封存，這一章不能出戰。打贏就能把她救回來。`;
  if ((e.side || e.event) && e.skill) { const k = side.SKILL_INFO[e.skill]; $('battle-gift-hint').textContent = `${e.side && e.sealed ? `⛓ 天候缺席：${CHARACTERS[e.sealed]?.name || ''}這一章不能出戰，打贏就能救回來。\n` : ''}⚔️ ${e.side === 'island' ? '將軍' : '敵人'}技能「${k.name}」：${k.text}。破解：${k.counter}`; }
  document.getElementById('gugu-tower')?.remove();
  if (e.floor) { // 咕咕（湘 11/28 A＋B）：書架層數＋禁書
    const ms = gugu.nextMilestone(state); const top = gugu.shelfCleared(state) >= gugu.SHELF.max;
    if (gugu.guguStarsOn()) { renderGuguStarTower(e.floor); const fs2 = gugu.floorStars(state, e.floor); const nr = gugu.nextStarReward(state); const again = e.floor <= gugu.shelfCleared(state);
      $('battle-gift-hint').textContent = `📚 ${again ? `重刷第 ${e.floor} 層：${fs2 >= 3 ? '已經三星了，' : `目前 ${fs2} 星，打到更多星就會記下來，`}不會往上爬。` : `打贏就爬上第 ${e.floor} 層。`}三星要戰力達對手 ${gugu.SHELF.three} 倍。${!again && ms ? `第 ${ms.floor} 層里程碑：${gugu.milestoneText(ms)}。` : ''}\n⭐ 書架星星 ${gugu.totalStars(state)} / ${gugu.MAX_STARS}${nr ? `：滿 ${nr.at} 顆送${gugu.starRewardText(nr)}` : '：全部拿到了！'}\n📜 禁書 ${gugu.pagesOwned(state).length} / ${gugu.GUGU_PAGES.length}：打贏有機會掉一頁，連續 4 場沒掉第 5 場一定掉。`;
    } else {
    renderGuguTower(e.floor, top); // 湘 12/1 選 A：書架塔
    $('battle-gift-hint').textContent = `📚 ${top ? `已經爬到最頂層（第 ${gugu.SHELF.max} 層）了！` : `打贏就爬上第 ${e.floor} 層，咕咕會變強，獎勵也變多。`}${ms ? `第 ${ms.floor} 層里程碑：${gugu.milestoneText(ms)}。` : ''}\n📜 禁書 ${gugu.pagesOwned(state).length} / ${gugu.GUGU_PAGES.length}：打贏有機會掉一頁，連續 4 場沒掉第 5 場一定掉。`; }
  } else if (!e.wild && !e.event && !e.side) {
    $('battle-gift-hint').textContent = (st?.stars || 0) >= 3 ? `⭐ 已經三星了！之後每次再打到三星 +${battle.STAR_BONUS.fossils} 化石` : `🎁 第一次打到三星，收下戰報時自動送：${battle.starGiftText({ ...battle.STAR_GIFT, ingredients: [] })}、本章食材 1 份`;
    // 第五章：敵人技能＋信物（湘 12/11）
    const k = e.skill && side.SKILL_INFO[e.skill]; const ks = e.keepsake && battle.WORKDAY_KEEPSAKES.find(x => x.id === e.keepsake);
    if (k) $('battle-gift-hint').textContent += `\n⚔️ 敵人技能「${k.name}」：${k.text}。破解：${k.counter}${e.first ? '。第一次打贏以後就沒有了' : ''}`;
    if (ks) { const got = state.battle?.keepsakes?.[ks.id]; const n = battle.workdayKeepsakes(state).length; $('battle-gift-hint').textContent += `\n${ks.emoji} 信物「${ks.name}」${got ? `已收下：${ks.tag}｜${ks.text}` : '：第一次打贏就拿到'}（${n} / ${battle.WORKDAY_KEEPSAKES.length}，收齊送${CHARACTERS[battle.WORKDAY_RESIDENT]?.name || '主線限定居民'}）`; }
  }
  const busy = allBusy(); const now = Date.now();
  const owned = Object.keys(CHARACTERS).filter(no => state.dex[no]); const tags = pickTags(owned);
  if (e.sealed) battlePicked = battlePicked.filter(no => no !== e.sealed); // 天候缺席：封存的那位不能選
  const sealedCell = e.sealed && owned.includes(e.sealed); if (sealedCell) owned.splice(owned.indexOf(e.sealed), 1); // 封存的那位放最前面、灰階＋鎖鏈
  // 可以出戰的排前面（照戰力），休息、忙碌的放後面，進關卡就能直接挑還在家的
  const offRank = no => busy.has(no) ? 2 : battle.restLeft(state, no, now) > 0 ? 1 : 0;
  // 湘 11/28：同樣能出戰的，這一關有加成的排前面（加成高的先），再照戰力
  const boosts = Object.fromEntries(owned.map(no => [no, battle.stageBoosts(state, no, id)]));
  owned.sort((a, b2) => offRank(a) - offRank(b2) || boosts[b2].score - boosts[a].score || boosts[b2].token - boosts[a].token || battle.siangPower(state, b2).power - battle.siangPower(state, a).power);
  const boostHead = (t, cls) => Object.assign(el('p', `battle-siangs__head ${cls}`, t), { ariaHidden: 'true' });
  const sort = renderPickBar($('battle-pick-bar'), renderBattleStage);
  const grid = $('battle-siangs');
  grid.classList.remove('boost-a', 'boost-b', 'boost-c'); grid.classList.add(`boost-${BOOST_STYLE}`);
  if (sort === 'power') { // 依戰力：能出戰的照戰力，休息／忙碌的放後面
    owned.sort((a, b2) => offRank(a) - offRank(b2) || battle.siangPower(state, b2).power - battle.siangPower(state, a).power);
    grid.replaceChildren(...owned.map(siangCell));
  } else if (sort === 'series') { // 依系列：系列小標題，組內維持推薦順序（能出戰→加成→戰力）
    const order = [...Object.keys(SERIES), ''];
    const sid = no => SERIES[CHARACTERS[no].series] ? CHARACTERS[no].series : '';
    grid.replaceChildren(...order.flatMap(sr => { const items = owned.filter(no => sid(no) === sr); if (!items.length) return [];
      return [boostHead(`${sr ? SERIES[sr].name : '其他'} · ${items.length}`, 'is-series'), ...items.map(siangCell)]; }));
  } else {
    const firstPlain = owned.findIndex(no => offRank(no) > 0 || !boosts[no].tags.length);
    grid.replaceChildren(...owned.flatMap((no, i) => {
      const heads = [];
      if (i === 0 && boosts[no].tags.length && offRank(no) === 0) heads.push(boostHead('✦ 這一關有加成', 'is-boost'));
      if (i === firstPlain && i > 0) heads.push(boostHead('其他居民', 'is-plain'));
      return [...heads, siangCell(no)];
    }));
  }
  if (sealedCell) grid.prepend(siangCell(e.sealed));
  void drawRest([...grid.querySelectorAll('.errand-siang')]);
  function siangCell(no) {
    const p = battle.siangPower(state, no); const rest = battle.restLeft(state, no, now); const sealed = e.sealed === no; const off = busy.has(no) || rest > 0 || sealed;
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = `errand-siang${sealed ? ' is-sealed' : ''}`; btn.dataset.siang = no; btn.disabled = off;
    btn.setAttribute('aria-pressed', String(battlePicked.includes(no)));
    btn.append(siangImg(no, '', false, true), el('b', 'errand-siang__name', pickName(no)), ...(tags[no] ? [el('small', 'errand-siang__who', tags[no])] : []), Object.assign(document.createElement('span'), { textContent: sealed ? '⛓ 已封存' : off ? (rest > 0 ? `休息 ${battle.fmtMinutes(rest)}` : '忙碌中') : `戰力 ${p.power}` }));
    const bo = boosts[no] || battle.stageBoosts(state, no, id);
    if (bo.tags.length) { // 這一關的加成：角落小牌（總加成）＋格子下面一排小標
      btn.classList.add('has-boost'); btn.title = bo.tags.map(t => t.t).join('\n');
      btn.append(el('b', 'errand-siang__boost', bo.pct ? `+${bo.pct}%${e.first && bo.tags.some(t => t.k === 'counter') ? ' 破解' : ''}` : bo.tags[0].s)); // 主線 Boss 第一次的規則：能破解的那位直接寫出來
      btn.append(el('small', 'errand-siang__tags', bo.tags.map(t => t.s).join('・')));
    }
    const meal = state.kitchen?.buffs?.[no]; // 吃過料理、下一場有加成
    if (meal) btn.append(Object.assign(document.createElement('em'), { className: 'errand-siang__food', textContent: kitchen.buffShort(meal) }));
    btn.addEventListener('click', () => {
      battlePicked = battlePicked.includes(no) ? battlePicked.filter(x => x !== no) : [...battlePicked, no].slice(-battle.TEAM_MAX);
      repaint();
    });
    return btn;
  }
  const free = battle.available(state, now, busy);
  // 點居民只換選取、預估和按鈕；存檔變了、有人休息好或出門了、過了一分鐘（休息倒數），才整頁重排
  stageState = state; const stillFresh = () => { const t = Date.now(); return state === stageState && Math.floor(t / 60e3) === Math.floor(now / 60e3) && battle.available(state, t, allBusy()).join() === free.join(); };
  const repaint = () => { if (stillFresh()) paintPicked(); else renderBattleStage(); };
  const teamCtx = {state,free,compare:()=>battle.compareTeamsInSteps(state,id,free),
    onChoose:nos=>{ const currentFree=battle.available(state,Date.now(),allBusy());if(nos.some(n=>!currentFree.includes(n))){toast('有人正在忙或休息，請重新選隊。');return;}battlePicked=[...nos];repaint(); },
    onSave:async(slot,nos,name)=>{const t=await updateState(current=>savePreset(current,slot,nos,name));state=t.state;toast(t.result?'隊伍已儲存':'請選三位已收集的小湘');renderBattleStage();},
    onDelete:async slot=>{state=(await updateState(current=>{ensureTeamBonds(current).presets[slot]=null;})).state;renderBattleStage();}
  };
  teamUI.now.renderTeamTools($('team-tools'), teamCtx);
  $('team-presets-glance').hidden = true; // 關卡裡改顯示在選小湘下面，上面那份收起來
  const glance = el('div', 'team-glance-stage'); $('team-tools').prepend(glance);
  paintPicked();
  function paintPicked() {
    for (const cell of grid.querySelectorAll('.errand-siang')) { const on = String(battlePicked.includes(cell.dataset.siang)); if (cell.getAttribute('aria-pressed') !== on) cell.setAttribute('aria-pressed', on); }
    renderBondTeams(sort === 'bond', id, e, grid);
    renderPresetGlance(glance, { ...teamCtx, picked: [...battlePicked] });
    const fc = battlePicked.length ? battle.forecast(state, battlePicked, id) : null;
    $('battle-forecast').innerHTML = '';
    if (fc) {
      const bonus = [fc.weakHit && '剋制 +30%', fc.sameSeries && '同系列 +15%', !fc.bond && fc.heroParty && '勇者小隊 +50%', fc.bond && (fc.bond.id==='general'||state.teamBonds?.unlocked[fc.bond.id] ? effectText(fc.bond) : '未知的 LV5 默契'), fc.food && `🍳 ${CHARACTERS[fc.food.no].name}的料理：${kitchen.buffText(fc.food)}${fc.foodPower ? `（+${fc.foodPower}）` : ''}`, fc.keepsakes?.list.length && `信物 +${Math.round(fc.keepsakes.power * 100)}%（${fc.keepsakes.list.map(k => k.name).join('、')}）`, fc.sideBonus?.n && `🏝️ 主場 +${Math.round(fc.sideBonus.power * 100)}%`, fc.plain?.n && `🍚 平凡 ${fc.plain.n} 位 +${Math.round(fc.plain.per * 100)}%`, fc.titlePower && `🎖️ 稱號 +${Math.round(fc.titlePower * 100)}%`, fc.sideSkill && e.skill && sideSkillShort(e.skill, fc.sideSkill)].filter(Boolean).join(' · ');
      $('battle-forecast').innerHTML = `<b></b><span></span>`;
      $('battle-forecast').querySelector('b').textContent = `隊伍戰力 ${fc.total} vs ${e.power} · ${fc.label}`;
      $('battle-forecast').querySelector('span').textContent = bonus || '沒有加成（排在最前面、有小標的居民有加成）';
      $('battle-forecast').dataset.level = fc.ratio >= 1.2 ? 'good' : fc.ratio >= 1 ? 'ok' : 'risk';
    }
    const full = battle.slotFull(state, id);
    const night = renderBattleNight(id, e, fc, full);
    $('battle-go').disabled = !battlePicked.length || full;
    $('battle-go').textContent = full ? '隊伍都派出去了' : night ? `🌙 出發連戰 8 小時` : `出發討伐${fc ? (IS_TEST ? `（測試服 15 秒・正式 ${fc.minutes} 分鐘）` : `（約 ${fc.minutes} 分鐘）`) : ''}`;
  }
}
// 連戰到天亮（湘 11/28 選 A、樣式 A 開關卡）：打贏過的主線／活動關卡，一天一次。回傳這次出發是不是連戰
let battleNight = null; // 開著連戰的關卡 id
function renderBattleNight(id, e, fc, full) {
  const box = $('battle-night');
  if (e.wild || e.side) { box.hidden = true; battleNight = null; return false; }
  const ns = battle.nightStatus(state, id);
  if (!ns.ok && battleNight === id) battleNight = null;
  const on = battleNight === id;
  const runs = fc ? battle.nightRuns(fc.minutes) : null;
  const note = ns.ok ? `🎫 用 1 張夜戰券（剩 ${battle.nightTickets(state)} 張）・8 小時自動打${runs ? `約 ${runs} 場` : '好幾場'}・獎勵 5 折・回來休息 2 小時` : ns.reason;
  box.hidden = false; box.classList.toggle('is-on', on); box.classList.toggle('is-off', !ns.ok); box.replaceChildren();
  const toggle = (v) => { battleNight = v ? id : null; renderBattleStage(); };
  {
    const b = el('button', 'battle-night__card'); b.type = 'button'; b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', String(on)); b.disabled = !ns.ok;
    const txt = el('span', 'battle-night__text'); txt.append(el('b', null, '🌙 連戰到天亮'), el('small', null, note));
    b.append(txt, el('i', 'battle-night__switch')); b.addEventListener('click', () => toggle(!on)); box.append(b);
  }
  return on;
}
$('battle-back').addEventListener('click', () => { battleEnemy = null; renderBattle(); });
// 野生小怪的戰報：那一天的名單可能已經換掉，用出發時存下的資料畫
function wildArtFrom(snapshot) {
  const e = battle.wildEnemy(snapshot);
  const box = document.createElement('div'); box.className = `enemy-art is-big${e.trait.shiny ? ' is-shiny' : ''}`;
  box.style.setProperty('--hue', `${e.trait.hue}deg`); box.style.setProperty('--scale', e.trait.scale);
  const img = document.createElement('img'); img.alt = e.name; img.src = `assets/enemies/${e.art || e.base}.webp`;
  img.onerror = () => { img.remove(); box.prepend(Object.assign(document.createElement('span'), { className: 'enemy-art__emoji', textContent: e.emoji })); };
  box.append(img, Object.assign(document.createElement('i'), { className: 'enemy-art__trait', textContent: e.trait.icon }));
  return box;
}
$('battle-go').addEventListener('click', () => void goBattle(battleNight === battleEnemy));
async function goBattle(night) {
  if (!battleEnemy || !battlePicked.length) return;
  const id = battleEnemy; const nos = [...battlePicked];
  const t = await updateState(current => { const r = battle.startBattle(current, id, nos, { night, busy: new Set([...busyNos(current), ...battle.battleNos(current), ...lab.labNos(current)]) }); return typeof r === 'string' ? { error: r } : { battle: r }; });
  state = t.state;
  if (t.result.error) { $('battle-status').textContent = t.result.error; return; }
  battleEnemy = null; battlePicked = []; battleNight = null;
  renderAll(); renderBattle();
  toast(`${night ? '🌙 連戰' : '出發討伐'}${battle.enemyFor(state, id).name}！${battle.fmtMinutes(Date.parse(t.result.battle.until) - Date.now())}後回來。${night ? '晚安～' : ''}`);
  const photo=TEAM_BONDS.find(b=>b.id===t.result.battle.report.discovered);
  if(photo?.story?.length)openBondStory(photo,$('tab-battle'),`📷 新合照收進圖鑑了 · ${TEAM_BONDS.filter(b=>state.teamBonds?.unlocked?.[b.id]).length} / ${TEAM_BONDS.length}`);
}

// 章節尾聲劇場：第一次打倒章節 Boss，收下戰報後自動播；故事檔案館可以重看（只演出，不動存檔）
const epilogue = createEpilogueTheater({dialog:$('chapter-epilogue'),onActivity:syncRoomActivity});
{ const play = epilogue.play; epilogue.play = (...args) => { const ok = play(...args); if (ok) void markStory(); return ok; }; } // 看劇場算今天的「故事」
// 骰命之書（湘 11/29）：劇場借尾聲劇場的舞台播，關掉劇場就回副本畫面
diceBook = latePage('dice', './dice-ui.js', (m) => m.createDiceBook({
  root: $('dice-root'), getState: () => state, toast, goIncubate: () => showView('incubate'), goTide: () => showView('tide'), onBond: queueBondUps,
  update: async (fn) => { const t = await updateState(fn); state = t.state; renderAll(); return t; },
  playTheater: (id, done) => { if (!epilogue.play(id)) return done(); $('chapter-epilogue').addEventListener('close', () => done(), { once: true }); },
}));
if (document.body.dataset.view === 'dice') void diceBook.update();
qhBook = latePage('qh', './qh-ui.js', (m) => m.createQhBook({
  root: $('qh-root'), getState: () => state, toast, onBond: queueBondUps,
  update: async (fn) => { const t = await updateState(fn); state = t.state; renderAll(); return t; },
  playTheater: (id, done) => { if (!epilogue.play(id)) return done(); $('chapter-epilogue').addEventListener('close', () => done(), { once: true }); },
}));
if (document.body.dataset.view === 'qh') void qhBook.update();
xiaBook = latePage('xia', './xia-ui.js', (m) => m.createXiaBook({
  root: $('xia-root'), getState: () => state, toast, onBegin: () => xiaTip(), speed: globalThis.__SIANG_TEST__ ? 60 : 1, // 測試服：打工時間 60 倍速，好試玩
  update: async (fn) => { const t = await updateState(fn); state = t.state; renderAll(); return t; },
  playTheater: (id, done) => { if (!epilogue.play(id)) return done(); $('chapter-epilogue').addEventListener('close', () => done(), { once: true }); },
}));
if (document.body.dataset.view === 'xia') void xiaBook.update();
function xiaTip() { if (document.body.dataset.view === 'xia') showTip('xia', $('xia-root'), 'before'); } // 夏宅整頁會重畫，解說放在頁面外面
if (globalThis.__SIANG_TEST__) globalThis.__epilogue = epilogue; // 測試服：給劇場樣式截圖用
tideBook = latePage('tide', './tide-ui.js', (m) => m.createTideBook({
  root: $('tide-root'), getState: () => state, toast, onBond: queueBondUps,
  playTheater: (id, done) => { if (!epilogue.play(id)) return done(); $('chapter-epilogue').addEventListener('close', () => done(), { once: true }); },
  update: async (fn) => { const t = await updateState(fn); state = t.state; renderAll(); return t; },
}));
if (document.body.dataset.view === 'tide') void tideBook.update();
let pendingEpilogue = null; let pendingKeepsake = null; let pendingWildChest = null; // 今日巡邏寶箱：收下戰報後播開箱演出（湘 12/20 選 A）
$('battle-result').addEventListener('close', () => { const id = pendingEpilogue; pendingEpilogue = null; const ks = pendingKeepsake; pendingKeepsake = null; const wc = pendingWildChest; pendingWildChest = null; if (wc) { playWildChest({ chest: wc, ING: kitchen.ING, count: battle.WILD_PER_DAY }); return; } if (id) epilogue.play(id); else if (ks && events.EVENT_DEFS[ks.event]) showKeepsakeReveal(events.EVENT_DEFS[ks.event], ks.id, ks.complete); });
// 尾聲後面接著的那幾齣（EPILOGUES 的 sequel 一路接下去）
function afterStoryButtons(id) {
  const out = [];
  for (let k = epilogue.sequelOf(id); k && epilogue.has(k); k = epilogue.sequelOf(k)) out.push(epilogueButton(k, epilogue.ctaOf(k) || '▶ 重看後日談'));
  return out;
}
function epilogueButton(id, label, before) { const btn = el('button', 'epilogue-cta', label); btn.type = 'button'; btn.addEventListener('click', () => { before?.(); epilogue.play(id); }); return btn; }
async function collectBattle(id) {
  const foe = r => r.eventEnemy || (r.snapshot ? battle.wildEnemy(r.snapshot) : battle.ENEMIES[r.enemy]);
  const t = await updateState(current => {
    const r = battle.collectBattle(current, id);
    if (r?.report.win) noteTogether(current, r.nos, { k: 'win', d: foe(r).name }, todayKey());
    return r;
  });
  state = t.state; renderAll(); renderBattle();
  if (!t.result) return;
  const r = t.result; const rep = r.report; const e = foe(r);
  $('battle-result-art').replaceChildren(r.snapshot ? wildArtFrom(r.snapshot) : enemyArt(r.enemy, 'is-big'));
  $('battle-result-eyebrow').textContent = `${e.stage} · ${e.name}`;
  $('battle-result-title').textContent = rep.win ? '討伐成功！' : '先撤退了……';
  $('battle-result-stars').textContent = rep.win ? `${'★'.repeat(rep.stars)}${'☆'.repeat(3 - rep.stars)}` : '';
  $('battle-result-gift').hidden = !r.starGift; if (r.starGift) $('battle-result-gift-text').replaceChildren(...battle.starGiftText(r.starGift).split('、').map(t => el('span', null, t)));
  const delta = r.delta === null ? '第一次挑戰' : r.delta > 0 ? `比上次 +${r.delta}` : r.delta < 0 ? `比上次 ${r.delta}` : '跟上次一樣';
  $('battle-result-score').innerHTML = '';
  for (const [label, value, cls] of [['這次分數', rep.score, ''], [r.wild ? '本週最高' : '歷史最高', r.best, r.record ? 'is-record' : ''], ['進步', r.wild && r.delta === null ? '新的對手' : delta, r.delta > 0 ? 'is-up' : '']]) {
    const box = document.createElement('div'); box.className = cls; box.innerHTML = '<small></small><b></b>';
    box.querySelector('small').textContent = label; box.querySelector('b').textContent = value; $('battle-result-score').append(box);
  }
  if (r.record && r.delta !== null) $('battle-result-score').lastChild.previousSibling.querySelector('small').textContent = '新紀錄！';
  report.now.renderBattleLog($('battle-result-log'),rep.log);
  $('battle-result-log').append(Object.assign(document.createElement('li'), { className: 'is-power', textContent: `隊伍戰力 ${rep.power} vs ${rep.enemyPower}` }));
  $('battle-result-review').hidden = !r.review;
  if (r.review) { guguAvatar(document.querySelector('#battle-result-review .gugu-review__avatar')); $('battle-review-label').textContent = `咕咕書評 · ${REVIEW_LABEL[r.review.kind] || ''}`; setParas($('battle-review-text'), r.review.text, 0); setParas($('battle-review-note'), r.review.note || '', 0); $('battle-review-note').hidden = !r.review.note; }
  $('battle-result-advice').hidden = !rep.advice; if (rep.advice) setParas($('battle-result-advice'), `💡 ${rep.advice.text}`, 0);
  const storyLines = [...(r.clue ? storyParas(`🔍 線索：${r.clue}`) : []), ...(r.story ? storyParas(`📖 ${r.story}`) : [])];
  const evEpi = r.event?.first && !r.snapshot ? `${r.event.id}:${r.event.stage}:after` : r.side?.first && !r.snapshot && String(r.enemy).startsWith('side:') ? `${r.enemy}:after` : r.clue && !r.snapshot && !r.event && !r.side && mainTheaterOn() ? `main:${r.enemy}:after` : null; // 異世活動：第一次通關播這關的「打完後」劇場
  if (evEpi === 'nl:nl-07:after') prepNlLetters(r.nos || []); else resetNlLetters(); // 冬日第七章：只播隊上居民的信
  const epi = evEpi && epilogue.has(evEpi) ? evEpi : r.story && !r.snapshot && epilogue.has(r.enemy) ? r.enemy : null; pendingEpilogue = epi;
  pendingKeepsake = r.event?.keepsake && !r.snapshot ? { event: r.event.id, id: r.event.keepsake.id, complete: Boolean(r.event.complete) } : null; // 拾得信物：收下戰報後播演出
  const ksLines = pendingKeepsake ? [`🎐 拾得信物「${r.event.keepsake.name}」！收下戰報後打開看看。`] : null;
  const epiLines = ksLines || (epi ? [...(r.clue ? storyParas(`🔍 線索：${r.clue}`) : []), evEpi === epi ? '📖 收下戰報後，會播放這一關的劇情。' : '📖 這一章的故事迎來了尾聲。收下戰報後，會播放尾聲劇場。'] : storyLines);
  $('battle-result-story').hidden = !epiLines.length; $('battle-result-story').replaceChildren(...epiLines.map(t => el('span', 'para', t)));
  if (epi) $('battle-result-story').append(epilogueButton(epi, evEpi === epi ? '▶ 現在觀看劇情' : '▶ 現在觀看尾聲', () => { pendingEpilogue = null; $('battle-result').close(); }));
  $('battle-result-gains').replaceChildren(...r.gains.filter(g => !(r.wildChest && g.startsWith('🎁 今天'))).map(g => Object.assign(document.createElement('li'), { textContent: g })));
  pendingWildChest = null;
  if (r.wildChest) { pendingWildChest = r.wildChest; $('battle-result-gains').append(Object.assign(document.createElement('li'), { className: 'is-chest', textContent: `🎁 今天 ${battle.WILD_PER_DAY} 隻都打跑了！收下戰報後打開今日巡邏寶箱` })); }
  // 再打一次（湘 11/25）：收下後直接回到同一關的出戰畫面；剛打完的隊伍要休息，所以先幫忙選還能出戰的人
  const againKey = r.eventEnemy ? r.eventEnemy.key : r.enemy; const againOk = againKey && !(r.wild && rep.win) && battle.unlocked(state, againKey);
  $('battle-again').hidden = !againOk; $('battle-again').dataset.key = againOk ? againKey : ''; $('battle-again').dataset.nos = (r.nos || []).join(',');
  $('battle-result').showModal();
  report.now.battleTheater.play({report:r.report,nos:r.nos,enemy:e,scene:r.eventEnemy ? eventScene(r.eventEnemy) : chapterScene(r.enemy),bondUnlocked:Boolean(r.report.bond && state.teamBonds?.unlocked?.[r.report.bond])});
  $('battle-result').scrollTop = 0; $('battle-result-ok').blur(); buzz(rep.win ? [20, 40, 30] : 15); // 長戰報從最上面（分數）開始看
  restart($('chip-energy'), 'is-bump');
}
$('battle-result-ok').addEventListener('click', () => $('battle-result').close());
$('battle-again').addEventListener('click', () => {
  const key = $('battle-again').dataset.key; if (!key) return;
  $('battle-result').close(); eventView = null;
  const free = battle.available(state, Date.now(), allBusy()); const last = ($('battle-again').dataset.nos || '').split(',').filter(Boolean);
  const resting = last.filter(no => !free.includes(no));
  battleEnemy = key; battlePicked = last.filter(no => free.includes(no));
  if (!$('errand-dialog').open) openErrands(); showErrandTab('battle'); // 這裡面就會畫關卡，不用再畫一次
  $('battle-status').textContent = resting.length === last.length && last.length ? `剛剛那隊要休息 ${battle.REST_MINUTES} 分鐘，先換其他小湘上場吧。` : resting.length ? `${resting.map(no => CHARACTERS[no].name).join('、')}還在休息，其他人先幫你選好了。` : '';
  $('battle-stage').scrollIntoView({ block: 'start' });
});
// 討伐首頁也看得到常用隊伍，對照隱藏羈絆圖鑑組隊（玩家 11/24）
const GLANCE_KEY = 'siang-collector:preset-glance:v1';
function presetBondLine(nos) {
  const lv = nos.map(no => ({ no, bond: battle.siangPower(state, no).bond }));
  const low = lv.filter(x => x.bond < 5);
  if (low.length) return { cls: 'is-wait', text: `還差 ${low.map(x => `${CHARACTERS[x.no].name.replace(/小湘.*/, '') || CHARACTERS[x.no].name} Lv.${x.bond}`).join('、')} → 三位都 LV5 就會發動默契` };
  const b = teamBond(state, nos);
  if (!b || b.id === 'general') return { cls: 'is-general', text: `三位都 LV5 · ${effectText(b)}` };
  return state.teamBonds?.unlocked?.[b.id] ? { cls: 'is-bond', text: `✦ ${b.name} · ${effectText(b)}` } : { cls: 'is-secret', text: '✦ 未知的默契正在共鳴！一起出發就能收藏合照' };
}
// ctx：在關卡裡時（湘 11/28 選 C：兩份常用隊伍整合成一份），每隊多一排 選用／覆寫／清除，空位可以存新隊伍
function renderPresetGlance(host = $('team-presets-glance'), ctx = null) {
  if (!host) return;
  const presets = (state.teamBonds?.presets || []).map((p, i) => p && { ...p, i }).filter(p => p && (ctx || p.nos.every(no => state.dex[no])));
  const status = new Map(siangStatuses(state, Date.now()).map(s => [s.no, s]));
  const open = (() => { try { return localStorage.getItem(GLANCE_KEY) !== 'closed'; } catch { return true; } })();
  const box = el('details', 'team-glance'); box.open = open;
  box.addEventListener('toggle', () => { try { localStorage.setItem(GLANCE_KEY, box.open ? 'open' : 'closed'); } catch {} });
  box.append(el('summary', null, `常用隊伍 · ${presets.length} / 5`));
  if (!presets.length && !ctx) { box.append(el('p', 'team-glance__empty', '還沒有常用隊伍。點進任一關卡選好三位，在「常用隊伍」按儲存，就會出現在這裡。')); host.replaceChildren(box); return; }
  for (const p of presets) {
    const row = el('article', 'team-glance__row');
    const bond = presetBondLine(p.nos);
    const away = p.nos.filter(no => status.get(no)?.kind !== 'ready');
    const head = el('div', 'team-glance__head'); head.append(el('b', null, p.name), el('small', away.length ? 'is-away' : 'is-ok', away.length ? `${away.length} 位休息或忙碌` : '都可以出發'));
    const faces = el('div', 'team-glance__faces');
    faces.append(...p.nos.map(no => {
      const s = battle.siangPower(state, no); const f = el('span', `team-glance__face${s.bond >= 5 ? ' is-max' : ''}${status.get(no)?.kind !== 'ready' ? ' is-away' : ''}`);
      f.append(siangImg(no), el('em', null, `Lv.${s.bond}`));
      f.append(el('small', null, CHARACTERS[no].name.replace(/小湘.*/, '') || CHARACTERS[no].name));
      return f;
    }));
    row.append(head, faces);
    row.append(el('p', `team-glance__bond ${bond.cls}`, bond.text));
    if (ctx) row.append(teamUI.now.presetActions({ ...ctx, p, i: p.i, name: null }));
    box.append(row);
  }
  if (ctx) {
    const empty = (state.teamBonds?.presets || [null, null, null, null, null]).findIndex(p => !p);
    const add = el('div', 'team-glance__add');
    if (empty >= 0) {
      const name = el('input'); name.type = 'text'; name.maxLength = 20; name.placeholder = `隊伍 ${empty + 1}（名稱選填）`; name.setAttribute('aria-label', '儲存的隊伍名稱');
      add.append(name, teamUI.now.presetActions({ ...ctx, p: null, i: empty, name }));
    } else add.append(el('small', null, '5 個位置都滿了，想存新的就覆寫其中一隊。'));
    box.append(add);
  }
  host.replaceChildren(box);
}
// 特訓：改成跟出勤狀態一樣的格子，可以依系列或稀有度分組（玩家 11/24：清單太長常找不到小湘）
const TRAIN_GROUP_KEY = 'siang-collector:train-group:v1';
let trainGroup = (() => { try { return localStorage.getItem(TRAIN_GROUP_KEY) === 'rarity' ? 'rarity' : 'series'; } catch { return 'series'; } })();
const TRAIN_RARITY = ['UR', 'SSR', 'SR', 'R', 'N'];
function trainPips(level) { const pips = el('span', 'train-pips'); pips.setAttribute('aria-label', `特訓 ${level}/${battle.MAX_TRAIN}`); const n = 5; for (let i = 0; i < n; i++) pips.append(el('i', i < level - n ? 'is-on is-gold' : i < level ? 'is-on' : '')); return pips; } // 5 顆點：1～5 級亮起，6～10 級再一顆顆變金色（湘 12/6 特訓開到 10 級）
async function trainOne(no) {
  const t = await updateState(current => battle.train(current, no)); state = t.state;
  $('train-status').textContent = typeof t.result === 'string' ? t.result : `${CHARACTERS[no].name}特訓到 Lv.${t.result.level}！戰力變成 ${battle.siangPower(state, no).power}。`;
  $('battle-badges').textContent = state.battle.badges; renderTrain();
}
function trainButton(no, cost) {
  const btn = el('button', 'btn btn--quiet train-tile__btn', cost === null ? '滿級' : `🛡️${cost}`); btn.type = 'button';
  btn.disabled = cost === null || state.battle.badges < cost;
  btn.setAttribute('aria-label', cost === null ? `${CHARACTERS[no].name}特訓滿級` : `用 ${cost} 枚徽章特訓${CHARACTERS[no].name}`);
  btn.addEventListener('click', e => { e.stopPropagation(); void trainOne(no); }); return btn;
}
function renderTrain() {
  const owned = Object.keys(CHARACTERS).filter(no => state.dex[no]).map(no => ({ no, ...battle.siangPower(state, no), cost: battle.trainCost(state, no) })).sort((a, b) => b.power - a.power || a.no.localeCompare(b.no));
  const can = owned.filter(s => s.cost !== null && state.battle.badges >= s.cost).length;
  const bar = el('div', 'train-groups');
  const seg = el('div', 'train-groups__seg'); seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', '分組方式');
  for (const [k, label] of [['series', '依系列'], ['rarity', '依稀有度']]) {
    const b = el('button', null, label); b.type = 'button'; b.setAttribute('aria-pressed', String(trainGroup === k));
    b.addEventListener('click', () => { trainGroup = k; try { localStorage.setItem(TRAIN_GROUP_KEY, k); } catch {} renderTrain(); }); seg.append(b);
  }
  bar.append(seg, el('small', 'train-groups__can', can ? `現在能特訓 ${can} 位` : owned.length && owned.every(s => s.cost === null) ? '每一位都練到滿級了' : '徽章還不夠特訓'));
  const list = $('train-list'); list.className = 'train-grid-wrap';
  const out = [bar];
  const groups = trainGroup === 'rarity'
    ? TRAIN_RARITY.map(r => [r, owned.filter(s => CHARACTERS[s.no].rarity === r)])
    : Object.keys(SERIES).map(sid => [SERIES[sid].name, owned.filter(s => CHARACTERS[s.no].series === sid)]);
  for (const [label, items] of groups) {
    if (!items.length) continue;
    out.push(el('p', 'siang-roster__series train-grid__label', `${label} · ${items.length}`));
    const grid = el('div', 'train-grid');
    grid.append(...items.map(s => {
      const c = CHARACTERS[s.no]; const ready = s.cost !== null && state.battle.badges >= s.cost;
      const tile = el('div', `train-tile${ready ? ' is-can' : ''}${s.cost === null ? ' is-max' : ''}`);
      tile.dataset.siang = s.no;
      const name = c.name.replace(/小湘.*/, '') || c.name;
      tile.append(siangImg(s.no, '', false, true), el('span', 'train-tile__name', name), el('small', 'train-tile__power', `戰力 ${s.power}`), trainPips(s.train));
      tile.append(trainButton(s.no, s.cost));
      return tile;
    }));
    out.push(grid);
  }
  if (!owned.length) out.push(el('p', 'residents-intro', '還沒有小湘，先去孵蛋吧。'));
  list.replaceChildren(...out);
}
// 徽章兌換：勇者小隊
function renderHeroShop() {
  $('hero-shop').replaceChildren(...HERO_SHOP.map(({ no }) => {
    const h = battle.heroStatus(state, no); const c = CHARACTERS[no];
    const row = document.createElement('div'); row.className = `train-row${h.owned ? ' is-owned' : ''}`;
    const img = siangImg(no); if (!h.owned) { img.classList.add('is-locked'); img.alt = '尚未兌換的小湘'; }
    const info = document.createElement('div'); info.innerHTML = '<b></b><small></small>';
    info.querySelector('b').textContent = `${c.name} · ${c.rarity}`;
    info.querySelector('small').textContent = h.owned ? '已經加入隊伍 ✓' : h.pending ? '專屬蛋已領取，到培育室孵化' : h.locked ? `🔒 ${h.requireText}` : h.short ? `還差 ${h.short} 枚徽章` : '兌換專屬蛋，培育後加入隊伍';
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'btn btn--quiet';
    btn.textContent = h.owned ? '已加入' : h.pending ? '待孵化' : `換蛋 ${h.cost}`; btn.disabled = !h.ready;
    btn.addEventListener('click', () => void redeemHeroFor(no));
    row.append(img, info, btn); return row;
  }));
}
async function redeemHeroFor(no) {
  const t = await updateState(current => battle.redeemHero(current, no));
  state = t.state;
  if (typeof t.result === 'string') { $('hero-status').textContent = t.result; return; }
  $('hero-status').textContent = `獲得${CHARACTERS[no].name}專屬蛋！到「培育 → 選擇蛋 → 紀念蛋」注入能量，孵化後她就會加入隊伍。`;
  $('battle-badges').textContent = state.battle.badges;
  renderAll(); renderHeroShop(); renderTrain(); buzz([20, 40, 30]);
  toast(`獲得${CHARACTERS[no].name}專屬蛋，到培育室迎接她吧！`);
}
$('open-train').addEventListener('click', () => { battleEnemy = null; $('battle-train').hidden = false; $('train-status').textContent = ''; $('hero-status').textContent = ''; renderBattle(); renderHeroShop(); renderTrain(); smoothInto($('battle-train')); }); // 內容出現在下面，自動捲過去才知道切換了（湘 11/29）
$('train-back').addEventListener('click', () => { $('battle-train').hidden = true; renderBattle(); });
$('errand-dialog').addEventListener('close', () => { closePressTrain(); battleEnemy = null; $('battle-train').hidden = true; showErrandTab('errand'); });
setInterval(() => { if (!document.hidden && !$('battle-pane').hidden && $('errand-dialog').open && !battleEnemy) renderBattle(); }, 30 * 1000);

// ── 咕咕的故事檔案館（只讀現有存檔）
const GUGU_GREETS = ['「噓……翻書請小聲。」', '「想重讀哪一本？手洗乾淨了嗎？」', '「沒解鎖的頁面，我不會偷偷給你看。」', '「今天也來借故事啊。登記一下。」'];
let archiveTab = 'battle';
const fmtDate = (iso) => { const d = new Date(iso); return Number.isNaN(d.getTime()) ? '' : `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`; };
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
// 書靈咕咕書架塔（湘 12/1 選 A）：一層一層往上疊，目前層發光、咕咕坐上面；爬上新的一層時整座塔往下捲
const GUGU_TOWER_SEEN = 'siang-collector:gugu-tower-seen:v1';
function renderGuguTower(now, top) {
  const max = gugu.SHELF.max; const cleared = top ? max : now - 1;
  const box = el('div', 'gugu-tower'); box.id = 'gugu-tower';
  const head = el('div', 'gugu-tower__head'); const lv = el('span', '', '第 '); lv.append(el('b', '', String(now)), ` / ${max} 層`);
  head.append(el('span', '', '📚 禁書庫書架塔'), lv);
  const win = el('div', 'gugu-tower__win'); const stack = el('div', 'gugu-tower__stack'); win.append(stack);
  const tone = n => n <= 10 ? 'is-low' : n <= 20 ? 'is-mid' : 'is-high';
  for (let n = max; n >= 1; n--) {
    if (n === 20 || n === 10) stack.append(el('div', 'gugu-tower__tier', `${n + 1} 層以上 · 每場徽章 ${gugu.floorBadges(n + 1)}`));
    const st = n === now && !top ? 'is-now' : n <= cleared ? 'is-done' : 'is-lock';
    const ms = gugu.floorMilestone(n);
    const row = el('div', `gugu-fl ${st} ${tone(n)}${ms ? ' is-ms' : ''}${top && n === max ? ' is-top' : ''}`); row.dataset.floor = n;
    const books = el('span', 'gugu-fl__books');
    for (let i = 0, k = 6 + (n * 7) % 5; i < k; i++) { const b = el('i'); b.style.height = `${14 + ((n * 3 + i * 5) % 9)}px`; if (i % 3 === 1) b.className = 'is-lit'; books.append(b); }
    const tag = el('span', 'gugu-fl__tag');
    if (st === 'is-now' || (top && n === max)) { tag.append(top ? '已登頂 👑' : '挑戰中'); const av = el('span', 'gugu-fl__ava'); guguAvatar(av); tag.append(av); }
    else if (st === 'is-done') tag.textContent = ms ? '✓ 🎁' : '✓';
    else tag.textContent = ms ? `🎁 +${ms.fossils} 化石` : '🔒';
    row.append(el('span', 'gugu-fl__n', String(n)), books, tag); stack.append(row);
  }
  stack.append(el('div', 'gugu-tower__tier', '1 樓 · 圖書館入口'));
  const nm = gugu.nextMilestone(state);
  const foot = el('div', 'gugu-tower__foot'); foot.append(el('span', '', top ? '👑 整座書架都爬完了' : `⬆ 再爬 ${max - cleared} 層到頂`), el('span', '', nm ? `下一個 🎁 第 ${nm.floor} 層` : ''));
  box.append(head, win, foot);
  $('battle-gift-hint').before(box);
  let seen = cleared; try { const v = Number(localStorage.getItem(GUGU_TOWER_SEEN)); if (Number.isFinite(v) && v > 0) seen = v; localStorage.setItem(GUGU_TOWER_SEEN, String(cleared)); } catch {}
  const place = (n, anim) => { const row = stack.querySelector(`[data-floor="${n}"]`); if (!row) return; stack.style.transition = anim ? 'transform 1.1s cubic-bezier(.3,.7,.2,1)' : 'none'; stack.style.transform = `translateY(${Math.round(win.clientHeight * 0.56 - row.offsetTop - row.offsetHeight / 2)}px)`; };
  requestAnimationFrame(() => {
    const target = top ? max : now; const from = Math.min(target, seen + 1);
    const climb = from < target && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    place(climb ? from : target, false);
    if (climb) { box.classList.add('is-climbing'); setTimeout(() => { void stack.offsetHeight; place(target, true); setTimeout(() => box.classList.remove('is-climbing'), 1400); }, 350); }
  });
}
// 咕咕書架重刷＋星級（湘 12/3）：爬過的層點一下就能回去打，每層顯示最高星，星星累積換獎勵
// 湘 12/3 選：每層 ★★☆（B）＋塔下大獎路線（C）
const starStr = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);
function renderGuguStarTower(pick) {
  const max = gugu.SHELF.max; const cleared = gugu.shelfCleared(state); const top = gugu.shelfTop(state); const done = cleared >= max;
  const total = gugu.totalStars(state); const nr = gugu.nextStarReward(state); const got = gugu.starsGot(state);
  const box = el('div', 'gugu-tower is-scroll'); box.id = 'gugu-tower';
  const head = el('div', 'gugu-tower__head'); const lv = el('span', '', '第 '); lv.append(el('b', '', String(pick)), ` / ${max} 層`);
  const title = el('span', '', '📚 禁書庫書架塔');
  title.append(el('small', 'gugu-tower__stars', ` ⭐ ${total}/${gugu.MAX_STARS}`));
  head.append(title, lv);
  const win = el('div', 'gugu-tower__win'); const stack = el('div', 'gugu-tower__stack'); win.append(stack);
  const tone = n => n <= 10 ? 'is-low' : n <= 20 ? 'is-mid' : 'is-high';
  const choose = (n) => { if (n === pick) return; void updateState(cur => { const g = cur.battle.gugu; if (!g) return; g.pick = n === gugu.shelfTop(cur) ? 0 : n; if (!g.pick) delete g.pick; }).then(t => { state = t.state; renderBattleStage(); }); };
  for (let n = max; n >= 1; n--) {
    if (n === 20 || n === 10) stack.append(el('div', 'gugu-tower__tier', `${n + 1} 層以上 · 每場徽章 ${gugu.floorBadges(n + 1)}`));
    const fs = gugu.floorStars(state, n); const isDone = n <= cleared; const isNext = n === top && !done;
    const st = isDone ? 'is-done' : isNext ? 'is-next' : 'is-lock';
    const ms = gugu.floorMilestone(n);
    const row = el(isDone || isNext ? 'button' : 'div', `gugu-fl ${st} ${tone(n)}${ms ? ' is-ms' : ''}${n === pick ? ' is-now' : ''}${fs === 3 ? ' is-3' : ''}`); row.dataset.floor = n;
    if (row.tagName === 'BUTTON') { row.type = 'button'; row.setAttribute('aria-label', `第 ${n} 層${isDone ? `，${fs} 星，點一下重刷` : '，最新一層'}`); row.addEventListener('click', () => choose(n)); }
    const books = el('span', 'gugu-fl__books');
    const k = 6 + (n * 7) % 5;
    for (let i = 0; i < k; i++) { const b = el('i'); b.style.height = `${14 + ((n * 3 + i * 5) % 9)}px`; if (i % 3 === 1) b.className = 'is-lit'; books.append(b); }
    const tag = el('span', 'gugu-fl__tag');
    if (n === pick) { tag.append(isDone ? `重刷 ${starStr(fs)}` : '挑戰中'); const av = el('span', 'gugu-fl__ava'); guguAvatar(av); tag.append(av); }
    else if (isDone) { { const sEl = el('span', 'gugu-fl__stars'); for (let i = 0; i < 3; i++) sEl.append(el('i', i < fs ? 'on' : '', i < fs ? '★' : '☆')); tag.append(sEl); } }
    else if (isNext) tag.textContent = ms ? `⬆ 下一層 🎁` : '⬆ 下一層';
    else tag.textContent = ms ? `🎁 +${ms.fossils} 化石` : '🔒';
    row.append(el('span', 'gugu-fl__n', String(n)), books, tag); stack.append(row);
  }
  stack.append(el('div', 'gugu-tower__tier', '1 樓 · 圖書館入口'));
  const foot = el('div', 'gugu-tower__foot');
  foot.append(el('span', '', pick < top ? `點第 ${top} 層回到最新進度` : done && pick < max ? '點第 30 層回到頂樓' : done ? '👑 整座書架都爬完了，點下面的層重刷' : '點爬過的層可以回去重刷拿三星'));
  box.append(head, win, foot);
  { // 星星獎勵：15／30／…／90 大獎路線，小獎寫在下一份
    const road = el('div', 'gstar-road'); const big = gugu.STAR_REWARDS.filter(r => r.big);
    const line = el('div', 'gstar-road__line'); const fill = el('i'); fill.style.width = `${total / gugu.MAX_STARS * 100}%`; line.append(fill);
    for (const r of big) { const d = el('span', `gstar-road__dot${r.at <= got ? ' is-got' : ''}`); d.style.left = `${r.at / gugu.MAX_STARS * 100}%`; d.textContent = r.wish ? '🥚' : r.title ? '👑' : '🦴'; line.append(d); }
    const labels = el('div', 'gstar-road__labels'); for (const r of big) { const t = el('span', '', String(r.at)); t.style.left = `${r.at / gugu.MAX_STARS * 100}%`; labels.append(t); }
    road.append(line, labels, el('div', 'gstar-road__next', nr ? `下一份 · 滿 ${nr.at} 顆：${gugu.starRewardText(nr)}` : '全部獎勵都拿到了'));
    box.append(road);
  }
  $('battle-gift-hint').before(box);
  let seen = cleared; try { const v = Number(localStorage.getItem(GUGU_TOWER_SEEN)); if (Number.isFinite(v) && v > 0) seen = v; localStorage.setItem(GUGU_TOWER_SEEN, String(cleared)); } catch {}
  const place = (n, smooth) => { const row = stack.querySelector(`[data-floor="${n}"]`); if (!row) return; win.scrollTo({ top: Math.max(0, row.offsetTop - win.clientHeight * 0.5 + row.offsetHeight / 2), behavior: smooth ? 'smooth' : 'auto' }); };
  requestAnimationFrame(() => {
    const climb = pick === top && seen + 1 < top && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    place(climb ? seen + 1 : pick, false);
    if (climb) { box.classList.add('is-climbing'); setTimeout(() => { place(pick, true); setTimeout(() => box.classList.remove('is-climbing'), 1400); }, 350); }
  });
}
function guguAvatar(box) {
  if (box.childElementCount) return;
  const img = document.createElement('img'); img.alt = ''; img.src = battle.enemyArtPath('gugu');
  img.onerror = () => { img.remove(); box.textContent = '👻'; };
  box.append(img);
}
// 長文自動分段（湘 11/20：沒分行太密）：已有換行就照換行；不然每兩句一段，引號裡的句子不拆開
// maxLen：同一段最多幾個字才換段；0 = 每句一行（短評、小提示用）
// 有換行的文案（例如「〈標題〉\n正文」）：每一行還是要再照句子分段，不然標題下面的正文整篇擠成一塊（12/2 湘：好感度小故事又沒分段）
function storyParas(text, maxLen = 70) {
  return String(text || '').split(/\n+/).map(s => s.trim()).filter(Boolean).flatMap(line => sentenceParas(line, maxLen));
}
function sentenceParas(raw, maxLen) {
  // 括號（）也當成一組；句尾標點後面如果緊跟著 ！？。」）或 ，、 就先不切，避免標點或右括號自己掉到下一行（11/21）
  const sentences = []; let buf = ''; let depth = 0; let pending = false;
  for (const ch of raw) {
    if (pending) {
      if ('，、：；,'.includes(ch)) pending = false;
      else if (!'。！？!?」』）)'.includes(ch)) { sentences.push(buf.trim()); buf = ''; pending = false; }
    }
    buf += ch;
    if ('「『（('.includes(ch)) depth += 1; else if ('」』）)'.includes(ch)) depth = Math.max(0, depth - 1);
    if (depth === 0 && ('。！？!?'.includes(ch) || ('」』）)'.includes(ch) && /[。！？!?…～~][」』）)]$/.test(buf)))) pending = true;
  }
  if (buf.trim()) sentences.push(buf.trim());
  const out = []; let cur = '';
  for (const s of sentences) { if (cur && (cur.length + s.length > maxLen || /^[「『]/.test(s))) { out.push(cur); cur = s; } else cur += s; }
  if (cur) out.push(cur);
  return out;
}
// 把多句的字分成一行一行塞進原本的 <p>（每行一個 block span），不會再擠成一大塊（11/20）
// dialogue=true：連續幾句很短的對話（「……新的？」「對呀！」）併成一段，長篇介紹才不會碎成一行一行
function dialogueParas(text, maxLen) {
  const out = []; const pureQuote = (t) => /^[「『][^「『]*[」』]$/.test(t);
  for (const p of storyParas(text, maxLen)) {
    const prev = out[out.length - 1];
    if (prev && pureQuote(p) && /^[「『]/.test(prev) && /[」』]$/.test(prev) && pureQuote(prev.split(/(?<=[」』])/).pop()) && prev.length + p.length <= 26) out[out.length - 1] = prev + p;
    else out.push(p);
  }
  return out;
}
function setParas(node, text, maxLen = 70, dialogue = false) { node.replaceChildren(...(dialogue ? dialogueParas(text, maxLen) : storyParas(text, maxLen)).map(t => el('span', 'para', t))); }
const storyBox = (text) => { const box = el('div', 'archive-text'); box.append(...storyParas(text).map(t => el('p', '', t))); return box; };
let archiveSeries = 'all';
// 一本故事（支線、活動共用）：大封面（健檢 E10，湘 12/23 選 A），翻開是目錄，點一章就從開打前接著往下看，只接看過的段落
const bookOpen = {}; // 每個分頁翻開哪一本（只記在這次打開；'' ＝自己闔上了）
function storyBook(b, tab, first) {
  const parts = b.groups.some(g => g.name); const book = el('details', `archive-card side-book${parts ? ' has-parts' : ''}`); book.dataset.line = b.id; book.open = tab in bookOpen ? bookOpen[tab] === b.id : first;
  book.addEventListener('toggle', () => { if (book.open) bookOpen[tab] = b.id; else if (bookOpen[tab] === b.id) bookOpen[tab] = ''; });
  const cover = el('summary'); const art = el('span', 'side-book__cover'); if (b.art) art.style.setProperty('--art', `url("${new URL(b.art, document.baseURI).href}")`);
  if (b.title) art.append(el('span', 'side-book__title', b.title));
  const head = el('span', 'side-book__head'); head.append(el('b', '', b.name), el('small', '', b.count)); cover.append(art, head);
  book.append(cover, el('p', 'side-book__tag', b.tagline));
  const play = (node, id, list) => { node.type = 'button'; node.disabled = !id; if (id) { node.dataset.play = id; node.addEventListener('click', () => epilogue.play(id, { list, guest: b.guest })); } return node; };
  const row = ({ label, title, id, list }) => { const n = el('button', 'side-book__row'); n.append(el('small', '', label), el('span', '', title), el('i', '', id ? '▶' : '🔒')); return play(n, id, list); };
  for (const g of b.groups) { const toc = el('div', 'side-book__toc'); if (g.name) toc.append(el('b', 'side-book__part', g.name)); toc.append(...g.rows.map(row)); book.append(toc); }
  if (b.keepsakes?.list.length) {
    const box = el('div', 'side-book__ks'); box.append(el('b', parts ? 'side-book__part' : '', `信物 ${b.keepsakes.list.length} / ${b.keepsakes.total}`));
    for (const k of b.keepsakes.list) {
      const n = el(k.play ? 'button' : 'div', 'side-book__k'); const img = el('img'); img.src = k.art; img.alt = ''; img.loading = 'lazy';
      const tx = el('span'); tx.append(el('b', '', k.name), el('span', '', k.text)); n.append(img, tx); if (k.play) { n.append(el('i', '', '▶')); play(n, k.play, b.keepsakes.plays); } box.append(n);
    }
    if (b.keepsakes.last) box.append(row(b.keepsakes.last));
    book.append(box);
  }
  for (const g of b.after || []) { const toc = el('div', 'side-book__toc'); toc.append(el('b', 'side-book__part', g.name), ...g.rows.map(row)); book.append(toc); }
  if (b.when) book.append(el('p', 'side-book__when', b.when));
  return book;
}
function sideBook(line, first) {
  const list = line.parts.filter(x => x.open).map(x => x.id); const kept = line.chapters.filter(c => c.keepsake).map(c => c.keepsake);
  const rows = line.chapters.map(c => ({ label: c.code, title: c.title || '還沒看過', id: c.before ? line.parts[(c.no - 1) * 2].id : null, list }));
  if (line.finale) rows.push({ label: '終章', title: line.finale.title || '還沒看過', id: line.finale.open ? `side:${line.id}:finale` : null, list });
  return storyBook({ id: line.id, name: line.name, tagline: line.tagline, art: line.art, count: line.past ? `${line.total} 段` : `看過 ${line.read} / ${line.total} 段`, guest: line.past && !kept.length,
    groups: [{ rows }], keepsakes: { list: kept, total: line.chapters.length },
    when: line.past ? '挑戰已經收攤，故事留著。' : line.now ? '這週正開著，到討伐頁的「支線」就能打。' : line.nextMs ? `下次輪到 ${tpeDay(line.nextMs)}（週一）。` : '' }, 'side', first);
}
// 異世活動：一檔一本。主視覺上沒有字，封面自己寫標題
function eventBook(ev, first) {
  const list = ev.parts.filter(x => x.open).map(x => x.id); const lost = ev.over ? '活動結束前沒打到' : '還沒看過'; const ks = ev.keepsakes;
  const plays = [...ks.list.map(k => k.play), ks.complete].filter(Boolean); const hid = ev.hidden.map(h => h.play);
  const groups = ev.phases.map(ph => ({ name: ph.name, rows: ph.chapters.map(c => ({ label: c.code, title: c.title || lost, id: c.parts.find(x => x.open)?.id || null, list })) }));
  const last = ks.complete ? { label: '收齊', title: `${'一二三四五六七八九十'[ks.total - 1] || ks.total}件信物`, id: ks.complete, list: plays } : null;
  const after = hid.length ? [{ name: '隱藏劇情', rows: ev.hidden.map(h => ({ label: h.label, title: h.title, id: h.play, list: hid })) }] : [];
  return storyBook({ id: ev.id, name: ev.name, tagline: ev.tagline, art: ev.art, title: ev.title, count: `看過 ${ev.read} / ${ev.total} 段`, groups, keepsakes: { ...ks, plays, last }, after,
    when: !ev.over ? ev.state === 'battle' ? '現在正開著，到討伐頁的「活動」就能打。' : '討伐已經結束了，故事留著。' : `${new Date(ev.startMs + 288e5).getUTCFullYear()}/${tpeDay(ev.startMs)}～${tpeDay(ev.endMs)} 的活動，故事留著。` }, 'event', first);
}
const tpeDay = ms => new Intl.DateTimeFormat('zh-TW', { timeZone: 'Asia/Taipei', month: 'numeric', day: 'numeric' }).format(ms);
function lockedCard(text) { const c = el('div', 'archive-card is-locked'); c.append(el('b', '', '🔒 ？？？'), el('small', '', text)); return c; }
function renderArchive() {
  if (archiveTab === 'bond' && !bondCopy.now) void bondCopy.load().then(() => { if (archiveTab === 'bond') renderArchive(); }).catch(() => {});
  const ba = battleArchive(state); const bo = bondArchive(state); const tr = travelArchive(state); const sa = sideArchive(state, side.sideNowMs()); const ev = pastEvents();
  $('archive-count-battle').textContent = `${ba.collected}/${ba.total}`;
  $('archive-count-event').textContent = `${ev.read}/${ev.total}`;
  $('archive-count-side').textContent = `${sa.read}/${sa.total}`;
  $('archive-count-bond').textContent = `${bo.unlocked}/${bo.total}`;
  $('archive-count-travel').textContent = `${tr.unlocked}/${tr.total}`;
  document.querySelectorAll('[data-archive-tab]').forEach(t => t.setAttribute('aria-selected', String(t.dataset.archiveTab === archiveTab)));
  const body = $('archive-body'); body.replaceChildren();
  if (archiveTab === 'battle') {
    for (const ch of ba.chapters) {
      const sec = el('section', 'archive-section');
      sec.append(el('h3', 'archive-section__title', ch.locked ? `第 ${ch.id} 章 · ？？？` : `第 ${ch.id} 章 · ${ch.name}`));
      if (ch.locked) { sec.append(lockedCard('打到這一章就會解鎖。')); body.append(sec); continue; }
      if (ch.bossStory) {
        for (const [key, label] of [['before', 'Boss 開場'], ['after', 'Boss 過關後']]) {
          const text = ch.bossStory[key];
          if (!text) { sec.append(lockedCard(key === 'before' ? '挑戰這一章的 Boss 時解鎖。' : '打倒 Boss 後解鎖。')); continue; }
          const det = el('details', 'archive-card archive-story'); const sum = el('summary');
          sum.append(el('b', '', `📖 ${label}${ch.bossStory.bossName ? ` · ${ch.bossStory.bossName}` : ''}`)); det.append(sum, storyBox(text)); sec.append(det);
          if (key === 'before' && ch.bossId && mainTheaterOn() && epilogue.has(`main:${ch.bossId}:before`)) det.append(epilogueButton(`main:${ch.bossId}:before`, '▶ 用劇場看'));
          if (key === 'after' && ch.bossId && epilogue.has(ch.bossId)) det.append(epilogueButton(ch.bossId, '▶ 重看尾聲劇場'));
          if (key === 'after' && ch.bossId) det.append(...afterStoryButtons(ch.bossId));
        }
      }
      if (ch.clueTotal) {
      const clues = el('div', 'archive-card archive-clues');
      clues.append(el('b', '', `🔍 線索 ${ch.clues.length} / ${ch.clueTotal}`));
      if (ch.clues.length) { const ul = el('ul'); ul.append(...ch.clues.map(c => el('li', '', `${c.stage}　${c.text}`))); clues.append(ul); }
      else clues.append(el('small', '', '第一次通關各關卡時會撿到線索。'));
      sec.append(clues);
      }
      sec.append(...ch.stages.map(stageCard));
      body.append(sec);
    }
    for (const x of ba.extras) {
      if (x.file.locked) continue;
      const sec = el('section', 'archive-section'); sec.append(el('h3', 'archive-section__title', x.title), stageCard(x.file)); body.append(sec);
    }
    const pages = el('section', 'archive-section');
    if (!ba.pages.slots.length) pages.append(el('h3', 'archive-section__title', `特殊書頁 ${ba.pages.owned.length}`), lockedCard('這一頁還是空白的……咕咕說，有些故事要等時候到了才會出現。'));
    else { // 咕咕的禁書（湘 11/28 方案 A）：拿到的照順序顯示，沒拿到的是空白頁
      const own = new Set(ba.pages.owned); const n = ba.pages.slots.filter(p => own.has(p.id)).length;
      pages.append(el('h3', 'archive-section__title', `${gugu.GUGU_BOOK.title} ${n} / ${ba.pages.slots.length}`), (() => { const w = el('div', 'gugu-book__warn'); w.append(...gugu.GUGU_BOOK.warning.split('\n').map(t => el('p', '', t))); return w; })(), el('p', 'archive-note', '打贏書靈咕咕有機會掉一頁。連續 4 場沒掉，第 5 場一定會掉。'));
      for (const p of ba.pages.slots) {
        if (!own.has(p.id)) { pages.append(lockedCard('這一頁被咕咕藏起來了……打贏牠才搶得到。')); continue; }
        const c = el('div', 'archive-card gugu-page'); const top = el('div', 'gugu-page__top');
        top.append(siangImg(p.no), (() => { const h = el('div'); h.append(el('small', '', `禁書 · ${CHARACTERS[p.no]?.name || ''}`), el('b', '', p.title)); return h; })());
        const note = el('p', 'gugu-page__note', `咕咕批註：${p.note}`);
        c.append(top, storyBox(p.text), note); pages.append(c);
      }
    }
    body.append(pages);
  } else if (archiveTab === 'event') {
    // 兩本以上先都闔著：封面一次看得到，不會被第一本的目錄推到下面
    body.append(el('p', 'archive-note', '參加過的活動，結束之後故事留在這裡。'), ...ev.books.map(b => eventBook(b, ev.books.length === 1)), ...ev.waiting.map(b => lockedCard(`《${b.title}》現在正開著，到討伐頁的「活動」打過就會收進來。`)));
  } else if (archiveTab === 'side') {
    body.append(el('p', 'archive-note', '每週的支線收攤之後，看過的故事留在這裡。'));
    if (!sa.grown) body.append(lockedCard('打完第 2 章之後，支線才會開。'));
    else for (const [i, l] of [...sa.lines].sort((a, b) => Number(b.read > 0) - Number(a.read > 0)).entries()) body.append(l.read ? sideBook(l, i === 0) : lockedCard(`《${l.name}》${l.now ? '這週正開著，到討伐頁的「支線」打過就會收進來。' : `下次輪到 ${tpeDay(l.nextMs)}（週一）。打過就會收進來。`}`));
    if (sa.grown && sa.past.length) body.append(el('h3', 'archive-section__title', '過去的故事'), ...sa.past.map((l, i) => sideBook(l, i === 0 && !sa.lines.some(x => x.read))));
  } else if (archiveTab === 'bond') {
    // 小湘越來越多（湘 11/20）：依系列篩選；解鎖的故事收合成一行，沒解鎖的縮成小格子
    body.append(el('p', 'archive-note', `已相遇 ${bo.met} 位 · 解鎖 ${bo.unlocked} 篇 · 好感度 Lv.3 解鎖每位小湘的小故事。`));
    const seriesOf = (x) => CHARACTERS[x.no]?.series;
    const groups = Object.keys(SERIES).filter(id => bo.list.some(x => seriesOf(x) === id));
    if (!groups.includes(archiveSeries)) archiveSeries = 'all';
    const chips = el('div', 'archive-filter'); chips.setAttribute('role', 'tablist');
    for (const id of ['all', ...groups]) {
      const list = id === 'all' ? bo.list : bo.list.filter(x => seriesOf(x) === id);
      const btn = el('button', '', `${id === 'all' ? '全部' : SERIES[id].short} ${list.filter(x => x.story).length}/${list.length}`);
      btn.type = 'button'; btn.setAttribute('aria-pressed', String(archiveSeries === id));
      btn.addEventListener('click', () => { archiveSeries = id; renderArchive(); });
      chips.append(btn);
    }
    body.append(chips);
    const shown = archiveSeries === 'all' ? bo.list : bo.list.filter(x => seriesOf(x) === archiveSeries);
    for (const x of shown.filter(x => x.story)) {
      const det = el('details', 'archive-card archive-story'); const sum = el('summary');
      const img = document.createElement('img'); img.className = 'archive-face'; img.alt = ''; loadWithFallback(img, thumbSources(x.image));
      sum.append(img, el('b', '', `${x.name} · Lv.${x.level}`)); det.append(sum, storyBox(x.story));
      if (x.lines.length) { const ul = el('ul', 'archive-lines'); ul.append(...x.lines.map(l => el('li', '', `Lv.${l.level}「${l.text}」`))); det.append(ul); }
      body.append(det);
    }
    const locked = shown.filter(x => !x.story);
    if (locked.length) {
      body.append(el('h3', 'archive-section__title', `還沒解鎖 ${locked.length} 位`));
      const grid = el('div', 'archive-locked-grid');
      grid.append(...locked.map(x => { const c = el('div', 'archive-locked-chip'); c.append(el('b', '', `🔒 ${x.name}`), el('small', '', `Lv.${x.level} → Lv.3`)); return c; }));
      body.append(grid);
    }
  } else {
    body.append(el('p', 'archive-note', '兩位小湘一起出門，有時會發生小故事。'));
    for (const t of tr.list) {
      if (t.locked) { body.append(lockedCard('讓特定的兩位小湘一起出門就可能發現。')); continue; }
      const det = el('details', 'archive-card archive-story'); const sum = el('summary');
      sum.append(el('b', '', `📖 ${t.title}`), el('small', '', [t.who, t.place, fmtDate(t.at)].filter(Boolean).join(' · ')));
      det.append(sum, storyBox(t.text)); body.append(det);
    }
  }
}
function eventEntryText() { const n = pastEvents().over; return n.length ? `${n.slice(0, 2).join('、')}${n.length > 2 ? `等 ${n.length} 檔活動` : ''}可以在這裡重看` : '看過的活動，結束之後也能重讀'; } // 討伐頁「活動」分頁的入口：寫出名字，才知道去哪裡找
function pastEvents() { return eventArchive(state, events.eventNow(structuredClone({ clock: state.clock })), id => Boolean(epilogueFor(id))); } // 開遊戲第一次畫面就會用到，不能等 epilogue 建好
function stageCard(f) {
  if (f.locked) return lockedCard(`${f.stage}${f.boss ? ' · BOSS' : ''} · 打贏前一關解鎖`);
  const c = el('div', `archive-card archive-file${f.cleared ? '' : ' is-uncleared'}`);
  const top = el('div', 'archive-file__top');
  const art = enemyArt(f.id, 'is-mini');
  const head = el('div'); head.append(el('small', '', `${f.stage}${f.boss ? ' · BOSS' : ''}${f.extra ? ' · 特殊' : ''}`), el('b', '', f.name));
  top.append(art, head, el('span', 'archive-stars', f.cleared ? `${'★'.repeat(f.stars)}${'☆'.repeat(3 - f.stars)}` : ''));
  c.append(top);
  const facts = el('dl', 'archive-facts');
  for (const [k, v] of [['首次通關', f.cleared ? (f.firstAt ? fmtDate(f.firstAt) : f.firstLabel) : '尚未通關'], ['最高分', f.best || '—'], ['討伐', `${f.clears} 勝 / ${f.tries} 戰`]]) { facts.append(el('dt', '', k), el('dd', '', String(v))); }
  c.append(facts);
  if (f.bio) c.append(el('p', 'archive-bio', f.bio));
  if (f.review) { const r = el('div', 'gugu-review is-small'); const av = el('span', 'gugu-review__avatar'); guguAvatar(av); const t = el('div'); const rt = el('p'); setParas(rt, f.review.text, 0); t.append(el('small', '', `咕咕書評 · ${f.review.label}`), rt); if (f.review.note) { const rn = el('p', 'gugu-review__note'); setParas(rn, f.review.note, 0); t.append(rn); } r.append(av, t); c.append(r); }
  return c;
}
function openArchive(tab = archiveTab) {
  if (!stories.now) {
    const previous = document.querySelector('dialog[open]'), route = location.hash;
    return usePart(stories, () => {
      if (route === location.hash && previous === document.querySelector('dialog[open]')) openArchive(tab);
    });
  }
  archiveTab = tab; resetNlLetters(); // 冬日第七章的信：重讀時七封都播
  guguAvatar(document.querySelector('#archive .gugu-avatar'));
  $('archive-greet').textContent = GUGU_GREETS[Math.floor(Math.random() * GUGU_GREETS.length)];
  renderArchive();
  if (!$('archive').open) { $('archive').showModal(); syncRoomActivity(); }
  showTip('archive', $('archive-body'));
}
document.querySelectorAll('[data-archive-tab]').forEach(t => t.addEventListener('click', () => { archiveTab = t.dataset.archiveTab; renderArchive(); }));
$('open-archive').addEventListener('click', () => { $('function-center').close(); openArchive('battle'); });
$('open-archive-battle').addEventListener('click', () => openArchive({ side: 'side', event: 'event' }[battleTab()] || 'battle')); // 在活動、支線分頁點就直接翻到那一頁
$('close-archive').addEventListener('click', () => $('archive').close());
$('archive').addEventListener('close', syncRoomActivity);

// ── 玩家指引：第一次打開的小恐龍解說、功能逐步出現、今天可以做的事
function automatedGuide() { return navigator.webdriver && !window.__testGuide; }
function tipText(f) { return f.named && playerName() ? withName(f.named) : f.tip; }
function showTip(id, host, where = 'prepend') {
  if (!host || firstRun.running() || !guide.tipWanted(state, id) || host.querySelector?.(`.guide-tip[data-tip="${id}"]`) || document.querySelector(`.guide-tip[data-tip="${id}"]`)) return;
  const f = guide.FEATURES[id];
  const card = document.createElement('div'); card.className = 'guide-tip'; card.dataset.tip = id;
  card.innerHTML = '<img class="guide-tip__dino" src="assets/mascot/dinosaur-idle.webp" alt=""><div><small></small><p></p></div><button type="button" class="guide-tip__ok">知道了</button>';
  card.querySelector('small').replaceChildren(featureIcon(f.icon), document.createTextNode(f.name));
  card.querySelector('p').textContent = f.first || tipText(f);
  card.querySelector('button').addEventListener('click', async () => { card.remove(); state = (await updateState(current => guide.markSeen(current, id))).state; });
  if (where === 'before') host.before(card); else if (where === 'after') host.after(card); else host.prepend(card);
}
// 解鎖表在 js/guide.js（12/22 健檢 E7）：還沒打開的入口掛 data-locked 收起來，各系統自己的顯示條件照舊
function applyGates() {
  const on = id => guide.isUnlocked(state, id); const lock = (id, yes) => document.getElementById(id)?.toggleAttribute('data-locked', yes);
  for (const id of guide.GATED) for (const el of guide.FEATURES[id].els || []) lock(el, !on(id));
  const fresh = !state.guide?.full && !automatedGuide(); // 剛開始玩的人：湘的委託、記憶檔案、化石有東西了才放
  lock('open-missions', fresh && !(state.missions.list.length && on('wheel')));
  lock('open-memories', fresh && !state.memories.length);
  lock('open-xia', fresh && !state.xia?.chapter && !on('battle')); // 夏宅首頁右邊就有；手記第一天只放 8 個入口，翻開過或認識 3 位才放進來
  lock('chip-fossil', fresh && !state.fossils && !on('fossils'));
  // 討伐分頁鎖著時，出門視窗的分頁列整個收起來
  $('errand-dialog').querySelector('.errand-tabs').hidden = !on('battle');
  renderJournal(fresh);
  if (!automatedGuide() && !firstRun.running() && guide.freshOf(state).length) void checkUnlocks();
}
// 手記：入口還少的時候不分組，最下面寫下一樣是什麼、還差幾位；設定收成一行，點開才展開
var settingsOpen = false; // 開遊戲時 renderAll 會比這一行先跑，不能用 let
function renderJournal(fresh) {
  let total = 0;
  for (const g of $('nav').querySelectorAll('.nav-group:not(#nav-settings)')) { const n = g.querySelectorAll('.nav__item:not([hidden]):not([data-locked])').length; g.hidden = !n; total += n; }
  $('nav').classList.toggle('is-few', fresh && total <= 8);
  const next = guide.nextUnlock(state);
  $('nav-next').hidden = !next; if (next) $('nav-next').textContent = `再認識 ${next.more} 位，就會打開${next.names.map(x => `「${x}」`).join('和')}。`;
  $('nav-settings').classList.toggle('is-folded', fresh); $('nav-fold').hidden = !fresh;
  $('nav-fold').setAttribute('aria-expanded', String(settingsOpen)); $('nav-settings-list').hidden = fresh && !settingsOpen;
}
$('nav-fold').addEventListener('click', () => { settingsOpen = !settingsOpen; renderJournal(true); if (settingsOpen) $('nav-settings').scrollIntoView({ block: 'nearest' }); });
var unlockBusy = false; var unlockQueue = [];
async function checkUnlocks() {
  if (unlockBusy) return; unlockBusy = true;
  try {
    const t = await updateState(current => guide.unlockNew(current));
    state = t.state;
    if (!t.result.length) return;
    const extra = t.result.filter(id => guide.FEATURES[id].quiet);
    unlockQueue.push(...t.result.filter(id => !guide.FEATURES[id].quiet).map((id, i) => ({ id, extra: i ? [] : extra }))); applyGates(); renderAll(); showNextUnlock();
  } finally { unlockBusy = false; }
}
function showNextUnlock(tries = 0) {
  if (!unlockQueue.length || $('unlock-dialog').open) return;
  if (popupBusy()) { if (tries < 40) setTimeout(() => showNextUnlock(tries + 1), 1500); return; }
  const { id, extra } = unlockQueue.shift(); const f = guide.FEATURES[id];
  $('unlock-icon').replaceChildren(featureIcon(f.icon)); $('unlock-title').textContent = `新功能：${f.name}`; $('unlock-tip').textContent = f.tip;
  $('unlock-more').hidden = !extra.length; $('unlock-more').textContent = extra.length ? `手記裡也多了：${extra.map(x => guide.FEATURES[x].name).join('、')}` : '';
  $('unlock-dialog').dataset.feature = id; $('unlock-dialog').showModal(); syncRoomActivity(); buzz([15, 30, 15]);
}
const OPEN_FEATURE = { errand: () => openErrands(), wheel: () => openWheel(), battle: () => { openErrands(); showErrandTab('battle'); }, archive: () => openArchive('battle'),
  kitchen: () => { openErrands(); showErrandTab('kitchen'); }, ocean: () => openOcean(), sudoku: () => openSudoku(), fossils: () => openFossils(), research: () => showView('research'), bingo: () => openBingo() };
$('unlock-go').addEventListener('click', () => { const id = $('unlock-dialog').dataset.feature; $('unlock-dialog').close(); OPEN_FEATURE[id]?.(); });
$('unlock-later').addEventListener('click', () => $('unlock-dialog').close());
$('unlock-dialog').addEventListener('close', () => { syncRoomActivity(); setTimeout(showNextUnlock, 300); });

// 今天可以做的事（健檢 E15）。kind＝三件事的哪一類，空白的只列在清單下面；urgent＝先提醒；spare＝沒別的才輪到
function todayItems() {
  const items = []; const today = todayKey(); const on = id => guide.isUnlocked(state, id);
  const add = (kind, key, label, detail, go, flag = '') => items.push({ kind, key, label, detail, urgent: flag === 'urgent', spare: flag === 'spare', go: () => { if ($('today-dialog').open) $('today-dialog').close(); go(); } });
  const owned = Object.keys(state.dex || {}).length; const toBattle = () => { openErrands(); showErrandTab('battle'); };
  if (giftDue()) add('', 'gift', giftReady(state, today) ? '領今天的見面禮' : '今天的簽到', on('checkin') ? `+${DAILY_GIFT} 能量，順便簽到` : `+${DAILY_GIFT} 能量`, collectGift);
  // 照顧
  const ready = $('enter-incubator').classList.contains('is-ready');
  if (state.eggOffer) add('care', 'offer', '挑一顆新的蛋', '小恐龍找到三顆蛋', () => showView('incubate'), 'urgent');
  else if (ready) add('care', 'hatch', '蛋可以破殼了', '去培育室迎接新夥伴', () => showView('incubate'), 'urgent');
  const done = state.wishes?.date === today ? state.wishes.done.length : 0;
  if (done < 3) add('care', 'wish', '完成一個今日願望', `今天 ${done} / 3，一個 +${wishEnergy(state)} 能量`, () => showView('wish'));
  if (!state.eggOffer && !ready && state.energy >= 10) add('care', 'feed', '幫蛋保溫', `手上有 ${state.energy} 能量`, () => showView('incubate'));
  const order = on('kitchen') && ordersToday(state, today).find(o => !o.done && orderStatus(state, o).ok);
  if (order) add('care', 'order', '煮一道有人點的菜', `${CHARACTERS[order.no].name}想吃${kitchen.dishById(order.dish).name}`, () => { openErrands(); showErrandTab('kitchen'); });
  const pettable = room.residents().filter(no => { const i = bondInfo(state, no, today); return i.left > 0 && !i.max; });
  if (pettable.length) { const no = pettable[0]; add('care', 'bond', `摸摸${todayName(no)}`, '今天還能加好感', () => { showView('home'); room.tell(no, `（${pronoun(no)}湊過來，等你摸摸頭。）`, 5000); }); }
  // 冒險
  if (on('errand') && owned) {
    const back = returned(state).length; const free = errandSlots(state) - (state.errands?.active?.length || 0);
    if (back) add('adventure', 'errand-back', '有人從外面回來了', `${back} 趟，收下帶回來的東西`, openErrands, 'urgent');
    else if (free > 0 && Object.keys(state.dex).some(no => CHARACTERS[no] && !allBusy().has(no))) add('adventure', 'errand', '派一位居民出門', `還可以派 ${free} 趟`, openErrands);
  }
  if (on('battle') && owned) {
    const backs = (state.battle?.active || []).filter(a => battle.isBack(a)).length; const wildLeft = (state.battle?.wild?.list || []).filter(w => !w.defeated).length;
    if (backs) add('adventure', 'battle-back', '討伐隊回來了', `${backs} 份戰報可以看`, toBattle, 'urgent');
    else if (battle.slotUse(state).used < battle.teamSlots(state) && wildLeft) add('adventure', 'battle', '討伐野生小怪', `今天還有 ${wildLeft} 隻，打贏拿徽章`, toBattle);
    const hero = HERO_SHOP.find(({ no }) => battle.heroStatus(state, no).ready);
    if (hero) add('', 'hero', `徽章夠換${CHARACTERS[hero.no].name}了`, '討伐的特訓與兌換', () => { toBattle(); $('open-train').click(); });
  }
  if (owned && state.bonus?.explored !== today) add('adventure', 'explore', '探索附近', '每天第一次會送一顆蛋', () => { showView('home'); $('explore').click(); });
  if (owned >= DICE_TEAM && diceOn(state) && diceStoryOpen()) { const tix = diceTixLeft(state); if (tix > 0 && tix !== Infinity) add('adventure', 'dice', '翻開《以龍之名》', `冒險卷還有 ${tix} 張，開放到 12/31`, () => showView('dice')); }
  if (tideOn() && owned && state.tide?.eggDay !== today) add('adventure', 'tide', '翻開《潮汐之下》', '今天讀完第一章，送一顆潮汐蛋', () => showView('tide'));
  if (on('sudoku') && sudokuOn()) { const left = DAILY_Q - dailyDone(state, today); if (left > 0) add('adventure', 'sudoku', '解一題數獨', `今天還有 ${left} 題，解完送能量`, () => openSudoku()); }
  // 夏宅：照顧＝叫回家吃飯（白天沒別的事才提）、冒險＝打工、故事＝今天家裡的事
  const xs = xiaHome(state); const toXia = (tab) => () => goXia(tab);
  if (xs.started) {
    if (xs.eat) add('care', 'xia-dinner', '叫哥哥們回家吃飯', `夏宅，${xs.night ? '今晚' : '今天'} ${xs.family - xs.away.length}／${xs.family} 人上桌`, toXia('table'), xs.night ? '' : 'spare');
    if (xs.back.length) add('adventure', 'xia-back', '有人打工回來了', `夏宅，${xs.back.length} 個人，看看帶了什麼`, toXia('home'), 'urgent');
    else if (xs.free.length) add('adventure', 'xia-job', '派哥哥出門打工', `夏宅，${xs.free.length} 個人在家`, toXia('city'));
    if (xs.next) add('story', 'xia-next', '夏宅可以翻下一章了', '夏宅資金存夠了', toXia('origin'));
    else if (xs.event) add('story', 'xia-event', '今天夏宅有一件小事', '挑一個人去處理', toXia('home'));
    if (xs.memory) add('story', 'xia-memory', '敲敲大哥的門', '夏宅，在「起源」下面，他抽屜裡有幾樣舊東西', toXia('origin'));
    if (xs.love) add('story', 'xia-love', '翻開《夏宅》第二季', '小湘長大以後，在「起源」最下面', toXia('origin'));
  }
  // 故事
  if (on('ocean') && !$('home-ocean').hidden && $('home-ocean').classList.contains('is-ready')) add('story', 'ocean', '撿今天的瓶中信', '首頁左邊的漂流瓶', () => openOcean());
  const unread = unreadCount(state, CHARACTERS); if (unread) add('story', 'letter', '讀一張新紙條', `還有 ${unread} 張沒讀`, () => { const next = allLetters(state, CHARACTERS).find(x => x.kind !== 'intro' && !state.letters.read.includes(x.id)); openLetterBox(); if (next) readLetter(next); });
  if (owned < DICE_TEAM && diceOn(state) && diceStoryOpen()) add('story', 'dice-open', '看《以龍之名》的開場', `認識 ${DICE_TEAM} 位就能出發`, () => showView('dice'));
  if (!xs.started) add('story', 'xia-open', '翻開《夏宅》', '六個哥哥還小的時候', toXia());
  if (on('archive') && archiveTabToRead()) add('story', 'archive', '重讀一篇看過的故事', '都收在故事檔案館', () => openArchive(archiveTabToRead()), 'spare');
  // 其他
  const growth = growthReady(); if (growth) add('', 'growth', `成長願望可以領 ${growth.energy} 能量`, '做完的目標還沒領', () => openGrowth(growth.chapter));
  if (on('wheel') && owned && spinsLeft(state) > 0) add('', 'wheel', '轉一次小恐龍轉盤', `今天還有 ${spinsLeft(state)} 次，押一點能量`, openWheel);
  return items;
}
function todayName(no) { const full = CHARACTERS[no].name; const short = pickName(no); return full.length <= 6 ? full : short.length <= 6 ? short : '首頁的居民'; }
// 檔案館翻開哪一頁：看過支線先翻支線，再來是活動、討伐、小湘、旅行；都沒有就不提
function archiveTabToRead() {
  if (Object.keys(state.side?.seen || {}).length) return 'side';
  if (Object.values(state.events || {}).some(e => Object.keys(e?.story || {}).length)) return 'event';
  if (Object.keys(state.battle?.story || {}).length) return 'battle';
  if (Object.values(state.affection || {}).some(x => levelOf(x?.pts || 0) >= 3)) return 'bond';
  return Object.keys(state.errands?.stories || {}).length ? 'travel' : '';
}
// 成長願望做完還沒領的（前面沒做完的章節也算）
function growthReady() {
  const closed = new Set((state.player.chapters || []).map(String)); let n = 0, chapter = 0;
  for (let lv = 1; lv <= playerLevel(state); lv++) {
    const c = closed.has(String(lv)) ? 0 : growthGoals(lv).goals.filter(g => { const p = goalProgress(state, g); return p.complete && !p.claimed; }).length;
    if (c && !chapter) chapter = lv; n += c;
  }
  return n ? { energy: n * GROWTH_ENERGY, chapter } : null;
}
function openGrowth(chapter) { viewedChapter = chapter; showView('wish'); showWishTab('growth'); renderGrowth(); }
// 能量用完的時候指一條最近的路（健檢 E15）：照這個順序，第一個現在拿得到的
function energyWay() {
  const today = todayKey();
  if (giftReady(state, today)) return { text: '領今天的見面禮', gain: DAILY_GIFT, go: collectGift };
  const growth = growthReady(); if (growth) return { text: '去領成長願望', gain: growth.energy, go: () => openGrowth(growth.chapter) };
  const ach = guide.isUnlocked(state, 'achievements') ? achievementStatus(state, CHARACTERS).filter(a => a.done && !a.claimed).reduce((n, a) => n + a.reward, 0) : 0;
  if (ach) return { text: '去領成就', gain: ach, go: () => openAchievements() };
  if (todaysWishes().some(w => !w.done)) return { text: '完成一個今日願望', gain: wishEnergy(state), go: () => showView('wish') };
  if (snapsToday(state, today) < SNAP.perDay) return { text: '隨手收藏一張', gain: SNAP.reward, go: () => { showView('wish'); showWishTab('daily'); document.querySelector('.snap-card')?.scrollIntoView({ block: 'center' }); } };
  return null;
}
function renderToday() {
  const items = todayItems(); const pick = threeOf(items, doneToday(state), { steady: Object.keys(state.dex || {}).length < 5 });
  todayStrip().render(items, pick, { hidden: !state.seenIntro || firstRun.running() || !pick.three.length });
}
var todayUI;
function todayStrip() {
  if (!todayUI) todayUI = createToday({ host: $('today-strip'), dialog: $('today-dialog'), onOpen: () => { renderToday(); setTimeout(syncRoomActivity); } });
  return todayUI;
}
// 看劇場、重讀檔案館：算今天的「故事」
async function markStory() { if (doneToday(state).story) return; sameStage(await updateState(current => markToday(current, 'story'))); renderToday(); }
$('archive-body').addEventListener('toggle', e => { if (e.target.open && e.target.matches?.('.archive-story')) void markStory(); }, true);
$('close-today').addEventListener('click', () => $('today-dialog').close());
$('today-dialog').addEventListener('close', syncRoomActivity);
let todaySoon = 0; onSave(() => { clearTimeout(todaySoon); todaySoon = setTimeout(renderToday, 120); }); // 做完一件就換下一件，不用等下次重畫
setInterval(() => { if (!document.hidden) { renderToday(); renderHomeEvent(); } }, 60 * 1000); // 首頁活動卡：停在首頁跨過開跑時間也會換成「活動進行中」
// 玩法指南：各功能說明（還沒解鎖的會寫解鎖條件）
function renderGuideFeatures() {
  const avail = { dice: () => diceOn(state), sudoku: () => sudokuOn(), ocean: () => oceanOn(), xia: () => xiaOn() }; // when：還沒開放的玩法不寫進指南
  $('guide-features').replaceChildren(...Object.entries(guide.FEATURES).filter(([, f]) => !f.when || avail[f.when]?.()).map(([id, f]) => {
    const open = guide.isUnlocked(state, id);
    const card = document.createElement('div'); card.className = `guide-feature${open ? '' : ' is-locked'}`;
    card.innerHTML = '<b></b><p></p>';
    card.querySelector('b').replaceChildren(featureIcon(f.icon), document.createTextNode(`${f.name}${open ? '' : '（還沒出現）'}`));
    card.querySelector('p').textContent = open ? tipText(f) : `${guide.unlockTextOf(id)}後就會出現。`;
    return card;
  }));
}
$('open-tutorial').addEventListener('click', renderGuideFeatures);
document.getElementById('tutorial-more')?.addEventListener('click', renderGuideFeatures);
