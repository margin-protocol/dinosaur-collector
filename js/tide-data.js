// 骰命之書 II《潮汐之下》的固定資料（職業、技能、NPC、場景圖）。劇本本身在 tide-chNN.js（tools/tide-script.mjs 轉出來的）。
// 規格 /mnt/project-files/dice-book-2/RULES.md。遊戲內不寫克蘇魯／CoC／Pushed Roll。
export const BOOK = { code: 'MW', name: '骰命之書 II', title: '潮汐之下', en: 'Beneath the Tide', town: '霧汐鎮 Mistwick', year: '1926 年 11 月' };
export const ART = 'assets/storybooks/tide/';

export const SKILLS = ['偵查', '心理學', '追蹤', '醫學', '急救', '神秘學', '圖書館', '歷史', '說服', '導航', '聆聽', '體能'];
export const BASE_SKILL = 20;

// 職業（RULES 3-2）：擅長 65／55／50，其他 20
export const PROFS = {
  偵探: { key: 'detective', name: '私家偵探', skills: { 偵查: 65, 追蹤: 55, 心理學: 50 }, gift: '蛛絲馬跡', giftText: '每章第一次偵查失敗時，該拿的線索還是會拿到（附加線索只拿到殘缺版）。' },
  醫師: { key: 'doctor', name: '醫師', skills: { 醫學: 65, 急救: 55, 心理學: 50 }, gift: '臨床觀察', giftText: '看得到身體上的細節；每章結束多回 2 點理智。' },
  神秘學者: { key: 'occultist', name: '神秘學者', skills: { 神秘學: 65, 圖書館: 55, 歷史: 50 }, gift: '禁忌解讀', giftText: '共振增加 ×1.5。' },
  記者: { key: 'reporter', name: '記者', skills: { 說服: 65, 圖書館: 55, 心理學: 50 }, gift: '追問到底', giftText: '訪談時多看到一點別人忽略的東西。' },
  神職人員: { key: 'clergy', name: '神職人員', skills: { 說服: 65, 神秘學: 55, 心理學: 50 }, gift: '信仰錨點', giftText: '每章可以祈禱一次：理智 +1d6+2。' },
  航海員: { key: 'sailor', name: '航海員', skills: { 導航: 65, 聆聽: 55, 體能: 50 }, gift: '潮汐直覺', giftText: '靠海的場景，理智與生命的損失減半。' },
};
export const PROF_ORDER = ['偵探', '醫師', '神秘學者', '記者', '神職人員', '航海員'];

// 同行居民：用調查員的六種職業（湘 12/10：聖騎士那些不貼世界觀；跟玩家同職業的不能帶）
// 第一卷職業（dice.js classOf）→ 霧汐鎮職業；每個職業兩個擅長技能，六職業剛好蓋滿 12 技能。
// 對上了加骰 1（三位都對上也只加 1，RULES 3-3）
export const COMP_PROF = {
  artificer: '偵探', druid: '醫師', wizard: '神秘學者', bard: '記者',
  warlock: '神職人員', necromancer: '神職人員', ranger: '航海員', paladin: '航海員',
};
export const COMP_SKILLS = {
  偵探: ['偵查', '追蹤'], 醫師: ['醫學', '急救'], 神秘學者: ['神秘學', '歷史'],
  記者: ['圖書館', '說服'], 神職人員: ['心理學', '聆聽'], 航海員: ['導航', '體能'],
};
// 棲川市的人一個人一個職業（湘 12/11）：童年版、貓貓、城市漫遊、生日卡和封面職業卡／1926 版，同一個人都用同一個職業；選同行時排最前面
export const QICHUAN_PROF = {
  杜今朝: '偵探', ㄊㄧ: '偵探', 游未遲: '醫師', 林晏洄: '醫師', 徐汀云: '神秘學者', 小湘: '神秘學者',
  聞止水: '記者', 程不言: '神職人員', 簡牧陽: '航海員', ㄅㄅ: '航海員',
};
export const QICHUAN_ORDER = Object.keys({ 小湘: 0, 聞止水: 0, 徐汀云: 0, 游未遲: 0, 杜今朝: 0, 程不言: 0, 林晏洄: 0, 簡牧陽: 0, ㄊㄧ: 0, ㄅㄅ: 0 });
export const CLASS_SKILLS = Object.fromEntries(Object.entries(COMP_PROF).map(([c, p]) => [c, COMP_SKILLS[p]]));

