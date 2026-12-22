// node tests/save-mirror.cjs — 存檔第二份（IndexedDB）：主存檔不見／被新玩家存檔蓋掉時開遊戲自動救回（12/8 ㄊ一當機事件）
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
const c=await b.newContext({viewport:{width:390,height:820},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
await c.addInitScript(()=>{globalThis.__SIANG_MIRROR_TEST__=true;});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const K='siang-collector:v1';
const dex=()=>p.evaluate(k=>Object.keys(JSON.parse(localStorage.getItem(k)||'{}').dex||{}).length,K);
await p.goto('http://127.0.0.1:8000/');await p.waitForTimeout(800);await p.click('#intro-ok').catch(()=>{});await p.locator('#intro').waitFor({state:'hidden'});
// 存一份圖鑑 5 位的存檔（走遊戲自己的 saveState，會順便寫第二份）
await p.evaluate(async()=>{const S=await import('/js/state.js');const s=S.loadState();s.seenIntro=true;s.hatched=5;s.dex=Object.fromEntries(['001','002','003','004','005'].map(n=>[n,{at:new Date().toISOString()}]));S.saveState(s);});
await p.waitForTimeout(1500);
// 1. 主存檔整個不見：救回
await p.evaluate(k=>localStorage.removeItem(k),K);await p.reload();await p.waitForTimeout(1500);
assert.equal(await dex(),5,'存檔不見時從第二份救回');
assert.match(await p.textContent('#toast'),/手機裡的備份救回來/);
// 2. 被新玩家的空存檔蓋掉：救回，被蓋的那份另存 :replaced
await p.evaluate(k=>localStorage.setItem(k,JSON.stringify({seenIntro:true,dex:{},hatched:0})),K);await p.reload();await p.waitForTimeout(1500);
assert.equal(await dex(),5,'空存檔不會贏過第二份');
assert.ok(await p.evaluate(k=>localStorage.getItem(k+':replaced'),K),'被換掉的存檔另存');
// 3. 空存檔不准蓋掉有居民的存檔（12/8 ㄊ一事件），第二份也不會被蓋
await p.evaluate(async()=>{const S=await import('/js/state.js');const s=S.loadState();s.dex={};s.hatched=0;S.saveState(s);});await p.waitForTimeout(1500);
assert.equal(await dex(),5,'空存檔不准蓋掉有居民的存檔');
assert.equal(await p.evaluate(()=>!document.getElementById('save-warning').hidden),true,'進入保護模式並提醒');
await p.evaluate(k=>localStorage.removeItem(k),K);await p.reload();await p.waitForTimeout(1500);
assert.equal(await dex(),5,'空存檔沒有蓋掉第二份');
// 4. 玩家自己還原了比較少的存檔：不救回，第二份跟著換
await p.evaluate(k=>{localStorage.setItem(k,JSON.stringify({seenIntro:true,dex:{'001':{at:'x'},'002':{at:'x'}},hatched:2}));localStorage.setItem('siang-collector:mirror-reset','1');},K);
await p.reload();await p.waitForTimeout(300);
// 4b. 第二份還沒寫好（約 0.8 秒）就有另一個分頁開遊戲：記號還在，不能把舊的 5 位救回來（湘 12/8 巡查）
assert.ok(await p.evaluate(()=>localStorage.getItem('siang-collector:mirror-reset')),'第二份寫好之前記號不清');
const p3=await c.newPage();await p3.goto('http://127.0.0.1:8000/');await p3.waitForTimeout(300);
assert.equal(await p3.evaluate(k=>Object.keys(JSON.parse(localStorage.getItem(k)).dex).length,K),2,'太快開第二個分頁也不會換回去');
await p3.close();await p.waitForTimeout(2200);
assert.equal(await p.evaluate(()=>localStorage.getItem('siang-collector:mirror-reset')),null,'第二份寫好後才清記號');
assert.equal(await dex(),2,'玩家自己還原的存檔不會被換回去');
await p.evaluate(k=>localStorage.removeItem(k),K);await p.reload();await p.waitForTimeout(1500);
assert.equal(await dex(),2,'第二份已經換成還原後的存檔');
assert.deepEqual(errs,[]);
// 5. 自動化測試／測試服預設不啟用
const c2=await b.newContext();const p2=await c2.newPage();await p2.goto('http://127.0.0.1:8000/');await p2.waitForTimeout(800);
assert.equal(await p2.evaluate(()=>new Promise(r=>{const q=indexedDB.open('siang-save-mirror');q.onsuccess=()=>r(q.result.objectStoreNames.length);q.onupgradeneeded=()=>{};})),0,'沒啟用時不建資料庫');
await c2.close();
console.log('save mirror: rescue missing/blank save, keep mirror from blank overwrite, honor manual restore PASS');await b.close();})();
