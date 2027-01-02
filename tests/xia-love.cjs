// 夏宅第二季：正式服第一季看完才有、沒有測試按鈕、翻得開 → 測試服從序章一路玩到尾聲，每件「玩家做事」真的按一遍，拿滿十張拍立得，相簿收得到、重看得了
// 分兩支同時跑，一支不要超過一分鐘：這支演序章～第五章，xia-love-2.cjs 演第六章～尾聲（連相簿、重看）
// 只要截圖某幾件事：SHOT=/tmp/x ONLY=duel,claw,photo node tests/run.mjs xia-love.cjs（不寫 ONLY 就每件事都拍）
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const ROOT=path.join(__dirname,'..');
const TYPES={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.mp3':'audio/mpeg','.woff2':'font/woff2'};
async function serve(ctx){await ctx.route('http://127.0.0.1:8000/**',r=>{const u=new URL(r.request().url());let f=decodeURIComponent(u.pathname);if(f.endsWith('/'))f+='index.html';const file=path.join(ROOT,f);if(!file.startsWith(ROOT)||!fs.existsSync(file)||fs.statSync(file).isDirectory())return r.fulfill({status:404,body:''});return r.fulfill({status:200,body:fs.readFileSync(file),headers:{'content-type':TYPES[path.extname(file)]||'application/octet-stream'}});});}
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const W=Number(process.env.W||360);
const ctx=await b.newContext({viewport:{width:W,height:780},deviceScaleFactor:Number(process.env.DPR||1),isMobile:true,hasTouch:true,serviceWorkers:'block',timezoneId:'Asia/Taipei'});await serve(ctx);
await ctx.addInitScript(()=>{globalThis.__testGuide=true;globalThis.__xlSpeed=globalThis.__xlSpeed||.3;localStorage.setItem('siang-collector:hello:v1','done');});
const HOME='http://127.0.0.1:8000/';const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const only=process.env.ONLY?.split(',');const shots=new Set();const shot=async(n)=>{if(!process.env.SHOT||shots.has(n)||(only&&!only.some(o=>n.startsWith(o))))return;shots.add(n);await p.waitForTimeout(250);await p.screenshot({path:`${process.env.SHOT}-${n}.png`});};
const boot=async(url,ch=7)=>{await p.goto(HOME+url);await p.waitForTimeout(1000);
  await p.evaluate(async(ch)=>{const {updateState}=await import('/js/state.js');const x=await import('/js/xia.js');await updateState(s=>{s.seenIntro=true;s.tutorial=null;delete s.xia;x.begin(s);x.ensureXia(s);s.xia.chapter=ch;for(const k of Object.keys(s.xia.people))s.xia.people[k]={...s.xia.people[k],joined:true};});},ch);
  await p.goto(HOME+url+'#xia');await p.reload();await p.waitForSelector('.xia-tabs,[data-tab]');await p.waitForTimeout(500);await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));};
