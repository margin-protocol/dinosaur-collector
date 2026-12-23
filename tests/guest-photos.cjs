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
    del:await st('DELETE',`/f/submissions/${mid}/abcdef12.jpg`),delBackup:await st('DELETE','/f/backups/x.json'),
    admin:await st('GET','/admin/players'),
    more:[(await mk()).status,(await mk()).status,(await mk()).status,(await mk()).status,(await mk()).status]};
},API);
assert.equal(rules.pub,1,'公開委託');assert.equal(rules.me.role,'guest');assert.deepEqual(rules.ls,[`${(await g.evaluate(async a=>(await (await fetch(a+'/missions')).json()).missions[0].payload.id,API))}.json`],'訪客看得到給所有人的委託');
assert.equal(rules.backup,403);assert.equal(rules.readBackup,403);assert.equal(rules.notJpg,415);assert.equal(rules.noMission,404);assert.equal(rules.ok,201);assert.equal(rules.again,403);assert.equal(rules.admin,403);
assert.equal(rules.del,200,'自己寄的可以收回（湘 12/23）');assert.equal(rules.delBackup,403,'其他資料夾不能刪');
assert.deepEqual(rules.more,[200,200,200,200,429],'同一個網路一天最多 5 組');
assert.equal((await fetch(API+'/guest',{method:'POST'})).status,403,'不是遊戲網址不給');
assert.equal(errs.length,0,errs.join('\n'));await b.close();
api.kill();await new Promise(r=>setTimeout(r,300));
}catch(e){api.kill();throw e;}
})().then(()=>part2()).then(()=>part3()).then(()=>process.exit(0)).catch(e=>{console.error(e);process.exit(1)});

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
}

