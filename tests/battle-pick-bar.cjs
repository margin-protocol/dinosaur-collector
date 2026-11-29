// 選隊頭像大小＋排序（玩家 11/29）：推薦（加成分區）／系列／戰力，頭像小／大，記在裝置上；一般關卡和墨痕活動關卡都有
// 預覽：SHOT=dir W=390 THEME=sakura 輸出 a／b／c 三種樣式
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const W=+process.env.W||390;
const ctx=await b.newContext({viewport:{width:W,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce',deviceScaleFactor:process.env.SHOT?2:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8000');if(await p.locator('#intro-ok').isVisible())await p.click('#intro-ok');
const team=['001','002','006','012','036','037','044','049','051','117','MO-001','MO-003','MO-009','003','010','016','061','108','109','122'];
await p.evaluate(({team,theme})=>{const k='siang-collector:v1',s=JSON.parse(localStorage.getItem(k));s.hatched=40;s.tutorial=null;
  s.dex=Object.fromEntries(team.map(n=>[n,{at:'x',dup:2}]));s.battle={stages:{mochi:{clears:1,stars:3,best:1500}},train:{}};
  const now=Date.now();s.clock={offset:0,seen:now};
  s.events={mo:{stages:{'mo-01':{clears:1,stars:3,best:1500}},tokens:0,keepsakes:{'ink-tassel':'x'},story:{'mo-02:before':'x'}}};
  localStorage.setItem(k,JSON.stringify(s));localStorage.setItem('siang-collector:event-start-test',new Date(now-2*3600e3).toISOString());
  if(theme)localStorage.setItem('siang-collector:theme:v1',theme);},{team,theme:process.env.THEME||''});
await p.reload();await p.waitForTimeout(300);if(await p.locator('#intro-ok').isVisible())await p.click('#intro-ok');
await p.evaluate(async()=>{const E=await import('/js/events.js');E.EVENT_DEFS.mo.start=localStorage.getItem('siang-collector:event-start-test');});
await p.evaluate(()=>document.getElementById('open-battle')?.click());await p.waitForTimeout(500);
const openMo=async()=>{await p.locator('.event-hub [data-event-stage="mo-02"]').click();await p.waitForTimeout(400);
  if(await p.locator('#chapter-epilogue[open]').count())await p.evaluate(()=>document.getElementById('chapter-epilogue').close());};
await openMo();
const ids=()=>p.$$eval('#battle-siangs .errand-siang',bs=>bs.map(x=>x.dataset.siang));
// 預設：推薦＝原本的加成分區
assert.equal(await p.locator('#battle-pick-bar [data-pick="boost"]').getAttribute('aria-pressed'),'true');
const rec=await ids();assert.equal(rec[0],'MO-001');assert.equal(await p.locator('#battle-siangs .battle-siangs__head').count(),2);
assert.ok(await p.locator('#battle-siangs.size-sm').count());
// 依戰力
await p.click('#battle-pick-bar [data-pick="power"]');await p.waitForTimeout(150);
const pw=await p.$$eval('#battle-siangs .errand-siang > span',ss=>ss.map(s=>+s.textContent.replace(/[^\d.]/g,'')));
assert.deepEqual(pw,[...pw].sort((a,b)=>b-a),'戰力高到低');assert.equal(await p.locator('#battle-siangs .battle-siangs__head').count(),0);
assert.ok(await p.locator('#battle-siangs [data-siang="MO-001"] .errand-siang__boost').count(),'加成金牌還在');
assert.equal(await p.locator('#battle-siangs [data-siang="MO-001"] .errand-siang__name').textContent(),'聞止水','頭像下面有名字');assert.equal(await p.locator('#battle-siangs [data-siang="036"] .errand-siang__name').textContent(),'把拔');
// 依系列
await p.click('#battle-pick-bar [data-pick="series"]');await p.waitForTimeout(150);
const heads=await p.$$eval('#battle-siangs .is-series',h=>h.map(x=>x.textContent));assert.ok(heads.length>=3);assert.match(heads[0],/日常系列 · \d+/);
assert.equal(await ids().then(x=>x.length),team.length);
// 放大，記住設定
await p.click('#battle-pick-bar [data-pick="lg"]');await p.waitForTimeout(150);
assert.ok(await p.locator('#battle-siangs.size-lg').count());
const iw=await p.locator('#battle-siangs .errand-siang img').first().evaluate(i=>i.getBoundingClientRect().width);assert.ok(iw>=74,'頭像變大 '+iw);
assert.ok(!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)),'沒有橫向捲動');
// 點選後設定跟順序不變
const before=await ids();await p.click(`#battle-siangs [data-siang="${before[1]}"]`);await p.waitForTimeout(150);assert.deepEqual(await ids(),before);
// 一般關卡也一樣（設定帶過去）
await p.click('#battle-back');await p.waitForTimeout(300);
await p.evaluate(()=>document.querySelector('#battle-map .battle-stage-card:not([disabled])').click());await p.waitForTimeout(300);
assert.ok(await p.locator('#battle-stage').isVisible(),'一般關卡打開了');assert.ok(!(await p.locator('#battle-enemy-stage').textContent()).includes('墨'));
assert.ok(await p.locator('#battle-siangs.size-lg').count());assert.equal(await p.locator('#battle-pick-bar [data-pick="series"]').getAttribute('aria-pressed'),'true');
assert.deepEqual(JSON.parse(await p.evaluate(()=>localStorage.getItem('siang-collector:battle-pick:v1'))),{sort:'series',size:'lg'});
if(process.env.SHOT){
  const shot=async name=>{await p.evaluate(()=>{const g=document.getElementById('battle-pick-bar');g.scrollIntoView({block:'start'});window.scrollBy(0,-60);document.getElementById('battle-siangs').scrollTop=0;});await p.waitForTimeout(250);
    const a=await p.locator('#battle-pick-bar').boundingBox(),g=await p.locator('#battle-siangs').boundingBox();
    await p.screenshot({path:`${process.env.SHOT}/${name}-${W}.png`,clip:{x:0,y:Math.max(0,a.y-50),width:W,height:Math.min(844,g.y+g.height-a.y+70)}});};
  for(const [st,shots] of [['a',[['series','sm'],['series','lg'],['boost','sm']]],['c',[['series','xl']]]]){
    for(const [sort,size] of shots){await p.evaluate(({st,sort,size})=>{localStorage.setItem('siang-collector:pick-style-preview',st);localStorage.setItem('siang-collector:battle-pick:v1',JSON.stringify({sort,size}));},{st,sort,size});
      await p.reload();await p.waitForTimeout(300);if(await p.locator('#intro-ok').isVisible())await p.click('#intro-ok');
      await p.evaluate(async()=>{const E=await import('/js/events.js');E.EVENT_DEFS.mo.start=localStorage.getItem('siang-collector:event-start-test');});
      await p.evaluate(()=>document.getElementById('open-battle')?.click());await p.waitForTimeout(500);await openMo();await shot(`${st}-${sort}-${size}`);}}
  await p.evaluate(()=>localStorage.removeItem('siang-collector:pick-style-preview'));}
assert.equal(errs.length,0,errs.join('\n'));console.log('battle-pick-bar: sort boost/series/power, size toggle saved, both stage kinds PASS');await b.close();})().catch(e=>{console.error(e);process.exit(1)});
