// 第五輯「配方羈絆」的合照：用三位現有的立繪合成（js/team-bonds-v5.js 的 nos 和 scene）。
//   NODE_PATH=$(npm root -g) node tools/recipe-bond-art.cjs [--style=B] [--out=資料夾] [id …]
// 不寫 --out 就直接出到 assets/bonds/ 和 thumbs/。已經換成湘手繪的那幾組，指名要重做的 id，不要整批重跑。
const { chromium } = require('playwright');
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const ROOT = path.resolve(__dirname, '..'), args = process.argv.slice(2);
const opt = (k, d) => args.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3) || d;
const style = opt('style', 'B'), out = path.resolve(opt('out', path.join(ROOT, 'assets/bonds'))), ids = args.filter((a) => !a.startsWith('--'));
const TYPE = { '.js': 'text/javascript', '.webp': 'image/webp', '.html': 'text/html' };

async function paint({ style, bond, images }) { // 在瀏覽器裡畫
  const load = async (src) => { const i = new Image(); i.src = src; await i.decode(); return i; };
  const W = 1448, H = 1086, cv = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = cv.getContext('2d');
  // 立繪的實際範圍（畫布四周是透明的）
  const fit = async (src) => {
    const i = await load(src), c = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }), x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(i, 0, 0); const d = x.getImageData(0, 0, i.width, i.height).data; let l = i.width, r = 0, t = i.height, b = 0;
    for (let y = 0; y < i.height; y += 2) for (let n = 0; n < i.width; n += 2) if (d[(y * i.width + n) * 4 + 3] > 40) { l = Math.min(l, n); r = Math.max(r, n); t = Math.min(t, y); b = Math.max(b, y); }
    return { i, l, t, w: r - l, h: b - t };
  };
  const [T, A, B] = await Promise.all(images.map(fit));
  const cover = (i, x, y, w, h) => { const k = Math.max(w / i.width, h / i.height); g.drawImage(i, x + (w - i.width * k) / 2, y + (h - i.height * k) / 2, i.width * k, i.height * k); };
  const put = (s, cx, foot, maxH, maxW, shade = true) => { // 腳踩在 foot、水平置中 cx
    const k = Math.min(maxH / s.h, maxW / s.w), w = s.w * k, h = s.h * k;
    if (shade) { g.save(); g.translate(cx, foot - 4); g.scale(1, .09); const q = g.createRadialGradient(0, 0, 0, 0, 0, w * .5); q.addColorStop(0, 'rgba(30,18,14,.55)'); q.addColorStop(1, 'rgba(30,18,14,0)'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, w * .5, 0, 7); g.fill(); g.restore(); }
    g.drawImage(s.i, s.l, s.t, s.w, s.h, cx - w / 2, foot - h, w, h);
  };
  const backdrop = async () => {
    const [name, mood] = bond.scene.split('#');
    if (name === 'self') { // 配方居民的圖自己就是一整張場景（歸潮之約）：裁掉圓角，放大當背景，兩位搭檔站前面
      const k = W / (T.w * .94), sw = T.w * .94, sh = H / k; g.drawImage(T.i, T.l + T.w * .03, T.t + T.h * .06, sw, sh, 0, 0, W, H); return;
    }
    cover(await load(`/assets/scene/${name}.webp`), 0, 0, W, H);
    if (mood === 'night') { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#5a66a8'; g.fillRect(0, 0, W, H); g.restore(); }
  };
  if (style === 'A') { // 研究筆記拼貼
    g.fillStyle = '#f4ead9'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(217,200,172,.4)'; for (let y = 53; y < H; y += 55) g.fillRect(0, y, W, 2);
    const scene = Object.assign(document.createElement('canvas'), { width: W, height: H });
    const back = g.getImageData(0, 0, W, H); await backdrop(); scene.getContext('2d').drawImage(cv, 0, 0); g.putImageData(back, 0, 0);
    const card = (s, x, y, w, h, rot, tape) => {
      g.save(); g.translate(x, y); g.rotate(rot); g.shadowColor = 'rgba(122,90,52,.3)'; g.shadowBlur = 30; g.shadowOffsetY = 12; g.fillStyle = '#fffdf8'; g.fillRect(-w / 2, -h / 2, w, h); g.shadowColor = 'transparent';
      const iw = w - 40, ih = h - 94; g.save(); g.beginPath(); g.rect(-iw / 2, -h / 2 + 20, iw, ih); g.clip(); cover(scene, -iw / 2, -h / 2 + 20, iw, ih); g.fillStyle = 'rgba(255,250,240,.35)'; g.fillRect(-iw / 2, -h / 2 + 20, iw, ih);
      put(s, 0, -h / 2 + 20 + ih - 16, ih - 50, iw - 20); g.restore(); g.fillStyle = tape; g.fillRect(-75, -h / 2 - 22, 150, 42); g.restore();
    };
    card(A, 292, 372, 440, 540, -.09, 'rgba(232,185,176,.85)'); card(B, W - 292, 372, 440, 540, .09, 'rgba(185,211,196,.85)'); card(T, W / 2, 650, 620, 760, 0, 'rgba(241,213,143,.9)');
  } else if (style === 'C') { // 底片三格
    g.fillStyle = '#2c2430'; g.fillRect(0, 0, W, H); g.fillStyle = '#f6e7d2'; for (let x = 34; x < W; x += 96) for (const y of [46, H - 102]) { g.beginPath(); g.roundRect(x, y, 46, 56, 8); g.fill(); }
    [[A, 40, '#f3d3c8'], [T, 514, '#f8e3b4'], [B, 988, '#cfe0d6']].forEach(([s, x, c]) => { g.save(); g.beginPath(); g.roundRect(x, 150, 420, H - 300, 14); g.clip(); g.fillStyle = c; g.fillRect(x, 150, 420, H - 300); put(s, x + 210, H - 175, 680, 400, false); g.restore(); });
  } else { // 場景合照：搭檔在後面左右，配方居民站中間
    await backdrop();
    const q = g.createLinearGradient(0, H * .55, 0, H); q.addColorStop(0, 'rgba(40,22,18,0)'); q.addColorStop(1, 'rgba(40,22,18,.28)'); g.fillStyle = q; g.fillRect(0, 0, W, H);
    if (bond.scene === 'self') { // 兩位搭檔放進下面兩角的圓框
      for (const [m, x] of [[A, 206], [B, W - 206]]) {
        const y = H - 206, r = 168; g.save(); g.shadowColor = 'rgba(10,20,50,.5)'; g.shadowBlur = 26; g.fillStyle = '#f3e3c3'; g.beginPath(); g.arc(x, y, r + 9, 0, 7); g.fill(); g.restore();
        g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip(); g.fillStyle = '#1f4f7c'; g.fillRect(x - r, y - r, r * 2, r * 2); const k = r * 2.5 / m.w; g.drawImage(m.i, m.l, m.t, m.w, m.h, x - m.w * k / 2, y - r - 6, m.w * k, m.h * k); g.restore();
      }
      return done();
    }
    if (bond.back) { put(A, 250, H - 300, 420, 430); put(B, W - 250, H - 300, 420, 430); } else { put(A, 290, H - 92, 660, 540); put(B, W - 290, H - 92, 660, 540); }
    put(T, W / 2, H - 34, 770, 690);
  }
  return done();
  function done() {
    const small = Object.assign(document.createElement('canvas'), { width: 384, height: 288 }), s = small.getContext('2d'); s.imageSmoothingQuality = 'high'; s.drawImage(cv, 0, 0, 384, 288);
    return [cv.toDataURL('image/webp', .86), small.toDataURL('image/webp', .84)];
  }
}

