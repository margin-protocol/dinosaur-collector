// 小提示（js/toast.js）浮在視窗上面（湘 12/24：「出發討伐，24 分鐘後回來」被討伐的視窗擋住）：
// 視窗開著、提示還亮著又開視窗都看得到，下面的按鈕照樣按得到；劇場演到一半、孵化時先收著，結束才出來；沒有 popover 的舊手機照以前的樣子
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const URL='http://127.0.0.1:8000/',KEY='siang-collector:v1',TEAM=['001','002','003'];
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});const errs=[];
const slow=()=>{const set=window.setTimeout;window.setTimeout=(fn,ms,...a)=>set(fn,ms>=2600&&ms<=7000?60000:ms,...a);}; // 提示停久一點，機器忙的時候也來得及拍
const old=()=>{delete HTMLElement.prototype.showPopover;delete HTMLElement.prototype.hidePopover;};
async function game({width=390,at,init=[],edit}={}){ // at＝用假時鐘，p.clock.runFor 往後跑
  const ctx=await b.newContext({viewport:{width,height:width===360?740:844},isMobile:true,hasTouch:true,serviceWorkers:'block',timezoneId:'Asia/Taipei',locale:'zh-TW',reducedMotion:'reduce'});
  const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));if(at)await p.clock.install({time:new Date(at)});for(const f of init)await p.addInitScript(f);
  await p.goto(URL);if(await p.isVisible('#intro-ok'))await p.click('#intro-ok');await p.waitForFunction(()=>globalThis.__siangBooted);
  await p.evaluate(([k,team])=>{const s=JSON.parse(localStorage.getItem(k)),at='2026-11-01T00:00:00Z';s.seenIntro=true;s.energy=100;s.hatched=9;s.tutorial={version:1,status:'done'};s.dex=Object.fromEntries(['001','002','003','004','005','006'].map(n=>[n,{at,dup:0}]));localStorage.setItem(k,JSON.stringify(s));localStorage.setItem('siang-collector:residents:v1',JSON.stringify(team));},[KEY,TEAM]);
  if(edit)await p.evaluate(edit,KEY);await p.reload();await p.waitForFunction(()=>globalThis.__siangBooted);await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));
  return {p,says:re=>p.waitForFunction(x=>{const t=document.getElementById('toast');return t.classList.contains('is-on')&&new RegExp(x).test(t.textContent);},re),on:()=>p.evaluate(()=>document.getElementById('toast').classList.contains('is-on')),done:()=>ctx.close()};
}
// 真的看得到：把提示藏起來再拍一次，那一塊會不一樣（被視窗蓋住的話，藏不藏都一樣）
async function seen(p){const box=await p.evaluate(()=>{const r=document.getElementById('toast').getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,screen:[innerWidth,innerHeight]};}),{screen,...clip}=box;
  assert(clip.x>=0&&clip.x+clip.width<=screen[0]&&clip.y>=0&&clip.y+clip.height<=screen[1],`整句都在畫面裡 ${JSON.stringify(box)}`);
  const hide=v=>p.evaluate(v=>{document.getElementById('toast').style.visibility=v;},v),pic=()=>p.screenshot({clip});
  const a=await pic();await hide('hidden');const c=await pic(),d=await pic();await hide('');assert(c.equals(d),'底下的畫面沒有在動，比得準');return !a.equals(c);}
const shot=async(p,n)=>{if(process.env.SHOT)await p.screenshot({path:`${process.env.SHOT}/${n}.png`});};
// 討伐出發：討伐的視窗還開著，「出發討伐…」要看得到
async function battle(width){const {p,says,done}=await game({width,init:[slow]});await p.evaluate(()=>document.getElementById('open-battle').click());await p.locator('#battle-pane:not([hidden])').waitFor();
  await p.evaluate(()=>[...document.querySelectorAll('.battle-stage-card')].find(x=>x.innerText.includes('偷吃鬼糰子')&&!x.closest('.battle-wild')).click());await p.locator('#chapter-epilogue[open]').waitFor();await p.evaluate(()=>document.getElementById('chapter-epilogue').close());for(const no of TEAM)await p.locator(`#battle-siangs [data-siang="${no}"]`).click();
  await p.locator('#battle-go').click();await says('^出發討伐偷吃鬼糰子！.+後回來');assert(await p.locator('#errand-dialog[open]').count(),'討伐的視窗還開著');assert(await seen(p),`${width}：出發的提示浮在視窗上面`);await shot(p,`toast-battle-${width}`);
  // 提示底下的東西照樣按得到
  assert(await p.evaluate(()=>{const r=document.getElementById('toast').getBoundingClientRect();return Boolean(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2).closest('#errand-dialog'));}),'不擋下面的按鈕');
  await done();}