// 第三段（湘 12/23）：訪客的照片放 30 天自動刪、信箱滿了還能只寄文字、寄的人自己收回；邀請碼玩家的照片不會自動刪
async function part3(){
const API='http://127.0.0.1:8794',KEY='siang-collector:v1',DAY=864e5,errs=[];
const api=spawn('node',['server/dev-server.mjs','8794'],{stdio:'ignore'});await new Promise(r=>setTimeout(r,1200));
const step=t=>process.env.DBG&&console.error(t);
const dev=async(path,body)=>assert.equal((await fetch(`${API}/__dev/${path}`,{method:'POST',body})).status,200);
try{
const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const open=async(name)=>{const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'});await c.addInitScript(a=>{globalThis.SIANG_API_OVERRIDE=a;},API);const p=await c.newPage();p.setDefaultTimeout(15000);p.on('pageerror',e=>errs.push(`${name}: ${e.message}`));return [c,p];};
const says=(p,id,re)=>p.waitForFunction(([i,r])=>new RegExp(r).test(document.getElementById(i).textContent),[id,re.source]).catch(async()=>assert.fail(`#${id} 應該出現 ${re}，現在是「${await p.textContent('#'+id)}」`));

// 審核室：兩個給所有人的委託、一位有邀請碼的朋友
const [,r]=await open('review');await r.goto('http://127.0.0.1:8000/review.html');await r.locator('#rv-claim').click();await r.locator('#rv-backup:not([hidden])').waitFor();
const reviewer=await r.inputValue('#rv-backup-text');await r.locator('#rv-backup-done').click();
await r.locator('#key-generate').click();await r.waitForFunction(()=>!document.getElementById('mission-create').disabled);const pub=await r.inputValue('#key-public');
await r.locator('#tab-make').click();await r.locator('#mission-everyone').check();
for(const t of ['拍一朵花','今天的天空']){await r.locator('#mission-title').fill(t);await r.locator('#mission-create').click();await r.waitForFunction(()=>document.getElementById('mission-title').value===''&&/出給所有人/.test(document.getElementById('mission-status').textContent));}
await r.locator('#tab-inbox').click();
const admin=async(path,player,opt={})=>(await fetch(API+path,{...opt,headers:{Authorization:`Bearer ${reviewer}`,...(player?{'X-Player':player}:{})}})).json();
const friend=await admin('/admin/players','',{method:'POST',body:JSON.stringify({name:'朋友'})});
const missions=(await admin('/ls/shared/missions')).map(f=>f.name.slice(0,-5));
const inbox=async(n)=>{await r.reload();await r.waitForFunction(k=>document.querySelectorAll('#inbox-list .inbox-item').length===k&&!document.querySelector('#inbox-list .is-loading'),n).catch(async()=>assert.fail(`收件匣應該有 ${n} 張，現在是「${await r.locator('#inbox-list').innerText()}」`));};
const item=(t)=>r.locator('#inbox-list .inbox-item',{hasText:t});

// 遊戲
const play=async(name,token)=>{const [c,g]=await open(name);
  await c.route('**/js/reviewer-key.js',x=>x.fulfill({contentType:'text/javascript',body:`export const REVIEWER_PUBLIC_JWK = ${pub};`}));
  if(token)await c.addInitScript(t=>localStorage.setItem('siang-collector:cloud:v1',JSON.stringify({kind:'siang',token:t})),token);
  await g.goto('http://127.0.0.1:8000');await g.click('#intro-ok');await g.locator('#intro').waitFor({state:'hidden'});
  await g.evaluate(k=>{const s=JSON.parse(localStorage.getItem(k));s.tutorial=null;s.hatched=1;s.dex={'001':{at:'2026-12-01T00:00:00Z'}};localStorage.setItem(k,JSON.stringify(s));},KEY);await g.reload();
  const png=Buffer.from(await g.evaluate(()=>{const cv=document.createElement('canvas');cv.width=cv.height=60;const x=cv.getContext('2d');x.fillStyle='#f9a';x.fillRect(0,0,60,60);return cv.toDataURL('image/png').split(',')[1];}),'base64');
  const pick=sel=>g.setInputFiles(sel,{name:'p.png',mimeType:'image/png',buffer:png});
  const card=t=>g.locator('#missions-list .commission',{hasText:t});
  return {c,g,card,save:()=>g.evaluate(k=>JSON.parse(localStorage.getItem(k)),KEY),
    close:()=>g.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close())),
    async missions(){await g.evaluate(()=>document.getElementById('open-missions').click());await g.waitForFunction(()=>document.querySelectorAll('#missions-list .commission').length===2&&!/同步中/.test(document.getElementById('missions-status').textContent));},
    async shoot(t){await card(t).getByRole('button',{name:'拍照上傳'}).click();await pick('#mission-input');},
    async feedback(kind,text,photo){await g.evaluate(()=>{if(!document.getElementById('postcard-dialog').open)document.getElementById('open-postcard').click();});await g.evaluate(()=>document.querySelectorAll('.guide-tip, .fg-tip').forEach(n=>n.remove()));await g.click(`[data-postcard-kind=${kind}]`);await g.fill('#postcard-text',text);if(photo)await pick('#postcard-input');await g.click('#postcard-send');},
    async memory(t){await g.evaluate(()=>{if(!document.getElementById('memories-dialog').open)document.getElementById('open-memories').click();});await g.locator('#memories-grid .memory',{hasText:t}).click();await g.locator('#memory-view[open]').waitFor();}};
};
const me=await play('game');const {g}=me;
let guest='';const box=async(id=guest)=>(await Promise.all(['postcards',...missions.map(m=>`submissions/${m}`)].map(d=>admin(`/ls/${d}`,id)))).flat().map(f=>f.path).sort();

step('take back while waiting');
await me.missions();assert.equal(await g.textContent('#missions-keep'),'照片放 30 天會自動刪除，也可以自己收回。');
await me.shoot('拍一朵花');await says(g,'missions-status',/上傳好了/);guest=(await admin('/admin/guests'))[0].id;assert.equal((await box()).length,2);
await inbox(1);assert.match(await item('拍一朵花').innerText(),/照片再 30 天自動刪/);await says(r,'inbox-usage',/^訪客的照片放 30 天自動刪。今天收了 0\.1 MB（一天最多 60），現在一共 0\.1 MB（最多 200）。$/);
const flower=me.card('拍一朵花');await flower.locator('.take-back__open').click();assert.match(await flower.locator('.take-back__ask').innerText(),/湘那邊就看不到這張照片了。你可以重拍再寄。/);
await flower.getByRole('button',{name:'先不要'}).click();assert.ok(await flower.locator('.take-back__ask').isHidden());assert.equal((await box()).length,2,'先不要就是沒收回');
await flower.locator('.take-back__open').click();await flower.getByRole('button',{name:'收回',exact:true}).click();await says(g,'missions-status',/「拍一朵花」的照片收回了，湘那邊看不到了。/);
assert.deepEqual(await box(),[],'照片和文字都拿回來了');assert.deepEqual((await me.save()).missions.pending,{});assert.match(await flower.innerText(),/等你拍/);assert.equal(await flower.locator('.take-back').count(),0);
// 審核室還停在收回之前的畫面：不能蓋章，寫明收回了
await item('拍一朵花').getByRole('button',{name:'通過'}).click();await says(r,'inbox-status',/「拍一朵花」沒有蓋章：他剛剛把照片收回了。/);
assert.deepEqual(await admin('/ls/reviews',guest),[]);assert.equal(await r.textContent('.photo-gone'),'他已經收回了，這裡看不到內容。');assert.equal(await r.locator('#inbox-list img').count(),0);assert.ok(await r.locator('#inbox-count').isHidden(),'不算在待審核裡');

step('returned, take back the old one');
await me.shoot('拍一朵花');await says(g,'missions-status',/上傳好了/);await inbox(1);await item('拍一朵花').locator('textarea').fill('再靠近一點');await item('拍一朵花').getByRole('button',{name:'退回'}).click();await says(r,'inbox-status',/已退回/);
await g.reload();await g.locator('#review-result[open]').waitFor();await g.click('#review-result-ok');await me.missions();assert.match(await flower.innerText(),/被退回，可以再拍一次/);assert.equal((await box()).length,2);
await flower.getByRole('button',{name:'收回上一張'}).click();await flower.getByRole('button',{name:'收回',exact:true}).click();await says(g,'missions-status',/收回了/);assert.deepEqual(await box(),[]);assert.match(await flower.innerText(),/等你拍[^]*湘：再靠近一點/,'批註還看得到');

step('retake, approve, take back from memories');
await me.shoot('拍一朵花');await says(g,'missions-status',/上傳好了/);await inbox(1);await item('拍一朵花').getByRole('button',{name:'通過'}).click();await says(r,'inbox-status',/已通過/);
await g.reload();await g.locator('#review-result[open]').waitFor();await g.click('#review-result-ok');const won=await me.save();const photo=won.memories.find(m=>m.kind==='mission').photo;
await me.memory('拍一朵花');await g.locator('#memory-view .take-back__open').click();assert.equal(await g.textContent('#memory-view .take-back__ask p'),'收回後，湘那邊就看不到這張照片了。這支手機的小圖會留著，拿到的獎勵也不會收回。');
const back=g.locator('#memory-view').getByRole('button',{name:'收回',exact:true}),why=()=>g.waitForFunction(()=>/沒有收回成功：連不上小湘雲端/.test(document.querySelector('#memory-view .take-back__status').textContent));
await me.c.route(`${API}/**`,x=>x.abort());await back.click();await why();await me.c.unroute(`${API}/**`);
assert.ok(!(await me.save()).memories.some(m=>m.taken),'連不上就不能說收回了');assert.ok((await box()).includes(photo));
// 收到一半斷線：照片刪了、文字還在，不算收回，再按一次就好
const half=x=>x.request().method()==='DELETE'?x.abort():x.continue();await me.c.route('**/f/submissions/**.json',half);await back.click();await why();await me.c.unroute('**/f/submissions/**.json',half);assert.ok(!(await me.save()).memories.some(m=>m.taken));assert.deepEqual(await box(),[photo.replace('.jpg','.json')],'先刪照片');
await back.click();await says(g,'memory-view-back',/^2026\/12\/23 收回了，湘那邊看不到這張照片。$/);assert.deepEqual(await box(),[]);
let s=await me.save();assert.ok(s.memories.find(m=>m.photo===photo).taken);assert.ok(s.energy>=won.energy&&s.missions.status[missions.find(m=>photo.includes(m))]==='approved','獎勵和完成紀錄都留著');
await g.click('#close-memory-view');const cell=g.locator('#memories-grid .is-taken');assert.match(await cell.innerText(),/拍一朵花\s*已收回/);await g.waitForFunction(()=>/^data:image/.test(document.querySelector('#memories-grid .is-taken img').src)&&document.querySelector('#memories-grid .is-taken img').naturalWidth>0);await me.close();

step('mailbox full');
await dev('limits','{"dayPhotoBytes":1}');await me.feedback('bug','討伐按了沒反應',true);assert.equal(await g.textContent('#postcard-keep'),'照片放 30 天自動刪除，也能到記憶檔案收回。');
await says(g,'postcard-status',/^今天的信箱滿了，照片明天再寄。\n可以先只寄文字。$/);assert.deepEqual(await box(),[]);assert.equal((await me.save()).memories.length,1,'沒寄成就不收進記憶');
await g.getByRole('button',{name:'只寄文字'}).click();await says(g,'postcard-status',/^文字寄到了，照片這次沒有寄。/);assert.match((await box()).join(),/^postcards\/[\w-]+\.json$/);assert.ok(await g.locator('#postcard-text-only').isHidden());
await me.feedback('life','',true);await says(g,'postcard-status',/^今天的信箱滿了，照片明天再寄。$/);assert.ok(await g.locator('#postcard-text-only').isHidden(),'沒寫字就沒有文字可以寄');await me.close();
await me.missions();await me.shoot('今天的天空');await says(g,'missions-status',/^今天的信箱滿了，照片明天再寄。$/);assert.deepEqual((await me.save()).missions.pending,{});await me.close();
await dev('limits','{"dayPhotoBytes":60000000,"totalPhotoBytes":1}');await me.feedback('bug','圖鑑打不開',true);await says(g,'postcard-status',/^信箱滿了，要等舊照片刪掉才有空位，過幾天再試。\n可以先只寄文字。$/);await me.close();
await me.feedback('bug','圖鑑打不開',false);await says(g,'postcard-status',/^收到了！/);await dev('limits','{"totalPhotoBytes":200000000}');
// 照片寄到了、文字沒寄到：畫面說沒寄成，湘那邊就不能留著照片
const had=await box(),noText=x=>x.request().method()==='PUT'?x.abort():x.continue();await me.c.route('**/f/postcards/*.json',noText);await me.feedback('life','今天的貓',true);await says(g,'postcard-status',/^寄送失敗：連不上小湘雲端/);await me.c.unroute('**/f/postcards/*.json',noText);assert.deepEqual(await box(),had);
await g.click('#postcard-send');await says(g,'postcard-status',/^寄出了！/);await me.close();

step('30 days later');
await me.missions();await me.shoot('今天的天空');await says(g,'missions-status',/上傳好了/);await me.close();await inbox(4);
const now=await g.evaluate(()=>Date.now()),night=Math.ceil((now+31*DAY-19*36e5)/DAY)*DAY+19*36e5;await dev(`scheduled?at=${night}`);assert.ok(!(await box()).some(f=>f.endsWith('.jpg')));
await inbox(3);const cat=item('今天的貓');assert.equal(await cat.locator('.photo-gone').textContent(),'照片放滿 30 天，已經自動刪掉了。');assert.equal(await r.locator('#inbox-list img').count(),0,'沒有壞掉的圖');assert.equal(await r.locator('#inbox-list .photo-gone').count(),1,'本來就只有字的不用寫');
await cat.locator('textarea').fill('好可愛！');await cat.getByRole('button',{name:'蓋章回覆'}).click();await says(r,'inbox-status',/回覆了/);
await g.evaluate(([k,old])=>{const s=JSON.parse(localStorage.getItem(k));for(const m of s.memories)m.at=old;for(const p of Object.values(s.missions.pending))p.at=old;localStorage.setItem(k,JSON.stringify(s));},[KEY,new Date(now-32*DAY).toISOString()]);await g.reload();
await says(g,'toast',/有 1 張委託照片放滿 30 天，自動刪掉了/);assert.deepEqual((await me.save()).missions.pending,{});await me.missions();const sky=me.card('今天的天空');assert.match(await sky.innerText(),/照片放滿 30 天自動刪了，可以再拍一次/);assert.ok(await sky.getByRole('button',{name:'重新拍一張'}).isVisible());await me.close();
await me.memory('今天的貓');await says(g,'memory-view-back',/寄出滿 30 天，湘那邊的照片已經自動刪掉了。這支手機留著小圖。/);assert.equal(await g.textContent('#memory-view-note'),'好可愛！');
await g.getByRole('button',{name:'收回你寫的話'}).click();await back.click();await says(g,'memory-view-back',/收回了，湘那邊看不到/);assert.deepEqual((await box()).filter(f=>f.startsWith('postcards/')),had);await me.close();

step('invited player');
const pal=await play('friend',friend.invite);await pal.missions();assert.equal(await pal.g.textContent('#missions-keep'),'照片不會自動刪除，可以自己收回。');await pal.close();
await pal.feedback('life','寄給湘的海',true);assert.equal(await pal.g.textContent('#postcard-keep'),'照片不會自動刪除，想收回可以到記憶檔案。');await says(pal.g,'postcard-status',/^寄出了！/);await pal.close();assert.equal((await box(friend.id)).length,2);
await r.reload();await item('寄給湘的海').waitFor();assert.doesNotMatch(await item('寄給湘的海').innerText(),/自動刪/);
await pal.memory('寄給湘的海');await pal.g.locator('#memory-view .take-back__open').click();await pal.g.locator('#memory-view').getByRole('button',{name:'收回',exact:true}).click();await says(pal.g,'memory-view-back',/收回了，湘那邊看不到這張照片/);assert.deepEqual(await box(friend.id),[]);
assert.equal(errs.length,0,errs.join('\n'));
console.log('guest-photos: take back (waiting / memories / offline / half way), mailbox full with text only, 30-day expiry in review room and game, invited players keep photos PASS');
await b.close();
}finally{api.kill();}
}
