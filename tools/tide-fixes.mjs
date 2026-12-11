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


// 整句換掉：只換完全相同的那一句（已經換過就找不到，重跑不會動）
function swapP(data, pairs) {
  const map = new Map(pairs);
  const walk = (x) => {
    if (Array.isArray(x)) return x.forEach(walk);
    if (!x || typeof x !== 'object') return;
    if (typeof x.p === 'string' && map.has(x.p)) x.p = map.get(x.p);
    Object.values(x).forEach(walk);
  };
  walk(data.scenes);
}
// 沒有旁白的選項：選了畫面什麼都沒有 → 補一兩句
const fillOpt = (data, id, label, lines) => { const o = scene(data, id)?.options.find((x) => x.label === label); if (o && !(o.out.ok || []).length) o.out.ok = lines.map(P); };
// 英文副標：有中文標題、沒有英文的場景
const EN = {
  '01': { 'E03-棺木': 'Inside the Coffin' },
  '03': { E07: 'Your Own Line of Inquiry' },
  '04': { 'E01-A': 'Reflections in the Glass', 'E01-B': 'Warmth in the Hall', 'E01-C': "Evelyn's Piano", E08: 'Through Trained Eyes' },
  '05': { E05: 'Through Trained Eyes', 'E06-貝殼': 'The Warm Shell', 'E10-B1': 'Mr. Morrow' },
  '06': { E06: 'Through Trained Eyes', 'E03-扶': 'The Unsteady Watchman' },
  '07': { E10: 'Through Trained Eyes' },
  '08': { E09: 'Through Trained Eyes' },
  '09': { E07: 'Through Trained Eyes', E09: 'One Last Search' },
  '10': { E06: 'A Final Professional Note' },
};