const tab=(t)=>p.evaluate(t=>[...document.querySelectorAll('#xia-root [data-tab]')].find(b=>b.textContent.includes(t)).click(),t);
// 正式服：第一季還沒看完看不到；看完就有，沒有測試服的按鈕，按下去真的演序章
await boot('',6);await tab('起源');await p.waitForTimeout(200);assert.equal(await p.locator('.xl-panel,[data-love]').count(),0,'第一季還沒看完');
await boot('');await tab('起源');await p.waitForSelector('.xl-panel');assert.match(await p.textContent('#xia-root'),/第二季在下面/);assert.equal(await p.locator('[data-love="go"]').count(),1);assert.equal(await p.locator('[data-love="jump"],[data-love="wen"],[data-love="try"]').count(),0,'正式服不能有測試按鈕');assert.doesNotMatch(await p.textContent('.xl-panel'),/測試服/);
// 收合：看完的童年篇先收著，點標題打開、再開遊戲還記得；第二季還沒看完是打開的
const F=(k)=>p.locator(`[data-fold="${k}"]`).getAttribute('aria-expanded');assert.deepEqual([await F('child'),await F('love'),await F('past')],['false','true','false']);assert.equal(await p.locator('[data-act="replay-prologue"]').isVisible(),false);await shot('fold');
await p.click('[data-fold="child"]');assert.ok(await p.locator('[data-act="replay-prologue"]').isVisible());await p.click('[data-fold="love"]');assert.equal(await p.locator('[data-love="go"]').isVisible(),false);await p.reload();await p.waitForTimeout(900);await tab('起源');assert.deepEqual([await F('child'),await F('love')],['true','false']);await p.locator('[data-fold="child"]').scrollIntoViewIfNeeded();await p.evaluate(()=>scrollBy(0,300));await shot('fold2');await p.click('[data-fold="love"]');await p.click('[data-fold="child"]');
await p.locator('.xl-panel').scrollIntoViewIfNeeded();await shot('panel-live');await p.click('[data-love="go"]');await p.waitForFunction(()=>document.getElementById('chapter-epilogue')?.open);await p.waitForTimeout(900);await shot('live-play');await p.evaluate(()=>document.getElementById('chapter-epilogue').close());await p.waitForTimeout(300);await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));
// 測試服
await boot('?test');await tab('起源');await p.waitForSelector('.xl-panel');await p.locator('.xl-panel').scrollIntoViewIfNeeded();await shot('panel');assert.match(await p.textContent('.xl-panel'),/翻開第二季/);
const S=()=>p.evaluate(async()=>(await import('/js/state.js')).loadState().xia.love);
const go=()=>p.evaluate(()=>document.querySelector('[data-love="go"]').click());
const ui=()=>p.evaluate(()=>{const e=document.getElementById('chapter-epilogue');if(e?.open)return{k:'epi'};const d=document.querySelector('dialog.xl[open]');if(!d)return{k:'none'};
  const h=d.querySelector('h2').textContent;const vis=n=>n&&n.offsetParent;const has=s=>vis(d.querySelector(s));
  const foot=[...d.querySelectorAll('.xl-foot button')].filter(vis).map(b=>b.textContent);const over=d.scrollWidth>d.clientWidth+1||[...d.querySelectorAll('button')].filter(vis).some(b=>b.scrollWidth>b.clientWidth+2&&!b.matches('.xl-photo,.xl-env'));const small=[...d.querySelectorAll('button')].filter(vis).filter(b=>b.offsetHeight<44).length;
  return{k:'xl',h,foot,over,small,photo:!!has('.xl-photo'),hall:!!has('.xl-hall'),pad:!!has('.xl-pad'),cup:!!has('.xl-cup'),chop:!!has('.xl-chop'),crane:!!has('.xl-crane'),hand:!!has('.xl-hand'),items:d.querySelectorAll('[data-i]:not(:disabled):not(.is-seen):not(.is-in):not(.is-ok),[data-w]:not(.is-seen),[data-d]:not(:disabled),[data-p]').length,txt:d.textContent};});
