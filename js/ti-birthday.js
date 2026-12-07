// ㄊㄧ生日特別篇《本日壽星，依法不得上班》（湘 12/7 企劃，選範圍 A）
// 頁間居民幸福管理局的公文審核小遊戲：核准／退件／補件，四數值，正式回覆＋只有玩家看得到的內心小劇場，
// 多結局＋TRUE END、PD 隱藏收藏小卡、結局送生日限定居民（不抽卡）。
// 遊戲裡名字一律寫「ㄊㄧ」（湘規定），不放年齡。案件稿 /mnt/project-files/ti-birthday/CASES.md
// 只動 state.tiBday = { run, endings: {id: iso}, pd: {id: iso}, runs, gifted: {key: iso} }；畫面在 js/ti-bureau.js
import { IS_TEST } from './test-server.js';

export const TI_BDAY_LIVE = true; // 湘 12/7 16:49 說「上」：12/16 00:00 自動開
export const START = Date.parse('2026-12-16T00:00:00+08:00');
export const END = Date.parse('2026-12-20T00:00:00+08:00'); // 湘 12/7：12/16 00:00～12/19 23:59（冬日奇譚 12/20 12:00 開）
export const DAY_MS = 864e5;
export const bdayOn = (now = Date.now()) => IS_TEST || (TI_BDAY_LIVE && now >= START && now < END);

// 生日限定居民（立繪來了再上架，把編號填進來；沒填或還沒上架就先不送）
export const REWARD_NOS = { first: '130', three: '131', true: '132', pd: '133' }; // pd：PD 小卡十張收齊（湘 12/7）

export const STATS = [
  { key: 'eff', name: '行政效率' },
  { key: 'anx', name: 'ㄊㄧ焦慮值' },
  { key: 'joy', name: '生日幸福值' },
  { key: 'bond', name: '友情默契值' },
];
export const START_STATS = { eff: 50, anx: 10, joy: 20, bond: 60 };
export const CHOICES = [
  { key: 'approve', name: '核准' },
  { key: 'reject', name: '退件' },
  { key: 'amend', name: '補件' },
];

export const OPENING = {
  head: '頁間居民幸福管理局　函',
  to: '受文者：ㄊㄧ',
  subject: '主旨：有關ㄊㄧ先生生日一案，請依說明辦理。',
  items: [
    '一、查當事人與本局小湘已維持友好關係十五年，迄今尚未絕交。',
    '二、為保障當事人生日權益，即日起暫停其一切行政業務。',
    '三、當事人應配合接受祝福、食用蛋糕及收受禮物，不得無故拒絕。',
    '四、本案不得退件。',
  ],
  after: [
    'ㄊㄧ看完，三秒沒動。',
    'ㄊㄧ：「湘，妳是不是又太閒？」',
    '這份公文沒有發文字號。系統判定程序錯誤，整座管理局跟著當機。下班前，ㄊㄧ得把卡住的案件一件一件審完，才能合法過生日。',
  ],
};

