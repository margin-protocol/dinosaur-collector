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
if(await p.isVisible('#intro-ok'))await p.click('#intro-ok');await p.locator('#intro').waitFor({state:'hidden'});
assert.equal(await p.evaluate(()=>document.getElementById('open-sudoku').hidden),false,'測試服有入口');
await p.evaluate(()=>document.getElementById('open-sudoku').click());await p.locator('#sudoku-dialog[open]').waitFor();
assert.equal(await p.locator('#sudoku-grid .sdk-cell').count(),81);
const info=()=>p.evaluate(async()=>{const S=await import('/js/sudoku.js');const {todayKey}=await import('/js/wishes.js');const k=Object.keys(localStorage).find(k=>/siang-collector:.*v1$/.test(k)&&localStorage.getItem(k).includes('"sudoku"'));const s=JSON.parse(localStorage.getItem(k));const lv=s.sudoku.level;const key=lv==='hell'?lv:lv+s.sudoku.q;const pl=s.sudoku.play[key]||{g:""};return {k,lv,key,q:s.sudoku.q,g:pl.g,sol:pl.seed?S.puzzleOf(pl,key).solution:[],energy:s.energy,pl,paid:s.sudoku.paid,date:todayKey()};});
let I=await info();assert.equal(I.lv,'easy');const e0=I.energy;
const empties=[...I.g].map((c,i)=>c==='0'?i:-1).filter(i=>i>=0);
const dismiss=async()=>{if(await p.isVisible('#sudoku-done'))await p.click('#sudoku-done .sdk-done__stay');await p.waitForTimeout(100);};
const cell=i=>p.locator(`#sudoku-grid .sdk-cell[data-i="${i}"]`);const key=n=>p.locator(`#sudoku-keys .sdk-key[data-n="${n}"]`);
// 填錯：標紅、填錯次數 +1
let i0=empties[0];await cell(i0).click();await key(I.sol[i0]%9+1).click();await p.waitForTimeout(150);
assert(await cell(i0).evaluate(e=>e.classList.contains('is-bad')),'填錯標紅');assert.match(await p.textContent('#sudoku-mis'),/填錯 1 次/);
await shot('wrong');
// 湘 1/3：填錯要明顯——整格紅底，點到別格也還在；撞到的同列／同行／同宮一樣的數字框起來；改掉就都消失
await cell(empties[1]).click();await p.waitForTimeout(100);
assert.equal(await cell(i0).evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(201, 54, 79)','點到別格，填錯那格還是紅底');
{const n=I.sol[i0]%9+1,see=(a,b)=>(a/9|0)===(b/9|0)||a%9===b%9||((a/27|0)===(b/27|0)&&((a%9)/3|0)===((b%9)/3|0));
const want=[...I.g].map((c,i)=>c===String(n)&&see(i,i0)?String(i):'').filter(Boolean);
assert.deepEqual(await p.$$eval('#sudoku-grid .is-clash',a=>a.map(e=>e.dataset.i)),want,'撞到誰框起來');}
assert(await p.$eval('#sudoku-mis',e=>e.classList.contains('is-warn')),'盤上有錯，填錯次數變紅');
// 復原
await p.click('#sudoku-undo');await p.waitForTimeout(150);assert.equal((await cell(i0).textContent()).trim(),'');
assert.equal(await p.locator('#sudoku-grid .is-bad, #sudoku-grid .is-clash, #sudoku-mis.is-warn').count(),0,'改掉就沒有紅色了');await cell(i0).click();
// 筆記
await p.click('#sudoku-note');await key(3).click();await key(7).click();await p.waitForTimeout(150);
assert.match(await cell(i0).textContent(),/3.*7/);await p.click('#sudoku-note');
// 提示：填選的那格
await p.click('#sudoku-hint');await p.waitForTimeout(150);assert.equal((await cell(i0).textContent()).trim(),String(I.sol[i0]));assert.match(await p.textContent('#sudoku-hint'),/提示 2/);
// 重來：按兩下才清，盤面回到原本、填錯歸零
await cell(empties[1]).click();await key(I.sol[empties[1]]%9+1).click();await p.waitForTimeout(100);
await p.click('#sudoku-restart');assert.match(await p.textContent('#sudoku-restart'),/確定/);await shot('restart');
await p.click('#sudoku-restart');await p.waitForTimeout(200);
let R=await info();assert.equal(R.g,I.g,'回到原本的題目');assert.equal(R.pl.mis,0);assert.equal(R.pl.hint,0);
await cell(i0).click();await p.click('#sudoku-hint');await p.waitForTimeout(150);
// 快填：先點數字再點格子
await p.click('#sudoku-quick');await key(I.sol[empties[2]]).click();assert(await key(I.sol[empties[2]]).evaluate(e=>e.classList.contains('is-pen')));
await cell(empties[2]).click();await p.waitForTimeout(150);assert.equal((await cell(empties[2]).textContent()).trim(),String(I.sol[empties[2]]),'快填填進去');
await shot('quick');await p.click('#sudoku-quick');
// 重開還在
await p.reload();await p.waitForTimeout(900);if(await p.isVisible('#intro-ok'))await p.click('#intro-ok');await p.locator('#intro').waitFor({state:'hidden'});
await p.evaluate(()=>document.getElementById('open-sudoku').click());await p.locator('#sudoku-dialog[open]').waitFor();
assert.equal((await cell(i0).textContent()).trim(),String(I.sol[i0]),'重開還在');
// 填完剩下的
for(const i of empties.slice(1)){await cell(i).click();await key(I.sol[i]).click();}
await p.waitForTimeout(300);I=await info();
assert.equal(I.energy,e0+10,'簡單每題 +10 能量');assert.deepEqual(I.paid.levels,['q1']);assert(I.pl.done);
assert.match(await p.textContent('#sudoku-line'),/第 1 題.*\+10 能量/);
assert(await p.isVisible('#sudoku-done'),'完成小卡');assert.match(await p.textContent('#sudoku-done'),/能量 \+10/);assert.match(await p.textContent('#sudoku-done .sdk-done__next'),/下一題：第 2 題/);await shot('done');await dismiss();assert(await p.isVisible('#sudoku-more'));
assert.match(await p.textContent('#sudoku-qs'),/✓ 第 1 題/);
await shot('solved');
const solveAll=async()=>{I=await info();for(const i of [...I.g].map((c,i)=>c==='0'?i:-1).filter(i=>i>=0)){await cell(i).click();await key(I.sol[i]).click();}await p.waitForTimeout(300);I=await info();};
// 第 2 題：同難度、不同題目，也有獎勵（湘 12/10 一天三題）；「再來一盤」位置先帶去下一題
assert.match(await p.textContent('#sudoku-more'),/下一題：第 2 題/);
await dismiss();await p.click('#sudoku-more');await p.waitForTimeout(200);I=await info();assert.equal(I.key,'easy2');assert(!I.pl.practice);
await solveAll();assert.equal(I.energy,e0+20,'第 2 題 +10');assert.deepEqual(I.paid.levels,['q1','q2']);
assert.match(await p.textContent('#sudoku-done .sdk-done__next'),/下一題：第 3 題/);
await dismiss();await p.click('#sudoku-qs [data-q="3"]');await p.waitForTimeout(200);I=await info();assert.equal(I.key,'easy3');
await solveAll();assert.equal(I.energy,e0+30,'第 3 題 +10');assert.match(await p.textContent('#sudoku-done .sdk-done__next'),/練習/);
// 三題都解完：練習題沒有獎勵
await dismiss();await p.click('#sudoku-more');await p.waitForTimeout(200);I=await info();assert(I.pl.practice);
await solveAll();assert.equal(I.energy,e0+30,'練習題不給能量');
// 換到困難：新的一盤
await dismiss();await p.click('.sdk-level:has-text("困難")');await p.waitForTimeout(200);I=await info();assert.equal(I.lv,'hard');assert.equal(I.key,'hard3','三題都解完停在第 3 題');assert([...I.g].filter(c=>c!=='0').length<=28,'困難提示少');
await shot('hard');
// 頭像模式（湘 12/10 選 C）：盤面和鍵盤都是數字，填滿一宮翻成一位居民；換人、解完九位各 +3 好感（每位每天一次）
await p.click('#sudoku-mode [data-mode="face"]');await p.waitForTimeout(300);
assert.equal(await p.locator('#sudoku-keys .sdk-key img').count(),0,'鍵盤是純數字');
assert.equal(await p.locator('#sudoku-grid .sdk-cell img').count(),0,'盤面是數字');
assert(await p.isVisible('#sudoku-recast'));
const cast0=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).sudoku.cast,I.k);assert.equal(cast0.length,9);
await p.click('#sudoku-recast');await p.waitForTimeout(1500);
const cast1=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).sudoku.cast,I.k);assert.equal(new Set(cast1).size,9);assert.notDeepEqual(cast1,cast0,'換了一組');
{I=await info();const b0=[...Array(9).keys()].map(r=>r*9).flatMap(r=>[r,r+1,r+2]).slice(0,9);const box0=[0,1,2,9,10,11,18,19,20];for(const i of box0)if(I.g[i]==='0'){await cell(i).click();await key(I.sol[i]).click();}await p.waitForTimeout(200);
assert.equal(await p.locator('#sudoku-grid .sdk-box').count()>=1,true,'填滿第一宮就翻開');}
await shot('face');
const pts=()=>p.evaluate(([k,c])=>{const s=JSON.parse(localStorage.getItem(k));return c.map(no=>s.affection?.[no]?.pts||0);},[I.k,cast1]);
const before=await pts();I=await info();
for(const i of [...I.g].map((c,i)=>c==='0'?i:-1).filter(i=>i>=0)){await cell(i).click();await key(I.sol[i]).click();}
await p.waitForTimeout(300);const after=await pts();
assert.equal(await p.locator('#sudoku-grid .sdk-box img').count(),9,'九宮都翻成居民');
assert.deepEqual(after.map((v,i)=>v-before[i]),Array(9).fill(3),'九位各 +3 好感');
assert.match(await p.textContent('#sudoku-line'),/9 位居民好感 \+3/);
await shot('face-solved');
await dismiss();await p.click('#sudoku-more');await p.waitForTimeout(200);I=await info();
for(const i of [...I.g].map((c,i)=>c==='0'?i:-1).filter(i=>i>=0)){await cell(i).click();await key(I.sol[i]).click();}
await p.waitForTimeout(300);assert.deepEqual(await pts(),after,'同一天不再加');
await dismiss();await p.click('#sudoku-mode [data-mode="num"]');await p.waitForTimeout(200);assert.equal(await p.locator('#sudoku-keys .sdk-key img').count(),0);
// 咕咕的謎題本：第 1 頁開、其他鎖著；三星；第一次解完一頁 +15 能量；下一頁打開；提示讓星星變少
await dismiss();await p.click('#sudoku-tabs [data-tab="book"]');await p.waitForTimeout(200);
assert(await p.isVisible('#sudoku-bookview'));assert(!(await p.isVisible('#sudoku-grid')));
assert.equal(await p.locator('#sudoku-book .sdk-page').count(),30);assert.equal(await p.locator('#sudoku-book .sdk-page:disabled').count(),29);
await shot('book');
const bk=()=>p.evaluate(k=>{const s=JSON.parse(localStorage.getItem(k));return {e:s.energy,b:s.sudoku.book,pl:s.sudoku.play.book};},I.k);
let B0=await bk();
await p.click('#sudoku-book [data-page="1"]');await p.waitForTimeout(200);assert(await p.isVisible('#sudoku-grid'));assert(await p.isVisible('#sudoku-back'));
assert.match(await p.textContent('#sudoku-sub'),/第 1 頁/);
const solveBook=async(withHint)=>{const sol=await p.evaluate(async k=>{const S=await import('/js/sudoku.js');const s=JSON.parse(localStorage.getItem(k));const pl=s.sudoku.play.book;return {g:pl.g,sol:S.puzzleOf(pl,'book').solution};},I.k);
  let empt=[...sol.g].map((c,i)=>c==='0'?i:-1).filter(i=>i>=0); if(withHint){await cell(empt[0]).click();await p.click('#sudoku-hint');await p.waitForTimeout(100);empt=empt.slice(1);}
  for(const i of empt){await cell(i).click();await key(sol.sol[i]).click();}await p.waitForTimeout(300);};
