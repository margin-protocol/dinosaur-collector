// 小湘的口袋（健檢 E16，湘 12/23）：第二～五章尾聲後面各接一小段，拿出上一章留下來的東西。
// 接得到、演得完、字不超出、沒打贏不劇透、關卡頁和檔案館都能重看、存檔不變；Boss 規則第一次有、打贏以後就沒有。SHOT=資料夾 截圖
const {chromium}=require('playwright'),assert=require('node:assert/strict'),{sameButStory}=require('./_save.cjs'),fs=require('node:fs');
const K='siang-collector:v1',SHOT=process.env.SHOT;
const CHAIN={'thunder-king':['thunder-king~pocket'],'director-giggle':['director-giggle~pocket'],'nameless-book':['nameless-book~after','nameless-book~pocket'],'tower-lord':['tower-lord~pocket']};
const ITEM={'thunder-king~pocket':['金湯匙',/金湯匙/],'director-giggle~pocket':['尋人啟事',/尋人啟事|找出口中/],'nameless-book~pocket':['笑臉鑰匙',/金色鑰匙/],'tower-lord~pocket':['名帖',/名帖/]};
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const open=async(w,h,{won,pts=0,theme}={})=>{const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:SHOT?2:1,isMobile:true,hasTouch:true,reducedMotion:'reduce'});const p=await c.newPage();const errs=[];p.setDefaultTimeout(12000);
 p.on('pageerror',e=>errs.push(e.message));p.on('response',r=>{if(r.status()>=400&&r.url().includes('/assets/'))errs.push('404 '+r.url());});
 await p.goto('http://127.0.0.1:8000');await p.click('#intro-ok');await p.locator('#intro').waitFor({state:'hidden'});
 await p.evaluate(async([K,won,pts,theme])=>{const B=await import('/js/battle.js');const s=JSON.parse(localStorage.getItem(K));s.hatched=9;s.tutorial=null;s.dex=Object.fromEntries(['001','002','003'].map(n=>[n,{at:new Date(Date.now()-2*864e5).toISOString()}]));s.affection={'002':{pts}};
  const ids=B.CHAPTERS.flatMap(c=>c.stages),stop=won?ids.indexOf(won)+1:ids.length;s.battle={stages:Object.fromEntries(ids.slice(0,stop).map(id=>[id,{clears:1,tries:1,stars:3,best:1,last:1}])),active:[],rest:{},story:Object.fromEntries(ids.flatMap((id,i)=>[[`main:${id}:before`,'x'],[`${id}:before`,'x'],...(i<stop?[[`main:${id}:after`,'x'],[`${id}:after`,'x']]:[])]))};B.ensureBattle(s);localStorage.setItem(K,JSON.stringify(s));if(theme)localStorage.setItem('siang-collector:theme:v1',theme);},[K,won,pts,theme]);
 await p.reload();await p.waitForTimeout(600);await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));
 return {c,p,errs,save:()=>p.evaluate(K=>{const s=JSON.parse(localStorage.getItem(K));delete s.lastSaved;return s;},K)};};
const stage=async(p,code)=>{await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));await p.waitForTimeout(150);await p.evaluate(()=>document.getElementById('open-battle')?.click());/* 等 close 事件送完再開，不然會跳回「出門」 */await p.waitForSelector('.battle-stage-card',{state:'attached'});await p.waitForTimeout(200);
 assert(await p.evaluate(code=>{const x=[...document.querySelectorAll('.battle-stage-card')].find(x=>(x.querySelector('.battle-stage-card__info small')?.textContent||'').trim().startsWith(code));x?.click();return Boolean(x);},code),'找不到關卡 '+code);await p.waitForTimeout(250);};