const c = (id, day, title, from, body, formal, inner, approve, reject, amend, extra = {}) => ({ id, day, title, from, body, formal, inner, opts: { approve, reject, amend }, ...extra });
const o = (d, r) => ({ d, r });
export const DAYS = ['12/16 上午・收文', '12/17 下午・會辦', '12/18 傍晚・會稿', '12/19 下班前・決行'];
export const CASES = [
  c('BD-001', 0, '生日蛋糕採購申請', '小湘', '申請採購直徑三公尺的生日蛋糕一個。備註：越大越好。', '考量實際需求，建議酌減採購規模。', '湘到底要餵幾個人？',
    o({ joy: 15, eff: -10, anx: 10 }, '總務科去量大門寬度了。'), o({ eff: 5, joy: -5, bond: -5 }, '退件單背面多了一個哭臉，又送回來了。'), o({ anx: 5, bond: 5 }, '請附食用人數。小湘回：「全部的人。」')),
  c('BD-002', 0, '壽星強制休假一日申請', '小湘', '申請理由：他今天生日。檢附文件：無。', '本案未載明日期，請申請人補正。', '妳至少把日期填一下吧？',
    o({ joy: 10, anx: -5, eff: -5 }, '系統顯示：壽星休假中。ㄊㄧ還坐在位子上。'), o({ eff: 5, anx: 5, joy: -5 }, '小湘把同一份申請又印了一張。'), o({ bond: 10 }, '補回來的日期欄寫：「每年的今天」。')),
  c('BD-003', 0, '永遠缺一頁的公文', '不詳', '第二頁後面接第四頁。', '本件頁數不全，依規定退回補正。', '第三頁去哪了。為什麼我現在一直在想第三頁。',
    o({ eff: 5, anx: 15 }, '第三頁沒有出現。ㄊㄧ午餐時又想了一次。'), o({ eff: 5, anx: 5 }, '明天早上它又回到桌上，這次少的是第五頁。'), o({ anx: 10 }, '補回來的第三頁有了，第六頁不見了。'), { monster: true }),
  c('BD-004', 0, '會議室借用申請', '徐汀云', '借用第二會議室。用途：第一百零三個問題。時間：ㄊㄧ午休時間。', '午休時段原則上不開放借用。', '他要問我什麼？我上週是不是回錯信了？',
    o({ joy: 10, anx: 10 }, '問題是：「你喜歡哪一種蛋糕？」ㄊㄧ答不出來，汀云記下「待補」。'), o({ eff: 5 }, '問題寫在便利貼上，貼在螢幕正中間。'), o({ bond: 5, anx: 5 }, '補件說明：「問題是驚喜，不能先附。」')),

  c('BD-005', 1, '按錯的寄送鍵', '寄件備份', '信件已寄出。主旨「敬請惠存」打成「敬請慧存」。', '已另函更正，造成不便，敬請見諒。', '已讀十二個人。現在十三個。',
    o({ anx: 15, eff: 5 }, '收件人裡有局長。局長回了一個讚。'), o({ anx: 10 }, '寄出去的信退不回來。'), o({ eff: 5, anx: 5 }, '更正函也有一個錯字。'), { monster: true }),
  c('BD-006', 1, '生日歌練唱場地申請', '簡牧陽', '於本局大廳練唱生日快樂歌。參與人數：全局。', '大廳屬公共空間，練唱音量請勿影響洽公民眾。', '拜託不要在我面前唱。我眼睛要看哪裡？',
    o({ joy: 15, anx: 15 }, '練到第三遍，有人在「ㄊㄧ」那個字升了 Key。'), o({ eff: 5, joy: -5 }, '改到茶水間練。茶水間就在ㄊㄧ座位旁邊。'), o({ bond: 5 }, '補件內容：歌詞第二段（自己寫的，請先審）。')),
  c('BD-007', 1, '尷尬的電梯', '電梯', '本電梯每層樓都停。同梯人員：主任。', '主任好，今天天氣不錯。', '還有六層。',
    o({ anx: 10, eff: 5 }, '主任說：「對啊。」電梯停在四樓，沒人進來。'), o({ anx: 5 }, 'ㄊㄧ改走樓梯，在三樓遇到主任。'), o({ anx: 10, bond: 5 }, '小湘從門縫擠進來，跟主任聊了五層樓的布丁。'), { monster: true }),
  c('BD-008', 1, '禮物遞送路線核備', '程不言', '禮物遞送須經過ㄊㄧ座位，請核准路線，並承諾「不要先拆」。附件：法律意見書三頁。', '本局尊重申請人意見，惟拆封時點由收件人決定。', '一個律師寫了三頁，叫我不要拆禮物。',
    o({ bond: 10, joy: 5 }, '禮物放到桌上。ㄊㄧ把它往裡面推了五公分。'), o({ eff: 5, bond: -5 }, '程不言補了第四頁。'), o({ anx: 5, joy: 5 }, '請附禮物尺寸。回覆：「不予提供。」')),

  c('BD-009', 2, '無限增殖的待辦事項', '待辦清單', '每處理一件，清單會長出兩件。', '已列入管制，將依序辦理。', '我剛剛劃掉一件，它長出兩件。這不公平。',
    o({ eff: 10, anx: 10 }, '清單變成十七件。第十七件是「整理清單」。'), o({ anx: 5, joy: 5 }, '清單沒有變短，可是ㄊㄧ去倒了一杯熱水。'), o({ bond: 10 }, '小湘拿紅筆把十件改成「生日過完再說」。'), { monster: true }),
  c('BD-010', 2, '不知道吃什麼', '壽星的胃', '壽星晚餐地點未定，已討論四十分鐘。', '建請相關單位提供三個選項，以利決策。', '隨便。不要火鍋。也不要太遠。',
    o({ joy: 10, eff: -5 }, '小湘選了火鍋。'), o({ anx: 10 }, '又討論了二十分鐘。'), o({ bond: 10, joy: 5 }, '三個選項都是小湘想吃的。ㄊㄧ挑了第二個。'), { monster: true }),
  c('BD-011', 2, '慶生驚喜保密切結書', '游未遲', '本人承諾不洩露驚喜內容。附註：驚喜在你右邊抽屜。', '本人已閱，將配合保密。', '……我現在不能打開右邊抽屜了。',
    o({ joy: 10, anx: 5 }, 'ㄊㄧ整個下午都用左邊抽屜。'), o({ bond: -5, eff: 5 }, '游未遲說：「那我放到左邊。」'), o({ bond: 5, joy: 5 }, '補件：「抽屜要等下班才開。」')),
  c('BD-012', 2, '昨天應該這樣說', '睡前回憶', '每晚 23:47 自動重播一段對話。', '本件屬過去事項，不予受理。', '她問我今天好嗎，我說還好。我應該說「還好，妳呢」。',
    o({ anx: 15 }, '今晚又重播了一次。'), o({ anx: -5, eff: 5 }, '重播改到 23:52。'), o({ bond: 10, anx: -10 }, '小湘傳訊息：「我很好喔，你呢？」重播停了。'), { monster: true }),

  c('BD-013', 3, '星期一的陰影', '星期一', '今天星期三。本件於假日亦持續存在。', '本日非星期一，本件應屬無效。', '可是後天就星期五，然後就星期一了。',
    o({ anx: 10 }, '它跟著ㄊㄧ回家，坐在玄關。'), o({ eff: 5 }, '它說它禮拜一再來。'), o({ bond: 5, joy: 5 }, '小湘在它背後貼了一張「本週停班」。'), { monster: true }),
  c('BD-014', 3, '明天才會發生的災難', '明天', '預計明天發生。目前狀態：尚未發生。', '本件尚未發生，暫無處理依據。', '但如果發生了呢。如果明天電腦打不開呢。',
    o({ anx: 15, eff: 5 }, 'ㄊㄧ把明天的檔案先備份了兩份。'), o({ anx: 5 }, '它說：「那我明天再來。」'), o({ bond: 5, anx: -5 }, '小湘：「明天的事明天我陪你處理啦。」'), { monster: true }),
  c('BD-015', 3, '壽星加班申請', 'ㄊㄧ', '申請於生日當天加班兩小時，處理積案。', '本人自願加班，以利業務推動。', '反正回家也是在想公文。',
    o({ eff: 15, joy: -15 }, '兩小時後，辦公室只剩ㄊㄧ跟一個三公尺的蛋糕盒。'), o({ joy: 15, eff: -10 }, '壽星駁回了自己的申請。'), o({ bond: 10 }, '理由欄被小湘補上：「不准。」')),
  c('BOSS', 3, '尚未發生的一切', '萬一', '由無數個「萬一」組成。萬一明天下雨。萬一講錯話。萬一大家其實很忙。', '本件尚待評估。', '……',
    o({ anx: 20 }, '「萬一」蓋了章，排進明天的待辦。'), o({ eff: 10 }, '退回去的「萬一」從門縫又塞了一張進來。'), o({ anx: 5, bond: 5 }, '補件：請列出所有的萬一。清單還在寫。'), { monster: true, boss: true }),
];
export const SIANG_FROM = '小湘';
export const BOSS_SIANG = { key: 'siang', name: '交給小湘', need: 80, r: '小湘拉開ㄊㄧ的抽屜，把「萬一」一張一張收進去，最後一張壓在游未遲放的禮物下面，關上。小湘：「好了，明天再拿出來擔心。今天你生日。」' };