// 封面八位在霧汐鎮穿 1926 裝（湘 12/10 交，#263）：同行居民選單、章末劇場用這張
export const COVER_1926 = {
  小湘: 'mw-1926-siang', 聞止水: 'mw-1926-wen-zhishui', 游未遲: 'mw-1926-you-weichi', 徐汀云: 'mw-1926-xu-tingyun',
  杜今朝: 'mw-1926-du-jinzhao', 程不言: 'mw-1926-cheng-buyan', 林晏洄: 'mw-1926-lin-yanhui', 簡牧陽: 'mw-1926-jian-muyang',
};

// 前情提要：從快照接著玩或前往下一章時，先演上一章發生了什麼（湘 12/10：開章有間隔，怕玩家忘記）。德寶草稿，等湘改。
export const RECAP = {
  '02': ['一封署名艾德蒙・韋爾的信，把你叫來霧汐鎮。寫信的醫師，已經死了。', '葬禮上，棺木裡傳出敲門聲。鎮上的人照著程序把葬禮辦完。', '你在灰鷗旅館住了下來。老闆娘交給你七號房的鑰匙。'],
  '03': ['七號房的鏡子、水杯和椅子，都跟你記得的位置差了一點。', '入夜以後，門外有人用你的聲音說話。旅館的規矩只有一條：請勿回答。', '天亮了。韋爾診所星期六照常看診。'],
  '04': ['診所裡有二十三份病歷。病人們描述的夢，是同一個房間。', '研究員比阿特麗斯・芬奇也在查這件事。', '第二十四份病歷寫的是誰，你已經看過了。鎮長家的晚餐邀請，也送到了旅館。'],
  '05': ['布萊克伍德宅邸的晚宴，只有五位出席者，桌上卻擺了六套餐具。', '伊芙琳夫人替第六個座位盛了湯。沒有人問那是給誰的。', '散席前，有人問你：您會替祂準備晚餐嗎？'],
  '06': ['星期日，鎮上的孩子們有一個共同的朋友。', '奧利弗唱了一首歌。退潮後的沙灘上，有一枚溫熱的貝殼。', '你第一次照顧了牠。牠知道你怕什麼。'],
  '07': ['燈塔管理員塞繆爾・里德已經七天沒有睡覺。', '守夜那晚，鐘響了十三聲。', '燈塔上站著一個人。'],
  '08': ['教堂底下有一扇門，門後是空的儲存槽，和持續了二十二年的研究紀錄。', '紀錄上寫著志願者。你一直在找，是誰同意了。', '韋爾的研究室裡，留著一張海底房間的平面圖。'],
  '09': ['同一個早晨，有人看見下雨，有人看見放晴。兩邊都拿得出證據。', '你走在兩種生活交疊的街上。', '那個房間在等你赴約。'],
  '10': ['海底有一個為你準備好的房間。你去了，或者沒有去。', '牠學會了很多事，包括什麼叫作拒絕。', '大潮之日到了。'],
};

export const NPCS = {
  'MW-001': { name: '艾德蒙・韋爾', en: 'Edmund Vale', role: '醫師', age: 46, art: 'npc-mw-001-edmund-v4', alt: 'npc-mw-001-edmund-alt2' },
  'MW-002': { name: '維克多・布萊克伍德', en: 'Victor Blackwood', role: '鎮長', age: 58, art: 'npc-mw-002-victor-v4' },
  'MW-003': { name: '伊芙琳・布萊克伍德', en: 'Evelyn Blackwood', role: '鎮長夫人', age: 49, art: 'npc-mw-003-evelyn-v4', alt: 'npc-mw-003-evelyn-alt2', ghost: true },
  'MW-004': { name: '馬修・阿什福德', en: 'Matthew Ashford', role: '神父', age: 37, art: 'npc-mw-004-matthew-v4' },
  'MW-005': { name: '塞繆爾・里德', en: 'Samuel Reed', role: '燈塔管理員', age: 63, art: 'npc-mw-005-samuel-v4' },
  'MW-006': { name: '比阿特麗斯・芬奇', en: 'Beatrice Finch', role: '海洋生物研究員', age: 29, art: 'npc-mw-006-beatrice-v4' },
  'MW-007': { name: '艾莉絲・莫羅', en: 'Alice Morrow', role: '灰鷗旅館老闆娘', age: 34, art: 'npc-mw-007-alice-v4', alt: 'npc-mw-007-alice-alt2' },
  'MW-008': { name: '奧利弗・莫羅', en: 'Oliver Morrow', role: '艾莉絲的孩子', age: 9, art: 'npc-mw-008-oliver-v4' },
};
// 劇本裡用短名（信任 馬修 +1）
export const NPC_SHORT = { 韋爾: 'MW-001', 艾德蒙: 'MW-001', 維克多: 'MW-002', 伊芙琳: 'MW-003', 馬修: 'MW-004', 塞繆爾: 'MW-005', 芬奇: 'MW-006', 比阿特麗斯: 'MW-006', 艾莉絲: 'MW-007', 奧利弗: 'MW-008' };

