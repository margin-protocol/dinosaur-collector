// 選隊加成排序（湘 11/28）：進關卡後，這一關有加成的居民排前面（剋制／支線主場／活動信物／墨玉），格子上有加成小牌
// 預覽：SHOT=dir W=360 THEME=sakura 會輸出 a／b／c 三種樣式
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const W=+process.env.W||390;
const ctx=await b.newContext({viewport:{width:W,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce',deviceScaleFactor:process.env.SHOT?2:1});const p=await ctx.newPage();await p.addInitScript(()=>{try{localStorage.setItem('siang-collector:battle-tab:v1','event')}catch{}}) /* 討伐分頁（湘 12/1）：活動在「活動」分頁 */;const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8000');if(await p.locator('#intro-ok').isVisible())await p.click('#intro-ok');await p.locator('#intro').waitFor({state:'hidden'});
const team=['001','002','006','012','036','037','044','049','051','117','MO-001','MO-003','MO-009','003','010','016'];
await p.evaluate(({team,theme})=>{const k='siang-collector:v1',s=JSON.parse(localStorage.getItem(k));s.hatched=40;s.tutorial=null;
  s.dex=Object.fromEntries(team.map(n=>[n,{at:'x',dup:2}]));s.battle={stages:{mochi:{clears:1,stars:3,best:1500}},train:{}};
  const now=Date.now();s.clock={offset:0,seen:now};
  s.events={mo:{stages:{'mo-01':{clears:1,stars:3,best:1500}},tokens:0,keepsakes:{'ink-tassel':'x','broken-bangle':'x'},story:{'mo-02:before':'x'}}};
  localStorage.setItem(k,JSON.stringify(s));localStorage.setItem('siang-collector:event-start-test',new Date(now-2*3600e3).toISOString());
  if(theme)localStorage.setItem('siang-collector:theme:v1',theme);},{team,theme:process.env.THEME||''});
await p.reload();await p.waitForTimeout(300);if(await p.locator('#intro-ok').isVisible())await p.click('#intro-ok');await p.locator('#intro').waitFor({state:'hidden'});
await p.evaluate(async()=>{const E=await import('/js/events.js');E.EVENT_DEFS.mo.start=localStorage.getItem('siang-collector:event-start-test');E.EVENT_DEFS.mo.retired=false;});
// 單元：每種關卡的加成拆分
const u=await p.evaluate(async()=>{const B=await import('/js/battle.js');const s=JSON.parse(localStorage.getItem('siang-collector:v1'));
  const f=(no,id)=>{const r=B.stageBoosts(s,no,id);return {score:r.score,pct:r.pct,token:r.token,tags:r.tags.map(t=>t.s).join('・')};};
  return {mo1:f('MO-001','event:mo:mo-02'),mo3:f('MO-003','event:mo:mo-02'),fr:f('036','event:mo:mo-02'),bride:f('117','event:mo:mo-02'),studio:f('MO-009','event:mo:mo-02'),plain:f('001','event:mo:mo-02'),
    aniHome:f('044','side:animals:ani-1'),gecko:f('051','side:animals:ani-2'),geckoOther:f('051','side:animals:ani-1'),cnty:f('016','side:island:isl-1'),
    main:f('001','mochi'),mainWeak:B.ENEMIES.mochi.weak};});
assert.deepEqual(u.mo1,{score:35,pct:35,token:0.2,tags:'剋制・信物・墨玉'});
assert.deepEqual(u.mo3,{score:30,pct:30,token:0.1,tags:'剋制・墨玉'});
assert.equal(u.fr.score,30);assert.equal(u.bride.tags,'信物・墨玉','海棠新娘算墨痕世界');assert.equal(u.bride.pct,5);
assert.equal(u.plain.tags,'');
assert.equal(u.aniHome.pct,50,'動物支線：剋制 30＋主場 20');assert.equal(u.cnty.pct,50,'島嶼支線：縣市 剋制＋主場');
assert.equal(u.gecko.tags,'剋制・主場・破解','善善關：爬蟲類能破解');assert.equal(u.gecko.score,60);assert.equal(u.geckoOther.tags,'剋制・主場');
assert.equal(u.main.tags,u.mainWeak.includes('daily')?'剋制':'');
// UI：墨痕 MO-02
await p.evaluate(()=>document.getElementById('open-battle')?.click());await p.waitForTimeout(500);
await p.locator('.event-hub [data-event-stage="mo-02"]').click();await p.waitForTimeout(400);
if(await p.locator('#chapter-epilogue[open]').count())await p.evaluate(()=>document.getElementById('chapter-epilogue').close());
const order=await p.$$eval('#battle-siangs .errand-siang',bs=>bs.map(x=>x.dataset.siang));
assert.equal(order[0],'MO-001','加成最高的排第一');
assert.deepEqual(new Set(order.slice(1,4)),new Set(['MO-003','036','037']),'剋制的接著（同分照墨玉、戰力）');
assert.equal(order[1],'MO-003','同分時墨玉加成的先');
assert.equal(order[4],'117','信物 +5% 排在剋制後面');
assert.equal(await p.locator('#battle-siangs [data-siang="MO-001"] .errand-siang__boost').textContent(),'+35%');
assert.equal(await p.locator('#battle-siangs [data-siang="MO-009"] .errand-siang__boost').textContent(),'墨玉','只有墨玉加成的標墨玉');
assert.equal(await p.locator('#battle-siangs [data-siang="001"] .errand-siang__boost').count(),0,'沒加成的沒有小牌');
assert.equal(await p.locator('#battle-siangs .battle-siangs__head').count(),2);
// 點選後順序不變（不會一點就跳位置）
await p.click('#battle-siangs [data-siang="036"]');await p.waitForTimeout(150);
assert.deepEqual(await p.$$eval('#battle-siangs .errand-siang',bs=>bs.map(x=>x.dataset.siang)),order);
assert.ok(!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)),'沒有橫向捲動');
if(process.env.SHOT){for(const st of ['a','b','c']){await p.evaluate(st=>{const g=document.getElementById('battle-siangs');g.classList.remove('boost-a','boost-b','boost-c');g.classList.add('boost-'+st);g.scrollTop=0;g.scrollIntoView({block:'center'});},st);await p.waitForTimeout(250);
  const box=await p.locator('#battle-siangs').boundingBox();await p.screenshot({path:`${process.env.SHOT}/boost-${st}-${W}.png`,clip:{x:0,y:Math.max(0,box.y-70),width:W,height:Math.min(844,box.height+170)}});}}
assert.equal(errs.length,0,errs.join('\n'));console.log('battle-boost-order: stage boosts per kind, boosted first, badge, order stable on pick PASS');await b.close();})().catch(e=>{console.error(e);process.exit(1)});
