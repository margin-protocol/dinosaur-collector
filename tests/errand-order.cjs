// 出門選人：好感還沒滿的排前面，滿級的排後面；兩段裡都是 ★ 喜歡這裡的先（湘 1/3）
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const c=await b.newContext({viewport:{width:Number(process.env.W||390),height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce',deviceScaleFactor:2});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8000');await p.click('#intro-ok');await p.locator('#intro').waitFor({state:'hidden'});
// 每個系列挑幾位，單數位設成滿級
await p.evaluate(async()=>{const {CHARACTERS}=await import('/js/eggs.js'),{LEVELS}=await import('/js/affection.js');const k='siang-collector:v1',s=JSON.parse(localStorage.getItem(k));const at='2026-11-10T00:00:00Z';s.dex={};s.affection={};
 Object.keys(CHARACTERS).filter(n=>/^0[0-5]\d$/.test(n)).forEach((n,i)=>{s.dex[n]={at};s.affection[n]={pts:i%2?LEVELS[1]:LEVELS.at(-1)};});localStorage.setItem(k,JSON.stringify(s));});
await p.reload();await p.waitForFunction(()=>globalThis.__siangBooted);
await p.click('#home-errand');await p.locator('#errand-dialog[open]').waitFor();
const order=()=>p.locator('#errand-siangs .errand-siang').evaluateAll(l=>l.map(x=>({no:x.dataset.siang,max:x.classList.contains('is-shiny'),star:!!x.querySelector('.star')})));
const sorted=(l,key)=>l.every((x,i)=>!i||key(l[i-1])<=key(x));
for(const [name,place] of [['公園',true],['寫紙條',false]]){
 await p.click(`.errand-place:has-text("${name}")`);const l=await order();
 assert(l.some(x=>x.max)&&l.some(x=>!x.max),'兩種都有');if(place)assert(l.some(x=>x.star&&x.max)&&l.some(x=>x.star&&!x.max),'兩段都有 ★');
 assert(sorted(l,x=>(x.max?2:0)+(place&&!x.star?1:0)),`${name}：沒滿的在前、★ 先`);
 await p.locator('#errand-siangs .errand-siang').nth(2).click();assert.deepEqual((await order()).map(x=>x.no),l.map(x=>x.no),'選了人順序不會跳');
 if(process.env.SHOT&&place){await p.waitForTimeout(600);await p.screenshot({path:process.env.SHOT});}
}
assert.equal(errs.length,0,errs.join('\n'));console.log('errand order: not-maxed first, then favourite place PASS');await b.close();})().catch(e=>{console.error(e);process.exit(1)});
