// 化石交換所：抽到重複的小湘會得到化石碎片，可以在這裡換東西
import { EGG_REVAMP, FOUNDER_COST, PICKED_EGG_ID, CIPHER_EGG, WISH_EGG } from './egg-names.js';
import { labSlots, LAB_SLOT_COST } from './lab.js';
import { weekKey } from './candy.js';
import { poolOpen, memorialEggHeld } from './eggs.js';
export const FOSSIL_ENERGY = 15; // 3 化石換多少能量
export const FOSSIL_OFFERS = [
  { id: 'energy', name: '15 能量', cost: 3, desc: '馬上可以拿去孵蛋' }, // 湘 11/20：從 30 調成 15，化石留著換蛋比較划算
  ...(EGG_REVAMP && FOUNDER_COST ? [{ id: 'founder', name: '一顆創始之蛋', cost: FOUNDER_COST, desc: '創始系列的小湘，摯友和動物也在裡面' }] : []),
  { id: 'wish', name: '一顆' + WISH_EGG, cost: 15, desc: EGG_REVAMP ? '原典・棲川市的居民' : '比較容易遇到稀有的小湘' }, // 湘 12/13：10 → 15，跟暗號蛋一樣
  { id: 'cipher', name: '一顆' + CIPHER_EGG, cost: 15, desc: EGG_REVAMP ? '異世的居民：骰命之書、潮汐之下、十二生肖…' : '隨機小湘，摯友和動物也在裡面' },
  { id: 'date', name: '一顆約會蛋', cost: 500, desc: '一定是 SSR 以上的約會小湘', weekly: 2 }, // 湘 11/30：999 → 500、每週限 2 顆（星期一換週）
  { id: 'pick', name: '指定一位小湘', cost: 30, desc: '從還沒遇見、蛋裡可以孵出的小湘中選一位；越稀有越貴', from: true },
];

// 蛋架：一開始只有主架；用化石擴充副架，放在副架（暫放架最前面）的蛋也會自動保溫
export const SLOT_COSTS = [20, 40]; // 第 2 格、第 3 格
export function slotOffer(state) {
  const slots = state.cradle?.slots || 1;
  if (slots >= 3) return null;
  return { id: 'slot', name: `擴充蛋架（第 ${slots + 1} 格）`, cost: SLOT_COSTS[slots - 1], desc: '培育室多一個副架：換蛋時，正在孵的蛋放上去也會自動保溫' };
}

// 指定小湘依稀有度分層收費（湘 11/19：25 化石誰都能換太便宜）
export const PICK_COSTS = { N: 30, R: 50, SR: 90, SSR: 150, UR: 250 }; // 湘 11/23：UR 比 SSR 貴，250
export const PICK_TIERS = ['N', 'R', 'SR', 'SSR', 'UR'];
export const pickCost = (chars, no) => PICK_COSTS[chars[no]?.rarity] ?? PICK_COSTS.SSR;
export const cheapestPick = (state, eggs, chars) => Math.min(Infinity, ...pickable(state, eggs, chars).map((no) => pickCost(chars, no)));

// 可以指定的小湘：一般蛋池裡有、還沒收集也還沒有指定蛋等著孵的（節日、縣市、約會、配方等特殊小湘不行）
// 有 poolFrom 的（例如 No.099 公民小湘 11/28 起）到那天才能指定，和蛋池同一天開放
// 12/3 起跟蛋池共用 poolOpen：精確開放時間、poolUntil 限時退池都一致（已經換到的蛋不收回）
export function pickable(state, eggs, chars, now = new Date()) {
  const pool = new Set(['ordinary', 'wish', 'cipher', 'weather'].flatMap((id) => Object.keys(eggs[id]?.pool || {})));
  return [...pool].filter((no) => chars[no] && !memorialEggHeld(state, no) && poolOpen(chars[no], now)).sort();
}

// 第二個研究欄位（湘 11/25：玩家許願，定價 500）
export function labOffer(state) {
  if (labSlots(state) >= 2) return null;
  return { id: 'lab', name: '第二個研究欄位', cost: LAB_SLOT_COST, desc: '研究室可以同時調配兩組配方，紀念蛋來得更快' };
}

// 約會蛋每週限購（state.dateBuy = { week, n }）
export const DATE_WEEKLY = 2;
export const dateBoughtThisWeek = (state, now = new Date()) => (state.dateBuy?.week === weekKey(now) ? Math.max(0, state.dateBuy.n | 0) : 0);
export const dateLeft = (state, now = new Date()) => Math.max(0, DATE_WEEKLY - dateBoughtThisWeek(state, now));

export const offersFor = (state) => [...FOSSIL_OFFERS, ...(slotOffer(state) ? [slotOffer(state)] : []), ...(labOffer(state) ? [labOffer(state)] : [])];
export function exchange(state, offerId, { eggs, chars, no } = {}) {
  const offer = offersFor(state).find((o) => o.id === offerId);
  if (!offer) return null;
  if (offerId === 'pick' && !pickable(state, eggs, chars).includes(no)) return null;
  const cost = offerId === 'pick' ? pickCost(chars, no) : offer.cost;
  if ((state.fossils || 0) < cost) return null;
  if (offerId === 'date' && dateLeft(state) <= 0) return null;
  state.fossils -= cost;
  if (offerId === 'energy') state.energy += FOSSIL_ENERGY;
  else if (offerId === 'wish') state.wishEgg.stock += 1;
  else if (offerId === 'lab') state.labSlots = labSlots(state) + 1;
  else if (offerId === 'slot') state.cradle = { slots: (state.cradle?.slots || 1) + 1 };
  else if (offerId === 'date') { state.dateBuy = { week: weekKey(), n: dateBoughtThisWeek(state) + 1 }; state.gifts.eggs.push({ egg: 'date', from: 'fossil', at: new Date().toISOString() }); }
  else if (offerId === 'cipher' || offerId === 'founder') state.gifts.eggs.push({ egg: offerId, from: 'fossil', at: new Date().toISOString() });
  else state.gifts.eggs.push({ egg: PICKED_EGG_ID, character: no, from: 'fossil', at: new Date().toISOString() });
  return { ...offer, cost };
}
