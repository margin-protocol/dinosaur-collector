// Phase II 稽核（12/23）的 17 個小錯，畫面的部分：取得方式、認不得的蛋、壞掉的存檔、轉盤、按鈕大小、第八頁成功率、權衡文字、證詞簿、夏宅
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const URL='http://127.0.0.1:8000/',KEY='siang-collector:v1';
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const errs=[];const shot=async(p,n,sel)=>{if(!process.env.SHOT)return;const path=`${process.env.SHOT}/${n}.png`;await (sel?p.locator(sel).first().screenshot({path}):p.screenshot({path}));};
// 量「按得到」的範圍（含透明外框）：從中心往四邊掃，看點下去是不是它
const hitBox=()=>{globalThis.__hit=el=>{el.scrollIntoView({block:'center'});const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;const at=(a,c)=>{const e=document.elementFromPoint(a,c);return Boolean(e&&(e===el||el.contains(e)));};const go=(dx,dy)=>{let n=0;while(n<200&&at(x+dx*(n+.25),y+dy*(n+.25)))n+=.25;return n;};return [go(-1,0)+go(1,0),go(0,-1)+go(0,1)];};};
async function phone({local={},first=false,width=360,at=0}={}){
  const ctx=await b.newContext({viewport:{width,height:740},isMobile:true,hasTouch:true,serviceWorkers:'block',timezoneId:'Asia/Taipei',locale:'zh-TW',reducedMotion:'reduce',acceptDownloads:true});
  await ctx.addInitScript(({at,first,local})=>{if(first)globalThis.__testFirstRun=true;if(at){const D=Date,off=at-D.now(),now=()=>D.now()+off;globalThis.Date=new Proxy(D,{construct:(T,a,N)=>Reflect.construct(T,a.length?a:[now()],N),get:(T,k)=>k==='now'?now:Reflect.get(T,k)});}
    if(sessionStorage.getItem('seed'))return;sessionStorage.setItem('seed','1');for(const [k,v] of Object.entries(local))localStorage.setItem(k,v);},{at,first,local});
  await ctx.addInitScript(hitBox);
  const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
  return {p,read:()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),KEY),done:()=>ctx.close()};
}
const enter=async(p,test=false)=>{await p.goto(URL+(test?'?test':''));if(await p.isVisible('#intro-ok'))await p.click('#intro-ok');await p.locator('#intro').waitFor({state:'hidden'});await p.waitForTimeout(400);};
const save=(s)=>({[KEY]:JSON.stringify({seenIntro:true,energy:500,fossils:0,hatched:9,egg:{id:'ordinary',warmth:0,since:'2026-12-23T00:00:00.000Z'},dex:{'001':{at:'2026-12-01'}},tutorial:{version:1,status:'done'},...s})});
const closeAll=p=>p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));

// 30 取得方式：每一位都寫得出來，活動結束的寫清楚結束了
{const {p,done}=await phone({local:save({})});await enter(p);
const how=await p.evaluate(async()=>{const {CHARACTERS}=await import('/js/eggs.js');const grid=document.getElementById('dex-grid'),out={};for(const no of Object.keys(CHARACTERS)){const i=document.createElement('i');i.dataset.dexNo=no;grid.append(i);i.click();out[no]=document.getElementById('dex-detail-how').textContent;document.getElementById('dex-detail').close();i.remove();}return out;});
assert.deepEqual(Object.entries(how).filter(([,t])=>/特殊方式取得|undefined|NaN/.test(t)),[]);assert.ok(Object.keys(how).length>240);
for(const no of ['118','130','131','132','133','CH-019','MO-009','MO-010','MO-011'])assert.match(how[no],/活動已結束/,`${no} ${how[no]}`);
assert.match(how['118'],/島嶼不歸檔/);assert.match(how['130'],/本日壽星，依法不得上班.*12\/16～12\/19/);assert.match(how['CH-019'],/12\/3～12\/7/);assert.match(how['142'],/第五章「沒有下班的國度」/);assert.doesNotMatch(how['119'],/結束/);await done();}

