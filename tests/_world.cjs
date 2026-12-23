// 測試的世界（tests/run.mjs 用 node -r 掛在每支測試前面）
// 1. 「今天」固定在同一天的中午：node 和瀏覽器一起換。測試自己再換 Date 或用 p.clock，會疊在這層上面，照樣有效。
// 2. 測試開的瀏覽器只連得到本機，碰不到正式站和後台（12/22 有測試誤開到正式站）。
// 3. 打開或重新整理遊戲時，等首頁畫好才往下走（機器慢的時候，按鈕還沒接上就點會沒反應）。
// 4. 沒過就收工：有些測試失敗後瀏覽器還開著，會一直等到時間上限才結束。
// 5. 點開的大圖先放小圖、再換原圖（js/eggs.js loadFull）。測試等圖畫好（img.decode()）時，要等到原圖；換圖那一下瀏覽器會說解不開。
// 6. 圖鑑登錄、成就這些「完成」小卡（js/done-fx.js）會自己跳出來蓋住整個畫面，早一點晚一點看機器快慢。一跳出來就收掉；檔案裡有寫到 dfx 的測試是要看它的，不收。
// 7. 首頁會動的居民（js/home-rig.js）用 WebGL 畫。測試的電腦沒有顯示卡，一格一格用 CPU 算會拖慢每一支，所以平常當成手機不支援，首頁是原本的立繪。要看會動的，在測試檔前五行寫 // @webgl；想讓全部測試都用會動的首頁跑一遍：WEBGL=1 node tests/run.mjs。
const OFF = Number(process.env.TEST_DAY_OFF || 0);

function shiftDate(off) {
  if (!off || globalThis.__testDayOff !== undefined) return; // 同一頁只換一次
  Object.defineProperty(globalThis, '__testDayOff', { value: off });
  const Real = Date, clock = Real.now.bind(Real), now = () => clock() + off;
  Real.now = now;
  globalThis.Date = new Proxy(Real, {
    construct: (T, args, N) => Reflect.construct(T, args.length ? args : [now()], N),
    apply: () => new Real(now()).toString(),
  });
}
shiftDate(OFF);

function waitForFull() {
  const decode = HTMLImageElement.prototype.decode;
  HTMLImageElement.prototype.decode = async function () {
    const until = performance.now() + 10000;
    while (this.dataset.full && /\/thumb\//.test(this.src)) {
      if (performance.now() > until) throw new Error(`原圖一直沒換上來：${this.dataset.full}`);
      await new Promise(r => setTimeout(r, 30));
    }
    return decode.call(this);
  };
}

const watchesDone = () => { try { return /dfx/.test(require('node:fs').readFileSync(process.argv[1], 'utf8')); } catch { return false; } };
function putAwayDone() {
  const put = (n) => {
    if (n.classList?.contains('dfx-stamp')) n.click(); // 點到紙條外面：收起來，不去看
    else if (n.classList?.contains('dfx-card')) n.querySelector('.dfx-card__later').click();
  };
  new MutationObserver((list) => { for (const m of list) m.addedNodes.forEach(put); }).observe(document, { childList: true, subtree: true });
}

const wantsWebgl = () => { if (process.env.WEBGL) return true; try { return /@webgl/.test(require('node:fs').readFileSync(process.argv[1], 'utf8').split('\n').slice(0, 5).join('\n')); } catch { return false; } };
function noWebgl() {
  const get = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (kind, ...a) { return /webgl/.test(kind) ? null : get.call(this, kind, ...a); };
}

const ready = (page) => { // 開到遊戲首頁才等；別的頁面、故意只等一半的（waitUntil）不管
  for (const name of ['goto', 'reload']) {
    const go = page[name].bind(page);
    page[name] = async (...a) => {
      const res = await go(...a), until = a.at(-1)?.waitUntil;
      if (!until || until === 'load' || until === 'networkidle') await page.waitForFunction(() => !document.getElementById('intro') || globalThis.__siangBooted, null, { timeout: 5000 }).catch(() => {});
      return res;
    };
  }
  return page;
};

const NOWHERE = { server: 'http://127.0.0.1:9', bypass: '127.0.0.1,localhost' };
function fence(pw) {
  if (pw.__fenced) return; Object.defineProperty(pw, '__fenced', { value: true });
  for (const type of [pw.chromium, pw.webkit, pw.firefox]) {
    const launch = type.launch.bind(type);
    type.launch = async (options = {}) => {
      const browser = await launch({ proxy: NOWHERE, ...options });
      const newContext = browser.newContext.bind(browser); // browser.newPage() 裡面也是走這支
      browser.newContext = async (...a) => {
        const ctx = await newContext(...a), newPage = ctx.newPage.bind(ctx);
        await ctx.addInitScript(shiftDate, OFF);
        await ctx.addInitScript(waitForFull);
        if (!watchesDone()) await ctx.addInitScript(putAwayDone);
        if (!wantsWebgl()) await ctx.addInitScript(noWebgl);
        await ctx.addCookies([{ name: 'test_day_off', value: String(OFF), url: 'http://127.0.0.1:8000' }]); // 網站回應的時間也用這一天
        ctx.newPage = async (...b) => ready(await newPage(...b));
        return ctx;
      };
      return browser;
    };
  }
}
setInterval(() => { if (process.exitCode) setTimeout(() => process.exit(), 2000).unref(); }, 1000).unref();
const Module = require('node:module'), load = Module._load;
Module._load = function (id, ...rest) { const m = load.call(this, id, ...rest); if (id === 'playwright') fence(m); return m; };
