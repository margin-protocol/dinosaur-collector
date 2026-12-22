// 沒有邀請碼也能寄（湘 12/1）：訪客碼、只收照片、防濫用；給所有人的委託；問題反饋（回報問題只寫字／分享生活）→ 審核室 → 回覆／通過
const {chromium}=require('playwright'),assert=require('node:assert/strict');const {spawn}=require('node:child_process');
(async()=>{const api=spawn('node',['server/dev-server.mjs','8796'],{stdio:'ignore'});await new Promise(r=>setTimeout(r,1200));
const API='http://127.0.0.1:8796';
try{
const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const opts={viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'}; // 12/2：Service Worker 會繞過換公鑰的路由
const errs=[];
// 審核室：通行碼、印章、出一題給所有人
const rc=await b.newContext(opts);await rc.addInitScript(a=>{globalThis.SIANG_API_OVERRIDE=a;},API);const r=await rc.newPage();r.on('pageerror',e=>errs.push('review: '+e.message));
await r.goto('http://127.0.0.1:8000/review.html');await r.locator('#rv-claim').click();await r.locator('#rv-backup:not([hidden])').waitFor();
const reviewer=await r.locator('#rv-backup-text').inputValue();await r.locator('#rv-backup-done').click();
await r.locator('#key-generate').click();await r.waitForFunction(()=>!document.getElementById('mission-create').disabled);const pub=JSON.parse(await r.inputValue('#key-public'));
await r.locator('#tab-make').click();await r.locator('#mission-everyone').check();await r.locator('#mission-title').fill('拍一朵花');await r.locator('#mission-create').click();
await r.waitForFunction(()=>/出給所有人/.test(document.getElementById('mission-status').textContent));

// 後台規則（從遊戲網址打）
const gc=await b.newContext(opts);await gc.addInitScript(a=>{globalThis.SIANG_API_OVERRIDE=a;},API);
await gc.route('**/js/reviewer-key.js',route=>route.fulfill({contentType:'text/javascript',body:`export const REVIEWER_PUBLIC_JWK = ${JSON.stringify(pub)};`}));
const g=await gc.newPage();g.on('pageerror',e=>errs.push('game: '+e.message));
await g.goto('http://127.0.0.1:8000');await g.click('#intro-ok');await g.locator('#intro').waitFor({state:'hidden'});
process.env.DBG&&console.error('rules');const rules=await g.evaluate(async a=>{
  const pub=await (await fetch(a+'/missions')).json();
  const mk=async()=>{const r=await fetch(a+'/guest',{method:'POST'});return {status:r.status,...(await r.json())};};
  const one=await mk();const h={Authorization:'Bearer '+one.token};
  const st=async(m,p,body,type)=>(await fetch(`${a}${p}`,{method:m,headers:{...h,...(type?{'Content-Type':type}:{})},body})).status;
  const cv=document.createElement('canvas');cv.width=cv.height=40;const jpg=await new Promise(r=>cv.toBlob(r,'image/jpeg',.8));
  const mid=pub.missions[0].payload.id;
  return {pub:pub.missions.length,me:await (await fetch(a+'/me',{headers:h})).json(),
    ls:(await (await fetch(a+'/ls/missions',{headers:h})).json()).map(f=>f.name),
    backup:await st('PUT','/f/backups/x.json','{}','application/json'),readBackup:await st('GET','/f/backups/x.json'),
    notJpg:await st('PUT',`/f/postcards/20261201000000-aaaa.jpg`,new Blob(['hello']),'image/jpeg'),
    noMission:await st('PUT',`/f/submissions/nope-1234/abcdef12.jpg`,jpg,'image/jpeg'),
    ok:await st('PUT',`/f/submissions/${mid}/abcdef12.jpg`,jpg,'image/jpeg'),
    again:await st('PUT',`/f/submissions/${mid}/abcdef12.jpg?overwrite=1`,jpg,'image/jpeg'),
    del:await st('DELETE',`/f/submissions/${mid}/abcdef12.jpg`),
    admin:await st('GET','/admin/players'),
    more:[(await mk()).status,(await mk()).status,(await mk()).status,(await mk()).status,(await mk()).status]};
},API);
assert.equal(rules.pub,1,'公開委託');assert.equal(rules.me.role,'guest');assert.deepEqual(rules.ls,[`${(await g.evaluate(async a=>(await (await fetch(a+'/missions')).json()).missions[0].payload.id,API))}.json`],'訪客看得到給所有人的委託');
assert.equal(rules.backup,403);assert.equal(rules.readBackup,403);assert.equal(rules.notJpg,415);assert.equal(rules.noMission,404);assert.equal(rules.ok,201);assert.equal(rules.again,403);assert.equal(rules.del,403);assert.equal(rules.admin,403);
assert.deepEqual(rules.more,[200,200,200,200,429],'同一個網路一天最多 5 組');
assert.equal((await fetch(API+'/guest',{method:'POST'})).status,403,'不是遊戲網址不給');
assert.equal(errs.length,0,errs.join('\n'));await b.close();
api.kill();await new Promise(r=>setTimeout(r,300));
}catch(e){api.kill();throw e;}
})().then(()=>part2()).catch(e=>{console.error(e);process.exit(1)});

// 第二段：全新後台，遊戲端完整流程
async function part2(){process.env.DBG&&console.error('part2');const errs=[]; // 12/2：第二段要有自己的錯誤清單
const api=spawn('node',['server/dev-server.mjs','8795'],{stdio:'ignore'});await new Promise(r=>setTimeout(r,1200));
const API='http://127.0.0.1:8795';
try{
const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const opts={viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'}; // 12/2：Service Worker 會繞過換公鑰的路由const errs=[];
const rc=await b.newContext(opts);await rc.addInitScript(a=>{globalThis.SIANG_API_OVERRIDE=a;},API);const r=await rc.newPage();r.on('pageerror',e=>errs.push('review: '+e.message));
await r.goto('http://127.0.0.1:8000/review.html');await r.locator('#rv-claim').click();await r.locator('#rv-backup:not([hidden])').waitFor();await r.locator('#rv-backup-done').click();
await r.locator('#key-generate').click();await r.waitForFunction(()=>!document.getElementById('mission-create').disabled);const pub=JSON.parse(await r.inputValue('#key-public'));
await r.locator('#tab-make').click();await r.locator('#mission-everyone').check();await r.locator('#mission-title').fill('拍一朵花');await r.locator('#mission-create').click();
await r.waitForFunction(()=>/出給所有人/.test(document.getElementById('mission-status').textContent));
const gc=await b.newContext(opts);await gc.addInitScript(a=>{globalThis.SIANG_API_OVERRIDE=a;},API);
await gc.route('**/js/reviewer-key.js',route=>route.fulfill({contentType:'text/javascript',body:`export const REVIEWER_PUBLIC_JWK = ${JSON.stringify(pub)};`}));
const g=await gc.newPage();g.on('pageerror',e=>errs.push('game: '+e.message));const key='siang-collector:v1';const save=()=>g.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
await g.goto('http://127.0.0.1:8000');await g.click('#intro-ok');await g.locator('#intro').waitFor({state:'hidden'});
assert.equal(await g.evaluate(()=>localStorage.getItem('siang-collector:cloud:v1')),null,'沒有邀請碼');
const png=Buffer.from(await g.evaluate(()=>{const cv=document.createElement('canvas');cv.width=cv.height=60;const x=cv.getContext('2d');x.fillStyle='#f9a';x.fillRect(0,0,60,60);return cv.toDataURL('image/png').split(',')[1];}),'base64');
process.env.DBG&&console.error('game');// 委託：沒連雲端也看得到、能上傳
await g.evaluate(()=>document.getElementById('open-missions').click());await g.locator('#missions-dialog[open]').waitFor();
await g.waitForFunction(()=>/拍一朵花/.test(document.getElementById('missions-list').textContent));
await g.evaluate(()=>document.querySelector('#missions-list .commission .btn').click());
await g.setInputFiles('#mission-input',{name:'flower.png',mimeType:'image/png',buffer:png});
await g.waitForFunction(()=>/上傳好了/.test(document.getElementById('missions-status').textContent));
assert.match(await g.evaluate(()=>JSON.parse(localStorage.getItem('siang-collector:guest:v1')).token),/^GUEST-/,'訪客碼只存在這支手機');
let s=await save();assert.ok(Object.values(s.missions.pending)[0].guest);assert.ok(!JSON.stringify(s).includes('GUEST-'),'訪客碼不進存檔');
await g.evaluate(()=>document.getElementById('missions-dialog').close());
process.env.DBG&&console.error('feedback');// 問題反饋：預設回報問題，只寫字也能送；分享生活要照片
await g.evaluate(()=>document.getElementById('open-postcard').click());await g.locator('#postcard-dialog[open]').waitFor();
assert.equal(await g.textContent('#postcard-title'),'問題反饋');assert.equal(await g.getAttribute('[data-postcard-kind=bug]','aria-pressed'),'true');
await g.fill('#postcard-text','討伐按了沒反應');await g.click('#postcard-send');await g.waitForFunction(()=>/收到了/.test(document.getElementById('postcard-status').textContent));
await g.click('[data-postcard-kind=life]');await g.click('#postcard-send');assert.match(await g.textContent('#postcard-status'),/先選/);
await g.setInputFiles('#postcard-input',{name:'cat.png',mimeType:'image/png',buffer:png});await g.fill('#postcard-text','今天的貓');await g.click('#postcard-send');await g.waitForFunction(()=>/寄出了/.test(document.getElementById('postcard-status').textContent));
if(process.env.SHOT){await g.click('[data-postcard-kind=bug]');await g.screenshot({path:process.env.SHOT+'-game.png'});}
s=await save();assert.equal(s.memories.filter(m=>m.kind==='postcard'&&m.guest).length,2);
process.env.DBG&&console.error('inbox');// 審核室：訪客出現在收件匣
await r.locator('#tab-inbox').click();await r.reload();await r.waitForFunction(()=>document.querySelectorAll('#inbox-list .inbox-item').length===3,null,{timeout:15000});
const inbox=await r.textContent('#inbox-list');assert.match(inbox,/訪客/);assert.match(inbox,/🐞 問題回報/);assert.match(inbox,/討伐按了沒反應/);assert.match(inbox,/📮 分享生活/);assert.match(inbox,/裝置：/);
assert.equal(await r.locator('.inbox-item[data-kind=postcard]').filter({hasText:'討伐按了沒反應'}).locator('img').count(),0,'只寫字的沒有照片框');
if(process.env.SHOT) await r.screenshot({path:process.env.SHOT+'-review.png',fullPage:true});
const bug=r.locator('.inbox-item').filter({hasText:'討伐按了沒反應'});await bug.locator('textarea').fill('謝謝！已經修好了');await bug.locator('.btn',{hasText:'蓋章回覆'}).click();
await r.waitForFunction(()=>/回覆了/.test(document.getElementById('inbox-status').textContent));
const m=r.locator('.inbox-item[data-kind=mission]');await m.locator('.btn',{hasText:'通過'}).click();await r.waitForFunction(()=>/已通過/.test(document.getElementById('inbox-status').textContent));
process.env.DBG&&console.error('back');// 遊戲收到回覆與通過
await g.reload();await g.waitForFunction(k=>{const s=JSON.parse(localStorage.getItem(k));return s.memories.some(m=>m.note==='謝謝！已經修好了')&&s.memories.some(m=>m.kind==='mission');},key,{timeout:15000});
s=await save();const mm=s.memories.find(m=>m.kind==='mission');assert.ok(mm.guest&&mm.photo);
assert.equal(errs.length,0,errs.join('\n'));
console.log('guest-photos: guest token rules, abuse limits, public missions, text-only bug report, life share, review inbox, reply/approve back to game PASS');
await b.close();
}finally{api.kill();}
process.exit(0);
}
