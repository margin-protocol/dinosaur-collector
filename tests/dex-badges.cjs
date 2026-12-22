// 圖鑑卡的 ♥、★ 不能蓋到名字（12/22 健檢 E3），名字太長時只在「・」「（」這些地方換行，人名不會切成兩截、最後一行不會只剩一個字
// 全部居民都收集、好感和星級都有的存檔，三種寬度 × 創始／原典／異世 × 依編號／依戰力
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const run=async W=>{const c=await b.newContext({viewport:{width:W,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8000');await p.click('#intro-ok');await p.locator('#intro').waitFor({state:'hidden'});
await p.evaluate(async()=>{const {CHARACTERS}=await import('/js/eggs.js');const k='siang-collector:v1',s=JSON.parse(localStorage.getItem(k));s.hatched=300;s.dex={};s.affection={};
 Object.keys(CHARACTERS).forEach((n,i)=>{s.dex[n]={at:'x',dup:1+i%5};s.affection[n]={pts:i%2?9999:60,day:'',today:0,home:''};});delete s.dex['011'];localStorage.setItem(k,JSON.stringify(s));});
for(const [world,mode] of [['origin','all'],['origin','power'],['ch','all'],['all:event','all'],['all:dice','all'],['all:collect','all']]){
 await p.evaluate(([w,m])=>{localStorage.setItem('siang-collector:dex-world:v1',w);localStorage.setItem('siang-collector:dex-mode:v1',m);location.hash='dex';},[world,mode]);
 await p.reload();await p.waitForFunction(()=>document.querySelectorAll('.dex__card.is-owned').length>5);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(200);
 const r=await p.evaluate(()=>{const hit=(a,b)=>a.left<b.right-.5&&b.left<a.right-.5&&a.top<b.bottom-.5&&b.top<a.bottom-.5;const bad=[];let hearts=0,stars=0;
  const lines=e=>{const g=document.createRange(),out=[];let y=null;const w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);for(let t;(t=w.nextNode());)for(let i=0;i<t.length;i++){g.setStart(t,i);g.setEnd(t,i+1);const r=g.getClientRects()[0];if(!r||!r.width)continue;if(y===null||r.top-y>6){out.push('');y=r.top;}out[out.length-1]+=t.data[i];}return out;};
  for(const c of document.querySelectorAll('.dex__card.is-owned')){const no=c.dataset.dexNo,box=c.getBoundingClientRect(),nm=c.querySelector('.dex__name');
   const badges=[...c.querySelectorAll('.dex__bond,.dex__stars,.dex__tag')].filter(e=>e.offsetParent);hearts+=!!c.querySelector('.dex__bond');stars+=!!c.querySelector('.dex__stars');
   for(const t of c.querySelectorAll('.dex__name,.dex__no,.dex__power')){const g=document.createRange();g.selectNodeContents(t);const rs=[...g.getClientRects()].filter(r=>r.width>1);
    if(rs.some(r=>r.left<box.left||r.right>box.right))bad.push(`${no} ${t.textContent} 超出卡片`);for(const m of badges)if(rs.some(r=>hit(r,m.getBoundingClientRect())))bad.push(`${no}「${t.textContent}」被 ${m.textContent} 蓋到`);}
   badges.forEach((m,i)=>badges.slice(i+1).forEach(n=>hit(m.getBoundingClientRect(),n.getBoundingClientRect())&&bad.push(`${no} ${m.textContent}／${n.textContent} 疊在一起`)));
   const l=lines(nm).map(x=>x.trim()),name=nm.textContent,who=name.split('・').pop();
   if(l.length>1){if([...l.at(-1)].length<2)bad.push(`${no} 最後一行只剩一個字：${l.join('／')}`);if(name.includes('・')&&[...who].length<=4&&!l.some(x=>x.includes(who)))bad.push(`${no} 人名被切開：${l.join('／')}`);}}
  return{n:document.querySelectorAll('.dex__card.is-owned').length,hearts,stars,bad,wide:document.documentElement.scrollWidth>innerWidth};});
 assert.ok(r.hearts===r.n&&r.stars===r.n,`${W} ${world}：每張都有 ♥ 和 ★`);assert.deepEqual(r.bad,[],`${W}px ${world} ${mode}`);assert.equal(r.wide,false);}
assert.deepEqual(errs,[]);await c.close();};
await Promise.all([360,390,430].map(run));await b.close();console.log('dex-badges ok');})().catch(e=>{console.error(e);process.exit(1);});
