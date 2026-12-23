// @day 2026-12-23
// 存檔裡的網頁標籤（12/23 資安健檢），走真的「從檔案還原」：欄位裡的標籤不會變成畫面上的元素；
// 湘的信、委託批註、寄給湘的話裡有 < " & 照樣讀得到原文；就算哪天漏了一格，網頁的安全規則（CSP）也不讓它跑。
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const K='siang-collector:v1',tmp=fs.mkdtempSync(path.join(os.tmpdir(),'siang-markup-'));
const EVIL='"><img src=x onerror="globalThis.__hit=(globalThis.__hit||0)+1">';
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
async function open(query,change){
  const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});const p=await c.newPage();
  await p.goto(`http://127.0.0.1:8000/${query}`);await p.waitForTimeout(800);if(await p.isVisible('#intro-ok'))await p.click('#intro-ok');
  const save=JSON.parse(await p.evaluate(K=>localStorage.getItem(K),K));await change(save,p);
  const file=path.join(tmp,`${query||'live'}.json`.replace(/\?/g,''));fs.writeFileSync(file,JSON.stringify({app:'siang-collector',v:1,at:'2026-12-23T00:00:00Z',keys:{[K]:JSON.stringify(save)}}));
  await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));
  await p.setInputFiles('#local-import-file',file);await p.waitForFunction(()=>!document.getElementById('local-confirm').hidden);
  await Promise.all([p.waitForEvent('load'),p.evaluate(()=>document.getElementById('local-confirm').click())]);await p.waitForFunction(()=>globalThis.__siangBooted);await p.waitForTimeout(600);
  await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));
  return p;
}
const clean=async(p,where)=>{await p.waitForTimeout(250);assert.deepEqual(await p.evaluate(()=>({hit:globalThis.__hit,tags:document.querySelectorAll('img[src="x"]').length})),{hit:undefined,tags:0},where);};
const go=(p,sel)=>p.evaluate(s=>document.querySelector(s)?.click(),sel);

// 正式服：骰命之書的燭火、每一種數字和代號；信、記憶檔案留原文
const LETTER='A&B <3 "ok" '+EVIL;
const p=await open('',async(s,pg)=>{s.seenIntro=true;
  const run=await pg.evaluate(async()=>{const d=await import('./js/dice.js');return JSON.parse(JSON.stringify(d.newRun(['001','002','003'])));});
  s.hatched=EVIL;s.dex={'001':{at:'2026-12-01T00:00:00Z'},'002':{at:EVIL},'003':{at:'2026-12-01T00:00:00Z'}};
  s.dice={beta:true,runs:1,run:{...run,clues:[EVIL],items:[EVIL],flags:[EVIL],hints:[EVIL],candles:EVIL}};
  s.battle={...(s.battle||{}),badges:EVIL};s.title={...(s.title||{}),id:EVIL};
  s.letters={read:[],starred:{},seen:{},mail:[{id:'evil-letter',title:LETTER,body:LETTER,at:'2026-12-23T00:00:00Z'}]};
  s.memories=[{id:'p-1',kind:'postcard',title:LETTER,text:LETTER,note:LETTER,at:'2026-12-23T00:00:00Z'}];});
await clean(p,'還原後的首頁');
await go(p,'#open-dice');await p.waitForTimeout(400);await clean(p,'骰命之書遊玩中');
assert.match(await p.textContent('#dice-root .dice-hud'),/線索 1/,'其他進度還在，接著上次的地方');
await go(p,'#dice-root [data-act="cover"]');await p.waitForTimeout(300);await clean(p,'骰命之書封面');assert.ok(await p.isVisible('#dice-root [data-act="resume"]'));
for(const id of ['open-battle','open-dex','open-titles','open-research'])await go(p,`#${id}`);await clean(p,'其他視窗');
await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));await go(p,'#home-letter');await p.waitForTimeout(200);
await p.locator('#letter-list .letter-item',{hasText:'A&B <3 "ok"'}).click();assert.equal(await p.textContent('#letter-read-body'),LETTER,'信照原文顯示');await clean(p,'讀信');
await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));await go(p,'#open-memories');await p.waitForTimeout(200);
await p.locator('#memories-grid .memory').first().click();assert.equal(await p.textContent('#memory-view-note'),LETTER,'湘的回覆照原文顯示');await clean(p,'記憶檔案');

// 第二道：直接把標籤塞進畫面，裡面的程式也跑不起來
await p.evaluate(h=>document.body.insertAdjacentHTML('beforeend',h.slice(2)),EVIL);await p.waitForTimeout(400);
assert.equal(await p.evaluate(()=>globalThis.__hit),undefined,'CSP 擋下 onerror');
assert.equal(await p.evaluate(()=>{const s=document.createElement('script');s.textContent='globalThis.__hit=1';document.body.append(s);return globalThis.__hit;}),undefined,'CSP 擋下臨時加的 script');
// 太大的檔案不讀
const big=path.join(tmp,'big.json');fs.writeFileSync(big,Buffer.alloc(20_000_001,32));await p.setInputFiles('#local-import-file',big);await p.waitForTimeout(200);assert.match(await p.textContent('#cloud-status'),/太大/);

// 測試服：潮汐之下、夏宅（數值條、擲骰紀錄、檔案封面）
const q=await open('?test',async(s,pg)=>{
  const [tide,qh]=await pg.evaluate(async()=>{const t=await import('./js/tide.js'),h=await import('./js/qh.js');return JSON.parse(JSON.stringify([t.newRun({prof:'醫師',teamSkills:[]}),h.newRun(['wen','xu','jian'])]));});
  const snap={san:EVIL,res:EVIL,hp:EVIL};
  s.tide={run:{...tide,hp:EVIL,san:EVIL,res:EVIL,fat:EVIL,frags:{[EVIL]:1},feed:[{note:'n',kind:EVIL},{roll:{ok:true,roll:EVIL,tens:[1],value:EVIL,need:1,grade:1,skill:EVIL,why:[EVIL]}}]},files:[{name:EVIL,prof:'醫師',saved:'2026-12-23T00:00:00Z',snaps:{'01':snap}},null,null]};
  s.qh={runs:1,run:{...qh,meters:Object.fromEntries(Object.keys(qh.meters).map(k=>[k,EVIL]))}};});
for(const id of ['tide','qh']){await q.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));await go(q,`#open-${id}`);await q.waitForTimeout(500);await clean(q,`${id} 封面`);
  await go(q,`#${id}-root [data-act="resume"]`);await q.waitForTimeout(900);await clean(q,`${id} 遊玩中`);assert.ok((await q.textContent(`#${id}-root`)).trim().length>40,`${id} 有畫出來`);}
fs.rmSync(tmp,{recursive:true,force:true});
console.log('save markup: poisoned save restored without running anything (home, dice, tide, qh), letters keep their text, CSP backs it up, oversized file refused PASS');await b.close()})().catch(e=>{console.error(e);process.exit(1)});