const FIX = {
  '01'(data) {
    // 人物檔案沒有馬修神父：葬禮上他第一次開口後收進來
    const sc = scene(data, 'E03'); if (sc) npcAfter(sc.body, sc.body.findIndex((b) => b.p === '「——上帝。」'), 'MW-004');
  },
  '02'(data) {
    // 三個「不動它」的選項沒有旁白，選了像沒按到（湘 12/11 從頭玩）
    fillOpt(data, 'E01-水杯', '放回原處', ['你把水杯放回原處。', '杯底在桌面留下一圈淡淡的水痕。']);
    fillOpt(data, 'E01-椅', '維持原狀', ['你沒有移動它。', '扶手椅繼續貼著牆壁。']);
    fillOpt(data, 'E03-呼吸', '繼續整理行李', ['你繼續整理行李。', '隔壁的呼吸聲一直沒有停。']);
    // 聆聽失敗只聽到腳步聲，下一段卻說「沒能聽清那首歌」→ 先讓旋律出現
    swapP(data, [['門外的聲音逐漸遠去。', '那陣聲響裡似乎夾著一段很輕的旋律。'], ['你沒能聽清那首歌。', '你沒能聽清那是什麼歌。']]);
  },
  '03'(data) {
    // 司機遞來的晚宴預約卡是空的
    const e9 = scene(data, 'E09'); const card = e9?.body.find((b) => b.doc?.title === 'DINNER RESERVATION')?.doc;
    if (card && !card.en.length) { card.en = ['The Blackwood Residence', 'Saturday, November 13, 1926 — Evening', 'Number of guests: ＿＿']; card.zh = ['布萊克伍德宅邸晚宴', '1926 年 11 月 13 日，星期六・傍晚', '用餐人數：＿＿']; }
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
    // E07：前三個選項奧利弗已經把卵交給你，後面又「把裝著生命體的小盒子交給你」→ 交兩次（湘 12/11 從頭玩）
    const e7 = scene(data, 'E07');
    if (e7) e7.options.forEach((o, i) => {
      const c = o.out.common?.[0]; if (c?.p !== '奧利弗將裝著生命體的小盒子交給你。') return;
      c.p = i < 3 ? '奧利弗又從隨身的小布袋取出一個空盒子，讓你把牠放進去。' : '奧利弗將小盒子交給你。';
    });
    // 醫師觀察：前面沒有吃點心的場面；「床底下」跟奧利弗說的東西對不上
    swapP(data, [['他描述的是一個有很多隻手、會在床底下等他睡著的東西。', '他描述的是一個有很多隻手、會陪他等到睡著的東西。'], ['你數了他的脈搏。每分鐘八十八次，跟剛才吃點心時一樣。', '你數了他的脈搏。每分鐘八十八次，對一個孩子來說十分平穩。']]);
  },
  '06'(data) {
    // E03-扶沒有入口：E03 選完以後進去
    const sc = scene(data, 'E03'); if (sc && !has(sc.tail, 'E03-扶')) sc.tail.push(go('E03-扶'));
    // 信的日期：燈塔日誌 13 日那天是空白，信是那天寫的
    const e2 = scene(data, 'E02'); const letter = e2?.body.find((b) => b.doc?.zh?.[0] === 'November 14, 1926')?.doc; if (letter) letter.zh[0] = 'November 13, 1926';
    // 燈塔抽屜裡的是要寄去教堂的清單，不是教堂寄來的
    const e13 = scene(data, 'E13'); if (e13?.title === '來自教堂的文件') { e13.title = '寄往教堂的清單'; e13.en = "Bound for St. Brendan's"; }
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
    // E17 前半還在地下檔案室，走上石階才回到教堂 → 開頭用檔案室，上樓後換教堂
    const e17 = scene(data, 'E17'); const up = e17 ? e17.body.findIndex((b) => b.p === '你重新走上石階。') : -1;
    if (up >= 0 && !e17.body[up + 1]?.bg) e17.body.splice(up + 1, 0, { bg: 'BG-MW-003' });
  },
  '08'(data) {
    // 醫師的觀察在燈塔之後，檢查是早上在旅館做的 → 寫成回想
    swapP(data, [['你請兩人各自閉眼觸碰鼻尖、從一百倒數、說出今天的日期。', '你想起早上在旅館，曾請兩人各自閉眼觸碰鼻尖、從一百倒數、說出今天的日期。']]);
  },
  '09'(data) {
    // E12 第五次照護：拒絕赴約要接 E16（拒絕線），接受赴約照順序到 E13 門
    const sc = scene(data, 'E12'); if (!sc) return;
    const refuse = { if: { count: '赴約', v: '拒絕' }, then: [go('E16')] };
    for (const o of sc.options) {
      o.out.ok = o.out.ok.filter((b) => !isGo(b, 'E16'));
      if (!JSON.stringify(o.out.ok).includes('"赴約"')) o.out.ok.push(refuse);
    }
    // E13 門：「再次」走向牆壁，但前面沒走過；門已經打開，下一段又握住把手、轉動門把
    // 床鋪：劇本的說話人標籤「未知聲音：」印在畫面上
    swapP(data, [['未知聲音：*我們觀察到，人類在這種姿勢下比較容易停止活動。*', '一個聲音輕輕說：*我們觀察到，人類在這種姿勢下比較容易停止活動。*']]);
    swapP(data, [['你再次走向那面牆壁。', '你走向那面沒有門的牆壁。'], ['你將門打開。', '你伸手碰了碰門把。'], ['外面沒有海水。', '門縫底下沒有滲進海水。']]);
    // E14 家的定義：「我們會記住這個回答。」在你回答之前就說了 → 那幾句搬到回答之後（湘 12/11 從頭玩）
    const e14 = scene(data, 'E14'); const k = e14 ? e14.body.findIndex((b) => b.p === '「我們會記住這個回答。」') : -1;
    if (k >= 0 && !e14.tail.length) e14.tail = e14.body.splice(k);
    // E07 職業觀察：劇本每個職業寫成一整段，畫面上擠成一塊；其他場景都是一句一行（湘 12/11「拆」）
    const e7 = scene(data, 'E07');
    for (const b of e7?.body || []) if (b.then) b.then = b.then.flatMap((x) => (typeof x.p === 'string' && !x.who ? x.p.match(/[^。]+。?/g).map((t) => ({ p: t })) : [x]));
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
    // 盒子不是「隻」；卵在盒子裡，不在懷中
    swapP(data, [['那隻陪伴你走過霧汐鎮的盒子，正放在桌上。', '那個陪伴你走過霧汐鎮的盒子，正放在桌上。'], ['你懷中的卵也開始活動。', '你帶著的盒子裡，卵也開始活動。']]);
  },
};

