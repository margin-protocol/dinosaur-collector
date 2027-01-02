// @day 2027-01-02
// 圖鑑系列糖那列（湘 2027/1/2）：0 顆、滿星也要看得到；還沒開放的系列先不露出
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
try{for(const width of [360,430]){
const c=await b.newContext({viewport:{width,height:800},deviceScaleFactor:2,isMobile:true,hasTouch:true,reducedMotion:'reduce'});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const key='siang-collector:v1';await p.goto('http://127.0.0.1:8000');await p.click('#intro-ok');await p.locator('#intro').waitFor({state:'hidden'});
const open=async(no,candy,dup=0)=>{await p.evaluate(([k,no,candy,dup])=>{const s=JSON.parse(localStorage.getItem(k));s.hatched=10;s.dex={'001':{at:'2026-11-01T00:00:00Z'},[no]:{at:'2026-12-20T00:00:00Z',dup}};s.side={...(s.side||{}),candy};localStorage.setItem(k,JSON.stringify(s));localStorage.setItem('siang-collector:dex-world:v1',/^13/.test(no)||/^NL/.test(no)?'all:event':'origin');},[key,no,candy,dup]);
 await p.reload();await p.waitForTimeout(500);await p.evaluate(()=>location.hash='dex');const card=p.locator(`.dex__card[data-dex-no="${no}"]`);await card.waitFor();await card.evaluate(e=>e.click());await p.locator('#dex-detail[open]').waitFor();};
const row=p.locator('#dex-series-candy'),btn=p.locator('#dex-series-candy-feed');
await open('130',{});assert(await row.isVisible(),'0 顆也看得到');assert.match(await row.innerText(),/摯友糖 ×0/);assert.equal(await btn.textContent(),'還差 2 顆');assert(await btn.isDisabled());
const box=await row.boundingBox();assert(box.x>=0&&box.x+box.width<=width,'沒有超出畫面');
if(process.env.SHOT_DIR)await p.screenshot({path:`${process.env.SHOT_DIR}/zero-${width}.png`});
await open('130',{friends:3},5);assert.equal(await btn.textContent(),'已滿星');assert(await btn.isDisabled());
if(process.env.SHOT_DIR)await p.screenshot({path:`${process.env.SHOT_DIR}/full-${width}.png`});
await open('130',{friends:3});assert.equal(await btn.textContent(),'餵 2 顆 → ★1');await btn.click();await p.waitForFunction(()=>/★☆☆☆☆/.test(document.querySelector('#dex-detail-stars').textContent));assert.match(await row.innerText(),/摯友糖 ×1/);
if(width===360){
 await open('NL-004',{});assert.match(await row.innerText(),/冬日糖 ×0/);assert.equal(await btn.textContent(),'還差 1 顆','小舖還開著');
 await open('001',{});assert(await row.isHidden(),'日常支線 1/4 才開，先不露出');
 const o=await p.evaluate(async()=>{const s=await import('/js/side.js');const t=x=>Date.parse(x+'T12:00:00+08:00');return [s.seriesCandyOpen('daily',t('2027-01-03')),s.seriesCandyOpen('daily',t('2027-01-04')),s.seriesCandyOpen('animals',t('2027-01-04')),s.seriesCandyOpen('county',t('2027-01-04')),s.seriesCandyOpen('mohen',t('2027-01-04'))];});
 assert.deepEqual(o,[false,true,true,false,false]);}
assert.deepEqual(errs,[]);await c.close();}
console.log('series-candy-row ok');}finally{await b.close();}})().catch(e=>{console.error(e);process.exit(1)});