const foot=(s='.xl-foot button')=>p.evaluate(s=>{const n=document.querySelector(`dialog.xl ${s}`);if(n)n.click();return !!n;},s);
const done=new Set();let turns=0,eps=0,last='';
const step=async()=>{const u=await ui();
  if(u.k==='epi'){eps++;const t=await p.evaluate(()=>document.querySelector('#chapter-epilogue').textContent);assert.doesNotMatch(t,/undefined|NaN/);if(process.env.SHOT&&eps%4===1){for(let i=0;i<9;i++){await p.evaluate(()=>document.querySelector('.epi__stage').click());await p.waitForTimeout(250);}await p.waitForTimeout(700);await shot('epi-'+eps);}await p.evaluate(()=>document.getElementById('chapter-epilogue').close());await p.waitForTimeout(120);return 1;}
  if(u.k==='none')return 0;
  done.add(u.h);assert.doesNotMatch(u.txt,/undefined|NaN|\[object/,u.h);assert.ok(!u.over,`${u.h} 有字被切掉`);assert.equal(u.small,0,`${u.h} 按鈕太小`);const id=u.h;
  if(id!==last){await shot(id);last=id;}
  if(await foot('[data-skip]')){await p.waitForTimeout(60);return 1;}
  if(await foot('[data-a="1"]')){await p.waitForTimeout(80);return 1;}
  if(u.photo){await foot();await p.waitForTimeout(120);if(!(await ui()).foot?.includes('搖一搖')){await p.waitForTimeout(500);await shot('pol-'+id);}return 1;}
  if(u.hall){const safe=await p.evaluate(()=>[...document.querySelectorAll('.xl-hall div')].map(d=>[...d.children].findIndex(b=>b.textContent==='🟥')).reverse());await foot();await p.waitForTimeout(60);await shot('hall-dark');
    for(let y=0;y<safe.length;y++)await p.evaluate(([y,i])=>document.querySelector(`.xl-hall [data-y="${y}"][data-i="${i}"]`).click(),[y,safe[y]]);await p.waitForTimeout(60);assert.ok(await foot());await p.waitForTimeout(60);return 1;}
  if(u.pad){if(u.foot.length){await foot();}for(let i=0;i<200;i++){const n=await p.evaluate(()=>{document.querySelector('.xl-pad .is-lit')?.click();return document.querySelector('.xl-foot button')?.textContent;});if(i===12)await shot('pad-mid');if(n==='好')break;await p.waitForTimeout(90);}assert.match((await ui()).txt,/擋住 \d+ 下/);await foot();await p.waitForTimeout(60);return 1;}
  if(u.cup){const h=u.foot[0];if(h==='按住倒酒'){const n=p.locator('.xl-foot button');await n.dispatchEvent('pointerdown');await p.waitForFunction(()=>parseFloat(document.querySelector('.xl-cup i').style.height)>66);await n.dispatchEvent('pointerup');await p.waitForTimeout(40);}else await foot();return 1;}
  if(u.chop){if(u.foot[0]==='她停了！'){const bad=/芹菜/.test(u.txt);if(bad){await p.waitForTimeout(390);await foot();}await p.waitForFunction(()=>document.querySelector('.xl-foot button')?.textContent!=='她停了！',null,{timeout:6000});}else await foot();return 1;}
  if(u.hand){const r=await p.evaluate(()=>{for(const s of document.querySelectorAll('.xl [data-s]')){const b=document.querySelectorAll('.xl [data-c]').length;if(!b)break;s.click();if(document.querySelectorAll('.xl [data-c]').length<b)return 1;}return 0;});if(!r){await shot('match-'+id);assert.ok(await foot(),id);}return 1;}
  if(u.items){await p.evaluate(()=>{const n=document.querySelector('dialog.xl :is([data-i]:not(:disabled):not(.is-seen):not(.is-in):not(.is-ok),[data-w]:not(.is-seen),[data-d]:not(:disabled),[data-p])');n.click();});await p.waitForTimeout(30);await shot('mid-'+id);if(!(await ui()).items)return 1;if(u.foot.length&&!/去餐桌/.test(u.foot.join()))await foot();return 1;}
  if(await foot()){await p.waitForTimeout(40);return 1;}
  await p.waitForTimeout(150);return 1;};
const T0=Date.now();let l;const FROM=process.env.XL_FROM||'0';const VID=['0','1a','1b','2a','2b','3a','3b','4a','4b','5a','5b','6a','6b','7a','7b','8a','8b','9'];const second=FROM==='6a';const RUN=second?VID.slice(11):VID.slice(0,11);
if(second)await p.evaluate(async()=>{const {updateState}=await import('/js/state.js');await updateState(s=>{s.xia.love={at:'6a/',look:9,prep:['xu'],photos:Object.fromEntries([0,1,2,3,4,5].map(i=>[i,'2027-02-01T00:00:00Z'])),duel:{n:7}};});}),await p.reload(),await p.waitForTimeout(900),await tab('起源');
for(let v=0;v<RUN.length;v++){await p.waitForSelector('[data-love="go"]');await go();let idle=0;
  for(let i=0;i<900&&idle<5;i++){turns++;if(await step())idle=0;else{idle++;await p.waitForTimeout(80);}}
  l=await S();if(process.env.LOG)console.log(v,l.at,((Date.now()-T0)/1000).toFixed(0)+'s');}
assert.equal(l.at,second?'end':'6a/',`演到 ${l.at}`);assert.equal(Object.keys(l.photos).length,second?10:6);assert.equal(l.duel.n,7);if(second)assert.equal(l.claw.n,10);else{assert.ok(l.look>=5,`她看了 ${l.look} 次`);assert.deepEqual([...l.prep].sort(),['cheng','lin','xu']);}
const titles=await p.evaluate(async(run)=>{const {DO}=await import('/js/xia-love-do.js');const out=[];for(const id of run)for(const s of (await import(`/js/xia-love/${id}.js`)).default.steps)if(s.do)out.push(DO[s.do].title);return out;},RUN);for(const t of titles)assert.ok(done.has(t),`沒玩到：${t}`);
assert.deepEqual(errs,[]);if(!second){assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await b.close();console.log('xia-love page 1 ok',eps,'場',done.size,'種視窗');return;}
assert.match(await p.textContent('.xl-panel'),/第二季看完了/);await p.locator('.xl-panel').scrollIntoViewIfNeeded();await shot('panel-end');
// 重看一集、相簿翻一張
await p.evaluate(()=>document.querySelector('[data-love="replay"]').click());await p.waitForFunction(()=>document.getElementById('chapter-epilogue').open);await p.evaluate(()=>document.getElementById('chapter-epilogue').close());
await tab('相簿');await p.waitForSelector('.xl-pols');assert.equal(await p.locator('.xl-pols button.xl-pol').count(),10);await p.locator('.xl-pols').scrollIntoViewIfNeeded();await shot('album');await p.evaluate(()=>document.querySelector('.xl-pol[data-n="5"]').click());await p.waitForSelector('dialog.xl[open] .xl-photo');await p.click('.xl-photo');assert.ok(await p.locator('.xl-photo.is-back').count());await p.waitForTimeout(700);await shot('photo-back');
assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'沒有橫向捲動');assert.deepEqual(errs,[]);await b.close();console.log('xia-love page ok',eps,'場',done.size,'種視窗');})().catch(e=>{console.error(e);process.exit(1);});
