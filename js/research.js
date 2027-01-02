import { CHARACTERS, SERIES, characterSources, thumbSources, loadWithFallback } from './eggs.js';
import { RECIPES, seriesTags } from './recipes.js';
import { labStatuses, labStatusFor, labSlots, freeSlot, fmtLeft, LAB_SLOT_COST, bondReady, recipeHidden, brewDays, labNos } from './lab.js';
// 再調配（湘 12/7 選 A）：配方完成後同一組可以再放進研究室，孵出來算重複遇見（★+1）
const againCopy = (state, recipe) => `想讓她升星的話，再把兩位放進研究室調配 ${brewDays(state, recipe)} 天，會再送一顆紀念蛋（重複遇見＝★+1，滿 ★5 給星光糖）。`;
const asset = path => new URL(path, new URL('../', import.meta.url)).href;
const ownedFor = state => Object.values(CHARACTERS).filter(c => state.dex?.[c.no]);

// The real game provides onStudy (persistent notes). The independent demo remains read-only.
export function createResearch({ root, getState, onCollect = () => {}, onStudy = null, onBrew = null, onCancelBrew = null, onBuyLab = null, getAway = () => ({ errand: new Set(), battle: new Set() }) }) {
  root.innerHTML = `
    <div class="research-eyebrow"><span>RESEARCH / 01</span><span class="research-preview-tag">${onStudy ? "研究筆記" : "介面預覽"}</span></div>
    <h1 class="research-heading">孵化研究室</h1>
    <p class="research-intro">兩位夥伴，一顆蛋。一點新的可能。</p>
    <section class="research-locked" hidden><span class="research-lock-mark" aria-hidden="true">＋</span><h2>先讓家裡熱鬧一點。</h2><p class="research-unlock-copy"></p><button type="button" class="research-primary" data-collect>前往培育 <span aria-hidden="true">⟶</span></button></section>
    <section class="research-labs" hidden aria-live="polite"></section>
    <div class="research-workspace">
      <div class="research-stage" role="group" aria-label="選擇兩位研究搭檔">
        <button type="button" class="research-slot" data-slot="0"><span class="research-slot-art"></span><span class="research-slot-name"></span><span class="research-slot-action"></span></button>
        <div class="research-specimen" aria-hidden="true"><img src="${asset('assets/eggs/ordinary/shell.webp')}" alt="" loading="lazy"></div>
        <button type="button" class="research-slot" data-slot="1"><span class="research-slot-art"></span><span class="research-slot-name"></span><span class="research-slot-action"></span></button>
      </div>
      <p class="research-pair-status" role="status"></p>
      <div class="research-note-tabs" role="group" aria-label="選擇研究筆記">${RECIPES.map((r, i) => `<button type="button" data-note="${i}" aria-pressed="${i === 0}">NOTE ${String(i + 1).padStart(2, '0')} · ${r.note.title}</button>`).join('')}</div>
      <section class="research-notebook" aria-labelledby="research-note-title"><div class="research-note-meta"><span data-note-no>NOTE 01</span><span class="research-note-state">等待靈感</span></div><h2 id="research-note-title">甜甜的相遇</h2><p class="research-poem">一位喜歡紅色，一位總把點心留給你。<br>兩份小小的偏愛，會不會有新的味道？</p><div class="research-pair" hidden></div><ul class="research-clues"><li data-clue="002">尋找喜歡甜甜紅色的夥伴</li><li data-clue="005">尋找熟悉點心香氣的夥伴</li></ul></section>
      <button type="button" class="research-primary" data-preview disabled>先選好兩位搭檔</button>
      <p class="research-go-hint" role="status" hidden></p>
      <p class="research-disclaimer">${onStudy ? "研究不消耗能量或蛋。找到配方後，把兩位小湘放進研究室調配，時間到就會送來紀念蛋。完成的配方可以再調配，再拿一顆讓配方小湘升星。" : "這是獨立示範，不消耗能量或蛋，也不發放角色。"}</p>
      <section class="research-history" ${onStudy ? "" : "hidden"}><h2>研究紀錄 <span class="research-history-count"></span></h2><p class="research-history-intro">每一組搭檔都能留下線索；同一組重新研究不會重複新增紀錄。</p><ol class="research-history-list"></ol></section>
    </div>
    <dialog class="sheet residents-dialog research-picker" aria-labelledby="research-picker-title"><div class="drawer-heading"><div><small>CHOOSE A RESEARCH PARTNER</small><h2 id="research-picker-title">邀請一位夥伴</h2></div><button type="button" class="close-button" data-close-picker aria-label="關閉搭檔選擇">×</button></div><p class="research-picker-copy">只列出你已收集的小湘，同一位只能選一次。</p><div class="research-picker-tools"><input class="presenter-search research-search" type="search" placeholder="找小湘：名字、編號或稀有度" autocomplete="off" enterkeyhint="search" aria-label="搜尋小湘"></div><div class="research-partner-list"></div><button class="research-text-button" type="button" data-clear>清除此位置</button></dialog>
    <dialog class="sheet research-result" aria-labelledby="research-result-title"><span class="research-preview-tag">${onStudy ? "研究記錄" : "研究結果預覽"}</span><img class="research-result-image" alt=""><p class="research-result-eyebrow"></p><div class="research-result-pair" hidden></div><h2 id="research-result-title"></h2><p class="research-result-copy"></p><p class="research-result-safe">${onStudy ? "研究筆記已保存。找到配方的話，把兩位放進研究室調配，時間到才會送來紀念蛋。" : "這是示範結果，收藏與遊戲進度不會改變。"}</p><button type="button" class="research-primary research-brew" data-brew hidden></button><p class="research-brew-status" role="status"></p><button type="button" class="research-primary" data-close-result>回到研究筆記</button></dialog>`;
  const find = selector => root.querySelector(selector);
  const picker = find('.research-picker'), result = find('.research-result');
  let slots = [null, null], editing = 0, noteIndex = 0, studying = false;
  function portrait(image, character, small = false) {
    image.alt = character.name;
    loadWithFallback(image, (small ? thumbSources : characterSources)(character.image).map(asset));
  }
  // 研究出來的配方直接顯示是誰跟誰（湘 11/30）：找到過、調配中或完成的配方，筆記上換成兩位搭檔
  function pairState(state, recipe) {
    if (!recipe) return null;
    if (state.recipes?.[recipe.id]?.done) return 'done';
    if (labStatusFor(state, recipe.id)) return 'brewing';
    const trials = Array.isArray(state.research?.trials) ? state.research.trials : [];
    return trials.some(t => t?.recipe === recipe.id) ? 'found' : null;
  }
  const PAIR_LABEL = { found: '已找到配方', brewing: '調配中', done: '配方完成' };
  function face(character, cls = 'research-pair__face') {
    const box = document.createElement('span'); box.className = cls;
    const img = new Image(); img.decoding = 'async'; portrait(img, character, true); box.append(img); return box;
  }
  const short = c => c?.name || '小湘';
  function pairView(state, recipe, kind) {
    const host = document.createElement('div'); host.className = 'research-pair__in'; host.dataset.state = kind;
    const [a, b] = recipe.members.map(no => CHARACTERS[no]);
    const target = CHARACTERS[recipe.target], owned = kind === 'done' || state.dex?.[recipe.target];
    const st = labStatusFor(state, recipe.id);
    const status = kind === 'brewing' && st ? `調配中 · 還要 ${fmtLeft(st.left)}` : kind === 'done' ? `孵出了${short(target)} · 可以再調配升星` : `放進研究室調配 ${recipe.days} 天`;
    const cell = (c, name, extra = '') => { const d = document.createElement('div'); d.className = `research-pair__cell${extra}`; if (c) d.append(face(c)); else { const e = document.createElement('span'); e.className = 'research-pair__face is-egg'; const i = new Image(); i.src = asset('assets/eggs/keepsake/shell.webp'); i.alt = ''; e.append(i); d.append(e); } const n = document.createElement('b'); n.textContent = name; d.append(n); return d; };
    const op = t => { const o = document.createElement('i'); o.className = 'research-pair__op'; o.textContent = t; return o; };
    const row = document.createElement('div'); row.className = 'research-pair__formula';
    row.append(cell(a, short(a)), op('＋'), cell(b, short(b)), op('→'), owned && target ? cell(target, short(target), ' is-result') : cell(null, '？', ' is-result'));
    const p = document.createElement('p'); p.className = 'research-pair__status'; p.textContent = status;
    host.append(row, p); return host;
  }
  // 研究室：每個研究欄位一張卡（湘 11/25 選 A：上下兩張卡）。第二格沒開時，有在調配就多一張虛線卡可以花化石開
  function labCard(st, i) {
    const card = document.createElement('div'); card.className = 'research-lab'; card.dataset.lab = String(i);
    card.innerHTML = `<div class="research-lab__art"></div><div class="research-lab__body"><small></small><h2></h2><p class="research-lab__who"></p><div class="research-lab__bar"><span></span></div><p class="research-lab__left"></p><button type="button" class="research-lab__cancel" data-cancel-brew="${i}">中止調配</button></div>`;
    const art = card.querySelector('.research-lab__art');
    for (const no of st.members) { const img = new Image(); portrait(img, CHARACTERS[no], true); art.append(img); }
    card.querySelector('small').textContent = `LAB ${String(i + 1).padStart(2, '0')} · ${st.repeat ? '再調配中' : '調配中'}`;
    card.querySelector('h2').textContent = `《${st.recipe.note.title}》`;
    card.querySelector('.research-lab__who').textContent = st.members.map(no => CHARACTERS[no]?.name || '小湘').join(' × ');
    const total = st.days * 864e5, pct = Math.min(100, Math.round(100 * (total - st.left) / total));
    card.querySelector('.research-lab__bar span').style.width = `${pct}%`;
    card.querySelector('.research-lab__left').textContent = st.ready ? '調配完成！紀念蛋馬上送到～' : `第 ${st.day} / ${st.days} 天 · 還要 ${fmtLeft(st.left)}`;
    return card;
  }
  function emptyCard(i, locked) {
    const card = document.createElement('div'); card.className = 'research-lab research-lab--empty'; card.dataset.lab = String(i);
    card.innerHTML = `<div class="research-lab__flask" aria-hidden="true">＋</div><div class="research-lab__body"><small></small><h2></h2><p class="research-lab__who"></p></div>`;
    card.querySelector('small').textContent = `LAB ${String(i + 1).padStart(2, '0')} · ${locked ? '未開放' : '空著'}`;
    card.querySelector('h2').textContent = locked ? '第二個研究欄位' : '這一格空著';
    if (!locked) { card.querySelector('.research-lab__who').textContent = '從研究紀錄挑一組找到的配方，放進來一起調配。'; return card; }
    const have = getState().fossils || 0, short = Math.max(0, LAB_SLOT_COST - have);
    card.querySelector('.research-lab__who').textContent = short ? `同時調配兩組配方，紀念蛋來得更快。還差 ${short} 化石。` : '同時調配兩組配方，紀念蛋來得更快。';
    const buy = document.createElement('button'); buy.type = 'button'; buy.className = 'research-lab__buy'; buy.dataset.buyLab = '';
    buy.disabled = Boolean(short); buy.textContent = `🦴 ${LAB_SLOT_COST} 化石開放`;
    const status = document.createElement('p'); status.className = 'research-lab__status'; status.setAttribute('role', 'status');
    card.querySelector('.research-lab__body').append(buy, status);
    return card;
  }
  function renderLab() {
    const panel = find('.research-labs'); if (!onBrew) { panel.hidden = true; return; }
    const state = getState(), sts = labStatuses(state), slotsOpen = labSlots(state), used = sts.filter(Boolean).length;
    panel.hidden = !used; if (!used) { panel.replaceChildren(); return; }
    const head = document.createElement('div'); head.className = 'research-labs__head';
    head.innerHTML = '<span>IN THE LAB · 研究台</span><b></b>';
    head.querySelector('b').textContent = `${used} / ${slotsOpen} 使用中`;
    const cards = sts.map((st, i) => st ? labCard(st, i) : emptyCard(i, false));
    if (slotsOpen < 2 && onBuyLab) cards.push(emptyCard(1, true));
    panel.replaceChildren(head, ...cards);
  }
  // 研究結果／研究紀錄裡的「放進研究室」按鈕
  function setBrew(recipe, discovered) {
    const btn = find('[data-brew]'); find('.research-brew-status').textContent = '';
    if (!onBrew || !recipe) { btn.hidden = true; return; }
    const state = getState(), st = labStatusFor(state, recipe.id);
    btn.hidden = false; btn.dataset.brew = recipe.id;
    if (st) { btn.disabled = true; btn.textContent = `調配中 · 還要 ${fmtLeft(st.left)}`; }
    else if (!bondReady(state, recipe)) { btn.disabled = true; btn.textContent = `兩位好感都到 Lv.${recipe.bond} 才能調配`; }
    else if (freeSlot(state) < 0) { btn.disabled = true; btn.textContent = labSlots(state) > 1 ? '研究室兩格都在調配' : '研究室正在調配別組'; }
    else { btn.disabled = false; btn.textContent = discovered ? `🧪 再調配 ${brewDays(state, recipe)} 天（★+1）` : `🧪 放進研究室調配 ${recipe.days} 天`; }
  }
  // 研究筆記一鍵帶入（湘 12/10）：已找到／完成的配方，點筆記就把兩位帶進搭檔位置，
  // 搭檔位置是這兩位（或空著）時，「開始組合研究」直接放進研究室調配。不能調配時說清楚原因。
  function noteGo(state, recipe) {
    if (!onBrew || !recipe) return null;
    const kind = pairState(state, recipe); if (!kind) return null;
    const empty = slots.every(s => !s), auto = recipe.members.map(no => state.dex?.[no] ? no : null), same = auto.every((no, i) => slots[i] === no) || recipe.members.every(no => slots.includes(no));
    if (!empty && !same) return null; // 搭檔換成別人＝想試新組合，照一般研究
    const name = no => CHARACTERS[no]?.name || '小湘';
    const st = labStatusFor(state, recipe.id);
    if (st) return { label: `調配中 · 還要 ${fmtLeft(st.left)}`, hint: '這組已經在研究室裡了，時間到紀念蛋會自己送來。' };
    const missing = recipe.members.find(no => !state.dex?.[no]);
    if (missing) return { label: `還沒有${name(missing)}`, hint: `要先迎接${name(missing)}，才能放進研究室調配。` };
    if (!bondReady(state, recipe)) return { label: `好感都到 Lv.${recipe.bond} 才能調配`, hint: '' };
    const inLab = new Set(labNos(state)), labbed = recipe.members.find(no => inLab.has(no));
    if (labbed) return { label: `${name(labbed)}正在調配別組`, hint: `${name(labbed)}在研究室調配另一組配方，等那組完成再來。` };
    if (freeSlot(state) < 0) return { label: labSlots(state) > 1 ? '研究室兩格都在調配' : '研究室正在調配別組', hint: labSlots(state) > 1 ? '等其中一組完成再來。' : `等那組完成再來；也可以花 ${LAB_SLOT_COST} 化石開第二個研究欄位，兩組一起調配。` };
    const away = getAway(state) || {}, out = recipe.members.find(no => away.errand?.has(no)), fight = recipe.members.find(no => away.battle?.has(no));
    if (out) return { label: `${name(out)}出門了`, hint: `${name(out)}正在出門，等她回來再放進研究室。` };
    if (fight) return { label: `${name(fight)}在討伐中`, hint: `${name(fight)}正在討伐，等她回來再放進研究室。` };
    const days = brewDays(state, recipe), again = kind === 'done';
    return { ok: true, id: recipe.id, label: again ? `🧪 再調配 ${days} 天（★+1） ⟶` : `🧪 開始調配 ${days} 天 ⟶`, hint: '' };
  }
  function update() {
    renderLab();
    const owned = ownedFor(getState()), ids = owned.map(c => c.no);
    slots = slots.map(id => ids.includes(id) ? id : null);
    const locked = owned.length < 3;
    find('.research-locked').hidden = !locked;
    find('.research-workspace').hidden = locked;
    find('.research-unlock-copy').textContent = `已收集 ${owned.length} / 3 種小湘，再迎接 ${Math.max(0, 3 - owned.length)} 位新夥伴，就能一起研究。`;
    if (locked) { picker.close(); result.close(); }
    root.querySelectorAll('[data-slot]').forEach((button, index) => {
      const character = CHARACTERS[slots[index]], host = button.querySelector('.research-slot-art');
      host.replaceChildren();
      if (character) { const image = new Image(); portrait(image, character); host.append(image); }
      else { const plus = document.createElement('span'); plus.className = 'research-slot-plus'; plus.textContent = '＋'; host.append(plus); }
      button.querySelector('.research-slot-name').textContent = character?.name || `搭檔 ${index + 1}`;
      button.querySelector('.research-slot-action').textContent = character ? '更換夥伴 ⌄' : '選擇小湘 ↗';
      button.setAttribute('aria-label', character ? `更換搭檔 ${index + 1}：${character.name}` : `選擇研究搭檔 ${index + 1}`);
    });
    const note = RECIPES[noteIndex];
    const matched = note.members.every(id => slots.includes(id));
    find('[data-note-no]').textContent = 'NOTE ' + String(noteIndex + 1).padStart(2, '0');
    find('#research-note-title').textContent = note.note.title;
    find('.research-poem').textContent = note.note.poem;
    root.querySelectorAll('[data-note]').forEach(button => { button.setAttribute('aria-pressed', String(Number(button.dataset.note) === noteIndex)); const r = RECIPES[Number(button.dataset.note)]; button.hidden = recipeHidden(getState(), r); }); // secret 配方：兩位都到手才出現；bond 配方：好感也要到
    find('.research-pair-status').textContent = slots.every(Boolean) ? '搭檔就位，可以開始研究了。' : '點選兩側，邀請小湘一起研究。';
    find('.research-note-state').textContent = matched ? '線索相合' : slots.some(Boolean) ? '收集線索中' : '等待靈感';
    root.querySelectorAll('[data-clue]').forEach((clue, i) => {
      const who = note.members[i], found = slots.includes(who);
      const unknown = note.note.clues, discovered = note.note.found;
      clue.classList.toggle('is-found', found);
      clue.textContent = (found ? '✓ ' : '○ ') + (found ? discovered[i] : unknown[i]);
    });
    const kind = pairState(getState(), note), pairBox = find('.research-pair');
    root.querySelector('.research-notebook').dataset.pair = kind || '';
    if (kind) {
      find('.research-note-state').textContent = PAIR_LABEL[kind];
      const view = pairView(getState(), note, kind);
      pairBox.replaceChildren(view); pairBox.hidden = false;
      find('.research-clues').hidden = true;
    } else { pairBox.hidden = true; pairBox.replaceChildren(); find('.research-clues').hidden = false; }
    root.querySelectorAll('[data-note]').forEach(button => button.classList.toggle('is-paired', Boolean(pairState(getState(), RECIPES[Number(button.dataset.note)]))));
    const go = !locked && !studying ? noteGo(getState(), note) : null, goBtn = find('[data-preview]'), goHint = find('.research-go-hint');
    if (go) {
      goBtn.dataset.go = go.ok ? go.id : ''; goBtn.disabled = !go.ok; goBtn.textContent = go.label;
      goHint.textContent = go.hint; goHint.hidden = !go.hint;
    } else {
      delete goBtn.dataset.go; goHint.hidden = true; goHint.textContent = '';
      goBtn.disabled = locked || studying || !slots.every(Boolean);
      goBtn.textContent = studying ? '記錄研究中……' : slots.every(Boolean) ? (onStudy ? '開始組合研究 ⟶' : '查看研究結果預覽 ⟶') : '先選好兩位搭檔';
    }
    if (onStudy) renderHistory();
    if (picker.open) renderPicker();
  }
  function renderHistory() {
    const all = getState().research?.trials || [];
    const entries = Array.isArray(all) ? all : [];
    find('.research-history-count').textContent = entries.length + ' 組';
    const list = find('.research-history-list');
    list.replaceChildren();
    if (!entries.length) {
      const empty = document.createElement('li');
      empty.textContent = '還沒有研究紀錄。挑兩位小湘，試試看第一個組合！';
      list.append(empty); return;
    }
    for (const trial of entries.slice(-12).reverse()) {
      if (!Array.isArray(trial?.members) || trial.members.length !== 2) continue;
      const pair = trial.members.map(no => CHARACTERS[no]?.name || '未知小湘').join(' × ');
      const line = document.createElement('li');
      const title = document.createElement('strong');
      title.textContent = pair;
      const detail = document.createElement('small');
      const recipe = RECIPES.find(r => r.id === trial.recipe);
      const done = recipe && (getState().recipes?.[recipe.id]?.done || getState().dex?.[recipe.target]);
      detail.textContent = (done ? '配方已完成' : trial.recipe ? '發現關鍵配方線索' : trial.kind === 'near' ? '似乎有一點關聯' : '暫無明確線索') + (trial.at ? ' · ' + String(trial.at).slice(0, 10) : '') + ' ›';
      // 整列可以點：再看一次這組搭檔找到的線索（11/19 湘）
      const open = document.createElement('button'); open.type = 'button'; open.className = 'research-history-open';
      open.dataset.trial = String(entries.indexOf(trial)); open.setAttribute('aria-label', `查看 ${pair} 的研究紀錄`);
      open.append(title, detail); line.append(open); list.append(line);
    }
  }
  // 研究紀錄詳情：用研究結果的視窗再顯示一次（關鍵線索會附上配方筆記和目前進度）
  function showTrial(trial) {
    const saved = getState();
    const recipe = RECIPES.find(r => r.id === trial.recipe);
    const discovered = recipe && (saved.recipes?.[recipe.id]?.done || saved.dex?.[recipe.target]);
    const pair = trial.members.map(no => CHARACTERS[no]?.name || '未知小湘').join(' × ');
    result.dataset.match = String(Boolean(recipe));
    const image = find('.research-result-image');
    if (discovered && CHARACTERS[recipe.target]) portrait(image, CHARACTERS[recipe.target]);
    else { image.src = asset('assets/eggs/ordinary/shell.webp'); image.alt = '尚未孵化的研究樣本'; }
    find('.research-result-eyebrow').textContent = `RESEARCH NOTES · ${pair}`;
    find('#research-result-title').textContent = discovered ? CHARACTERS[recipe.target].name : recipe ? '關鍵線索' : trial.kind === 'near' ? '有點接近了' : '研究紀錄';
    if (recipe) {
      find('.research-result-copy').textContent = `《${recipe.note.title}》${recipe.note.poem} ` + (discovered
        ? '這個配方已完成，成功收藏了研究成果！' + againCopy(saved, recipe)
        : `${recipe.note.found.join('')}把${pair}放進研究室調配 ${recipe.days} 天，就能取得紀念蛋。`);
    } else {
      find('.research-result-copy').textContent = trial.kind === 'near'
        ? '當時覺得其中一位夥伴和某份配方有關……換一位搭檔試試看吧。'
        : '這組搭檔暫時沒有指向已知配方。';
    }
    setBrew(recipe, discovered);
    resultPair(recipe);
    if (!result.open) result.showModal();
  }
  // 研究結果視窗：找到配方時，在標題上面放兩位搭檔的頭像和名字
  function resultPair(recipe) {
    const box = find('.research-result-pair'); box.replaceChildren(); box.hidden = !recipe; if (!recipe) return;
    recipe.members.forEach((no, i) => {
      const c = CHARACTERS[no]; if (i) { const x = document.createElement('i'); x.textContent = '×'; box.append(x); }
      const w = document.createElement('span'); w.className = 'research-result-pair__who'; w.append(face(c, 'research-result-pair__face'));
      const n = document.createElement('b'); n.textContent = short(c); w.append(n); box.append(w);
    });
  }
  // 邀請搭檔：搜尋＋依系列分組的四欄格子，系列可收合並記住（11/28 湘選 C：原本一位一大列，一百多位要一直滑）
  const FOLD_KEY = 'siang-collector:research-fold:v1';
  let folded = (() => { try { return JSON.parse(localStorage.getItem(FOLD_KEY)) || []; } catch { return []; } })();
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  function partnerTile(character, tried) {
    const button = el('button', 'research-partner'); button.type = 'button'; button.dataset.partner = character.no;
    const other = slots[1 - editing] === character.no, mine = slots[editing] === character.no;
    button.disabled = other;
    button.setAttribute('aria-pressed', String(mine));
    const image = new Image(); image.loading = 'lazy'; image.decoding = 'async'; portrait(image, character, true);
    const rarity = el('i', 'research-partner__rarity', character.rarity); rarity.dataset.rarity = character.rarity;
    button.append(image, el('span', 'research-partner__name', character.name.replace(/小湘$/, '') || character.name), rarity);
    const note = other ? '另一側' : mine ? '✓ 已選' : tried ? '試過' : '';
    if (note) button.append(el('small', `research-partner__note${tried && !other && !mine ? ' is-tried' : ''}`, note));
    button.setAttribute('aria-label', `${character.name}，${character.rarity}${other ? '，已在另一側' : mine ? '，已選擇' : tried ? '，和另一位研究過' : ''}`);
    return button;
  }
  function renderPicker() {
    find('#research-picker-title').textContent = `邀請搭檔 ${editing + 1}`;
    const state = getState(), owned = ownedFor(state);
    // 另一側已經選好時，標出跟她研究過的人（省得重複試）
    const partnerOf = slots[1 - editing], tried = new Set();
    for (const t of Array.isArray(state.research?.trials) ? state.research.trials : []) if (partnerOf && t?.members?.includes(partnerOf)) t.members.forEach(no => tried.add(no));
    const tile = c => partnerTile(c, tried.has(c.no));
    const groups = Object.keys(SERIES).map(id => [id, owned.filter(c => c.series === id)]).filter(([, l]) => l.length);
    const search = find('.research-search');
    const raw = search.value.trim().toLowerCase();
    const query = raw.replace(/^no\.?\s*/, '');
    // 打「No.002」是要找創始的 No.002，不要連 CH-002、DI-002 也跑出來（12/2）；不打 No. 照舊用部分比對
    const exactNo = /^no\.?\s*\d+$/.test(raw) ? query.padStart(3, '0') : null;
    find('.research-picker-tools').hidden = owned.length < 9;
    const grid = list => { const g = el('div', 'research-partner-grid'); g.append(...list.map(tile)); return g; };
    const out = [];
    if (query) {
      const hits = exactNo ? owned.filter(c => c.no === exactNo) : owned.filter(c => c.name.toLowerCase().includes(query) || c.no.toLowerCase().includes(query) || seriesTags(c.no).some(s => (SERIES[s]?.name || '').includes(query)) || c.rarity.toLowerCase() === query);
      out.push(hits.length ? grid(hits) : el('p', 'presenter-empty', `找不到「${search.value.trim()}」，換個字試試看。`));
    } else if (groups.length === 1) {
      out.push(grid(owned));
    } else {
      for (const [id, list] of groups) {
        const open = !folded.includes(id), picked = list.some(c => slots.includes(c.no));
        const head = el('button', 'research-series'); head.type = 'button'; head.dataset.foldSeries = id; head.setAttribute('aria-expanded', String(open));
        head.append(el('span', null, `${SERIES[id].name} · ${list.length}`), ...(picked ? [el('em', null, '✓')] : []), el('i', null, open ? '收起 ▾' : '展開 ▸'));
        out.push(head); if (open) out.push(grid(list));
      }
    }
    find('.research-partner-list').replaceChildren(...out);
    find('[data-clear]').disabled = !slots[editing];
  }
  function closePicker() { picker.close(); find(`[data-slot="${editing}"]`).focus({preventScroll:true}); }
  const click = async event => {
    const button = event.target.closest('button'); if (!button || button.disabled) return;
    if (button.matches('[data-collect]')) onCollect();
    if (button.matches('[data-brew]') && onBrew) {
      button.disabled = true;
      const err = await onBrew(button.dataset.brew);
      if (err) { find('.research-brew-status').textContent = err; button.disabled = false; return; }
      result.close(); update(); find('.research-lab')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return;
    }
    if (button.matches('[data-cancel-brew]') && onCancelBrew) {
      if (button.dataset.confirm !== '1') { button.dataset.confirm = '1'; button.textContent = '確定要中止嗎？已經調配的天數不會保留（再按一次）'; return; }
      await onCancelBrew(Number(button.dataset.cancelBrew) || 0); update(); return;
    }
    if (button.matches('[data-buy-lab]') && onBuyLab) {
      if (button.dataset.confirm !== '1') { button.dataset.confirm = '1'; button.textContent = `確定花 ${LAB_SLOT_COST} 化石？再按一次`; return; }
      button.disabled = true;
      const err = await onBuyLab();
      if (err) { update(); const s = find('.research-lab__status'); if (s) s.textContent = err; return; }
      update(); return;
    }
    if (button.matches('[data-trial]')) { const trial = (getState().research?.trials || [])[Number(button.dataset.trial)]; if (trial?.members?.length === 2) showTrial(trial); return; }
    if (button.matches('[data-note]')) {
      const i = Number(button.dataset.note); noteIndex = RECIPES[i] ? i : 0;
      // 找到過的配方：直接把兩位帶進搭檔位置（有的話），不用再自己找
      const r = RECIPES[noteIndex], st = getState();
      if (onBrew && !studying && pairState(st, r)) slots = r.members.map(no => st.dex?.[no] ? no : null);
      update();
    }
    if (button.matches('[data-slot]')) { if (ownedFor(getState()).length < 3) { update(); return; } editing = Number(button.dataset.slot); find('.research-search').value = ''; renderPicker(); picker.showModal(); find('.research-partner-list').scrollTop = 0; picker.scrollTop = 0; }
    if (button.matches('[data-close-picker]')) closePicker();
    if (button.matches('[data-fold-series]')) {
      const id = button.dataset.foldSeries;
      folded = folded.includes(id) ? folded.filter(x => x !== id) : [...folded, id];
      try { localStorage.setItem(FOLD_KEY, JSON.stringify(folded)); } catch {}
      renderPicker(); find(`[data-fold-series="${id}"]`)?.focus({ preventScroll: true }); return;
    }
    if (button.matches('[data-clear]')) { slots[editing] = null; closePicker(); update(); }
    if (button.matches('[data-partner]')) {
      const owned = ownedFor(getState());
      if (owned.length < 3 || !owned.some(c => c.no === button.dataset.partner) || slots[1-editing] === button.dataset.partner) { update(); renderPicker(); return; }
      slots[editing] = button.dataset.partner; closePicker(); update();
    }
    if (button.matches('[data-preview]') && button.dataset.go && onBrew) {
      const id = button.dataset.go; button.disabled = true;
      const err = await onBrew(id);
      if (err) { update(); const h = find('.research-go-hint'); h.textContent = err; h.hidden = false; return; }
      slots = [null, null]; update(); find('.research-lab')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return;
    }
    if (button.matches('[data-preview]')) {
      update(); if (find('[data-preview]').disabled) return;
      if (onStudy) {
        const pair = [...slots];
        studying = true; update();
        try {
          const transaction = await onStudy(pair);
          const outcome = transaction?.result;
          if (!outcome?.ok) throw new Error(outcome?.reason || '無法儲存研究紀錄。');
          const saved = transaction.state || getState();
          const recipe = RECIPES.find(r => r.id === outcome.record?.recipe);
          const discovered = recipe && (saved.recipes?.[recipe.id]?.done || saved.dex?.[recipe.target]);
          result.dataset.match = String(Boolean(recipe));
          const image = find('.research-result-image');
          if (discovered && CHARACTERS[recipe.target]) portrait(image, CHARACTERS[recipe.target]);
          else { image.src = asset('assets/eggs/ordinary/shell.webp'); image.alt = '尚未孵化的研究樣本'; }
          find('.research-result-eyebrow').textContent = outcome.repeat ? 'EXISTING NOTES' : recipe ? 'A POSSIBLE RECIPE' : 'RESEARCH LOGGED';
          find('#research-result-title').textContent = discovered ? CHARACTERS[recipe.target].name : recipe ? '找到關鍵線索！' : outcome.record.kind === 'near' ? '有點接近了！' : '留下新的研究紀錄';
          if (recipe) {
            find('.research-result-copy').textContent = (discovered ? '這個配方已完成，成功收藏了研究成果！' + againCopy(saved, recipe) :
              `這兩位搭檔的組合確實有特別的可能。把她們放進研究室調配 ${recipe.days} 天，就能取得紀念蛋。調配期間她們會待在研究室，不在首頁，也不能出門或討伐。`) +
              (outcome.repeat ? ' 這組配方已經記錄過，不會再新增一筆。' : '');
          } else {
            find('.research-result-copy').textContent = outcome.record.kind === 'near'
              ? '似乎有一位夥伴和某份配方有關……先把觀察寫下來，再試著換一位搭檔。'
              : '這組搭檔暫時沒有指向已知配方，但你的嘗試已收進研究筆記。';
            if (outcome.repeat) find('.research-result-copy').textContent += ' 這組搭檔已經研究過了。';
          }
          setBrew(recipe, discovered);
          resultPair(recipe);
          if (!result.open) result.showModal();
        } catch (error) {
          studying = false; update();
          find('.research-pair-status').textContent = error.message || '研究未儲存，請稍後再試。';
          return;
        } finally { studying = false; update(); }
        return;
      }
      const demoRecipe = RECIPES[noteIndex];
      const matched = demoRecipe.members.every(id => slots.includes(id));
      result.dataset.match = String(matched);
      const image = find('.research-result-image');
      if (matched) portrait(image, CHARACTERS[demoRecipe.target]);
      else { image.src = asset('assets/eggs/ordinary/shell.webp'); image.alt = '尚未發現新配方的蛋'; }
      find('.research-result-eyebrow').textContent = matched ? 'A POSSIBLE RECIPE' : 'A LITTLE MORE INSPIRATION';
      find('#research-result-title').textContent = matched ? CHARACTERS[demoRecipe.target].name : '還差一點靈感';
      setBrew(null); resultPair(null);
      find('.research-result-copy').textContent = matched ? `${demoRecipe.note.found.join('')}這組搭檔似乎找到了新的可能。` : '這組搭檔暫時沒有對上這則線索，換位夥伴再一起看看。';
      result.showModal();
    }
    if (button.matches('[data-close-result]')) { result.close(); if (!root.contains(document.activeElement)) find('[data-preview]').focus({preventScroll:true}); }
  };
  root.addEventListener('click', click);
  const typed = event => { if (event.target.matches('.research-search')) renderPicker(); };
  root.addEventListener('input', typed);
  update();
  return { update, destroy() { picker.close(); result.close(); root.removeEventListener('click', click); root.removeEventListener('input', typed); root.replaceChildren(); } };
}
