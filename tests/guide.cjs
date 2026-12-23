// 玩家指引：照解鎖表逐步出現（健檢 E7）、新功能提示、第一次打開的小恐龍解說（只一次）、手記第一天 8 個入口以內、已在玩的人一樣都不少。位數的規則測試在 tests/unlock-table.mjs
const {chromium,devices}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const c=await b.newContext({...devices['Pixel 7'],reducedMotion:'reduce'});await c.addInitScript(()=>{window.__testGuide=true;});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const key='siang-collector:v1';const save=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
await p.goto('http://127.0.0.1:8000');await p.click('#intro-ok');await p.locator('#intro').waitFor({state:'hidden'});await p.waitForTimeout(600);
// 世界愛滋日期間（12/1～12/7）一進遊戲會送紅絲帶・小湘：送的卡不算孵到的，出門還是不解鎖、教學還是從認識蛋開始
if(await p.locator('#reveal[open]').waitFor({timeout:6000}).then(()=>true,()=>false)){await p.click('#reveal-ok');await p.waitForTimeout(400);assert.equal(await p.getAttribute('#tutorial-coach','data-step'),'egg');}
// brand-new player: no 出門 / 轉盤 / 討伐 yet
let s=await save();assert.deepEqual(s.guide.unlocked,[]);
assert(await p.locator('#home-errand').isHidden());assert(await p.locator('#home-wheel').isHidden());
const entries=()=>p.evaluate(()=>[...document.querySelectorAll('#nav .nav__item')].filter(n=>n.checkVisibility()).map(n=>n.id||n.dataset.view));
await p.click('#open-center');assert(await p.locator('#open-battle').isHidden());assert(await p.locator('#open-errands').isHidden());
assert((await entries()).length<=8,'還沒認識人：手記 8 個以內 '+(await entries()).join());assert.match(await p.textContent('#nav-next'),/再認識 1 位，就會打開「出門」。/);assert(await p.locator('.nav-group h3').first().isHidden(),'入口少的時候不分組');
await p.click('#close-center').catch(()=>p.keyboard.press('Escape'));
// first Siang → 出門 unlocks with a popup
await p.evaluate(k=>{const s=JSON.parse(localStorage.getItem(k));s.dex={'001':{at:'x'}};s.hatched=1;s.tutorial=null;localStorage.setItem(k,JSON.stringify(s));localStorage.setItem('siang-collector:residents:v1',JSON.stringify(['001']));},key);
await p.reload();await p.locator('#unlock-dialog[open]').waitFor({timeout:6000});assert.match(await p.textContent('#unlock-title'),/出門/);
if(process.env.SHOT) await p.screenshot({path:process.env.SHOT});assert(await p.locator('#unlock-more').isHidden());
await p.click('#unlock-go');await p.locator('#errand-dialog[open]').waitFor();
// first-open tip, once
await p.locator('.guide-tip[data-tip="errand"]').waitFor();assert(await p.locator('#errand-dialog .errand-tabs').isHidden(),'battle tab hidden while locked');
await p.click('.guide-tip[data-tip="errand"] .guide-tip__ok');await p.waitForTimeout(200);
s=await save();assert(s.guide.seen.includes('errand'));assert(s.guide.unlocked.includes('errand'));
await p.click('#close-errands');await p.click('#home-errand');await p.waitForTimeout(200);assert.equal(await p.locator('.guide-tip[data-tip="errand"]').count(),0,'tip only once');
await p.click('#close-errands');
// 認識一位：手記還是 8 個以內，設定收成一行，點開才展開；化石還沒有就不佔位子
await p.click('#open-center');assert((await entries()).length<=8,'認識 1 位：手記 8 個以內 '+(await entries()).join());assert.match(await p.textContent('#nav-next'),/再認識 1 位，就會打開「小恐龍轉盤」。/);
assert(await p.locator('#nav-settings-list').isHidden());await p.click('#nav-fold');assert(await p.locator('#open-tutorial').isVisible());await p.click('#nav-fold');assert(await p.locator('#open-tutorial').isHidden());await p.click('#close-center');
assert(await p.locator('#chip-fossil').isHidden());
// 首頁右邊：轉盤還沒打開，骰命往上補一格，中間不空
const gap=await p.evaluate(()=>{const y=[...document.querySelectorAll('#companion-room > .room-letter')].filter(n=>n.checkVisibility()).map(n=>Math.round(n.getBoundingClientRect().top)).sort((a,b)=>a-b);return y.slice(1).map((v,i)=>v-y[i]);});assert(gap.every(g=>Math.abs(g-46)<=2),'右邊按鈕間隔 '+gap.join());
// 一次認識到第三位：先跳轉盤、再跳討伐，跟著出現的只在第一張提一次
const meet=nos=>p.evaluate(([k,nos])=>{const s=JSON.parse(localStorage.getItem(k));for(const no of nos)s.dex[no]={at:'x'};localStorage.setItem(k,JSON.stringify(s));},[key,nos]);
const popups=async n=>{const out=[];for(let i=0;i<n;i++){await p.locator('#unlock-dialog[open]').waitFor({timeout:6000});out.push([await p.textContent('#unlock-title'),await p.locator('#unlock-more').isVisible()?await p.textContent('#unlock-more'):'']);await p.click('#unlock-later');await p.waitForTimeout(100);}return out;};
await meet(['005','016']);
await p.goto('http://127.0.0.1:8000/#home');await p.reload();
assert.deepEqual(await popups(2),[['新功能：小恐龍轉盤','手記裡也多了：成就、月簽到、羈絆與插畫圖鑑、外出合照、分享書頁'],['新功能：討伐','']]);
assert(await p.locator('#home-wheel').isVisible());assert(await p.locator('#home-sudoku').isHidden());
await p.click('#home-errand');await p.locator('#errand-dialog[open]').waitFor();assert(await p.locator('#tab-battle').isVisible());assert(await p.locator('#tab-atlas').isVisible());assert(await p.locator('#tab-kitchen').isHidden(),'廚房要認識 4 位');await p.click('#close-errands');
// 化石先拿到了、交換所還沒開：按了說還差幾位
await p.evaluate(k=>{const s=JSON.parse(localStorage.getItem(k));s.fossils=5;localStorage.setItem(k,JSON.stringify(s));},key);await p.reload();await p.locator('#chip-fossil').waitFor();await p.click('#chip-fossil');await p.waitForTimeout(200);assert.match(await p.textContent('#toast'),/再認識 4 位，就會打開「化石交換所」。/);assert.equal(await p.locator('#fossil-shop[open], #fossils[open]').count(),0);
// 第 4 位：廚房。「去看看」直接翻到廚房那頁
await meet(['008']);await p.reload();await p.locator('#unlock-dialog[open]').waitFor({timeout:6000});assert.match(await p.textContent('#unlock-title'),/廚房/);await p.click('#unlock-go');await p.locator('#errand-dialog[open]').waitFor();assert.equal(await p.getAttribute('#tab-kitchen','aria-selected'),'true');await p.locator('.guide-tip[data-tip="kitchen"] .guide-tip__ok').click();await p.click('#close-errands');
await p.evaluate(async k=>{const g=await import('/js/guide.js');const s=JSON.parse(localStorage.getItem(k));s.guide.seen=s.guide.seen.filter(x=>x!=='kitchen');s.guide.unlocked=[...new Set([...s.guide.unlocked,'research'])];localStorage.setItem(k,JSON.stringify(s));},key);await p.goto('http://127.0.0.1:8000/#home');await p.reload();await p.waitForTimeout(500);
// established players get everything unlocked without popups
const est=await p.evaluate(async()=>{const g=await import('/js/guide.js');const s={hatched:5,dex:{'001':{},'002':{}}};g.ensureGuide(s);return s.guide.unlocked.length===g.GATED.length;});assert(est);
// guide page lists features
await p.click('#open-center');await p.click('#nav-fold');await p.click('#open-tutorial');await p.locator('#tutorial-guide[open]').waitFor();assert.match(await p.textContent('#guide-features'),/故事檔案館（還沒出現）/);
// 12/1 新系統：指南列出廚房、羈絆與插畫圖鑑、研究室、化石交換所、稱號櫃、骰命之書、問題反饋；廚房第一次打開有解說
const gf=await p.textContent('#guide-features');for(const n of ['廚房','羈絆與插畫圖鑑','研究室','化石交換所','稱號櫃','骰命之書','問題反饋'])assert(gf.includes(n),n);
assert.match(gf,/「主線」「活動」「支線」/);
if(process.env.SHOT3){await p.locator('#guide-features').scrollIntoViewIfNeeded();await p.screenshot({path:process.env.SHOT3});}
await p.click('#close-tutorial');await p.click('#home-errand');await p.locator('#errand-dialog[open]').waitFor();await p.click('#tab-kitchen');
await p.locator('.guide-tip[data-tip="kitchen"]').waitFor();if(process.env.SHOT4) await p.screenshot({path:process.env.SHOT4});
await p.click('.guide-tip[data-tip="kitchen"] .guide-tip__ok');await p.click('#tab-atlas');await p.locator('.guide-tip[data-tip="atlas"]').waitFor();await p.click('.guide-tip[data-tip="atlas"] .guide-tip__ok');
await p.click('#tab-kitchen');await p.waitForTimeout(200);assert.equal(await p.locator('.guide-tip[data-tip="kitchen"]').count(),0,'kitchen tip only once');
s=await save();assert(s.guide.seen.includes('kitchen')&&s.guide.seen.includes('atlas'));await p.click('#close-errands');
// 研究室、骰命之書第一次打開也有解說；離開骰命之書解說會收起來
await p.goto('http://127.0.0.1:8000/#research');await p.locator('.guide-tip[data-tip="research"]').waitFor();
await p.goto('http://127.0.0.1:8000/#dice');await p.locator('.guide-tip[data-tip="dice"]').waitFor();if(process.env.SHOT5) await p.screenshot({path:process.env.SHOT5});
await p.evaluate(()=>{location.hash='#home';});await p.waitForTimeout(300);assert.equal(await p.locator('.guide-tip[data-tip="dice"]').count(),0,'dice tip removed off-view');
assert.equal(errs.length,0,errs.join('\n'));console.log('guide: unlock table popups, one-time tips, journal of 8, fossil chip, established players keep everything PASS');await b.close();})().catch(e=>{console.error(e);process.exit(1)});
