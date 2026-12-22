// 骰命之書 II《潮汐之下》劇本轉檔：/mnt/project-files/dice-book-2/script/CHxx.md → js/tide-chxx.js
// 用法：node tools/tide-script.mjs [劇本資料夾] [章節…]   例：node tools/tide-script.mjs /mnt/project-files/dice-book-2/script 1 2
// 格式見 dice-book-2/SCRIPT_FORMAT.md。轉不懂的行會列在最後（warn），不會默默吞掉。
import fs from 'node:fs';
import path from 'node:path';
import { fixChapter } from './tide-fixes.mjs';

const DIR = process.argv[2] || '/mnt/project-files/dice-book-2/script';
const CHS = (process.argv.slice(3).length ? process.argv.slice(3) : ['1', '2']).map((n) => String(n).padStart(2, '0'));
const OUT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../js');

const STAT = { SAN: 'san', HP: 'hp', RES: 'res', 疲勞: 'fat', FAT: 'fat' };
const SKILLS = ['偵查', '心理學', '追蹤', '醫學', '急救', '神秘學', '圖書館', '歷史', '說服', '導航', '聆聽', '體能'];
const LEVEL = { 普通: 1, 困難: 2, 極難: 3 };
const OUTCOME = { 成功: 'ok', 失敗: 'fail', 大成功: 'crit', 大失敗: 'fumble', 結果: 'ok', 開場: 'intro', 孤注失敗: 'push', 孤注成功: 'pushok', 共同結尾: 'common' };
const FIELD = new Set(['按鈕', '條件', '檢定', '記錄', '疲勞', '加骰', '減骰', '說明', '可孤注', '職業標籤', '標籤', '標記']);

let warns = [];
const warn = (ch, msg) => warns.push(`CH${ch} ${msg}`);

const num = (s) => Number(String(s).replace(/[−–]/g, '-').replace(/[＋]/g, '+'));
// 數值：+2、−5、−1d4、1d6+2
function amount(s) {
  const t = String(s).trim().replace(/[−–]/g, '-').replace(/＋/g, '+').replace(/\s/g, '');
  const m = t.match(/^([+-]?)(\d+)(?:d(\d+))?(?:([+-])(\d+))?$/i);
  if (!m) return null;
  const sign = m[1] === '-' ? -1 : 1;
  if (!m[3]) return sign * Number(m[2]);
  return { n: Number(m[2]), d: Number(m[3]), plus: m[4] ? (m[4] === '-' ? -1 : 1) * Number(m[5]) : 0, sign };
}