export const ENDINGS = {
  END04: { no: 'END 04', name: '焦慮值已超出系統上限', text: '系統跳出紅框：「壽星需要喝水。」小湘端著水站在旁邊。' },
  TRUE: { no: 'TRUE END', name: '本案無結案日期', text: '所有生日公文處理完畢，桌上還剩一份文件。' },
  END03: { no: 'END 03', name: '壽星拒絕加班', text: 'ㄊㄧ六點整關電腦。蛋糕沒吃到，可是準時。' },
  END02: { no: 'END 02', name: '本案退回補正', text: '所有案件都卡在補件。小湘：「好啦，明年再補。」' },
  END05: { no: 'END 05', name: 'ㄊㄧ局長的一日特權', text: '局長宣布今日由壽星代理局長。ㄊㄧ的第一個命令：「大家準時下班。」第二個：「蛋糕切小塊一點。」' },
  END01: { no: 'END 01', name: '準時下班', text: '公文審完了，五點五十九分。ㄊㄧ說：「好，下班。」小湘在門口等。' },
};
export const ENDING_FOSSILS = 50; // 湘 12/7 選 A：每個結局第一次達成送 50 化石（六個共 300）
export const ENDING_ORDER = ['END01', 'END02', 'END03', 'END04', 'END05', 'TRUE'];

