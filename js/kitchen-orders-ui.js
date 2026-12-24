// 居民點菜的畫面（規則在 kitchen-orders.js）：廚房最上面，今天三張單。湘 12/23 選 B 大字編號：01／02／03、菜名在前、不放居民的圖
import { ING, reaction } from './kitchen.js';
import { ordersToday, orderStatus, orderReward } from './kitchen-orders.js';

const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
// 菜名太長時，斷在食材和「甜湯、冰沙」中間
function dishName(dish) {
  const words = dish.ings.map((id) => ING[id].short).join(''); const b = el('b', 'order__dish');
  if (dish.recipe || !dish.name.startsWith(words)) b.textContent = dish.name; else b.append(words, el('wbr'), dish.name.slice(words.length));
  return b;
}
const rewardText = (r) => (r.energy ? `能量 +${r.energy}` : `好感 +${r.bond}`);

// name(no) 顯示的名字；onServe 按下去，傳的是畫面上這張單（哪一天、誰、哪道菜、幾份）；busy 時按鈕先停住；note 有字就寫在右上角
export function renderOrders(host, { state, today, name, busy, note = '', onServe }) {
  const list = ordersToday(state, today); host.hidden = !list.length; if (!list.length) return;
  const rows = list.map((order, i) => {
    const st = orderStatus(state, order); const row = el('li', `order${order.done ? ' is-done' : ''}`); row.dataset.order = String(i);
    const num = el('span', 'order__no', String(i + 1).padStart(2, '0')); num.setAttribute('aria-hidden', 'true');
    const text = el('div', 'order__text'); const who = el('small', 'order__who', name(order.no)); text.append(dishName(st.dish), who);
    if (order.done) {
      who.append(el('span', 'order__end', '送到了')); text.append(el('p', 'order__line', `「${reaction(order.no, st.dish, state.kitchen.tasted?.[order.no]?.[st.dish.id] ?? 2)}」`));
      row.append(num, text); return row;
    }
    const need = el('span', 'order__need'); need.append(el('em', null, `${order.n} 份`)); // 夠的只放圖示，不夠的才寫有幾個、要幾個
    for (const x of st.need) { const chip = el('i', x.lack ? 'is-lack' : '', `${ING[x.id].icon}${x.lack ? `${x.have}/${x.want}` : ''}`); chip.setAttribute('role', 'img'); chip.setAttribute('aria-label', `${ING[x.id].name}${x.lack ? `要 ${x.want} 個，只有 ${x.have} 個` : ''}`); need.append(chip); }
    text.append(need);
    const go = Object.assign(el('button', 'order__go', st.ok ? (st.cook ? '煮好送去' : '送過去') : '食材不夠'), { type: 'button', disabled: busy || !st.ok });
    const seen = { day: today, no: order.no, dish: order.dish, n: order.n }; go.addEventListener('click', () => onServe(seen));
    const side = el('div', 'order__side'); side.append(go, el('small', 'order__reward', rewardText(orderReward(state, order))));
    row.append(num, text, side); return row;
  });
  const left = list.filter((o) => !o.done).length;
  const head = el('div', 'orders__head'); head.append(el('h3', 'egg-choices__heading', '今天的點菜單'), Object.assign(el('small', note && 'is-note', note || (left ? '沒做也沒關係，明天換新的' : '都送到了，明天換新的')), { role: 'status' }));
  const ul = el('ol', 'orders__list'); ul.append(...rows); host.replaceChildren(head, ul);
}
