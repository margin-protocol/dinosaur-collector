// 星光糖（湘 11/26 選 B 遞增＋合糖、A 膠囊）：重複給糖、圖鑑餵糖升星、交換所合糖／買糖（每週 3 顆）
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const c=await b.newContext({viewport:{width:360,height:780},isMobile:true,hasTouch:true,reducedMotion:'reduce'});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const key='siang-collector:v1';
await p.goto('http://127.0.0.1:8000');await p.click('#intro-ok');await p.locator('#intro').waitFor({state:'hidden'});
// 純邏輯
const unit=await p.evaluate(async()=>{const m=await import('/js/candy.js');const s={dex:{'116':{at:'x',dup:0}},fossils:1000};
 const g1=m.grantDupCandy(s,'SSR',0),g5=m.grantDupCandy(s,'SSR',5);
 const costs=[];s.candy.SSR=9;for(let i=0;i<6;i++){const r=m.feedCandy(s,{'116':{rarity:'SSR'}},'116');costs.push(r&&r.cost);}
 s.candy.N=7;const mg=m.mergeCandy(s,'N');const mgUR=m.mergeCandy(s,'UR');
 const now=new Date(2026,10,26,12);const buys=[];for(let i=0;i<4;i++)buys.push(Boolean(m.buyCandy(s,'SR',now)));
 const nextWeek=Boolean(m.buyCandy(s,'SR',new Date(2026,11,1,9)));
 return {g1,g5,costs,stars:s.dex['116'].dup,ssrLeft:s.candy.SSR,mg:Boolean(mg),mgUR,N:s.candy.N,R:s.candy.R,buys,nextWeek,fossils:s.fossils,wk:m.weekKey(now)};});
assert.equal(unit.g1,0,'沒滿星的重複不給糖（湘 11/27）');assert.equal(unit.g5,2,'滿星重複給 2 顆');
assert.deepEqual(unit.costs,[1,1,2,2,3,null],'升星 1/1/2/2/3，滿星不能再餵');assert.equal(unit.stars,5);assert.equal(unit.ssrLeft,0);
assert(unit.mg);assert.equal(unit.mgUR,null);assert.equal(unit.N,4);assert.equal(unit.R,1);
assert.deepEqual(unit.buys,[true,true,true,false],'每週 3 顆');assert(unit.nextWeek,'下週可以再買');assert.equal(unit.fossils,1000-75*4);assert.equal(unit.wk,'2026-11-23');
// 一次合很多、多的全部、UR 換化石（12/23）
const out=await p.evaluate(async()=>{const m=await import('/js/candy.js');const C={a:{rarity:'N'},b:{rarity:'N'},u:{rarity:'UR'},v:{rarity:'UR'}};
 const s={dex:{a:{dup:5},b:{dup:2}},candy:{N:30,UR:4},fossils:0};const r={need:m.candyNeed(s,C,'N'),spare:m.spareCandy(s,C,'N'),needR:m.candyNeed(s,C,'R'),spareR:m.spareCandy({...s,candy:{R:9}},C,'R')};
 r.five=m.mergeCandy(s,'N',5);r.rest=m.mergeCandy(s,'N',99);r.none=m.mergeCandy(s,'N',5);r.jar={...s.candy};
 r.noUR=m.swapCandy(s,C,1);s.dex.u={dup:5};s.dex.v={dup:4};r.notFull=m.swapCandy(s,C,1);s.dex.v.dup=5;r.swap=m.swapCandy(s,C,3);r.swapRest=m.swapCandy(s,C,99);r.empty=m.swapCandy(s,C,1);r.fossils=s.fossils;r.UR=s.candy.UR;
 r.cheapest=Math.min(...m.CANDY_TIERS.map((t,i)=>m.CANDY_PRICES[t]*m.MERGE_CANDY**(4-i)));r.sell=m.UR_CANDY_FOSSILS;return r;});
