// 劇本轉檔後的修正（湘 12/11 試玩回饋）：tide-script.mjs 寫檔前會跑一次 fixChapter，重轉也不會掉。
// 每一條都可以重跑（已經修過就不動）。原始 md（dice-book-2/script/CHxx.md）改好之後，對應的條目可以刪掉。
const P = (p) => ({ p });
const go = (id) => ({ fx: { go: id } });
const isGo = (b, id) => b?.fx?.go === id;
const has = (blocks, id) => JSON.stringify(blocks || []).includes(`"go":"${id}"`);
const scene = (data, id) => data.scenes.find((s) => s.id === id);

// 「標記：海域」「標籤：海域」寫成正文會直接印在畫面上 → 拿掉，改成場景／地點的 tag（航海員在海域損失減半）
function seaTags(data) {
  const strip = (holder) => {
    const i = (holder.body || []).findIndex((b) => /^(標記|標籤)：海域$/.test(b?.p || ''));
    if (i < 0) return;
    holder.body.splice(i, 1); holder.tag = '海域';
  };
  for (const sc of data.scenes) { strip(sc); for (const l of sc.locs || []) strip(l); }
}

// 「芬奇：「……」」這種劇本寫法：名字會跟著印出來 → 改成台詞＋「芬奇說。」（書頁不顯示說話者，名字要留在敘述裡）
const SPEAKER = { 芬奇: 'MW-006', 管家: 'NAME:管家' };
function inlineSpeakers(data) {
  const walk = (x) => {
    if (Array.isArray(x)) {
      for (let i = 0; i < x.length; i++) {
        const m = typeof x[i]?.p === 'string' && x[i].p.match(/^(芬奇|管家)：(「.*」)$/);
        if (m) { x.splice(i, 1, { p: m[2], who: x[i].who || SPEAKER[m[1]] }, { p: `${m[1]}說。` }); i++; continue; }
        walk(x[i]);
      }
      return;
    }
    if (!x || typeof x !== 'object') return;
    Object.values(x).forEach(walk);
  };
  walk(data.scenes);
}

// 照護的「略過」：條件寫「略過」，存檔裡是 skip
function careSkip(data) {
  const walk = (x) => {
    if (Array.isArray(x)) return x.forEach(walk);
    if (!x || typeof x !== 'object') return;
    if (x.if && x.if.care === '略過') x.if.care = 'skip';
    Object.values(x).forEach(walk);
  };
  walk(data.scenes);
}

// 孤注一擲成功也拿到童謠碎片：歌詞卡只寫在「成功」裡，孤注成功那段沒有 → 補同一張（湘 12/11 第二輪：CH06、CH07）
function rhymeOnPush(data) {
  const walk = (x) => {
    if (Array.isArray(x)) return x.forEach(walk);
    if (!x || typeof x !== 'object') return;
    const ok = x.out?.ok; const po = x.out?.pushok;
    if (Array.isArray(ok) && Array.isArray(po)) {
      const card = ok.find((b) => /^HIDDEN RHYME/.test(b?.doc?.title || ''));
      if (card && !po.some((b) => b?.doc) && po.some((b) => b?.fx?.frag)) po.splice(po.findIndex((b) => b?.fx?.frag), 0, card);
    }
    Object.values(x).forEach(walk);
  };
  walk(data.scenes);
}

// 章末童謠：有的章一行寫成「*英文*／中文」，有的分兩行 → 都分兩行（湘 12/11 第二輪：格式不一）
function endLines(data) {
  if (!Array.isArray(data.end)) return;
  data.end = data.end.flatMap((l) => { const m = /^(\*[^*]+\*)／(.+)$/.exec(l); return m ? [m[1], m[2]] : [l]; });
}

// 旁白統一叫「芬奇」（有幾章寫「芬奇小姐」）；別人說話時稱「芬奇小姐」照舊（湘 12/11 第二輪）
function finchName(data) {
  const walk = (x) => {
    if (Array.isArray(x)) return x.forEach(walk);
    if (!x || typeof x !== 'object') return;
    if (typeof x.p === 'string' && !x.who && !/^「/.test(x.p)) x.p = x.p.replace(/芬奇小姐/g, '芬奇');
    Object.values(x).forEach(walk);
  };
  walk(data.scenes);
}

// 人物檔案：在 i 那一行後面收進來（已經有就不動）
const npcAfter = (blocks, i, npc) => { if (i >= 0 && !JSON.stringify(blocks).includes(`"npc":"${npc}"`)) blocks.splice(i + 1, 0, { fx: { npc } }); };
// 對話裡「告辭」類的選項：選了就結束這段對話（引擎看 exit）
const exitOpt = (data, id, label) => { const o = scene(data, id)?.options.find((x) => x.label === label); if (o) o.exit = true; };

