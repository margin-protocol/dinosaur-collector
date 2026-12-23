// 寄給湘的照片：寄出去、收回來（湘 12/23：沒有邀請碼的人寄的照片放 30 天自動刪，寄的人可以自己收回）
// 一封信在雲端是兩個檔：<base>.jpg（只寫字的沒有）和 <base>.json，例如 postcards/<編號>、submissions/<委託>/<編號>
import { GUEST_KEEP_DAYS } from './cloud.js';
import { getThumb, thumbFromCloud } from './thumbs.js';

export const mailboxFull = (err) => err?.code === 'mailbox-full';
export const mailBase = (m) => (m.photo ? m.photo.replace(/\.jpg$/, '') : m.postcard ? `postcards/${m.postcard}` : '');

// 照片先寄、文字後寄。文字沒寄成就把照片拿回來：畫面說沒寄成，湘那邊就不能留著一張
export async function sendMail(cloud, base, bytes, data, message) {
  if (bytes) { try { await cloud.putBytes(`${base}.jpg`, bytes, message); } catch (err) { err.photo = true; throw err; } }
  try { await cloud.putJSON(`${base}.json`, data, message); }
  catch (err) { if (bytes) await cloud.remove(`${base}.jpg`, 'take back').catch(() => {}); throw err; }
}

// 收回：湘那邊的照片和文字都刪掉。信不在這支手機連的雲端裡（從別支手機寄的）就回 false，不能當作收回了。
// .json 最後才刪，它還在就是還沒收完，中途斷線可以再按一次
const found = new Set();
export async function takeBack(cloud, base) {
  if (await cloud.exists(`${base}.json`)) found.add(base);
  else if (!found.has(base)) return false;
  await cloud.remove(`${base}.jpg`, 'take back');
  await cloud.remove(`${base}.json`, 'take back');
  return true;
}
// 刪掉原圖之前，先確定這支手機有小圖；小圖倉庫不能用時回傳小圖，讓它存在存檔裡
export async function keepThumb(m, cloud) {
  if (!m.photo || m.thumb || await getThumb(m.photo)) return '';
  const url = await thumbFromCloud(m.photo, cloud);
  return url && !(await getThumb(m.photo)) ? url : '';
}

// 哪一天寄的：委託照片的檔名就是時間（記憶上的日期是湘審完那天）
export function sentAt(m) {
  const sid = /^submissions\/[^/]+\/([a-z0-9]+)\.jpg$/.exec(m.photo || '')?.[1];
  const t = sid ? parseInt(sid.slice(0, -4), 36) : NaN;
  return Number.isFinite(t) ? t : Date.parse(m.at) || 0;
}
export const pastKeep = (at, now = Date.now()) => now - at >= GUEST_KEEP_DAYS * 86400e3;

// 為什麼這支手機收不回來
export const mailName = (m) => (m.photo ? '這張照片' : '這則訊息');
export function whyNot(m, connected) {
  if (m.guest) return `${mailName(m)}是從別支手機或別的瀏覽器寄的，要回那邊才能收回`;
  return connected ? `你現在連的雲端裡沒有${mailName(m)}，收不回來` : `要先到「雲端與備份」連線，才能收回${mailName(m)}`;
}
// 記憶檔案裡那一行：照片已經不在湘那邊、或這支手機收不回來的時候照實寫，一切正常回傳空字串
export function mailNote(m, { connected, gone, thumb }) {
  if (connected && !gone) return '';
  if (m.guest && m.photo && pastKeep(sentAt(m))) return `寄出滿 ${GUEST_KEEP_DAYS} 天，湘那邊的照片已經自動刪掉了。${thumb ? '這支手機留著小圖。' : ''}`;
  return `${whyNot(m, connected)}。`;
}

// 「收回」：平常是一行小字，按了才展開說明和兩顆按鈕。act 丟錯就把原因寫在下面，可以再按一次
export function takeBackBox({ label, ask, act }) {
  const el = (tag, cls, text = '') => { const n = document.createElement(tag); n.className = cls; n.textContent = text; if (tag === 'button') n.type = 'button'; return n; };
  const box = el('div', 'take-back');
  const open = el('button', 'text-action take-back__open', label);
  const panel = el('div', 'take-back__ask'); panel.hidden = true;
  const no = el('button', 'btn btn--quiet', '先不要');
  const yes = el('button', 'btn btn--danger', '收回');
  const status = el('p', 'take-back__status'); status.setAttribute('role', 'status');
  const acts = el('div', 'take-back__acts'); acts.append(no, yes);
  panel.append(el('p', '', ask), acts, status); box.append(open, panel);
  const show = (on) => { panel.hidden = !on; open.hidden = on; status.textContent = ''; (on ? no : open).focus({ preventScroll: true }); };
  open.addEventListener('click', () => { show(true); panel.scrollIntoView({ block: 'nearest' }); });
  no.addEventListener('click', () => show(false));
  yes.addEventListener('click', async () => {
    no.disabled = yes.disabled = true; yes.textContent = '收回中…'; status.textContent = '';
    try { await act(); }
    catch (err) { status.textContent = `沒有收回成功：${err.message}。`; }
    no.disabled = yes.disabled = false; yes.textContent = '收回';
  });
  return box;
}