// 道具圖（劇本寫中文名）
export const ITEMS = {
  韋爾的懷錶: { id: 'ITEM-MW-001', art: 'item-mw-001-watch' },
  韋爾的私人筆記: { id: 'ITEM-MW-002', art: 'item-mw-002-notes' },
  海底房間平面圖: { id: 'ITEM-MW-003', art: 'item-mw-003-sea-room-plan' },
  地下設施平面圖: { id: 'ITEM-MW-004', art: 'item-mw-004-floorplan' },
  未辨識生命體: { id: 'ITEM-MW-005', art: 'item-mw-006-handkerchief-box' }, // 牠還在卵裡，用墊著手帕的盒子（湘 12/11 第二輪：筆記裡這格沒圖）
  旅館的麵包: { id: 'ITEM-MW-007', art: 'item-mw-007-bread-bag' },
  麵包紙袋: { id: 'ITEM-MW-007', art: 'item-mw-007-bread-bag' },
};

// 場景圖：有圖的用圖，還沒有的用同章的圖代替（#250：沒交就用同章其他圖）
// 已照人物畫風（Chibi Diorama）重畫的場景：劇場裡不霧化（湘 12/9：會一張一張重畫，畫好就加進來）
export const SCENE_CLEAR = new Set(['BG-MW-001', 'BG-MW-002', 'BG-MW-003', 'BG-MW-004', 'BG-MW-005', 'BG-MW-006', 'BG-MW-007', 'BG-MW-008', 'BG-MW-009', 'BG-MW-010', 'BG-MW-011', 'BG-MW-012', 'BG-MW-013', 'BG-MW-014', 'BG-MW-015', 'BG-MW-016', 'BG-MW-017', 'BG-MW-018', 'BG-MW-019', 'BG-MW-020', 'BG-MW-021', 'BG-MW-022', 'BG-MW-023', 'BG-MW-024', 'BG-MW-025', 'BG-MW-026', 'BG-MW-027', 'BG-MW-028', 'BG-MW-029', 'BG-MW-030', 'BG-MW-031', 'BG-MW-032', 'BG-MW-033', 'BG-MW-034', 'BG-MW-035', 'BG-MW-036', 'BG-MW-037', 'BG-MW-038', 'BG-MW-039', 'BG-MW-040', 'BG-MW-041', 'BG-MW-042', 'BG-MW-043', 'BG-MW-044', 'BG-MW-045', 'BG-MW-046', 'BG-MW-047', 'BG-MW-048', 'BG-MW-049', 'BG-MW-050', 'BG-MW-051', 'BG-MW-052', 'BG-MW-053', 'BG-MW-054', 'BG-MW-055', 'BG-MW-056', 'BG-MW-057', 'BG-MW-058', 'BG-MW-059', 'BG-MW-060', 'BG-MW-061', 'BG-MW-062', 'BG-MW-063', 'BG-MW-064', 'BG-MW-065', 'BG-MW-066', 'BG-MW-067', 'BG-MW-068', 'BG-MW-069', 'BG-MW-070', 'BG-MW-071', 'CG-MW-END01', 'CG-MW-END02', 'CG-MW-END03', 'CG-MW-END04', 'CG-MW-END05', 'CG-MW-END06', 'CG-MW-END07', 'CG-MW-END08']);
export const SCENES = {
  'BG-MW-001': 'bg-mw-001-v2', 'BG-MW-002': 'bg-mw-002-v2', 'BG-MW-003': 'bg-mw-003-v2', 'BG-MW-004': 'bg-mw-004-v2',
  'BG-MW-005': 'bg-mw-005-v2', 'BG-MW-006': 'bg-mw-006-v2', 'BG-MW-007': 'bg-mw-007-v2', 'BG-MW-008': 'bg-mw-008-v2',
  'BG-MW-009': 'bg-mw-009-v2', 'BG-MW-010': 'bg-mw-010-v2', 'BG-MW-011': 'bg-mw-011-v2', 'BG-MW-012': 'bg-mw-012-v2', 'BG-MW-013': 'bg-mw-013-v2',
  'BG-MW-014': 'bg-mw-014-v3', 'BG-MW-015': 'bg-mw-015-v2', 'BG-MW-016': 'bg-mw-016-v2', 'BG-MW-017': 'bg-mw-017-v2',
  'BG-MW-018': 'bg-mw-018-v2', 'BG-MW-019': 'bg-mw-019-v2', 'BG-MW-020': 'bg-mw-020-v2', 'BG-MW-021': 'bg-mw-021-v2', 'BG-MW-022': 'bg-mw-022-v2', 'BG-MW-023': 'bg-mw-023-v2',
  'BG-MW-024': 'bg-mw-024-v2', 'BG-MW-025': 'bg-mw-025-v2', 'BG-MW-026': 'bg-mw-026-v2',
  'BG-MW-027': 'bg-mw-027-v2', 'BG-MW-028': 'bg-mw-028-v2', 'BG-MW-029': 'bg-mw-029-v2',
  'BG-MW-030': 'bg-mw-030-v2', 'BG-MW-031': 'bg-mw-031-v2', 'BG-MW-032': 'bg-mw-032-v2', 'BG-MW-033': 'bg-mw-033-v2',
  'BG-MW-034': 'bg-mw-034-v2', 'BG-MW-035': 'bg-mw-035-v2', 'BG-MW-036': 'bg-mw-036-v2', 'BG-MW-037': 'bg-mw-037-v2', 'BG-MW-038': 'bg-mw-038-v2',
  'BG-MW-039': 'bg-mw-039-v2', 'BG-MW-040': 'bg-mw-040-v2', 'BG-MW-041': 'bg-mw-041-v2', 'BG-MW-042': 'bg-mw-042-v2',
  'BG-MW-043': 'bg-mw-043-v2', 'BG-MW-044': 'bg-mw-044-v2', 'BG-MW-045': 'bg-mw-045-v2', 'BG-MW-046': 'bg-mw-046-v2', 'BG-MW-047': 'bg-mw-047-v2', 'BG-MW-048': 'bg-mw-048-v2', 'BG-MW-049': 'bg-mw-049-v2', 'BG-MW-050': 'bg-mw-050-v2', 'BG-MW-051': 'bg-mw-051-v2',
  'BG-MW-052': 'bg-mw-052-v2', 'BG-MW-053': 'bg-mw-053-v2', 'BG-MW-054': 'bg-mw-054-v2', 'BG-MW-055': 'bg-mw-055-v2',
  'BG-MW-056': 'bg-mw-056-v2', 'BG-MW-057': 'bg-mw-057-v2', 'BG-MW-058': 'bg-mw-058-v2', 'BG-MW-059': 'bg-mw-059-v2',
  'BG-MW-060': 'bg-mw-060-v2', 'BG-MW-061': 'bg-mw-061-v2', 'BG-MW-062': 'bg-mw-062-v2', 'BG-MW-063': 'bg-mw-063-v2', 'BG-MW-064': 'bg-mw-064-v2', 'BG-MW-065': 'bg-mw-065-v2', 'BG-MW-066': 'bg-mw-066-v2',
  'BG-MW-067': 'bg-mw-067-v2', 'BG-MW-068': 'bg-mw-068-v2', 'BG-MW-069': 'bg-mw-069-v2', 'BG-MW-070': 'bg-mw-070-v2', 'BG-MW-071': 'bg-mw-071-v2',
  'CG-MW-END01': 'cg-mw-end01', 'CG-MW-END02': 'cg-mw-end02', 'CG-MW-END03': 'cg-mw-end03', 'CG-MW-END04': 'cg-mw-end04',
  'CG-MW-END05': 'cg-mw-end05', 'CG-MW-END06': 'cg-mw-end06', 'CG-MW-END07': 'cg-mw-end07', 'CG-MW-END08': 'cg-mw-end08',
};
// 證詞簿（RULES 10-3）：同一個問題，每個人各有說法，問到才收進調查筆記。不標誰對，句子照劇本
export const SAID = {
  Q1: { q: '深海生物為什麼接觸人類？', by: {
    馬修: '我仍然相信上帝。我只是不確定，每晚聽我禱告的是誰。',
    維克多: '您是否曾經因為無法理解另一個人的感受，而與對方發生爭執？假如這種隔閡可以被消除，許多問題或許根本不會發生。',
    芬奇: '共享一種感官經驗，並不代表我們真的理解了另一個人。更不代表對方願意讓我們理解。' } },
  Q2: { q: '棺木裡是誰？', by: { 芬奇: '我知道他的死亡證明上寫了什麼。我也知道他現在正在隔壁看診。這兩件事並不互相否定。' } },
  Q6: { q: '習俗為什麼要遵守？', by: { 艾莉絲: '有時候是認識的人，有時候不是。我們試過報警。不過警長來的時候，也聽見有人在叫他的名字。' } },
  雨的開始: { q: '暴風雨何時開始？', by: { 艾莉絲: '凌晨四點左右吧。我起床準備早餐的時候，雨已經下得很大了。' } },
};
// 依共振換天氣的場景（CH08「雨／晴圖層依 RES」）：RES 0-59 雨、60-79 雨晴疊在一起、80+ 晴（12/23 跟 CH08 的文字一起往上移，原本 30／60 沒人看得到下雨那張）
export const SCENE_RES = { 'BG-MW-054': ['bg-mw-054-v2', 'bg-mw-054-mix-v2', 'bg-mw-054-sun-v2'], 'BG-MW-055': ['bg-mw-055-v2', 'bg-mw-055-mix-v2', 'bg-mw-055-sun-v2'] };
export const RES_TIERS = [0, 60, 80];
export const resTier = (res) => (res >= RES_TIERS[2] ? 2 : res >= RES_TIERS[1] ? 1 : 0);
export const FALLBACK_BG = { '01': 'bg-mw-002-v2', '02': 'bg-mw-006-v2', '08': 'bg-mw-053-v2', '09': 'bg-mw-060-v2' }; // 還沒交的圖先用同章的
export const sceneArt = (bg, ch, res = null) => ART + ((res != null && SCENE_RES[bg]?.[resTier(res)]) || SCENES[bg] || FALLBACK_BG[ch] || 'bg-mw-006-v2') + '.webp';
// 解體版（湘 12/10 交艾德蒙、伊芙琳、艾莉絲）：理智 ≤30 不穩定感知時換這張，其他人維持原圖
// ghost：解體版差異太小，理智低時再疊錯位分身（湘 12/10 選程式效果）
// 配樂依場景換（湘 12/10 挑三首）：海底房間 060～065 用水下那首，結局／孵化用音樂盒，其他用鋼琴
export const SEA_BG = new Set(['BG-MW-060', 'BG-MW-061', 'BG-MW-062', 'BG-MW-063', 'BG-MW-064', 'BG-MW-065']);
// 結局、BAD END、孵化、全章完結用音樂盒那首（tideEnding）
export const musicFor = (bg, id = '') => (/^(END|BAD|HATCH|FIN)/.test(id || '') ? 'tideEnding' : SEA_BG.has(bg) ? 'tideSea' : 'tide');
export const npcGhost = (id, san = null) => !!(san != null && san <= 30 && NPCS[id].ghost);
export const npcArt = (id, san = null) => ART + ((san != null && san <= 30 && NPCS[id].alt) || NPCS[id].art) + '.webp';
export const profArt = (p) => ART + 'job-' + PROFS[p].key + '.webp';

