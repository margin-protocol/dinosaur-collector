// 新玩家的第一次（12/22 健檢 E5＋E8＋E13，湘 12/23 選做）：
// 收信（附 35 能量）→ 培育 65 / 100 → 一個願望 → 孵化、問「我要怎麼叫你？」→ 派她去便利商店 → 她出門了，先去挑下一顆蛋（或放到主畫面）。
// - 走到哪一步由存檔推算（stepOf），中途關掉再打開會接在對的畫面
// - 一次只給一顆按鈕；節日蛋、活動卡、轉盤、數獨這些等第二次打開遊戲才出現（quiet）
// - 已經在玩的人不會進來。自動化測試預設關閉，tests/first-run.cjs 用 __testFirstRun 打開
import { WISH_POOL, todayKey, wishById } from './wishes.js';
import { claimGift } from './energy.js';
import { ensureDaily } from './progression.js';
import { depart, isBack } from './errands.js';
import { unlockAll, unlockNew } from './guide.js';
import { checkIn } from './checkin.js';
import { restartToday } from './today.js';
import { playerName, setPlayerName, withName, DEFAULT_NAME } from './player-name.js';

export const LETTER_ENERGY = 35; // 信裡附的能量：35 ＋ 見面禮 30 ＋ 一個願望 35 ＝ 第一顆蛋需要的 100
const AWAY = 10 * 60 * 1000; // 離開這麼久再回來，就算第二次打開

const automated = () => typeof navigator !== 'undefined' && navigator.webdriver && !globalThis.__testFirstRun;
const met = (s) => s.hatched > 0 || Object.keys(s.dex || {}).length > 0;

export const wanted = (s) => !automated() && !s.seenIntro && !s.firstRun && !met(s);
export const running = (s) => Boolean(s.firstRun && !s.firstRun.done);

// meet 可以破殼／feed 手上有能量／wish 去完成願望 → name 問名字 → trip 派她出門 → rest 她出門了、去挑蛋
export function stepOf(s, needed) {
  if (!running(s)) return null;
  if (!met(s)) return s.egg.warmth >= needed ? 'meet' : s.energy > 0 ? 'feed' : 'wish';
  return !s.firstRun.named ? 'name' : !s.firstRun.trip ? 'trip' : 'rest';
}

// ── 存檔（都在 updateState 裡呼叫）
// 收下信：35 能量和今天的見面禮 30 一起倒進蛋裡，畫面再分兩次演
export function begin(s, needed, today = todayKey()) {
  if (s.seenIntro || s.firstRun) return null;
  s.seenIntro = true;
  s.firstRun = { v: 1, at: new Date().toISOString() };
  s.tutorial = { version: 1, status: 'paused', visitedEgg: true }; // 這條路走完就不用再帶一次；旅程指南還是可以重看
  s.energy += LETTER_ENERGY;
  const gift = claimGift(s, today); checkIn(s); // 見面禮和簽到一起（跟平常一樣）
  const poured = Math.max(0, Math.min(s.energy, needed - s.egg.warmth));
  s.energy -= poured; s.egg.warmth += poured; s.player.stats.fed += poured;
  easyWish(s, today);
  return { poured, parts: [LETTER_ENERGY, gift].filter(Boolean) };
}

// 第一個願望固定是單一顏色：不用湊兩色，也不會抽到只有早上或晚上拍得到的
const hardWish = (s) => { const id = s.wishes?.ids?.[0]; return Boolean(id) && !s.wishes.done.includes(id) && wishById(id)?.kind !== 'color'; };
export function easyWish(s, today = todayKey()) {
  ensureDaily(s, today);
  if (!hardWish(s)) return false;
  s.wishes.ids[0] = WISH_POOL[Number(today.replaceAll('-', '')) % WISH_POOL.length].id;
  return true;
}

