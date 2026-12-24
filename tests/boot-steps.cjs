// 開機分成幾小段做（js/after-boot.js 的 breathe，12/23）：兩段中間瀏覽器會先處理別的事，這時候 app.js 後半段的東西還沒準備好。
// 這裡把每個停頓拉長，停頓時一直丟切換分頁、轉螢幕、別的分頁存檔這些事件，碰到哪一個都不能出錯。
// 沒過的話：看錯誤說的那個名字，把用到它的監聽或計時移到 app.js 最後一個 await breathe() 的後面。
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const src=fs.readFileSync(path.join(__dirname,'../js/after-boot.js'),'utf8');
const slow=src.replace(/export const breathe = .*\n/,'export const breathe = () => { globalThis.__pauses = (globalThis.__pauses || 0) + 1; return new Promise((next) => setTimeout(next, 500)); };\n');
assert.notEqual(slow,src,'after-boot.js 裡找不到 breathe');
const run=async q=>{const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.route('**/js/after-boot.js',r=>r.fulfill({contentType:'text/javascript',body:slow}));
  await p.goto('http://127.0.0.1:8000/'+q,{waitUntil:'commit'});
  let early=0;
  for(let i=0;i<200&&!await p.evaluate(()=>globalThis.__siangBooted);i++){
    early+=await p.evaluate(()=>{if(!globalThis.__pauses)return 0;
      document.dispatchEvent(new Event('visibilitychange'));
      for(const n of ['resize','orientationchange','focus','blur','online','offline','pageshow','pagehide','scroll'])dispatchEvent(new Event(n));
      dispatchEvent(new StorageEvent('storage',{key:'siang-collector:v1'}));
      for(const n of ['pointerdown','pointerup','click','keydown'])document.body.dispatchEvent(new Event(n,{bubbles:true}));
      return 1;});
    await p.waitForTimeout(60);}
  assert.deepEqual(errs,[],`${q||'新玩家'}：停頓中間沒有出錯`);
  assert.ok(early>=10&&await p.evaluate(()=>globalThis.__pauses)>=4,`${q||'新玩家'}：真的有停、停的時候真的有丟事件`);
  assert.equal(await p.evaluate(()=>document.body.dataset.view),'home',`${q||'新玩家'}：進得了首頁`);
  await c.close();};
await Promise.all([run(''),run('?test')]);
await b.close();console.log('boot-steps ok');})().catch(e=>{console.error(e);process.exit(1);});
