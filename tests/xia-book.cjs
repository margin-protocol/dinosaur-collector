// 夏宅（棲川夏氏 XS，湘 12/19 企劃，12/24 正式服開放）：正式服走一遍，打工照真實時間 → 前導 → 第一章 → 第一次的解說 → 今天家裡 → 派大哥打工 → 今天的三件事提醒他回來了 → 收東西
//   → 晚上首頁跳活動卡 → 叫回家吃飯，羈絆滿 100 送卡 → 隔天換一件事、兩個人一起回來 → 搬家以後在相簿補寫舊公寓的事 → 測試服才有的「直接看」「直接加滿」「換一件」。預覽：SHOT=檔名開頭 W=390
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const ROOT=path.join(__dirname,'..');
const TYPES={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.mp3':'audio/mpeg','.woff2':'font/woff2'};
async function serve(ctx){await ctx.route('http://127.0.0.1:8000/**',r=>{const u=new URL(r.request().url());let f=decodeURIComponent(u.pathname);if(f.endsWith('/'))f+='index.html';const file=path.join(ROOT,f);if(!file.startsWith(ROOT)||!fs.existsSync(file)||fs.statSync(file).isDirectory())return r.fulfill({status:404,body:''});return r.fulfill({status:200,body:fs.readFileSync(file),headers:{'content-type':TYPES[path.extname(file)]||'application/octet-stream'}});});}
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const W=Number(process.env.W||360);
const ctx=await b.newContext({viewport:{width:W,height:780},deviceScaleFactor:Number(process.env.DPR||1),isMobile:true,hasTouch:true,serviceWorkers:'block',timezoneId:'Asia/Taipei'});await serve(ctx);
await ctx.addInitScript(()=>{globalThis.__testGuide=true;localStorage.setItem('siang-collector:hello:v1','done');});
const HOME='http://127.0.0.1:8000/',KEY='siang-collector:v1';
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.clock.install({time:new Date('2026-12-20T10:00:00+08:00')}); // 白天
const shot=async(n,full=true)=>{if(process.env.SHOT)await p.screenshot({path:`${process.env.SHOT}-${n}.png`,fullPage:full});};
const isOpen=()=>p.evaluate(()=>document.getElementById('chapter-epilogue').open);
const closeTheater=async()=>{for(let i=0;i<20&&!(await isOpen());i++)await p.waitForTimeout(100);assert.ok(await isOpen(),'有播劇場');await p.evaluate(()=>document.getElementById('chapter-epilogue').close());await p.waitForTimeout(250);};
// 正式服，認識八位、已經在玩的人：首頁和手記都進得去，封面不提測試服
const edit=(f,...a)=>p.evaluate(`(()=>{const s=JSON.parse(localStorage.getItem('${KEY}'));(${f})(s,${a.map(x=>JSON.stringify(x)).join()});localStorage.setItem('${KEY}',JSON.stringify(s));})()`);
await p.goto(HOME);await p.waitForTimeout(800);
await edit((s)=>{s.seenIntro=true;s.tutorial=null;s.hatched=8;s.energy=50;s.fossils=400;s.eggOffer=null;s.dex=Object.fromEntries(['001','003','005','008','012','016','021','030'].map(no=>[no,{at:'2026-12-01T00:00:00Z'}]));});
await p.evaluate(async k=>{const g=await import('/js/guide.js');const s=JSON.parse(localStorage.getItem(k));g.unlockAll(s);s.guide.seen=Object.keys(g.FEATURES).filter(id=>id!=='xia');localStorage.setItem(k,JSON.stringify(s));},KEY);
await p.reload();await p.waitForTimeout(1200);
assert.equal(await p.evaluate(()=>globalThis.__SIANG_TEST__),undefined);
assert.equal(await p.evaluate(()=>document.getElementById('open-xia').hidden),false,'手記有入口');await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));
assert.ok(await p.locator('#home-xia').isVisible(),'首頁右邊有按鈕');await shot('home-button',false);
assert.equal(await p.locator('.home-event--xia').count(),0,'還沒開始不跳活動卡');
await p.evaluate(()=>document.getElementById('home-xia').click());await p.waitForSelector('.xia-cover');await p.waitForTimeout(200);
assert.match(await p.textContent('#xia-root'),/連飯都吃不起的小孩子/);assert.match(await p.textContent('.xia-cover .xia-note'),/家暴、打架和流血/,'開頭先提醒');assert.equal(await p.locator('.guide-tip[data-tip="xia"]').count(),0,'還沒開始不解說');await shot('cover');
const live=async(where)=>assert.doesNotMatch(await p.textContent('#xia-root'),/測試服|測試中|暫用|之後接|undefined|NaN/,where);await live('封面');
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
// 第一次住進來：小恐龍講一次怎麼玩，按了知道了就不再出現
await p.locator('.guide-tip[data-tip="xia"]').waitFor();assert.match(await p.textContent('.guide-tip[data-tip="xia"]'),/派哥哥出門打工/);await shot('tip',false);
await p.click('.guide-tip[data-tip="xia"] .guide-tip__ok');await p.waitForTimeout(200);assert.equal(await p.locator('.guide-tip[data-tip="xia"]').count(),0);
let txt=await p.textContent('#xia-root');
assert.match(txt,/杜今朝/,'大哥入住');assert.equal(await p.locator('.xia-person').count(),2,'小湘＋大哥，二哥還沒回來');
await shot('home');
const saved=()=>p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('siang-collector:v1'));return{event:s.xia.event,diary:s.xia.diary,daily:s.xia.daily,fund:s.xia.fund,evil:Object.values(s.xia.people).map(v=>v.evil),mark:s.today?.mark,bond:Object.fromEntries(Object.entries(s.xia.people).map(([k,v])=>[k,v.bond])),dex:Object.keys(s.dex).filter(k=>k.startsWith('XS-')),met:s.dex['XS-002']};});
// 今天家裡（湘 12/24）：一天一件，挑一個人去處理；小湘頭上喊的是今天的事。小湘的卡前導看完就進圖鑑
await p.waitForSelector('.xia-today');let sv=await saved();assert.deepEqual(sv.dex,['XS-001'],'小湘的卡進圖鑑');assert.equal(sv.event.date,'2026-12-20');
const cry=await p.evaluate(async(id)=>(await import('/js/xia-events.js')).EVENTS[id].cry,sv.event.id);assert.equal(await p.textContent('.xia-bubble'),cry);
assert.ok(await p.locator('.xia-hand:not([disabled])').count()>=2,'至少兩個人能選');assert.ok(await p.locator('.xia-hand').evaluateAll(n=>n.every(b=>b.offsetHeight>=44&&b.scrollWidth<=b.clientWidth+1)),'按鈕夠大、字沒有被切掉');await shot('today');
await p.click('.xia-hand[data-hand="xiang"], .xia-hand:not([disabled])');await closeTheater();
sv=await saved();assert.ok(sv.event.pick,'記下誰去處理');assert.equal(await p.locator('.xia-today.is-done .xia-page').count(),1,'換成小湘的日記');await shot('today-done');
await p.click('.xia-today .xia-page');await closeTheater();assert.deepEqual((await saved()).diary,sv.diary,'再看一次不會多記');
// 整頁房間＋擺設模式（湘 12/20 選 A＋C）：回家的人站在房間裡；按擺設亮出空位，點空位買
assert.equal(await p.locator('[data-act="homes"]').count(),0,'還沒搬過家，沒得選要展示哪一間');
assert.ok(await p.locator('.xia-room .xia-dweller').count()>=1,'房間裡有人');
await p.click('[data-act="arrange"]');await p.waitForTimeout(200);
assert.ok(await p.locator('.xia-thing.is-empty').count()>=5,'擺設模式亮出空位');await shot('arrange',false);
// 買家具先跳一個視窗（湘 12/25 選 A 米色紙卡）：圖、效果、價錢 → 按了才扣化石 → 變成「獲得」→ 自己選要擺上去還是先收著
const tapThing=(id)=>p.evaluate(i=>document.querySelector(`.xia-thing[data-decor="${i}"],.xia-thing[data-decor-see="${i}"]`).click(),id);
const box=()=>p.evaluate(()=>{const b=document.querySelector('.xia-box');if(!b?.open)return null;const im=b.querySelector('.xia-box__pic img');return{tag:b.querySelector('.xia-box__tag').textContent,name:b.querySelector('h2').textContent,text:b.textContent,pic:im.naturalWidth,btns:[...b.querySelectorAll('.xia-box__btn')].map(x=>[x.textContent,x.disabled,x.offsetHeight>=44]),fits:b.scrollWidth<=b.clientWidth+1&&b.getBoundingClientRect().bottom<=innerHeight};});
const stuff=()=>p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('siang-collector:v1'));return{fossils:s.fossils,decor:Object.keys(s.xia.decor),stowed:s.xia.stowed};});
const had=(await stuff()).fossils;await tapThing('scallion');await p.waitForTimeout(400);let bx=await box();
assert.equal(bx.tag,'還沒買');assert.equal(bx.name,'窗台種的蔥');assert.match(bx.text,/效果小湘打工資金 \+10%/);assert.match(bx.text,/價錢40 化石/);assert.ok(bx.pic>100,'有家具的圖');assert.ok(bx.fits,'視窗放得進手機');assert.deepEqual(bx.btns.map(x=>x[0]),['買下來','先不要']);assert.ok(bx.btns.every(x=>x[2]),'按鈕夠大');await shot('box-ask',false);
await p.click('.xia-box__btn.is-sub');await p.waitForTimeout(150);assert.equal(await box(),null);assert.equal((await stuff()).fossils,had,'先不要：不扣化石');
await tapThing('scallion');await p.click('[data-box="buy"]');await p.waitForTimeout(300);bx=await box();
assert.equal(bx.tag,'獲得');assert.deepEqual(bx.btns.map(x=>x[0]),['擺上去','先收著']);let own=await stuff();assert.deepEqual([own.fossils,own.decor,own.stowed],[had-40,['scallion'],{scallion:'new'}]);await shot('box-got',false);
await p.click('[data-box="keep"]');await p.waitForTimeout(250);assert.equal(await isOpen(),false,'先收著不播那一段');assert.equal(await p.locator('.xia-thing.is-kept[data-decor="scallion"]').count(),1,'擺設模式看得到收著的');await shot('arrange-kept',false);
await tapThing('scallion');await p.waitForTimeout(200);bx=await box();assert.equal(bx.tag,'收著');assert.deepEqual(bx.btns.map(x=>x[0]),['擺上去','先不要']);await p.click('[data-box="place"]');
await closeTheater();await p.waitForTimeout(300);assert.deepEqual((await stuff()).stowed,{});
assert.equal(await p.locator('.xia-thing.is-on[data-decor-see="scallion"]').count(),1,'蔥擺進房間');
await tapThing('scallion');await p.waitForTimeout(200);bx=await box();assert.equal(bx.tag,'擺在家裡');assert.deepEqual(bx.btns.map(x=>x[0]),['收起來','看那一段']);await p.click('[data-box="stow"]');await p.waitForTimeout(250);
assert.equal(await p.locator('.xia-thing.is-on[data-decor-see="scallion"]').count(),0,'收起來房間裡就看不到');assert.equal((await stuff()).stowed.scallion,'away');assert.match(await p.textContent('.xia-owned'),/窗台種的蔥收著/);
await tapThing('scallion');await p.click('[data-box="place"]');await p.waitForTimeout(400);assert.equal(await isOpen(),false,'第二次擺不再播');assert.equal(await p.locator('.xia-thing.is-on[data-decor-see="scallion"]').count(),1);
// 化石不夠：看得到圖和效果，按鈕寫還差多少
await tapThing('table');await p.waitForTimeout(300);own=await stuff();if(own.fossils<300){bx=await box();assert.deepEqual(bx.btns[0].slice(0,2),[`化石還差 ${300-own.fossils}`,true]);}await p.click('[data-box="close"].xia-box__x');await p.waitForTimeout(150);assert.equal(await box(),null);
await p.click('[data-tab="origin"]');await p.click('[data-act="replay-prologue"]');await closeTheater();await p.click('[data-tab="home"]');
await p.click('[data-act="arrange"]');await p.waitForTimeout(200);
assert.equal(await p.locator('.xia-thing.is-empty').count(),0,'離開擺設模式不顯示空位');
// 派大哥去賭場跑腿：照真實時間 180 分鐘；每份工寫得出帶回什麼，今天拿了多少副獎寫在上面
for(const tab of ['home','origin','city','table','album']){await p.click(`[data-tab="${tab}"]`);await live(tab);}
assert.equal(await p.locator('[data-act="reroll"],.xia-peek,[data-fill]').count(),0,'測試服的按鈕不會出現');
await p.click('[data-tab="city"]');await p.click('[data-who="du"]');await shot('city');const jobs=await p.locator('.xia-job').allTextContents();assert.equal(jobs.length,12);
for(const [i,want] of [[0,/180 分鐘.*副獎：化石 \+6/],[1,/180 分鐘.*棲川之蛋碎片 \+1/],[2,/60 分鐘.*棲川之蛋碎片 \+1（有 0 片，滿 3 片換一顆棲川之蛋）/],[3,/化石 \+6/],[4,/化石 \+3/],[5,/討伐徽章 \+2/],[6,/能量 \+15/],[7,/120 分鐘.*能量 \+10/],[8,/討伐徽章 \+2/],[9,/能量 \+15/],[10,/能量 \+5、R 星光糖 \+1/],[11,/能量 \+5/]])assert.match(jobs[i],want);
assert.match(await p.textContent('.xia-panel:has(.xia-who)'),/今天的副獎：化石 0／30・能量 0／90・討伐徽章 0／10・棲川之蛋碎片 0／3・R 星光糖 0／1/);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'沒有左右捲動');
await p.click('[data-job="casino"]');await p.waitForTimeout(250);assert.ok((await saved()).mark.includes('adventure'),'算今天的「冒險」');
assert.equal(await p.locator('[data-who="du"]').count(),0,'大哥出門了');
await p.click('[data-tab="home"]');assert.match(await p.textContent('.xia-people'),/賭場/,'家宅寫大哥在哪');
await p.clock.fastForward('02:55:00');await p.waitForTimeout(1300);assert.equal(await p.locator('[data-act="collect"]').count(),0,'三小時還沒到');
await p.clock.fastForward('06:00');await p.waitForTimeout(1300);
assert.equal(await p.locator('[data-act="collect"]').count(),1,'回來了');
// 首頁「今天的三件事」先提他回來了，點一下就到
await p.evaluate(()=>{location.hash='#home';});await p.waitForTimeout(400);
// 首頁的夏宅按鈕寫出幾個人打工回來（湘 12/27「有個小小的數字之類的不然玩家不知道」）
const xiaBtn=()=>p.evaluate(()=>{const b=document.getElementById('home-xia'),n=document.getElementById('xia-badge');return[n.hidden?'':n.textContent,b.classList.contains('is-back'),b.getAttribute('aria-label')];});
assert.deepEqual(await xiaBtn(),['1',true,'夏宅：1 個人打工回來了']);await shot('home-badge',false);
await p.locator('#today-strip .today-all').click();await p.locator('#today-dialog[open]').waitFor();
const todos=()=>p.locator('#today-dialog .today-item').allTextContents();assert.ok((await todos()).some(t=>/有人打工回來了/.test(t)),(await todos()).join('｜'));await shot('today-list',false);
await p.locator('#today-dialog .today-item',{hasText:'有人打工回來了'}).click();await p.waitForSelector('.xia-back');await p.waitForTimeout(200);
const fund0=await p.evaluate(()=>Number(document.querySelector('.xia-stats dd').textContent));
await p.click('[data-act="collect"]');await closeTheater();assert.deepEqual(await xiaBtn(),['',false,'夏宅'],'收下以後數字就不見');
const fund1=await p.evaluate(()=>Number(document.querySelector('.xia-stats dd').textContent));
assert.ok(fund1>=fund0+50,`賭場跑腿有資金 ${fund0}→${fund1}`);{const d=(await saved()).daily;assert.deepEqual([d.date,d.fossils,d.energy],['2026-12-20',6,0]);}
// 晚上：首頁跳「哥哥們又沒回家吃飯了」
await p.clock.setSystemTime(new Date('2026-12-20T18:30:00+08:00'));
await p.evaluate(()=>{location.hash='#home';});await p.waitForTimeout(400);
await p.evaluate(()=>document.querySelector('[data-view="home"]')&&window.dispatchEvent(new Event('focus')));
await edit((s)=>{s.xia.people.du.bond=96;s.xia.people.du.evil=90;s.kitchen={...(s.kitchen||{}),meals:{'pudding+milk':1}};}); // 差一頓飯就滿 100
await p.reload();await p.waitForTimeout(1500);await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));
assert.equal(await p.locator('.home-event--xia').count(),1,'傍晚有哥哥沒回家 → 活動卡');
assert.match(await p.textContent('.home-event--xia'),/今晚 1／2 人回家/);
await p.evaluate(()=>{const m=document.getElementById('home-events-more');if(!m.hidden&&m.getAttribute('aria-expanded')!=='true')m.click();});await p.locator('.home-event--xia').scrollIntoViewIfNeeded();await shot('evening-card',false);
await p.click('.home-event--xia');await p.waitForSelector('.xia-hero');await p.waitForTimeout(300);
assert.ok(await p.evaluate(()=>document.querySelector('.xia-hero').classList.contains('is-night')),'晚上的家宅');
await p.click('[data-tab="table"]');await p.click('[data-call="du"]');
// 惡值高：第一次叫不回來，再點他也不會坐下；小湘哭哭就回來（湘 12/30）
assert.match(await p.textContent('.xia-call[data-call="du"]'),/他說不回來/);assert.equal(await p.locator('.xia-seat.is-on').count(),0);await shot('sulk');
await p.click('[data-call="du"]');assert.equal(await p.locator('.xia-seat.is-on').count(),0);assert.ok(await p.locator('[data-act="dinner"]').isDisabled());
assert.ok((await p.locator('[data-cry="du"]').boundingBox()).height>=44);await p.click('[data-cry="du"]');await p.waitForSelector('.xia-crypop[open]');await p.waitForFunction(()=>document.querySelector('.xia-crypop__pic').naturalWidth>0);assert.match(await p.textContent('.xia-crypop'),/大哥不要我們了.*哥哥在路上了/s);await p.waitForTimeout(1600);assert.ok(await p.evaluate(()=>{const d=document.querySelector('.xia-crypop'),b=d.querySelector('button').getBoundingClientRect();return b.bottom<=innerHeight&&b.height>=44&&d.scrollHeight<=d.clientHeight+1&&d.scrollWidth<=d.clientWidth+1;}),'哭哭的圖一頁看完');await shot('cry',false);await p.click('.xia-crypop button');assert.equal(await p.locator('.xia-crypop[open]').count(),0);assert.equal(await p.locator('.xia-seat.is-on').count(),1,'哭哭就回來');assert.match(await p.textContent('.xia-sulk'),/哥哥在路上了/);
await p.click('[data-call="du"]');await p.click('[data-call="du"]');assert.equal(await p.locator('.xia-seat.is-on').count(),1,'哭過一次就不用再哭');await shot('table');
// 一起吃飯：晚餐 → 羈絆滿 100，接著演那天的事，卡片進圖鑑，起源可以重看
assert.deepEqual((await saved()).dex,['XS-001']);await p.click('[data-act="dinner"]');await closeTheater();await closeTheater();
assert.match(await p.textContent('#xia-root'),/明天再一起吃飯/);sv=await saved();assert.ok(sv.bond.du>=100);assert.deepEqual(sv.dex,['XS-001','XS-002']);assert.equal(sv.met.from,'xia');assert.ok(sv.mark.includes('care'),'算今天的「照顧」');
await p.click('[data-tab="origin"]');await shot('origin');assert.equal(await p.locator('.xia-stories [data-bond="du"]').count(),1,'可以重看');assert.equal(await p.locator('.xia-peek,[data-fill]').count(),0,'正式服沒有直接看');
await p.click('[data-tab="home"]');assert.match(await p.textContent('.xia-people'),/已進圖鑑/);await shot('home-night');
await p.click('[data-tab="album"]');assert.match(await p.textContent('#xia-root'),/小湘的日記\s*1／80/);await p.click('.xia-day summary');assert.equal(await p.locator('.xia-day .xia-page').count(),1);await shot('diary');
await p.goto(HOME+'#home');await p.reload();await p.waitForTimeout(1200);
assert.equal(await p.locator('.home-event--xia').count(),0,'吃過飯就不跳活動卡');
await p.evaluate(async()=>{const E=await import('/js/eggs.js');const book=E.dexBookOf(E.CHARACTERS['XS-002']);localStorage.setItem('siang-collector:dex-world:v1',`all:${E.dexGroups().find(g=>g.books.some(b=>b.id===book)).id}`);});await p.goto(HOME+'#dex');await p.reload();await p.waitForTimeout(600);
await p.click('[data-dex-no="XS-002"]');await p.locator('#dex-detail[open]').waitFor();await shot('dex',false);
const dexText=await p.textContent('#dex-detail');await p.evaluate(()=>document.getElementById('dex-detail').close());assert.match(dexText,/他在夏宅的羈絆滿了 100，那時候已經回家吃過 1 頓晚餐/);assert.match(dexText,/已經加入收藏，現在普通蛋/);
assert.match(await p.evaluate(()=>[...document.querySelectorAll('#dex-grid [data-dex-no], [data-dex-no]')].map(n=>n.dataset.dexNo).join()),/XS-007/,'還沒拿到的也在圖鑑裡');
// 隔天：換一件沒發生過的事；小湘和大哥一起出門、一起回來，連著演成一場
await p.clock.setSystemTime(new Date('2026-12-21T09:00:00+08:00'));await p.goto(HOME+'#xia');await p.reload();await p.waitForSelector('.xia-today .xia-hand');{const next=(await saved()).event;assert.equal(next.date,'2026-12-21');assert.notEqual(next.id,sv.event.id);}
await p.click('[data-tab="city"]');for(const [who,job] of [['xiang','street'],['du','clinic']]){await p.click(`[data-who="${who}"]`);await p.click(`[data-job="${job}"]`);await p.waitForTimeout(200);}
// 停在首頁等：時間到了數字自己跳出來，講一次誰回來了；點進去直接翻到「家宅」（剛剛停在棲川）
await p.evaluate(()=>{location.hash='#home';});await p.waitForTimeout(300);assert.deepEqual(await xiaBtn(),['',false,'夏宅']);
const heard=()=>p.evaluate(()=>document.getElementById('toast').textContent);await p.clock.fastForward('01:01:00');await p.waitForTimeout(1300);assert.deepEqual(await xiaBtn(),['2',true,'夏宅：2 個人打工回來了']);
for(let i=0;i<40&&!/打工/.test(await heard());i++){await p.clock.fastForward(1000);await p.waitForTimeout(50);}assert.equal(await heard(),'小湘和杜今朝打工回來了！點「夏宅」收下帶回來的東西。');await shot('home-badge-2',false);
await p.click('#home-xia');await p.waitForTimeout(300);assert.equal(await p.getAttribute('[data-tab="home"]','aria-selected'),'true');assert.match(await p.textContent('.xia-back'),/回來了/);await p.click('[data-act="collect"]');
for(let i=0;i<20&&!(await isOpen());i++)await p.waitForTimeout(100);await p.click('#chapter-epilogue [data-a="skip"]');await p.waitForTimeout(200);assert.match(await p.textContent('#chapter-epilogue .epi__end-card'),/《大家回來了》夏宅資金 \+\d+、能量 \+20、R 星光糖 \+1/);await shot('back-end',false);await closeTheater();
assert.equal(await isOpen(),false,'兩個人只演一場');assert.equal(await p.locator('[data-act="collect"]').count(),0);{const d=(await saved()).daily;assert.deepEqual([d.date,d.energy,d.candy],['2026-12-21',20,1]);}
await p.click('[data-tab="city"]');await p.click('[data-who="xiang"]');assert.match((await p.locator('.xia-job').allTextContents())[10],/能量 \+5、R 星光糖（今天拿滿了）/);await shot('city-2');
// 舊家回憶（湘 12/25）：搬家以後舊公寓的事不會再發生，沒寫到的在相簿補寫。背景是舊公寓，寫進日記，羈絆、惡值、資金都不動，補完就收起來
await p.click('[data-tab="album"]');assert.equal(await p.locator('.xia-old').count(),0,'還沒搬家，沒有這一塊');
await edit((s)=>{const at='2026-12-20T02:00:00Z';s.xia.chapter=5;for(const id of ['cheng','xu','you','lin'])s.xia.people[id]={evil:20,bond:0,meals:0,joined:at};s.xia.event={date:'2026-12-21',id:'roach',pick:'du'};s.xia.diary={noise:{du:at,you:at},landlord:{cheng:at}};});
await p.reload();await p.waitForSelector('.xia-hero');await p.click('[data-tab="album"]');assert.match(await p.textContent('.xia-old'),/舊家回憶\s*還有 3 篇/);assert.match(await p.textContent('#xia-root'),/小湘的日記\s*3／80/);
const kept=await saved();await p.click('[data-day="old-landlord"] summary');await p.waitForTimeout(100);assert.equal(await p.locator('[data-recall="landlord"]').count(),2,'只列還沒寫到的人');await shot('old-home');
for(const [id,who,left] of [['landlord','du',2],['landlord','xu',1],['noise','xiang',0]]){
  if(!(await p.locator(`[data-recall="${id}"][data-pick="${who}"]`).isVisible()))await p.click(`[data-day="old-${id}"] summary`);
  await p.click(`[data-recall="${id}"][data-pick="${who}"]`);for(let i=0;i<20&&!(await isOpen());i++)await p.waitForTimeout(100);assert.match(await p.getAttribute('#chapter-epilogue .epi__bg','src'),/bg-room/,'背景是舊公寓');await closeTheater();
  if(left)assert.match(await p.textContent('.xia-old'),new RegExp(`還有 ${left} 篇`));else assert.equal(await p.locator('.xia-old').count(),0,'補完就收起來');}
