// 夏宅（棲川夏氏 XS，湘 12/19，測試服骨架）：入口只在測試服 → 前導 → 第一章 → 派大哥打工 → 回來收資金 → 晚上首頁跳活動卡 → 叫回家吃飯
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const ROOT=path.join(__dirname,'..');
const TYPES={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.mp3':'audio/mpeg','.woff2':'font/woff2'};
async function serve(ctx){await ctx.route('http://127.0.0.1:8000/**',r=>{const u=new URL(r.request().url());let f=decodeURIComponent(u.pathname);if(f.endsWith('/'))f+='index.html';const file=path.join(ROOT,f);if(!file.startsWith(ROOT)||!fs.existsSync(file)||fs.statSync(file).isDirectory())return r.fulfill({status:404,body:''});return r.fulfill({status:200,body:fs.readFileSync(file),headers:{'content-type':TYPES[path.extname(file)]||'application/octet-stream'}});});}
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const W=Number(process.env.W||360);
const ctx=await b.newContext({viewport:{width:W,height:780},deviceScaleFactor:Number(process.env.DPR||1),isMobile:true,hasTouch:true,serviceWorkers:'block',timezoneId:'Asia/Taipei'});await serve(ctx);
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.clock.install({time:new Date('2026-12-20T10:00:00+08:00')}); // 白天
const shot=async(n,full=true)=>{if(process.env.SHOT)await p.screenshot({path:`${process.env.SHOT}-${n}.png`,fullPage:full});};
const isOpen=()=>p.evaluate(()=>document.getElementById('chapter-epilogue').open);
const closeTheater=async()=>{for(let i=0;i<20&&!(await isOpen());i++)await p.waitForTimeout(100);assert.ok(await isOpen(),'有播劇場');await p.evaluate(()=>document.getElementById('chapter-epilogue').close());await p.waitForTimeout(250);};
// 正式服看不到
await p.goto('http://127.0.0.1:8000/');await p.waitForTimeout(800);
assert.equal(await p.evaluate(()=>document.getElementById('open-xia').hidden),true,'正式服沒有手記入口');
assert.equal(await p.evaluate(()=>document.getElementById('home-xia').hidden),true,'正式服沒有首頁按鈕');
await p.goto('http://127.0.0.1:8000/?test');await p.waitForTimeout(1200);
if(await p.isVisible('#intro-ok'))await p.click('#intro-ok');await p.locator('#intro').waitFor({state:'hidden'});
assert.equal(await p.evaluate(()=>document.getElementById('open-xia').hidden),false,'測試服有手記入口');
assert.equal(await p.locator('.home-event--xia').count(),0,'還沒開始不跳活動卡');
await p.evaluate(()=>document.getElementById('home-xia').click());await p.waitForTimeout(300);
assert.match(await p.textContent('#xia-root'),/連飯都吃不起的小孩子/);await shot('cover');
await p.click('[data-act="prologue"]');await p.waitForTimeout(300);
assert.ok(await isOpen(),'先播前導');
// 前導 A 名片登場＋C 反差收尾（湘 12/19）：名片卡、左上名牌、台詞置中、結尾轉暖七個小孩
const goStep=async(n)=>{for(let i=0;i<200;i++){const st=await p.evaluate(()=>{const s=document.querySelector('.epi__stage');return [Number(s.dataset.step),s.dataset.tone,document.querySelector('.epi__chip').textContent];});if(typeof n==='number'?st[0]>=n:n(st))break;await p.evaluate(()=>document.querySelector('.epi__stage').click());await p.waitForTimeout(30);}};
const stepInfo=()=>p.evaluate(()=>{const s=document.querySelector('.epi__stage');return{step:Number(s.dataset.step),card:s.dataset.card,kind:s.dataset.kind,skin:s.dataset.skin,plate:s.classList.contains('has-plate'),quote:s.classList.contains('is-quote'),tone:s.dataset.tone,sil:s.classList.contains('is-sil'),pre:document.querySelector('.epi__card-pre').textContent};});
let info=await stepInfo();assert.equal(info.skin,'xia-pro');assert.equal(info.kind,'card');
const SHOTS=[[1,'pro-city'],[5,'pro-chair'],[6,'pro-sil'],[7,'pro-lit'],[(st)=>st[2]==='第一席｜杜今朝'&&st[0]>=11,'pro-quote'],[(st)=>st[2]==='第七席｜夏湘'&&st[0]%6===1,'pro-xiang'],[(st)=>st[2]==='聞氏家主｜聞止水','pro-wen'],[(st)=>st[1]==='cold','pro-cold'],[(st)=>st[1]==='warm','pro-warm'],[(st)=>st[2]==='回家','pro-home']];
for(const [n,name] of SHOTS){await goStep(n);await p.waitForTimeout(2800);info=await stepInfo();
  if(name==='pro-city')assert.ok(info.quote,'開場字置中');
  if(name==='pro-sil'){assert.ok(info.sil&&info.plate,'剪影＋直排名字');}
  if(name==='pro-lit'){assert.ok(!info.sil&&info.plate,'亮燈、名字還在');}
  if(name==='pro-quote'){assert.ok(info.quote&&!info.plate,'台詞置中、沒名牌');}
  if(name==='pro-cold')assert.equal(await p.evaluate(async()=>(await import('/js/theater-music.js')).musicDebug().want),'xiaPro','前半弦樂');
  if(name==='pro-warm'){assert.equal(await p.evaluate(async()=>(await import('/js/theater-music.js')).musicDebug().want),'xiaHome','轉暖換旋轉木馬');assert.equal(info.tone,'warm');assert.equal(await p.locator('.epi__actor[class*="is-k"]').count(),7,'七個小孩');}
  if(process.env.SHOT){await p.waitForTimeout(600);await (await p.$('.epi__stage')).screenshot({path:`${process.env.SHOT}-${name}.png`});}}
assert.ok(await p.evaluate(()=>document.fonts.check('40px "Xia Brush"','杜今朝')),'毛筆字有載到');
await closeTheater(); // 前導 → 第一章
await closeTheater();
let txt=await p.textContent('#xia-root');
assert.match(txt,/杜今朝/,'大哥入住');assert.equal(await p.locator('.xia-person').count(),2,'小湘＋大哥，二哥還沒回來');
await shot('home');
// 整頁房間＋擺設模式（湘 12/20 選 A＋C）：回家的人站在房間裡；按擺設亮出空位，點空位買
assert.ok(await p.locator('.xia-room .xia-dweller').count()>=1,'房間裡有人');
await p.click('[data-act="arrange"]');await p.waitForTimeout(200);
assert.ok(await p.locator('.xia-thing.is-empty').count()>=5,'擺設模式亮出空位');await shot('arrange',false);
await p.evaluate(()=>document.querySelector('.xia-thing.is-empty[data-decor="scallion"]').click());
await closeTheater();await p.waitForTimeout(300);
assert.equal(await p.locator('.xia-thing.is-on[data-decor-see="scallion"]').count(),1,'買了的蔥擺進房間');
await p.click('[data-tab="origin"]');await p.click('[data-act="replay-prologue"]');await closeTheater();await p.click('[data-tab="home"]');
await p.click('[data-act="arrange"]');await p.waitForTimeout(200);
assert.equal(await p.locator('.xia-thing.is-empty').count(),0,'離開擺設模式不顯示空位');
// 派大哥去賭場跑腿（測試服 60 倍速：180 分鐘＝3 分鐘）
await p.click('[data-tab="city"]');await p.click('[data-who="du"]');await shot('city');
await p.click('[data-job="casino"]');await p.waitForTimeout(250);
assert.equal(await p.locator('[data-who="du"]').count(),0,'大哥出門了');
await p.click('[data-tab="home"]');assert.match(await p.textContent('.xia-people'),/賭場/,'家宅寫大哥在哪');
await p.clock.fastForward('04:00');await p.waitForTimeout(1300);
assert.equal(await p.locator('[data-act="collect"]').count(),1,'回來了');
const fund0=await p.evaluate(()=>Number(document.querySelector('.xia-stats dd').textContent));
await p.click('[data-act="collect"]');await closeTheater();
const fund1=await p.evaluate(()=>Number(document.querySelector('.xia-stats dd').textContent));
assert.ok(fund1>=fund0+50,`賭場跑腿有資金 ${fund0}→${fund1}`);
// 晚上：首頁跳「哥哥們又沒回家吃飯了」
await p.clock.setSystemTime(new Date('2026-12-20T18:30:00+08:00'));
await p.evaluate(()=>{location.hash='#home';});await p.waitForTimeout(400);
await p.evaluate(()=>document.querySelector('[data-view="home"]')&&window.dispatchEvent(new Event('focus')));
await p.reload();await p.waitForTimeout(1500);
assert.equal(await p.locator('.home-event--xia').count(),1,'傍晚有哥哥沒回家 → 活動卡');
assert.match(await p.textContent('.home-event--xia'),/今晚 1／2 人回家/);
await p.evaluate(()=>{const m=document.getElementById('home-events-more');if(!m.hidden&&m.getAttribute('aria-expanded')!=='true')m.click();});await p.locator('.home-event--xia').scrollIntoViewIfNeeded();await shot('evening-card',false);
await p.click('.home-event--xia');await p.waitForTimeout(300);
assert.ok(await p.evaluate(()=>document.querySelector('.xia-hero').classList.contains('is-night')),'晚上的家宅');
await p.click('[data-tab="table"]');await p.click('[data-call="du"]');await shot('table');
await p.click('[data-act="dinner"]');await closeTheater();
assert.match(await p.textContent('#xia-root'),/明天再一起吃飯/);
await p.click('[data-tab="origin"]');await shot('origin');
// 測試服「直接看」：不用存錢、不用等吃飯就能播，存檔不變
assert.equal(await p.locator('.xia-peek button').count(),21,'七章＋六段過去＋八個打工');
const book=()=>p.evaluate(()=>[...document.querySelectorAll('.xia-stats dd')].map(n=>n.textContent).join());const before=await book();
for(const sel of ['[data-peek-job="gym"]','.xia-peek [data-story="lin"]','.xia-peek [data-chapter="7"]']){await p.click(sel);await closeTheater();}
assert.equal(await book(),before,'直接看不會動到進度');
await p.click('[data-tab="home"]');await shot('home-night');
await p.goto('http://127.0.0.1:8000/?test#home');await p.waitForTimeout(1200);
assert.equal(await p.locator('.home-event--xia').count(),0,'吃過飯就不跳活動卡');
assert.deepEqual(errs,[],'沒有錯誤');
console.log('xia-book ok');await b.close();})().catch(e=>{console.error(e);process.exit(1);});
