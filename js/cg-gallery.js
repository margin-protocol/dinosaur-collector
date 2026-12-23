// 特別插畫（湘 12/1 選 B）：收在討伐「隱藏羈絆圖鑑」最下面，不算羈絆、沒有加成。
// 主線各章打倒 Boss 就收藏那一章尾聲劇場的插畫；世界愛滋日故事牆看完劇場才收藏。
import { BOND_ART } from './bond-art.js';

const S = 'assets/storybooks/';
const ch = (dir, names) => names.map(([file, w = 1122, h = 1402]) => ({ id: `cg-${dir}-${file}`, src: `${S}${dir}/${file}.webp`, w, h }));
// 格子用小縮圖（assets/cg-thumbs/<id>.webp，300px 寬），點開才載原圖：湘 12/1 用 4G 開圖鑑一片白
const boss = (id) => (s) => (s.battle?.stages?.[id]?.clears ? (s.battle.stages[id].firstAt || 'cleared') : null);

export const CG_GROUPS = [
  { id: 'ch1', name: '第一章《布丁失竊事件》', clue: '打倒第一章 Boss 焦糖大王就能收藏。', got: boss('caramel-king'),
    items: ch('chapter-one', [['king-shy', 1254, 1254], ['hall'], ['banquet'], ['afterparty']]) },
  { id: 'ch2', name: '第二章《烏雲山谷》', clue: '打倒第二章 Boss 雷雷大魔王就能收藏。', got: boss('thunder-king'),
    items: ch('chapter-two', [['thunder-shy', 1254, 1254], ['valley'], ['heard-you'], ['helping'], ['see-you'], ['welcome-home'], ['bonus-aftermath']]) },
  { id: 'ch3', name: '第三章《故障的玩具星球》', clue: '打倒第三章 Boss 歡笑總監就能收藏。', got: boss('director-giggle'),
    items: ch('chapter-three', [['director-confused', 1254, 1254], ['control-room'], ['old-song'], ['listening', 1072, 1467], ['pudding'], ['no-grades-party'], ['happy-tears'], ['bonus-laugh']]) },
  { id: 'ch4', name: '第四章《花街無名帖》', clue: '打倒第四章 Boss 無名之簿就能收藏。', got: boss('nameless-book'),
    items: ch('chapter-four', [['nameless-defeated', 1254, 1254], ['register-room'], ['first-morning'], ['gratitude-slips'], ['return-name'], ['remember-name'], ['town-finale'], ['red-bean-tangyuan'], ['beyond-town-sea'], ['sunrise-together']]) },
  { id: 'ch5', name: '第五章《沒有下班的國度》', clue: '打倒第五章 Boss 永勤之主就能收藏。', got: boss('tower-lord'),
    items: ch('chapter-five', [['tower-top', 1072, 940], ['quiet-street', 1072, 940], ['first-dusk', 1072, 940]]).map((x) => ({ ...x, top: true })) }, // 下半張是留給尾聲寫字的紙，圖鑑只看上半張
  { id: 'ribbon', name: '故事牆上的七張紙條', clue: '世界愛滋日《與你同席》：收下紅絲帶後，看完棲川市的劇場就能收藏。', got: (s) => (typeof s.ribbon?.cg === 'string' ? s.ribbon.cg : null),
    cast: '夏湘 · 聞止水 · 徐汀云 · 游未遲 · 杜今朝 · 程不言 · 林晏洄 · 簡牧陽',
    items: [{ id: 'ribbon-wall', src: 'assets/bonds/ribbon-wall.webp', w: 1671, h: 941, alt: '棲川市的大家在世界愛滋日的故事牆前，拿著寫好的紙條。', caption: '紅絲帶之外，還有每一個真實而完整的人生。' }] },
];
// 放大檢視借羈絆合照的燈箱：把每張插畫登記進 BOND_ART（src／寬高自己帶）
for (const g of CG_GROUPS) for (const it of g.items) BOND_ART[it.id] ||= { alt: it.alt || `${g.name}的插畫`, caption: it.caption || g.name, src: it.src, w: it.w, h: it.h, ...(it.top ? { top: true } : {}) };
for (const g of CG_GROUPS) for (const it of g.items) it.thumb ||= `assets/cg-thumbs/${it.id}.webp`;
export const cgCount = (s) => CG_GROUPS.reduce((n, g) => n + (g.got(s) ? g.items.length : 0), 0);
export const CG_TOTAL = CG_GROUPS.reduce((n, g) => n + g.items.length, 0);
