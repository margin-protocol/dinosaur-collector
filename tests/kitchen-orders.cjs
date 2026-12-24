// 居民點菜的畫面（12/23）：廚房最上面三張單、煮好送去、食材不夠、好感滿了送能量、今天的三件事；正式服煮完第一道菜就有人點、過了午夜換新的、舊單送不出去
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const URL='http://127.0.0.1:8000/',KEY='siang-collector:v1';
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const errs=[];const live=/ORDERS_LIVE = true/.test(require('node:fs').readFileSync(require('node:path').join(__dirname,'../js/kitchen-orders.js'),'utf8'));
const pantry={strawberry:12,milk:7,caramel:8,pudding:6,mushroom:1,cloud:15,lightning:3,moon:9,star:4,rainbow:7,gear:2,glitch:1,redbean:5,tangyuan:4,sakura:3,matcha:6};
// 三張單：聞止水 3 份（夠）、檢察官ㄊㄧ 好感已滿（送能量）、原味小湘 2 份（故障糖漿少 1 個）
async function phone(width,{test=true,cooked=3,orders=true}={}){
  const ctx=await b.newContext({viewport:{width,height:800},isMobile:true,hasTouch:true,serviceWorkers:'block',timezoneId:'Asia/Taipei',locale:'zh-TW',reducedMotion:'reduce'});
  const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));const url=URL+(test?'?test':'');
  await p.goto(url);if(await p.isVisible('#intro-ok'))await p.click('#intro-ok');await p.waitForFunction(()=>globalThis.__siangBooted);
  await p.evaluate(async([k,pantry,cooked,orders])=>{const {todayKey}=await import('/js/wishes.js');const s=JSON.parse(localStorage.getItem(k));const at='2026-11-01T00:00:00Z';
    s.seenIntro=true;s.energy=100;s.hatched=9;s.tutorial={version:1,status:'done'};s.dex={};for(const no of ['001','002','003','004','116','MO-001'])s.dex[no]={at,dup:0};s.affection={'116':{pts:150,day:'',today:0,home:''},'MO-001':{pts:0,day:'',today:0,home:''}};
    s.kitchen={ingredients:pantry,meals:{'caramel+moon+rainbow':1},known:{},tasted:{},buffs:{},cooked,orders:{day:todayKey(),list:[{no:'MO-001',dish:'caramel+moon+rainbow',n:3},{no:'116',dish:'cloud+matcha+strawberry',n:3},{no:'001',dish:'glitch+rainbow+tangyuan',n:2}]}};
    if(!orders)delete s.kitchen.orders;localStorage.setItem(k,JSON.stringify(s));},[KEY,pantry,cooked,orders]);
  await p.goto(url);await p.waitForFunction(()=>globalThis.__siangBooted);await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));
  const read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),KEY);
  const kitchen=async()=>{await p.evaluate(()=>document.getElementById('open-kitchen').click());await p.locator('#kitchen-pane:not([hidden])').waitFor();};
  return {p,read,kitchen,done:()=>ctx.close()};
}
// 開著遊戲過了午夜：頁面裡的時間往後一天，不重新整理
const nextDay=p=>p.evaluate(()=>{const R=Date,off=864e5;globalThis.Date=new Proxy(R,{construct:(T,a,N)=>Reflect.construct(T,a.length?a:[R.now()+off],N),get:(T,x)=>x==='now'?()=>R.now()+off:Reflect.get(T,x)});});
const shot=async(p,n)=>{if(process.env.SHOT)await p.screenshot({path:`${process.env.SHOT}/${n}.png`});};
for(const width of [360,430]){const {p,read,kitchen,done}=await phone(width);await kitchen();
  const row=i=>p.locator('#kitchen-orders .order').nth(i);assert.equal(await p.locator('#kitchen-orders .order').count(),3);await shot(p,`orders-${width}`);
  assert.match(await row(0).innerText(),/^01[\s\S]*焦糖月光彩虹[\s\S]*聞止水[\s\S]*3 份[\s\S]*煮好送去[\s\S]*好感 \+14/);assert.match(await row(1).innerText(),/^02[\s\S]*3 份[\s\S]*煮好送去[\s\S]*能量 \+18/);
  assert.match(await row(2).innerText(),/^03[\s\S]*2 份[\s\S]*1\/2[\s\S]*食材不夠/);assert(await row(2).locator('button').isDisabled());
  assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('#kitchen-orders *')].filter(x=>getComputedStyle(x).display!=='inline'&&x.scrollWidth>x.clientWidth+1).map(x=>x.className)),[],`${width} 寬不能被切`);
  assert(await p.evaluate(()=>[...document.querySelectorAll('.order__go')].every(x=>x.offsetHeight>=40)),'按鈕夠高'); // 不用 getBoundingClientRect：視窗剛打開那一格是縮小的
  // 手上有 1 份，再煮 2 份；好感加上去，她說的話留在單子上
  await row(0).locator('button').click();await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).kitchen.orders.list[0].done,KEY);
  let s=await read();assert.equal(s.affection['MO-001'].pts,14);assert.equal(s.kitchen.ingredients.caramel,6);assert.equal(s.kitchen.meals['caramel+moon+rainbow'],undefined);assert.equal(s.kitchen.cooked,5);
  await row(0).locator('.order__end').waitFor();assert.match(await row(0).innerText(),/送到了[\s\S]*「.+」/);assert.match(await p.textContent('.orders__head small'),/好感 \+14/,'加了多少寫在右上角（toast 會被視窗擋住）');
  // 好感滿的回送能量；同一時間按兩下只算一次
  const e0=s.energy;await row(1).locator('button').evaluate(x=>{x.click();x.click();});await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).kitchen.orders.list[1].done,KEY);await p.waitForTimeout(300);
  s=await read();assert.equal(s.energy,e0+18);assert.match(await p.textContent('.orders__head small'),/回送了 18 能量/);assert.equal(s.kitchen.ingredients.cloud,12);assert.equal(s.kitchen.served,2);await shot(p,`orders-done-${width}`);
  // 重新打開：做完的還在，沒做完的也在
  await p.reload();await p.waitForFunction(()=>globalThis.__siangBooted);await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));await kitchen();assert.equal(await p.locator('#kitchen-orders .order.is-done').count(),2);await done();}