// 場景圖：文字和圖對不上的地方
const BG_FIX = {
  // 志願者：文字是走廊兩側四間單人觀察室，原圖是一間四張床的病房 → 地下研究設施走廊；誰同意了跟它同一頁
  // 職業專屬觀察：在檔案室重讀紀錄，原本又是病房圖 → 檔案室
  // 教堂外的世界：傍晚回到教堂裡，原本是早上的教堂圖 → 第一章光線較暗的教堂
  // 黃昏前的調查：文字在街上，原本是教堂圖 → 鎮上街道
  '01': { E04: 'BG-MW-002' },
  // 七號房：躺回床上那段是走廊圖 → 房內
  '02': { E06: 'BG-MW-010' },
  '07': { E06: 'BG-MW-045', E07: 'BG-MW-045', E10: 'BG-MW-047', E17: 'BG-MW-047' }, // E17 上樓後正文裡換教堂（FIX '07'）
  // 回到旅館大廳和兩人談話：原本沿用燈塔圖；第四次照護也是燈塔圖 → 跟後面同一張
  '08': { E02: 'BG-MW-006', E12: 'BG-MW-059' },
  // 拒絕線〈沒有寄出的回覆〉是傍晚，接受線〈回到霧汐鎮〉是接近黃昏，原本都用深夜的七號房 → 黃昏的七號房
  '09': { R04: 'BG-MW-008', E15: 'BG-MW-033' },
  // 大潮之日：凌晨下樓到廚房，原圖是下雨的空街（下一段寫沒有風、海面平靜）→ 灰鷗旅館一樓・大潮前夕
  // 最後的選擇：在設施控制台前，原本是外面的圖
  '10': { E01: 'BG-MW-066', E09: 'BG-MW-070' },
};

// 擠成一整段的旁白拆成一句一行（湘 12/11「全部拆」）：其他場景本來就是一句一行。
// 「」『』和 *斜體* 裡面的句號不拆；歌詞的斜線（/、／）拆成一行一句。
// 不拆：第六章數鐘聲（「四。鐘聲從頭頂傳來。」數字和那一聲是同一拍）、隱藏結局最後那句（上面英文 Goodnight, Investigator. 的翻譯）。
const KEEP_WHOLE = new Set(['晚安，調查員。今晚，請做一個好夢。']);
const SENT_END = new Set(['。', '！', '？']);
function splitSentences(s) {
  const out = []; let cur = ''; let q = 0; let it = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i]; cur += c;
    if (c === '「' || c === '『') q++;
    else if ((c === '」' || c === '』') && q) q--;
    else if (c === '*') it = !it;
    if (SENT_END.has(c) && !q && !it) {
      while (i + 1 < s.length && /[」』）)]/.test(s[i + 1])) cur += s[++i];
      if (cur.trim()) out.push(cur.trim()); cur = '';
    }
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}
function splitLyric(s) {
  const m = s.match(/^\*(.*)\*$/);
  const inner = m ? m[1] : s;
  const parts = inner.split(/\s*\/\s*|／/).map((t) => t.trim()).filter(Boolean);
  return m ? parts.map((t) => `*${t}*`) : parts;
}
function oneLinePerSentence(node) {
  if (Array.isArray(node)) {
    const out = [];
    node.forEach((x) => {
      oneLinePerSentence(x);
      const plain = x && typeof x === 'object' && typeof x.p === 'string' && Object.keys(x).length === 1;
      if (!plain) { out.push(x); return; }
      let parts;
      if (/ \/ |／/.test(x.p)) parts = splitLyric(x.p);
      else if (KEEP_WHOLE.has(x.p) || /^[一二三四五六七八九十]+。/.test(x.p)) parts = [x.p];
      else parts = splitSentences(x.p);
      out.push(...(parts.length > 1 ? parts.map((t) => ({ p: t })) : [x]));
    });
    node.splice(0, node.length, ...out);
    return;
  }
  if (!node || typeof node !== 'object') return;
  for (const [k, v] of Object.entries(node)) if (k !== 'doc') oneLinePerSentence(v);
}

