// 蛋拿去換（湘 12/10）：用不到的蛋換成想要的蛋。
// 願望蛋／暗號蛋／天氣蛋 1 換 1，星光蛋 5 換 1（湘 12/10 從 3:1 改 5:1，不限次數）。
// 能拿去換的：願望、天氣、暗號、墨痕、冬日、骰命、權衡、潮汐。
// 不收：普通蛋（隨時都有）、紀念蛋／約會蛋（固定角色）、星光蛋、縣市蛋（每顆綁縣市）、蛋上記著指定小湘的蛋。
export const TRADE_FROM = ['wish', 'weather', 'cipher', 'mohen', 'nl', 'dice', 'qh', 'tide'];
export const TRADE_TO = { wish: 1, cipher: 1, weather: 1, star: 5 };

const giftList = (s) => (Array.isArray(s.gifts?.eggs) ? s.gifts.eggs : []);
const plainGift = (id) => (e) => e && e.egg === id && !e.character;

// 這種蛋手上有幾顆可以拿去換
export function tradeable(s, id) {
  if (!TRADE_FROM.includes(id)) return 0;
  if (id === 'wish') return Math.max(0, s.wishEgg?.stock | 0);
  if (id === 'weather') return Math.max(0, s.weather?.stock | 0);
  return giftList(s).filter(plainGift(id)).length;
}

// 可以換成什麼（不能換成同一種）
export function tradeTargets(s, from) {
  const have = tradeable(s, from);
  return Object.entries(TRADE_TO).filter(([to]) => to !== from).map(([to, cost]) => ({
    to, cost, ok: have >= cost,
  }));
}

function takeOne(s, id) {
  if (id === 'wish') s.wishEgg.stock -= 1;
  else if (id === 'weather') s.weather.stock -= 1;
  else { const list = giftList(s); list.splice(list.findIndex(plainGift(id)), 1); }
}
function giveOne(s, id, at) {
  if (id === 'wish') s.wishEgg.stock = (s.wishEgg.stock | 0) + 1;
  else if (id === 'weather') s.weather.stock = (s.weather.stock | 0) + 1;
  else s.gifts.eggs.push({ egg: id, from: 'trade', at });
}

// 換一次：成功回傳 { from, to, cost }，不行回傳 null
export function tradeEgg(s, from, to, now = new Date()) {
  const t = tradeTargets(s, from).find((x) => x.to === to);
  if (!t || !t.ok) return null;
  if ((from === 'wish' || to === 'wish') && !s.wishEgg) return null;
  if ((from === 'weather' || to === 'weather') && !s.weather) return null;
  if (!s.gifts) s.gifts = {};
  if (!Array.isArray(s.gifts.eggs)) s.gifts.eggs = [];
  for (let i = 0; i < t.cost; i += 1) takeOne(s, from);
  giveOne(s, to, now.toISOString());
  return { from, to, cost: t.cost };
}
