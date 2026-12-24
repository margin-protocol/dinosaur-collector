// Android 觸控餵布丁：真的手指拖、拖到一半被手機搶走手勢（pointercancel）也要餵到、長按不叫選單
const {chromium,devices}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const key='siang-collector:v1';const errs=[];
const c=await b.newContext({...devices['Galaxy S24'],timezoneId:'Asia/Taipei',reducedMotion:'reduce'});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8000');await p.click('#intro-ok').catch(()=>{});await p.locator('#intro').waitFor({state:'hidden'});
await p.evaluate(async k=>{const {ACHIEVEMENTS}=await import('/js/achievements.js');localStorage.setItem('siang-collector:achievements-notified:v1',JSON.stringify(ACHIEVEMENTS.map(a=>a.id))); // 成就小卡先不要跳出來擋住
 const s=JSON.parse(localStorage.getItem(k));s.hatched=3;s.dex={'001':{at:'x'},'MO-008':{at:'x'}};localStorage.setItem(k,JSON.stringify(s));localStorage.setItem('siang-collector:theme:v1','yanyu');localStorage.setItem('siang-collector:residents:v1',JSON.stringify(['MO-008']));},key);
await p.reload();await p.waitForTimeout(1200);
await p.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());document.getElementById('bc-pop')?.remove();});
const save=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
const css=await p.locator('#snack').evaluate(e=>{const s=getComputedStyle(e);return [s.touchAction,s.userSelect||s.webkitUserSelect]});
assert.equal(css[0],'none');assert.equal(css[1],'none');
const cdp=await c.newCDPSession(p);const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
const pts=async()=>{await p.locator('#snack').scrollIntoViewIfNeeded();const a=await p.locator('#snack').boundingBox();const t=await p.locator('.resident-slot[data-character="MO-008"] .resident-static').boundingBox();return [a.x+a.width/2,a.y+a.height/2,t.x+t.width/2,t.y+t.height*0.45];};
// 1. 真的手指拖過去
let [x0,y0,x1,y1]=await pts();
await touch('touchStart',x0,y0);for(let k=1;k<=10;k++){await touch('touchMove',x0+(x1-x0)*k/10,y0+(y1-y0)*k/10);}await touch('touchEnd');await p.waitForTimeout(400);
assert.equal((await save()).bonus.snacks.count,1,'touch drag feeds');
// 2. 拖到一半被取消（Android 系統手勢）：用最後位置餵
[x0,y0,x1,y1]=await pts();
await p.locator('#snack').evaluate((el,[x0,y0,x1,y1])=>{const o={pointerId:7,pointerType:'touch',bubbles:true,isPrimary:true};
 el.dispatchEvent(new PointerEvent('pointerdown',{...o,clientX:x0,clientY:y0}));
 for(let k=1;k<=6;k++) el.dispatchEvent(new PointerEvent('pointermove',{...o,clientX:x0+(x1-x0)*k/6,clientY:y0+(y1-y0)*k/6}));
 el.dispatchEvent(new PointerEvent('pointercancel',o));},[x0,y0,x1,y1]);
await p.waitForTimeout(400);
assert.equal((await save()).bonus.snacks.count,2,'cancelled drag still feeds');
assert.equal(await p.locator('.snack-ghost').count(),0);
// 3. 長按出選單會被擋
const prevented=await p.locator('#snack').evaluate(el=>{const e=new MouseEvent('contextmenu',{bubbles:true,cancelable:true});el.dispatchEvent(e);return e.defaultPrevented;});
assert(prevented,'contextmenu blocked');
assert.equal(errs.length,0,errs.join('\n'));
console.log('snack-touch: android finger drag, cancelled drag, no long-press menu PASS');await b.close();})().catch(e=>{console.error(e);process.exit(1)});