const ctas=p=>p.locator('#battle-story .epilogue-cta').allTextContents();
const lit=p=>p.locator('.epi__stage img').evaluateAll(a=>Promise.all(a.filter(x=>x.src&&!x.closest('[hidden],.is-out')).map(x=>x.decode().catch(()=>{}))));
// 演完一齣：每一句都看得到字、不超出對話框，回傳結尾卡標題
const walk=async(p,tag)=>{await p.locator('#chapter-epilogue[open]').waitFor();const total=Number((await p.locator('.epi__count').textContent()).split('/')[1]);
 for(let i=0;i<total;i++){assert.equal(await p.locator('.epi__stage').getAttribute('data-step'),String(i));
  const st=await p.evaluate(()=>{const s=document.querySelector('.epi__stage'),x=s.querySelector('.epi__box'),t=s.querySelector('.epi__text'),h=s.querySelector('.epi__hint');return {kind:s.dataset.kind,text:t.textContent,over:x.getBoundingClientRect().bottom>s.getBoundingClientRect().bottom+1||t.getBoundingClientRect().bottom>h.getBoundingClientRect().top+4,wide:document.documentElement.scrollWidth>innerWidth};});
  if(st.kind!=='card'){assert(st.text,'第 '+i+' 句是空的');assert(!st.over,'字超出：'+st.text);}assert(!st.wide,'不可橫向捲動');
  if(SHOT&&tag){await p.waitForTimeout(120);await lit(p);await p.screenshot({path:`${SHOT}/${tag}-${String(i).padStart(2,'0')}.png`});}
  await p.locator('.epi__stage').click({position:{x:180,y:180}});}
 await p.locator('.epi__end').waitFor();if(SHOT&&tag)await p.screenshot({path:`${SHOT}/${tag}-end.png`});return p.locator('#epilogue-title').textContent();};