// TRUE END：湘的原文（只把名字換成ㄊㄧ）
export const RENEWAL = {
  head: '頁間居民幸福管理局',
  title: '長期友好關係續約申請書',
  rows: [
    ['申請人', '小湘、ㄊㄧ'],
    ['原契約期限', '十五年'],
    ['續約期限', '無限期'],
    ['續約費用', '偶爾吃飯、偶爾聊天、偶爾互相吐槽。'],
    ['特別約定', '允許彼此忙碌、改變、犯錯，也允許彼此擁有不同的人生。不因聯絡頻率而取消好友資格。'],
  ],
  stamp: '永久核准',
  credits: ['十五年前，我們沒有填寫任何申請書，就成為了朋友。', '十五年後，也不需要。', '生日快樂，ㄊㄧ。'],
};

export const PD = [
  { id: 'PD-001', name: '提前焦慮的ㄊㄧ', line: '明天的事情今天就要開始擔心。', how: '處理「明天才會發生的災難」' },
  { id: 'PD-002', name: '社交電量耗盡', line: '我今天已經跟三個人講話了。', how: '處理「尷尬的電梯」' },
  { id: 'PD-003', name: '表面和善', line: '好喔。', how: '同一輪核准 6 件' },
  { id: 'PD-004', name: '內心批判大師', line: '……這合理嗎？', how: '核准三公尺蛋糕' },
  { id: 'PD-005', name: '事後諸葛ㄊㄧ', line: '我剛剛應該那樣回的。', how: '處理「昨天應該這樣說」' },
  { id: 'PD-006', name: '被小湘拖走', line: '我就知道。', how: '達成 END 05' },
  { id: 'PD-007', name: '十五年受害者', line: '我當初到底怎麼認識她的？', how: '同一輪把小湘的兩件申請都退件' },
  { id: 'PD-008', name: '口嫌體正直', line: '算了，陪她去好了。', how: '加班申請被補上「不准」' },
  { id: 'PD-009', name: '準時下班的信仰', line: '有什麼事情明天再說。', how: '達成 END 01 或 END 03' },
  { id: 'PD-010', name: '永久好友', line: '……明年也一起過生日吧。', how: '達成 TRUE END' },
];

const clamp = (n) => Math.max(0, Math.min(100, n));
const iso = (now) => new Date(now).toISOString();
export function tiState(state) {
  const t = state.tiBday || (state.tiBday = {});
  t.endings ||= {}; t.pd ||= {}; t.gifted ||= {}; t.runs = t.runs | 0;
  return t;
}
// 今天開到第幾件（12/16 四件、每天多四件；測試服全開）
export function openCount(now = Date.now(), test = IS_TEST) {
  if (test) return CASES.length;
  if (now < START) return 0;
  return Math.min(CASES.length, (Math.floor((now - START) / DAY_MS) + 1) * 4);
}
export function startRun(state, now = Date.now()) {
  const t = tiState(state);
  t.run = { i: 0, s: { ...START_STATS }, cnt: { approve: 0, reject: 0, amend: 0 }, siang: { approve: 0, reject: 0 }, at: iso(now) };
  t.runs += 1;
  return t.run;
}
export const currentCase = (state) => { const r = state.tiBday?.run; return r && !r.end ? CASES[r.i] : null; };
export const canSiang = (state) => { const r = state.tiBday?.run; return Boolean(r && CASES[r.i]?.boss && r.s.bond >= BOSS_SIANG.need); };

