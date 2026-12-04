// 好感今天滿了自動換人（湘 12/4）：入住的小湘這次互動剛好點滿今天的上限，就換一位今天還能加好感、還沒滿級的小湘上首頁；
// 沒人可換就維持原樣；玩家自己安排了已經滿的小湘，點她不會被換掉。
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const key='siang-collector:v1';const RK='siang-collector:residents:v1';
const room=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),RK);
const setup=async(extra)=>{await p.evaluate(([k,rk,extra])=>{const s=JSON.parse(localStorage.getItem(k));s.dex={};for(const no of ['001','005','012','020','030'])s.dex[no]={at:'2026-11-10T00:00:00Z'};s.hatched=5;s.tutorial=null;
  s.guide={seen:['battle','errand'],unlocked:['errand','wheel','battle','archive']};if(extra)Object.assign(s,extra(s));localStorage.setItem(k,JSON.stringify(s));localStorage.setItem(rk,JSON.stringify(['001','005','012']));},[key,RK,extra]);
  await p.reload();await p.waitForTimeout(1500);if(await p.locator('#intro-ok').isVisible())await p.click('#intro-ok');await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));await p.waitForTimeout(300);};
await p.goto('http://127.0.0.1:8000');if(await p.locator('#intro-ok').isVisible())await p.click('#intro-ok');await p.waitForTimeout(400);
await setup();
// 一鍵摸摸：三位都滿 → 只有 020、030 能換上，012 留著
await p.click('#bond-all');await p.waitForTimeout(2600);
let ids=await room();
assert.deepEqual(ids,['020','030','012'],'full residents swapped in place, extra stays when nobody left');
assert.equal(await p.locator('.resident-slot[data-character="020"]').count(),1,'home shows new resident');
assert.ok(await p.locator('#bond-all').isVisible(),'bond-all button comes back for new residents');
// 再按一次：020、030 也滿了，沒人可換 → 維持原樣
await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));
await p.click('#bond-all');await p.waitForTimeout(2600);
assert.deepEqual(await room(),['020','030','012'],'no candidates → unchanged');
// 玩家自己把已經滿的 001 放回首頁、點她 → 不會被換掉（不是這次點滿的）
await p.evaluate(rk=>localStorage.setItem(rk,JSON.stringify(['001','005','012'])),RK);
await p.reload();await p.waitForTimeout(1500);await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));
await p.locator('.resident-slot[data-character="001"] .resident-static').click();await p.waitForTimeout(2200);
assert.deepEqual(await room(),['001','005','012'],`manually placed full resident stays`);
assert.equal(errs.length,0,errs.join('\n'));console.log('bond-rotate: auto-swap full residents, keeps when none left, respects manual PASS');await b.close();})().catch(e=>{console.error(e);process.exit(1)});
