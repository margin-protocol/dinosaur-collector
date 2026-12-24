// 分享我的書頁（12/1）：把首頁入住的居民、圖鑑進度和稱號畫成一張 1080×1350 的圖，
// 可以存到相簿或直接傳給朋友。全部在手機上畫，不上傳任何東西。
import { characterSources } from './eggs.js';

export const CARD_W = 1080;
export const CARD_H = 1350;

const loadImage = (src) => new Promise((resolve) => {
  const img = new Image();
  img.decoding = 'async';
  img.onload = () => resolve(img);
  img.onerror = () => resolve(null);
  img.src = src;
});
async function firstImage(sources) {
  for (const src of sources) { const img = await loadImage(src); if (img) return img; }
  return null;
}
const SERIF = '"Noto Serif TC","Songti TC",serif';
const LATIN = '"Cormorant Garamond",Georgia,serif';

// info: { residents: [{ no, name, image }], met, total, level, rank, title, days, date }
export async function drawShareCard(info) {
  // 畫在圖上的字不會自己等字型：把會寫到的字都交代清楚，那幾個字的字型檔先到再畫
  const words = ['頁間居民', '我的書頁', '書頁還在等第一位居民', '「」的書頁／位居民天的相遇研究者', '© 頁邊協定 Margin Protocol', info.title, info.rank, info.date, ...info.residents.map((r) => r.name)].join('');
  try { await Promise.all([`400 40px ${SERIF}`, `500 40px ${SERIF}`, `600 40px ${LATIN}`].map((font) => document.fonts.load(font, words))); } catch {}
  const c = document.createElement('canvas'); c.width = CARD_W; c.height = CARD_H;
  const g = c.getContext('2d');

  // 底：跟首頁一樣的深紫書頁
  const bg = g.createLinearGradient(0, 0, 0, CARD_H);
  bg.addColorStop(0, '#2b1d27'); bg.addColorStop(0.55, '#1d1520'); bg.addColorStop(1, '#14131d');
  g.fillStyle = bg; g.fillRect(0, 0, CARD_W, CARD_H);
  const glow = g.createRadialGradient(CARD_W / 2, 640, 40, CARD_W / 2, 640, 620);
  glow.addColorStop(0, '#c99ab03a'); glow.addColorStop(1, '#c99ab000');
  g.fillStyle = glow; g.fillRect(0, 0, CARD_W, CARD_H);
  g.strokeStyle = '#e9c9a855'; g.lineWidth = 2; g.strokeRect(40, 40, CARD_W - 80, CARD_H - 80);
  g.strokeStyle = '#e9c9a822'; g.strokeRect(54, 54, CARD_W - 108, CARD_H - 108);

  g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.fillStyle = '#d8c2c9'; g.font = `600 30px ${LATIN}`;
  g.fillText('BETWEEN  THE  PAGES', CARD_W / 2, 140);
  g.fillStyle = '#f6ede6'; g.font = `500 76px ${SERIF}`;
  g.fillText('頁間居民', CARD_W / 2, 230);
  g.fillStyle = '#cdb6bf'; g.font = `400 30px ${SERIF}`;
  g.fillText(info.title ? `「${info.title}」的書頁` : '我的書頁', CARD_W / 2, 285);

  // 入住的居民：一位置中放大，兩三位並排
  const list = info.residents.slice(0, 3);
  const imgs = await Promise.all(list.map((r) => firstImage(characterSources(r.image))));
  const n = Math.max(1, list.length);
  const size = n === 1 ? 660 : n === 2 ? 520 : 430;
  const gap = n === 3 ? -95 : -20;
  const totalW = n * size + (n - 1) * gap;
  const top = n === 1 ? 320 : 400;
  list.forEach((r, i) => {
    const x = (CARD_W - totalW) / 2 + i * (size + gap);
    const y = top + (n === 3 && i === 1 ? -30 : 0);
    if (imgs[i]) g.drawImage(imgs[i], x, y, size, size);
    g.fillStyle = '#1c1520c0';
    g.font = `500 30px ${SERIF}`;
    const w = g.measureText(r.name).width + 40;
    const ny = y + size + 26;
    roundRect(g, x + size / 2 - w / 2, ny - 34, w, 48, 24); g.fill();
    g.fillStyle = '#f6ede6'; g.fillText(r.name, x + size / 2, ny);
  });
  if (!list.length) { g.fillStyle = '#cdb6bf'; g.font = `400 34px ${SERIF}`; g.fillText('書頁還在等第一位居民', CARD_W / 2, 700); }

  // 數字
  const stats = [
    [`${info.met}`, info.total ? `／${info.total} 位居民` : '位居民'],
    [`LV ${info.level}`, info.rank || '研究者'],
    [`${info.days}`, '天的相遇'],
  ];
  const sy = 1110; const colW = (CARD_W - 160) / 3;
  g.strokeStyle = '#e9c9a840'; g.lineWidth = 1.5;
  g.beginPath(); g.moveTo(120, sy - 90); g.lineTo(CARD_W - 120, sy - 90); g.stroke();
  stats.forEach(([big, small], i) => {
    const x = 80 + colW * i + colW / 2;
    g.fillStyle = '#f6ede6'; g.font = `600 58px ${LATIN}`; g.fillText(big, x, sy);
    g.fillStyle = '#cdb6bf'; g.font = `400 26px ${SERIF}`; g.fillText(small, x, sy + 46);
  });
  g.fillStyle = '#a8919c'; g.font = `400 22px ${SERIF}`;
  g.fillText(`${info.date} · © 頁邊協定 Margin Protocol`, CARD_W / 2, CARD_H - 82);
  return c;
}

function roundRect(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

export const cardBlob = (canvas) => new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
