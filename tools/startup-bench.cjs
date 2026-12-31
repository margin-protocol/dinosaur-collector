// Run from repository root with Playwright and a local self-signed certificate, see docs/STARTUP.md.
const { chromium, webkit, devices } = require('playwright');
const fs = require('node:fs'),
  path = require('node:path'),
  zlib = require('node:zlib');
const { createHash } = require('node:crypto');
const out = process.argv[2],
  mode = process.argv[3] || 'android';
const web = mode === 'webkit',
  desktop = mode === 'desktop';
const root = path.resolve(process.env.ROOT || '.'),
  port = Number(process.env.PORT || 3067);
const origin = 'https://127.0.0.1:' + port;
const rtt = Number(process.env.RTT || (desktop ? 10 : 90)),
  mbps = Number(process.env.MBPS || (desktop ? 100 : 12));
const files = new Map(),
  queue = [];
let rows = [],
  changed = false,
  start = 0;
const ms = () => Math.round(performance.now() - start);
const types = {
  html: 'text/html',
  js: 'text/javascript',
  mjs: 'text/javascript',
  css: 'text/css',
  json: 'application/json',
  woff2: 'font/woff2',
  webp: 'image/webp',
  png: 'image/png',
  svg: 'image/svg+xml',
  webmanifest: 'application/manifest+json',
  mp3: 'audio/mpeg',
};
function file(p) {
  if (files.has(p)) return files.get(p);
  const f = path.resolve(root, p),
    ext = p.split('.').pop();
  if (!f.startsWith(root + '/') || !fs.statSync(f, { throwIfNoEntry: false })?.isFile()) return null;
  const raw = fs.readFileSync(f),
    zip = /^(html|css|m?js|svg|json|webmanifest)$/.test(ext);
  const data = zip ? zlib.gzipSync(raw) : raw;
  const value = {
    data,
    headers: {
      'Content-Type': types[ext] || 'application/octet-stream',
      'Cache-Control': /^(vendor|assets\/fonts)\//.test(p)
        ? 'public, max-age=31536000, immutable'
        : 'public, max-age=0, must-revalidate',
      'Content-Length': data.length,
      ETag: '"' + createHash('sha256').update(raw).digest('hex') + '"',
      ...(zip ? { 'Content-Encoding': 'gzip' } : {}),
    },
  };
  files.set(p, value);
  return value;
}
const srv = require('node:http2').createSecureServer(
  { key: fs.readFileSync('/tmp/siang-key.pem'), cert: fs.readFileSync('/tmp/siang-cert.pem'), allowHTTP1: true },
  (req, res) => {
    const p = decodeURIComponent(new URL(req.url, origin).pathname.slice(1)) || 'index.html';
    const f = file(p),
      row = { p, m: req.method, start: ms(), bytes: 0 };
    rows.push(row);
    res.on('error', () => {});
    setTimeout(() => {
      if (res.destroyed) return;
      if (!f) {
        row.code = 404;
        res.writeHead(404);
        res.end();
        return;
      }
      const h = { ...f.headers };
      if (changed && p === 'changelog.json') h.ETag = '"release2"';

      const same = req.headers['if-none-match'] === h.ETag;
      row.code = same ? 304 : 200;
      res.writeHead(row.code, h);
      if (same || req.method === 'HEAD') {
        row.end = ms();
        res.end();
        return;
      }
      queue.push({ res, row, data: f.data });
    }, rtt);
  },
);
let tick = performance.now();
setInterval(() => {
  const now = performance.now();
  let available = Math.floor(Math.min(30, now - tick) * mbps * 125);
  tick = now;
  while (queue.length && available > 0) {
    const item = queue.shift(),
      { res, row, data } = item;
    if (res.destroyed) continue;
    const n = Math.min(8192, available, data.length - row.bytes);
    res.write(data.subarray(row.bytes, row.bytes + n));
    available -= n;
    row.bytes += n;
    if (row.bytes === data.length) {
      row.end = ms();
      res.end();
    } else queue.push(item);
  }
}, 5).unref();
const metrics = async (c) =>
  c ? Object.fromEntries((await c.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value])) : {};
