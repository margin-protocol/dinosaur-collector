// 今天的三件事（12/22 健檢 E15）：首頁那一條，和點開的清單。挑哪三件在 js/today.js，有哪些事、點了去哪裡在 app.js todayItems()
import { KIND_NAME } from './today.js';

const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; if (tag === 'button') n.type = 'button'; return n; };
const arrow = () => { const i = el('i', 'today-arrow'); i.setAttribute('aria-hidden', 'true'); return i; };
const MORE = '如果還想玩'; // 湘 12/25：原本寫「今天到這裡就好」，像在叫人收工

// 三段進度線：照顧、冒險、故事，做過的那段會亮
function bar(three) { const b = el('span', 'today-bar'); b.setAttribute('aria-hidden', 'true'); b.append(...three.map((x) => el('i', x.done ? 'is-done' : ''))); return b; }
const spoken = (three) => three.map((x) => `${x.name}${x.done ? '做過了' : `還沒：${x.item.label}`}`).join('，');

export function createToday({ host, dialog, onOpen }) {
  let list = [];
  const openList = () => { if (!dialog.open) dialog.showModal(); onOpen(); };
  const go = (item, cls, ...body) => { const b = el('button', cls); b.append(...body, arrow()); b.addEventListener('click', () => item.go()); return b; };
  const all = (...body) => { const b = el('button', 'today-all'); b.append(...body); b.addEventListener('click', openList); return b; };

  // 首頁那一條（湘 12/23 選 A 一句話）：一次只提一件，前面三段線是照顧、冒險、故事
  function strip({ three, finished, lead }) {
    const see = all(bar(three)); see.setAttribute('aria-label', `今天的三件事，${spoken(three)}。看全部`);
    const line = el('div', 'today-line'); line.append(see);
    if (finished) { const rest = el('button', 'today-rest'); rest.append(el('span', '', MORE), arrow()); rest.addEventListener('click', openList); line.append(rest); }
    else if (lead) line.append(go(lead, 'today-go', el('small', '', KIND_NAME[lead.kind]), el('span', '', lead.label)));
    return [line, ...(finished && lead ? [go(lead, 'today-more', el('span', '', lead.label))] : [])];
  }

  // 清單：三件排在最上面，做過的打勾；下面是其他也可以做的
  function fill({ three, finished }) {
    dialog.querySelector('#today-intro').textContent = finished ? '三件都做過了。還想玩的話，下面都開著。' : '每一類做一件就好，做哪一件都算。';
    const row = (item, name, done) => {
      const li = el('li'); const b = el('button', `today-item${done ? ' is-done' : ''}`); const text = el('span', 'today-item__text');
      text.append(el('b', '', done ? '做過了' : item.label), el('small', '', done ? (item ? `還可以：${item.label}` : '明天會換新的') : item.detail));
      b.append(...(name ? [el('small', 'today-item__kind', name)] : []), text, item ? arrow() : el('i')); b.disabled = !item; if (item) b.addEventListener('click', () => item.go());
      li.append(b); return li;
    };
    dialog.querySelector('#today-three').replaceChildren(...three.map((x) => row(x.item, x.name, x.done)));
    const shown = new Set(three.map((x) => x.item?.key)); const rest = list.filter((x) => !shown.has(x.key));
    dialog.querySelector('#today-others').hidden = !rest.length;
    dialog.querySelector('#today-list').replaceChildren(...rest.map((x) => row(x)));
  }
  return {
    render(items, pick, { hidden = false } = {}) {
      list = items; host.hidden = hidden; if (hidden) return;
      const key = JSON.stringify([pick.finished, pick.lead?.label, pick.three.map((x) => [x.kind, x.done, x.item?.label])]);
      if (host.dataset.key !== key) { host.dataset.key = key; host.replaceChildren(...strip(pick)); }
      if (dialog.open) fill(pick);
    },
    fill,
  };
}