// 條件：A＋B（且）、A｜B（或）
export function cond(s, ch = '') {
  const t = String(s).trim().replace(/（[^）]*）/g, '').trim();
  if (!t || t === '無') return null;
  const any = t.split('｜').map((part) => part.split('＋').map((x) => atom(x.trim(), ch)).filter(Boolean));
  return any.length === 1 ? (any[0].length === 1 ? any[0][0] : { all: any[0] }) : { any: any.map((a) => (a.length === 1 ? a[0] : { all: a })) };
}
function atom(t, ch) {
  let m;
  if ((m = t.match(/^沒有(旗標|線索|道具|碎片)\s*[:=：]?\s*(.+)$/))) { const a = atom(`${m[1]}:${m[2]}`, ch); return a && { not: a }; }
  if ((m = t.match(/^已有(旗標|線索|道具|碎片)\s*[:=：]?\s*(.+)$/))) return atom(`${m[1]}:${m[2]}`, ch);
  if ((m = t.match(/^碎片\s+(\d+)$/))) return { frag: m[1] };
  if ((m = t.match(/^(SAN|RES|HP|FAT)\s*(\d+)\s*\+$/))) return { stat: STAT[m[1]], op: '>=', v: Number(m[2]) };
  if ((m = t.match(/^(旗標|線索|道具|碎片|照護|象限|職業|潮相)\s*[:=：]\s*(.+)$/))) {
    const k = { 旗標: 'flag', 線索: 'clue', 道具: 'item', 碎片: 'frag', 照護: 'care', 象限: 'quad', 職業: 'prof', 潮相: 'tide' }[m[1]];
    let v = m[2].trim();
    if (k === 'clue') v = clueId(v);
    if (k === 'care' && /[>=]/.test(v)) { const c = v.match(/^(.+?)>=(\d+)$/); return { careAt: c[1], min: Number(c[2]) }; }
    return { [k]: v };
  }
  if ((m = t.match(/^信任\s*[:：]?\s*(\S+?)\s*(>=|<=|>|<)\s*(-?\d+)$/))) return { trust: m[1], op: m[2], v: Number(m[3]) };
  if ((m = t.match(/^信任\s*[:：]?\s*(\S+)\s+(-?\d+)\s*[-–～~]\s*(-?\d+)$/))) return { trust: m[1], op: 'in', v: [Number(m[2]), Number(m[3])] };
  if ((m = t.match(/^(SAN|RES|HP|FAT|疲勞)\s*(>=|<=|>|<|=)\s*(\d+)$/))) return { stat: STAT[m[1]], op: m[2], v: Number(m[3]) };
  if ((m = t.match(/^(SAN|RES|HP|FAT)\s+(\d+)\s*[-–～~]\s*(\d+)$/))) return { stat: STAT[m[1]], op: 'in', v: [Number(m[2]), Number(m[3])] };
  if ((m = t.match(/^沒有計數\s+(.+)$/))) return { noCount: m[1].trim() };
  if ((m = t.match(/^計數\s+(\S+)\s+(\d+)\s*[-–～~]\s*(\d+)$/))) return { countIn: m[1], v: [Number(m[2]), Number(m[3])] };
  if ((m = t.match(/^計數\s+(\S+)\s+(\d+)$/))) return { countIn: m[1], v: [Number(m[2]), Number(m[2])] };
  if ((m = t.match(/^照護\s+CH(\d+)\s*=\s*(\S+)$/))) return { careCh: m[1], care: m[2] };
  if ((m = t.match(/^主線線索\s*[:：]\s*(.+)$/))) return { clue: clueId(m[1]) };
  if ((m = t.match(/^(SAN|RES|HP|FAT)\s+(\d+)$/))) return { stat: STAT[m[1]], op: '=', v: Number(m[2]) };
  if (t === '童謠完整') return { flag: '童謠完整' };
  if ((m = t.match(/^計數\s+(.+?)\s*[:：]\s*(.+)$/))) return { count: m[1].trim(), v: m[2].trim() };
  if ((m = t.match(/^破禁\s*[:：]?\s*(\d+)$/))) return { taboo: Number(m[1]) };
  if (t === '不穩定') return { state: 'unstable' };
  if (t === '解體') return { state: 'broken' };
  if (t === '深度共振') return { state: 'deep' };
  if (t === 'SAN段=不穩定') return { state: 'unstable' };
  warn(ch, `看不懂的條件「${t}」`);
  return { unknown: t };
}
function clueId(name) { const m = String(name).match(/^(CL-\d+[a-z]?)/); return m ? m[1] : String(name).trim(); }

