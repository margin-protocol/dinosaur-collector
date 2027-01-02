// 大哥的記憶修復：正式服 1/17 前看不到、開著跨過零點就有、沒有測試按鈕 → 測試服從大廳那扇門進去，看開場（中途離開再接）、拿碎片、拼九片（拖過去和點格子兩種）、看回憶、擺進房間，一路到小豬
// 截圖：SHOT=/tmp/x W=390 DPR=2 node tests/run.mjs xia-memory.cjs
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const ROOT=path.join(__dirname,'..');
const TYPES={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.mp3':'audio/mpeg','.woff2':'font/woff2'};
async function serve(ctx){await ctx.route('http://127.0.0.1:8000/**',r=>{const u=new URL(r.request().url());let f=decodeURIComponent(u.pathname);if(f.endsWith('/'))f+='index.html';const file=path.join(ROOT,f);if(!file.startsWith(ROOT)||!fs.existsSync(file)||fs.statSync(file).isDirectory())return r.fulfill({status:404,body:''});return r.fulfill({status:200,body:fs.readFileSync(file),headers:{'content-type':TYPES[path.extname(file)]||'application/octet-stream'}});});}
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const W=Number(process.env.W||360);
const ctx=await b.newContext({viewport:{width:W,height:780},deviceScaleFactor:Number(process.env.DPR||1),isMobile:true,hasTouch:true,serviceWorkers:'block',timezoneId:'Asia/Taipei'});await serve(ctx);
await ctx.addInitScript(()=>{globalThis.__testGuide=true;globalThis.__xlSpeed=globalThis.__xlSpeed||.3;localStorage.setItem('siang-collector:hello:v1','done');});
const HOME='http://127.0.0.1:8000/';const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const shot=async(n)=>{if(!process.env.SHOT)return;await p.waitForTimeout(350);await p.screenshot({path:`${process.env.SHOT}-${n}.png`});};
const boot=async(url)=>{await p.goto(HOME+url);await p.waitForTimeout(1000);
  await p.evaluate(async()=>{const {updateState}=await import('/js/state.js');const x=await import('/js/xia.js');await updateState(s=>{s.seenIntro=true;s.tutorial=null;delete s.xia;x.begin(s);x.ensureXia(s);s.xia.chapter=7;for(const k of Object.keys(s.xia.people))s.xia.people[k]={...s.xia.people[k],joined:true};});});
  await p.goto(HOME+url+'#xia');await p.reload();await p.waitForSelector('.xia-tabs,[data-tab]');await p.waitForTimeout(500);await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));};
