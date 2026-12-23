// 跑測試（健檢 E12，湘 12/23）。推送後 GitHub 會自動跑這支（.github/workflows/check.yml），自己跑也用同一支：
//   node tests/run.mjs                  全部
//   node tests/run.mjs guide tide       檔名裡有這些字的
//   node tests/run.mjs --only=mjs       只跑規則測試，不開瀏覽器（--only=cjs 只跑瀏覽器測試）
//   --shard=1/4 分四份跑第一份　--jobs=3 同時跑幾支　--day=2027-01-10 換一天跑（--day=today 用真的今天）
// 每支測試都活在同一天（DAY）的中午，節日和活動才不會讓舊測試隔天突然壞掉（tests/_world.cjs）。
// 測試檔前五行可以寫：// @day 2027-01-08（換一天跑，@day today 用真的今天）、// @limit 400（跑得久的，秒）、// @webgl（要看首頁會動的居民，平常關著，跑得比較快）。
// 先不跑的寫在 tests/skip.json，一定要附原因。
import { spawn, execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, mkdirSync, createReadStream, createWriteStream, appendFileSync, existsSync, statSync } from 'node:fs';
import http from 'node:http';
import { createRequire } from 'node:module';
import { tmpdir, cpus } from 'node:os';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const DAY = '2026-12-23';
const LIMIT = 170; // 一支最多跑幾秒（用 @limit 改）
const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = resolve(HERE, '..');
const LOGS = process.env.LOGS || join(tmpdir(), 'siang-tests');
const args = process.argv.slice(2), names = args.filter(a => !a.startsWith('--'));
const opt = (k, d) => { const a = args.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const only = opt('only', ''), jobs = Number(opt('jobs', Math.max(1, Math.min(4, cpus().length - 1))));
const [part, parts] = opt('shard', '1/1').split('/').map(Number);
const SKIP = JSON.parse(readFileSync(join(HERE, 'skip.json'), 'utf8'));

/* ---------- 要跑哪些 ---------- */
const helper = f => f.startsWith('_') || ['run.mjs', 'fake-github.cjs'].includes(f);
const all = readdirSync(HERE).filter(f => /\.[cm]js$/.test(f) && !helper(f) && (!only || f.endsWith(`.${only}`))).sort();
const wrongSkip = Object.keys(SKIP).filter(f => !existsSync(join(HERE, f)));
if (wrongSkip.length) { console.error(`tests/skip.json 裡這些檔案已經不在了，請拿掉：${wrongSkip.join('、')}`); process.exit(1); }
const picked = all.filter(f => !names.length || names.some(n => f.includes(n)));
const mine = picked.filter((f, i) => i % parts === part - 1);
const skipped = names.length ? [] : mine.filter(f => SKIP[f]); // 指名要跑的就跑，不管跳過清單
const list = mine.filter(f => !skipped.includes(f));
const source = f => readFileSync(join(HERE, f), 'utf8');
const note = (f, re) => source(f).split('\n').slice(0, 5).join('\n').match(re)?.[1];
const dayOf = f => opt('day', '') || note(f, /@day (\d{4}-\d{2}-\d{2}|today)/) || DAY;
const alone = f => source(f).includes('dev-server.mjs'); // 會開本機後台的測試共用連接埠，一支一支跑

/* ---------- 跑 ---------- */
const env = { ...process.env, TZ: 'Asia/Taipei' };
if (!env.CHROMIUM_PATH && existsSync('/opt/pw-browsers/chromium')) env.CHROMIUM_PATH = '/opt/pw-browsers/chromium';
try { createRequire(join(HERE, 'x.cjs')).resolve('playwright'); } catch { env.NODE_PATH = execFileSync('npm', ['root', '-g'], { encoding: 'utf8' }).trim(); }
const say = (mark, r) => console.log(`${mark} ${String(r.sec).padStart(3)}s ${r.f}`);
function run(f) {
  const day = dayOf(f), limit = Number(note(f, /@limit (\d+)/) || LIMIT), from = Date.now(), log = join(LOGS, `${f}.txt`);
  const off = day === 'today' ? 0 : Date.parse(`${day}T12:00:00+08:00`) - from;
  return new Promise(done => {
    const child = spawn(process.execPath, [join('tests', f)], { cwd: ROOT, detached: true, stdio: ['ignore', 'pipe', 'pipe'], env: { ...env, TEST_DAY_OFF: String(off), NODE_OPTIONS: `${process.env.NODE_OPTIONS || ''} --require "${join(HERE, '_world.cjs')}"`.trim() } });
    let text = ''; const file = createWriteStream(log);
    for (const s of [child.stdout, child.stderr]) s.on('data', d => { file.write(d); if (text.length < 20000) text += d; });
    const kill = () => { try { process.kill(-child.pid, 'SIGKILL'); } catch {} };
    let late = false; const timer = setTimeout(() => { late = true; kill(); }, limit * 1000);
    child.on('close', code => {
      clearTimeout(timer); kill(); file.end(); // 測試結束後，它開的瀏覽器和後台一起收掉
      done({ f, day, ok: code === 0, sec: Math.round((Date.now() - from) / 1000), text: late ? `超過 ${limit} 秒還沒跑完\n${text}` : text });
    });
  });
}
async function runAll(files, n, mark = '沒過') {
  const queue = [...files], out = [];
  await Promise.all(Array.from({ length: n }, async () => { while (queue.length) { const r = await run(queue.shift()); say(r.ok ? '　過' : mark, r); out.push(r); } }));
  return out;
}
// 測試用的網站：回應的時間也跟著測試的日期走（遊戲把伺服器時間當可信時間）
// 網頁裡的安全規則（CSP）照正式站的跑，只多放行本機後台（dev-server.mjs），所以漏登記的程式或網站在這裡就會紅
const LIVE_CONNECT = "connect-src 'self'", LOCAL_CONNECT = "connect-src 'self' http://127.0.0.1:* http://localhost:*";
const TYPES = { html: 'text/html', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', webmanifest: 'application/manifest+json', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml', mp3: 'audio/mpeg', mp4: 'video/mp4', woff2: 'font/woff2', wasm: 'application/wasm' };
const site = http.createServer((req, res) => {
  const off = Number(/test_day_off=(-?\d+)/.exec(req.headers.cookie || '')?.[1] || 0); res.setHeader('date', new Date(Date.now() + off).toUTCString());
  let file = join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname)), st = statSync(file, { throwIfNoEntry: false });
  if (st?.isDirectory() && !req.url.split('?')[0].endsWith('/')) { res.writeHead(301, { location: `${req.url.split('?')[0]}/` }); return res.end(); }
  if (st?.isDirectory()) { file = join(file, 'index.html'); st = statSync(file, { throwIfNoEntry: false }); }
  if (!st?.isFile() || !file.startsWith(ROOT)) { res.writeHead(404, { 'content-type': 'text/html; charset=utf-8' }); return res.end('沒有這個檔案'); } // 要有內容，不然瀏覽器會當成開不了
  const page = file.endsWith('.html') ? Buffer.from(readFileSync(file, 'utf8').replace(LIVE_CONNECT, LOCAL_CONNECT)) : null;
  res.writeHead(200, { 'content-type': TYPES[extname(file).slice(1)] || 'application/octet-stream', 'content-length': page ? page.length : st.size, 'last-modified': st.mtime.toUTCString() });
  if (req.method === 'HEAD') return res.end();
  if (page) return res.end(page);
  createReadStream(file).pipe(res);
});
const git = (...a) => { try { return execFileSync('git', ['-C', ROOT, ...a], { encoding: 'utf8' }); } catch { return null; } };