const FIX = {
  '01'(data) {
    // 人物檔案沒有馬修神父：葬禮上他第一次開口後收進來
    const sc = scene(data, 'E03'); if (sc) npcAfter(sc.body, sc.body.findIndex((b) => b.p === '「——上帝。」'), 'MW-004');
  },
  '03'(data) {
    // 人物檔案沒有韋爾醫師：門診第一次見到他之後收進來
    const e1 = scene(data, 'E01'); if (e1) npcAfter(e1.body, e1.body.findIndex((b) => b.fx?.flag === '見過韋爾') - 1, 'MW-001');
    // 假說只有讀、沒有寫：E05 選「共享某種感官經驗」記下來，CH09 照護紀錄才會出現對應那一行
    const o = scene(data, 'E05')?.options.find((x) => x.key === '3');
    if (o && !JSON.stringify(o.out.ok).includes('"假說"')) o.out.ok.push({ fx: { count: '假說', v: '共享' } });
  },
  '04'(data) {
    // 夫妻之間「不打擾他們」是告辭：選了就結束，不要留著另外兩個問題（湘 12/11 第二輪）
    exitOpt(data, 'E09', '不打擾他們');
    // E01-A～C 沒有入口：車程中插播 A，正文最後依序插播 B、C
    const sc = scene(data, 'E01'); if (!sc || has(sc.body, 'E01-A')) return;
    const i = sc.body.findIndex((b) => b.p === '汽車沿著海岸道路行駛，逐漸遠離鎮中心。');
    sc.body.splice(i >= 0 ? i + 1 : sc.body.length, 0, go('E01-A'));
    sc.body.push(go('E01-B'), go('E01-C'));
  },
  '05'(data) {
    // E06-貝殼沒有入口：E06 選完以後進去（劇本：E06 四條路之後都會到）
    const sc = scene(data, 'E06'); if (sc && !has(sc.tail, 'E06-貝殼')) sc.tail.push(go('E06-貝殼'));
    // E09「你是不是有點怕牠？」是回答一個問題，只能選一個；不然奧利弗後面那段話每答一次就重講一次（湘 12/11 第二輪）
    const e9 = scene(data, 'E09'); if (e9) e9.pick = 1;
  },
  '06'(data) {
    // E03-扶沒有入口：E03 選完以後進去
    const sc = scene(data, 'E03'); if (sc && !has(sc.tail, 'E03-扶')) sc.tail.push(go('E03-扶'));
  },
  '07'(data) {
    // E04：六份文件原本塞在同一張卡裡，中間混著旁白和文件代號 → 一份一張卡，旁白拿出來當正文
    const e4 = scene(data, 'E04'); const di = e4 ? e4.body.findIndex((b) => b.doc && /^MISTWICK RESEARCH ARCHIVE/.test(b.doc.title)) : -1;
    if (di >= 0) {
      const out = []; let cur = null;
      const NARR = { '你注意到核准欄上的簽名。': { p: '你注意到核准欄上的簽名。' }, 'Victor Blackwood.': { p: '*Victor Blackwood.*' }, '芬奇小姐看了一眼文件。': { p: '芬奇看了一眼文件。' } };
      for (const l of e4.body[di].doc.zh) {
        const h = /^【(.+?)】（(DOC-[A-Z]+-\d+)）$/.exec(l);
        if (h) { cur = { doc: { title: h[1], en: [], zh: [], id: h[2] } }; out.push(cur); continue; }
        if (NARR[l]) { out.push(NARR[l]); cur = null; continue; }
        if (/^「.*」$/.test(l)) { out.push({ p: l, who: 'MW-006' }); cur = null; continue; }
        if (cur) cur.doc.zh.push(l); else out.push({ p: l });
      }
      e4.body.splice(di, 1, ...out);
    }
    // E08 沒有開場、六選二：補一句說明；選「聲音觀察紀錄」聽完唱片要回來看第二處（原本直接離開檔案室）；
    // 沒選聲音紀錄就不要播留聲機（E09 只從 E08-E 進來）→ 調查完直接去韋爾的研究室
    const e8 = scene(data, 'E08');
    if (e8) {
      if (!e8.body.length) e8.body.push(P('檔案室的櫃子裡還有許多沒有整理的資料。'), P('離開以前，你還來得及仔細看其中兩處。'));
      for (const o of e8.options) for (const bs of Object.values(o.out)) for (const b of bs || []) if (b.fx?.go === 'E09') b.fx.call = true;
      if (!has(e8.tail, 'E11')) e8.tail.push(go('E11'));
    }
    // E09：已經有碎片 03 的人聽完「已有」那段，不要再擲一次聆聽（歌詞卡會出現兩次）
    const e9 = scene(data, 'E09');
    if (e9) for (const b of e9.body) if (b.if?.stat === 'res' && b.then?.some((x) => /^E09-(判定|不足)$/.test(x.fx?.go || ''))) b.if = { all: [{ not: { frag: '03' } }, b.if] };
    // E15 第三次照護沒有開場
    const e15 = scene(data, 'E15'); if (e15 && !e15.body.length) e15.body.push(P('芬奇回到檔案櫃前整理文件。'), P('工作桌旁只剩下你，和盒子裡那個小小的生命。'));
    // E17「我需要一些時間思考。」是結束對話
    exitOpt(data, 'E17', '我需要一些時間思考。');
  },
  '09'(data) {
    // E12 第五次照護：拒絕赴約要接 E16（拒絕線），接受赴約照順序到 E13 門
    const sc = scene(data, 'E12'); if (!sc) return;
    const refuse = { if: { count: '赴約', v: '拒絕' }, then: [go('E16')] };
    for (const o of sc.options) {
      o.out.ok = o.out.ok.filter((b) => !isGo(b, 'E16'));
      if (!JSON.stringify(o.out.ok).includes('"赴約"')) o.out.ok.push(refuse);
    }
  },
  '10'(data) {
    // E04：劇本的說話人標籤（「芬奇：」）單獨一行 → 改成「芬奇小姐說：」（湘 12/11 實機：直接拿掉會看不出誰在說話）；韋爾依 RES 的模樣寫成敘述
    const sc = scene(data, 'E04');
    if (sc) {
      const WEIR = { '韋爾：空椅子旁傳來他的聲音。': '韋爾醫師的聲音從空椅子旁傳來。', '韋爾：偶爾看見模糊的身影。': '你偶爾能看見韋爾醫師模糊的身影。', '韋爾：能看見完整輪廓，但細節不穩定。': '你能看見韋爾醫師完整的輪廓，但細節並不穩定。', '韋爾：與其他在場者幾乎沒有可辨認的差異。': '韋爾醫師看起來與其他在場者幾乎沒有差別。' };
      const LABEL = { '維克多：': null, '芬奇：': '芬奇說：', '芬奇小姐說：': '芬奇說：', '馬修：': '馬修神父說：', '韋爾：': '韋爾醫師說：' }; // 維克多前一句已經是「維克多率先開口。」
      const fix = (blocks) => blocks.filter((b) => LABEL[b.p] !== null).map((b) => {
        if (b.p && LABEL[b.p]) return { ...b, p: LABEL[b.p] };
        if (b.p && WEIR[b.p]) return { ...b, p: WEIR[b.p] };
        if (b.then) return { ...b, then: fix(b.then), ...(b.else ? { else: fix(b.else) } : {}) };
        return b;
      });
      sc.body = fix(sc.body);
    }
    // E05：「探訪結束後：」是劇本格式
    const e5 = scene(data, 'E05'); if (e5) e5.tail = e5.tail.filter((b) => b.p !== '探訪結束後：');
    // E08 最後一次照護：開場是「你將盒子放在桌上。」，選「讓牠自己休息」又是同一句
    const f = scene(data, 'E08')?.options.find((o) => o.out.ok?.[0]?.p === '你將盒子放在桌上。'); if (f) f.out.ok[0] = P('你讓盒子留在桌上。');
  },
};

