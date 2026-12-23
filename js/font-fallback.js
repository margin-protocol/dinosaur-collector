// 補字（12/23 效能）：字型檔只收了遊戲用得到的字（tools/build-fonts.py）。
// 玩家自己打的名字、雲端送來的信、剛寫進故事還沒重做字型的字，可能沒收到。發現的時候才把 Google Fonts 的樣式表加進來，
// 用同一套思源宋體補上，不會混到別的字；平常不用連過去（那份樣式表有三百多條規則，光是讀就要花時間）。
const FAMILY = 'Noto Serif TC';
const GOOGLE = 'https://fonts.googleapis.com/css2?family=Noto+Serif+TC:wght@400;500;700&display=swap';
const cjk = (c) => (c > 0x3000 && c <= 0x9fff) || (c >= 0xf900 && c <= 0xfaff) || (c >= 0xff00 && c <= 0xffef) || (c >= 0x20000 && c <= 0x3ffff);

export function watchFonts(root = document.body) {
  const have = new Set();
  for (const face of document.fonts) {
    if (face.family.replace(/["']/g, '') !== FAMILY) continue;
    for (const part of face.unicodeRange.split(',')) { const [a, b = a] = part.trim().slice(2).split('-').map((x) => parseInt(x, 16)); for (let c = a; c <= b; c++) have.add(c); }
  }
  if (!have.size) return;
  const missing = (text) => { for (const ch of text || '') { const c = ch.codePointAt(0); if (cjk(c) && !have.has(c)) return true; } return false; };
  const typed = (e) => { if (missing(e.target.value)) fill(); };
  const watcher = new MutationObserver((list) => { if (list.some((m) => (m.type === 'characterData' ? missing(m.target.data) : [...m.addedNodes].some((n) => missing(n.textContent))))) fill(); });
  function fill() {
    watcher.disconnect(); root.removeEventListener('input', typed); document.fonts.removeEventListener('loadingerror', fill);
    const link = document.createElement('link'); link.rel = 'stylesheet'; link.href = GOOGLE;
    document.head.prepend(link); // 放最前面：兩邊都有的字，用我們自己的檔案
  }
  if (missing(root.textContent) || [...document.fonts].some((f) => f.status === 'error')) { fill(); return; }
  watcher.observe(root, { subtree: true, childList: true, characterData: true });
  root.addEventListener('input', typed);
  document.fonts.addEventListener('loadingerror', fill); // 剛好換版、舊的字型檔已經不在了：也去 Google 補
}

// 以前用過的字型檔先準備好：字型分成四十幾個小檔，走進字多的頁面（討伐、劇場）會一次用到十幾個，整頁跟著重排、字也會閃一下。
// 只拿已經收在這台裝置裡的，不會多下載；next：排隊等空檔，一次只準備一個
export async function warmFonts(next) {
  const sheet = [...document.styleSheets].find((s) => /\/css\/fonts\.css/.test(s.href));
  for (const { style } of sheet?.cssRules || []) {
    const [, url] = /url\("?([^")]+)/.exec(style.getPropertyValue('src')) || [];
    if (!url || !(await caches.match(new URL(url, sheet.href)))) continue;
    await next();
    const one = String.fromCodePoint(parseInt(style.getPropertyValue('unicode-range').slice(2), 16)); // 每個字只在一個檔裡，拿檔裡的第一個字去要，就只會載那個檔
    await document.fonts.load(`${style.getPropertyValue('font-weight')} 16px ${style.getPropertyValue('font-family')}`, one);
  }
}