mkdirSync(LOGS, { recursive: true });
const cleanReview = git('status', '--porcelain', 'docs/review') === ''; // 測試會重拍 docs/review 的圖，跑完還原（本來就有改到的不碰）
if (list.some(f => f.endsWith('.cjs'))) await new Promise(ok => {
  site.on('error', () => { console.error('8000 這個連接埠有人在用，先關掉再跑（測試要自己開網站）。'); process.exit(1); });
  site.listen(8000, '127.0.0.1', ok);
});
console.log(`跑 ${list.length} 支${skipped.length ? `，跳過 ${skipped.length} 支` : ''}，同時 ${jobs} 支，記錄在 ${LOGS}`);
const results = [...await runAll(list.filter(f => !alone(f)), jobs), ...await runAll(list.filter(alone), 1)];
const failed = results.filter(r => !r.ok), shaky = [];
if (failed.length && failed.length <= Math.max(5, list.length / 5)) { // 剛才同時跑太擠可能會超時，沒過的一支一支再跑一次
  console.log(`\n${failed.length} 支沒過，單獨再跑一次`);
  for (const again of await runAll(failed.map(r => r.f), 1, '還是沒過')) if (again.ok) { const i = failed.findIndex(r => r.f === again.f); shaky.push({ ...again, text: failed[i].text }); failed.splice(i, 1); } else Object.assign(failed.find(r => r.f === again.f), again);
}
site.close();
if (cleanReview) { git('checkout', '--', 'docs/review'); git('clean', '-fdq', 'docs/review'); }

