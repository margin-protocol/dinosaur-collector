// 圖鑑解鎖都要提示（湘 12/27）：羈絆合照一出發就打開並演小劇情，特別插畫跳 dfx 小卡；教學卡片還沒按完，第二位居民起也要跳；一次多一大堆（換存檔）不跳
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const W=Number(process.env.W||360),SHOT=process.env.SHOT;
const c=await b.newContext({viewport:{width:W,height:780},isMobile:true,hasTouch:true,reducedMotion:'reduce',timezoneId:'Asia/Taipei',deviceScaleFactor:SHOT?2:1});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route(/open-meteo\.com/,r=>r.abort());
const key='siang-collector:v1';
const setup=async(tutorial)=>{await p.evaluate(([k,t])=>{const s=JSON.parse(localStorage.getItem(k));s.hatched=3;s.dex=Object.fromEntries(['001','002','005'].map(n=>[n,{at:'2026-11-30T04:00:00.000Z'}]));s.seenIntro=true;s.tutorial={status:t,version:1};localStorage.setItem(k,JSON.stringify(s));localStorage.setItem('siang-collector:egg-style:v1','c');},[key,tutorial]);
  await p.reload();await p.waitForTimeout(1500);await clear();await p.waitForTimeout(1500);await clear();};
const clear=()=>p.evaluate(()=>{document.querySelectorAll('.dfx-card__later').forEach(x=>x.click());document.querySelectorAll('dialog[open]').forEach(d=>d.close());document.querySelectorAll('.dfx-stamp').forEach(e=>e.click());});
const give=fn=>p.evaluate(`(async()=>{const {updateState}=await import('/js/state.js');await updateState(s=>{${fn}});})()`);
const card=k=>p.locator(`dialog.dfx-card.is-${k}[open]`);
const fits=async(k,name)=>{await card(k).waitFor({timeout:8000});const x=await card(k).boundingBox();assert(x.x>=0&&x.x+x.width<=W&&x.y>=0&&x.y+x.height<=780,`${k} 小卡不超出畫面`);
  assert.ok(await card(k).locator('.dfx-card__img').evaluate(i=>i.complete&&i.naturalWidth>0),`${k} 有圖`);if(SHOT){await p.waitForTimeout(300);await p.screenshot({path:`${SHOT}/${name}-${W}.png`});}};
await p.goto('http://127.0.0.1:8000');await p.locator('#intro-ok').click();await p.locator('#intro').waitFor({state:'hidden'});
// 教學卡片還開著：第二位以後照樣提示
await setup('active');
await give("s.dex['061']={at:'2026-12-01T04:00:00.000Z'};");await fits('dex','dex');await card('dex').locator('.dfx-card__later').click();
await setup('complete');
// 第一輯合照：三位 Lv.5 一出發就打開合照，寫「新合照收進圖鑑了」並演小劇情（湘 12/27：像「掌櫃又有新點子」那樣）
await p.evaluate(k=>{const s=JSON.parse(localStorage.getItem(k));s.affection=Object.fromEntries(['001','002','005'].map(n=>[n,{pts:150,day:'',today:0,home:''}]));s.battle={active:[],rest:{},story:{'main:mochi:before':'x'},stages:{mochi:{clears:1,stars:3}}};localStorage.setItem(k,JSON.stringify(s));},key);
await p.reload();await p.waitForTimeout(2500);await clear();await p.click('#home-errand');await p.click('#tab-battle');
await p.locator('.battle-chapter:not(.battle-wild) .battle-stage-card').filter({hasText:'偷吃鬼糰子'}).click();for(const no of ['001','002','005'])await p.locator(`#battle-siangs button[data-siang="${no}"]`).click();await p.click('#battle-go');
const view=p.locator('#bond-photo-viewer[open]');await view.waitFor();assert.equal(await view.locator('h2').textContent(),'布丁保衛戰');
assert.match(await view.locator('.bond-lightbox__new').textContent(),/新合照收進圖鑑了 · 1 \/ 40/);assert.match(await view.locator('.bond-photo-story__line').textContent(),/原味小湘「這顆布丁要留給飼養員/);
assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));if(SHOT){await view.locator('.bond-story-art').evaluate(i=>i.decode());await p.waitForTimeout(300);await p.screenshot({path:`${SHOT}/bond-${W}.png`});}
for(let i=0;i<4;i++)await view.locator('.bond-photo-story__actions .btn').first().click();assert.ok(await view.locator('.bond-photo-story').isHidden());await view.getByRole('button',{name:'關閉羈絆合照'}).click();
// 之後從圖鑑翻出來看：可以重看劇情，不再寫「新」
await p.click('#tab-atlas');await p.locator('[data-bond-id="dessert"] .team-bond-photo').click();await view.waitFor();assert.ok(await view.locator('.bond-lightbox__new').isHidden());assert.ok(await view.getByRole('button',{name:'重看合照小故事'}).isVisible());
await clear();await p.waitForTimeout(600);
// 打倒章節 Boss → 特別插畫；有視窗開著先等
await p.locator('#achievement-dialog').evaluate(d=>d.showModal());
await give("s.battle.stages['caramel-king']={clears:1,tries:1,stars:3,firstAt:'2026-12-01T04:00:00.000Z'};");await p.waitForTimeout(1500);assert.equal(await card('cg').count(),0,'有視窗開著先不跳');
await p.locator('#achievement-dialog').evaluate(d=>d.close());
for(let i=0;i<8&&!await card('cg').count();i++){await p.waitForTimeout(900);await p.evaluate(()=>{document.querySelectorAll('.dfx-card:not(.is-cg) .dfx-card__later').forEach(x=>x.click());document.querySelectorAll('.dfx-stamp').forEach(x=>x.click());});}
await fits('cg','cg');assert.match(await card('cg').locator('.dfx-card__title').textContent(),/第一章《布丁失竊事件》的插畫收進圖鑑了/);
await card('cg').locator('.dfx-card__go').click();if(process.env.DBG){await p.waitForTimeout(1500);await p.screenshot({path:'/tmp/shot/dbg.png'});console.log(errs,await p.evaluate(()=>[...document.querySelectorAll('dialog[open]')].map(d=>d.id+d.className)));}await p.locator('#atlas-pane [data-pane="cg"] [data-cg-id="ch1"] .cg-thumb').first().waitFor();
if(SHOT){await p.waitForTimeout(500);await p.screenshot({path:`${SHOT}/cg-go-${W}.png`});}
await clear();await p.waitForTimeout(600);
// 換存檔：一次多很多 → 不跳
await give("for(const k of ['thunder-king','director-giggle','nameless-book'])s.battle.stages[k]={clears:1,tries:1,stars:3,firstAt:'2026-12-01T04:00:00.000Z'};");await p.waitForTimeout(2000);assert.equal(await card('cg').count(),0,'一次多一大堆不跳');
// 每一組都有小劇情，說話的都是合照裡的人
assert.deepEqual(await p.evaluate(async()=>{const {TEAM_BONDS}=await import('/js/team-bonds.js');return TEAM_BONDS.filter(x=>!x.story?.length||x.story.some(([no,t])=>!x.nos.includes(no)||!t)).map(x=>x.id);}),[]);
assert.deepEqual(errs,[]);console.log('done-fx-atlas ok');await b.close();})().catch(e=>{console.error(e);process.exit(1);});
