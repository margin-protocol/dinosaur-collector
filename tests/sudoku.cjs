// 每日數獨（湘 12/7，12/8 正式服）：手記「每天」有入口 → 填錯標紅、筆記、復原、提示 → 解完拿能量（每個難度每天一次）→ 練習題沒獎勵 → 重開還在
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const ROOT=path.join(__dirname,'..');
const TYPES={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.mp3':'audio/mpeg','.woff2':'font/woff2'};
async function serve(ctx){await ctx.route('http://127.0.0.1:8000/**',r=>{const u=new URL(r.request().url());let f=decodeURIComponent(u.pathname);if(f.endsWith('/'))f+='index.html';const file=path.join(ROOT,f);if(!file.startsWith(ROOT)||!fs.existsSync(file)||fs.statSync(file).isDirectory())return r.fulfill({status:404,body:''});return r.fulfill({status:200,body:fs.readFileSync(file),headers:{'content-type':TYPES[path.extname(file)]||'application/octet-stream'}});});}
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const W=Number(process.env.W||360);
const ctx=await b.newContext({viewport:{width:W,height:800},deviceScaleFactor:Number(process.env.DPR||1),isMobile:true,hasTouch:true,serviceWorkers:'block'});await serve(ctx);
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const shot=async(n)=>{if(process.env.SHOT)await p.screenshot({path:`${process.env.SHOT}-${n}.png`});};
const KEY='siang-collector:test:v1';if(process.env.THEME)await ctx.addInitScript(t=>{try{localStorage.setItem('siang-collector:theme:v1',t);localStorage.setItem('siang-test:siang-collector:theme:v1',t)}catch{}},process.env.THEME);
await p.goto('http://127.0.0.1:8000/');await p.waitForTimeout(800);
assert.equal(await p.evaluate(()=>document.getElementById('open-sudoku').hidden),false,'正式服有入口');
await p.goto('http://127.0.0.1:8000/?test');await p.waitForTimeout(900);
if(await p.isVisible('#intro-ok'))await p.click('#intro-ok');
assert.equal(await p.evaluate(()=>document.getElementById('open-sudoku').hidden),false,'測試服有入口');
await p.evaluate(()=>document.getElementById('open-sudoku').click());await p.locator('#sudoku-dialog[open]').waitFor();
assert.equal(await p.locator('#sudoku-grid .sdk-cell').count(),81);
const info=()=>p.evaluate(async()=>{const S=await import('/js/sudoku.js');const {todayKey}=await import('/js/wishes.js');const k=Object.keys(localStorage).find(k=>/siang-collector:.*v1$/.test(k)&&localStorage.getItem(k).includes('"sudoku"'));const s=JSON.parse(localStorage.getItem(k));const lv=s.sudoku.level;const pl=s.sudoku.play[lv]||{g:""};return {k,lv,g:pl.g,sol:pl.seed?S.puzzleOf(pl,lv).solution:[],energy:s.energy,pl,paid:s.sudoku.paid,date:todayKey()};});
let I=await info();assert.equal(I.lv,'easy');const e0=I.energy;
const empties=[...I.g].map((c,i)=>c==='0'?i:-1).filter(i=>i>=0);
const cell=i=>p.locator(`#sudoku-grid .sdk-cell[data-i="${i}"]`);const key=n=>p.locator(`#sudoku-keys .sdk-key[data-n="${n}"]`);
// 填錯：標紅、填錯次數 +1
let i0=empties[0];await cell(i0).click();await key(I.sol[i0]%9+1).click();await p.waitForTimeout(150);
assert(await cell(i0).evaluate(e=>e.classList.contains('is-bad')),'填錯標紅');assert.match(await p.textContent('#sudoku-mis'),/填錯 1 次/);
await shot('wrong');
// 復原
await p.click('#sudoku-undo');await p.waitForTimeout(150);assert.equal((await cell(i0).textContent()).trim(),'');
// 筆記
await p.click('#sudoku-note');await key(3).click();await key(7).click();await p.waitForTimeout(150);
assert.match(await cell(i0).textContent(),/3.*7/);await p.click('#sudoku-note');
// 提示：填選的那格
await p.click('#sudoku-hint');await p.waitForTimeout(150);assert.equal((await cell(i0).textContent()).trim(),String(I.sol[i0]));assert.match(await p.textContent('#sudoku-hint'),/提示 2/);
// 重開還在
await p.reload();await p.waitForTimeout(900);if(await p.isVisible('#intro-ok'))await p.click('#intro-ok');
await p.evaluate(()=>document.getElementById('open-sudoku').click());await p.locator('#sudoku-dialog[open]').waitFor();
assert.equal((await cell(i0).textContent()).trim(),String(I.sol[i0]),'重開還在');
// 填完剩下的
for(const i of empties.slice(1)){await cell(i).click();await key(I.sol[i]).click();}
await p.waitForTimeout(300);I=await info();
assert.equal(I.energy,e0+10,'簡單 +10 能量');assert.deepEqual(I.paid.levels,['easy']);assert(I.pl.done);
assert.match(await p.textContent('#sudoku-line'),/\+10 能量/);assert(await p.isVisible('#sudoku-more'));
assert.match(await p.textContent('#sudoku-levels'),/今天解完了/);
await shot('solved');
// 練習題：沒有獎勵
await p.click('#sudoku-more');await p.waitForTimeout(200);I=await info();assert(I.pl.practice);
for(const i of [...I.g].map((c,i)=>c==='0'?i:-1).filter(i=>i>=0)){await cell(i).click();await key(I.sol[i]).click();}
await p.waitForTimeout(300);I=await info();assert.equal(I.energy,e0+10,'練習題不給能量');
// 換到困難：新的一盤
await p.click('.sdk-level:has-text("困難")');await p.waitForTimeout(200);I=await info();assert.equal(I.lv,'hard');assert.equal([...I.g].filter(c=>c!=='0').length,26);
await shot('hard');
// 換日：題目換成今天的、獎勵重新算
await p.evaluate(async(k)=>{const s=JSON.parse(localStorage.getItem(k));s.sudoku.date='2000-01-01';s.sudoku.paid={date:'2000-01-01',levels:['easy']};for(const l in s.sudoku.play)s.sudoku.play[l].seed='2000-01-01';localStorage.setItem(k,JSON.stringify(s));},I.k);
await p.reload();await p.waitForTimeout(900);I=await info();assert.deepEqual(I.paid.levels,[]);assert.equal(I.paid.date,I.date);
assert.equal(errs.length,0,errs.join('\n'));console.log('sudoku: test-only entry, wrong/undo/notes/hint, reload keeps board, daily reward once, practice no reward, day reset PASS');await b.close();})().catch(e=>{console.error(e);process.exit(1)});
