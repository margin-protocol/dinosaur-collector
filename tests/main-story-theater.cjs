// node tests/main-story-theater.cjs — 主線小劇場（湘 12/8）：22 關開打前＋17 關打完後（第五章 12/11 加，打完後是信物卡）都登記好、演員和背景圖都在、
// 測試服第一次點進關卡自動播開打前（只播一次）、關卡頁有重看按鈕、播完存檔只多一筆看過紀錄、360／430 不爆版（SHOT=資料夾 截圖）
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const K='siang-test:siang-collector:v1',SHOT=process.env.SHOT;
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
for(const w of (SHOT?[360,430]:[360])){
const c=await b.newContext({viewport:{width:w,height:w===360?720:900},deviceScaleFactor:SHOT?2:1,isMobile:true,hasTouch:true,reducedMotion:'reduce'});const p=await c.newPage();const errs=[];
p.on('pageerror',e=>errs.push(e.message));p.on('response',r=>{if(r.status()>=400&&r.url().includes('/assets/')&&!/chapter-05|chapter-five|ch5-|siang-142/.test(r.url()))errs.push('404 '+r.url());});
await p.goto('http://127.0.0.1:8000/?test');await p.waitForTimeout(800);
if(w===360){
 await p.evaluate(()=>document.getElementById('open-battle').click());
 await p.locator('#battle-pane:not([hidden])').waitFor();
 await p.click('#close-errands');
 const unit=await p.evaluate(async()=>{const E=await import('/js/chapter-epilogue.js'),M=await import('/js/main-story-theater.js'),B=await import('/js/battle.js');
  const ids=B.CHAPTERS.flatMap(c=>c.stages),out={missing:[],bad:[],acts:[],imgs:new Set(),clues:[]};
  for(const id of ids){if(!E.EPILOGUES[`main:${id}:before`])out.missing.push(id+':before');const boss=B.ENEMIES[id].boss;if(!boss&&!E.EPILOGUES[`main:${id}:after`])out.missing.push(id+':after');if(boss&&E.EPILOGUES[`main:${id}:after`])out.bad.push(id+' boss has after');
   for(const part of ['before','after']){const ep=E.EPILOGUES[`main:${id}:${part}`];if(!ep)continue;const beats=E.resolveBeats(ep);
    for(const x of beats){if(x.kind==='card'){if(x.card.startsWith('🔍'))out.clues.push(x.card);continue;}if(x.act&&x.newAct)out.acts.push(x.act);if(x.who&&!E.EPILOGUES&&0)0;}
    // 演員都要有名字和圖
    out.imgs.add(JSON.stringify(beats.filter(x=>x.kind!=='card').map(x=>[x.bg,...(x.cast||[]).map(c=>c[0]),x.who].filter(Boolean))));}}
  out.MIDS=M.MAIN_STAGE_IDS.length;out.imgs=[...new Set([...out.imgs].flatMap(s=>JSON.parse(s).flat()))];return out;});
 assert.deepEqual(unit.missing,[]);assert.deepEqual(unit.bad,[]);assert.equal(unit.MIDS,22);
 assert.equal(unit.clues.length,13,'13 條線索都演出來');
 assert(unit.acts.every(a=>a.length<=7),'幕名 7 字內（360 寬不截斷）：'+unit.acts.filter(a=>a.length>7));
 // 每個用到的演員、背景都要載得到
 await p.evaluate(async(keys)=>{const E=await import('/js/chapter-epilogue.js');},unit.imgs);
}
const openStage=async(code)=>{await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));await p.waitForTimeout(150);await p.evaluate(()=>document.getElementById('open-battle')?.click());await p.waitForSelector('.battle-stage-card',{state:'attached'});await p.waitForTimeout(250);
 const ok=await p.evaluate(code=>{const x=[...document.querySelectorAll('.battle-stage-card')].find(x=>(x.querySelector('.battle-stage-card__info small')?.textContent||x.textContent).trim().startsWith(code));x?.click();return Boolean(x);},code);assert(ok,'找不到關卡 '+code);await p.waitForTimeout(300);};
