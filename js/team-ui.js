import { bondPhotoButton, openBondPhoto } from './bond-art.js';
import { CG_GROUPS, CG_TOTAL, cgCount } from './cg-gallery.js';
import { TEAM_BONDS, BOND_ALBUMS, albumProgress, effectText } from './team-bonds.js';
import { CHARACTERS } from './eggs.js';
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e;};
const action=(text,fn)=>{const b=el('button',text,'btn btn--quiet');b.type='button';b.onclick=fn;return b;};
// 湘 12/1：羈絆合照＋特別插畫一起移出討伐頁，討伐頁只留一個入口（#open-collection），點進去兩個分頁
let atlasTab='bond';
let selectedAlbum='all';
export const atlasSummary=(state)=>{const known=state.teamBonds?.unlocked||{};return `羈絆合照 ${TEAM_BONDS.filter(b=>known[b.id]).length} / ${TEAM_BONDS.length} · 特別插畫 ${cgCount(state)} / ${CG_TOTAL}`;};
export function renderAtlas(host,state){
  const known=state.teamBonds?.unlocked||{};
  const tabs=el('div',null,'collection-tabs');tabs.setAttribute('role','tablist');
  const bondPane=el('section',null,'team-atlas collection-pane');bondPane.dataset.pane='bond';
  const cgPane=el('section',null,'team-atlas cg-atlas collection-pane');cgPane.dataset.pane='cg';
  const defs=[['bond',`羈絆合照 ${TEAM_BONDS.filter(b=>known[b.id]).length}/${TEAM_BONDS.length}`],['cg',`特別插畫 ${cgCount(state)}/${CG_TOTAL}`]];
  const fill=()=>cgPane.querySelectorAll('img[data-src]').forEach(i=>{i.src=i.dataset.src;i.removeAttribute('data-src');});
  const show=()=>{for(const t of tabs.children){const on=t.dataset.tab===atlasTab;t.classList.toggle('is-on',on);t.setAttribute('aria-selected',String(on));}bondPane.hidden=atlasTab!=='bond';cgPane.hidden=atlasTab!=='cg';if(atlasTab==='cg')fill();};
  for(const [id,label] of defs){const t=el('button',label,'collection-tab');t.type='button';t.dataset.tab=id;t.setAttribute('role','tab');t.onclick=()=>{atlasTab=id;show();host.closest('dialog')?.scrollTo?.({top:0});};tabs.append(t);}
  bondPane.append(el('p','任意三位 LV5 戰力 +10%；特殊羈絆取代通用加成。照著線索組隊，三位 LV5 一起出發即可收藏三人合照閃卡。'));
  const albumLabel=el('label',null,'bond-album-select');albumLabel.append(el('span','翻閱相簿'));
  const select=el('select');select.setAttribute('aria-label','翻閱羈絆相簿');
  const total=TEAM_BONDS.filter(b=>known[b.id]).length;
  for(const [id,name] of [['all',`全部合照 ${total}/${TEAM_BONDS.length}`],...BOND_ALBUMS.map(a=>{const p=albumProgress(state,a.id);return [a.id,`${a.name} ${p.collected}/${p.total}`];})]){
    const option=el('option',name);option.value=id;select.append(option);
  }
  select.value=selectedAlbum;albumLabel.append(select);bondPane.append(albumLabel);
  const first=albumProgress(state,'v1');
  if(first.completed){const keepsake=el('div',null,'bond-album-keepsake');keepsake.append(el('strong','第一輯・全冊收藏'),el('p','一起長大的十三段默契，已經好好留在這裡。'),el('small',`集滿紀念 · ${first.completedAt.slice(0,10)}`));bondPane.append(keepsake);}
  const pages=el('div',null,'bond-album-pages');
  const fillBonds=()=>{
    pages.replaceChildren();
    for(const album of BOND_ALBUMS){
      if(selectedAlbum!=='all'&&selectedAlbum!==album.id)continue;
      const progress=albumProgress(state,album.id),section=el('section',null,'bond-album');section.dataset.album=album.id;
      const heading=el('header',null,'bond-album-heading');heading.append(el('h3',album.name),el('span',`${progress.collected} / ${progress.total}${progress.completed?' · 本冊已集滿':''}`));section.append(heading);
      for(const b of TEAM_BONDS.filter(b=>(b.album||'v1')===album.id)){
        const card=el('article',null,'team-bond-card');card.dataset.bondId=b.id;
        card.append(el('small',known[b.id]?'合照已收藏':'尚未發現'),el('h3',known[b.id]?b.name:'未揭曉的默契'),el('p',b.clue));
        if(known[b.id]){card.append(bondPhotoButton(b),el('p',effectText(b)),el('small',`相遇紀念 · ${known[b.id].slice(0,10)}`));}
        else if(b.clue2){const hint=el('details',null,'bond-second-clue');hint.append(el('summary','再看一點線索'),el('p',b.clue2));card.append(hint);}
        section.append(card);
      }
      pages.append(section);
    }
  };
  select.onchange=()=>{selectedAlbum=select.value;fillBonds();};fillBonds();bondPane.append(pages);
  // 特別插畫（湘 12/1 選 B）：主線尾聲插畫＋活動插畫，不算羈絆、沒有加成（js/cg-gallery.js）
  cgPane.append(el('p','主線故事和活動裡的特別插畫。打倒每章 Boss、看完活動劇場就會收進來，點一下放大。'));
  for(const g of CG_GROUPS){const got=g.got(state);const card=el('article',null,'team-bond-card cg-card');card.append(el('small',got?`已收藏 ${g.items.length} 張`:'尚未收藏'),el('h3',got?g.name:'未揭曉的插畫'),el('p',g.clue));
    if(got){const grid=el('div',null,'cg-grid');for(const it of g.items){const b=el('button',null,'cg-thumb');b.type='button';b.setAttribute('aria-label',`放大${g.name}的插畫`);b.setAttribute('aria-haspopup','dialog');const img=el('img');img.dataset.src=it.thumb||it.src;img.alt='';img.loading='eager';b.append(img);b.onclick=()=>openBondPhoto({id:it.id,name:g.name,cast:g.cast||'',nos:[]},b);grid.append(b);}card.append(grid);}
    cgPane.append(card);}
  host.replaceChildren(tabs,bondPane,cgPane);show();
}
// 常用隊伍按鈕縮小排一排，整合進討伐首頁的格子卡（玩家 11/28，湘選 C）
const mini=(text,fn,cls='')=>{const b=action(text,fn);b.classList.add('team-preset__btn');if(cls)b.classList.add(cls);return b;};
export function presetActions({p,i,free,picked,name,onChoose,onSave,onDelete}){
  const box=el('div',null,'team-preset__actions');
  if(p){const use=mini('選用',()=>onChoose(p.nos),'is-main');use.disabled=p.nos.some(n=>!free.includes(n));box.append(use);}
  const save=mini(p?'覆寫':'儲存目前三人',()=>onSave(i,picked,p?p.name:(name?.value||'')));save.disabled=picked.length!==3;if(p)save.setAttribute('aria-label','覆寫此隊');box.append(save);
  if(p)box.append(mini('清除',()=>onDelete(i)));
  return box;
}
export function renderTeamTools(host,{state,comparison,onChoose}){
  const compare=el('details',null,'team-compare');compare.open=host.querySelector('.team-compare')?.open||false;compare.append(el('summary','最佳隊伍比較'),el('p','依目前可出發的角色與已發現的羈絆比較（勇者隊也會列出）。三星需戰力達對手 1.6 倍，僅在必勝時標示門檻。'));
  const seen=new Set();for(const [label,t] of [['最高戰力',comparison.strength],['最快必勝',comparison.fastest],['勇者隊',comparison.heroes]]){if(!t)continue;const key=[...t.nos].sort().join();if(seen.has(key)&&label!=='勇者隊')continue;seen.add(key);
    const row=el('article',null,'team-compare-row');const heading=label==='最高戰力'&&comparison.fastest&&[...comparison.fastest.nos].sort().join()===key&&t.chance===1?'最高戰力／最快必勝':label;row.append(el('b',label==='最快必勝'&&t.chance<1?'最快候選（未保證勝利）':heading),el('p',t.nos.map(n=>CHARACTERS[n].name).join('、')),el('small',`約 ${t.minutes} 分鐘 · 戰力 ${t.total} · ${t.chance===1?`${t.stars} 星門檻達成`:`勝率約 ${Math.round(t.chance*100)}%`}`));
    if(t.bond)row.append(el('small',t.bond.id==='general'?effectText(t.bond):state.teamBonds?.unlocked[t.bond.id]?`${t.bond.name} · ${effectText(t.bond)}`:'未知的 LV5 默契正在共鳴'));
    row.append(action('選用這一隊',()=>onChoose(t.nos)));compare.append(row);
  }if(!comparison.strength)compare.append(el('p','目前沒有可以出發的小湘。'));host.replaceChildren(compare);
}
