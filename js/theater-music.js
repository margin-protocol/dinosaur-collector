// 劇場配樂（11/25 湘挑的古箏曲）：只在有 ep.music 的劇情播。
// 用 Web Audio 播：iPhone 的 <audio>.volume 改不了，GainNode 才能淡入淡出、調小聲。
// 手機規定要先點過才能出聲：開劇場那一下（或之後點對話框）會順便 resume。
// 開關只存在這台裝置（localStorage），不進存檔。檔案第一次要播才下載，不拖慢開遊戲。
// island：島嶼不歸檔支線（12/5 湘：用宣傳片那首 Moonlight Mambo）
// animals：萬物不標價支線（12/9 湘：宣傳片那首 Little Story）
// tide：潮汐之下（12/10 湘挑 Crime Piano）；書頁和劇場一路接著播，不會每開一次劇場就重來
// tideEnd：潮汐之下章末黑底童謠（12/10 湘挑 The Devil Sleeps Upstairs），關掉章末畫面再換回 tide
// tideSea：潮汐之下海底房間（12/10 湘挑 Underwater Cavern）
// tideEnding：潮汐之下結局／孵化（12/10 湘挑 Whispered Orchestration for Music Box and Celesta）
// xiaPro／xiaHome：夏宅前導（12/19 湘給）前半八席弦樂，講到「連飯都吃不起的小孩子」換旋轉木馬（beat.music 中途換歌）
const TRACKS = { tide: 'assets/music/tide-crime-piano.mp3', tideEnding: 'assets/music/tide-music-box-celesta.mp3', tideSea: 'assets/music/tide-underwater-cavern.mp3', tideEnd: 'assets/music/tide-devil-sleeps-upstairs.mp3', mo: 'assets/music/mohen-guzheng.mp3', island: 'assets/music/island-mambo.mp3', animals: 'assets/music/animals-little-story.mp3', xiaPro: 'assets/music/xia-strings.mp3', xiaHome: 'assets/music/xia-carousel.mp3' };
const KEY = 'siang-collector:theater-music:v1';
const VOLUME = 0.42; // 淡淡的，不蓋過看字的節奏
const FADE_IN = 1.6, FADE_OUT = 0.7;

let ctx = null, gain = null, source = null, current = null, want = null;
const buffers = {};
// 一首解開來佔 22～67 MB，九首全留著超過 400 MB，手機記憶體不夠時會把整頁重新載入。只留正在播的那首，停了一分鐘也放掉；
// 檔案還在快取裡，再播只是重新解開一次（淡入蓋得過去）
const keepOnly = (id) => { for (const k of Object.keys(buffers)) if (k !== id) delete buffers[k]; };
let idle = 0;

export function musicOn() { try { return localStorage.getItem(KEY) !== 'off'; } catch { return true; } }
export function setMusicOn(on) {
  try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch {}
  if (on && want) startTheaterMusic(want); else if (!on) stopSource();
  try { document.dispatchEvent(new CustomEvent('theater-music', { detail: { on } })); } catch {} // 別的畫面的 ♪ 按鈕跟著變（湘 12/10 試玩：劇場關了書頁還顯示開）
}

function context() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
  ctx = new AC(); gain = ctx.createGain(); gain.gain.value = 0; gain.connect(ctx.destination);
  return ctx;
}
function load(id) {
  return buffers[id] ||= fetch(TRACKS[id]).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
    .then((data) => new Promise((ok, fail) => context().decodeAudioData(data, ok, fail)))
    .catch((err) => { delete buffers[id]; throw err; });
}
function stopSource() {
  clearTimeout(idle); idle = setTimeout(() => { if (!source) keepOnly(current); }, 60000);
  if (!source || !ctx) { source = null; current = null; return; }
  const s = source, t = ctx.currentTime; source = null; current = null;
  gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(gain.gain.value, t); gain.gain.linearRampToValueAtTime(0, t + FADE_OUT);
  try { s.stop(t + FADE_OUT + 0.05); } catch {}
}

