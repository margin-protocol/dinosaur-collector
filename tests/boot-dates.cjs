// @day today
// 手機日期不管調到哪一天都進得了首頁（12/22：第五章終章一載入就查 No.142 的圖，她 12/11 14:00 才出現，手機日期早於那天的人會停在「正在翻開書頁…」）
// 日期居民（eggs.js timedHidden）在模組最外層要用 characterDef 查，不能直接讀 CHARACTERS[no]
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
// 每次跑也試真的今天、一個月前、明天、一週後、一個月後（健檢 E12）：快到的活動有問題，上線前就會先紅
const near=n=>new Date(Date.now()+n*864e5+8*36e5).toISOString().slice(0,11)+'10:00';
const DAYS=[near(0),near(-30),near(1),near(7),near(30),'2026-11-16T10:00','2026-11-20T10:00','2026-12-01T09:00','2026-12-05T09:00','2026-12-11T13:59','2026-12-11T14:01','2026-12-31T23:58','2027-02-01T10:00'];
const jobs=['','?test'].flatMap(q=>DAYS.map(d=>({q,d})));
const work=async()=>{for(let j;(j=jobs.shift());){
  const c=await b.newContext({viewport:{width:360,height:780},isMobile:true,hasTouch:true,reducedMotion:'reduce',timezoneId:'Asia/Taipei',serviceWorkers:'block'});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  const off=Date.parse(j.d+':00+08:00')-Date.now();
  await p.addInitScript(off=>{const R=Date;globalThis.Date=class extends R{constructor(...a){if(a.length)super(...a);else super(R.now()+off);}static now(){return R.now()+off;}};},off);
  await p.goto('http://127.0.0.1:8000/'+j.q);
  await p.waitForFunction(()=>globalThis.__siangBooted||document.body.dataset.view,null,{timeout:12000}).catch(()=>{});
  assert.deepEqual(errs,[],`${j.d} ${j.q||'正式服'} 載入時沒有錯誤`);
  assert.equal(await p.evaluate(()=>document.body.dataset.view),'home',`${j.d} ${j.q||'正式服'} 進得了首頁`);
  await c.close();}};
await Promise.all([work(),work(),work()]);
await b.close();console.log('boot-dates ok');})().catch(e=>{console.error(e);process.exit(1);});