// 第九章拒絕線補段（湘 12/11「補」「兩條都能開」「可以上線」）：拒絕線原本少了職業觀察、最後調查、童謠，也拿不到隱藏結局的兩個旗標
// R03 → R05 職業觀察 → R06 最後調查 → R04 → R07 童謠 →（四段都有）R08 演唱者 → E12。數值、檢定、共振門檻照接受線 E07／E09／E10／E11
const san = (lo, d) => ({ fx: { sanity: [lo, { n: 1, d, plus: 0, sign: -1 }], say: null } });
const res = (d) => ({ fx: { stat: 'res', d } });
const clue = (id, name) => ({ fx: { clue: id, name } });
const lines = (...ps) => ps.map(P);
const LYRIC = [
  '*The sea has no eyes, / But it watches you sleep. / The sea has no mouth, / But it sings from the deep.*',
  '*The sea has no hands, / Yet it holds you so tight. / The sea has no dreams. / It is dreaming you tonight.*',
  '*Someone dreams behind your eyes, / Someone breathes beneath your skin.*',
  '*Are you sleeping, little darling? / Shall we let the others in?*',
];
const lyric = (n) => ({ doc: { title: LYRIC[n - 1], en: [], zh: [] } });
const check = (key, label, skill, ok, fail, fumble, extra = {}) => ({ key, label, check: { skills: [skill], lv: 1 }, out: { ok, fail, fumble }, extra: [], ...extra });
const frag = (key, label, v, ok) => ({ key, label, if: { all: [{ not: { frag: `0${key}` } }, { stat: 'res', op: '>=', v }] }, out: { ok: [...ok, lyric(Number(key)), { fx: { frag: Number(key) } }, res(2)] }, extra: [] });
const REFUSE = [
  { id: 'R05', title: '職業專屬觀察', en: 'Through Trained Eyes', bg: 'BG-MW-033', type: '劇情', note: '不用檢定，六職業都 RES +3', options: [], tail: [], locs: [], body: [
    { if: { prof: '偵探' }, then: lines('你將芬奇留下的紀錄與奧利弗的畫並排放在桌上。', '紀錄寫著：房間內的餐點未被使用。', '畫裡的桌上放著三個盤子。', '一個盤子旁邊放著老花眼鏡，一個放著奶瓶，一個放著菸斗。', '第四個位置是空的。', '椅子被拉開了一點。') },
    { if: { prof: '醫師' }, then: lines('你重新閱讀芬奇的紀錄。', '外部感官反應：未確認。', '在你的病歷習慣裡，「未確認」並不等於「沒有」。', '它的意思是，儀器有反應，病人沒有回答。') },
    { if: { prof: '神秘學者' }, then: lines('你檢查了房門下方。', '昨晚透進藍光的地方。', '沒有符號，沒有鹽，沒有任何劃界的痕跡。', '擋在門外的，只有你說出口的那一句話。', '在你讀過的所有文獻裡，拒絕都需要儀式。', '你不知道它為什麼有效。') },
    { if: { prof: '記者' }, then: lines('你在筆記本上替今天的事寫標題。', '「調查員拒絕邀請」。', '你劃掉。', '「邀請未被接受」。', '你又劃掉。', '每一種寫法，都在決定誰才是這件事的主角。', '最後，你只寫下日期。') },
    { if: { prof: '神職人員' }, then: lines('你想起祈禱書裡關於門的那幾頁。', '叩門的，就給他開門。', '經文沒有寫，若門內的人不願意開，叩門的人該怎麼做。', '你翻到下一頁。', '也沒有寫。') },
    { if: { prof: '航海員' }, then: lines('你望向窗外的海。', '今天的浪十分規律，像有人在數著拍子。', '退潮時，沙灘上留下一排細小的痕跡。', '痕跡從水線延伸到旅館下方的堤岸，又退了回去。', '像是某種東西走到了門口，又走了回去。') },
    clue('職業:沒有赴約的房間', '職業:沒有赴約的房間'), res(3),
  ] },
  { id: 'R06', title: '最後一次調查', en: 'One Last Search', bg: 'BG-MW-006', type: '自由調查（五選二）', pick: 2, leave: 2, tail: [], locs: [],
    body: lines('傍晚以前，旅館裡十分安靜。', '艾莉絲帶著奧利弗去教堂幫忙。', '你有一段時間，可以獨自確認昨晚留下的痕跡。'),
    options: [
      check('A', '檢查房門與門縫', '偵查', [...lines('門縫下方的地板上有一道很淡的水痕。', '水痕與門縫等寬，沒有越過門檻。'), clue('CL-075b', '停在門檻的水痕'), res(3)], lines('你只看見木頭本來的紋路。'), [...lines('你蹲下身時，聽見門的另一側也有人蹲了下來。'), san(0, 4)]),
      check('B', '辨認未知生命的情緒', '心理學', [...lines('你回想拒絕邀請之後的那一刻。', '那不是憤怒，也不是失望。', '比較像一個人將準備好的禮物放回櫃子裡，然後在櫃子前站了很久。'), clue('CL-076b', '被收回的禮物'), res(3)], lines('你無法區分那是自己的感受，還是牠的。'), [...lines('你突然覺得十分抱歉，卻想不起自己做錯了什麼。'), san(0, 3), res(2)]),
      check('C', '比對芬奇的觀察紀錄', '圖書館', [...lines('你將今天的紀錄與二十三份病歷比對。', '過去六週，每一份紀錄都寫著「接觸已發生」。', '今天是第一次出現「未發生」。', '紀錄末尾有一行芬奇的鉛筆字：「是否應將拒絕視為一種回應？」', '下面又補了一句：「牠似乎是這樣認為的。」'), clue('CL-077b', '第一份未發生的紀錄'), res(3)], lines('你無法確定紀錄的先後順序。'), [...lines('你讀到一行字，抬起頭再看時，那行字已經不見了。'), san(0, 3)]),
      check('D', '嘗試定位聲音來源', '聆聽', [...lines('你聽見很輕的水聲。', '你走過走廊、樓梯與廚房，聲音始終停在你身後同一個距離。', '你停下腳步，它也停了下來。', '它沒有再靠近。'), clue('CL-078b', '保持距離的聲音'), res(3)], lines('你無法定位聲音。'), [...lines('你回過頭時，聽見有人用你的聲音說：「我不想去。」'), san(-1, 4), res(2)]),
      check('E', '觀察窗外的海', '偵查', [...lines('海面上有一片比周圍更加平靜的水。', '它沒有移動，一直停在你窗戶正對的位置。', '像一個在門口等候的人，知道自己不應該敲門。'), clue('CL-079b', '窗外等候的海'), res(4)], lines('海面反射的光線太強，你無法辨認。'), [...lines('你感覺自己正站在海面上，望著旅館二樓的一扇窗。'), san(-1, 6), res(3)], { tag: '海域' }),
    ] },
  { id: 'R07', title: '尚未完成的童謠', en: 'An Unfinished Song', bg: 'BG-MW-008', type: '童謠最後補收（不用檢定；每拿一段重新判 RES；可以隨時離開）', tail: [], locs: [],
    body: lines('你推開窗戶。', '巷口有幾個孩子圍成一圈在唱歌。', '奧利弗不在裡面。', '他們唱得不太整齊，有幾句總是唱錯。', '你發現，自己知道正確的歌詞。'),
    options: [
      frag('1', '聽孩子們唱完第一段', 15, lines('最小的那個孩子唱得最大聲。')),
      frag('2', '詢問孩子們，這首歌是誰教的', 30, lines('「沒有人教。」一個女孩說。', '「晚上睡覺的時候就會了。」')),
      frag('3', '留意歌聲裡多出來的那個聲部', 45, lines('孩子們有五個人，你卻數到六道聲音。')),
      frag('4', '跟著哼完最後一句', 60, lines('你沒有發出聲音，只是在心裡唱完。')),
      { key: '5', label: '關上窗戶', extra: [], out: { ok: [{ if: { all: [{ frag: '01' }, { frag: '02' }, { frag: '03' }, { frag: '04' }] }, then: [go('R08')] }, go('E12')] } },
    ] },
  { id: 'R08', title: '演唱者', en: 'The Singer', bg: 'BG-MW-008', type: '劇情（四片都在才有）', options: [], tail: [], locs: [], body: [
    ...lines('你關上窗戶以前，四段歌詞已經在筆記本上排成一首完整的歌。', '你輕聲哼唱。', '這一次，房間裡沒有其他聲音。', '你唱完最後一句。', '過了很久。', '非常遠的地方，海面上傳來同一句的尾音。', '它沒有比你更早開始。', '它等你唱完了，才跟著唱。'),
    null, // E11 的完整歌詞卡
    P('你不知道那是回音，還是回答。'),
    san(-1, 6), res(5), { fx: { flag: '童謠完整' } }, { fx: { flag: '演唱者辨識' } }, go('E12'),
  ] },
];
function refuseScenes(data) {
  if (scene(data, 'R05')) return;
  const full = scene(data, 'E11')?.body.find((b) => b.doc?.id === 'DOC-MW-073');
  const add = JSON.parse(JSON.stringify(REFUSE));
  const r08 = add.find((s) => s.id === 'R08'); r08.body = r08.body.map((b) => (b === null ? JSON.parse(JSON.stringify(full)) : b)).filter(Boolean);
  const at = (id) => data.scenes.findIndex((s) => s.id === id);
  data.scenes.splice(at('R03') + 1, 0, add[0], add[1]); // R03 選完往下一個主場景 → R05 → R06（五選二完）→ R04
  data.scenes.splice(at('R04') + 1, 0, add[2], add[3]);
  const r04 = scene(data, 'R04'); const g = r04?.body.find((b) => isGo(b, 'E12')); if (g) g.fx.go = 'R07';
}

