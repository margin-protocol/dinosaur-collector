// Phase II 稽核（12/23）修好的 17 個錯，畫面的部分：調皮的蛋、數獨跨午夜、冬日信物、選隊速度、冒險卷退化石、夏宅空位、潮汐先問再開新調查
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const URL='http://127.0.0.1:8000/',KEY='siang-collector:v1';
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const errs=[];const shot=async(p,n)=>{if(process.env.SHOT)await p.screenshot({path:`${process.env.SHOT}/${n}.png`});};
// 開一份新遊戲，用 edit 改存檔後重開（local＝另外要寫的 localStorage）；at＝遊戲裡的時間（之後可以用 __jump 往後跳）
async function game({edit,arg,local={},test=false,width=390,at=0}={}){
  const ctx=await b.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block',timezoneId:'Asia/Taipei',reducedMotion:'reduce'});
  await ctx.addInitScript((at)=>{const D=Date;let off=Number(sessionStorage.getItem('jump')||(at?at-D.now():0));sessionStorage.setItem('jump',off);const now=()=>D.now()+off;globalThis.__jump=(t)=>{off=t-D.now();sessionStorage.setItem('jump',off);};globalThis.Date=new Proxy(D,{construct:(T,a,N)=>Reflect.construct(T,a.length?a:[now()],N),get:(T,k)=>k==='now'?now:Reflect.get(T,k)});},at);
  const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));const url=URL+(test?'?test':'');const key=KEY;
  await p.goto(url);if(await p.isVisible('#intro-ok'))await p.click('#intro-ok');await p.locator('#intro').waitFor({state:'hidden'});
  if(edit){const s=JSON.parse(await p.evaluate(k=>localStorage.getItem(k),key));edit(s,arg);await p.evaluate(all=>{for(const [k,v] of Object.entries(all))localStorage.setItem(k,v);},{...local,[key]:JSON.stringify(s)});await p.reload();if(await p.isVisible('#intro-ok'))await p.click('#intro-ok');}
  await p.waitForTimeout(500);
  return {p,read:()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key),done:()=>ctx.close()};
}

// 13 調皮的蛋：有能量時慢慢點五下，不花能量、溫度 +20、要求完成
{const {p,read,done}=await game({edit:s=>{s.hatched=5;s.energy=300;s.tutorial=null;s.eggOffer=null;s.dex={'001':{at:'x'}};s.egg={...s.egg,id:'ordinary',warmth:60,naughty:true,asks:[],since:'2026-12-23T00:00:00.000Z'};}});
await p.evaluate(()=>document.getElementById('tab-incubate')?.click());await p.waitForTimeout(400);
const before=await read();const tap=()=>p.evaluate(()=>document.querySelector('.egg-hit').click());
await tap();await p.waitForTimeout(500);assert.match(await p.textContent('#egg-request-text'),/1 \/ 5/);
for(let i=0;i<4;i++){await tap();await p.waitForTimeout(500);}
const after=await read();assert.equal(after.energy,before.energy,'摸蛋不花能量');assert.equal(after.egg.warmth,80,'溫度 +20');assert.deepEqual(after.egg.asks,[1]);
await done();}

// 12 數獨：23:58 打開、過了午夜繼續填，同一盤還在；關掉再開才是新的一天
{const {p,read,done}=await game({at:Date.parse('2026-12-23T23:58:00+08:00'),edit:s=>{s.hatched=3;s.dex={'001':{at:'x'}};}});
await p.evaluate(()=>document.getElementById('open-sudoku').click());await p.locator('#sudoku-dialog[open]').waitFor();await p.waitForTimeout(300);
const fill=async()=>{await p.evaluate(()=>[...document.querySelectorAll('.sdk-cell')].find(c=>!c.textContent.trim()).click());await p.evaluate(()=>document.querySelector('.sdk-key:not(:disabled)').click());await p.waitForTimeout(250);};
await fill();const one=(await read()).sudoku;await p.evaluate(()=>__jump(Date.parse('2026-12-24T00:01:00+08:00')));await fill();const two=(await read()).sudoku;
assert.equal(two.date,'2026-12-23');const filled=g=>[...g].filter(c=>c!=='0').length;assert.equal(two.play.easy1.seed,one.play.easy1.seed,'還是同一題');assert.equal(filled(two.play.easy1.g),filled(one.play.easy1.g)+1);
await p.evaluate(()=>document.getElementById('close-sudoku').click());await p.waitForTimeout(400);await p.evaluate(()=>document.getElementById('open-sudoku').click());await p.waitForTimeout(400);
const next=(await read()).sudoku;assert.equal(next.date,'2026-12-24','關掉再開換今天的');assert.notEqual(next.play.easy1.seed,one.play.easy1.seed);await done();}