assert.equal(out.need,7,'★2 升到 ★5 要 2＋2＋3');assert.equal(out.spare,23,'多的＝30－7');assert.equal(out.needR,null);assert.equal(out.spareR,0,'還沒遇見這一階，整罐先留著');
assert.equal(out.five.times,5);assert.equal(out.rest.times,5,'不夠就合到剩不到 3 顆');assert.equal(out.none,null);assert.equal(out.jar.N,0);assert.equal(out.jar.R,10);
assert.equal(out.noUR,null,'一位 UR 都沒有不能換');assert.equal(out.notFull,null,'還有 UR 沒滿星不能換');assert.deepEqual(out.swap,{times:3,fossils:60});assert.equal(out.swapRest.times,1);assert.equal(out.empty,null);assert.equal(out.fossils,80);assert.equal(out.UR,0);
assert(out.sell<out.cheapest,'用化石買糖再換回化石，不能賺');
// 介面：圖鑑膠囊
await p.evaluate(k=>{const s=JSON.parse(localStorage.getItem(k));s.hatched=10;s.dex={'001':{at:'2026-11-01T00:00:00Z'},'116':{at:'2026-11-20T00:00:00Z',dup:2}};s.candy={N:3,SSR:4};s.fossils=130;localStorage.setItem(k,JSON.stringify(s));},key);
await p.reload();await p.waitForTimeout(400);await p.evaluate(()=>location.hash='dex');await p.waitForTimeout(400);
await p.click('.dex__card[data-dex-no="116"]');await p.locator('#dex-detail[open]').waitFor();
assert.match(await p.textContent('#dex-candy-have'),/SSR 糖 ×4/);assert.match(await p.textContent('#dex-candy-feed'),/餵 2 顆 → ★3/);
if(process.env.SHOT_DIR){await p.locator('#dex-detail-candy').scrollIntoViewIfNeeded();await p.screenshot({path:`${process.env.SHOT_DIR}/dex-candy-360.png`});}
await p.click('#dex-candy-feed');await p.waitForTimeout(250);
assert.match(await p.textContent('#dex-detail-stars'),/★★★☆☆/);assert.match(await p.textContent('#dex-candy-have'),/×2/);
assert.match(await p.textContent('#dex-candy-feed'),/餵 2 顆 → ★4/);
await p.click('#dex-candy-feed');await p.waitForTimeout(250);
assert(await p.locator('#dex-candy-feed').isDisabled());assert.match(await p.textContent('#dex-candy-feed'),/還差 3 顆/);
await p.click('#close-dex-detail');await p.waitForTimeout(150);
await p.click('.dex__card[data-dex-no="001"]');await p.waitForTimeout(250);
assert.match(await p.textContent('#dex-candy-have'),/N 糖 ×3/);await p.click('#close-dex-detail');
// 交換所糖罐
await p.click('#chip-fossil');await p.locator('#fossil-dialog[open]').waitFor();
await p.click('[data-fossil-tab="candy"]');await p.waitForTimeout(150); // 交換所分成「換蛋｜糖罐｜小舖」分頁之後，糖罐在第二頁
assert.match(await p.textContent('#candy-jar-rows'),/N 糖持有 3 顆/);
await p.click('[data-merge="N"]');await p.waitForTimeout(250);
assert.match(await p.textContent('#fossil-status'),/合成了 1 顆 R 星光糖/);
assert(await p.locator('[data-merge="N"]').isDisabled());
await p.click('[data-buy="SSR"]');await p.waitForTimeout(250);
assert.match(await p.textContent('#fossil-status'),/買到 1 顆 SSR 星光糖！（現在 1 顆，本週還能買 2 顆）/);
assert(await p.locator('[data-buy="SSR"]').isDisabled(),'化石只剩 5，買不起 SSR');
if(process.env.SHOT_DIR){await p.locator('#candy-jar').scrollIntoViewIfNeeded();await p.screenshot({path:`${process.env.SHOT_DIR}/candy-jar-360.png`});}
const saved=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
assert.equal(saved.fossils,5);assert.equal(saved.candy.SSR,1);assert.equal(saved.candy.R,1);assert.equal(saved.dex['116'].dup,4);
// 寬度不能撐破
const over=await p.evaluate(()=>[...document.querySelectorAll('.candy-jar__row,.candy-jar__btns button')].some(r=>r.scrollWidth>r.clientWidth+1));assert(!over,'糖罐 360 寬不能被切');
// 糖堆多了：多的全部一次合成；UR 都 ★5 之後換化石
await p.evaluate(async k=>{const {CHARACTERS}=await import('/js/eggs.js');const pick=r=>Object.keys(CHARACTERS).filter(n=>CHARACTERS[n].rarity===r&&!CHARACTERS[n].sidePreview);
 const s=JSON.parse(localStorage.getItem(k));s.dex={};for(const n of pick('N'))s.dex[n]={at:'2026-11-01T00:00:00Z',dup:5};const [r1]=pick('R');s.dex[r1]={at:'2026-11-01T00:00:00Z',dup:4};const [u1,u2]=pick('UR');s.dex[u1]={at:'2026-11-01T00:00:00Z',dup:5};s.dex[u2]={at:'2026-11-01T00:00:00Z',dup:4};s.candy={N:173,R:10,UR:12};s.fossils=0;localStorage.setItem(k,JSON.stringify(s));},key);
