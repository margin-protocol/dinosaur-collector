// 完成時刻的回饋（湘 12/6 選：圖鑑新登錄、拿到稱號跳 A 小卡；成就達成、研究者升級蓋 B 章）
// 存檔後比對：新入圖鑑 → A；拿到稱號 → A；升級 → B；有視窗開著時排隊；一次多一大堆不跳；成就入口不是紅點
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const W=Number(process.env.W||360);
const c=await b.newContext({viewport:{width:W,height:780},isMobile:true,hasTouch:true,reducedMotion:'reduce',timezoneId:'Asia/Taipei'});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route(/open-meteo\.com/,r=>r.abort());
const key='siang-collector:v1';
await p.goto('http://127.0.0.1:8000');await p.locator('#intro-ok').click();await p.locator('#intro').waitFor({state:'hidden'});
await p.evaluate(k=>{const s=JSON.parse(localStorage.getItem(k));s.hatched=1;s.dex={'001':{at:'x'}};s.seenIntro=true;s.tutorial={status:'done'};s.player={...(s.player||{}),xp:0};localStorage.setItem(k,JSON.stringify(s));localStorage.setItem('siang-collector:egg-style:v1','c');},key);
await p.reload();await p.waitForTimeout(1200);
const clear=()=>p.evaluate(()=>{document.querySelectorAll('dialog[open]:not(.dfx-card)').forEach(d=>d.close());document.querySelectorAll('.dfx-stamp').forEach(e=>e.remove());});
await clear();
const skip=p.getByText('先自己逛逛');if(await skip.count()&&await skip.first().isVisible())await skip.first().click();
await clear();await p.waitForTimeout(2500);await clear();
const give=fn=>p.evaluate(async f=>{const {updateState}=await import('/js/state.js');await updateState(new Function('s',f));},fn);
// 新入圖鑑 → A 小卡
await give("s.dex['061']={at:'x'};");
await p.locator('dialog.dfx-card.is-dex[open]').waitFor({timeout:5000});
assert.match(await p.locator('.dfx-card__title').textContent(),/台灣小湘 收進圖鑑了/);
assert.match(await p.locator('.dfx-card__sub').textContent(),/圖鑑 \d+ \/ \d+/);
const box=await p.locator('dialog.dfx-card').boundingBox();assert(box.x>=0&&box.x+box.width<=W,'小卡不超出畫面');
if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+'-a.png'});
// 翻開圖鑑 → 圖鑑詳細頁
await p.locator('.dfx-card__go').click();
await p.locator('#dex-detail[open], dialog#dex-detail[open]').first().waitFor({timeout:4000}).catch(()=>{});
assert.equal(await p.locator('dialog.dfx-card').count(),0,'按了就收掉');
await clear();
// 有視窗開著時拿到稱號 → 等視窗關了才跳
await p.locator('#achievement-dialog').evaluate(d=>d.showModal());
await give("s.achievements=s.achievements||{};s.achievements.claimed=[...(s.achievements.claimed||[]),'hatch-1'];");
await p.waitForTimeout(1500);
assert.equal(await p.locator('dialog.dfx-card[open]').count(),0,'有視窗開著先不跳');
await p.locator('#achievement-dialog').evaluate(d=>d.close());
await p.locator('dialog.dfx-card.is-title[open]').waitFor({timeout:5000});
assert.match(await p.locator('.dfx-card__title').textContent(),/獲得稱號「初次破殼」/);
await p.locator('.dfx-card__later').click();
// 升級 → B 蓋章，自己收
await give("s.player=s.player||{};s.player.xp=(s.player.xp||0)+100;");
await p.locator('.dfx-stamp.is-level').waitFor({timeout:5000});
assert.match(await p.locator('.dfx-stamp__text b').textContent(),/研究者升到 Lv\.\d+/);
if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+'-b.png'});
await p.locator('.dfx-stamp').click({position:{x:5,y:5}});await p.waitForTimeout(500);
assert.equal(await p.locator('.dfx-stamp').count(),0,'點外面收起');
// 一次多一大堆（換存檔）→ 不跳
await give("for(const n of ['002','003','004','005','006','007','008','009'])s.dex[n]={at:'x'};");
await p.waitForTimeout(1500);
assert.equal(await p.locator('dialog.dfx-card[open]').count(),0,'換存檔不跳');
// 成就入口的數字不是紅底
const bg=await p.locator('#achievement-badge').evaluate(e=>getComputedStyle(e).backgroundColor);
assert.notEqual(bg,'rgb(194, 31, 60)','成就角標不用紅色');
// 骰命副本走到一半：成就先排隊，回封面才跳；排隊時陸續達成的合成一張；真的跳出來才算通知過（12/22 健檢 E2，湘選做）
if(await p.evaluate(async()=>(await import('/js/dice.js')).storyOpen())){
const noted=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('siang-collector:achievements-notified:v1')||'[]'));
const theater=async()=>{await p.waitForTimeout(250);await p.evaluate(()=>{const d=document.getElementById('chapter-epilogue');if(d.open)d.close();});await p.waitForTimeout(200);};
// 目前已經達成的先算領過，重開後只剩這一段要測的
await p.evaluate(async()=>{const {updateState}=await import('/js/state.js'),{achievementStatus}=await import('/js/achievements.js'),{CHARACTERS}=await import('/js/eggs.js');await updateState(s=>{s.achievements.claimed=achievementStatus(s,CHARACTERS).filter(a=>a.done).map(a=>a.id);});});
await p.reload();await p.waitForTimeout(1800);await clear();
await p.evaluate(()=>document.getElementById('open-dice').click());await p.waitForTimeout(200);
await p.evaluate(()=>document.querySelector('[data-act="start"]').click());await theater();
for(const no of ['001','002','003'])await p.click(`#dice-root [data-pick="${no}"]`);
await give("s.hatched=10;");await p.click('#dice-root [data-act="go"]');await theater();await p.waitForTimeout(1500); // 存檔後重畫：達成「熟練的飼養員」
assert.equal(await p.locator('.dfx-stamp,dialog.dfx-card[open]').count(),0,'遭遇中不跳成就卡');assert.ok(!(await noted()).includes('hatch-10'),'還沒跳出來就不算通知過');
await give("s.hatched=30;");await p.click('#dice-root [data-opt="0"]');await p.waitForTimeout(1500); // 又達成「孵化室常客」
assert.equal(await p.locator('.dfx-stamp,dialog.dfx-card[open]').count(),0,'擲骰結果也不跳');
await p.click('#dice-root [data-act="cover"]');
const stamp=p.locator('.dfx-stamp.is-ach');await stamp.waitFor({timeout:6000});
assert.match(await stamp.locator('.dfx-stamp__text b').textContent(),/達成 \d+ 個成就/);assert.match(await stamp.locator('.dfx-stamp__text span').textContent(),/「熟練的飼養員」「孵化室常客」/);
const after=await noted();assert.ok(after.includes('hatch-10')&&after.includes('hatch-30'),'跳出來就記成通知過');
await p.waitForTimeout(4300);assert.equal(await p.locator('.dfx-stamp').count(),0,'只跳一張');}
assert.deepEqual(errs,[]);
console.log('done-fx ok');await b.close();})().catch(e=>{console.error(e);process.exit(1);});
