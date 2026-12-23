// 每日相簿＋房間牆上的照片
//
// 相簿分兩頁，都只存在這支手機：
//   每日主題：主題願望拍的照片，和不方便拍時寫的那句話。
//   隨手收藏（健檢 E9）：以前領完能量照片就不見了，現在也留一張小圖。另外記一份，不會把每日主題的照片擠掉。
// 12/1：縮圖放手機的 IndexedDB 縮圖倉庫，localStorage 只留清單（日期、題目）。
// 以前 60 張縮圖都塞在 localStorage，跟存檔搶同一塊空間（約 5MB），玩久了存檔會存不進去。
// IndexedDB 不能用的手機（某些私密瀏覽）才退回舊做法，每日主題的縮圖照樣放在清單裡；隨手收藏就不留。
//
// 牆上的照片（健檢 E19）：從相簿挑一張，掛在首頁標題右邊；那塊牆小湘走不到，不會被擋住。
// 只記「掛的是哪一張」，照片還是同一份。相簿滿了往後擠的時候，掛著的那張不刪。
import { putThumb, getThumb, dropThumb } from './thumbs.js';
import { compressPhoto } from './commissions.js';
import { TELL_MAX, todayKey } from './wishes.js';

export const ALBUM_KEY = 'siang-collector:daily-album:v1';
export const SNAPS_KEY = 'siang-collector:snap-album:v1';
export const WALL_KEY = 'siang-collector:wall-photo:v1';
const HINT_KEY = 'siang-collector:wall-hint:v1'; // 「可以掛在牆上」只提一次
export const ALBUM_MAX = 60;

const thumbKey = (e) => (e.snap ? `snaps/${e.id}.jpg` : `album/${e.date}/${e.id}.jpg`);
const same = (a, b) => Boolean(a && b) && thumbKey(a) === thumbKey(b);
const inStore = (e) => !e.img && !e.text; // 縮圖在倉庫裡（不是一句話，也不是塞在清單裡的舊縮圖）
const topic = (e) => (e.snap ? '隨手收藏' : String(e.title || '').replace(/^拍/, ''));
const read = (key, ok) => { try { const v = JSON.parse(localStorage.getItem(key) || 'null'); return ok(v) ? v : null; } catch { return null; } };
const write = (key, value) => { try { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } };

export const readAlbum = () => read(ALBUM_KEY, Array.isArray) || [];
export const readSnaps = () => (read(SNAPS_KEY, Array.isArray) || []).map((e) => ({ ...e, snap: true }));
export const readWall = () => read(WALL_KEY, (v) => typeof v?.id === 'string' && typeof v?.date === 'string');

function keep(key, list) { // 最新的在前面，超過 60 張的收掉（掛著的那張留著）
  const hung = readWall();
  for (const old of list.slice(ALBUM_MAX)) if (inStore(old) && !same(old, hung)) void dropThumb(thumbKey(old));
  return write(key, list.slice(0, ALBUM_MAX).map(({ snap, ...e }) => e));
}
const addEntry = (entry) => keep(ALBUM_KEY, [entry, ...readAlbum().filter((e) => !same(e, entry))]);
function shrink(canvas, size, quality) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  c.getContext('2d').drawImage(canvas, 0, 0, size, size);
  return c.toDataURL('image/jpeg', quality);
}
export async function savePhoto(wish, date, canvas) {
  try {
    const entry = { id: wish.id, date, title: wish.hint };
    // 掛在牆上會放大，倉庫裡存 320 的；倉庫不能用的時候要跟存檔擠，只存 200 的
    if (!(await putThumb(thumbKey(entry), shrink(canvas, 320, 0.78)))) entry.img = shrink(canvas, 200, 0.72);
    addEntry(entry);
  } catch { /* 空間不夠就算了，不影響願望 */ }
}
// 不方便拍、寫一句話的那天：清單裡直接留那句話，相簿裡是一張小紙卡
export const saveNote = (wish, date, text) => addEntry({ id: wish.id, date, title: wish.hint, text: text.slice(0, TELL_MAX) });
export async function saveSnap(file) {
  try {
    const entry = { id: Date.now().toString(36), date: todayKey(), snap: true };
    const bytes = await compressPhoto(file, 320, 0.7);
    let s = ''; for (const b of bytes) s += String.fromCharCode(b);
    if (!(await putThumb(thumbKey(entry), `data:image/jpeg;base64,${btoa(s)}`))) return; // 倉庫不能用就不留，不佔存檔的空間
    keep(SNAPS_KEY, [entry, ...readSnaps()]);
  } catch { /* 空間不夠就算了，能量照給 */ }
}
// 舊相簿搬家：清單裡還帶著縮圖的，搬進縮圖倉庫後從清單拿掉（搬不動的留著）
export async function offloadAlbum() {
  const list = readAlbum();
  if (!list.some((e) => e.img)) return;
  let moved = false;
  for (const e of list) if (e.img && await putThumb(thumbKey(e), e.img)) { delete e.img; moved = true; }
  if (moved) write(ALBUM_KEY, list);
}

// 掛上去（null＝拿下來）。換下來的那張如果相簿裡已經沒有了，縮圖也一起收掉
export function setWall(entry) {
  const old = readWall();
  const next = entry && Object.fromEntries(['id', 'date', 'title', 'text', 'img', 'snap'].filter((k) => entry[k]).map((k) => [k, entry[k]]));
  if (!write(WALL_KEY, next)) return false;
  if (old && inStore(old) && !same(old, next) && ![...readAlbum(), ...readSnaps()].some((e) => same(e, old))) void dropThumb(thumbKey(old));
  return true;
}

