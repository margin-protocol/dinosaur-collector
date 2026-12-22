// 成就／稱號顯示原因＋戴著效果（湘 12/14 選 B）：成就格子直接寫條件、點開的說明有獎勵＋稱號＋戴著效果；領取 toast 帶稱號；稱號櫃一行一個寫怎麼拿到、戴著效果
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
for(const width of [360,430]){
const c=await b.newContext({viewport:{width,height:800},isMobile:true,hasTouch:true,reducedMotion:'reduce'});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const key='siang-collector:v1';
await p.goto('http://127.0.0.1:8000');await p.waitForTimeout(1200);if(await p.locator('#intro-ok').isVisible())await p.click('#intro-ok');await p.locator('#intro').waitFor({state:'hidden'});
await p.evaluate(k=>{const s=JSON.parse(localStorage.getItem(k));s.dex={'001':{at:'2026-11-10T00:00:00Z'}};s.hatched=40;s.tutorial=null;s.guide={seen:['battle','errand'],unlocked:['errand','wheel','battle','archive']};s.achievements={...(s.achievements||{}),claimed:['hatch-1','hatch-10']};s.title={worn:'ach:hatch-10',got:[]};localStorage.setItem(k,JSON.stringify(s));localStorage.setItem('siang-collector:achievements-notified:v1',JSON.stringify(['hatch-1','hatch-10','hatch-30','dex-1']));},key);
await p.reload();await p.waitForTimeout(1500);if(await p.locator('#intro-ok').isVisible())await p.click('#intro-ok');await p.locator('#intro').waitFor({state:'hidden'});
await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));
await p.evaluate(()=>document.getElementById('open-achievements').click());await p.waitForTimeout(400);
const ready=p.locator('#achievement-list .ach-tile.is-ready[data-ach="hatch-30"]');
assert.match(await ready.locator('.ach-tile__hint').textContent(),/孵化 30 顆蛋/,'ready tile shows condition');
// 點已領的格子：說明有原因、獎勵、稱號、戴著效果
await p.locator('#achievement-list .ach-tile[data-ach="hatch-10"]').click();
const info=await p.textContent('#achievement-info');
for(const re of [/達成原因/,/孵化 10 顆蛋/,/稱號「熟練的飼養員」/,/戴著效果/,/自動保溫每小時 \+1/])assert.match(info,re);
// 一點就領，toast 寫獲得的稱號與戴著效果
await ready.click();await p.waitForTimeout(500);
assert.match(await p.textContent('#toast'),/獲得稱號「孵化室常客」.*自動保溫/);
assert.deepEqual((await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).achievements.claimed,key)).includes('hatch-30'),true);
await p.evaluate(()=>document.getElementById('achievement-dialog').close());
// 稱號櫃
await p.evaluate(()=>document.getElementById('title-chip').click());await p.waitForTimeout(400);
const row=p.locator('#title-sheet .title-row',{hasText:'孵化室常客'});
assert.match(await row.textContent(),/成就「孵化室常客」：孵化 30 顆蛋/);assert.match(await row.textContent(),/自動保溫每小時 \+1/);
assert.match(await p.textContent('#title-sheet .title-sheet__worn'),/戴著效果：自動保溫每小時 \+1/);
await row.click();await p.waitForTimeout(400);
assert.equal(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).title.worn,key),'ach:hatch-30');
assert(!(await p.evaluate(()=>[...document.querySelectorAll('#title-sheet .title-row')].some(r=>r.scrollWidth>r.clientWidth+1))),'rows fit');
assert(!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)),'no horizontal scroll');
assert.equal(errs.length,0,errs.join('\n'));await c.close();}
console.log('ach-reason: tiles show condition, info shows reward/title/buff, claim toast names title, title rows show how+buff and wear on tap PASS');await b.close();})().catch(e=>{console.error(e);process.exit(1)});
