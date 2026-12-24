// 小提示：畫面下方一句話，亮 2.6 秒，字多的久一點（最多 7 秒）；新的一句會換掉舊的，不擋下面的按鈕。
// 視窗（dialog.showModal）排在瀏覽器的最上層，z-index 再高也會被它蓋住，所以小提示用 popover 也排進最上層；
// 還亮著的時候又打開一個視窗，就再排到它上面（湘 12/24：「出發討伐，24 分鐘後回來」被視窗擋住）。
// 孵化、劇場、影片演到一半不插進去，先收著，演完再出來（湘 11/29：不要蓋住出貨畫面）。
const stay = (text) => Math.min(7000, Math.max(2600, 1000 + text.length * 65)); // 24 個字以內 2.6 秒
const FADE_MS = 320; // 等 .toast 淡出完再收

export function createToast(el, { playing = () => false } = {}) {
  let timer = 0;
  const waiting = [];
  const layered = Boolean(el.showPopover); // 沒有 popover 的舊手機照以前的樣子（視窗開著會被蓋住）
  if (layered) el.setAttribute('popover', 'manual'); // 寫在這裡、不寫在 index.html：網頁和程式剛好差一版的時候，提示才不會整個不見
  const later = (fn, ms) => { clearTimeout(timer); timer = setTimeout(fn, ms); };
  const sink = () => { if (layered && el.matches(':popover-open')) el.hidePopover(); };
  const raise = () => { sink(); if (layered) el.showPopover(); };
  const watch = new MutationObserver((list) => {
    if (playing()) hide(); // 演出開始就收掉
    else if (list.some((m) => m.target.matches('dialog[open]'))) raise();
  });
  function show(text) {
    raise();
    el.textContent = text;
    void el.offsetWidth; // 先排好一次透明的，才會淡入
    el.classList.add('is-on');
    watch.observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['open'] }); // 有視窗打開
    watch.observe(document.body, { childList: true }); // 出貨那些演出是直接加在 body 的
    later(hide, stay(text));
  }
  function hide() {
    watch.disconnect();
    el.classList.remove('is-on');
    later(() => { sink(); next(); }, FADE_MS);
  }
  function next() {
    if (!waiting.length) return;
    if (playing()) later(next, 400); else show(waiting.shift());
  }
  function toast(words) {
    const text = String(words ?? '');
    if (!playing()) { show(text); return; }
    if (!waiting.includes(text)) waiting.push(text);
    if (!el.classList.contains('is-on')) later(next, 400);
  }
  // 這句話已經不對了（例如「正在翻開這一頁…」，頁面打開了）：先收掉，不留在剛打開的視窗上面。已經換成別句就不動
  toast.clear = (text) => {
    if (waiting.includes(text)) waiting.splice(waiting.indexOf(text), 1);
    if (el.textContent === text && el.classList.contains('is-on')) hide();
  };
  return toast;
}
