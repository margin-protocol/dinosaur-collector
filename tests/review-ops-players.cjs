// 營運「玩家」（湘 12/1 選 A）：玩家名冊（要處理／今天上線／好久沒來／訪客）→ 個人頁（備份進度、近 14 天上線、反饋時間軸、加進 Bug 清單、跳去出題）
// 後台：/admin/player-days 只記玩家編號＋台灣日期；玩家讀不到。SHOT=路徑前綴 存截圖；WIDTH 換寬度。
const {chromium}=require('playwright'),assert=require('node:assert/strict');const {spawn}=require('node:child_process');
(async()=>{const port=8797;const api=spawn('node',['server/dev-server.mjs',String(port)],{stdio:'ignore'});await new Promise(r=>setTimeout(r,1200));
const API=`http://127.0.0.1:${port}`;
try{
const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const width=Number(process.env.WIDTH||390);
const ctx=await b.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:process.env.SHOT?2:1});await ctx.addInitScript(a=>{globalThis.SIANG_API_OVERRIDE=a;},API);
await ctx.route('https://raw.githubusercontent.com/**',r=>r.fulfill({contentType:'application/json',body:'[]'}));
const errs=[];const r=await ctx.newPage();r.on('pageerror',e=>errs.push(e.message));
await r.goto(`http://127.0.0.1:8000/review.html`);
await r.locator('#tab-setup').click();
await r.locator('#rv-claim').click();await r.locator('#rv-backup:not([hidden])').waitFor();await r.locator('#rv-backup-done').click();
const invites={};
for(const name of ['朋朋','小魚','阿哲']){await r.locator('#player-add').click();await r.locator('#rv-new-name').fill(name);await r.locator('#rv-new button[type=submit]').click();
  await r.waitForFunction(n=>document.querySelector('#rv-invite-hint').textContent.includes(n),name);invites[name]=await r.locator('#rv-invite-text').inputValue();}
// 玩家用自己的邀請碼：朋朋、小魚今天連上（記上線日）；朋朋有備份＋回報問題＋分享生活；阿哲從沒連上
const asPlayer=(tok,method,path,body)=>r.evaluate(async([a,tok,method,path,body])=>{const res=await fetch(a+path,{method,headers:{Authorization:'Bearer '+tok,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});return {status:res.status,body:await res.text()};},[API,tok,method,path,body]);
const save={dex:Object.fromEntries(Array.from({length:42},(_,i)=>[String(i+1).padStart(3,'0'),{n:1}])),hatched:1234,fossils:2310,player:{xp:900}};
assert.equal((await asPlayer(invites['朋朋'],'PUT','/f/backups/latest.json?overwrite=1',{app:'siang-collector',v:1,at:new Date().toISOString(),keys:{'siang-collector:v1':JSON.stringify(save)}})).status,200);
const now=Date.now();
await asPlayer(invites['朋朋'],'PUT',`/f/postcards/${now.toString(36)}aaaa.json`,{id:`${now.toString(36)}aaaa`,kind:'bug',text:'討伐打完沒有跳戰報\n第四章 4-3 打完回首頁才看到',noPhoto:true,device:'iPhone / iOS 18.1',at:new Date(now-60e3).toISOString()});
await asPlayer(invites['朋朋'],'PUT',`/f/postcards/${now.toString(36)}bbbb.json`,{id:`${now.toString(36)}bbbb`,kind:'life',text:'今天吃了柴犬拉花咖啡',noPhoto:true,at:new Date(now-30e3).toISOString()});
await asPlayer(invites['小魚'],'GET','/me');
// 訪客寄一則反饋
const guest=await r.evaluate(async a=>(await (await fetch(a+'/guest',{method:'POST'})).json()),API);assert.match(guest.token,/^GUEST-/);
await asPlayer(guest.token,'PUT',`/f/postcards/${now.toString(36)}cccc.json`,{id:`${now.toString(36)}cccc`,kind:'bug',text:'圖鑑排序怪怪的',noPhoto:true,at:new Date().toISOString()});
// 上線日：審核員看得到、玩家看不到
const days=JSON.parse((await r.evaluate(async a=>(await fetch(a+'/admin/player-days',{headers:{Authorization:'Bearer '+localStorage.getItem('siang-collector:reviewer-token:v1')}})).text(),API)));
assert.equal(Object.keys(days.days).length,2,'朋朋和小魚今天各一天，阿哲沒有');assert.deepEqual(Object.values(days.days).map(d=>d.length),[1,1]);
assert.equal((await asPlayer(invites['小魚'],'GET','/admin/player-days')).status,403,'玩家讀不到上線日');
// 重新整理審核室，讓名單有訪客
await r.reload();
await r.locator('#tab-ops').click();await r.locator('#ops-views').waitFor();
await r.locator('#ops-views [data-ops-view=players]').click();
await r.locator('#sec-ops-board').waitFor({state:'hidden'});
await r.waitForFunction(()=>document.querySelectorAll('#pl-list .pl').length===2);
const list=await r.textContent('#pl-list');
assert.match(list,/朋朋/);assert.match(list,/訪客/);assert.doesNotMatch(list,/小魚/,'「要處理」只列有東西在等的');
assert.match(await r.textContent('#pl-filter [data-filter=todo]'),/要處理\s*2/);
assert.match(await r.textContent('#pl-filter [data-filter=today]'),/今天上線\s*2/);
await r.waitForFunction(()=>/Lv\.10 · 圖鑑 42/.test(document.querySelector('#pl-list').textContent));
const pp=r.locator('#pl-list .pl',{hasText:'朋朋'});assert.match(await pp.textContent(),/回報問題 1/);assert.match(await pp.textContent(),/反饋待回 1/);assert.match(await pp.textContent(),/今天 \d\d:\d\d/);
await r.locator('#pl-filter [data-filter=all]').click();await r.waitForFunction(()=>document.querySelectorAll('#pl-list .pl').length===4);
assert.match(await r.textContent('#pl-list .pl:has-text("阿哲")'),/還沒有雲端備份/);
await r.locator('#pl-search').fill('小');assert.equal(await r.locator('#pl-list .pl').count(),1);await r.locator('#pl-search').fill('');
await r.locator('#pl-filter [data-filter=todo]').click();
if(process.env.SHOT)await r.screenshot({path:`${process.env.SHOT}-roster.png`,fullPage:true});
assert.equal(await r.evaluate(()=>document.documentElement.scrollWidth),width,'no horizontal scroll');
// 個人頁
await pp.locator('.pl-row').click();await r.locator('#pl-detail h2').waitFor();
assert.equal(await r.textContent('#pl-detail h2'),'朋朋');assert(await r.locator('#pl-roster').isHidden());
assert.match(await r.textContent('.pl-stats'),/10等級42圖鑑1,234孵化2,310化石/);
assert.equal(await r.locator('.pl-days i').count(),14);assert.equal(await r.locator('.pl-days i.is-on').count(),1);assert(await r.locator('.pl-days i').last().evaluate(e=>e.classList.contains('is-on')),'今天那格亮');
await r.waitForFunction(()=>document.querySelectorAll('.pl-tl__item').length===2);
assert.match(await r.locator('.pl-tl__item').first().textContent(),/分享生活/,'新的在上面');
assert.match(await r.textContent('#pl-detail h3:has-text("反饋與照片")'),/2 則待處理/);
const bug=r.locator('.pl-tl__item',{hasText:'回報問題'});assert.match(await bug.textContent(),/iPhone \/ iOS 18\.1/);
if(process.env.SHOT)await r.screenshot({path:`${process.env.SHOT}-detail.png`,fullPage:true});
assert.equal(await r.evaluate(()=>document.documentElement.scrollWidth),width,'no horizontal scroll (detail)');
await bug.getByRole('button',{name:'→ 加進 Bug 清單'}).click();await bug.getByRole('button',{name:'已加進 Bug 清單 ✓'}).waitFor();
// 回名冊 → 看板：Bug 清單多一筆（從玩家來的）
await r.locator('.pl-back').click();await r.locator('#pl-roster').waitFor();
await r.locator('#ops-views [data-ops-view=board]').click();await r.locator('#ops-bugs').waitFor();
assert.match(await r.textContent('#ops-bug-list'),/討伐打完沒有跳戰報/);
// 寄紙條：換成這位玩家、跳到出題
await r.locator('#ops-views [data-ops-view=players]').click();await r.locator('#pl-list .pl',{hasText:'朋朋'}).locator('.pl-row').click();
await r.getByRole('button',{name:'✉️ 寄紙條／禮物'}).click();await r.locator('#pl-gift').waitFor();assert.match(await r.textContent('#pl-gift h3'),/寄紙條給 朋朋/);
await r.getByRole('button',{name:'出委託'}).click();
assert.equal(await r.getAttribute('#tab-make','aria-selected'),'true');assert.match(await r.textContent('#sec-mission h2'),/朋朋/);
// 訪客個人頁：沒有進度格子
await r.locator('#tab-ops').click();await r.locator('#pl-detail .pl-back').click();
await r.locator('#pl-list .pl',{hasText:'訪客'}).locator('.pl-row').click();await r.waitForFunction(()=>document.querySelectorAll('.pl-tl__item').length===1);
assert.equal(await r.locator('.pl-stats').count(),0);assert.match(await r.textContent('#pl-detail'),/訪客沒有遊戲進度/);
assert.deepEqual(errs,[]);
await b.close();console.log('review-ops-players: roster filters, backup progress, player-days, timeline, add bug, letter panel, jump to mission, guest PASS');
}finally{api.kill();}
})().catch(e=>{console.error(e);process.exit(1);});
