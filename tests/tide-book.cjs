// @limit 420
// 骰命之書 II《潮汐之下》試玩版（12/9，測試服）：入口只在測試服 → 選職業 → 選三位同行 → 選存檔格 → CH01 一路選到章末 → 存檔 → CH02
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const ROOT=path.join(__dirname,'..');
const TYPES={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.mp3':'audio/mpeg','.woff2':'font/woff2'};
async function serve(ctx){await ctx.route('http://127.0.0.1:8000/**',r=>{const u=new URL(r.request().url());let f=decodeURIComponent(u.pathname);if(f.endsWith('/'))f+='index.html';const file=path.join(ROOT,f);if(!file.startsWith(ROOT)||!fs.existsSync(file)||fs.statSync(file).isDirectory())return r.fulfill({status:404,body:''});return r.fulfill({status:200,body:fs.readFileSync(file),headers:{'content-type':TYPES[path.extname(file)]||'application/octet-stream'}});});}
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const ctx=await b.newContext({viewport:{width:375,height:780},deviceScaleFactor:Number(process.env.DPR||1),isMobile:true,hasTouch:true,serviceWorkers:'block'});await serve(ctx);
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const shot=async(n,full=false)=>{if(process.env.SHOT)await p.screenshot({path:`${process.env.SHOT}-${n}.png`,fullPage:full});};
let comps=0;const compStage=async()=>{await p.waitForTimeout(300);if(await p.evaluate(()=>document.getElementById('chapter-epilogue')?.open)){comps++;if(comps===1)await shot('comp');await p.locator('#chapter-epilogue [data-a="skip"]').click();await p.waitForTimeout(300);}await unstage();};let staged=0;const unstage=async()=>{for(let k=0;k<5;k++){if(!(await p.evaluate(()=>document.getElementById('chapter-epilogue')?.open)))break;await unstage1();await p.waitForTimeout(250);}};const unstage1=async()=>{await p.evaluate(()=>document.querySelectorAll('dialog.dfx-card[open]').forEach((x)=>x.close()));if(await p.evaluate(()=>document.getElementById('chapter-epilogue')?.open)){staged++;if(staged===1&&process.env.SHOT){await p.waitForTimeout(700);for(let i=0;i<40;i++){if(await p.evaluate(()=>{const n=document.querySelector('#chapter-epilogue .epi__name');return n&&n.offsetParent&&n.textContent.trim()&&n.textContent.trim()!=='你';}))break;await p.locator('#chapter-epilogue .epi__stage').click();await p.waitForTimeout(250);}await p.waitForTimeout(600);await shot('theater');}await p.locator('#chapter-epilogue [data-a="skip"]').click();await p.waitForTimeout(80);}};
const endfx=async()=>{for(let k=0;k<20;k++){if(await p.locator('.tide-endfx:not(.is-off)').count()){for(let j=0;j<3&&await p.locator('.tide-endfx:not(.is-off)').count();j++){await p.locator('.tide-endfx:not(.is-off)').click();await p.waitForTimeout(250);}await p.waitForTimeout(300);return;}await p.waitForTimeout(150);}}; // 12.11i 起章末黑幕改成按「回旅館休息」才出來
async function playChapter(label){let n=0;

for(;n<200;n++){
  await unstage();await p.waitForTimeout(300);await unstage();
  if(await p.evaluate(()=>{const d=[...document.querySelectorAll('dialog.dfx-card[open]')];d.forEach((x)=>x.close());return d.length;}))globalThis.dfx=(globalThis.dfx||0)+1;
  if(await p.locator('.tide-endfx').count()){if(!globalThis.endShot&&process.env.SHOT){globalThis.endShot=1;await p.waitForTimeout(11000);await shot('endfx');}await p.locator('.tide-endfx').click();await p.waitForTimeout(80);if(await p.locator('.tide-endfx:not(.is-off)').count()){await p.locator('.tide-endfx:not(.is-off)').click();}await p.waitForTimeout(800);}
  if(await p.locator('#tide-root [data-act="rest"]').count()){break;}
  if(await p.locator('#tide-root [data-push="1"]').count()){await p.click('#tide-root [data-push="1"]');}
  else if(await p.locator('#tide-root [data-loc]:not([disabled])').count()){await p.locator('#tide-root [data-loc]:not([disabled])').first().click();}
  else if(await p.locator('#tide-root [data-opt]:not([disabled])').count()){await p.locator('#tide-root [data-opt]:not([disabled])').first().click();}
  else if(await p.locator('#tide-root [data-act="leaveloc"]').count()){await p.click('#tide-root [data-act="leaveloc"]');}
  else if(await p.locator('#tide-root [data-act="restart"]').count()){await p.click('#tide-root [data-act="restart"]');}
  else throw new Error('卡住了：'+(await p.textContent('.tide-choices')));
  await p.waitForTimeout(60);
  if(n===3&&label==='CH01')await shot('mid',true);
}
assert.ok(n<200,label+' 走得完');return n;}
await p.goto('http://127.0.0.1:8000/');await p.waitForTimeout(800);
assert.equal(await p.evaluate(()=>document.getElementById('open-tide').hidden),true,'正式服沒有入口');
await p.goto('http://127.0.0.1:8000/?test');await p.evaluate(()=>localStorage.setItem('tide-ti-force','sailor,ghost'));await p.waitForTimeout(900);
if(await p.isVisible('#intro-ok'))await p.click('#intro-ok');await p.locator('#intro').waitFor({state:'hidden'});
assert.equal(await p.evaluate(()=>document.getElementById('open-tide').hidden),false,'測試服有入口');
await p.evaluate(()=>document.getElementById('open-tide').click());await p.locator('#tide-root:not(:empty)').waitFor();
assert.match(await p.textContent('#tide-root'),/潮汐之下/);await shot('cover',true);
await p.click('#tide-root [data-act="new"]');await p.click('#tide-root [data-prof="航海員"]');await shot('prof',true);await p.click('#tide-root [data-act="team"]');await p.waitForTimeout(200);
const picks=await p.locator('#tide-root [data-pick]').all();for(const x of picks.slice(0,4))await x.click();
assert.equal(await p.locator('#tide-root .tide-pick.is-on').count(),3,'最多三位');await shot('team');
await p.click('#tide-root [data-act="slot"]');await p.click('#tide-root [data-slot="0"]');await p.click('#tide-root [data-act="start"]');await p.waitForTimeout(500);
assert.match(await p.textContent('#tide-root'),/最後一班客車/);await shot('ch01');
const n=await playChapter('CH01');await shot('end');
await p.click('#tide-root [data-act="rest"]');await p.waitForTimeout(300);await endfx();await compStage();await p.click('#tide-root [data-save="0"]');await p.waitForTimeout(200);
await shot('saved');
await p.click('#tide-root [data-act="next"]');await p.waitForTimeout(400);await unstage();await p.waitForTimeout(300);await unstage();
assert.match(await p.textContent('#tide-root'),/七號房/);await shot('ch02');
await p.click('#tide-root [data-act="notes"]');await p.click('#tide-root [data-act="notes"]');
for(const [id,title] of [['CH02',null],['CH03','二十三份病歷'],['CH04',null],['CH05',null],['CH06',null],['CH07',null],['CH08',null],['CH09',null],['CH10',null]]){
  if(title)assert.match(await p.textContent('#tide-root'),new RegExp(title));
  await playChapter(id);if(id==='CH10')break;
  await p.click('#tide-root [data-act="rest"]');await p.waitForTimeout(300);await endfx();await compStage();await p.click('#tide-root [data-save="0"]');await p.waitForTimeout(200);
  await p.click('#tide-root [data-act="next"]');await p.waitForTimeout(400);await unstage();await p.waitForTimeout(300);await unstage();
}
await shot('ch10-end');assert.ok(await p.locator('#tide-root .tide-hatch').count(),'孵化卡');await p.locator('#tide-root .tide-hatch').scrollIntoViewIfNeeded();await shot('hatch');await shot('notes');
// 12/10 卡點：CH10 休息完還沒存就重整 → 封面要能回到存檔畫面；存完要能從舊章重新翻開
await p.click('#tide-root [data-act="rest"]');await p.waitForTimeout(300);await endfx();await compStage();
await p.goto('http://127.0.0.1:8000/?test');await p.waitForTimeout(900);await p.evaluate(()=>document.getElementById('open-tide').click());await p.locator('#tide-root:not(:empty)').waitFor();
assert.match(await p.textContent('#tide-root [data-act="resume"]'),/還沒存檔/,'封面有繼續調查');
await p.click('#tide-root [data-act="resume"]');await p.waitForTimeout(200);
assert.ok(await p.locator('#tide-root [data-save="0"]').count(),'回到存檔畫面');
await p.click('#tide-root [data-save="0"]');await p.waitForTimeout(300);await p.click('#tide-root [data-act="cover"]');await p.waitForTimeout(200);
assert.match(await p.textContent('#tide-root .tide-file'),/調查結束/);
await p.click('#tide-root .tide-replay summary');await p.click('#tide-root [data-file="0"][data-from="05"]');await p.waitForTimeout(500);await unstage();await p.waitForTimeout(300);await unstage();
assert.match(await p.textContent('#tide-root .tide-tools'),/CH05/,'從舊章重新翻開');
assert.deepEqual(errs,[]);
assert.ok(comps>0,'章末同行居民劇場有演');assert.ok(await p.evaluate(()=>Object.values(localStorage).some((v)=>/"ti":\{[^}]*"ghost"/.test(v))),'旅館幽靈ㄊㄧ有遇到、記在 seen.ti');const tideEggs=await p.evaluate(()=>{for(const v of Object.values(localStorage)){try{const s=JSON.parse(v);if(s?.gifts?.eggs)return s.gifts.eggs.filter((g)=>g.egg==='tide').map((g)=>g.character||'random');}catch{}}return [];});assert.ok(tideEggs.includes('random'),'讀完一章送潮汐蛋');assert.ok(tideEggs.includes('MW-025'),'遇到旅館幽靈送 MW-025 的蛋');assert.ok(tideEggs.some((c)=>/^MW-01[0-5]$/.test(c)),'孵化送深海居民的蛋');assert.ok(tideEggs.filter((c)=>c==='random').length<=10,'潮汐蛋一章最多一顆');console.log('潮汐蛋：',tideEggs.join(' '));console.log('潮汐之下試玩：CH01 走了',n,'步，劇場演了',staged,'次，CH01～10 都走得完、孵化、存檔接得上、重整後能補存、能從舊章重玩、章末同行居民演了',comps,'次');
await b.close();})().catch(e=>{console.error(e);process.exit(1);});
