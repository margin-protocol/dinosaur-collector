// 後台寄禮物（湘 12/8）：營運「玩家」個人頁直接寄能量／化石／討伐徽章（自己填數量、按兩次才寄），遊戲收到附禮物的紙條、按「收下禮物」領一次
// 也檢查舊版遊戲已經收過（看不懂 rewards、沒附禮物）的紙條，新版會再看一次把禮物找回來。SHOT=路徑前綴 存截圖；WIDTH 換寬度。
const {chromium}=require('playwright'),assert=require('node:assert/strict');const {spawn}=require('node:child_process');
(async()=>{const port=8796;const api=spawn('node',['server/dev-server.mjs',String(port)],{stdio:'ignore'});await new Promise(r=>setTimeout(r,1200));
const API=`http://127.0.0.1:${port}`;
try{
const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const width=Number(process.env.WIDTH||390);
const opts={viewport:{width,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce',timezoneId:'Asia/Taipei',serviceWorkers:'block',deviceScaleFactor:process.env.SHOT?2:1};
const errs=[];
const rc=await b.newContext(opts);await rc.addInitScript(a=>{globalThis.SIANG_API_OVERRIDE=a;},API);
await rc.route('https://raw.githubusercontent.com/**',r=>r.fulfill({contentType:'application/json',body:'[]'}));
const r=await rc.newPage();r.on('pageerror',e=>errs.push('review:'+e.message));
await r.goto('http://127.0.0.1:8000/review.html');
await r.locator('#tab-setup').click();
await r.locator('#rv-claim').click();await r.locator('#rv-backup:not([hidden])').waitFor();await r.locator('#rv-backup-done').click();
await r.click('#key-generate');await r.waitForFunction(()=>document.querySelector('#key-public').value.length>20);
const pub=JSON.parse(await r.inputValue('#key-public'));
await r.locator('#player-add').click();await r.locator('#rv-new-name').fill('朋朋');await r.locator('#rv-new button[type=submit]').click();
await r.waitForFunction(()=>document.querySelector('#rv-invite-hint').textContent.includes('朋朋'));const invite=await r.locator('#rv-invite-text').inputValue();
// 個人頁 → 寄禮物
await r.locator('#tab-ops').click();await r.locator('#ops-views').waitFor();
await r.locator('#ops-views [data-ops-view=players]').click();
await r.locator('#pl-filter [data-filter=all]').click();
await r.locator('#pl-list .pl',{hasText:'朋朋'}).locator('.pl-row').click();await r.locator('#pl-detail h2').waitFor();
assert.ok(await r.locator('#pl-gift').isHidden(),'預設收起');
await r.click('#pl-gift-open');await r.locator('#pl-gift').waitFor();
assert.ok(await r.locator('#pl-gift-send').isDisabled(),'沒填數量不能寄');
await r.fill('#pl-gift-energy','150');
await r.locator('#pl-gift .gf__tile',{hasText:'化石'}).getByRole('button',{name:'+50'}).click();
await r.locator('#pl-gift .gf__tile',{hasText:'化石'}).getByRole('button',{name:'+10'}).click();
await r.locator('#pl-gift .gf__tile',{hasText:'討伐徽章'}).getByRole('button',{name:'+20'}).click();
assert.equal(await r.inputValue('#pl-gift-fossils'),'60');
assert.match(await r.textContent('#pl-gift-preview'),/朋朋會收到：150 能量、60 化石碎片、20 枚討伐徽章/);
// 蛋：約會蛋 2 顆、異世之蛋 +1、指定居民 001
await r.fill('#pl-gift-egg-date','2');await r.locator('#pl-gift .gf__tile',{hasText:'異世之蛋'}).getByRole('button',{name:'+1'}).click();await r.selectOption('#pl-gift-char','001');
assert.match(await r.textContent('#pl-gift-preview'),/一顆異世之蛋、2 顆約會蛋、一顆紀念蛋（裡面是.+）/);
// 超過 8 樣不能寄
for(const id of ['wish','weather','star'])await r.fill(`#pl-gift-egg-${id}`,'1');
assert.match(await r.textContent('#pl-gift-preview'),/最多 8 樣/);assert.ok(await r.locator('#pl-gift-send').isDisabled());
for(const id of ['wish','weather','star'])await r.fill(`#pl-gift-egg-${id}`,'');
await r.fill('#pl-gift-body','謝謝你幫忙抓 bug！');
if(process.env.SHOT)await r.screenshot({path:`${process.env.SHOT}-review.png`,fullPage:true});
assert.equal(await r.evaluate(()=>document.documentElement.scrollWidth),width,'no horizontal scroll');
await r.click('#pl-gift-send');assert.match(await r.textContent('#pl-gift-send'),/再按一次寄給朋朋/);
await r.click('#pl-gift-send');await r.waitForFunction(()=>/寄出了/.test(document.getElementById('pl-gift-status').textContent));
await r.waitForFunction(()=>/湘寄來的小禮物（🎁 150 能量、60 化石碎片、20 枚討伐徽章、一顆異世之蛋、2 顆約會蛋/.test(document.querySelector('.pl-tl').textContent));
if(process.env.SHOT)await r.screenshot({path:`${process.env.SHOT}-review-sent.png`,fullPage:true});
// 遊戲：朋朋用邀請碼
const gc=await b.newContext(opts);await gc.addInitScript(([a,tok])=>{globalThis.SIANG_API_OVERRIDE=a;if(!localStorage.getItem('siang-collector:cloud:v1'))localStorage.setItem('siang-collector:cloud:v1',JSON.stringify({kind:'siang',token:tok}));},[API,invite]);
await gc.route('**/js/reviewer-key.js',route=>route.fulfill({contentType:'text/javascript',body:`export const REVIEWER_PUBLIC_JWK = ${JSON.stringify(pub)};`}));
const g=await gc.newPage();g.on('pageerror',e=>errs.push('game:'+e.message));await g.goto('http://127.0.0.1:8000');await g.click('#intro-ok');await g.locator('#intro').waitFor({state:'hidden'});
const save=()=>g.evaluate(()=>JSON.parse(localStorage.getItem('siang-collector:v1')));
await g.waitForFunction(()=>JSON.parse(localStorage.getItem('siang-collector:v1')).letters.mail.length>0,null,{timeout:15000});
let s=await save();const before={energy:s.energy,fossils:s.fossils||0,badges:s.battle?.badges||0};
const mail=s.letters.mail[0];assert.equal(mail.title,'湘寄來的小禮物');assert.deepEqual(mail.gifts.map(x=>x.type),['energy','fossils','badges','egg','egg','character']);assert.ok(!mail.giftAt);
await g.waitForTimeout(400);
await g.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));
await g.click('#home-letter');await g.locator('#letter-box[open]').waitFor();await g.locator('.letter-item.is-mail').click();await g.locator('#letter-read[open]').waitFor();
assert.match(await g.textContent('#letter-read-body'),/謝謝你幫忙抓 bug/);
assert.equal(await g.locator('#letter-read-chips .gift-chip').count(),6);assert.match(await g.textContent('#letter-read-chips'),/×2\s*約會蛋/);assert.match(await g.textContent('#letter-read-chips'),/×20\s*討伐徽章/);
s=await save();assert.ok(!s.letters.mail[0].giftAt,'打開不會自動領，要按收下');
if(process.env.SHOT)await g.screenshot({path:`${process.env.SHOT}-game.png`});
await g.click('#letter-read-claim');await g.waitForFunction(()=>JSON.parse(localStorage.getItem('siang-collector:v1')).letters.mail[0].giftAt);
s=await save();assert.equal(s.energy,before.energy+150);assert.equal(s.fossils,before.fossils+60);assert.equal(s.battle.badges,before.badges+20);
assert.deepEqual(s.gifts.eggs.map(e=>e.character?`c${e.character}`:e.egg).sort(),['c001','cipher','date','date']);
assert.match(await g.textContent('#letter-read-claim'),/已收下/);
// 再按一次／重開不會再給
await g.reload();await g.waitForTimeout(1500);s=await save();assert.equal(s.battle.badges,before.badges+20);assert.equal(s.letters.mail.length,1);
// 舊版遊戲收過的紙條（giftScan 但沒 rwScan、沒禮物）→ 新版再看一次把禮物找回來
await g.evaluate(()=>{const s=JSON.parse(localStorage.getItem('siang-collector:v1'));const m=s.letters.mail[0];delete m.gifts;delete m.giftAt;delete m.rwScan;m.giftScan=true;localStorage.setItem('siang-collector:v1',JSON.stringify(s));});
await g.reload();await g.waitForFunction(()=>JSON.parse(localStorage.getItem('siang-collector:v1')).letters.mail[0].gifts?.length===6,null,{timeout:15000});
assert.deepEqual(errs,[]);
await b.close();console.log('player-gift: send energy/fossils/badges from player page, game claims once, old-version letters recovered PASS');
}finally{api.kill();}
})().catch(e=>{console.error(e);process.exit(1);});