// 07、08 冬日信物：看得到自己的故事，不會跳出墨痕的劇場；沒有的按鈕不顯示
{const ks=['wt-001','wt-002','wt-003','wt-004'];const {p,done}=await game({arg:ks,edit:(s,ks)=>{const team=['001','002','003'];s.hatched=30;s.dex=Object.fromEntries(team.map(n=>[n,{at:'x',dup:5}]));s.affection=Object.fromEntries(team.map(n=>[n,{pts:150}]));s.battle={stages:{},train:{'001':10,'002':10,'003':10}};s.clock={offset:0,seen:Date.now()};
  s.events={nl:{stages:Object.fromEntries(['nl-01','nl-02','nl-03','nl-04','nl-05'].map(id=>[id,{clears:1,stars:3,best:1500}])),keepsakes:Object.fromEntries(ks.map(k=>[k,'2026-12-22T00:00:00.000Z'])),keepsakeMiss:5,story:{'nl-01:before':'x','nl-01:after':'x'}}};},local:{'siang-collector:battle-tab:v1':'event'}});
const open=async()=>{await p.evaluate(()=>document.getElementById('open-battle').click());await p.waitForTimeout(500);};await open();
const box=p.locator('.event-hub[data-event="nl"] .event-keepsakes');await box.locator('[data-keepsake="wt-001"]').click();await p.waitForTimeout(200);
assert.match(await box.locator('.ks-scroll').textContent(),/離開不代表不曾熱愛/);assert.equal(await box.locator('.epilogue-cta').count(),0,'沒有冬日劇場就不放按鈕');
await p.evaluate(()=>document.querySelector('.event-hub [data-event-stage="nl-01"]').click());await p.waitForTimeout(300);await p.evaluate(()=>document.getElementById('chapter-epilogue').close());
for(const no of ['001','002','003'])await p.click(`#battle-siangs [data-siang="${no}"]`);await p.click('#battle-go');await p.waitForTimeout(400);
await p.evaluate(k=>{const s=JSON.parse(localStorage.getItem(k));for(const a of s.battle.active)a.until=new Date(Date.now()-1000).toISOString();localStorage.setItem(k,JSON.stringify(s));},KEY);await p.reload();await p.waitForTimeout(400);await open();
await p.click('#battle-active .btn');await p.waitForTimeout(600);await p.evaluate(()=>document.getElementById('battle-result').close());await p.waitForTimeout(900);
const rv=p.locator('#keepsake-reveal[open]');assert.equal(await rv.count(),1,'收齊演出');assert.match(await rv.textContent(),/五 件 收 齊/);await shot(p,'nl-reveal');
await rv.locator('.ks-reveal__go').click();await p.waitForTimeout(300);assert.match(await rv.textContent(),/今年換你收禮物/,'故事在卡上翻開');await shot(p,'nl-story');
const fits=await rv.locator('.ks-reveal__go').evaluate(e=>{const r=e.getBoundingClientRect();return r.bottom<=innerHeight&&r.top>=0;});assert.ok(fits,'收好按得到');
await rv.locator('.ks-reveal__go').click();await p.waitForTimeout(300);assert.equal(await p.locator('#keepsake-reveal[open]').count(),0);assert.equal(await p.locator('#chapter-epilogue[open]').count(),0,'不會跳墨痕劇場');
assert.equal(await p.locator('.event-hub[data-event="nl"] .event-keepsakes__all').count(),0,'冬日沒有收齊劇情，不放按鈕');await done();}

// 冬日系列糖（湘 12/23：上限 15 → 30）：換滿 15 顆的人還能再換
{const {p,read,done}=await game({width:360,edit:s=>{s.hatched=30;s.dex=Object.fromEntries(['001','002','003'].map(n=>[n,{at:'x'}]));s.events={nl:{stages:{},tokens:100,shop:{candy:15}}};s.side={...s.side,candy:{noel:15}};},local:{'siang-collector:battle-tab:v1':'event'}});
await p.evaluate(()=>document.getElementById('open-battle').click());await p.waitForTimeout(500);await p.locator('.event-hub[data-event="nl"] .event-banner__shop').click();await p.waitForTimeout(200);
const row=p.locator('.event-shop__item',{hasText:'冬日系列糖'});assert.match(await row.textContent(),/已換 15 \/ 30/);await row.locator('button').click();await p.waitForTimeout(400);
assert.match(await row.textContent(),/已換 16 \/ 30/);const s=await read();assert.equal(s.side.candy.noel,16);assert.equal(s.events.nl.tokens,60);await shot(p,'nl-candy');await done();}