// 拆成一句一行之後才改的地方（湘 12/11 記者線試玩）：比對的是拆好的句子，重轉也一樣適用
export const LATE = {
  '03'(data) {
    // E02 桌角的懷錶：兩個條件連著判，沒有懷錶那段先給了懷錶，「有懷錶」那段馬上也成立 → 收進口袋之後又「取出那隻從棺木裡找到的懷錶」，台詞講兩次
    // 改成「有／沒有」二選一；「您知道我在哪裡找到它的嗎」只接在棺木裡拿到懷錶那一支
    const o = scene(data, 'E02')?.options.find((x) => x.label === '桌角的懷錶'); const ok = o?.out.ok;
    const no = ok ? ok.findIndex((b) => b.if?.not?.item === '韋爾的懷錶') : -1;
    if (no >= 0) {
      const yes = ok.findIndex((b) => b.if?.item === '韋爾的懷錶' && b.then);
      const coffin = ok.findIndex((b) => b.if?.flag === '開過棺木');
      const merged = { if: { item: '韋爾的懷錶' }, then: [...(ok[yes]?.then || []), ...(coffin >= 0 ? [ok[coffin]] : [])], else: ok[no].then };
      o.out.ok = [merged, ...ok.filter((_, i) => ![no, yes, coffin].includes(i))];
    }
  },
  '07'(data) {
    // E18 兩份天氣預報：「直到返回旅館前」寫在街上那段，後面還接著「你抬起頭。天空十分晴朗」→ 改成當下
    swapP(data, [['直到返回旅館前，牠都沒有要求你的注意。', '這一路上，牠都沒有要求你的注意。']]);
  },
  '09'(data) {
    // E16 拒絕線：奧利弗本來就住在灰鷗旅館，不是「來到旅館」；芬奇早上才來過，傍晚是「又在找您」
    swapP(data, [['傍晚，奧利弗與塞繆爾來到旅館。', '傍晚，塞繆爾來到旅館。'], ['「對了，芬奇小姐正在找您。」', '「對了，芬奇小姐又在找您了。」']]);
    refuseScenes(data);
  },
};

