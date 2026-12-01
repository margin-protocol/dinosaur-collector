// 存檔安全（12/1）：下載存檔→從檔案還原、不是存檔的檔案擋下來、每日相簿縮圖搬到縮圖倉庫、分享書頁畫得出來
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true,reducedMotion:'reduce'});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const K='siang-collector:v1',tmp=fs.mkdtempSync(path.join(os.tmpdir(),'siang-save-'));
const closeAll=()=>p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));
const openCloud=async()=>{await closeAll();await p.evaluate(()=>document.getElementById('function-center').showModal());await p.click('#open-cloud');};
await p.goto('http://127.0.0.1:8000');await p.waitForTimeout(1500);
const px='data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q==';
await p.evaluate(({K,px})=>{const s=JSON.parse(localStorage.getItem(K));s.seenIntro=true;s.hatched=7;s.dex={'001':{at:'2026-11-01'},'002':{at:'2026-11-02'}};localStorage.setItem(K,JSON.stringify(s));localStorage.setItem('siang-collector:daily-album:v1',JSON.stringify([{id:'w1',date:'2026-11-30',title:'拍天空',img:px}]));},{K,px});
await p.reload();await p.waitForTimeout(2500);
// 相簿：舊的縮圖搬進縮圖倉庫，清單不再帶圖，打開還看得到
const album=await p.evaluate(()=>JSON.parse(localStorage.getItem('siang-collector:daily-album:v1')));assert(album.length===1&&!album[0].img,'album list no longer stores images');
await closeAll();await p.evaluate(()=>document.getElementById('open-album').click());await p.waitForFunction(()=>document.querySelector('#album-grid img')?.src.startsWith('data:image/jpeg'));
// 下載存檔
await openCloud();assert(await p.isVisible('#local-export'),'local save visible without invite');assert(await p.isHidden('#local-rescue'));
const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#local-export')]);assert.match(dl.suggestedFilename(),/^between-pages-save-\d{4}-\d{2}-\d{2}\.json$/);
const file=path.join(tmp,'save.json');await dl.saveAs(file);const data=JSON.parse(fs.readFileSync(file,'utf8'));assert.equal(data.app,'siang-collector');assert(Object.keys(JSON.parse(data.keys[K]).dex).length>=2);
// 進度不見了 → 從檔案還原
await p.evaluate(K=>{const s=JSON.parse(localStorage.getItem(K));s.dex={};s.hatched=0;localStorage.setItem(K,JSON.stringify(s))},K);
await p.setInputFiles('#local-import-file',file);await p.waitForTimeout(200);assert.match(await p.textContent('#cloud-status'),/圖鑑 \d+ 位、孵化 7 次/);
await Promise.all([p.waitForEvent('load'),p.click('#local-confirm')]);await p.waitForTimeout(2000);
assert.equal(await p.evaluate(K=>JSON.parse(localStorage.getItem(K)).hatched,K),7,'restored from file');
// 不是存檔的檔案
await openCloud();const bad=path.join(tmp,'bad.json');fs.writeFileSync(bad,'{"hello":1}');await p.setInputFiles('#local-import-file',bad);await p.waitForTimeout(200);
assert.match(await p.textContent('#cloud-status'),/不是頁間居民的存檔/);assert(await p.isHidden('#local-confirm'));
// 讀不懂而另存的舊存檔：出現救回區塊，可以下載
await p.evaluate(K=>localStorage.setItem(K+':unreadable','{"dex":{"001":{"at":"2026-11-01"}},"hatched":3}'),K);await openCloud();assert(await p.isVisible('#local-rescue'));
const [old]=await Promise.all([p.waitForEvent('download'),p.click('#local-rescue-get')]);assert.match(old.suggestedFilename(),/old-save/);
await p.click('#local-rescue-try');await p.waitForTimeout(200);assert.match(await p.textContent('#cloud-status'),/找回來的舊存檔：圖鑑 1 位/);assert(await p.isVisible('#local-confirm'));
// 分享書頁
await closeAll();await p.evaluate(()=>document.getElementById('function-center').showModal());await p.click('#open-share');
await p.waitForFunction(()=>document.getElementById('share-img').getAttribute('src'),null,{timeout:15000});
const size=await p.evaluate(()=>new Promise(r=>{const i=new Image();i.onload=()=>r([i.naturalWidth,i.naturalHeight]);i.src=document.getElementById('share-img').src}));assert.deepEqual(size,[1080,1350]);
assert.equal(errs.length,0,errs.join('\n'));console.log('save-safety: album offload, save file export/import, bad file, rescue, share card PASS');await b.close()})().catch(e=>{console.error(e);process.exit(1)});
