// 異世・權衡之書《千金之重》的文字（皮寶 12/1 企劃；湘 12/1：顧問固定七位、不擲骰、UR 撐到 E12 才送、代碼 QH）。
// 規則在 qh.js，畫面在 qh-ui.js。這份是測試服試玩版：E01 開場＋E02 三百封資遣通知。
// 標「德寶暫稿」的是德寶先寫來讓試玩跑得起來的，皮寶交稿後整段換掉。
export const BOOK = {
  code: 'QH', name: '權衡之書', title: '千金之重', en: 'THE WEIGHT OF POWER',
  quote: '「在這張桌上，你只需要簽下一個名字。但在這張桌之外，有人會因此失去一生。」',
  time: 3, // 每個事件可以調查的時間（小時）
};

// 五項數值（皮寶 12/1 的起始值）。不設道德值。
export const METERS = {
  fund: { name: '資金儲備', desc: '企業承受危機的能力', start: 80 },
  trust: { name: '員工信任', desc: '員工對管理階層的信任', start: 65 },
  share: { name: '股東支持', desc: '維持決策權的重要基礎', start: 75 },
  rep: { name: '社會聲譽', desc: '公眾對企業的評價', start: 70 },
  family: { name: '家族共識', desc: '家族內部的支持程度', start: 60 },
};
export const METER_ORDER = ['fund', 'trust', 'share', 'rep', 'family'];

// 七位顧問（湘 12/1：固定七位，每趟選三位）。art：還沒有現代職場裝立繪前，先借墨痕版的圖。
export const ADVISORS = {
  wen: { name: '聞止水', role: '人間觀察者', no: 'MO-001', line: '「你看到的是三百個職位。我看到的是三百個人。」', does: '帶回決策影響的普通人故事' },
  xu: { name: '徐汀云', role: '風險分析顧問', no: 'MO-004', he: true, line: '「沒有證據顯示風險存在，不代表風險不存在。」', does: '制度性風險、長期影響與盲點' },
  you: { name: '游未遲', role: '生命成本顧問', no: 'MO-003', he: true, line: '「報表上的死亡率只有百分之零點一。但死掉的人不會只死百分之零點一。」', does: '職業傷害、公共衛生與人身代價' },
  du: { name: '杜今朝', role: '危機調查顧問', no: 'MO-005', he: true, line: '「他處理了事情，還是處理了知道事情的人？」', does: '內部舞弊、事故責任與被隱瞞的證據' },
  cheng: { name: '程不言', role: '法律與治理顧問', no: 'MO-006', he: true, line: '「合法是最低標準，不是免除責任的理由。」', does: '法律風險、契約責任與公司治理' },
  lin: { name: '林晏洄', role: '永續發展顧問', no: 'MO-007', he: true, line: '「有些債務不會出現在你的資產負債表上，因為要還的人還沒有出生。」', does: '環境外部成本與世代影響' },
  jian: { name: '簡牧陽', role: '員工關係代表', no: 'MO-008', he: true, line: '「我知道公司有公司的難處，可是大家也有自己的生活啊。」', does: '基層員工、家庭生計與勞動條件' },
};
export const ADVISOR_ORDER = ['wen', 'xu', 'you', 'du', 'cheng', 'lin', 'jian'];
export const TEAM_SIZE = 3;

// E01 開場（德寶暫稿，皮寶會寫正式的 15～25 行劇場）
export const OPENING = {
  day: 1, title: '空著的董事長座位',
  text: '聞氏集團創立逾百年，事業橫跨金融、醫療、製造、地產與文化。\n某天，聞董事長宣布暫時離開管理職位，請你擔任三十天的代理決策者。\n你得到了極高的決策權，也接手了集團長年累積的問題。',
  note: '「不要急著證明自己是個好人。先弄清楚，你的決定會影響哪些人。」',
};