const tab=(t)=>p.evaluate(t=>[...document.querySelectorAll('#xia-root [data-tab]')].find(b=>b.textContent.includes(t)).click(),t);
const T=(s)=>p.evaluate(s=>document.querySelector(s)?.textContent||'',s);const hit=async(s)=>{await p.waitForSelector(s);await p.evaluate(s=>document.querySelector(s).click(),s);};
const M=()=>p.evaluate(async()=>(await import('/js/state.js')).loadState().xia.memory);
// 存好才往下看（機器忙的時候存檔會慢一點）
const until=async(f,why)=>{let m;for(let i=0;i<60;i++){m=await M();if(m&&f(m))return m;await p.waitForTimeout(80);}assert.fail(`${why}：${JSON.stringify(m)}`);};
const epi=()=>p.waitForFunction(()=>document.getElementById('chapter-epilogue').open);const shut=()=>p.waitForFunction(()=>!document.getElementById('chapter-epilogue').open);
// 演到底：直接跳到最後一句再按一下
const toEnd=async()=>{await epi();await p.evaluate(async()=>{const s=document.querySelector('.epi__stage');for(let i=0;i<3000&&document.getElementById('chapter-epilogue').open;i++){s.click();if(i%60===59)await new Promise(r=>setTimeout(r));}});await shut();await p.waitForTimeout(150);};
// 正式服：撥到 1/16 23:59 還沒有，開著遊戲跨過零點換個分頁就有，樣式檔也載了；公告同一時間才出現
await p.addInitScript(()=>{const D=Date,t=localStorage.getItem('__t');if(!t)return;const off=D.parse(t)-D.now();globalThis.__off=off;globalThis.Date=class extends D{constructor(...a){a.length?super(...a):super(D.now()+globalThis.__off);}static now(){return D.now()+globalThis.__off;}};});
await p.goto(HOME);await p.evaluate(()=>localStorage.setItem('__t','2027-01-16T23:50:00+08:00'));
await boot('');assert.equal(await p.locator('.xm-door,[data-memory],#xm-css').count(),0,'正式服還沒開');
await p.evaluate(()=>{globalThis.__off+=15*60e3;});await tab('起源');await p.waitForSelector('.xm-panel');assert.equal(await p.locator('#xm-css').count(),1);await tab('家宅');await p.waitForSelector('.xm-door');
await hit('.xm-door');await p.waitForSelector('dialog.xm[open]');assert.doesNotMatch(await T('dialog.xm'),/測試服/);assert.equal(await p.locator('dialog.xm [data-m="jump"],dialog.xm [data-m="free"]').count(),0);await shot('live');await hit('dialog.xm [data-m="close"]');
await p.evaluate(()=>localStorage.removeItem('__t'));
await boot('?test');await p.waitForSelector('.xm-door');await shot('door');await tab('起源');await p.locator('.xm-panel').scrollIntoViewIfNeeded();await shot('panel');
await hit('.xm-panel [data-memory]');await p.waitForSelector('dialog.xm[open]');await shot('room0');
// 開場看到一半先離開，回來從同一幕接
await hit('.xm-now [data-m="watch"]');await epi();assert.match(await T('[data-a="skip"]'),/先看到這裡/);await p.evaluate(()=>{const s=document.querySelector('.epi__stage');for(let i=0;i<200&&!document.querySelector('.epi__count').textContent.startsWith('20');i++)s.click();});await shot('intro');await p.waitForTimeout(200);await hit('[data-a="skip"]');await shut();await p.waitForTimeout(200);
let m=await until(m=>m.at==='intro'&&m.act===1,'開場看了一幕');assert.match(await T('.xm-now'),/接著看（第 2／3|接著看（第 2/);await hit('.xm-now [data-m="watch"]');await toEnd();m=await until(m=>m.at==='key','開場看完');await shot('gather');
// 按鈕帶去棲川，再回來；大哥打工回來就有一包
await hit('.xm-now [data-m="tab"][data-k="city"]');await p.waitForSelector('.xia-who');assert.equal(await p.locator('dialog.xm[open]').count(),0);
await p.evaluate(async()=>{const {updateState}=await import('/js/state.js');const x=await import('/js/xia.js');await updateState(s=>{s.xia.log[x.dayOf()]={du:['casino']};s.xia.dinner={date:x.dayOf(),ate:['du','cheng','xu','you','lin','jian','xiang'],dish:{}};});});await p.reload();await p.waitForSelector('.xm-door');await hit('.xm-door');await p.waitForSelector('dialog.xm[open]');
for(const k of ['job','meal']){await hit(`.xm-now [data-m="pack"][data-k="${k}"]`);await toEnd();}assert.equal((await M()).packs,2);assert.equal(await p.locator('.xm-now [data-m="pack"]').count(),0,'一天兩包');await shot('gather2');await hit('[data-m="free"]');await toEnd();
const box=()=>p.evaluate(()=>{const a=document.querySelector('.xm-pz__area').getBoundingClientRect();return{x:a.x,y:a.y,slots:[...document.querySelectorAll('.xm-slot')].map(s=>{const r=s.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2,r.width];}),pieces:[...document.querySelectorAll('.xm-piece')].map(s=>{const r=s.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2,r.width,r.right,r.bottom,r.x];}),foot:document.querySelector('.xm-pz__foot').getBoundingClientRect().top};});
const drag=async(i,to)=>{const g=await box();await p.mouse.move(g.pieces[i][0],g.pieces[i][1]);await p.mouse.down();await p.mouse.move(g.slots[to][0]+20,g.slots[to][1]+30,{steps:4});await p.mouse.move(g.slots[to][0]+4,g.slots[to][1]-3);await p.mouse.up();await p.waitForTimeout(260);};
const puzzle=async(real)=>{await hit('.xm-now [data-m="puzzle"]');await p.waitForSelector('dialog.xm-pz[open]');await p.waitForTimeout(300);const g=await box();for(const b of g.pieces){assert.ok(b[2]>=44,`碎片太小 ${b[2]}`);assert.ok(b[5]>=-2&&b[3]<=W+2&&b[4]<=g.foot+4,`碎片超出畫面 ${b}`);}
  if(real){await shot('pz0');await drag(0,4);assert.equal(await p.locator('.xm-piece.is-in').count(),0,'放錯會回來');for(const i of [0,1,2,3])await drag(i,i);assert.equal(await p.locator('.xm-piece.is-in').count(),4);assert.equal(await p.locator('.xm-tape').count(),4);await shot('pz4');for(const i of [4,5,6]){const q=await box();await p.mouse.click(q.pieces[i][0],q.pieces[i][1]);await p.waitForTimeout(60);await p.mouse.click(q.slots[i][0],q.slots[i][1]);await p.waitForTimeout(240);}assert.equal(await p.locator('.xm-piece.is-in').count(),7,'點片再點格子');}
  await p.evaluate(()=>{for(let i=0;i<9;i++){const b=document.querySelector(`.xm-piece[data-i="${i}"]`);if(b.disabled)continue;b.click();document.querySelectorAll('.xm-slot')[i].click();}});await p.waitForSelector('[data-ok]');if(real)await p.waitForTimeout(900);await shot('pz-'+(await M()).at);await hit('[data-ok]');};