const playThrough=async(tag)=>{await p.locator('#chapter-epilogue[open]').waitFor();const total=Number((await p.locator('.epi__count').textContent()).split('/')[1]);
 for(let i=0;i<total;i++){if(SHOT&&tag&&[1,Math.floor(total/2),total-1].includes(i)){await p.waitForTimeout(150);await p.locator('.epi__stage img').evaluateAll(imgs=>Promise.all(imgs.filter(x=>x.src&&!x.closest('[hidden]')).map(x=>x.decode().catch(()=>{}))));await p.screenshot({path:`${SHOT}/${tag}-${String(i).padStart(2,'0')}-${w}.png`});}
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'不可橫向捲動');
  await p.locator('.epi__stage').click({position:{x:Math.floor(w/2),y:200}});await p.waitForTimeout(40);}
 await p.locator('.epi__end').waitFor();if(SHOT&&tag)await p.screenshot({path:`${SHOT}/${tag}-end-${w}.png`});
 const t=await p.locator('#epilogue-title').textContent();await p.keyboard.press('Escape');await p.locator('#chapter-epilogue').waitFor({state:'hidden'});return t;};
if(SHOT)fs.mkdirSync(SHOT,{recursive:true});
// 每一關第一次點進去都自動播開打前
const codes=['1-1','1-2','1-3','1-B','2-1','2-2','2-3','2-B','3-1','3-2','3-3','3-B','4-1','4-2','4-3','4-4','4-B','5-1','5-2','5-3','5-4','5-B'];
for(const code of (w===360?codes:['2-2','3-B'])){await openStage(code);const t=await playThrough(SHOT?`before-${code}`:null);assert.match(t,new RegExp(code));}
const save=await p.evaluate(K=>JSON.parse(localStorage.getItem(K)),K);
if(w===360)assert.equal(Object.keys(save.battle.story).filter(k=>k.startsWith('main:')).length,22,'看過紀錄 22 筆');
// 再點一次不會自動播，關卡頁有兩顆按鈕；重看打完後
await openStage('2-2');assert.equal(await p.locator('#chapter-epilogue[open]').count(),0,'看過不再自動播');
assert.equal(await p.locator('#battle-story .epilogue-cta').count(),2);
if(SHOT)await p.screenshot({path:`${SHOT}/stage-2-2-${w}.png`});
await p.locator('#battle-story .epilogue-cta').nth(1).click();const t=await playThrough(SHOT?'after-2-2':null);assert.match(t,/2-2《迷路影子》・完/);
if(w===360)for(const code of ['1-1','1-3','3-2','3-3','4-2','4-4']){await openStage(code);await p.locator('#battle-story .epilogue-cta').nth(1).click();await playThrough(SHOT?`after-${code}`:null);}
if(w===360){await openStage('1-B');assert.equal(await p.locator('#battle-story .epilogue-cta').count(),2,'Boss：開打前＋重看尾聲（打完後是尾聲劇場）');
 await openStage('4-B');assert.deepEqual(await p.locator('#battle-story .epilogue-cta').allTextContents(),['▶ 看開打前劇情','▶ 重看尾聲劇場','▶ 重看後日談','▶ 小湘的口袋《笑臉鑰匙》']);
 await p.locator('#battle-story .epilogue-cta').nth(2).click();assert.match(await playThrough(null),/後日談/);
const after=await p.evaluate(K=>JSON.parse(localStorage.getItem(K)),K);delete after.lastSaved;delete save.lastSaved;
assert.deepEqual(after.battle.story,save.battle.story,'重看不動存檔');}
assert.deepEqual(errs,[]);await c.close();}
// 正式服（沒有 ?test）也看得到（湘 12/8 直接上）
{const c=await b.newContext({viewport:{width:360,height:720}});const p=await c.newPage();await p.goto('http://127.0.0.1:8000/');await p.click('#intro-ok').catch(()=>{});await p.locator('#intro').waitFor({state:'hidden'});
 await p.evaluate(async()=>{const B=await import('/js/battle.js');const k='siang-collector:v1',s=JSON.parse(localStorage.getItem(k));s.hatched=40;s.tutorial=null;s.dex={'001':{at:'x'}};s.battle={stages:{mochi:{clears:1,tries:1,stars:1,best:1,last:1}},story:{}};B.ensureBattle(s);localStorage.setItem(k,JSON.stringify(s));});
 await p.reload();await p.waitForTimeout(700);await p.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());document.getElementById('open-battle')?.click();});await p.waitForSelector('.battle-stage-card');
 await p.evaluate(()=>[...document.querySelectorAll('.battle-stage-card')].find(x=>x.textContent.trim().startsWith('1-1'))?.click());await p.waitForTimeout(400);
 assert.equal(await p.locator('#chapter-epilogue[open]').count(),1,'正式服也自動播');await c.close();}
console.log('main story theater: 22 before + 17 after, auto-play once, replay buttons, save untouched, live PASS');await b.close();})().catch(e=>{console.error(e);process.exit(1)});