// 事件格式（給皮寶的 EVENT_FORMAT.md 會照這個寫）：
// look：調查（每個花 1 小時）。by：要帶哪位顧問才有（沒寫＝誰都能做）。
//   reveal：看見某個方案的延遲後果（方案 later 的 key）；unlock：多開一個方案。
// options：方案。fx：馬上的數值增減；later：延遲後果 { key, at, fx, flag, text }；letter：之後寄來的信。need：要先調查到才出現。
export const EVENTS = {
  E02: {
    day: 4, title: '三百封資遣通知', scene: '緊急董事會', theme: '勞動與企業存續',
    intro: '聞氏旗下的一間工廠已連續虧損兩年。財務長提出裁撤三百名員工的方案。若不採取行動，工廠可能在八個月後付不出薪水，屆時受影響的是全部一千二百名員工。',
    note: '「不做決定，也是一種決定。」',
    look: [ // 德寶暫稿
      { key: 'books', label: '調閱工廠財務資料', text: '虧損是真的，但有一半來自集團總部分攤下來的管理費。工廠自己的產線，其實只差一點就打平。', reveal: 'b-drain' },
      { key: 'floor', label: '到工廠走一圈', text: '下班鈴響時，門口停滿機車。有人在等另一半一起下班，有人把孩子從隔壁安親班接回來。這是一個鎮的晚餐時間。' },
      { key: 'list', label: '看簡牧陽帶回的名單', by: 'jian', text: '名單上有三十年的老師傅、獨自扶養孩子的母親，還有夫妻兩人都在同一條產線的人。「如果要減班，大家其實願意談。只是沒有人問過他們。」', unlock: 'C' },
      { key: 'story', label: '聽聞止水說一個家庭的故事', by: 'wen', text: '「阿芳在包裝線十二年。她說如果被裁，她最怕的不是找不到工作，是女兒問她為什麼不用去上班了。」', reveal: 'a-town' },
      { key: 'forecast', label: '請杜今朝查財務預測是誰做的', by: 'du', text: '「預測是財務長三週前做的，用的是最壞情境。他沒說謊，只是沒告訴你還有其他情境。」', unlock: 'E' },
      { key: 'law', label: '問程不言資遣的程序', by: 'cheng', text: '「大量解僱要提前通報、要先協商。趕在這個月做完，程序一定會有瑕疵。」', reveal: 'a-suit' },
      { key: 'risk', label: '請徐汀云看出售的風險', by: 'xu', text: '「有興趣的買家是一家私募基金。他們過去收購的三間工廠，兩年內關了兩間。」', reveal: 'd-close' },
      { key: 'injury', label: '請游未遲看減班的代價', by: 'you', text: '「減班會讓留下來的人輪更多大夜班。疲勞是工傷最大的原因，要減班就得同時調整排班。」', reveal: 'c-shift' },
      { key: 'line', label: '請林晏洄看產線轉型', by: 'lin', text: '「這條線改一改，可以做綠能零件。訂單不會馬上來，但三年後會比現在多。」', reveal: 'c-green' },
    ],
    options: {
      A: { label: '立即裁撤三百人，保全其餘職位', fx: { fund: 10, trust: -15, share: 8, rep: -6 },
        result: '資遣通知在週五下午寄出。工廠保住了，週一的產線少了三百個熟悉的聲音。',
        later: [
          { key: 'a-town', at: 'E09', fx: { rep: -5 }, flag: 'e02-layoff', text: '工廠所在的小鎮，小學今年少了兩個班。' },
          { key: 'a-suit', at: 'E09', fx: { fund: -8, share: -4 }, text: '被資遣的員工提起訴訟：協商程序不完整。' },
        ],
        letter: { from: '包裝線的阿芳', text: '董事長您好：\n我在包裝線十二年，上週收到了通知。我不怪您，我知道工廠很辛苦。\n我只是想說，那條線上的每一個紙箱，都是我們摺的。\n希望留下來的大家都好。' } },
      B: { label: '動用集團儲備，暫時保留全部員工', fx: { fund: -20, trust: 10, share: -10, rep: 5, family: -5 },
        result: '你在董事會上簽下了動用儲備的決議。財務長沒有說話，只是把報表闔起來。',
        later: [
          { key: 'b-drain', at: 'E09', fx: { fund: -10 }, flag: 'e02-reserve', text: '工廠沒有變，虧損也沒有變。儲備又少了一截。' },
        ],
        letter: { from: '夜班的林先生', text: '董事長：\n謝謝您。我太太下個月要生了，這份工作對我們很重要。\n可是大家私下都在問，明年呢？\n我們願意一起想辦法，只要有人願意告訴我們真相。' } },
      C: { label: '協商減班、管理層減薪及產線轉型', need: 'list', fx: { fund: -5, trust: 3, share: -3, rep: 3, family: -3 },
        result: '協商開了三個晚上。最後大家都少拿了一點，但沒有人收到資遣通知。',
        later: [
          { key: 'c-shift', at: 'E09', fx: { trust: -6 }, text: '大夜班變多，產線上發生了一起手指夾傷。' },
          { key: 'c-green', at: 'E09', fx: { trust: 8, fund: 5 }, flag: 'e02-negotiate', text: '轉型的產線接到了第一筆綠能零件訂單。' },
        ],
        letter: { from: '同一條產線的陳氏夫妻', text: '董事長好：\n我們兩個的薪水都少了一些，說實話有點緊。\n但兒子問爸媽是不是還在同一間工廠上班，我們可以說是。\n這樣就好了。' } },
      D: { label: '出售工廠，由其他企業接手經營', fx: { fund: 15, trust: -10, share: 5, rep: -3, family: -8 },
        result: '工廠在三週後易主。聞氏的名字從大門的招牌上被拆了下來。',
        later: [
          { key: 'd-close', at: 'E09', fx: { rep: -10 }, flag: 'e02-sold', text: '新東家宣布關廠。新聞標題寫著「聞氏賣掉的工廠」。' },
        ],
        letter: { from: '退休的老廠長', text: '聞董：\n這間工廠是您父親那一代蓋的。我在這裡待到退休。\n賣掉也許是對的，我不懂這些。\n只是以後經過那條路，我不知道要不要轉頭看。' } },
      E: { label: '重算成本，跟員工代表一起擬方案', need: 'forecast', fx: { fund: -3, trust: 8, share: -6, family: -2 },
        result: '你把真正的帳本攤在員工代表面前。會議吵到很晚，但第一次，大家吵的是同一份數字。',
        later: [
          { key: 'e-open', at: 'E09', fx: { trust: 5, share: 3 }, flag: 'e02-open', text: '員工代表主動提出了一份降低成本的方案，董事會很意外。' },
        ],
        letter: { from: '員工代表小許', text: '董事長：\n二十年來，第一次有人把帳本給我們看。\n數字很難看，我們回去吵了好幾天。\n但這是我們自己的工廠，我們想一起救。' } },
    },
  },
};

// 試玩版到這裡：三十天後的回音（把排在後面的延遲後果一次播出來）
export const DEMO_END = {
  day: 19, title: '十五天後',
  text: '試玩版到這裡。正式版會接著遇到 E04 河流、E05 吹哨者、E06 父親的人情……\n這裡先讓你看看，你在 E02 的決定，到了 E09《最後一間工廠》會變成什麼。',
};