export function fixChapter(ch, data) {
  seaTags(data); careSkip(data); inlineSpeakers(data); rhymeOnPush(data); endLines(data); finchName(data);
  // 道具名稱前面的編號（ITEM-MW-005）會印在畫面上
  const s = JSON.stringify(data.scenes).replace(/"item":"ITEM-[A-Z]+-\d+ /g, '"item":"');
  data.scenes = JSON.parse(s);
  FIX[ch]?.(data);
  oneLinePerSentence(data.scenes);
  LATE[ch]?.(data);
  // 配錯的場景圖換成遊戲裡現有、對得上的圖（湘 12/11：用現有的圖，不突兀就好）
  for (const [id, bg] of Object.entries(BG_FIX[ch] || {})) { const sc = scene(data, id); if (sc) sc.bg = bg; }
  for (const [id, en] of Object.entries(EN[ch] || {})) { const sc = scene(data, id); if (sc && !sc.en) sc.en = en; }
  // 標成「對話（選一）」的對話只能問一題：原本每題都能問、每題都加信任，一次就能刷滿（湘 12/11：只能問一題）
  for (const sc of data.scenes) if (sc.pick == null && /對話（選一）/.test(sc.type || '')) sc.pick = 1;
  // 第七章韋爾的研究室也一樣（湘 12/11）
  if (ch === '07') { const e11 = data.scenes.find((x) => x.id === 'E11'); if (e11 && e11.pick == null) e11.pick = 1; }
  return data;
}
