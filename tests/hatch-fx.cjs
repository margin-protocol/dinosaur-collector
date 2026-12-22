// 孵出 SSR／UR 的出貨演出：墨痕蛋播劍光（.mo-fx），其他蛋播櫻花書頁（.hfx）；可跳過、會自己結束、存檔先寫好；SSR 以下不播
// SHOT=1：三種寬度各播一次，2.5 秒的時候拍下來（docs/review/）
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const key='siang-collector:v1';
(async()=>{const b=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const run=async(width,rnd,egg,{skip=true,shot=''}={})=>{const c=await b.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true});const p=await c.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.goto('http://127.0.0.1:8000');await p.locator('#intro-ok').click();await p.locator('#intro').waitFor({state:'hidden'});
await p.evaluate(([k,e])=>{const s=JSON.parse(localStorage.getItem(k));s.egg={warmth:150,since:'fx-fixture',...e};localStorage.setItem(k,JSON.stringify(s));},[key,egg]);await p.reload();
// 演出 3 秒就自己結束，機器慢的時候從外面按「跳過」會來不及：一出現就在頁面裡記下來、當場按（hit：按鈕上面沒有東西擋著，手指按得到）
await p.evaluate(press=>{new MutationObserver((list,me)=>{const n=list.flatMap(m=>[...m.addedNodes]).find(x=>x.matches?.('.mo-fx,.hfx'));if(!n)return;me.disconnect();
 const btn=n.querySelector('button'),r=btn.getBoundingClientRect();window.__fx={kind:n.classList[0],rarity:n.dataset.rarity,early:document.getElementById('reveal').open,hit:document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===btn,wide:document.documentElement.scrollWidth>innerWidth};
 if(press){btn.click();window.__fx.gone=!n.isConnected;}}).observe(document.body,{childList:true,subtree:true});},skip);
await p.locator('#enter-incubator').click();await p.evaluate(v=>{Math.random=()=>v;},rnd);await p.locator('#cultivate').click();await p.locator('#analysis').waitFor();await p.locator('#hatch-skip').click();await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).hatched===1,key);
const s=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);const no=Object.keys(s.dex).find(n=>s.dex[n].story?.egg===egg.id);assert(no,'hatch saved');
const rarity=await p.evaluate(async n=>(await import('./js/eggs.js')).CHARACTERS[n].rarity,no);
if(rarity==='SSR'||rarity==='UR'){const fx=await(await p.waitForFunction(()=>window.__fx)).jsonValue();
 assert.deepEqual(fx,{kind:egg.id==='mohen'?'mo-fx':'hfx',rarity,early:false,hit:true,wide:false,...(skip?{gone:true}:{})},'演出先播、結果等它播完；「跳過」按得到，按了馬上結束');
 if(shot){await p.waitForTimeout(2500);await p.screenshot({path:`docs/review/${shot}-${width}.png`});}
 await p.locator('.mo-fx,.hfx').waitFor({state:'detached',timeout:10000});}
else{await p.waitForTimeout(300);assert.equal(await p.evaluate(()=>window.__fx),undefined,'no show below SSR');}
await p.locator('#reveal').waitFor();assert.equal(errors.length,0,errors.join('\n'));await c.close();return {no,rarity};};
const MO={id:'mohen',character:'MO-001'},SSR={id:'ordinary',character:'051'},UR={id:'ordinary',character:'109'}; // 指定孵出誰，不靠抽籤順序（混池裡新增居民就會換人）
for(const w of [360,390,430]){
 let r=await run(w,.1,MO);assert.match(r.rarity,/SSR|UR/);console.log(`${w}px mohen: ${r.no} ${r.rarity} sword show + skip PASS`);
 r=await run(w,.999,SSR);assert.equal(r.rarity,'SSR');console.log(`${w}px ordinary: ${r.no} SSR sakura show + skip PASS`);
 r=await run(w,.5,UR);assert.equal(r.rarity,'UR');console.log(`${w}px fixed egg: ${r.no} UR show PASS`);}
const auto=await run(390,.1,MO,{skip:false});console.log(`mohen auto-finish ${auto.no} PASS`);
const auto2=await run(390,.999,SSR,{skip:false});console.log(`ordinary auto-finish ${auto2.no} PASS`);
const low=await run(390,.5,{id:'mohen'});assert(!/SSR|UR/.test(low.rarity));console.log(`${low.no} ${low.rarity}: no show PASS`);
const low2=await run(390,.5,{id:'ordinary'});assert(!/SSR|UR/.test(low2.rarity));console.log(`${low2.no} ${low2.rarity}: no show PASS`);
if(process.env.SHOT)for(const w of [360,390,430])for(const [rnd,egg,shot] of [[.1,MO,'mo-ssr-fx'],[.999,SSR,'hatch-fx-ssr'],[.5,UR,'hatch-fx-ur']])await run(w,rnd,egg,{skip:false,shot});
await b.close();})().catch(e=>{console.error(e);process.exit(1)});