function grantPd(t, id, now, out) { if (!t.pd[id]) { t.pd[id] = iso(now); out.pd.push(id); } }
export function endingFor(run, siang = false) {
  if (run.s.anx >= 100) return 'END04';
  if (siang) return 'TRUE';
  if (run.cnt.reject >= 8) return 'END03';
  if (run.cnt.amend >= 8) return 'END02';
  if (run.s.joy >= 80) return 'END05';
  return 'END01';
}
function finish(state, t, run, endId, now, out) {
  run.end = endId; out.ending = endId;
  const first = !t.endings[endId];
  if (first) { t.endings[endId] = iso(now); state.fossils = (state.fossils || 0) + ENDING_FOSSILS; out.fossils = ENDING_FOSSILS; }
  out.newEnding = first;
  if (endId === 'END05') grantPd(t, 'PD-006', now, out);
  if (endId === 'END01' || endId === 'END03') grantPd(t, 'PD-009', now, out);
  if (endId === 'TRUE') grantPd(t, 'PD-010', now, out);
}
// 生日限定居民：任一結局→first（130）、三種結局→three（131）、TRUE END→true（132）、PD 十張→pd（133）（還沒上架的先不送，之後補發）
export function rewardsDue(state, characters = {}) {
  const t = tiState(state); const n = Object.keys(t.endings).length; const out = [];
  const want = { first: n >= 1, three: n >= 3, true: Boolean(t.endings.TRUE), pd: PD.every((p) => t.pd[p.id]) };
  for (const k of ['first', 'three', 'true', 'pd']) {
    const no = REWARD_NOS[k];
    if (!want[k] || !no || !characters[no] || t.gifted[k]) continue;
    out.push({ key: k, no });
  }
  return out;
}
export function grantRewards(state, characters = {}, now = Date.now()) {
  const t = tiState(state); const due = rewardsDue(state, characters); const out = [];
  for (const { key, no } of due) {
    t.gifted[key] = iso(now);
    if (state.dex?.[no]) continue;
    const gifts = state.gifts || (state.gifts = { eggs: [] }); gifts.eggs ||= [];
    if (!gifts.eggs.some((e) => e.character === no)) { gifts.eggs.push({ egg: 'keepsake', character: no, from: 'event:ti-bday', at: iso(now) }); out.push(no); }
  }
  return out;
}
// 審一件。choice：approve／reject／amend／siang（只有 BOSS、默契夠才有）
// caseId：畫面上那件公文的編號；跟存檔裡目前那件不同就不審（湘 12/7 抓到連點會把下一件也審掉）
export function decide(state, choice, now = Date.now(), { test = IS_TEST, caseId = null } = {}) {
  const t = tiState(state); const run = t.run; if (!run || run.end) return null;
  const cs = CASES[run.i]; if (!cs || run.i >= openCount(now, test)) return null;
  if (caseId && cs.id !== caseId) return null;
  const out = { id: cs.id, choice, d: {}, r: '', pd: [], ending: null, newEnding: false };
  if (choice === 'siang') {
    if (!canSiang(state)) return null;
    out.r = BOSS_SIANG.r; run.i += 1; finish(state, t, run, 'TRUE', now, out); return out;
  }
  const opt = cs.opts[choice]; if (!opt) return null;
  for (const [k, v] of Object.entries(opt.d)) { run.s[k] = clamp(run.s[k] + v); }
  out.d = opt.d; out.r = opt.r; run.cnt[choice] += 1;
  if (cs.from === SIANG_FROM && (choice === 'approve' || choice === 'reject')) run.siang[choice] += 1;
  if (cs.id === 'BD-014') grantPd(t, 'PD-001', now, out);
  if (cs.id === 'BD-007') grantPd(t, 'PD-002', now, out);
  if (run.cnt.approve >= 6) grantPd(t, 'PD-003', now, out);
  if (cs.id === 'BD-001' && choice === 'approve') grantPd(t, 'PD-004', now, out);
  if (cs.id === 'BD-012') grantPd(t, 'PD-005', now, out);
  if (run.siang.reject >= 2) grantPd(t, 'PD-007', now, out);
  if (cs.id === 'BD-015' && choice === 'amend') grantPd(t, 'PD-008', now, out);
  run.i += 1;
  if (run.s.anx >= 100) finish(state, t, run, 'END04', now, out);
  else if (cs.boss) finish(state, t, run, endingFor(run), now, out);
  return out;
}

