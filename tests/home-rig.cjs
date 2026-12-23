// 主頁會動的居民（湘 12/23 選 C、「可以大家都有嗎」）：大家都會呼吸眨眼飄頭髮、點了笑瞇瞇；136 還能點貓甩尾、點燈開關
// 離開主頁就停；減少動態／不支援 WebGL／沒有動態檔都維持原立繪
// @webgl
const {chromium}=require('playwright'),assert=require('node:assert/strict'),{isDeepStrictEqual:same}=require('node:util');
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const open=async({width=390,test=true,ids=['136'],reduce=false,noGl=false,without=null}={})=>{
  const c=await b.newContext({viewport:{width,height:844},deviceScaleFactor:2,timezoneId:'Asia/Taipei',reducedMotion:reduce?'reduce':'no-preference',serviceWorkers:without?'block':'allow'}); // 離線快取抓檔案不經過下面的假回應，要關掉
  const p=await c.newPage();p.errs=[];if(without) await p.route(`**/assets/rigs/${without}/rig.json`,r=>r.fulfill({status:404,body:'沒有'}));p.on('pageerror',e=>p.errs.push(e.message));p.on('console',m=>{if(/WebGL|GL_/.test(m.text())&&!/ReadPixels|fallback/i.test(m.text()))p.errs.push(m.text());});
  await p.addInitScript(([ids,noGl])=>{
    localStorage.setItem('siang-collector:residents:v1',JSON.stringify(ids));localStorage.setItem('siang-test:siang-collector:residents:v1',JSON.stringify(ids));
    if(noGl){const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return /webgl/.test(k)?null:get.call(this,k,...a);};}
  },[ids,noGl]);
  await p.goto(`http://127.0.0.1:8000/${test?'?test':''}`);await p.waitForTimeout(1500);
  if(!test){await p.click('#intro-ok').catch(()=>{});await p.evaluate(ids=>{const k='siang-collector:v1',s=JSON.parse(localStorage.getItem(k));s.hatched=3;for(const no of ids)s.dex[no]={at:'x'};localStorage.setItem(k,JSON.stringify(s));},ids);await p.reload();await p.waitForTimeout(1500);}
  await p.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());document.getElementById('bc-pop')?.remove();
    const s=document.createElement('style');s.textContent='[class*=dfx-],#toast,.toast{display:none!important}';document.head.append(s);}); // 測試服一進來會跳成就卡，先藏起來
  return p;
};
const live='.resident-slot[data-character="136"] .doll.is-live .doll__live';
const tap=async(p,x,y)=>{const r=await p.locator(live).boundingBox();await p.mouse.click(r.x+r.width*x/1024,r.y+r.height*y/1024);await p.waitForTimeout(250);};
const act=p=>p.locator(live).evaluate(c=>[c.dataset.act,c.dataset.lamp]);
const soon=async(p,get,want,why)=>{for(let i=0;i<50&&!same(await get(),want);i++) await p.waitForTimeout(100);assert.deepEqual(await get(),want,why);}; // 測試的電腦慢，下一格不一定馬上畫出來
// 點一下：回傳 [笑了沒, 有沒有跳一下]
const smile=(p,no)=>p.locator(`.resident-slot[data-character="${no}"] .resident-static`).evaluate(async e=>{e.click();const hop=e.classList.contains('is-happy'),c=e.querySelector('.doll__live'),until=performance.now()+5000;while(c.dataset.act!=='joy'&&performance.now()<until) await new Promise(r=>setTimeout(r,30));return [c.dataset.act,hop];});
for(const width of [360,390,430]){
  const p=await open({width});await p.waitForSelector(live);
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width,'no sideways scroll');
  if(process.env.SHOT) await p.screenshot({path:`${process.env.SHOT}-${width}.png`});
  // 檯燈和貓咪都點得到，沒被右邊那排按鈕蓋住
  for(const [x,y] of [[765,230],[650,480],[430,300]]) assert(await p.locator(live).evaluate((c,[x,y])=>{const r=c.getBoundingClientRect();return Boolean(document.elementFromPoint(r.x+r.width*x/1024,r.y+r.height*y/1024)?.closest('.resident-static'));},[x,y]),`${width}: ${x},${y} reachable`);
  if(width!==390){assert.deepEqual(p.errs,[]);await p.context().close();continue;}
  // 真的有在動、而且不走路
  const pic=()=>p.locator('.resident-slot[data-character="136"] .doll').screenshot();
  const one=await pic();await p.waitForTimeout(700);assert(!one.equals(await pic()),'moves');
  await p.waitForTimeout(5000);assert.equal(await p.locator('.resident-static').evaluate(e=>e.style.left),'50%');
  // 點燈、點貓、點她
  await tap(p,765,230);await soon(p,()=>act(p),['','off']);
  if(process.env.SHOT){await p.waitForTimeout(500);await p.screenshot({path:`${process.env.SHOT}-lamp.png`});}
  await tap(p,765,230);await soon(p,()=>act(p),['','on']);
  await tap(p,650,480);await soon(p,()=>act(p),['cat','on']);
  await p.waitForTimeout(3000);await tap(p,430,300);await soon(p,()=>act(p),['joy','on']);
  if(process.env.SHOT) await p.screenshot({path:`${process.env.SHOT}-joy.png`});
  assert(await p.locator('.resident-dex').count(),'tap still greets');
  // 離開主頁就停
  await p.evaluate(()=>document.querySelector('#enter-incubator').click());await p.waitForTimeout(400);
  const calls=await p.evaluate(async()=>{let n=0;const f=WebGLRenderingContext.prototype.drawElements;WebGLRenderingContext.prototype.drawElements=function(...a){n++;return f.apply(this,a);};await new Promise(r=>setTimeout(r,600));return n;});
  assert.equal(calls,0,'stops off the home page');
  assert.deepEqual(p.errs,[]);await p.context().close();
}
const slot=no=>`.resident-slot[data-character="${no}"]`,lives=(p,n)=>p.waitForFunction(n=>document.querySelectorAll('.doll.is-live').length===n,n,{timeout:20000});
// 三位同住：拆圖層的 136 和大家共用的做法可以一起動
{const p=await open({ids:['001','136','002']});await lives(p,3);assert.equal(await p.locator('.resident-static').count(),3);
 if(process.env.SHOT) await p.screenshot({path:`${process.env.SHOT}-three.png`});
 // 畫布被手機收走：那位先換回原立繪，其他人照樣動；兩秒後重畫
 await p.locator(live).evaluate(c=>c.getContext('webgl').getExtension('WEBGL_lose_context').loseContext());await lives(p,2);
 assert.equal(await p.locator(`${slot('136')} .doll.is-live`).count(),0);assert(await p.locator(`${slot('136')} img`).isVisible());await lives(p,3);
 // 離開主頁時被收走：回到主頁再畫
 await p.evaluate(()=>document.querySelector('#enter-incubator').click());await p.waitForTimeout(300);await p.locator(live).evaluate(c=>c.getContext('webgl').getExtension('WEBGL_lose_context').loseContext());await lives(p,2);await p.waitForTimeout(2300);assert.equal(await p.locator('.doll.is-live').count(),2,'waits until home again');
 await p.goBack();await lives(p,3);assert.deepEqual(p.errs.filter(e=>!/CONTEXT_LOST/.test(e)),[]);await p.context().close();}