const jar=async()=>{await p.reload();await p.waitForFunction(()=>window.__siangBooted);await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));await p.click('#chip-fossil');await p.locator('#fossil-dialog[open]').waitFor();await p.click('[data-fossil-tab="candy"]');};
const read=()=>p.evaluate(k=>{const s=JSON.parse(localStorage.getItem(k));return {...s.candy,fossils:s.fossils};},key);
const until=(q)=>p.waitForFunction(([k,q])=>{const s=JSON.parse(localStorage.getItem(k));return Object.entries(q).every(([a,v])=>(a==='fossils'?s.fossils:s.candy[a])===v);},[key,q]);
await jar();
assert.equal(await p.textContent('[data-merge="N"]'),'合成 3 → 1 R');assert(await p.locator('[data-swap="UR"]').isDisabled(),'有 UR 還沒滿星');assert.equal(await p.textContent('[data-swap="UR"]'),'滿星後換化石');
await p.click('[data-batch="5"]');assert.equal(await p.textContent('[data-merge="N"]'),'合成 15 → 5 R');assert.equal(await p.textContent('[data-merge="R"]'),'合成 9 → 3 SR','只夠 3 份就寫 3 份');
await p.click('[data-batch="spare"]');assert(await p.locator('#candy-jar-spare').isVisible());assert.equal(await p.textContent('[data-merge="N"]'),'合成 171 → 57 R');assert.equal(await p.textContent('[data-merge="R"]'),'合成 6 → 2 SR','留 3 顆給還沒滿星的 R');
await p.click('[data-merge="N"]');await until({N:2,R:67});assert.match(await p.textContent('#fossil-status'),/合成了 57 顆 R 星光糖！（現在 67 顆）/);
assert.equal(await p.locator('[data-batch="spare"]').getAttribute('aria-pressed'),'true','選好的份數不會跳回去');
await p.evaluate(async k=>{const s=JSON.parse(localStorage.getItem(k));for(const e of Object.values(s.dex))e.dup=5;localStorage.setItem(k,JSON.stringify(s));},key);await jar();
assert.equal(await p.textContent('[data-swap="UR"]'),'1 顆換 20 化石');await p.click('[data-swap="UR"]');await until({UR:11,fossils:20});
await p.click('[data-batch="spare"]');assert.equal(await p.textContent('[data-swap="UR"]'),'11 顆換 220 化石');await p.click('[data-swap="UR"]');await until({UR:0,fossils:240});assert.match(await p.textContent('#fossil-status'),/11 顆 UR 星光糖換成 220 化石/);
assert(await p.locator('[data-swap="UR"]').isDisabled());assert.equal((await read()).fossils,240);
assert(!(await p.evaluate(()=>[...document.querySelectorAll('.candy-jar__row,.candy-jar__btns button,.candy-jar__batch button')].some(r=>r.scrollWidth>r.clientWidth+1))),'360 寬按鈕的字不能被切');
assert.equal(errs.length,0,errs.join('\n'));
console.log('star-candy: dup candy, 1/1/2/2/3 feed, merge 3→1, weekly buy cap, batch merge, UR swap, dex capsule + candy jar PASS');await b.close();})().catch(e=>{console.error(e);process.exit(1)});