await solveBook(false);let B1=await bk();
assert.equal(B1.b.stars['1'],3,'第 1 頁三星');assert.equal(B1.e,B0.e+15,'第一次解完 +15 能量');assert.match(await p.textContent('#sudoku-line'),/第 1 頁 ★★★/);
assert(await p.isVisible('#sudoku-more'));assert.match(await p.textContent('#sudoku-more'),/第 2 頁/);
assert.match(await p.textContent('#sudoku-done .sdk-done__next'),/第 2 頁/);await p.click('#sudoku-done .sdk-done__next');await p.waitForTimeout(300);assert.match(await p.textContent('#sudoku-sub'),/第 2 頁/);
await solveBook(true);B1=await bk();assert.equal(B1.b.stars['2'],2,'用一次提示是兩星');assert.equal(B1.e,B0.e+15,'一天只送一次');
await dismiss();await p.click('#sudoku-back');await p.waitForTimeout(200);assert.equal(await p.locator('#sudoku-book .sdk-page:disabled').count(),27);
assert.match(await p.textContent('#sudoku-book-stars'),/5/);
await shot('book-after');
// 湘 12/8 巡查：第 3 頁填幾格 → 回目錄重玩第 1 頁 → 再開第 3 頁，進度要還在（每頁各自存盤）
await p.click('#sudoku-book [data-page="3"]');await p.waitForTimeout(200);
let P3=await p.evaluate(async k=>{const S=await import('/js/sudoku.js');const s=JSON.parse(localStorage.getItem(k));const pl=s.sudoku.play.book;return {g:pl.g,sol:S.puzzleOf(pl,'book').solution};},I.k);
const e3=[...P3.g].map((c,i)=>c==='0'?i:-1).filter(i=>i>=0).slice(0,3);
for(const i of e3){await cell(i).click();await key(P3.sol[i]).click();}await p.waitForTimeout(2300);
await p.click('#sudoku-back');await p.waitForTimeout(200);
await p.click('#sudoku-book [data-page="1"]');await p.waitForTimeout(200);assert.match(await p.textContent('#sudoku-sub'),/第 1 頁/);
await p.click('#sudoku-back');await p.waitForTimeout(200);
assert.match(await p.textContent('#sudoku-book [data-page="3"]'),/續玩/,'目錄標續玩');
await p.click('#sudoku-book [data-page="3"]');await p.waitForTimeout(200);
for(const i of e3)assert.equal((await cell(i).textContent()).trim(),String(P3.sol[i]),'第 3 頁進度還在');
assert.notEqual((await p.textContent('#sudoku-time')).trim(),'⏱ 00:00','計時沒歸零');
await p.click('#sudoku-back');await p.waitForTimeout(200);
await dismiss();await p.click('#sudoku-tabs [data-tab="daily"]');await p.waitForTimeout(200);assert(await p.isVisible('#sudoku-levels'));
// 地獄級（湘 12/10）：不強制、沒有提示、犯錯 2 次內三星 +50；不排進「下一關」
await p.click('.sdk-level:has-text("地獄")');await p.waitForTimeout(400);I=await info();assert.equal(I.lv,'hell');
assert([...I.g].filter(c=>c!=='0').length<=24,'地獄提示數 ≤24');
assert(await p.locator('#sudoku-hint').isDisabled(),'地獄沒有提示');assert(!(await p.isVisible('#sudoku-qs')),'地獄一天一題，沒有題號');assert.match(await p.textContent('#sudoku-hint'),/沒有提示/);
let eH=I.energy;let hE=[...I.g].map((c,i)=>c==='0'?i:-1).filter(i=>i>=0);
for(const k of [0,1]){await cell(hE[k]).click();await key(I.sol[hE[k]]%9+1).click();await p.waitForTimeout(80);}
assert.match(await p.textContent('#sudoku-mis'),/免扣星 2\/2/);
await shot('hell');
for(const i of hE){await cell(i).click();await key(I.sol[i]).click();}
await p.waitForTimeout(300);I=await info();assert.equal(I.energy,eH+50,'地獄三星 +50');
assert.equal(await p.locator('#sudoku-done .sdk-done__stars i.on').count(),3,'完成卡三顆星');
assert.match(await p.textContent('.sdk-level:has-text("地獄")'),/★★★/);
assert.deepEqual(await p.evaluate(async()=>{const S=await import('/js/sudoku.js');return [0,2,3,4,5,9].map(m=>S.hellStars({mis:m}));}),[3,3,2,2,1,1]);
// 數獨成就（12/10）：第一格、走進地獄、九人合照、一格都沒錯（地獄錯 2 次不算）
{const done=await p.evaluate(async k=>{const A=await import('/js/achievements.js');const s=JSON.parse(localStorage.getItem(k));return Object.fromEntries(A.ACHIEVEMENTS.filter(a=>a.id.startsWith('sdk-')).map(a=>[a.id,a.value(s)>=a.goal]));},I.k);
assert.equal(done['sdk-first'],true);assert.equal(done['sdk-hell'],true);assert.equal(done['sdk-face'],true);assert.equal(done['sdk-clean'],true,'困難零失誤');assert.equal(done['sdk-50'],false);assert.equal(Object.keys(done).length,10);}
await dismiss();
// 換日：題目換成今天的、獎勵重新算
await p.evaluate(async(k)=>{const s=JSON.parse(localStorage.getItem(k));s.sudoku.date='2000-01-01';s.sudoku.paid={date:'2000-01-01',levels:['q1']};for(const l in s.sudoku.play)s.sudoku.play[l].seed='2000-01-01';localStorage.setItem(k,JSON.stringify(s));},I.k);
await p.reload();await p.waitForTimeout(900);I=await info();assert.deepEqual(I.paid.levels,[]);assert.equal(I.paid.date,I.date);
assert.equal(errs.length,0,errs.join('\n'));console.log('sudoku: entry, face mode + bond, gugu book stars/bonus, wrong/undo/notes/hint, reload keeps board, daily reward once, practice no reward, day reset PASS');await b.close();})().catch(e=>{console.error(e);process.exit(1)});