// 大家共用的做法：001 站著的會走、135 帶沙發的留在原地、072 本來就閉著眼
{const p=await open({ids:['001','135','072']});await lives(p,3);
 const pic=()=>p.locator(`${slot('135')} .doll`).screenshot(),one=await pic();await p.waitForTimeout(700);assert(!one.equals(await pic()),'135 moves');
 // 不要抽到「先休息一下」，每次要走去的地方也不一樣（同一個數字的話，到了就不會再走）
 // 走一次只有一兩秒，電腦忙的時候等看到了再去問，早就走完了：一開始走就當場記下來
 await p.evaluate(s=>{const r=Math.random;Math.random=()=>.46+r()*.54;
  const note=()=>{const e=document.querySelector(s);if(e?.classList.contains('is-walking')) window.walkedAs??=getComputedStyle(e.querySelector('.doll__live')).animationName;};
  note();new MutationObserver(note).observe(document,{subtree:true,attributeFilter:['class']});},`${slot('001')} .resident-static`);
 assert.equal(await (await p.waitForFunction(()=>window.walkedAs,null,{timeout:30000})).jsonValue(),'doll-hop','walks with the moving picture');
 await p.waitForTimeout(4500);assert.equal(await p.locator(`${slot('135')} .resident-static`).evaluate(e=>e.style.left),'50%','the sofa stays put');assert.notEqual(await p.locator(`${slot('001')} .resident-static`).evaluate(e=>e.style.left),'50%');
 for(const [no,hop] of [['001',true],['135',false],['072',true]]){ // 笑瞇瞇；站著的、換不了表情的再跳一下
  assert.deepEqual(await smile(p,no),['joy',hop],no);}
 if(process.env.SHOT){await p.waitForTimeout(400);await p.screenshot({path:`${process.env.SHOT}-everyone.png`});}
 assert.deepEqual(p.errs,[]);await p.context().close();}
// 還沒做動態檔的居民：維持原立繪，不影響別人
{const p=await open({ids:['001','002'],without:'001'});await lives(p,1);await p.waitForTimeout(400);assert.equal(await p.locator(`${slot('001')} .doll__live`).count(),0);assert(await p.locator(`${slot('001')} img`).isVisible());assert.deepEqual(p.errs,[]);await p.context().close();}
// 正式服一樣會動、點了會笑，布丁也餵得到
{const p=await open({test:false,ids:['136','001']});await lives(p,2);
 for(const no of ['136','001']) assert.equal((await smile(p,no))[0],'joy',no);
 const left=()=>p.textContent('#snack-left'),n=Number(await left()),mid=async s=>{const r=await p.locator(s).boundingBox();return [r.x+r.width/2,r.y+r.height/2];};
 await p.locator('#snack').scrollIntoViewIfNeeded();await p.mouse.move(...await mid('#snack'));await p.mouse.down();await p.mouse.move(...await mid(`${slot('136')} .doll__live`),{steps:8});await p.mouse.up();await soon(p,async()=>Number(await left()),n-1,'pudding');
 if(process.env.SHOT) await p.screenshot({path:`${process.env.SHOT}-live.png`});
 assert.deepEqual(p.errs,[]);await p.context().close();}
// 這幾種都維持原立繪
for(const o of [{reduce:true},{noGl:true}]){const p=await open({...o,ids:['136','001']});await p.waitForTimeout(800);const name=JSON.stringify(o);
 assert.equal(await p.locator('.doll__live').count(),0,name);for(const no of ['136','001']) assert(await p.locator(`${slot(no)} img`).isVisible(),`${name} ${no}`);
 await p.locator(`${slot('136')} .resident-static`).click();await p.waitForTimeout(200);assert(await p.locator('.resident-dex').count(),name);
 assert.deepEqual(p.errs,[],name);await p.context().close();}
console.log('home-rig: everyone moves, lamp/cat/smile taps, scenes stay put, stops off home, same on the live server, falls back PASS');await b.close();})().catch(e=>{console.error(e);process.exit(1)});