// 我會玩：不帶路，功能全部打開（信裡的 35 能量留在手上）
export function skipAll(s) {
  const now = new Date().toISOString();
  if (!s.firstRun) s.energy += LETTER_ENERGY;
  s.seenIntro = true;
  s.firstRun = { ...(s.firstRun || { v: 1, at: now }), done: now, skip: true };
  s.tutorial = { version: 1, status: 'paused', visitedEgg: true };
  unlockAll(s);
}

// 第一趟出門：固定去便利商店一小時。回來那句接著「我去買布丁」說
export function sendOut(s, now = new Date()) {
  const no = Object.keys(s.dex)[0];
  const errand = depart(s, { place: 'conv', nos: [no] }, now);
  if (typeof errand === 'string') return null;
  errand.loot.line = '布丁買回來了！……可是回來的路有點長。';
  errand.loot.snack = 1;
  s.firstRun.trip = errand.id;
  unlockNew(s); // 剛剛已經用過出門了，不用再跳一次「新功能」
  return errand;
}
// 家裡有她在了，再請小恐龍講「點她、摸摸頭、餵布丁」（舊教學的最後一步）
const finish = (s) => { if (running(s)) { s.firstRun.done = new Date().toISOString(); restartToday(s); } };
const teachHome = (s) => { if (s.tutorial?.status === 'paused' && !s.firstRun?.skip) s.tutorial.status = 'active'; };
export const firstTrip = (s) => (s.errands?.active || []).find((e) => e.id === s.firstRun?.trip) || null;
// 她已經回來、東西還沒交到他手上：別的視窗都排在這張後面
const giftWaiting = (s) => { const trip = firstTrip(s); return Boolean(trip && isBack(trip)); };

export function clockText(iso) {
  const d = new Date(iso); const h = d.getHours();
  const part = h < 5 ? '凌晨' : h < 11 ? '早上' : h < 13 ? '中午' : h < 18 ? '下午' : '晚上';
  return `${part} ${(h + 11) % 12 + 1}:${String(d.getMinutes()).padStart(2, '0')}`;
}

