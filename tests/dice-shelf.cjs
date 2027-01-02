// @day 2027-01-02
// 《潮汐之下》開了以後（湘 12/31）：研究者手記只放潮汐之下；《以龍之名》從首頁骰命鍵進，翻過的書頁還能重看、翻到一半的那趟還能走完
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const K='siang-collector:v1';
for(const width of [360,430]){
  const ctx=await b.newContext({viewport:{width,height:800},deviceScaleFactor:Number(process.env.DPR||1),isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://127.0.0.1:8000/');await p.waitForFunction(()=>globalThis.__siangBooted);
  // 認識三位、翻過第二頁、還有一趟翻到一半
  await p.evaluate(async K=>{const d=await import('/js/dice.js');const s=JSON.parse(localStorage.getItem(K));
    s.seenIntro=true;for(const no of ['001','002','003'])s.dex={...s.dex,[no]:{at:'2026-12-01T00:00:00Z'}};
    s.dice={pages:{'02':Date.parse('2026-12-20T00:00:00Z')},runs:3,run:JSON.parse(JSON.stringify(d.newRun(['001','002','003'])))};localStorage.setItem(K,JSON.stringify(s));},K);
  await p.reload();await p.waitForFunction(()=>globalThis.__siangBooted);await p.waitForTimeout(600);
  const close=()=>p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));await close();
  await p.evaluate(()=>document.getElementById('open-center').click());await p.locator('#open-tide').waitFor();
  assert.equal(await p.locator('#open-dice').isVisible(),false,'手記裡沒有《以龍之名》');
  assert.doesNotMatch(await p.locator('#function-center').innerText(),/以龍之名/);
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  if(process.env.SHOT){await p.locator('#open-tide').scrollIntoViewIfNeeded();await p.waitForTimeout(500);await p.screenshot({path:`${process.env.SHOT}-${width}.png`});}
  await close();
  await p.locator('#home-dice').dispatchEvent('click');await p.locator('#dice-shelf [data-go="dice"]').click();await p.locator('#dice-root:not(:empty)').waitFor();
  await p.waitForTimeout(300);if(await p.locator('#dice-root [data-act="cover"]').count())await p.click('#dice-root [data-act="cover"]');
  assert.ok(await p.locator('#dice-root [data-act="resume"]').isVisible(),'翻到一半的那趟還能走完');
  assert.equal(await p.locator('#dice-root .dice-page.is-seen').count(),1,'翻過的書頁還在');
  assert.deepEqual(errs,[]);await ctx.close();
}
await b.close();console.log('dice-shelf ok');})().catch(e=>{console.error(e);process.exit(1);});