// 01 選隊：250 位、手機慢 4 倍，換一位不會停住
{const {p,done}=await game({edit:s=>{s.hatched=300;s.tutorial=null;s.want=1;}});
await p.evaluate(async k=>{const {CHARACTERS}=await import('/js/eggs.js');const s=JSON.parse(localStorage.getItem(k));const nos=Object.keys(CHARACTERS).slice(0,250);s.dex=Object.fromEntries(nos.map((n,i)=>[n,{at:'2026-12-01T00:00:00Z',dup:i%6}]));s.affection=Object.fromEntries(nos.map((n,i)=>[n,{pts:i%3?160:60}]));localStorage.setItem(k,JSON.stringify(s));},KEY);await p.reload();await p.waitForTimeout(800);
await p.evaluate(()=>document.getElementById('open-battle').click());await p.waitForTimeout(500);await p.evaluate(()=>document.querySelector('.battle-stage-card:not(:disabled)').click());await p.locator('#battle-siangs [data-siang]').first().waitFor();await p.waitForTimeout(300);
await p.evaluate(()=>document.getElementById('chapter-epilogue')?.close());const cdp=await p.context().newCDPSession(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
const ms=await p.evaluate(()=>{const out=[];for(let i=0;i<6;i++){const el=document.querySelectorAll('#battle-siangs [data-siang]')[i%3];const t=performance.now();el.click();out.push(performance.now()-t);}return out.sort((a,b)=>a-b);});
console.log('選隊點一下（慢 4 倍）',ms.map(x=>Math.round(x)).join('、'),'ms');assert.ok(ms[2]<900,`點一下 ${ms[2]}ms`);await done();}

// 04 冒險卷：開著遊戲跨到 1/1，切回來就退化石；重開不會再退
{const {p,read,done}=await game({at:Date.parse('2026-12-31T22:00:00+08:00'),edit:s=>{s.hatched=3;s.fossils=5;s.dex={'001':{at:'x'}};s.dice={pages:{},runs:1,team:[],extra:2,supply:['charm']};}});
assert.equal((await read()).fossils,5,'12/31 還能用');await p.evaluate(()=>__jump(Date.parse('2027-01-01T00:05:00+08:00')));await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
// 跨到 1/1 有新東西開放，頁面會自己重新整理，慢的機器要等它重開才退得到
await p.waitForFunction(k=>globalThis.__siangBooted&&JSON.parse(localStorage.getItem(k)).fossils!==5,KEY,{timeout:20000});
let s=await read();assert.equal(s.fossils,165);assert.ok(!s.dice.extra&&!s.dice.supply);await p.reload();await p.waitForTimeout(500);s=await read();assert.equal(s.fossils,165,'只退一次');await done();}

// 06 夏宅：360 寬、每個家宅階段，每個空位點正中都點得到
{const {p,done}=await game({test:true,width:360});await p.evaluate(async k=>{const X=await import('/js/xia-data.js');globalThis.__levels=[...new Set(X.CHAPTERS.map((c,i)=>c.house))].map(h=>X.CHAPTERS.findLastIndex(c=>c.house===h)+1);},KEY);const levels=await p.evaluate(()=>__levels);let checked=0;assert.ok(levels.length>=4);
for(const ch of levels){await p.evaluate(async([k,ch])=>{const {PEOPLE}=await import('/js/xia-data.js');const s=JSON.parse(localStorage.getItem(k));s.fossils=9999;s.xia={chapter:ch,fund:100,people:Object.fromEntries(Object.keys(PEOPLE).map(id=>[id,{evil:0,bond:0,meals:0,joined:'2026-12-20T00:00:00Z'}])),decor:ch>1?{table:'x'}:{}};localStorage.setItem(k,JSON.stringify(s));},[KEY,ch]);
  await p.reload();await p.waitForTimeout(700);await p.evaluate(()=>document.getElementById('open-xia').click());await p.waitForTimeout(500);await p.evaluate(()=>document.getElementById('chapter-epilogue')?.close());await p.click('#xia-root [data-act="arrange"]');await p.waitForTimeout(300);await shot(p,`xia-${ch}`);
  const bad=await p.evaluate(()=>[...document.querySelectorAll('.xia-thing.is-empty')].filter(t=>{t.scrollIntoView({block:'center'});const r=t.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('.xia-thing')!==t;}).map(t=>t.textContent.trim()));
  checked+=await p.locator('.xia-thing.is-empty').count();assert.deepEqual(bad,[],`第 ${ch} 章的空位被擋住`);}
// 玩家 12/28：Lv.4 百合收著，點下去一直是鞋櫃。整排收著的名牌（底座擺好、其他全收著）都要點得到，底座的視窗也能直接擺
for(const [ch,lv] of levels.map((c,i)=>[c,i+1])){await p.evaluate(async([k,ch,lv])=>{const X=await import('/js/xia-data.js');const s=JSON.parse(localStorage.getItem(k));const base=new Set(['table',...Object.values(X.ROOM_LAYERS[lv].needs||{})]);const ids=X.DECOR_ORDER.filter(i=>(X.DECOR[i].house||1)<=lv);s.xia.chapter=ch;s.xia.decor=Object.fromEntries(ids.map(i=>[i,'x']));s.xia.stowed=Object.fromEntries(ids.filter(i=>!base.has(i)).map(i=>[i,'away']));localStorage.setItem(k,JSON.stringify(s));},[KEY,ch,lv]);
  await p.reload();await p.waitForTimeout(700);await p.evaluate(()=>document.getElementById('open-xia').click());await p.waitForTimeout(500);if(!await p.locator('.xia-hero.is-arrange').count())await p.click('#xia-root [data-act="arrange"]');await p.waitForTimeout(200);
  const bad=await p.evaluate(()=>[...document.querySelectorAll('.xia-thing.is-kept')].filter(t=>{t.scrollIntoView({block:'center'});const r=t.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('.xia-thing')!==t;}).map(t=>t.textContent.trim()));
  assert.ok(await p.locator('.xia-thing.is-kept').count()>=10);assert.deepEqual(bad,[],`第 ${ch} 章收著的點不到`);}
const boxName=()=>p.evaluate(()=>document.querySelector('.xia-box[open] h2')?.textContent);
await p.evaluate(()=>{const r=document.querySelector('.xia-thing[data-decor="lily"]').getBoundingClientRect();document.querySelector('[data-decor-see="shoes"]').dispatchEvent(new MouseEvent('click',{bubbles:true,detail:1,clientX:r.right+4,clientY:r.y+r.height/2}));});assert.equal(await boxName(),'一瓶百合','手指落在名牌旁邊算點名牌');await p.click('.xia-box__x');
await p.evaluate(()=>document.querySelector('[data-decor-see="shoes"]').click());assert.equal(await boxName(),'門口鞋櫃');await shot(p,'xia-tops');await p.click('[data-top="lily"]');assert.equal(await boxName(),'一瓶百合');await p.click('[data-box="place"]');await p.waitForTimeout(300);assert.equal(await p.locator('.is-layer[data-decor-see="lily"]').count(),1,'從鞋櫃的視窗擺得上百合');
assert.ok(checked>20,`只檢查到 ${checked} 個空位`);await p.click('#xia-root [data-act="arrange"]');assert.equal(await p.locator('.xia-hero.is-arrange').count(),0,'「擺好了」還按得到');await done();}

// 03 潮汐：還有沒存檔的調查，開新的或讀調查檔都先問；選繼續就回到原本那份
{const {p,read,done}=await game({test:true,width:360});await p.evaluate(async k=>{const T=await import('/js/tide.js');const D=await import('/js/tide-data.js');const s=JSON.parse(localStorage.getItem(k));const t=T.ensureTide(s);const mk=(at,n)=>T.newRun({prof:D.PROF_ORDER[n],team:[],slot:0},at);
  const f=mk(1000,1);T.startChapter(f,await D.loadChapter('01'));f.wait={kind:'end'};const out=T.finishChapter(f);T.saveFile(s,0,out.snap,out.done);s.tide.run=mk(2000,0);T.startChapter(s.tide.run,await D.loadChapter('01'));localStorage.setItem(k,JSON.stringify(s));localStorage.setItem('siang-collector:tide-theater:v1','off');},KEY);
await p.reload();await p.waitForTimeout(700);await p.evaluate(()=>document.getElementById('open-tide').click());await p.waitForTimeout(400);
await p.click('#tide-root [data-act="new"]');await p.waitForTimeout(200);assert.match(await p.textContent('#tide-root'),/還有一份調查沒有存檔/);await shot(p,'tide-ask');
await p.click('#tide-root [data-act="resume"]');await p.waitForTimeout(400);assert.equal((await read()).tide.run.start,2000);assert.ok(await p.locator('#tide-root .tide-feed').count(),'回到原本的調查');
await p.click('#tide-root [data-act="cover"]');await p.waitForTimeout(200);await p.locator('#tide-root [data-file="0"]').first().click();await p.waitForTimeout(300);assert.equal((await read()).tide.run.start,2000,'還沒答應以前不動');
await p.click('#tide-root [data-act="ask-go"]');await p.waitForTimeout(900);assert.equal((await read()).tide.run.start,1000,'答應了才翻開調查檔');
await p.click('#tide-root [data-act="cover"]');await p.waitForTimeout(200);await p.click('#tide-root [data-act="new"]');await p.click('#tide-root [data-act="ask-go"]');await p.waitForTimeout(300);assert.ok(await p.locator('#tide-root [data-prof]').count(),'答應後到選職業');await done();}

assert.deepEqual(errs,[]);console.log('ok audit-p1p2 畫面');await b.close();})().catch(e=>{console.error(e);process.exit(1);});