// 生日信（湘寫原文，還沒交；有了填 body 就會送）、12/16 當天登入送稱號
export const LETTER_ID = 'bday-ti-2026';
export const LETTER_GIFT = { type: 'fossils', amount: 100 };
// 湘 12/7：12/16 打開遊戲跳一張小湘的紙條，介紹活動
export const LETTER = {
  title: '今天要請你幫一個忙',
  from: '小湘',
  body: `嗨～是我，小湘！

今天 12 月 16 日，是我認識十五年的好朋友ㄊㄧ的生日！

ㄊㄧ在頁間居民幸福管理局上班，是一個很認真的公務員。認真到什麼程度呢？明天的事，他今天就會先擔心一遍。

所以我寄了一份公文給他：今天，你不准上班。

結果我忘記寫發文字號，整個管理局當機了……現在他桌上卡了一大疊奇怪的公文，要全部審完，才能合法過生日。

可以拜託你去幫他嗎？點首頁那張「審公文」的卡片就能進去。

每份公文都可以核准、退件或補件。他嘴巴上說的話跟心裡想的不太一樣，你兩邊都看得到。這是我們的秘密喔。

審出不同的結局，會有不同的居民來你家；把他心裡的小劇場卡片收齊，也有驚喜。

活動到 12/19 晚上 11:59。

偷偷跟你說：他每次都說「湘，妳先不要」，可是每一年，他都還是會陪我過。

—— 小湘

附上一點化石，是幫忙的謝禮。`,
};
// 湘 12/7：ㄊㄧ本人的生日信（湘寫原文），打出 TRUE END 才寄（信末核准續約申請書），附 100 化石
export const TI_LETTER_ID = 'bday-ti-2026-ti';
export const TI_LETTER_GIFT = { type: 'fossils', amount: 100 };
export const TI_LETTER = {
  title: '致翻開這一頁的研究者',
  from: 'ㄊㄧ',
  body: `致翻開這一頁的研究者：

12 月 16 日是我的生日。

原本沒有特別安排，想說和平常一樣，吃頓喜歡的飯、喝杯飲料，有空就休息一下。畢竟生日每年都有，實在不用特地為我準備什麼。

但顯然，小湘並不接受這個說法。

認識她十五年，我以為自己已經很習慣她突如其來的點子，沒想到今年連幸福管理局都成立了。收到那些申請書的時候，我確實有認真思考過，究竟是哪個環節出了問題，才會讓過生日這件事變成一項行政業務。

也辛苦你了，還要陪她一起處理這些亂七八糟的公文。

不過，仔細想想，能夠被人記得生日，有人願意花時間準備這些事情，確實是一件值得高興的事。

十五年來，我們各自有了不同的生活，見面的時間也不像以前那麼容易安排。有時候光是約一頓飯，就得翻好幾個星期的行事曆。但每次見面，她還是有講不完的事情，我也還是會聽她講完。

大概明年也是這樣吧。

至於你，謝謝你願意翻開這一頁，認識我們，也陪我們過這次生日。

隨信附上一點小禮物，請直接收下，不必填寫申請書，也不用檢附任何證明文件。

如果今天剛好有空，也替自己買一份喜歡的點心吧。就當作我們隔著書頁，一起吃了生日蛋糕。

最後，關於那份長期友好關係續約申請書，我已經核准了。

以後不用再送件，永久有效。

幸福管理局　承辦人 ㄊㄧ`,
};
export const TITLE_KEY = 'special:ti-bday';
export const TITLE_NAME = '本日壽星';
const TITLE_END = Date.parse('2026-12-17T00:00:00+08:00');
export const titleDue = (state, now = Date.now()) => bdayOn(now) && (IS_TEST || now < TITLE_END) && Boolean(state.seenIntro) && !state.tiBday?.title;
const hasMail = (state, id) => (state.letters?.mail || []).some((m) => m.id === id);
export const letterDue = (state, now = Date.now()) => Boolean(LETTER.body) && bdayOn(now) && Boolean(state.seenIntro) && !hasMail(state, LETTER_ID);
export const tiLetterDue = (state) => Boolean(state.tiBday?.endings?.TRUE) && Boolean(state.seenIntro) && !hasMail(state, TI_LETTER_ID);
export function checkIn(state, now = Date.now()) {
  const out = { letter: false, ti: false, title: false };
  if (letterDue(state, now) && Array.isArray(state.letters?.mail)) { state.letters.mail.push({ id: LETTER_ID, title: LETTER.title, from: LETTER.from, body: LETTER.body, at: iso(now), gift: LETTER_GIFT }); out.letter = true; }
  if (tiLetterDue(state) && Array.isArray(state.letters?.mail)) { state.letters.mail.push({ id: TI_LETTER_ID, title: TI_LETTER.title, from: TI_LETTER.from, body: TI_LETTER.body, at: iso(now), gift: TI_LETTER_GIFT }); out.ti = true; }
  if (titleDue(state, now)) { tiState(state).title = iso(now); out.title = true; }
  return out;
}
export const hasTitle = (state) => typeof state.tiBday?.title === 'string';
