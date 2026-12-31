// node tests/content-links.mjs — 內容之間的連結（MASTER AUDIT 12/24）：上新居民時最容易漏的名單、每位居民都說得出從哪裡來、換日點一致
// @day 2026-12-24
import './_full-roster.mjs'; // 還沒開放的也一起檢查
import assert from 'node:assert/strict';
const { CHARACTERS, EGGS, SERIES, COUNTY_CHARACTER } = await import('../js/eggs.js');
const { ALL_RECIPES } = await import('../js/recipes.js');
const { TEAM_BONDS } = await import('../js/team-bonds.js');
const side = await import('../js/side.js');
const { BADGE_HEROES } = await import('../js/battle.js');

// ── 名單、配方、羈絆裡寫的編號都真的有這個人 ──
const real = (no, where) => assert.ok(CHARACTERS[no], `${where} 寫了不存在的居民 ${no}`);
for (const [name, list] of Object.entries({ TI_FRIENDS: side.TI_FRIENDS, LAW_WITNESS: side.LAW_WITNESS, ANIMAL_CATS: side.ANIMAL_CATS, ANIMAL_DOGS: side.ANIMAL_DOGS, ANIMAL_REPTILES: side.ANIMAL_REPTILES, WEATHER_RESCUED: side.WEATHER_RESCUED })) for (const no of list) real(no, `side.js ${name}`);
for (const r of ALL_RECIPES) for (const no of [r.target, ...r.members]) real(no, `配方 ${r.id}`);
for (const b of TEAM_BONDS) for (const no of b.members || b.nos || []) real(no, `羈絆 ${b.name}`);
for (const c of Object.values(CHARACTERS)) assert.ok(SERIES[c.series], `${c.no} 的系列 ${c.series} 不存在`);

// ── 每位居民都有來源：蛋池、配方、縣市、徽章、支線、或下面寫明的特別方式。上新忘了放蛋池，這裡會擋 ──
const SPECIAL = {
  '015': '7/14 生日紀念蛋', '056': '節日', '057': '節日', '058': '節日', '059': '節日', '060': '節日', '061': '集滿縣市',
  '086': '開發團隊條件', '087': '開發團隊條件', '088': '開發團隊條件', '089': '湘的暗號', '090': '湘的暗號', '127': '圖鑑免費領',
  '118': '島嶼支線（已收）', '119': '動物支線', '141': '天氣支線', '155': '摯友支線', '158': '日常支線', '142': '主線第五章',
  '130': 'ㄊㄧ生日篇', '131': 'ㄊㄧ生日篇', '132': 'ㄊㄧ生日篇', '133': 'ㄊㄧ生日篇', '140': '贊助回禮', 'CH-019': '汀云生日限時', 'MO-009': '墨痕江湖隱藏', 'MO-010': '墨痕江湖隱藏',
  'NL-010': '冬日活動抓三次', 'DI-001': '骰命之書孵化',
  '101': '非酋：重複次數', '102': '非酋：重複次數', '103': '非酋：重複次數', '104': '歐皇：新面孔次數', '105': '歐皇：新面孔次數', '106': '歐皇：新面孔次數',
  'MW-010': '潮汐結局孵化', 'MW-011': '潮汐結局孵化', 'MW-012': '潮汐結局孵化', 'MW-013': '潮汐結局孵化', 'MW-014': '潮汐結局孵化', 'MW-015': '潮汐結局孵化', 'MW-024': '潮汐裡遇到', 'MW-025': '潮汐裡遇到', 'QH-001': '權衡之書走完',
  'XS-001': '夏宅前導看完', 'XS-002': '夏宅羈絆 100', 'XS-003': '夏宅羈絆 100', 'XS-004': '夏宅羈絆 100', 'XS-005': '夏宅羈絆 100', 'XS-006': '夏宅羈絆 100', 'XS-007': '夏宅羈絆 100', 'XS-008': '夏宅第二季婚禮',
};
const from = new Set([...Object.values(EGGS).flatMap((e) => Object.keys(e.pool || {})), ...ALL_RECIPES.map((r) => r.target), ...Object.values(COUNTY_CHARACTER), ...Object.values(BADGE_HEROES).map((h) => h.no || h), ...Object.keys(SPECIAL)]);
const lost = Object.keys(CHARACTERS).filter((no) => !from.has(no));
assert.deepEqual(lost, [], `沒有任何取得方式：${lost.join('、')}（放進蛋池，或在這支測試的 SPECIAL 寫明從哪裡來）`);
for (const no of Object.keys(SPECIAL)) real(no, 'SPECIAL');

// ── 照名字判斷身分的名單：新居民上架後要補進去 ──
const named = (re) => Object.values(CHARACTERS).filter((c) => re.test(c.name)).map((c) => c.no);
{ const miss = named(/ㄊㄧ/).filter((no) => !side.TI_FRIENDS.includes(no)); assert.deepEqual(miss, [], `「任何一版ㄊㄧ」漏了 ${miss.join('、')}（js/side.js TI_FRIENDS）`); }
{ const miss = named(/守宮|蜥蜴|恐龍小湘|爬爬/).filter((no) => /^\d+$/.test(no) && CHARACTERS[no].series === 'animals' && !side.ANIMAL_REPTILES.includes(no)); assert.deepEqual(miss, [], `爬蟲名單漏了 ${miss.join('、')}（js/side.js ANIMAL_REPTILES）`); }
console.log(`內容連結 PASS（${Object.keys(CHARACTERS).length} 位居民、${ALL_RECIPES.length} 個配方、${TEAM_BONDS.length} 組羈絆）`);