async function run(profile, trial) {
  const browser = await (web ? webkit : chromium).launch(
    web
      ? {}
      : {
          executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
          args: ['--no-sandbox', '--ignore-certificate-errors', '--disable-background-networking'],
        },
  );
  const context = await browser.newContext({
    ...(desktop ? { viewport: { width: 1366, height: 768 } } : devices[web ? 'iPhone 13' : 'Pixel 5']),
    ignoreHTTPSErrors: true,
    timezoneId: 'Asia/Taipei',
  });
  const seed = profile === 'full' ? JSON.parse(fs.readFileSync('/tmp/siang-fixture.json')) : null;
  await context.addInitScript(
    ({ seed, origin }) => {
      if (location.origin !== origin) return;
      globalThis.__SIANG_MIRROR_TEST__ = true;
      globalThis.__testBuild = true;
      const k = 'siang-collector:';
      if (seed && !localStorage.getItem(k + 'v1')) {
        localStorage.setItem(k + 'v1', JSON.stringify(seed));
        localStorage.setItem(k + 'residents:v1', '["001","047","068"]');
        localStorage.setItem(k + 'auto-swap:v1', '0');
      }
      const real = window.fetch;
      window.fetch = function (input, ...args) {
        const url = new URL(input.url || input, location.href);
        if (url.origin !== origin) return Promise.reject(new TypeError('offline fixture'));
        return real.call(this, input, ...args);
      };
      performance.setResourceTimingBufferSize(1500);
      const d = (window.audit = { long: [], lcp: 0, reads: 0, writes: 0 });
      for (const [method, key] of [
        ['getItem', 'reads'],
        ['setItem', 'writes'],
      ]) {
        const fn = Storage.prototype[method];
        Storage.prototype[method] = function (...a) {
          if (a[0] === k + 'v1') d[key]++;
          return fn.apply(this, a);
        };
      }
      for (const type of ['longtask', 'largest-contentful-paint'])
        if (PerformanceObserver.supportedEntryTypes.includes(type))
          new PerformanceObserver((list) => {
            for (const x of list.getEntries())
              if (type === 'longtask') d.long.push([Math.round(x.startTime), Math.round(x.duration)]);
              else {
                d.lcp = Math.round(x.startTime);
                d.lcpEl = x.url?.split('/').pop() || x.element?.className;
              }
          }).observe({ type, buffered: true });
      const obs = new MutationObserver(() => {
        if (!window.__siangBooted) return;
        obs.disconnect();
        d.boot = Math.round(performance.now());
        d.bootReads = d.reads;
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            d.ready = Math.round(performance.now());
          }),
        );
      });
      obs.observe(document, { subtree: true, attributes: true, childList: true });
    },
    { seed, origin },
  );
  let p, cdp;
  changed = false;
  for (const stage of (process.env.STAGES || 'cold,second,warm,reload,aged,update').split(',')) {
    if (stage === 'aged')
      await p.evaluate(async () => {
        const cache = await caches.open('siang-collector-v3');
        for (const key of await cache.keys()) {
          if (!key.url.includes('/assets/')) continue;
          const r = await cache.match(key),
            h = new Headers(r.headers);
          h.set('date', new Date(Date.now() - 172800000).toUTCString());
          await cache.put(key, new Response(await r.blob(), { headers: h }));
        }
      });
    if (stage !== 'reload') {
      if (p) await p.close();
      p = await context.newPage();
      p.on('pageerror', (e) => console.error(e.message.slice(0, 150)));
      if (!web) {
        cdp = await context.newCDPSession(p);
        await cdp.send('Performance.enable');
        await cdp.send('Emulation.setCPUThrottlingRate', { rate: desktop ? 1 : Number(process.env.CPU || 2) });
      }
    }
    if (stage === 'update') changed = true;
    const before = await metrics(cdp);
    const trace = {};
    if (cdp && process.env.TRACE) {
      cdp.on('Tracing.dataCollected', ({ value }) => {
        for (const { name, dur } of value)
          if (dur && /decode|layout|ParseHTML|Evaluate|compile|Paint$|style|RasterTask/i.test(name))
            trace[name] = (trace[name] || 0) + Math.round(dur);
      });
      await cdp.send('Tracing.start', {
        categories: 'devtools.timeline,disabled-by-default-devtools.timeline,v8',
        transferMode: 'ReportEvents',
      });
    }
    rows = [];
    start = performance.now();
    if (stage === 'reload') await p.reload({ waitUntil: 'commit' });
    else await p.goto(origin, { waitUntil: 'commit' });
    await p.waitForFunction(() => window.audit?.ready, null, { timeout: 60000 });
    const interactive = await metrics(cdp);
    if (cdp && process.env.TRACE) {
      const ended = new Promise((done) => cdp.once('Tracing.tracingComplete', done));
      await cdp.send('Tracing.end');
      await ended;
    }
    await p.waitForTimeout(2400);
    const a = await p.evaluate(() => {
      const nav = performance.getEntriesByType('navigation')[0];
      return {
        ...audit,
        worker: !!nav.workerStart,
        ttfb: Math.round(nav.responseStart),
        dcl: Math.round(nav.domContentLoadedEventEnd),
        fcp: Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime || 0),
        dex: Object.keys(JSON.parse(localStorage.getItem('siang-collector:v1')).dex).length,
        dom: document.getElementsByTagName('*').length,
        imgs: [...document.images]
          .filter((x) => x.naturalWidth)
          .map((x) => [x.src.split('/').pop(), x.naturalWidth, x.naturalHeight]),
        resources: performance
          .getEntriesByType('resource')
          .map((x) => [
            x.name.split('?')[0].replace(location.origin + '/', ''),
            Math.round(x.startTime),
            Math.round(x.responseEnd),
            x.transferSize,
            Math.round(x.workerStart || 0),
          ]),
      };
    });
    const m = await metrics(cdp);
    const net = rows.filter((x) => x.start <= a.ready);
    const sum = (list) => list.reduce((v, x) => v + x.bytes, 0);
    const diff = (k) =>
      Math.round(
        (interactive[k] -
          (before.NavigationStart === interactive.NavigationStart ||
          (interactive.TaskDuration > before.TaskDuration && interactive.ScriptDuration >= before.ScriptDuration)
            ? before[k]
            : 0)) *
          1000,
      );
    const summary = {
      profile,
      trial,
      stage,
      boot: a.boot,
      ready: a.ready,
      lcp: a.lcp,
      ttfb: a.ttfb,
      n: net.length,
      kb: Math.round(sum(net) / 1000),
      allN: rows.length,
      allKB: Math.round(sum(rows) / 1000),
      hit: a.resources.filter((x) => x[4] && !net.some((y) => y.p === x[0]) && x[1] <= a.ready).length,
      js: diff('ScriptDuration'),
      task: diff('TaskDuration'),
      heap: Math.round(m.JSHeapUsedSize / 104857.6) / 10,
      tbt: a.long.filter(([at]) => at < a.ready).reduce((s, [, ms]) => s + ms - 50, 0),
      dex: a.dex,
      reads: a.bootReads,
      worker: a.worker,
    };
    console.log(JSON.stringify(summary));
    fs.writeFileSync(
      out + '/' + profile + '-' + trial + '-' + stage + '.json',
      JSON.stringify({ summary, a, rows, trace, before, interactive }),
    );
    if (trial === 1 && stage === 'cold') await p.screenshot({ path: out + '/' + profile + '.png' });
    if (stage === 'cold') await p.waitForTimeout(2000);
  }
  await browser.close();
}
(async () => {
  for (const folder of ['js', 'css'])
    for (const name of fs.readdirSync(path.join(root, folder))) file(folder + '/' + name);
  fs.mkdirSync(out, { recursive: true });
  await new Promise((ok) => srv.listen(port, '127.0.0.1', ok));
  for (let trial = 1; trial <= Number(process.env.RUNS || 1); trial++)
    for (const profile of (process.env.PROFILES || 'full,new').split(',')) await run(profile, trial);
  srv.close();
  process.exit();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