await puzzle(true);await epi();await p.waitForTimeout(300);await toEnd();m=await until(m=>m.at==='foil','鑰匙看完');assert.deepEqual(Object.keys(m.hung),['key']);await p.waitForTimeout(1500);await shot('room1');
await hit('.xm-thing[data-k="key"]');await toEnd();await hit('[data-m="gap"]');
for(const k of ['foil','promise','seat','pig']){await until(m=>m.at===k&&!m.act,'輪到'+k);for(let i=0;i<3;i++){await hit('[data-m="free"]');await toEnd();}await puzzle(false);
  if(k==='seat'){await epi();const go=async(t)=>{await p.evaluate(t=>{const s=document.querySelector('.epi__stage');for(let i=0;i<4000&&!document.querySelector('.epi__count').textContent.startsWith(t);i++)s.click();},t);};await go('70');await shot('seat-suite');await p.waitForTimeout(150);await hit('[data-a="skip"]');await shut();await p.waitForTimeout(250);await until(m=>m.act>=2,'主位看到一半');assert.match(await T('.xm-now'),/跳過這一幕/);await shot('seat-resume');const a=(await M()).act;await hit('[data-m="skip"]');await until(m=>m.act===a+1,'跳過一幕');await p.waitForTimeout(150);await hit('.xm-now [data-m="watch"]');}
  await toEnd();}
m=await until(m=>m.at==='ending','小豬看完');assert.ok(!m.hung.pig);await hit('.xm-now [data-m="watch"]');await toEnd();m=await until(m=>m.at==='end','尾聲看完');assert.equal(Object.keys(m.hung).length,5);await p.waitForTimeout(1700);await shot('room5');
assert.equal(await p.locator('.xm-cards article').count(),5);await p.locator('.xm-cards').scrollIntoViewIfNeeded();await shot('cards');await hit('[data-m="again"][data-k="pig"]');await epi();await hit('[data-a="skip"]');await shut();await hit('[data-m="close"]');
assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'沒有橫向捲動');assert.deepEqual(errs,[]);await b.close();console.log('xia-memory page ok');})().catch(e=>{console.error(e);process.exit(1);});
