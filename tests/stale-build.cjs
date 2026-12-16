// node tests/stale-build.cjs — 12/16 泰毅事件：同時開著舊版分頁時，舊版不准存檔、會自己重新整理（state.js staleBuild）
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
const c=await b.newContext({viewport:{width:390,height:820}});
const K='siang-collector:v1';
const a=await c.newPage();await a.goto('http://127.0.0.1:8000/');await a.waitForTimeout(800);
await a.evaluate(async()=>{const S=await import('/js/state.js');S.noteBuild('2026.12.10a');const s=S.loadState();s.seenIntro=true;s.dex={'001':{at:'x'}};s.battle={stages:{'tower-lord':{stars:1,clears:1,tries:1}}};S.saveState(s);});
const clears=(p)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)).battle?.stages?.['tower-lord']?.clears||0,K);
assert.equal(await clears(a),1,'同一頁照常存檔');
// 新版分頁打開（最後打開的那頁記下自己的版本）
const n=await c.newPage();await n.goto('http://127.0.0.1:8000/');await n.waitForTimeout(800);
await n.evaluate(async()=>{const S=await import('/js/state.js');S.noteBuild('2026.12.16w');});
// 舊版那頁想存一份沒有第五章的存檔：不准存，並且重新整理
let reloaded=false;a.on('load',()=>{reloaded=true;});
await a.evaluate(async()=>{const S=await import('/js/state.js');const s=S.loadState();s.battle.stages={};S.saveState(s);});
await a.waitForTimeout(1500);
assert.equal(await clears(n),1,'舊版分頁沒蓋掉新版的紀錄');
assert.ok(reloaded,'舊版分頁自己重新整理');
// 新版那頁照常存檔
await n.evaluate(async()=>{const S=await import('/js/state.js');const s=S.loadState();s.fossils=7;S.saveState(s);});
assert.equal(await n.evaluate(k=>JSON.parse(localStorage.getItem(k)).fossils,K),7);
// 同一版本的兩個分頁互不影響
const m=await c.newPage();await m.goto('http://127.0.0.1:8000/');await m.waitForTimeout(800);
await m.evaluate(async()=>{const S=await import('/js/state.js');S.noteBuild('2026.12.16w');});
await n.evaluate(async()=>{const S=await import('/js/state.js');const s=S.loadState();s.fossils=9;S.saveState(s);});
assert.equal(await n.evaluate(k=>JSON.parse(localStorage.getItem(k)).fossils,K),9,'同版本的舊分頁照常存檔');
await b.close();console.log('stale-build ok');})().catch(e=>{console.error(e);process.exit(1);});
