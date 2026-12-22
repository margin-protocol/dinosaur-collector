// 測試的世界（tests/run.mjs 用 node -r 掛在每支測試前面）
// 1. 「今天」固定在同一天的中午：node 和瀏覽器一起換。測試自己再換 Date 或用 p.clock，會疊在這層上面，照樣有效。
// 2. 測試開的瀏覽器只連得到本機，碰不到正式站和後台（12/22 有測試誤開到正式站）。
// 3. 打開或重新整理遊戲時，等首頁畫好才往下走（機器慢的時候，按鈕還沒接上就點會沒反應）。
// 4. 沒過就收工：有些測試失敗後瀏覽器還開著，會一直等到時間上限才結束。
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
