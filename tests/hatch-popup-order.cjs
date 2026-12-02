// 抽卡（孵化）畫面不能被別的彈窗蓋掉（湘 11/29 回報「跳好感度或新的蛋就看不到抽卡畫面」）：
// 出貨演出、相遇畫面都看完，好感度升級、收到新蛋的小卡才依序出來
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const key='siang-collector:v1';
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const open=p=>p.evaluate(()=>[...document.querySelectorAll('dialog[open]')].map(d=>d.id));
const run=async(width,no,{giveEgg=false}={})=>{
 const c=await b.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route(/open-meteo\.com|workers\.dev|127\.0\.0\.1:8787/,r=>r.abort());
 await p.goto('http://127.0.0.1:8000');await p.locator('#intro-ok').click();await p.locator('#intro').waitFor({state:'hidden'});
 // 已經有這位小湘（再孵到＝重複，好感度 0→15 升到 Lv.2）
 await p.evaluate(([k,no])=>{const s=JSON.parse(localStorage.getItem(k));s.egg={id:'ordinary',character:no,warmth:150,since:'popup-order'};s.dex[no]={at:new Date().toISOString()};localStorage.setItem(k,JSON.stringify(s));},[key,no]);
 await p.reload();await p.waitForTimeout(600);await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));
 await p.locator('#enter-incubator').click();await p.locator('#cultivate').click();await p.locator('#analysis').waitFor();
 if(giveEgg) await p.evaluate(async()=>{const {updateState}=await import('/js/state.js');await updateState(s=>{s.wishEgg.stock+=1;});});
 await p.locator('#hatch-skip').click();await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).hatched===1,key);
 const ssr=await p.locator('.hfx').count();
 if(ssr){for(let i=0;i<4;i++){await p.waitForTimeout(250);assert.deepEqual(await open(p),[],'出貨演出時不能有彈窗蓋在上面');}
  await p.evaluate(()=>document.querySelector('.hfx button')?.click());await p.locator('.hfx').waitFor({state:'detached',timeout:6000});}
 await p.locator('#reveal[open]').waitFor();
 await p.waitForTimeout(1800); // 收到新蛋的小卡 700ms 後才會出來，多等一下確認它真的在排隊
 assert.deepEqual(await open(p),['reveal'],'相遇畫面要單獨顯示');
 await p.locator('#reveal-ok').click();
 await p.locator('#bond-up[open]').waitFor({timeout:3000});assert.deepEqual(await open(p),['bond-up'],'關掉相遇畫面後才升好感度');
 await p.locator('#bond-up-ok').click();
 if(giveEgg){await p.locator('#egg-arrive[open]').waitFor({timeout:4000});assert.deepEqual(await open(p),['egg-arrive'],'最後才跳收到新蛋');}
 else {await p.waitForTimeout(1200);assert.deepEqual(await open(p),[]);}
 assert.equal(await p.evaluate(()=>document.documentElement.dataset.hatchShow),undefined,'演出結束要解除');
 assert.equal(errs.length,0,errs.join('\n'));await c.close();};
for(const w of [360,430]){
 await run(w,'109');console.log(`${w}px UR 重複：演出→相遇→好感度 PASS`);
 await run(w,'001');console.log(`${w}px N 重複：相遇→好感度 PASS`);}
await run(390,'109',{giveEgg:true});console.log('390px 同時收到新蛋：演出→相遇→好感度→新蛋 PASS');
await b.close();})().catch(e=>{console.error(e);process.exit(1)});
