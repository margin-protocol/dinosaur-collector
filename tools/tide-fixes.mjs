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

const FIX = {
  '03'(data) {
    // 假說只有讀、沒有寫：E05 選「共享某種感官經驗」記下來，CH09 照護紀錄才會出現對應那一行
    const o = scene(data, 'E05')?.options.find((x) => x.key === '3');
    if (o && !JSON.stringify(o.out.ok).includes('"假說"')) o.out.ok.push({ fx: { count: '假說', v: '共享' } });
  },
  '04'(data) {
    // E01-A～C 沒有入口：車程中插播 A，正文最後依序插播 B、C
    const sc = scene(data, 'E01'); if (!sc || has(sc.body, 'E01-A')) return;
    const i = sc.body.findIndex((b) => b.p === '汽車沿著海岸道路行駛，逐漸遠離鎮中心。');
    sc.body.splice(i >= 0 ? i + 1 : sc.body.length, 0, go('E01-A'));
    sc.body.push(go('E01-B'), go('E01-C'));
  },
  '05'(data) {
    // E06-貝殼沒有入口：E06 選完以後進去（劇本：E06 四條路之後都會到）
    const sc = scene(data, 'E06'); if (sc && !has(sc.tail, 'E06-貝殼')) sc.tail.push(go('E06-貝殼'));
  },
  '06'(data) {
    // E03-扶沒有入口：E03 選完以後進去
    const sc = scene(data, 'E03'); if (sc && !has(sc.tail, 'E03-扶')) sc.tail.push(go('E03-扶'));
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
      const LABEL = { '維克多：': null, '芬奇：': '芬奇小姐說：', '馬修：': '馬修神父說：', '韋爾：': '韋爾醫師說：' }; // 維克多前一句已經是「維克多率先開口。」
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
  },
};

export function fixChapter(ch, data) {
  seaTags(data); careSkip(data); inlineSpeakers(data);
  // 道具名稱前面的編號（ITEM-MW-005）會印在畫面上
  const s = JSON.stringify(data.scenes).replace(/"item":"ITEM-[A-Z]+-\d+ /g, '"item":"');
  data.scenes = JSON.parse(s);
  FIX[ch]?.(data);
  return data;
}