// 31 主架上是認不得的蛋：打得開、當普通蛋看、蛋的 id 不動，餵滿照樣孵得出來
{const {p,read,done}=await phone({local:save({egg:{id:'space-egg',warmth:40,since:'2026-12-23T00:00:00.000Z'},cradle:{slots:2},shelf:[{id:'wish',warmth:10,since:'2026-12-22T00:00:00.000Z'}]})});await enter(p);
for(const v of ['home','incubate','wish','explore','dex'])await p.evaluate(v=>{location.hash=v;},v);
await p.evaluate(()=>{location.hash='incubate';});await p.waitForTimeout(300);assert.match(await p.textContent('#egg-name'),/普通蛋/);assert.equal((await read()).egg.id,'space-egg','存檔裡還是原本那顆');
await p.click('#feed-all');await p.waitForTimeout(900);assert.equal((await read()).egg.warmth,150,'跟普通蛋一樣 150 就滿');
await p.click('#cultivate');await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).hatched===10,KEY,{timeout:20000});assert.equal((await read()).egg.id,'wish','孵完接著孵架上的蛋');await done();}

// 32 存檔壞掉：信上說舊的還在，讀不懂就下載，讀得懂就直接接回來
{const bad='{"seenIntro":true,"dex":{"001":{"at":"2026-11-0';let g=await phone({first:true,local:{[KEY]:bad}});await g.p.goto(URL);await g.p.locator('#intro[open]').waitFor();
assert.match(await g.p.textContent('#intro-moved'),/還留著一份舊存檔/);await shot(g.p,'lost-letter');await g.p.click('#intro-have');assert.match(await g.p.textContent('#intro-lost-text'),/讀不出來/);await shot(g.p,'lost-bad');
const [file]=await Promise.all([g.p.waitForEvent('download'),g.p.click('#intro-lost-go')]);assert.equal(JSON.parse(fs.readFileSync(await file.path(),'utf8')).keys[KEY],bad);await g.p.waitForFunction(()=>/下載好了/.test(document.getElementById('intro-restore-status').textContent));await g.done();
g=await phone({first:true,local:{[`${KEY}:unreadable`]:JSON.stringify({seenIntro:true,hatched:7,dex:{'001':{at:'2026-11-01'},'002':{at:'2026-11-02'}}})}});await g.p.goto(URL);await g.p.locator('#intro[open]').waitFor();await g.p.click('#intro-have');
assert.match(await g.p.textContent('#intro-lost-text'),/圖鑑 2 位/);await shot(g.p,'lost-ok');await g.p.click('#intro-lost-go');await g.p.waitForFunction(k=>globalThis.__siangBooted&&Object.keys(JSON.parse(localStorage.getItem(k)||'{}').dex||{}).length===2,KEY);
await g.p.waitForTimeout(500);assert.equal(await g.p.locator('#intro[open]').count(),0,'接回來就不用再收信');await g.done();
g=await phone({first:true});await g.p.goto(URL);await g.p.locator('#intro[open]').waitFor();assert.equal(await g.p.isVisible('#intro-moved'),false,'沒有舊存檔就跟平常一樣');await g.p.click('#intro-have');assert.equal(await g.p.isVisible('#intro-lost'),false);await g.done();}