// 今天的三件事：有煮得出來的單才提，點了到廚房
{const {p,done}=await phone(390);const hint=()=>p.evaluate(()=>document.querySelector('#today-dialog')?.innerText||'');
  await p.locator('#today-strip .today-all').click();await p.locator('#today-dialog[open]').waitFor();assert.match(await hint(),/煮一道有人點的菜[\s\S]*聞止水想吃焦糖月光彩虹/);
  await p.locator('#today-dialog .today-item',{hasText:'煮一道有人點的菜'}).click();await p.locator('#kitchen-orders .order').first().waitFor();await done();}
// 正式服（關掉開關時，廚房跟原本一樣）
{const {p,kitchen,done}=await phone(390,{test:false});await kitchen();assert.equal(await p.locator('#kitchen-orders').isVisible(),live);await done();}
if(live){const {p,read,kitchen,done}=await phone(390,{test:false,cooked:0,orders:false});await kitchen();const list=p.locator('#kitchen-orders .order');
  // 還沒煮過菜：沒有人點；煮完第一道馬上就有，不用重開
  assert(await p.locator('#kitchen-orders').isHidden());for(const id of ['strawberry','milk'])await p.locator(`[data-ing="${id}"]`).click();await p.locator('#kitchen-cook').click();await list.first().waitFor();assert.equal(await list.count(),3);
  const one=(await read()).kitchen.orders;
  // 開著遊戲過了午夜：再打開廚房就是新的一天，昨天點過的人先休息
  await nextDay(p);
  await p.locator('#tab-errand').click();await p.locator('#tab-kitchen').click();await p.waitForFunction(([k,d])=>JSON.parse(localStorage.getItem(k)).kitchen.orders.day!==d,[KEY,one.day]);await list.first().waitFor();
  const two=(await read()).kitchen.orders;assert.equal(two.list.length,3);assert(!two.list.some(o=>one.list.some(x=>x.no===o.no)),'昨天點過的先休息');await done();}
// 開著廚房過了午夜、沒切畫面，直接按舊單的「煮好送去」（湘 12/24 抓到）：不煮、不扣食材、不送餐，換成今天的三張；新的單要再按一次才送
{const {p,read,kitchen,done}=await phone(390,{test:false});await kitchen();const go=p.locator('#kitchen-orders .order').first().locator('button');const old=await p.locator('#kitchen-orders').innerText();const a=await read();
  await nextDay(p);await go.click();await p.waitForFunction(x=>document.querySelector('#kitchen-orders').innerText!==x,old);
  await p.evaluate(()=>document.querySelector('#kitchen-orders .order button').click()); // 連按兩下：第二下不能按到新的單
  assert.match(await p.textContent('.orders__head small'),/換成今天的了，食材沒有動/);await shot(p,'orders-midnight');await p.waitForTimeout(300);const c=await read();
  for(const x of ['ingredients','meals','cooked','served','tasted'])assert.deepEqual(c.kitchen[x],a.kitchen[x],`${x} 不能動`);assert.deepEqual([c.energy,c.affection['MO-001'].pts],[a.energy,0]);
  assert.notEqual(c.kitchen.orders.day,a.kitchen.orders.day);assert.equal(c.kitchen.orders.list.length,3);assert(c.kitchen.orders.list.every(o=>!o.done),'今天的單不能被標成已送達');
  const order=c.kitchen.orders.list[0];await p.waitForFunction(()=>!document.querySelector('#kitchen-orders .order button').disabled);await go.click();await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).kitchen.orders.list[0].done,KEY);
  const d=await read();for(const id of order.dish.split('+'))assert.equal(d.kitchen.ingredients[id]||0,c.kitchen.ingredients[id]-order.n+Math.min(order.n,c.kitchen.meals[order.dish]||0),'照畫面上的單扣');assert.equal(d.kitchen.served,1);await done();}
assert.deepEqual(errs,[]);console.log('kitchen-orders：三張單、煮好送去、食材不夠、滿級送能量、三件事、正式服第一道菜、過午夜不送錯單 PASS');await b.close();})().catch(e=>{console.error(e);process.exit(1)});