// 照片或那句話，畫進 host；照片不見了（瀏覽器資料被清掉）回傳 false
async function paint(host, entry) {
  if (entry.text) {
    const note = document.createElement('span'); note.className = `album-note${entry.text.length > 12 ? ' is-long' : ''}`; note.textContent = entry.text;
    host.replaceChildren(note); return true;
  }
  const src = entry.img || await getThumb(thumbKey(entry));
  const img = document.createElement('img'); img.alt = ''; img.decoding = 'async'; if (src) img.src = src;
  host.replaceChildren(img); return Boolean(src);
}

const EMPTY = { daily: '完成每天的主題願望，照片或那句話就會收進這裡。', snaps: '用「隨手收藏」拍一張，小圖就會留在這裡。' };

export function createDailyAlbum({ toast, goHome }) {
  const $ = (id) => document.getElementById(id);
  const view = $('album-view'); const album = $('album-dialog');
  let shown = null; let turn = 0; let tab = 'daily';

  async function renderWall(fresh = false) {
    const entry = readWall(); const wall = $('wall-photo'); const mine = ++turn;
    const ok = entry ? await paint($('wall-photo-pic'), entry) : false;
    if (mine !== turn) return;
    wall.hidden = !ok;
    if (!ok) return;
    $('wall-photo-date').textContent = entry.date.slice(5).replace('-', '.');
    $('wall-photo-topic').textContent = topic(entry);
    wall.setAttribute('aria-label', `牆上的照片：${entry.text || topic(entry)}，點一下看大張或換一張`);
    wall.classList.remove('is-fresh');
    if (fresh) { void wall.offsetWidth; wall.classList.add('is-fresh'); }
  }
  function renderGrid() {
    const list = tab === 'snaps' ? readSnaps() : readAlbum(); const hung = readWall();
    for (const b of $('album-tabs').querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.dataset.album === tab));
    $('album-grid').replaceChildren(...(list.length ? list.map((e) => {
      const fig = document.createElement('figure'); fig.className = 'album-item'; fig.classList.toggle('is-hung', same(e, hung));
      const open = document.createElement('button'); open.type = 'button'; open.className = 'album-item__open'; open.setAttribute('aria-label', `看大張：${topic(e)}`);
      open.addEventListener('click', () => openView(e));
      void paint(open, e).then((ok) => fig.classList.toggle('album-item--missing', !ok));
      const cap = document.createElement('figcaption'); const name = document.createElement('b'); const day = document.createElement('small');
      name.textContent = topic(e); day.textContent = `${e.date.slice(5).replace('-', '/')}${same(e, hung) ? ' · 掛著' : ''}`;
      cap.append(...(e.snap ? [day] : [name, day])); fig.append(open, cap); return fig;
    }) : [Object.assign(document.createElement('p'), { className: 'residents-intro album-empty', textContent: EMPTY[tab] })]));
  }
  function openAlbum(which = 'daily') { tab = which; renderGrid(); if (!album.open) album.showModal(); }

  function openView(entry) {
    shown = entry; const hung = same(entry, readWall());
    $('album-view-date').textContent = entry.date.replaceAll('-', '.');
    $('album-view-title').textContent = topic(entry);
    $('album-view-hang').textContent = hung ? '換一張' : '掛到房間';
    $('album-view-down').hidden = !hung;
    void paint($('album-view-pic'), entry).then((ok) => { if (shown === entry) $('album-view-hang').disabled = !ok && !hung; });
    if (!view.open) view.showModal();
  }
  // 入住安排裡的那一行
  function renderRow() {
    const hung = readWall(); const any = readAlbum().length + readSnaps().length;
    $('residents-wall-note').textContent = hung ? `掛著 ${hung.date.slice(5).replace('-', '/')}「${topic(hung)}」` : any ? '從每日相簿挑一張，掛在首頁' : '拍過的照片會收進每日相簿，之後可以挑一張掛在首頁';
    $('residents-wall').textContent = hung ? '換一張' : '挑一張'; $('residents-wall').hidden = !any && !hung;
  }
  // 從別的地方進相簿：先翻到有照片的那一頁
  const openForWall = () => openAlbum(readWall()?.snap || (!readAlbum().length && readSnaps().length) ? 'snaps' : 'daily');

  $('album-view-hang').addEventListener('click', () => {
    if (same(shown, readWall())) { view.close(); if (album.open) renderGrid(); else openForWall(); return; }
    if (!setWall(shown)) { toast('這支手機的空間滿了，沒掛成。'); return; }
    goHome(); void renderWall(true); toast('掛好了，就在標題旁邊。');
  });
  $('album-view-down').addEventListener('click', () => {
    setWall(null); view.close(); if (album.open) renderGrid(); renderRow(); void renderWall(); toast('收回相簿了。');
  });
  $('close-album-view').addEventListener('click', () => view.close());
  $('close-album').addEventListener('click', () => album.close());
  $('open-album').addEventListener('click', () => openAlbum());
  $('album-tabs').addEventListener('click', (event) => { const b = event.target.closest('[data-album]'); if (b) openAlbum(b.dataset.album); });
  $('residents-wall').addEventListener('click', openForWall);
  $('wall-photo').addEventListener('click', () => { const hung = readWall(); if (hung) openView(hung); });

  void offloadAlbum().catch(() => {});
  void renderWall();
  return {
    renderRow,
    // 第一次把照片或那句話收進相簿：提一次可以掛起來
    hint() {
      if (readWall() || read(HINT_KEY, Boolean)) return;
      write(HINT_KEY, 1); toast('夾進每日相簿了。喜歡的話，可以掛在房間牆上。');
    },
  };
}