// 要在點擊裡呼叫（第一次建立 AudioContext 才不會被擋）
export function startTheaterMusic(id) {
  want = id || null;
  if (!id || !TRACKS[id]) return stopSource();
  if (!musicOn()) return;
  const ac = context(); if (!ac) return;
  if (ac.state === 'suspended') ac.resume().catch(() => {});
  if (current === id && source) return;
  stopSource(); current = id; keepOnly(id);
  load(id).then((buffer) => {
    if (current !== id || want !== id || source) return;
    const s = ac.createBufferSource(); s.buffer = buffer; s.loop = true; s.connect(gain);
    const t = ac.currentTime + 0.05;
    gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(VOLUME, t + FADE_IN);
    s.start(t); source = s;
  }).catch(() => { current = null; });
}
export function stopTheaterMusic() { want = null; stopSource(); }
// 自動播劇情時可能不是在點擊裡打開的：玩家之後點一下就補 resume
export function nudgeTheaterMusic() { if (ctx && ctx.state === 'suspended' && want && musicOn()) ctx.resume().catch(() => {}); }
export function pauseForHidden(hidden) { if (!ctx) return; if (hidden) ctx.suspend().catch(() => {}); else if (want && musicOn()) ctx.resume().catch(() => {}); }
// 測試用：看現在有沒有在播
export const musicDebug = () => ({ playing: Boolean(source), want, kept: Object.keys(buffers), ctx: ctx?.state || null, gain: gain ? gain.gain.value : null });

// 短音效（12/10 潮汐之下心神檢定）：跟配樂共用開關，播的時候把配樂壓小 3 秒
const SFX = { tideSanity: 'assets/music/tide-sanity-sting.mp3', tideKnock: 'assets/music/tide-knock.mp3', tideTick: 'assets/music/tide-tick.mp3', tideDoor: 'assets/music/tide-door.mp3', tideBell: 'assets/music/tide-bell.mp3', tideWaves: 'assets/music/tide-waves.mp3', tideChair: 'assets/music/tide-chair.mp3', tideOrgan: 'assets/music/tide-organ.mp3', tidePiano: 'assets/music/tide-piano.mp3', tideGramo: 'assets/music/tide-gramo.mp3', tideBreath: 'assets/music/tide-breath.mp3', tideHeart: 'assets/music/tide-heart.mp3', tideShopBell: 'assets/music/tide-shopbell.mp3', tideGlass: 'assets/music/tide-glass.mp3', tideKids: 'assets/music/tide-kids.mp3', tideHum: 'assets/music/tide-hum.mp3' }; // 潮汐之下劇場音效（湘 12/11 給的 Pixabay，原檔 dice-book-2/promo/sfx/）
const sfxBuf = {};
export function playSfx(id) {
  if (!SFX[id] || !musicOn()) return;
  const ac = context(); if (!ac) return;
  if (ac.state === 'suspended') ac.resume().catch(() => {});
  (sfxBuf[id] ||= fetch(SFX[id]).then((r) => r.arrayBuffer()).then((d) => new Promise((ok, fail) => ac.decodeAudioData(d, ok, fail))).catch((e) => { delete sfxBuf[id]; throw e; }))
    .then((buffer) => {
      const s = ac.createBufferSource(); s.buffer = buffer; const g = ac.createGain(); g.gain.value = 0.8; s.connect(g); g.connect(ac.destination);
      const t = ac.currentTime + 0.02; s.start(t);
      if (source) { gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(gain.gain.value, t); gain.gain.linearRampToValueAtTime(VOLUME * 0.3, t + 0.3); gain.gain.setValueAtTime(VOLUME * 0.3, t + 3); gain.gain.linearRampToValueAtTime(VOLUME, t + 4.5); }
    }).catch(() => {});
}