// 33 轉盤轉斜的時候，視窗不能左右滑；34 常用的小按鈕，手指按得到的範圍至少 32px
{const {p,done}=await phone();await enter(p,true);await closeAll(p);
await p.evaluate(()=>document.getElementById('open-wheel').click());await p.waitForTimeout(300);await p.evaluate(()=>{const w=document.getElementById('wheel');w.style.transition='none';w.style.transform='rotate(45deg)';});
const at=await p.evaluate(()=>{const r=document.getElementById('wheel').parentElement.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};});const cdp=await p.context().newCDPSession(p);
await cdp.send('Input.synthesizeScrollGesture',{...at,xDistance:-120,yDistance:0,gestureSourceType:'touch'});assert.equal(await p.evaluate(()=>document.getElementById('wheel-dialog').scrollLeft),0,'轉盤視窗不會左右滑');await shot(p,'wheel');await closeAll(p);
const tap=async(name,sel,n=0)=>{const r=await p.evaluate(({sel,n})=>{const el=[...document.querySelectorAll(sel)].filter(e=>e.getClientRects().length)[n];return el&&globalThis.__hit(el);},{sel,n});assert.ok(r,`${name} 找得到`);assert.ok(r[0]>=31.5&&r[1]>=31.5,`${name} 按得到 ${r.join('×')}`);};
await tap('首頁稱號','#home-title');
await p.evaluate(()=>document.getElementById('open-sudoku').click());await p.waitForTimeout(400);await tap('數獨格子','.sdk-cell',4);await tap('數獨數字鍵','.sdk-key',4);await tap('數字／頭像切換','.sdk-mode button',0);await tap('數字／頭像切換','.sdk-mode button',1);await shot(p,'sudoku');await closeAll(p);
await p.evaluate(()=>document.getElementById('notify-dialog').showModal());await tap('通知開關','.notify-switch');await closeAll(p);
await p.evaluate(()=>document.getElementById('open-residents').click());await p.waitForTimeout(300);await tap('自動換人','.residents-auto .notify-switch');await closeAll(p);
await p.evaluate(()=>{const d=document.getElementById('photo-dialog');d.querySelector('.photo-pick').hidden=true;d.querySelector('.photo-cam').hidden=false;d.showModal();});await tap('合照分頁','.photo-tab',1);await tap('大小滑桿','.photo-size');
await p.evaluate(()=>{document.querySelector('[data-panel="filter"]').hidden=true;document.querySelector('[data-panel="beauty"]').hidden=false;});await tap('磨皮滑桿','.photo-smooth');await closeAll(p);
await p.evaluate(()=>document.getElementById('home-ocean').click());await p.waitForTimeout(400);await p.evaluate(()=>document.querySelector('dialog[open] .oc-bottle').click());await p.locator('.oc-back').waitFor();await tap('瓶中信返回','.oc-back');await done();}