assert.match(await p.textContent('#xia-root'),/小湘的日記\s*6／80/);{const d=await saved();assert.deepEqual([d.bond,d.fund,d.evil,d.dex,d.event],[kept.bond,kept.fund,kept.evil,kept.dex,kept.event],'補寫不給東西');assert.deepEqual(Object.keys(d.diary.noise).sort(),['du','xiang','you']);}

// 展示哪一間家（湘 12/27「讓他們自己選擇要展示 lv 幾的家」）：點房子的名字跳出照片，住過的都能選；只換樣子，份數照現在住的；重新打開還是那一間
await p.click('[data-tab="home"]');const room=()=>p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('siang-collector:v1'));return{chip:document.querySelector('.xia-chip').textContent,bg:getComputedStyle(document.querySelector('.xia-room')).getPropertyValue('--house').match(/xia\/(.+?)'?\)/)?.[1].replace(/"$/,''),plate:document.querySelector('.xia-stats div:nth-child(2) dd').textContent,show:s.xia.show,here:document.querySelectorAll('.xia-dweller').length};});
const now=await room();assert.deepEqual([now.chip,now.bg,now.show,now.here],['夏氏宅邸・Lv.3','room3/house.webp',0,6]);
const pick=async(lv)=>{await p.click('[data-act="homes"]');await p.waitForTimeout(350);await p.click(`.xia-homes [data-show="${lv}"]`);await p.waitForFunction(n=>document.querySelector('.xia-chip').textContent.endsWith('Lv.'+n),lv);await p.waitForTimeout(150);};
await p.click('[data-act="homes"]');await p.waitForTimeout(400);
const homes=await p.evaluate(()=>{const d=document.querySelector('.xia-homes');return{open:d.open,cards:[...d.querySelectorAll('.xia-home')].map(n=>[n.tagName,n.querySelector('b').textContent,n.querySelector('small').textContent,n.classList.contains('is-on')]),pics:[...d.querySelectorAll('img')].every(i=>i.naturalWidth>=300),big:[...d.querySelectorAll('button')].every(b=>b.offsetHeight>=40&&b.offsetWidth>=40),fits:d.scrollWidth<=d.clientWidth+1&&d.getBoundingClientRect().height<=innerHeight,note:d.textContent};});
assert.ok(homes.open&&homes.pics&&homes.big&&homes.fits,JSON.stringify(homes));assert.deepEqual(homes.cards,[['BUTTON','漏風的公寓','Lv.1',false],['BUTTON','第一個家','Lv.2',false],['BUTTON','夏氏宅邸','Lv.3・現在住',true],['SPAN','・・・','Lv.4・還沒搬',false]]);assert.match(homes.note,/都照現在住的 Lv\.3/);assert.match(homes.note,/翻開第 7 章就搬過去/);await shot('homes',false);
await p.click('.xia-homes .xia-box__x');await p.waitForTimeout(150);assert.deepEqual(await room(),now,'關掉就沒換');
await pick(1);let rm=await room();assert.deepEqual([rm.chip,rm.bg,rm.plate,rm.show,rm.here],['漏風的公寓・Lv.1','house-1.webp',now.plate,1,6],'房間換成舊公寓，今晚幾份不變');await shot('homes-old');
await p.click('.xia-thing[data-decor-see="scallion"]');await closeTheater();assert.match(await p.getAttribute('#chapter-epilogue .epi__bg','src'),/bg-room/,'擺設說的是那間家的那一段');
await p.click('[data-act="arrange"]');await p.waitForTimeout(150);assert.equal(await p.locator('.xia-thing[data-decor="sofa"]').count(),0,'舊公寓沒有沙發的位子');assert.match(await p.textContent('.xia-arrange-hint'),/吊燈、沙發要 Lv\.3 以上的家才擺得下。/);await p.click('[data-act="arrange"]');
await p.reload();await p.waitForSelector('.xia-hero');assert.deepEqual(await room(),rm,'重新打開還是那一間');
await pick(3);assert.deepEqual(await room(),now,'換回現在住的');

// ── 測試服：打工 60 倍速，多了「直接看」「直接加滿」「換一件」；存檔跟正式服分開
await p.goto(HOME+'?test');await p.waitForTimeout(1200);
await p.evaluate(async()=>{const {updateState}=await import('/js/state.js');const x=await import('/js/xia.js');await updateState(s=>{delete s.xia;x.begin(s);});});await p.goto(HOME+'?test#xia');await p.reload();await p.waitForSelector('.xia-today');
assert.equal(await p.locator('[data-act="reroll"]').count(),1);const was=(await saved()).event.id;await p.click('[data-act="reroll"]');await p.waitForTimeout(300);assert.notEqual((await saved()).event.id,was,'換一件');await p.click('[data-tab="origin"]');
// 測試服「直接看」：不用存錢、不用等吃飯就能播，存檔不變
assert.equal(await p.locator('.xia-peek button:is([data-chapter],[data-story],[data-bond],[data-peek-job])').count(),31,'七章＋六段過去＋六段羈絆滿 100＋十二個打工');assert.equal(await p.locator('.xia-more [data-event]').count(),80,'今天家裡的每種結局');
const book=()=>p.evaluate(()=>[...document.querySelectorAll('.xia-stats dd')].map(n=>n.textContent).join());const before=await book();
await p.click('.xia-more summary');
for(const sel of ['[data-peek-job="gym"]','.xia-peek [data-story="lin"]','.xia-peek [data-chapter="7"]','.xia-peek [data-bond="jian"]','.xia-more [data-event="fever"][data-pick="jian"]']){await p.click(sel);await closeTheater();}
assert.equal(await book(),before,'直接看不會動到進度');assert.deepEqual((await saved()).dex,['XS-001'],'直接看不會送卡');
// 羈絆直接加滿：一樣演那天的事，卡片進圖鑑
assert.equal(await p.locator('.xia-stories [data-bond="du"]').count(),0,'還沒滿不能看');
await p.click('[data-fill="du"]');await closeTheater();sv=await saved();assert.equal(sv.bond.du,100);assert.deepEqual(sv.dex,['XS-001','XS-002']);assert.equal(sv.met.from,'xia');
assert.equal(await p.locator('.xia-stories [data-bond="du"]').count(),1,'可以重看');assert.ok(await p.locator('[data-fill="du"]').isDisabled());
assert.deepEqual(errs,[],'沒有錯誤');
console.log('xia-book ok');await b.close();})().catch(e=>{console.error(e);process.exit(1);});
