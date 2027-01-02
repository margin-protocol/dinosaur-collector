// 共用禮物格子（湘 12/8 選「全部統一」）：出題寄紙條、全服信、兌換碼、玩家個人頁都用這一套。
// 數字留空＝不送；一張紙條／一組碼最多 8 樣（gifts.js MAX_REWARDS）。
// 欄位 id：<id>-energy／-fossils／-badges／-candy＋-candy-r／-egg-<蛋>／-char／-beta
import { EGG_REVAMP, PICKED_EGG, CIPHER_EGG, WISH_EGG } from './egg-names.js';
import { MAX_REWARDS } from './gifts.js';

const KINDS = [
  { key: 'energy', label: '能量', icon: '🔥', max: 9999, quick: [100, 500], make: (n) => ({ type: 'energy', amount: n }) },
  { key: 'fossils', label: '化石', icon: '🦴', max: 9999, quick: [10, 50], make: (n) => ({ type: 'fossils', amount: n }) },
  { key: 'badges', label: '討伐徽章', icon: '🛡️', max: 999, quick: [5, 20], make: (n) => ({ type: 'badges', amount: n }) },
];
// 冬日蛋活動還沒開先不放
export const GIFT_FORM_EGGS = [...(EGG_REVAMP ? [['founder', '創始之蛋']] : []), ['wish', WISH_EGG], ['weather', '天氣蛋'], ['cipher', CIPHER_EGG], ['date', '約會蛋'], ['star', '星光蛋']]; // 墨痕蛋 12/18 隨活動撤下
const RARITIES = ['N', 'R', 'SR', 'SSR', 'UR'];

const mk = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
const intOf = (inp, max) => Math.min(max, Math.max(0, Math.floor(Number(inp.value)) || 0));

export function createGiftForm({ id, characters = [], onChange = () => {} }) {
  const root = mk('div', 'gf'); root.id = `${id}-gifts`;
  const change = () => onChange();
  const addBtn = (text, inp, step, max) => { const b = mk('button', 'gf__add', text); b.type = 'button'; b.addEventListener('click', () => { inp.value = String(Math.min(max, intOf(inp, max) + step)); change(); }); return b; };
  const numInput = (key, label, max) => { const i = mk('input'); Object.assign(i, { type: 'number', min: '0', max: String(max), inputMode: 'numeric', placeholder: '0', id: `${id}-${key}` }); i.setAttribute('aria-label', `${label}數量`); return i; };

  const grid = mk('div', 'gf__grid');
  const inputs = {};
  for (const k of KINDS) {
    const tile = mk('label', 'gf__tile');
    const head = mk('span', 'gf__name'); head.append(mk('i', null, k.icon), k.label);
    const inp = numInput(k.key, k.label, k.max);
    const quick = mk('span', 'gf__quick'); for (const q of k.quick) quick.append(addBtn(`+${q}`, inp, q, k.max));
    tile.append(head, inp, quick); grid.append(tile); inputs[k.key] = inp;
  }
  // 星光糖：稀有度＋顆數，佔兩格
  const candy = mk('label', 'gf__tile gf__tile--wide');
  const candyHead = mk('span', 'gf__name'); candyHead.append(mk('i', null, '🍬'), '星光糖');
  const candyRow = mk('span', 'gf__duo');
  const candyR = mk('select'); candyR.id = `${id}-candy-r`; candyR.setAttribute('aria-label', '星光糖稀有度'); candyR.append(...RARITIES.map((r) => new Option(r, r)));
  const candyN = numInput('candy', '星光糖', 50);
  candyRow.append(candyR, candyN, addBtn('+1', candyN, 1, 50)); candy.append(candyHead, candyRow); grid.append(candy);

  const eggHead = mk('h4', 'gf__sub', '蛋');
  const eggGrid = mk('div', 'gf__grid gf__eggs');
  const eggs = {};
  for (const [egg, name] of GIFT_FORM_EGGS) {
    const tile = mk('label', 'gf__tile is-egg');
    const head = mk('span', 'gf__name'); const img = mk('img'); Object.assign(img, { src: `assets/eggs/${(EGG_REVAMP && { wish: 'qichuan', cipher: 'isekai' }[egg]) || egg}/shell.webp`, alt: '', loading: 'lazy' }); head.append(img, name);
    const row = mk('span', 'gf__eggrow'); const inp = numInput(`egg-${egg}`, name, 20); row.append(inp, addBtn('+1', inp, 1, 20));
    tile.append(head, row); eggGrid.append(tile); eggs[egg] = inp;
  }
  const charLbl = mk('label', 'gf__field'); charLbl.append(mk('span', null, `指定居民的${PICKED_EGG}`));
  const charSel = mk('select'); charSel.id = `${id}-char`; charSel.append(new Option('不送', ''), ...characters.map(([v, t]) => new Option(t, v)));
  charLbl.append(charSel);
  const betaLbl = mk('label', 'gf__check'); const beta = mk('input'); Object.assign(beta, { type: 'checkbox', id: `${id}-beta` }); betaLbl.append(beta, ' 骰命之書內測資格');

  root.append(grid, eggHead, eggGrid, charLbl, betaLbl);
  root.addEventListener('input', change); root.addEventListener('change', change);

  const rewards = () => {
    const out = [];
    for (const k of KINDS) { const n = intOf(inputs[k.key], k.max); if (n) out.push(k.make(n)); }
    const c = intOf(candyN, 50); if (c) out.push({ type: 'candy', rarity: candyR.value, amount: c });
    for (const [egg] of GIFT_FORM_EGGS) { const n = intOf(eggs[egg], 20); if (n) out.push({ type: 'egg', egg, ...(n > 1 ? { count: n } : {}) }); }
    if (charSel.value) out.push({ type: 'character', no: charSel.value });
    if (beta.checked) out.push({ type: 'beta', feature: 'dice' });
    return out;
  };
  const clear = () => { for (const i of root.querySelectorAll('input')) { if (i.type === 'checkbox') i.checked = false; else i.value = ''; } candyR.value = 'N'; charSel.value = ''; change(); };
  return { el: root, rewards, clear, tooMany: () => rewards().length > MAX_REWARDS, max: MAX_REWARDS };
}
// 舊版遊戲只看得懂 reward（一樣）：只附一樣時兩種都寫，新版看 rewards
export const letterRewardFields = (list) => (list.length ? { rewards: list, ...(list.length === 1 ? { reward: list[0] } : {}) } : {});