if(SHOT)fs.mkdirSync(SHOT,{recursive:true});
await Promise.all([
 // 劇本：接在對的尾聲後面、提到上一章的東西、演員和背景都有圖
 (async()=>{const {c,p,errs}=await open(390,844);
  const u=await p.evaluate(async()=>{const E=await import('/js/chapter-epilogue.js'),P=await import('/js/pocket-theater.js');const chain=id=>{const o=[];for(let k=E.EPILOGUES[id]?.sequel;k;k=E.EPILOGUES[k]?.sequel)o.push(k);return o;};
   return {keys:P.POCKET_STORIES,chain:Object.fromEntries(['caramel-king','thunder-king','director-giggle','nameless-book','tower-lord'].map(k=>[k,chain(k)])),eps:Object.fromEntries(P.POCKET_STORIES.map(k=>{const e=E.EPILOGUES[k],bs=E.resolveBeats(e);return [k,{title:e.title,cta:e.cta,card:bs[0].card,n:bs.length-1,text:bs.map(x=>x.text||'').join('\n'),longest:Math.max(...bs.map(x=>(x.text||'').length)),noCast:bs.slice(1).filter(x=>!x.cast?.length).length,who:bs.filter(x=>x.who&&!x.cast.some(([a])=>a===x.who)).length}];}))};});
  assert.deepEqual(u.chain,{'caramel-king':[],...CHAIN});assert.deepEqual(u.keys,Object.keys(ITEM));
  for(const [k,[title,re]] of Object.entries(ITEM)){const e=u.eps[k];assert.equal(e.title,title);assert.equal(e.cta,`▶ 小湘的口袋《${title}》`);assert.equal(e.card,'小湘的口袋');assert.match(e.text,re,k+' 要提到上一章的東西');assert(e.n>=10&&e.n<=16,`${k} ${e.n} 句`);assert(e.longest<=52,`${k} 一句最長 ${e.longest} 字`);assert.equal(e.noCast,0);assert.equal(e.who,0,'說話的人要在台上');}
  assert.match(u.eps['tower-lord~pocket'].text,/金湯匙/,'最後一段收回第一章的湯匙');
  // 檔案館：Boss 的「打倒之後」都有重看鈕
  await p.evaluate(()=>document.getElementById('archive').showModal());await p.evaluate(()=>document.querySelector('[data-archive-tab="battle"]')?.click());
  assert.deepEqual((await p.locator('#archive-body .epilogue-cta',{hasText:'小湘的口袋'}).allTextContents()),Object.values(ITEM).map(([t])=>`▶ 小湘的口袋《${t}》`));
  assert.deepEqual(errs,[]);await c.close();})(),
 // 360 寬：第二、三章，尾聲結尾卡 → 小湘的口袋；存檔不變
 (async()=>{const {c,p,errs,save}=await open(360,640,{theme:'sakura'});const before=await save();
  await stage(p,'2-B');assert.deepEqual(await ctas(p),['▶ 看開打前劇情','▶ 重看尾聲劇場','▶ 小湘的口袋《金湯匙》']);assert.doesNotMatch(await p.locator('#battle-gift-hint').textContent(),/敵人技能/,'打贏過就沒有規則');
  await p.locator('#battle-story .epilogue-cta').nth(1).click();await p.locator('#chapter-epilogue[open]').waitFor();await p.locator('[data-a="skip"]').click();const seq=p.locator('.epi__end [data-a="sequel"]');await seq.waitFor();
  assert.equal(await seq.textContent(),'▶ 小湘的口袋《金湯匙》');assert((await seq.boundingBox()).height<60,'按鈕一行寫得下');if(SHOT)await p.screenshot({path:`${SHOT}/end-2B-360.png`});await seq.click();
  assert.equal(await walk(p,'p2-360'),'小湘的口袋《金湯匙》');assert(await seq.isHidden(),'最後一齣沒有下一顆');await p.locator('.epi__end [data-a="close"]').click();await p.locator('#chapter-epilogue').waitFor({state:'hidden'});
  await stage(p,'3-B');await p.locator('#battle-story .epilogue-cta').nth(2).click();assert.equal(await walk(p,'p3-360'),'小湘的口袋《尋人啟事》');await p.keyboard.press('Escape');
  sameButStory(await save(),before,'看故事不動存檔');assert.deepEqual(errs,[]);await c.close();})(),
 // 430 寬：第四、五章
 (async()=>{const {c,p,errs}=await open(430,932);
  await stage(p,'4-B');assert.deepEqual(await ctas(p),['▶ 看開打前劇情','▶ 重看尾聲劇場','▶ 重看後日談','▶ 小湘的口袋《笑臉鑰匙》']);if(SHOT)await p.screenshot({path:`${SHOT}/stage-4B-430.png`});
  await p.locator('#battle-story .epilogue-cta').nth(3).click();assert.equal(await walk(p,'p4-430'),'小湘的口袋《笑臉鑰匙》');await p.keyboard.press('Escape');
  await stage(p,'5-B');await p.locator('#battle-story .epilogue-cta',{hasText:'小湘的口袋'}).click();assert.equal(await walk(p,'p5-430'),'小湘的口袋《名帖》');await p.keyboard.press('Escape');
  assert.deepEqual(errs,[]);await c.close();})(),
 // 還沒打贏雷雷大魔王：看得到規則和破解的人，看不到後面的故事
 (async()=>{const {c,p,errs}=await open(390,844,{won:'angry-mushroom',pts:45});await stage(p,'2-B');
  assert.deepEqual(await ctas(p),['▶ 看開打前劇情']);assert.match(await p.locator('#battle-gift-hint').textContent(),/「最響亮的雷」.*−15%.*好感 Lv\.3.*第一次打贏以後就沒有了/);
  const tag=n=>p.locator(`#battle-siangs [data-siang="${n}"] .errand-siang__tags`);assert.match(await tag('002').textContent(),/破解/);assert.equal(await tag('003').filter({hasText:'破解'}).count(),0);
  await p.locator('#battle-siangs [data-siang="003"]').click();assert.match(await p.locator('#battle-forecast').textContent(),/最響亮的雷 −15%/);await p.locator('#battle-siangs [data-siang="002"]').click();assert.match(await p.locator('#battle-forecast').textContent(),/破解/);
  await p.evaluate(()=>document.getElementById('archive').showModal());await p.evaluate(()=>document.querySelector('[data-archive-tab="battle"]')?.click());assert.equal(await p.locator('#archive-body .epilogue-cta',{hasText:'小湘的口袋'}).count(),0,'沒打贏不劇透');
  assert.deepEqual(errs,[]);await c.close();})(),
]);
console.log('pocket stories: 4 stories chained after the epilogues, every line fits at 360 and 430, archive + stage replay, no spoilers, first-win boss rule shown then gone PASS');await b.close();})().catch(e=>{console.error(e);process.exit(1)});