// 場景圖：文字和圖對不上的地方
const BG_FIX = {
  // 志願者：文字是走廊兩側四間單人觀察室，原圖是一間四張床的病房 → 地下研究設施走廊；誰同意了跟它同一頁
  // 職業專屬觀察：在檔案室重讀紀錄，原本又是病房圖 → 檔案室
  // 教堂外的世界：傍晚回到教堂裡，原本是早上的教堂圖 → 第一章光線較暗的教堂
  '07': { E06: 'BG-MW-045', E07: 'BG-MW-045', E10: 'BG-MW-047', E17: 'BG-MW-003' },
  // 拒絕線〈沒有寄出的回覆〉是傍晚，接受線〈回到霧汐鎮〉是接近黃昏，原本都用深夜的七號房 → 黃昏的七號房
  '09': { R04: 'BG-MW-008', E15: 'BG-MW-033' },
  // 大潮之日：凌晨下樓到廚房，原圖是下雨的空街（下一段寫沒有風、海面平靜）→ 灰鷗旅館一樓・大潮前夕
  '10': { E01: 'BG-MW-066' },
};

export function fixChapter(ch, data) {
  seaTags(data); careSkip(data); inlineSpeakers(data); rhymeOnPush(data); endLines(data); finchName(data);
  // 道具名稱前面的編號（ITEM-MW-005）會印在畫面上
  const s = JSON.stringify(data.scenes).replace(/"item":"ITEM-[A-Z]+-\d+ /g, '"item":"');
  data.scenes = JSON.parse(s);
  FIX[ch]?.(data);
  // 配錯的場景圖換成遊戲裡現有、對得上的圖（湘 12/11：用現有的圖，不突兀就好）
  for (const [id, bg] of Object.entries(BG_FIX[ch] || {})) { const sc = scene(data, id); if (sc) sc.bg = bg; }
  // 標成「對話（選一）」的對話只能問一題：原本每題都能問、每題都加信任，一次就能刷滿（湘 12/11：只能問一題）
  for (const sc of data.scenes) if (sc.pick == null && /對話（選一）/.test(sc.type || '')) sc.pick = 1;
  // 第七章韋爾的研究室也一樣（湘 12/11）
  if (ch === '07') { const e11 = data.scenes.find((x) => x.id === 'E11'); if (e11 && e11.pick == null) e11.pick = 1; }
  return data;
}