// 結果行：→ ……
function effect(t, ch) {
  const s = t.replace(/^→\s*/, '').trim();
  let m;
  if ((m = s.match(/^前往\s+([^\s（(]+)/))) return { go: m[1] };
  if (/^回到\s+E\d+/.test(s)) return null;
  if ((m = s.match(/^計數\s+(\S+)\s+([+＋−-])\s*(\d+)/))) return { countAdd: m[1], d: (/[-−]/.test(m[2]) ? -1 : 1) * Number(m[3]) };
  if (/^童謠完整/.test(s)) return { flag: '童謠完整' };
  if (/^孵化/.test(s)) return { hatch: true };
  if ((m = s.match(/^證詞\s+(\S+)\s+([^\s（(]+)/))) return { said: m[1], who: m[2] }; // 子場景播完本來就回呼叫它的場景
  if (/^結束本關/.test(s)) return { end: true };
  if (/^死亡/.test(s)) return { die: true };
  if ((m = s.match(/^(主線線索|線索|隱藏線索)「(.+?)」(?:（(.*)）)?/))) {
    const e = { clue: clueId(m[2]), name: m[2].replace(/^CL-\d+[a-z]?\s*/, '') };
    if (m[1] === '主線線索') e.main = true;
    if (m[1] === '隱藏線索') e.hidden = true;
    if (m[3] && /殘缺/.test(m[3])) e.partial = true;
    return e;
  }
  if ((m = s.match(/^旗標「(.+?)」/))) return { flag: m[1] };
  if ((m = s.match(/^道具「(.+?)」/))) return { item: m[1] };
  if ((m = s.match(/^心神[：:]\s*([^／/]+)[／/]\s*([^\s（(]+)(?:.*演出字：「(.+?)」)?/))) return { sanity: [amount(m[1]), amount(m[2])], say: m[3] || null };
  if ((m = s.match(/^(SAN|HP|RES|疲勞|FAT)\s*([+＋−\-–]\s*[\dd+]+)/i))) return { stat: STAT[m[1].toUpperCase()] || STAT[m[1]], d: amount(m[2]) };
  if ((m = s.match(/^信任\s+(\S+?)\s*([+＋−\-–]\s*\d+)/))) return { trust: m[1], d: num(m[2].replace(/\s/g, '')) };
  if ((m = s.match(/^計數\s+(.+?)[:：](\S+)/))) return { count: m[1].trim(), v: m[2].replace(/（.*$/, '') };
  if ((m = s.match(/^破禁\s*(\d+)/))) return { taboo: Number(m[1]) };
  if ((m = s.match(/^童謠碎片\s*0?(\d+)/))) return { frag: Number(m[1]) };
  if ((m = s.match(/^人物檔案解鎖\s+(MW-\d+)/))) return { npc: m[1] };
  if (/^公開童謠解鎖/.test(s)) return { rhyme: true };
  if ((m = s.match(/^證詞\s+(Q\d+)\s+(\S+)/))) return { said: m[1], who: m[2] };
  if ((m = s.match(/^照護\s+略過/))) return { care: 'skip' };
  if ((m = s.match(/^照護\s+(\S+)\s*([+＋]\s*\d+)/))) return { care: m[1], d: num(m[2].replace(/\s/g, '')) };
  warn(ch, `看不懂的結果「${s}」`);
  return { unknown: s };
}

// 一段縮排文字 → 區塊
function blocks(lines, ch) {
  const out = []; let i = 0;
  const ind = (l) => l.ind;
  while (i < lines.length) {
    const L = lines[i]; const t = L.t;
    if (!t) { i++; continue; }
    const base = L.ind;
    const kids = () => { const k = []; let j = i + 1; while (j < lines.length && (!lines[j].t || lines[j].ind > base)) { k.push(lines[j]); j++; } while (k.length && !k[k.length - 1].t) { k.pop(); j--; } i = j; return k; };
    let m;
    if (/^→\s*孵化/.test(t)) { out.push({ fx: effect(t, ch) }); kids(); continue; } // 底下六種的說明放 tide-data HATCH
    if (/^→/.test(t)) { out.push({ fx: effect(t, ch) }); i++; continue; }
    if ((m = t.match(/^\[([^\]]+)\]\s*(?:（[^）]*）)?\s*(.*)$/))) {
      const c = cond(m[1], ch); const rest = m[2].trim();
      if (/^→/.test(rest)) { out.push({ if: c, then: [{ fx: effect(rest, ch) }] }); i++; continue; }
      if (rest) { out.push({ if: c, then: [{ p: rest }] }); i++; continue; }
      const next = lines[i + 1];
      if (next && next.t && next.ind > base) { const k = kids(); out.push({ if: c, then: blocks(k, ch) }); continue; }
      // 沒縮排：接下來連續、不空行的同層行
      const k = []; let j = i + 1; while (j < lines.length && lines[j].t && lines[j].ind === base && !/^\[/.test(lines[j].t)) { k.push(lines[j]); j++; }
      i = j; out.push({ if: c, then: blocks(k, ch) }); continue;
    }
    if ((m = t.match(/^（沒(.+?)）(.+)$/)) && out.length && out[out.length - 1].if) { const r = m[2].trim(); out[out.length - 1].else = [/^→/.test(r) ? { fx: effect(r, ch) } : { p: r }]; i++; continue; }
    if ((m = t.match(/^檢定[：:]\s*(.+)$/))) {
      // 段落中間的檢定（不能孤注）：後面同層的 成功／失敗／大成功／大失敗 各帶縮排內容
      const b = { check: check(m[1], ch, '段落', '檢定'), out: {} }; let j = i + 1;
      while (j < lines.length) {
        const n = lines[j]; if (!n.t) { j++; continue; }
        const hm = n.ind === base && n.t.match(/^(成功|失敗|大成功|大失敗)[：:]\s*(.*)$/);
        if (!hm) break;
        const k = OUTCOME[hm[1]]; const kk = []; let q = j + 1;
        while (q < lines.length && (!lines[q].t || lines[q].ind > base)) { kk.push(lines[q]); q++; }
        b.out[k] = /^（沿用/.test(hm[2]) ? null : blocks(kk, ch);
        j = q;
      }
      out.push(b); i = j; continue;
    }
    if ((m = t.match(/^文件[：:]\s*(.+)$/))) {
      const doc = { title: m[1].replace(/（.*?）/g, '').trim(), en: [], zh: [] };
      const idm = m[1].match(/(DOC-MW-\d+)/); if (idm) doc.id = idm[1];
      if (/自動展開/.test(m[1])) doc.open = true;
      let j = i + 1; let part = null; let partInd = base;
      while (j < lines.length) {
        const n = lines[j];
        if (!n.t) { j++; continue; }
        if (n.ind === base && /^(英文|中文)[：:]\s*$/.test(n.t)) { part = n.t.startsWith('英') ? 'en' : 'zh'; partInd = n.ind; j++; continue; }
        if (n.ind > base && /^(英文|中文)[：:]\s*$/.test(n.t)) { part = n.t.startsWith('英') ? 'en' : 'zh'; partInd = n.ind; j++; continue; }
        if (part && n.ind > partInd) { doc[part].push(n.t); j++; continue; }
        if (!part && n.ind > base) { doc.zh.push(n.t); j++; continue; }
        break;
      }
      while (j > i + 1 && !lines[j - 1].t) j--;
      if (doc.id === 'DOC-MW-025') { // 第二十四份病歷：欄位照這一輪填
        const at = doc.en.findIndex((l) => /^Clinical observations/.test(l));
        doc.en = doc.en.map((l) => l.replace(/^Name:.*$/, 'Name: {name}').replace(/^Occupation:.*$/, 'Occupation: {prof}').replace(/^Sleep:.*$/, 'Sleep: {sleep}'));
        if (at >= 0) doc.en.splice(at, 5, 'Clinical observations: {obs}');
      }
      if (/AUDIO FRAGMENT/.test(doc.title) && !doc.en.length && !doc.zh.length) { i = j; continue; } // 沿用碎片卡
      // 只有中文、像英文的那幾行放英文
      out.push({ doc }); i = j; continue;
    }
    if ((m = t.match(/^道具說明[：:]\s*(.+)$/))) { const k = kids(); out.push({ itemNote: { name: m[1].trim(), text: k.filter((x) => x.t).map((x) => x.t) } }); continue; }
    if ((m = t.match(/^（場景圖切\s*(BG-MW-\d+)/))) { out.push({ bg: m[1] }); i++; continue; }
    if (/^（.*）$/.test(t)) { i++; continue; } // 寫給德寶的備註
    if ((m = t.match(/^(英文|場景圖|時間|類型)[：:]\s*\S/))) { i++; continue; }
    out.push({ p: t }); i++;
  }
  return out;
}

function lineObjs(text) {
  return text.split('\n').map((raw) => { const r = raw.replace(/\t/g, '  ').replace(/\s+$/, ''); const t = r.trim(); return { ind: t ? r.length - r.trimStart().length : 0, t }; });
}

// 一個選項
function option(key, lines, ch, sceneId) {
  const o = { key, out: {}, extra: [] };
  let i = 0; let cur = null;
  while (i < lines.length) {
    const L = lines[i]; const t = L.t;
    if (!t) { i++; continue; }
    if (L.ind > 0) { if (cur) cur.push(L); else warn(ch, `${sceneId} 選項 ${key} 多出縮排行「${t}」`); i++; continue; }
    let m = t.match(/^([^：:\[\s]+)[：:]\s*(.*)$/);
    const head = m && m[1].replace(/（.*$/, '');
    if (m && OUTCOME[head] !== undefined || (m && /^共同結尾/.test(m[1]))) {
      const k = /^共同結尾/.test(m[1]) ? 'common' : OUTCOME[head];
      cur = []; o.out[k] = cur;
      const inline = m[2].trim();
      if (inline && !/^（(無|沿用)/.test(inline)) cur.push({ ind: 2, t: inline });
      if (/^（沿用/.test(inline)) o.out[k] = null;
      i++; continue;
    }
    if (m && FIELD.has(head)) {
      const v = m[2].trim();
      if (head === '按鈕') o.label = v;
      else if (head === '條件') { o.if = cond(v, ch); if (/鎖住可見/.test(v)) o.lockVisible = true; }
      else if (head === '檢定') o.check = check(v, ch, sceneId, key);
      else if (head === '記錄') o.log = v;
      else if (head === '疲勞') o.fat = amount(v);
      else if (head === '說明') o.note = v;
      else if (head === '可孤注') o.push = v;
      else if (head === '標籤' || head === '職業標籤' || head === '標記') o.tag = v;
      else if (head === '加骰' || head === '減骰') { const mm = v.match(/^(.*?)時?(?:加骰|減骰)?\s*(\d+)?$/); const c = v.match(/旗標「(.+?)」/); o.bonus = { d: (head === '加骰' ? 1 : -1) * Number(v.match(/(\d+)\s*$/)?.[1] || 1), if: c ? { flag: c[1] } : null }; void mm; }
      i++; continue;
    }
    if ((m = t.match(/^場景圖[：:]\s*(BG-MW-\d+)/))) { o.bg = m[1]; i++; continue; }
    if (/^(醫師|偵探|神秘學者|記者|神職人員|航海員)可見[：:]/.test(t)) { const [p, v] = t.split(/可見[：:]/); o.extra.push({ if: { prof: p }, then: [{ p: v.trim() }] }); i++; continue; }
    if ((m = t.match(/^\[([^\]]+)\]/))) {
      // 選項層的分版（成敗都播）：收集縮排子行
      const k = [L]; let j = i + 1; while (j < lines.length && (!lines[j].t || lines[j].ind > 0)) { k.push(lines[j]); j++; }
      o.extra.push(...blocks(k, ch)); i = j; continue;
    }
    if (/^→/.test(t)) { if (Object.keys(o.out).length) break; o.out.ok = [{ ind: 2, t }]; cur = o.out.ok; i++; continue; }
    if (Object.keys(o.out).length) break; // 選項後面的場景尾巴
    warn(ch, `${sceneId} 選項 ${key} 看不懂的行「${t}」`); i++;
  }
  for (const [k, v] of Object.entries(o.out)) o.out[k] = v ? blocks(v.map((x) => ({ ...x, ind: Math.max(0, x.ind - 2) })), ch) : null;
  if (o.bg) { const k = o.out.intro ? 'intro' : 'ok'; o.out[k] = [{ bg: o.bg }, ...(o.out[k] || [])]; delete o.bg; }
  if (!o.label) warn(ch, `${sceneId} 選項 ${key} 沒有按鈕文字`);
  return { o, rest: lines.slice(i) };
}
function check(v, ch, sid, key) {
  if (/^無/.test(v)) return null;
  const alts = v.replace(/（.*?）/g, '').split(/\s*或\s*/).map((x) => x.trim()).filter(Boolean);
  const out = alts.map((a) => { const [sk, lv] = a.split('｜').map((x) => x.trim()); const skill = sk === '心理' ? '心理學' : sk; if (!SKILLS.includes(skill)) warn(ch, `${sid} 選項 ${key} 不認識的技能「${sk}」`); return { skill, lv: LEVEL[lv] || 1 }; });
  const c = { skills: out.map((x) => x.skill), lv: Math.max(...out.map((x) => x.lv)) };
  if (/孤注一擲/.test(v)) c.isPush = true;
  return c;
}

function scene(head, body, ch) {
  const m = head.match(/^##\s+(\S+?)(?:（(.*?)）)?(?:\s+(.*))?$/);
  const id = m[1].replace(/（.*$/, ''); const sc = { id, title: (m[3] || '').trim(), body: [], options: [], tail: [], locs: [] };
  const paren = head.match(/（(.*?)）/); if (paren) sc.note = paren[1];
  const pk = (head + body.slice(0, 400)).match(/[五四六三七]選(一|二|兩|三)|最多(一|二|兩|三)項/); if (pk) sc.pick = { 一: 1, 二: 2, 兩: 2, 三: 3 }[pk[1] || pk[2]];
  const am = head.match(/最多問(兩|二|三|\d)題/); if (am) sc.ask = { 兩: 2, 二: 2, 三: 3 }[am[1]] || Number(am[1]);
  const lines = lineObjs(body);
  // 開頭的欄位
  for (const L of lines) {
    let mm;
    if ((mm = L.t.match(/^英文[：:]\s*(.+)$/)) && !sc.en) sc.en = mm[1];
    if ((mm = L.t.match(/^場景圖[：:]\s*(BG-MW-\d+)/)) && L.ind === 0 && !sc.bg) sc.bg = mm[1];
    if ((mm = L.t.match(/^類型[：:]\s*(.+)$/)) && L.ind === 0) sc.type = mm[1];
    if ((mm = L.t.match(/^離開條件[：:]\s*去過\s*(\d+)/))) sc.leave = Number(mm[1]);
    if ((mm = L.t.match(/^時間[：:]\s*(.+)$/)) && L.ind === 0) sc.time = mm[1];
    if (/^特效[：:]/.test(L.t) && L.ind === 0 && !sc.fx) { const ids = [...L.t.matchAll(/(?:FX-MW-)?(\d{3})(?=[、，,\s]|$)/g)].map((x) => `FX-MW-${x[1]}`); if (ids.length) sc.fx = ids; }
  }
  // 切段：選項／### 小節
  let i = 0; let target = sc.body; let loc = null; let pending = [];
  const flush = () => { if (pending.length) { target.push(...blocks(pending, ch)); pending = []; } };
  const isOpt = (t) => /^選項\s+\S+/.test(t);
  while (i < lines.length) {
    const L = lines[i];
    if (L.ind === 0 && /^###\s+/.test(L.t)) {
      flush();
      const lm = L.t.match(/^###\s+地點\s*([A-Z])\s*[｜|]\s*(.+)$/);
      if (lm) { loc = { key: lm[1], name: lm[2].trim(), body: [], options: [] }; sc.locs.push(loc); target = loc.body; }
      else { target = sc.options.length || loc ? sc.tail : sc.body; target.push({ h: L.t.replace(/^###\s+/, '') }); }
      i++; continue;
    }
    if (L.ind === 0 && /^地點\s*[A-Z]\s*[｜|]/.test(L.t)) { i++; continue; }
    if (L.ind === 0 && /^問完.*[：:]\s*$/.test(L.t)) { flush(); sc.done = blocks(lines.slice(i + 1).map((x) => ({ ...x, ind: Math.max(0, x.ind - 2) })), ch); break; }
    if (L.ind === 0 && /^(英文|場景圖|類型|離開條件|時間|特效)[：:]\s*\S/.test(L.t)) {
      if (loc && /^場景圖/.test(L.t)) loc.bg = L.t.match(/BG-MW-\d+/)?.[0];
      i++; continue;
    }
    if (L.ind === 0 && isOpt(L.t)) {
      flush();
      const om = L.t.match(/^選項\s+([^\s｜|]+)\s*(?:[｜|](.*))?$/);
      if (om[2]) { // 一行版：選項 1｜按鈕：…｜結果：…
        const parts = Object.fromEntries(om[2].split(/[｜|]/).map((x) => x.split(/[：:]/)).map(([k, ...v]) => [k.trim(), v.join('：').trim()]));
        (loc ? loc.options : sc.options).push({ key: om[1], label: parts['按鈕'], out: { ok: blocks(lineObjs(parts['結果'] || ''), ch) }, extra: [] });
        i++; continue;
      }
      let j = i + 1; while (j < lines.length && !(lines[j].ind === 0 && (isOpt(lines[j].t) || /^###\s/.test(lines[j].t)))) j++;
      const { o, rest } = option(om[1], lines.slice(i + 1, j), ch, id);
      (loc ? loc.options : sc.options).push(o);
      if (rest.length) { const tail = blocks(rest, ch); const dm = rest.find((x) => x.t && /^問完/.test(x.t)); if (dm) { const k = rest.slice(rest.indexOf(dm) + 1); sc.done = blocks(k.map((x) => ({ ...x, ind: Math.max(0, x.ind - 2) })), ch); } else sc.tail.push(...tail); }
      i = j; continue;
    }
    pending.push(L); i++;
  }
  flush();
  if (!sc.type && sc.options.length) sc.type = '';
  return sc;
}

function chapter(ch) {
  const file = path.join(DIR, `CH${ch}.md`);
  let src = fs.readFileSync(file, 'utf8').replace(/<!--[\s\S]*?-->/g, '').replace(/^---\s*$/gm, '');
  const parts = src.split(/^(?=## )/m);
  const head = parts.shift();
  const meta = {};
  const hl = head.split('\n');
  const t0 = hl[0].match(/^#\s+(CH\d+)\s+(.+)$/); meta.id = t0[1]; meta.title = t0[2].trim();
  for (const l of hl) { const mm = l.match(/^([^：:\s]+)[：:]\s*(.+)$/); if (mm) meta[mm[1]] = mm[2].trim(); }
  const scenes = []; let end = null; let night = null;
  for (const p of parts) {
    const nl = p.indexOf('\n'); const h = p.slice(0, nl).trim(); const body = p.slice(nl + 1);
    if (/^##\s+附/.test(h)) continue;
    if (/^##\s+關末/.test(h)) { end = body.split('\n').map((x) => x.trim()).filter(Boolean); continue; }
    if (/^##\s+旅館之夜/.test(h)) { night = blocks(lineObjs(body), ch); continue; }
    scenes.push(scene(h, body, ch));
  }
  // 子場景裡用字母編號的選項，屬於上一層場景（CH02 E04-哼唱 後面的 C／D）
  for (const sc of scenes) {
    if (!sc.id.includes('-') || !sc.options.some((o) => /^\d+$/.test(o.key))) continue;
    const parent = scenes.find((x) => x.id === sc.id.split('-')[0]);
    const move = sc.options.filter((o) => /^[A-Z]$/.test(o.key));
    if (parent && move.length) { sc.options = sc.options.filter((o) => !move.includes(o)); parent.options.push(...move); }
  }
  // CH10：八個結局 → 〈一個新的生命〉孵化 → 全章完結；BAD END 只在 HP 0 時播：另外輸出成 js/tide-bad.js，任何一章都能播（tide-ui.js badEnd）
  for (const sc of scenes) {
    if (/^結局後事件/.test(sc.id)) { sc.title = sc.id.split('：')[1] || ''; sc.id = 'HATCH'; sc.body = sc.body.filter((b) => !/^條件：/.test(b.p || '')); sc.tail.push({ fx: { go: 'FIN' } }); }
    else if (sc.id === '全章完結畫面') { sc.id = 'FIN'; sc.fin = true; }
  }
  if (scenes.some((x) => x.id === 'HATCH')) for (const sc of scenes) if (/^END\d+$/.test(sc.id)) sc.tail.push({ fx: { go: 'HATCH' } });
  // 場景圖補齊（12/10）：劇本沒標的場景 ① 照 BG_FILL（CH10 劇本只有章首總表）② 子場景（E01-信）跟母場景 ③ 其他主線跟前一個有圖的主線
  const fill = BG_FILL[ch] || {};
  for (const sc of scenes) if (!sc.bg && fill[sc.id]) sc.bg = fill[sc.id];
  for (const sc of scenes) if (!sc.bg && sc.id.includes('-')) { const par = scenes.find((x) => x.id === sc.id.split('-').slice(0, -1).join('-')) || scenes.find((x) => x.id === sc.id.split('-')[0]); if (par?.bg) sc.bg = par.bg; }
  { let last = null; for (const sc of scenes) { if (sc.fin) continue; if (sc.bg) last = sc.bg; else if (last) sc.bg = last; } }
  for (const [id, fx] of Object.entries(FX_FILL[ch] || {})) { const sc = scenes.find((x) => x.id === id); if (sc) sc.fx = [...new Set([...(sc.fx || []), ...fx])]; }
  // 場景層的「共同結尾：」寫在最後一個選項後面 → 每個選項都要播
  for (const sc of scenes) {
    const os = sc.options; const last = os[os.length - 1];
    if (os.length >= 2 && last.out.common && os.slice(0, -1).every((o) => !o.out.common)) for (const o of os.slice(0, -1)) o.out.common = last.out.common;
  }
  // 「只顯示 E01 的 A／B／D」
  for (const sc of scenes) {
    const ref = (sc.note || '').match(/只顯示\s*(E\d+)\s*的\s*([A-Z／/]+)/);
    if (!ref) continue;
    const from = scenes.find((x) => x.id === ref[1]); const keys = ref[2].split(/[／/]/);
    sc.options = keys.map((k) => sc.options.find((o) => o.key === k) || from.options.find((o) => o.key === k)).filter(Boolean);
  }
  return { ...meta, scenes, end, night };
}

// CH10 劇本只在章首列了 067～071，德寶照內容配（12/10）；其他章沒標的會跟前一個場景
const BG_FILL = {
  '09': { E00: 'BG-MW-059', R01: 'BG-MW-013', R02: 'BG-MW-006', R03: 'BG-MW-033', R04: 'BG-MW-010', E15: 'BG-MW-010' },
  '10': { E01: 'BG-MW-067', E02: 'BG-MW-068', E03: 'BG-MW-069', E04: 'BG-MW-069', E05: 'BG-MW-045', E07: 'BG-MW-070', E08: 'BG-MW-033', E09: 'BG-MW-071',
    'E10-A': 'BG-MW-067', 'E10-B': 'BG-MW-070', 'E10-C': 'BG-MW-045', 'E10-D': 'BG-MW-047', 'E10-E': 'BG-MW-063', 'E10-F': 'BG-MW-070', 'E10-G': 'BG-MW-065',
    END01: 'CG-MW-END01', END02: 'CG-MW-END02', END03: 'CG-MW-END03', END04: 'CG-MW-END04', END05: 'CG-MW-END05', END06: 'CG-MW-END06', END07: 'CG-MW-END07', END08: 'CG-MW-END08', BAD: 'BG-MW-006', HATCH: 'BG-MW-033' },
};
// 特效：劇本章首有列、場景沒標的，德寶照劇情放（第六座位在 CH04 E04；巨大輪廓在 CH10 牠們的到來、最後的選擇）
const FX_FILL = { '04': { E04: ['FX-MW-002'], E05: ['FX-MW-002'] }, 10: { E07: ['FX-MW-014'], E09: ['FX-MW-014'] } };

// 檢查：前往的場景要存在
function verify(chd, ch) {
  const ids = new Set(chd.scenes.map((s) => s.id));
  const walk = (bs) => { for (const b of bs || []) { if (b.fx?.go && !ids.has(b.fx.go)) warn(ch, `前往不存在的場景 ${b.fx.go}`); if (b.then) walk(b.then); if (b.else) walk(b.else); } };
  for (const s of chd.scenes) {
    walk(s.body); walk(s.tail); walk(s.done);
    for (const o of [...s.options, ...s.locs.flatMap((l) => l.options)]) { Object.values(o.out).forEach(walk); walk(o.extra); }
    for (const l of s.locs) walk(l.body);
  }
}

// 說話者：dice-book-2/theater/CHNN-speakers.json（照 tools/tide-lines.mjs 的段落編號標的）→ 每句台詞加 who
// 用「上一行＋這一行」對回去，劇本改動、段落順序變了也對得上；對不到的列出來
function speakers(chd, ch) {
  const dir = path.join(DIR, '..', 'theater');
  const sp = path.join(dir, `CH${ch}-speakers.json`); const ps = path.join(dir, `CH${ch}-passages.json`);
  if (!fs.existsSync(sp) || !fs.existsSync(ps)) return;
  const tags = JSON.parse(fs.readFileSync(sp, 'utf8')); const passages = JSON.parse(fs.readFileSync(ps, 'utf8'));
  const map = new Map(); const loose = new Map();
  passages.forEach((lines, i) => lines.forEach((l, j) => { const w = tags[`P${i}`]?.[j]; if (!w) return; map.set(`${lines[j - 1] || ''}|${l}`, w); if (!loose.has(l)) loose.set(l, w); }));
  let miss = 0;
  const walk = (bs) => { let prev = ''; for (const b of bs || []) {
    if (b.p != null) { if (/^[「『]/.test(b.p)) { const w = map.get(`${prev}|${b.p}`) || loose.get(b.p); if (w && w !== 'NONE') b.who = w; else if (!w) miss++; } prev = b.p; continue; }
    prev = ''; if (b.then) walk(b.then); if (b.else) walk(b.else); if (b.out) Object.values(b.out).forEach(walk);
  } };
  for (const s of chd.scenes) { walk(s.body); walk(s.tail); walk(s.done); for (const o of [...s.options, ...s.locs.flatMap((l) => l.options)]) { Object.values(o.out).forEach(walk); walk(o.extra); } }
  if (chd.night) walk(chd.night);
  if (miss) warn(ch, `${miss} 句台詞沒標說話者（重跑 tools/tide-lines.mjs 再標）`);
}

for (const ch of CHS) {
  const data = fixChapter(ch, chapter(ch)); // 試玩回饋的修正（tools/tide-fixes.mjs）
  verify(data, ch);
  speakers(data, ch);
  const js = `// 自動產生，不要手改：node tools/tide-script.mjs（來源 dice-book-2/script/CH${ch}.md）\nexport default ${JSON.stringify(data)};\n`;
  fs.writeFileSync(path.join(OUT, `tide-ch${ch}.js`), js);
  const bad = data.scenes.find((s) => s.id === 'BAD');
  if (bad) fs.writeFileSync(path.join(OUT, 'tide-bad.js'), `// 自動產生，不要手改：node tools/tide-script.mjs（來源 dice-book-2/script/CH${ch}.md 的 BAD END）\nexport default ${JSON.stringify({ title: bad.title.replace(/^END\s*/, ''), en: `BAD END｜${bad.en || ''}`, bg: bad.bg, body: bad.body })};\n`);
  console.log(`CH${ch}：${data.scenes.length} 個場景、${data.scenes.reduce((n, s) => n + s.options.length + s.locs.reduce((a, l) => a + l.options.length, 0), 0)} 個選項 → js/tide-ch${ch}.js`);
}
if (warns.length) { console.log(`\n${warns.length} 個要看的地方：`); for (const w of warns) console.log(' - ' + w); }