// 測試服：把存檔改成要看的樣子再重開
const stage=async(p,edit)=>{await p.evaluate(edit,KEY);await p.reload();await p.waitForTimeout(500);await closeAll(p);};
// 19 第八頁：護符、優勢算進成功率，也寫清楚羽毛會自動重擲
{const {p,done}=await phone();await enter(p,true);const word=async(armed,bag)=>{await p.evaluate(o=>{globalThis.__o=o;},{armed,bag});
  await p.evaluate(async({k,o})=>{const D=await import('/js/dice.js');const s=JSON.parse(localStorage.getItem(k));D.ensureDice(s);s.dice.run={...D.newRun(['001','002','003']),at:'E13',items:['吞王之牙'],clues:['古龍法典'],...o};localStorage.setItem(k,JSON.stringify(s));},{k:KEY,o:{armed,bag}});
  await p.reload();await p.waitForTimeout(400);await closeAll(p);await p.evaluate(()=>document.getElementById('open-dice').click());await p.waitForTimeout(300);if(await p.locator('[data-act="resume"]').count())await p.click('[data-act="resume"]');await p.waitForTimeout(300);await closeAll(p);
  const t=await p.textContent('#dice-root [data-final="08"]');return {t,mod:Number(t.match(/＋(\d+)/)[1]),rate:Number(t.match(/成功率 (\d+)/)[1])};};
const plain=await word({},[]),charm=await word({charm:true},[]),adv=await word({adv:1},[]),feather=await word({},['feather']);
assert.equal(charm.mod,plain.mod+2);assert.equal(charm.rate,plain.rate+10);assert.ok(adv.rate>plain.rate);assert.match(adv.t,/優勢/);assert.match(feather.t,/命運羽毛會自動重擲一次/);assert.doesNotMatch(plain.t,/命運羽毛/);await shot(p,'dice-final','.dice-enc');await done();}
// 24 證詞簿：問到的才收進調查筆記，同一個問題排在一起
{const {p,done}=await phone();await enter(p,true);
await stage(p,async k=>{const T=await import('/js/tide.js');const ch=(await import('/js/tide-ch02.js')).default;const s=JSON.parse(localStorage.getItem(k));T.ensureTide(s);s.tide.run={...T.newRun({prof:'偵探',team:[],slot:0}),ch:'02'};T.startChapter(s.tide.run,ch);s.tide.run.said={Q1:['馬修','芬奇'],Q6:['艾莉絲']};localStorage.setItem(k,JSON.stringify(s));});
await p.evaluate(()=>document.getElementById('open-tide').click());await p.waitForTimeout(400);await p.click('#tide-root [data-act="resume"]');await p.waitForTimeout(500);await closeAll(p);await p.evaluate(()=>document.querySelector('#tide-root [data-act="notes"]').click());await p.locator('.tide-notes').waitFor();
const t=await p.textContent('.tide-notes');assert.match(t,/證詞簿 3/);assert.match(t,/深海生物為什麼接觸人類？馬修「.*芬奇「/);assert.match(t,/習俗為什麼要遵守？艾莉絲「/);assert.doesNotMatch(t,/棺木裡是誰？/,'沒問到的不寫');
await p.locator('.tide-said').first().scrollIntoViewIfNeeded();await shot(p,'tide-said');assert.equal(await p.evaluate(()=>{const d=document.querySelector('.tide-notes');return d.scrollWidth<=d.clientWidth;}),true);await done();}
// 28 夏宅：哥哥打工回來了、東西還沒收，餐桌叫得到他；棲川分頁說先去收東西
{const {p,done}=await phone({at:Date.parse('2026-12-23T19:00:00+08:00')});await enter(p,true);
const seat=(h)=>stage(p,new Function('k',`return (async()=>{const X=await import('/js/xia.js');const s=JSON.parse(localStorage.getItem(k));delete s.xia;X.ensureXia(s);X.begin(s,new Date('2026-12-23T09:00:00+08:00'));X.dispatch(s,'du','casino',new Date('2026-12-23T${h}:00:00+08:00'));localStorage.setItem(k,JSON.stringify(s));})()`));
await seat('10');await p.evaluate(()=>document.getElementById('home-xia').click());await p.waitForTimeout(400);await p.click('.xia-tabs [data-tab="city"]');await p.waitForTimeout(200);assert.match(await p.textContent('#xia-root'),/杜今朝回來了。先到「家宅」收下/);await shot(p,'xia-city','.xia-panel:has(.xia-who)');
await p.click('.xia-tabs [data-tab="table"]');await p.waitForTimeout(200);const du=p.locator('.xia-call[data-call="du"]');assert.match(await du.textContent(),/打工回來了/);assert.equal(await du.isDisabled(),false);await shot(p,'xia-table','.xia-panel:has(.xia-seats)');
await seat('18');await p.evaluate(()=>document.getElementById('home-xia').click());await p.waitForTimeout(400);await p.click('.xia-tabs [data-tab="table"]');await p.waitForTimeout(200);assert.match(await du.textContent(),/還在打工・/);assert.equal(await du.isDisabled(),true);await shot(p,'xia-table-out','.xia-panel:has(.xia-seats)');await done();}
// 22 權衡：會提早結束的只有兩項，照實寫
{const {p,done}=await phone();await enter(p,true);await stage(p,async k=>{const Q=await import('/js/qh.js');const s=JSON.parse(localStorage.getItem(k));Q.ensureQh(s);s.qh.run=Q.newRun(['wen','xu','jian']);localStorage.setItem(k,JSON.stringify(s));});
await p.evaluate(()=>document.getElementById('open-qh').click());await p.waitForTimeout(400);
const {METERS}=await p.evaluate(async()=>({METERS:(await import('/js/qh-data.js')).METERS}));const t=await p.textContent('#qh-root .qh-hidden');assert.ok(t.includes(`${METERS.fund.name}或${METERS.share.name}掉到 0`),t);assert.doesNotMatch(t,/任何一項/);await shot(p,'qh');await done();}
assert.deepEqual(errs,[]);await b.close();console.log('Phase II P3 畫面 PASS');})().catch(e=>{console.error(e);process.exit(1);});
