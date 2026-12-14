// 討伐選隊長按角色 → 直接特訓她（湘 12/14）。PTRAIN=a 跳特訓頁／b 原地小卡（預設）
// 預覽：SHOT=dir W=360 THEME=sakura PTRAIN=a
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const W=+process.env.W||390,style=process.env.PTRAIN||'b';
const ctx=await b.newContext({viewport:{width:W,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce',deviceScaleFactor:process.env.SHOT?2:1});const p=await ctx.newPage();await p.addInitScript(()=>{try{localStorage.setItem('siang-collector:battle-tab:v1','event')}catch{}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(`http://127.0.0.1:8000/${style==='a'?'?ptrain=a':''}`);if(await p.locator('#intro-ok').isVisible())await p.click('#intro-ok');
const team=['001','002','006','012','036','037','044','049','051','117','MO-001','MO-003','MO-009','003','010','016','061','108'];
await p.evaluate(({team,theme})=>{const k='siang-collector:v1',s=JSON.parse(localStorage.getItem(k));s.hatched=40;s.tutorial=null;
  s.dex=Object.fromEntries(team.map(n=>[n,{at:'x',dup:2}]));s.battle={stages:{mochi:{clears:1,stars:3,best:1500}},train:{'001':2},badges:20,rest:{'002':new Date(Date.now()+3600e3).toISOString()}};
  const now=Date.now();s.clock={offset:0,seen:now};
  s.events={mo:{stages:{'mo-01':{clears:1,stars:3,best:1500}},tokens:0,keepsakes:{'ink-tassel':'x'},story:{'mo-02:before':'x'}}};
  localStorage.setItem(k,JSON.stringify(s));localStorage.setItem('siang-collector:event-start-test',new Date(now-2*3600e3).toISOString());
  if(theme)localStorage.setItem('siang-collector:theme:v1',theme);},{team,theme:process.env.THEME||''});
await p.reload();await p.waitForTimeout(300);if(await p.locator('#intro-ok').isVisible())await p.click('#intro-ok');
await p.evaluate(async()=>{const E=await import('/js/events.js');E.EVENT_DEFS.mo.start=localStorage.getItem('siang-collector:event-start-test');});
await p.evaluate(()=>document.getElementById('open-battle')?.click());await p.waitForTimeout(500);
await p.locator('.event-hub [data-event-stage="mo-02"]').click();await p.waitForTimeout(400);
if(await p.locator('#chapter-epilogue[open]').count())await p.evaluate(()=>document.getElementById('chapter-epilogue').close());
// 先選一位，等一下回來要還在
await p.locator('#battle-siangs [data-siang="MO-001"]').click();await p.waitForTimeout(150);
const press=async no=>{const c=p.locator(`#battle-siangs [data-siang="${no}"]`);await c.scrollIntoViewIfNeeded();const r=await c.boundingBox();
  await p.mouse.move(r.x+r.width/2,r.y+r.height/2);await p.mouse.down();await p.waitForTimeout(600);await p.mouse.up();await p.waitForTimeout(250);};
const picked=()=>p.$$eval('#battle-siangs [aria-pressed="true"]',x=>x.map(n=>n.dataset.siang));
await press('001');
assert.deepEqual(await picked(),['MO-001'],'長按不會順便選到她');
const shot=async n=>{if(process.env.SHOT)await p.screenshot({path:`${process.env.SHOT}/${style}-${n}-${W}.png`});};
if(style==='b'){
  const card=p.locator('.press-train');await card.waitFor();await shot('card');
  const r=await card.boundingBox();assert(r.x>=0&&r.x+r.width<=W,'小卡在畫面內');
  assert.match(await card.innerText(),/特訓 Lv\.2\/10/);
  await card.locator('.press-train__go').click();await p.waitForTimeout(300);
  assert.match(await card.innerText(),/特訓 Lv\.3\/10/,'原地特訓');
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('siang-collector:v1')).battle.train['001']),3);
  assert.deepEqual(await picked(),['MO-001'],'特訓完選的人還在');
  await p.locator('#battle-siangs [data-siang="006"]').evaluate(n=>n.scrollIntoView({block:'center'}));
  await p.mouse.click(5,300);await p.waitForTimeout(150);assert.equal(await card.count(),0,'點外面關掉');
  // 休息中的也能長按特訓
  await press('002');assert.equal(await p.locator('.press-train').count(),1,'休息中的也能長按');
}else{
  await p.waitForSelector('#battle-train:not([hidden]) .train-tile.is-focus[data-siang="001"]');await p.waitForTimeout(400);await shot('train');
  assert.equal(await p.textContent('#train-back'),'⟵ 回剛剛的關卡');
  await p.click('#train-back');await p.waitForTimeout(300);
  assert(await p.locator('#battle-stage').isVisible(),'回到關卡');assert.deepEqual(await picked(),['MO-001'],'回來選的人還在');
  await press('002');await p.waitForSelector('#battle-train:not([hidden]) .train-tile.is-focus[data-siang="002"]');
}
assert(!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)),'no h-scroll');
assert.equal(errs.length,0,errs.join('\n'));console.log(`battle-press-train ${style} ${W} PASS`);await b.close();})().catch(e=>{console.error(e);process.exit(1)});