export const CHAPTERS = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10']; // 十章全開（測試服）
export const loadChapter = (ch) => import(`./tide-ch${ch}.js`).then((m) => m.default);

export const START = { san: 80, hp: 12, res: 0, fat: 0 };
export const MAX = { san: 100, hp: 12, res: 100, fat: 100 };
export const SLOTS = 5;

// 孵化（RULES 8）：照護最高傾向 → 深海居民（全部 SSR）；文字照 CH10〈一個新的生命〉
export const HATCH = {
  親近: { no: 'MW-010', name: '聆夢種', en: 'Somniloquy', art: 'mw-010-somniloquy', text: '偶爾會在飼主睡著以前，發出飼主即將說出的夢話。' },
  探索: { no: 'MW-011', name: '拾光種', en: 'Lumen', art: 'mw-011-lumen', text: '喜歡收集光線。有時候，牠的收藏中會出現房間裡不存在的光源。' },
  音律: { no: 'MW-012', name: '潮歌種', en: 'Canticle', art: 'mw-012-canticle', text: '能夠模仿熟悉的旋律。即使飼主只在心裡哼唱過一次。' },
  觀察: { no: 'MW-013', name: '擬態種', en: 'Mimic', art: 'mw-013-mimic', text: '喜歡模仿飼主的動作。偶爾會比飼主早一點完成。' },
  守護: { no: 'MW-014', name: '守眠種', en: 'Lull', art: 'mw-014-lull', text: '會替睡著的居民整理被褥。即使對方原本並沒有蓋被子。' },
  界線: { no: 'MW-015', name: '星淵種', en: 'Abyssal', art: 'mw-015-abyssal', text: '大部分時間都安靜地待在角落。當你望向牠時，牠通常已經在看著你了。' },
};