/* ---------- 結果 ---------- */
const plain = t => t.replace(/\x1b?\[\d+m/g, '');
const gist = (t, n) => { // 太長就留開頭和結尾：瀏覽器的錯誤，擋住按鈕的東西常常寫在最後面
  const lines = plain(t).trim().split('\n'), half = n / 2;
  return lines.length <= n ? lines.join('\n') : [...lines.slice(0, half), `…（中間 ${lines.length - n} 行沒印）`, ...lines.slice(-half)].join('\n');
};
const reason = r => plain(r.text).split('\n').map(l => l.trim()).find(l => /Error|超過|exceeded|not ok|✖/.test(l) && !/triggerUncaught/.test(l)) || plain(r.text).trim().split('\n')[0] || '沒有留下訊息';
const passed = list.length - failed.length;
for (const r of failed) console.log(`\n──── ${r.f}（測試裡的日期 ${r.day}）\n${gist(r.text, 40)}`);
for (const r of shaky) console.log(`\n──── ${r.f}：重跑才過，第一次是這樣沒過的\n${gist(r.text, 20)}`); // 看運氣的測試要找得到原因
console.log(`\n${failed.length ? '✗' : '✓'} 過 ${passed}／${list.length}${skipped.length ? `，跳過 ${skipped.length}` : ''}${shaky.length ? `，重跑才過 ${shaky.length}（${shaky.map(r => r.f).join('、')}）` : ''}`);
if (failed.length) console.log(`沒過：${failed.map(r => r.f).join(' ')}`);
if (process.env.GITHUB_STEP_SUMMARY) {
  const row = r => `| \`${r.f}\` | ${reason(r).replace(/\|/g, '／').slice(0, 200)} |`;
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, [
    `### ${failed.length ? `❌ ${failed.length} 支沒過` : '✅ 全部通過'}（跑了 ${list.length} 支${skipped.length ? `，跳過 ${skipped.length} 支` : ''}）`,
    ...(failed.length ? ['', '| 測試 | 第一行錯誤 |', '|---|---|', ...failed.map(row)] : []),
    ...(shaky.length ? ['', `重跑一次才過（不穩）：${shaky.map(r => `\`${r.f}\``).join('、')}`] : []),
    ...(skipped.length ? ['', '<details><summary>跳過的測試</summary>', '', ...skipped.map(f => `- \`${f}\`：${SKIP[f]}`), '', '</details>'] : []), '', ''].join('\n'));
}
if (process.env.GITHUB_ACTIONS) for (const [r, kind, note] of [...failed.slice(0, 10).map(r => [r, 'error', '沒過']), ...shaky.slice(0, 5).map(r => [r, 'warning', '重跑才過'])]) { // 標在這次推送上，不用翻記錄就看得到哪裡沒過
  const body = `日期 ${r.day}\n${gist(r.text, 30)}`.slice(0, 3000);
  console.log(`::${kind} file=tests/${r.f},title=${r.f} ${note}::${body.replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A')}`);
}
process.exit(failed.length ? 1 : 0);