// 從 LINE、IG、脆、臉書裡面點開的：那裡的存檔跟 Safari／Chrome 不是同一份，也不能放到主畫面
export function inApp(ua = navigator.userAgent) {
  if (/\bLine\//i.test(ua)) return 'LINE';
  if (/\bInstagram/i.test(ua)) return 'IG';
  if (/\bBarcelona/i.test(ua)) return '脆';
  if (/\bFB[\w_]+\/|FB_IAB/i.test(ua)) return '臉書';
  return '';
}

// ── 畫面
export function createFirstRun({ getState, save, needed, showView, pour, feed, hatch, reveal, tripCard, install, openInstall, openCloud, pickSave, lost, collectTrip, busy, onOpen, onSkip }) {
  const $ = (id) => document.getElementById(id);
  let settled = false; // 這次開著遊戲的期間才走完：先不要一次冒出一堆東西
  let hiddenAt = 0;
  let working = false;
  let handing = false; // 伴手禮卡正開著

  const step = () => stepOf(getState(), needed());
  const quiet = (s = getState()) => wanted(s) || running(s) || (settled && s.hatched < 2); // 走完繼續玩、又孵出第二位的人，就全部打開
  const hatching = (now) => ['meet', 'feed', 'wish'].includes(now);
  // 還沒孵出來只有培育和願望兩頁，孵出來之後都在首頁（返回鍵、網址帶 # 也一樣）
  function viewFor(name) { const now = step(); return !now ? name : !hatching(now) ? 'home' : name === 'wish' ? 'wish' : 'incubate'; }

  async function write(mutator) { working = true; try { return await save(mutator); } finally { working = false; } }

  // 培育頁：一句話、一顆按鈕
  function render() {
    const s = getState(); const now = stepOf(s, needed());
    if (now) document.body.dataset.firstRun = now; else delete document.body.dataset.firstRun;
    document.body.classList.toggle('is-first-day', quiet(s)); // 首頁先收起來的東西列在 css/first-run.css
    $('fr-panel').hidden = !hatching(now);
    if ($('fr-panel').hidden) return;
    const left = needed() - s.egg.warmth;
    const [copy, label] = now === 'meet' ? ['它準備好了。', '迎接新夥伴']
      : now === 'feed' ? [s.energy === left ? `你帶回 ${s.energy} 能量，剛好夠。` : `你帶回 ${s.energy} 能量，還差 ${left} 就會破殼。`, '注入能量']
      : [s.wishes.done.length ? `還差 ${left} 就會破殼。` : `信裡的 ${LETTER_ENERGY} 加上今天的見面禮，都給它了。\n還差 ${left} 就會破殼。`, '完成一個願望'];
    if ($('fr-copy').textContent !== copy) $('fr-copy').textContent = copy;
    $('fr-go').textContent = label;
    if (now === 'wish' && hardWish(s) && !working) void write((c) => { easyWish(c); }); // 過了午夜換一天，第一個願望照樣給簡單的
  }
  $('fr-skip').addEventListener('click', () => $('intro-skip').click());
  $('fr-go').addEventListener('click', () => {
    const now = step();
    if (now === 'wish') showView('wish'); else if (now === 'feed') void feed(); else if (now === 'meet') void hatch();
  });

  // 接到下一個畫面（一開遊戲、每走完一步、視窗被返回鍵關掉時都從這裡接）
  function resume() {
    const now = step();
    if (!now || busy() || document.querySelector('dialog[open]')) return;
    if (now === 'name') reveal();
    else if (now === 'trip') openTrip();
    else if (now === 'rest') { if (giftWaiting(getState())) void write(finish); else openRest(); } // 她已經回來了：直接等 welcomeBack 把東西拿出來
    else if (!['incubate', 'wish'].includes(document.body.dataset.view)) showView('incubate', { replace: true });
  }
  const later = () => setTimeout(resume, 60);

  // 1 收信
  function openLetter() {
    const first = wanted(getState());
    const old = lost.find(); // 存檔壞掉、讀不出來時，遊戲會收起一份再從頭開始：先說舊的還在，別讓人以為全沒了
    $('intro-gift').hidden = !first; $('intro-alt').hidden = !first && !old;
    // iPhone 從主畫面第一次打開：這裡是另一份存檔，剛從 Safari 搬過來的人要先找到「我有存檔」
    const moved = first && install.isInstalled() && install.platform() === 'ios';
    $('intro').classList.toggle('is-moved', moved || Boolean(old)); $('intro-moved').hidden = !moved && !old;
    if (old) $('intro-moved').textContent = '這支手機裡還留著一份舊存檔。\n先按「我有存檔」，看看能不能接回來。';
    $('intro-lost').hidden = !old; $('intro-file').classList.toggle('btn--quiet', Boolean(old));
    if (old) {
      $('intro-lost-go').textContent = old.ok ? '接回手機裡的舊存檔' : '下載手機裡的舊存檔';
      $('intro-lost-text').textContent = old.ok ? `圖鑑 ${old.count} 位，還留在這支手機裡。` : '這份存檔壞掉了，讀不出來。\n先下載，再把檔案傳給湘。';
    }
    const app = first ? inApp() : '';
    $('intro-browser').hidden = !app;
    if (app) {
      const browser = install.platform() === 'ios' ? 'Safari' : 'Chrome';
      $('intro-browser-text').textContent = `你是從${/^[A-Z]/.test(app) ? ` ${app} ` : app}裡面點開的，這裡的進度跟 ${browser} 不共用。先換到 ${browser} 再開始吧。`;
      $('intro-browser-copy').textContent = '複製網址'; $('intro-browser-copy').dataset.done = `複製好了，貼到 ${browser} 打開`;
      $('intro-browser-line').hidden = app !== 'LINE'; $('intro-browser-line').textContent = `用 ${browser} 打開`;
      const url = new URL(location.href); url.searchParams.set('openExternalBrowser', '1'); $('intro-browser-line').href = url.href; // LINE 官方參數
    }
    showLetterSide(false);
    $('intro').showModal(); onOpen();
  }
  function showLetterSide(restore) {
    $('intro-letter').hidden = restore; $('intro-restore').hidden = !restore; $('intro-restore-status').textContent = '';
  }
  $('intro-browser-copy').addEventListener('click', async () => {
    const url = location.origin + location.pathname;
    try { await navigator.clipboard.writeText(url); $('intro-browser-copy').textContent = $('intro-browser-copy').dataset.done; } catch { $('intro-browser-copy').textContent = url; } // 不能複製就把網址寫出來
  });
  $('intro-have').addEventListener('click', () => showLetterSide(true));
  $('intro-back').addEventListener('click', () => showLetterSide(false));
  $('intro-lost-go').addEventListener('click', async () => { $('intro-restore-status').textContent = (lost.find()?.ok ? lost.restore() : await lost.give()) || ''; });
  $('intro-file').addEventListener('click', () => pickSave((message) => { $('intro-restore-status').textContent = message; }));
  $('intro-cloud').addEventListener('click', openCloud);
  $('intro-skip').addEventListener('click', async () => {
    await write(skipAll);
    if ($('intro').open) $('intro').close();
    onSkip();
  });
  // 返回鍵不能把信關掉（關掉就沒有按鈕可以按了）
  $('intro').addEventListener('cancel', (e) => { if (wanted(getState())) e.preventDefault(); });
  $('intro').addEventListener('close', () => { if (wanted(getState())) setTimeout(() => { if (wanted(getState()) && !document.querySelector('dialog[open]')) openLetter(); }, 200); });

  async function accept() {
    if (working) return;
    const got = await write((s) => begin(s, needed()));
    $('intro').close();
    showView('incubate', { replace: true });
    if (!got?.poured) return;
    $('fr-panel').classList.add('is-waiting'); // 先看它把能量喝完，下面的話再出來
    try { await pour(got.parts); } finally { $('fr-panel').classList.remove('is-waiting'); }
  }

  // 4 孵化：相遇畫面裡問名字
  function onReveal() {
    const ask = step() === 'name';
    $('reveal-name-form').hidden = !ask;
    for (const el of [$('reveal-ok'), $('reveal-arrange'), $('reveal').querySelector('.reveal-saved')]) el.hidden = ask;
    $('reveal-greeting').autofocus = ask; // 焦點先給招呼那行，手機鍵盤才不會一打開就蓋住她
    if (ask) { $('reveal-name-input').value = playerName(); $('reveal').scrollTop = 0; }
  }
  async function named(text) {
    if (working || step() !== 'name') return;
    setPlayerName(text);
    await write((s) => { if (s.firstRun) s.firstRun.named = true; });
    if ($('reveal').open) $('reveal').close();
    showView('home', { replace: true });
    later();
  }
  $('reveal-name-form').addEventListener('submit', (e) => { e.preventDefault(); void named($('reveal-name-input').value); });
  $('reveal-name-skip').addEventListener('click', () => void named(''));
  $('reveal').addEventListener('close', () => { if (step() === 'name' && !working) void named(''); }); // 返回鍵關掉＝先跳過

  // 5 派她出門、6 她出門了，先去挑下一顆蛋（12/23 模擬試玩：這裡寫「今天到這裡就好」太早，五位有四位以為玩完了）：同一個視窗換內容
  function fill({ card, eyebrow, title, line, go, later: alt }) {
    $('first-day-card').replaceChildren(card);
    $('first-day-eyebrow').textContent = eyebrow; $('first-day-title').textContent = title;
    $('first-day-line').textContent = line; $('first-day-go').textContent = go;
    $('first-day-later').hidden = !alt; $('first-day-later').textContent = alt || '';
    if (!$('first-day').open) { $('first-day').showModal(); onOpen(); }
    $('first-day').scrollTop = 0;
  }
  function openTrip() {
    const s = getState(); const no = Object.keys(s.dex)[0];
    const name = playerName();
    const long = [...name].reduce((sum, c) => sum + (c.charCodeAt(0) < 0x2e80 ? .55 : 1), 0) > 6; // 名字長就自己一行，不要剩「了！」掉下去
    $('first-day').dataset.step = 'trip';
    fill({ card: tripCard({ place: 'conv', nos: [no] }), eyebrow: 'FIRST ERRAND', title: '她想出門一下', go: '路上小心',
      line: withName(name ? `「{你}……${long ? '\n' : ''}好，我記住了！\n我去買布丁，一小時就回來。」` : '「那我先叫你{你}。\n我去買布丁，一小時就回來。」', name || DEFAULT_NAME) });
  }
  function openRest() {
    const s = getState(); const trip = firstTrip(s);
    if (!s.firstRun.done) { settled = true; void write(finish); } // 看到這張就算走完，不會再跳第二次
    const back = trip && !isBack(trip) ? `她${clockText(trip.until)} 左右回來，會帶東西給你。` : '她很快就回來，會帶東西給你。';
    const can = !install.isInstalled() && !inApp(); const pick = Boolean(s.eggOffer);
    $('first-day').dataset.step = 'rest'; $('first-day').dataset.pick = pick ? '1' : '';
    fill({ card: tripCard(trip || { place: 'conv', nos: [Object.keys(s.dex)[0]] }), eyebrow: 'SEE YOU LATER', title: '她出門了',
      line: pick ? `${back}\n等她的時候，先挑下一顆蛋吧。` : back, go: pick ? '去挑蛋' : '晚點見', later: can ? '先把遊戲放到主畫面' : '' });
  }
  async function leaveTrip(sent) {
    if (working) return;
    if (sent && await write((s) => Boolean(sendOut(s)))) { openRest(); return; }
    settled = true; // 返回鍵（或她出不了門）：先不出門，讓她在家陪你
    await write((s) => { finish(s); unlockNew(s); teachHome(s); });
    if ($('first-day').open) $('first-day').close();
  }
  $('first-day-go').addEventListener('click', () => {
    if ($('first-day').dataset.step === 'trip') { void leaveTrip(true); return; }
    $('first-day').close();
    if ($('first-day').dataset.pick) showView('incubate');
  });
  $('first-day-later').addEventListener('click', () => { $('first-day').close(); openInstall(); });
  $('first-day').addEventListener('close', () => { if ($('first-day').dataset.step === 'trip' && step() === 'trip') void leaveTrip(false); else if ($('first-day').dataset.step === 'rest') install.snooze(); });

  // 第二次打開：她買完布丁回來了，直接把東西拿給你看（之後的出門照舊，自己去「出門」收）
  function welcomeBack() {
    const s = getState();
    if (handing || !giftWaiting(s)) return;
    if (running(s) || busy() || document.hidden) { setTimeout(welcomeBack, 1500); return; } // 有別的視窗開著，等它關掉
    handing = true;
    $('errand-result').addEventListener('close', () => { handing = false; void save(() => {}); }, { once: true }); // 收下之後，節日蛋那些才接著出來
    void write(teachHome).then(() => collectTrip(s.firstRun.trip));
  }

  // 離開夠久再回來＝第二次打開：重畫一次，剛剛收起來的東西就會出現
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { hiddenAt = Date.now(); return; }
    if (settled && hiddenAt && Date.now() - hiddenAt > AWAY) { settled = false; void save(() => {}); }
  });

  return { render, resume, openLetter, accept, onReveal, quiet, viewFor, step, welcomeBack, running: () => running(getState()), holding: () => handing || running(getState()) || giftWaiting(getState()), isFirstTrip: (id) => getState().firstRun?.trip === id };
}