(async () => {
  const server = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (q.url === '/') return r.end('<!doctype html>'); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); }).listen(0);
  await new Promise((done) => server.once('listening', done));
  const browser = await chromium.launch(), page = await browser.newPage(); await page.goto(`http://127.0.0.1:${server.address().port}/`);
  const bonds = await page.evaluate(async () => { const { ALL_RECIPE_BONDS } = await import('/js/team-bonds-v5.js'), { CHARACTERS } = await import('/js/eggs.js'); return ALL_RECIPE_BONDS.map((b) => ({ id: b.id, scene: b.scene, back: b.back, images: b.nos.map((n) => `/assets/characters/${CHARACTERS[n].image}.webp`) })); });
  fs.mkdirSync(path.join(out, 'thumbs'), { recursive: true });
  for (const b of bonds.filter((x) => !ids.length || ids.includes(x.id))) {
    const [full, thumb] = (await page.evaluate(paint, { style, bond: b, images: b.images })).map((u) => Buffer.from(u.split(',')[1], 'base64'));
    fs.writeFileSync(path.join(out, `${b.id}.webp`), full); fs.writeFileSync(path.join(out, 'thumbs', `${b.id}.webp`), thumb);
    console.log(b.id, `${Math.round(full.length / 1024)}KB`, `${Math.round(thumb.length / 1024)}KB`);
  }
  await browser.close(); server.close();
})();
