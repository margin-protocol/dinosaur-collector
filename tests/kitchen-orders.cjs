// 居民點菜的畫面（12/23）：廚房最上面三張單、煮好送去、食材不夠、好感滿了送能量、今天的三件事；正式服還沒開放時看不到
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const URL='http://127.0.0.1:8000/',KEY='siang-collector:v1';
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const errs=[];const live=/ORDERS_LIVE = true/.test(require('node:fs').readFileSync(require('node:path').join(__dirname,'../js/kitchen-orders.js'),'utf8'));
const pantry={strawberry:12,milk:7,caramel:8,pudding:6,mushroom:1,cloud:15,lightning:3,moon:9,star:4,rainbow:7,gear:2,glitch:1,redbean:5,tangyuan:4,sakura:3,matcha:6};
// 三張單：聞止水 3 份（夠）、檢察官ㄊㄧ 好感已滿（送能量）、原味小湘 2 份（故障糖漿少 1 個）
async function phone(width,{test=true,cooked=3}={}){
  const ctx=await b.newContext({viewport:{width,height:800},isMobile:true,hasTouch:true,serviceWorkers:'block',timezoneId:'Asia/Taipei',locale:'zh-TW',reducedMotion:'reduce'});
  const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));const url=URL+(test?'?test':'');
  await p.goto(url);if(await p.isVisible('#intro-ok'))await p.click('#intro-ok');await p.waitForFunction(()=>globalThis.__siangBooted);
  await p.evaluate(async([k,pantry,cooked])=>{const {todayKey}=await import('/js/wishes.js');const s=JSON.parse(localStorage.getItem(k));const at='2026-11-01T00:00:00Z';
    s.seenIntro=true;s.energy=100;s.hatched=9;s.tutorial={version:1,status:'done'};s.dex={};for(const no of ['001','002','003','004','116','MO-001'])s.dex[no]={at,dup:0};s.affection={'116':{pts:150,day:'',today:0,home:''},'MO-001':{pts:0,day:'',today:0,home:''}};
    s.kitchen={ingredients:pantry,meals:{'caramel+moon+rainbow':1},known:{},tasted:{},buffs:{},cooked,orders:{day:todayKey(),list:[{no:'MO-001',dish:'caramel+moon+rainbow',n:3},{no:'116',dish:'cloud+matcha+strawberry',n:3},{no:'001',dish:'glitch+rainbow+tangyuan',n:2}]}};
    localStorage.setItem(k,JSON.stringify(s));},[KEY,pantry,cooked]);
  await p.goto(url);await p.waitForFunction(()=>globalThis.__siangBooted);await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));
  const read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),KEY);
  const kitchen=async()=>{await p.evaluate(()=>document.getElementById('open-kitchen').click());await p.locator('#kitchen-pane:not([hidden])').waitFor();};
  return {p,read,kitchen,done:()=>ctx.close()};
}
const shot=async(p,n)=>{if(process.env.SHOT)await p.screenshot({path:`${process.env.SHOT}/${n}.png`});};
for(const width of [360,430]){const {p,read,kitchen,done}=await phone(width);await kitchen();
  const row=i=>p.locator('#kitchen-orders .order').nth(i);assert.equal(await p.locator('#kitchen-orders .order').count(),3);await shot(p,`orders-${width}`);
  assert.match(await row(0).innerText(),/聞止水[\s\S]*焦糖月光彩虹[\s\S]*3 份[\s\S]*煮好送去[\s\S]*好感 \+14/);assert.match(await row(1).innerText(),/3 份[\s\S]*煮好送去[\s\S]*能量 \+18/);
  assert.match(await row(2).innerText(),/2 份[\s\S]*1\/2[\s\S]*食材不夠/);assert(await row(2).locator('button').isDisabled());
  assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('#kitchen-orders *')].filter(x=>getComputedStyle(x).display!=='inline'&&x.scrollWidth>x.clientWidth+1).map(x=>x.className)),[],`${width} 寬不能被切`);
  assert(await p.evaluate(()=>[...document.querySelectorAll('.order__go')].every(x=>x.getBoundingClientRect().height>=40)),'按鈕夠高');
  // 手上有 1 份，再煮 2 份；好感加上去，她說的話留在單子上
  await row(0).locator('button').click();await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).kitchen.orders.list[0].done,KEY);
  let s=await read();assert.equal(s.affection['MO-001'].pts,14);assert.equal(s.kitchen.ingredients.caramel,6);assert.equal(s.kitchen.meals['caramel+moon+rainbow'],undefined);assert.equal(s.kitchen.cooked,5);
  await row(0).locator('.order__end').waitFor();assert.match(await row(0).innerText(),/送到了[\s\S]*「.+」/);assert.match(await p.textContent('.toast'),/聞止水 好感 \+14/);
  // 好感滿的回送能量；同一時間按兩下只算一次
  const e0=s.energy;await row(1).locator('button').evaluate(x=>{x.click();x.click();});await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).kitchen.orders.list[1].done,KEY);await p.waitForTimeout(300);
  s=await read();assert.equal(s.energy,e0+18);assert.equal(s.kitchen.ingredients.cloud,12);assert.equal(s.kitchen.served,2);await shot(p,`orders-done-${width}`);
  // 重新打開：做完的還在，沒做完的也在
  await p.reload();await p.waitForFunction(()=>globalThis.__siangBooted);await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));await kitchen();assert.equal(await p.locator('#kitchen-orders .order.is-done').count(),2);await done();}
// 今天的三件事：有煮得出來的單才提，點了到廚房
{const {p,done}=await phone(390);const hint=()=>p.evaluate(()=>document.querySelector('#today-dialog')?.innerText||'');
  await p.locator('#today-strip .today-all').click();await p.locator('#today-dialog[open]').waitFor();assert.match(await hint(),/煮一道有人點的菜[\s\S]*聞止水想吃焦糖月光彩虹/);
  await p.locator('#today-dialog .today-item',{hasText:'煮一道有人點的菜'}).click();await p.locator('#kitchen-orders .order').first().waitFor();await done();}
// 正式服：還沒開放時，廚房跟原本一樣
{const {p,kitchen,done}=await phone(390,{test:false});await kitchen();assert.equal(await p.locator('#kitchen-orders').isVisible(),live);await done();}
assert.deepEqual(errs,[]);console.log('kitchen-orders：三張單、煮好送去、食材不夠、滿級送能量、三件事、正式服開關 PASS');await b.close();})().catch(e=>{console.error(e);process.exit(1)});