// 提示還亮著，又打開一個視窗：再排到它上面；關掉視窗，提示還在
async function later(){const {p,says,done}=await game({init:[slow]});await p.locator('#daily-gift').click();await says('見面禮 \\+');await p.evaluate(()=>document.getElementById('open-center').click());await p.locator('#function-center[open]').waitFor();
  assert(await seen(p),'後來才開的視窗也擋不住');await p.evaluate(()=>document.getElementById('function-center').close());assert(await seen(p));await done();}
// 沒動它，兩秒多自己淡掉，收乾淨
async function fades(){const {p,says,on,done}=await game({at:'2026-12-24T12:00:00+08:00'});await p.locator('#daily-gift').click();await says('見面禮 \\+');await p.clock.runFor(2500);assert(await on());await p.clock.runFor(500);assert(!await on(),'2.6 秒後淡掉');
  assert.equal(await p.evaluate(()=>document.querySelectorAll('#toast:popover-open').length),0);await done();}
// 有人去便利商店，再 100 秒回來；培養架上的蛋可以孵了
const trip=async k=>{const E=await import('/js/errands.js'),s=JSON.parse(localStorage.getItem(k)),r=E.depart(s,{place:'conv',nos:['004']},new Date(Date.now()-3600e3+100e3));if(typeof r==='string')throw new Error(r);
  s.egg={id:'cipher',character:'007',warmth:200,since:'2026-12-20T00:00:00Z'};localStorage.setItem(k,JSON.stringify(s));};
// 劇場演到一半有人回來：先收著，劇場關掉才說
async function theater(){const {p,says,on,done}=await game({at:'2026-12-24T12:00:00+08:00',edit:trip});
  await p.evaluate(()=>document.getElementById('open-battle').click());await p.evaluate(()=>[...document.querySelectorAll('.battle-stage-card')].find(x=>x.innerText.includes('偷吃鬼糰子')&&!x.closest('.battle-wild')).click());
  await p.locator('#chapter-epilogue[open]').waitFor(); // 第一次點進關卡，開打前的故事自己播
  const was=await p.locator('#toast').textContent();await p.clock.runFor(150e3);assert(!await on(),'劇場演到一半不插進來');assert.equal(await p.locator('#toast').textContent(),was);
  await p.evaluate(()=>document.getElementById('chapter-epilogue').close());await p.clock.runFor(500);await says('從便利商店回來了！');await done();}
// 孵化看到一半有人回來也先收著；相遇畫面關掉，挑蛋的視窗自己打開了，就不用再叫他去點「選擇蛋」
async function hatch(){const {p,says,on,done}=await game({at:'2026-12-24T12:00:00+08:00',edit:trip});await p.evaluate(()=>{location.hash='incubate';});await p.locator('#cultivate').click();await p.clock.runFor(1000);await p.locator('#reveal[open]').waitFor();
  await p.clock.runFor(150e3);assert(!await on(),'相遇畫面不插進來');await p.locator('#reveal-ok').click();await p.clock.runFor(100);await p.locator('#egg-offer[open]').waitFor();await p.clock.runFor(500);await says('從便利商店回來了！');
  await p.clock.runFor(5000);assert(!await on());assert.match(await p.locator('#toast').textContent(),/從便利商店回來了/,'沒有再叫他去點「選擇蛋」');await done();}
// 沒有 popover 的舊手機：沒開視窗的時候跟以前一樣
async function before(){const {p,says,done}=await game({init:[slow,old]});await p.locator('#daily-gift').click();await says('見面禮 \\+');assert(await seen(p));await done();}
await Promise.all([battle(360),battle(430),later()]);await Promise.all([fades(),theater(),hatch(),before()]);
assert.deepEqual(errs,[]);console.log('toast：浮在視窗上面、不擋按鈕、劇場和孵化演完才說 PASS');await b.close();})().catch(e=>{console.error(e);process.exit(1)});
