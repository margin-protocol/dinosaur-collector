# 頁間居民：遊戲架構與改動地圖

改東西之前先看這份地圖。它幫你找出這次改動會碰到哪些玩法、要看哪些檔案、要驗哪些流程。

- 底稿是皮寶的《頁間居民遊戲架構與改動地圖》，德寶在 2026-11-28 拿 main `c05262c` 的程式逐條核對過，錯的已經改掉，缺的也補上了。
- 分工：湘決定玩家會遇到什麼；德寶照著地圖找出要改的地方；皮寶照同一條路線複驗。
- 這份只寫架構和路線。細節以程式和各自的文件為準，上新角色照 [NEW_RESIDENT.md](NEW_RESIDENT.md)。
- 程式結構有變的時候（新系統、新存檔欄位、新規則），請在同一次推送裡一起更新這份。

## 1. 主循環

做日常拿能量 → 孵蛋遇見居民 → 入住培養感情、打開故事 → 帶居民出門或討伐 → 拿到資源、線索或新的蛋，再回到收藏。

料理把討伐跟日常接起來：討伐撿到的食材煮成菜，餵居民能加好感，也能拿到一次性的討伐加成。研究室則把已經收藏的居民變成新收藏的線索：兩位居民符合配方就能調配，最後得到紀念蛋。

## 2. 系統分區（玩家在做什麼 → 檔案 → 存檔欄位）

| 系統 | 玩家在做什麼 | 主要檔案 | 存檔 `state.` |
|---|---|---|---|
| 每日願望 | 每天三個願望（照片、小測驗、行動） | wishes.js、wish-copy.js、wish-presenter.js、wish-voice-*.js | wishes |
| 願望印記 | 三個願望都完成拿一枚，集滿 3 枚換一顆願望蛋 | wish-egg.js | wishEgg |
| 研究者等級／成長願望 | 等級、章節目標、領取已完成的願望 | progression.js | player |
| 月簽到 | 7／14／21／28 天各有獎勵，28 天送星光蛋 | checkin.js | checkin |
| 每週賓果 | 3×3 小任務，連成一線領獎 | bingo.js | bingo |
| 小恐龍轉盤 | 每天 3 次，用能量押注轉盤 | wheel.js、dino.js | wheel、dino |
| 每日數獨（湘 12/7，12/8 正式服） | 手記「每天」或首頁骰命下面的「數獨」捷徑（`#home-sudoku`，今天三難度都解完變淡）→ 每日數獨，上面分頁「每日一題｜咕咕的謎題本」。**每日一題**（湘 12/10 改）：先選難度，一天三題都是那個難度（盤面 key＝難度＋題號 easy1…hard3，第 1 題種子＝日期、第 2/3 題＝日期#q2/#q3，同難度全服同一題，`makePuzzle` 保證唯一解），簡單 40／普通 32／困難 26 個提示數，題號列 `#sudoku-qs`；每題各領一次（paid.levels 記 q1／q2／q3／hell，看解的時候的難度給 +10／20／30 `REWARD`；舊存檔 easy/normal/hard 盤面→第 1 題、已領難度數→前幾題 `migratePaid`），「下一題」帶到還沒解的題號，三題都解完才開練習；首頁捷徑三題都解完變淡；填錯標紅＋計次、✎ 筆記、復原、提示每盤 3 次、⚡ 快填（先點數字再點格子，點到已填對的格子會改拿那個數字）、⟲ 重來（按兩下，盤面、填錯、提示、時間歸零，`restart`）；**地獄級**（湘 12/10，不強制、不排進「下一題」，首頁捷徑變淡不看地獄）：`makeHell` 同一個 seed 依序試，挑提示數 ≤24 而且光靠唯一候選（`singlesSolve`）解不完的題，沒有提示（`hintsOf`），犯錯 ≤2 三星／3～4 兩星／其他一星（`hellStars`），解完 +50／40／30 能量（`HELL_REWARD`），三星記 total.hell3，之後「再來一盤」是練習題沒獎勵；換日盤面全收掉。**數字／頭像**切換（湘 12/10 改 C：盤面和鍵盤都維持數字，填滿一個 3×3 宮那宮翻成 cast[宮號] 的大頭像＋名字 `.sdk-box`；12/8 原本整盤換頭像太亂）：九位收藏的居民（`castOf` 好感高的先、同一人最多兩位；⟳ 換人 `reshuffleCast`；收集 9 位才能用），頭像模式解完盤上九位各 +3 好感（affection `GAIN.sudoku`，每位每天一次）；臉的裁切框 data/sudoku-faces.json（新居民上架後跑 `python3 tools/sudoku-faces.py`，沒算到用預設框）。**咕咕的謎題本**：第一冊 30 頁（提示數 44→24，`pageClues`），解完上一頁開下一頁，每頁各自存盤（正在玩的在 play.book，換頁時解到一半的收進 book.saved、回來接著玩含計時，目錄標「續玩／續」；湘 12/8 巡查抓到換頁會蓋掉進度），沒提示沒填錯 3 星／提示＋填錯 ≤2 兩星／其他 1 星，可重解刷星；每天第一次解完一頁 +15 能量（`BOOK_DAILY`）；星星 15／30／45／60／75／90 自動送化石 10／化石 20／50 能量／願望蛋／化石 30／稱號「咕咕的解題搭檔」（titles.js `special:sudoku-book`）。**數獨成就**（12/10，achievements.js 群組「數獨」，稱號歸陪伴）：第一格／10 題／50 題／困難 10 題／走進地獄／地獄三星 5 次／謎題本 30 頁都解過，隱藏：九人合照（頭像模式解完，total.face）／三分鐘的事（普通以上最快 ≤180 秒）／一格都沒錯（困難或地獄零失誤零提示，total.clean）。解完跳置中完成小卡 `#sudoku-done`（湘 12/8 選 A）：獎勵、星星、好感頭像，「看一下盤面」／「下一題」（每日跳同難度還沒解的題號，三題都解完開練習；謎題本翻下一頁） | sudoku.js（規則＋出題）、sudoku-ui.js（畫面）、css/sudoku.css、index.html `#sudoku-dialog`、入口 `#open-sudoku`、tests/sudoku.cjs | sudoku `{ date, level, q, face, cast[9], play:{easy1…hard3|hell|book:{seed, practice, page, g 81 字, n 筆記位元, mis, hint, sec, done, h 復原}}, paid:{date, levels}, book:{stars{頁:星}, got[星數門檻], day, saved{頁:盤面}}, total:{solved, easy, normal, hard, hell, hell3, face, clean, best} }`；affection[no].sudoku |
| 湘的委託／記憶檔案／約會碼 | 照片委託要接雲端；湘蓋章發獎 | commissions.js、missions.js、gifts.js | missions、memories、gifts |
| 全服信箱／兌換碼 | 領能量、蛋、化石、墨玉、星光糖 | gifts.js | gifts |
| 定位與天氣探索 | 探索附近、天氣蛋、縣市打卡 | geo.js、weather.js、travel.js | weather、travel |
| 蛋與孵化 | 選蛋、蛋架、培育、孵化、保底 | eggs.js、egg-view.js、hatch-fx.js、energy.js | egg、shelf、cradle、eggOffer、energy、hatched |
| 重複相遇 | 每次 +化石；星級 +1 到 ★5；★5 之後才給同稀有度的星光糖 | eggs.js（DUPLICATE_FOSSILS）、candy.js | dex[no].dup、fossils、candy、candyBuy |
| 化石交換所 | 換能量、指定居民、約會蛋（500，每週 2 顆，星期一換週）、開第二個研究欄位、買夜戰券（500，最多存 3 張） | fossils.js（`dateLeft`）、battle.js `buyNightTicket` | fossils、labSlots、dateBuy |
| 化石小舖 | 交換所分頁「換蛋｜糖罐｜小舖」：主題配色 200（可試穿）、小花束 10 化石送一位 +5 好感（每位每天 1 束，不吃首頁上限）、今日食材 3 種×5 份×4 化石（只賣解鎖章節）；島嶼不歸檔主題跟 sideOn、以龍之名跟 diceOn 一起開；12/5「🎲 骰命補給」（正式服 v2026.12.05c，`shop.js DICE_SHOP_OPEN`；《以龍之名》收起來後不賣）：冒險卷 60（週 5 張、不過期、免費的先用、那趟燒完不算補償）、幸運護符 40／命運羽毛 60（週各 3 個，放進下一趟背包、最多 3 個；羽毛在第八頁失敗會自動重擲） | shop.js、themes.js（shop: true）、affection.js（GAIN.gift）、dice.js（`DICE_SHOP`、`packSupply`） | shop.themes／day／bought、affection[no].gift、dice.extra／supply／shopBuy |
| 圖鑑 | 收藏、介紹、未收集時的神秘線索 | eggs.js、intros.js、bond-art.js | dex |
| 入住與好感 | 摸頭、點她、餵布丁（每位每天上限 15 點；這次互動剛好點滿就自動換一位今天還能加的小湘上首頁（Lv.5 滿級也算），存進入住安排，沒人可換就不動，12/4 app.js `rotateFullResidents`；入住安排有「滿了自動換人」開關，預設開，存 localStorage `siang-collector:auto-swap:v1`）、升好感、羈絆故事 | room.js、home-life.js、affection.js、bond-copy.js、extra-lines.js、resident-lines.js | affection |
| 三寶同住彩蛋 | 開發團隊三位都入住才會觸發 | devteam.js、devteam-lines.js | devteam |
| 出門 | 跑腿、在家幫忙、遠行帶回縣市蛋（每天一顆，先抽沒遇過的縣市；收齊後從全部縣市隨機）、叫回 | errands.js、errand-copy.js | errands |
| 廚房 | 用食材煮菜（12/6 起一次可煮多份：`maxCook` 看挑的食材裡最少的那種，`cook(state, ids, now, times)` 每份各扣 1、cooked／made 照份數加；只能煮 1 份時不出現份數選擇，app.js `renderKitchenQty`）、餵食、口味筆記、料理加成 | kitchen.js、kitchen-lines.js、taste-profiles.js、data/SIANG_KITCHEN_TASTE_PROFILES.json | kitchen |
| 主線討伐 | 組隊、派遣、收戰報、特訓（最多 10 級、每級 +8%，徽章 3/5/8/12/16/12/14/16/18/20，`TRAIN_COST`；湘 12/6 從 5 級開到 10 級）、連戰到天亮 | battle.js、team-ui.js、skills.js、team-bonds.js、battle-log.js、battle-theater.js | battle（夜戰券 `nightDay`＋`nightTix`） |
| 咕咕書架（EX-01，重刷星級 12/3 正式服） | 30 層書架往上爬；爬過的層點塔上那層就能回去重刷，每層記最高星（舊存檔沒紀錄的層算 1 星）；書架三星門檻 `SHELF.three`（目前 1.6，跟一般關卡一樣；湘 12/6 特訓開到 10 級後改回）；全部星星每滿 3 顆自動送獎勵（徽章＋能量，每 15 顆大獎：化石 10/15/20、願望蛋 ×3，90 顆稱號「咕咕認證・滿星讀者」） | gugu.js（`shelfFloor`／`floorStars`／`STAR_REWARDS`／`grantStarRewards`，開關 `GUGU_STARS_LIVE`）、app.js `renderGuguStarTower` | battle.gugu（`floor`、`dry`、`stars{層:星}`、`pick` 選的層、`got` 獎勵發到第幾顆） |
| 系列支線 | 常駐支線＋每週輪換支線（12/5 開放）；每週輪替順序 `side.js WEEKLY_ORDER`（湘 12/10：12/14 動物 → 12/21 天氣 → 12/28 摯友 → 1/4 日常，之後循環），排到的線還沒寫進 `SIDE_LINES` 那週就重播前面最近一條做好的（`weeklyNow().repeat`）；圖鑑／稱號櫃系列徽章 `titles.js BADGE_SERIES`＝縣市、動物、天氣、摯友、日常（節日 12/10 拿掉，日常沒圖前用圖示，有圖後加進 `BADGE_ART`）；線設 `testOnly: true`＝只有測試服看得到（`lineReady`／`shownLines`，測試服另有 `previewLines` 預覽區），湘說「上」拿掉才會照輪替日期開；天氣支線《偷走天空的人》（湘 12/10）支線機制「天候缺席」：關卡 `stage.sealed`＝那關被封存、不能出戰的居民（battle.js startBattle 擋、選隊格子灰階＋⛓排最前面），第一次打贏的劇場在 after 後面接「解除封存」卡（chapter-epilogue `unseal`）；天氣隱藏成就 5 個（皮寶劇本 V2，achievements.js `wea-*`，lineReady 時才有）靠 `state.side.feats`：wea-return／wea-relay-2～5／wea-forecast／wea-noweather／wea-date（side.js recordSideRun 打贏時記）；`foeArt: false`＝敵人圖還沒畫；系列糖持有數顯示在支線卡「通關獎勵」下方（我的○○糖 ×N＋本週重複掉落 n/15）；掉糖：每關首通 1（魔王 2）、每關每週首勝 1、其他重複打贏 25%／魔王 40%（全系列隊 +15%），重複掉落每條線每週上限 15（`side.js CANDY_WEEKLY_CAP`，湘 12/6 從 6 放寬），戰報那行也寫現在幾顆、去圖鑑餵（湘 12/6 選 A＋C，app.js `sideLineSection`、battle.js gains）；系列居民每位戰力 +20%（上限 60%）；打贏徽章 3 枚、王 5 枚，三位都是該線系列再 +2（`side.js SIDE_BADGES`，report.loot.fullSeries；湘 12/6～7）；同行獎勵（湘 12/5 選 A，`side.js HOME_FOSSIL`／`HOME_FOSSIL_LIVE`，12/5 正式服 v2026.12.05g）：打贏時隊上每位系列居民 +1 化石，經濟制裁減半，戰報顯示「🤝 ○○小湘同行」；劇情配樂：支線設 `music`（島嶼＝宣傳片那首 Moonlight Mambo，12/5），劇場工具列有 ♪ 開關（跟墨痕共用 theater-music.js，開關存 localStorage） | side.js、side-story.js、side-theater.js、theater-music.js（`TRACKS`）、assets/music/ | side |
| 異世活動 | 活動關卡、劇情、信物、墨玉閣、封存 | events.js、event-theater.js、event-mo-story.js、mo-ssr-fx.js | events、clock |
| 骰命之書（跑團副本，2026-12-01 正式開放） | 選三位同行者、擲骰過遭遇、E13 孵化小龍、收八頁命運書頁；遊俠「鷹眼偵查」之後岔路門上顯示遭遇名＋成功拿得到的線索／道具（`dice.lootOf`，這趟已有的劃掉，12/6 湘選 A） | dice.js（規則）、dice-data.js（文字）、dice-theater.js（劇場）、dice-ui.js（畫面）、css/dice.css；入口 `#open-dice`、畫面 `#dice-root`；稱號在 titles.js `special:dice-witness` | dice（`run` 進行中那一趟、`pages` 翻過的頁、`runs`、`hatched`、`hatchFix`（12/1 補發被當隨機蛋孵掉的小龍，只補一次）、`tix`（今天的冒險卷 day/used/fails/bonus，一天 3 張、三趟燒完補 1 張）、`extra`（小舖買的冒險卷，免費的用完才用，那趟 `run.paid` 不算補償）、`supply`（小舖買的護符／羽毛，出發時 `packSupply` 放進背包）、`shopBuy`（{week, tix, charm, feather} 這週買了幾個）、`unlucky`（稱號「不被骰子眷顧的人」）、`feats`（成就：n20 擲出 20、n1 擲出 1、bright 燭火未熄，12/1 起記）、`team`、`daily` 每日委託、`eggDay`（12/4：最後一次拿「每天第一趟必給骰命蛋」的台灣日期；新頁首翻那趟也算，不重複給）、`sides`／`hints` 支線進度與跨趟情報、內測資格 `beta`＝兌換碼獎勵 `{type:'beta',feature:'dice'}`，eggs.js 載入時讀它決定 DI 居民在不在） |
| 權衡之書《千金之重》（決策副本，測試服，湘 12/1） | 選三位顧問 → E02、04、05、06、09、11 → E12 最後一票 → E13 三十年後；每個事件分三步（qh-ui.js 畫面狀態 phase：know 情況卡 QH_BRIEFS → look 調查 → vote 方案＋數值箭頭，湘 12/1 選 A）、3 小時調查（顧問專屬調查）、簽署方案、五項數值、延遲後果（抵達時發生、旗標這時才寫入）、回音、來信；資金歸零 END02、股東歸零 END04（不送 UR）；抵達 E12 記 UR；收頁時發獎勵（終局第一次翻到化石 50＋權衡蛋，之後 20% 一顆；第一次走到最後一票送一定孵出 QH-001 的權衡蛋）。權衡系列 QH-001～008 只在測試服（sidePreview true），權衡蛋 `EGGS.qh` 混普通蛋池 30%／保底 10 | qh.js（規則）、qh-data.js（文字，皮寶 12/1 第一版）、qh-ui.js（畫面）、qh-theater.js（劇場，借尾聲劇場）、css/qh.css；入口 `#open-qh`（只有測試服 `qhOn`）、畫面 `#qh-root` | qh（`run` 進行中那一趟：team／step／at／meters／time／looked／known `E02:a-skill`／later／arrive／flags／mail／full 完整調查次數／end／ur／e13；`letters` 收過的信 `{E02A: 時間}`、`ends` 翻過的終局、`ur` 走到最後一票的時間、`urGift` UR 的蛋送過了、`runs`）；gifts.eggs `{egg:'qh'}` |
| 骰命之書 II《潮汐之下》（調查副本，測試服，湘 12/9 開工） | 選職業（六種，65/55/50，其他技能 20）→ 選三位同行居民（系列對應技能加一顆獎勵骰）→ 選調查檔（5 格，湘 12/10 從 3 格加）→ 一章一章玩：D100 檢定（普通／困難÷2／極難÷5、01 大成功、大失敗看技能 <50 為 96～100）、孤注一擲（疲勞 +10）、心神檢定、理智／生命／共振／疲勞四條；章末休息回復＋存進調查檔，同一格一路玩下去才算同一次調查。十章全開（`CHAPTERS`）；CH09 拒絕路線 R01～R04、CH10 END01～08 → HATCH 孵化（`hatchOf` 照 RULES 8-1，`HATCH` 對照深海居民）→ FIN；場景主線 id＝E／R／END＋數字；段落中間的「檢定：」直接擲、不能孤注；「N選M」的自由調查選滿就離開；每一步先用劇場演（湘 12/10 全部用演的，`feedStory` min 0；原本兩句以上居民台詞才演）（tide-theater.js `feedStory`，skin `tide-b` 霧化場景＋金框（重畫過的場景列進 tide-data `SCENE_CLEAR` 就用 `tide-b-clear` 不霧化；`SCENE_RES` 依共振換天氣：CH08 街道 054、麵包店 055 RES 0-29 雨／30-59 雨晴疊圖／60+ 晴；場景特效＝劇本「特效：」轉成場景 `fx`，tide-ui `fxHtml` 疊在場景圖上：002 第六座位 RES 30+、007 人影 RES 15+、013 魚群、014 巨大輪廓，其他編號沒圖就略過；解體版立繪＝NPCS `alt`（001／003／007；12/10 立繪全部改 -v4、解體版 -alt2：從原檔重新去背，舊 -v3／-alt 有殘白別再用），`npcArt(id, san)` 理智 ≤30 換圖、劇場 `feedStory({san})` 同步；`ghost: true`（伊芙琳）再疊錯位分身（`npcGhost`、chapter-epilogue 角色 `ghost`）；選同行居民依職業標籤篩（`teamCls`；同行居民用調查員六職業 tide-data `COMP_PROF`（第一卷職業→職業）＋`COMP_SKILLS`（每職業兩技能蓋滿 12 技能），跟玩家同職業的不能帶，湘 12/10；章末休息三位同行各說一句：tide-theater `compSay`／`compStory`（劇場 mw:comp）＋休息畫面 `.tide-comp`，台詞 js/tide-companions.js 由 `node tools/tide-companions.mjs` 從 dice-book-2/COMPANION_LINES.md 轉、別手改；封面八位 1926 裝 tide-data `COVER_1926`；前情提要 tide-data `RECAP`＋tide-theater `recapStory`，next／data-file 開章先演；ㄊㄧ隱藏彩蛋 js/tide-ti.js：港口老水手（CH01/06 港口 bg 005/034，10%）、旅館幽靈（章末 RES≥30，8%），調查檔 start＋章節算固定亂數、一份調查各一次，run.ti＋state.tide.seen.ti，調查筆記「編制外」，稱號 special:tide-on-duty「生死皆須出勤」（titles.js，沒拿到顯示？？？）；測試服 localStorage tide-ti-force=sailor,ghost 強制）；擲骰動畫 `spinRolls`（`fresh` render 標 is-pending，心神檢定沒撐住 `shock`）；配樂 theater-music TRACKS tide（書頁＋劇場一路播，劇本 `musicKeep` 關劇場不停）／tideSea（海底房間 060～065）／tideEnding（END／BAD／HATCH／FIN）／tideEnd（章末畫面），依場景選 tide-data `musicFor(bg, id)`；心神檢定音效 `playSfx('tideSanity')`；章末動畫 `playEnd`（第一次到 wait end 播，chap.end 逐句浮現，CH02 紅）；結局插圖 CG-MW-END01～08＝cg-mw-endNN.webp，轉檔 `BG_FILL` 指給結局場景），`noEnd` 演完直接回書頁；台詞是誰說的＝劇本 p.who，轉檔讀 dice-book-2/theater/CHNN-speakers.json；書頁上方「劇場開／關」存 localStorage） | tide.js（規則：流程堆疊 frames、hub 場景每個選項一次、地點、ask 問題組、條件看檢定前的值）、tide-data.js（職業、NPC、道具、場景圖對照 `SCENES`）、tide-ui.js（畫面）、tide-theater.js（劇場）、tide-chNN.js（劇本，**別手改**：`node tools/tide-script.mjs /mnt/project-files/dice-book-2/script 1 2` 從 md 轉）、css/tide.css；入口 `#open-tide`、首頁卡 app.js `homeTide`、首頁骰命鍵 `openDiceShelf` 選本（湘 12/10）（`tideOn`：測試服，或 2027-01-01 00:00 起正式服；tide.js `TIDE_OPEN_AT`＋`CH_DAY`：1/1 開 CH01～03、之後每天開一章到 1/8，`chapterOpen`／`openLabel`，湘 12/10 定）、畫面 `#tide-root`；圖 assets/storybooks/tide/ | tide（`run` 進行中那一章：ch／prof／team／stats／clues／items／flags／wait／feed、`files[5]` 調查檔（`ensureTide` 保留 ch 為 null 但還沒存檔的 run；封面「從前面的章節重新翻開」＝data-file＋data-from） {name, prof, team, start, saved, snaps{章:快照}}、`seen` 圖鑑 npcs／frags／docs、`runs`） |
| 頁邊茶肆 | 墨點、扶門、三寶紀念蛋（11/29 12:00 起才出現） | studio-jh.js | studioJh |
| 研究室 | 找線索、選兩位搭檔、調配倒數、領紀念蛋；完成的配方可以再調配（湘 12/7 選 A，天數照舊 `REPEAT_DAYS_MULT`＝1），再領的紀念蛋孵出來算重複遇見 ★+1、滿 ★5 給星光糖。研究筆記點已找到的配方會自動帶入兩位搭檔，「開始組合研究」直接調配（12/10，research.js `noteGo`，缺人／研究室滿／出門討伐中會寫原因）。最新一組配方：`koda-sofa`（No.136＋137 → SSR No.138 網購小湘，12/9） | lab.js（規則）、recipes.js（配方資料）、research.js（畫面）、research-notes.js | research、recipes（`done`、`runs` 完成次數）、lab、lab2（`days`、`repeat`）、labSlots |
| 成就／稱號 | 成就領獎；稱號櫃只能戴一個，戴著才有加成。首頁「書頁之間」旁顯示戴著的稱號（`#home-title`）；12/8 起稱號櫃底下亮著的系列徽章點一下可戴在首頁（`#home-badge`，稱號膠囊前 26px 小圓章，湘選 A；純裝飾無加成，再點一次拿下，支線沒開或徽章沒亮就不顯示） | achievements.js、titles.js（`wornBadge`／`wearBadge`）、app.js `renderPlayer`／`openTitleSheet` | achievements、title（`worn`、`badge` 戴著的系列 id、`got`、`buff`） |
| 完成時刻的回饋（12/6） | 新居民入圖鑑、拿到新稱號跳 A 解鎖小卡（要按）；成就達成、研究者升級蓋 B 書頁章（3.6 秒自己收、點了去看）。湘選的分配，不用紅點 | done-fx.js（`showDone`、有視窗開著就排隊）、css/done-fx.css、app.js `setupDoneFx` 那段（存檔後比對 dex／ownedTitles／等級，開遊戲記基準、一次多 >6 個或教學中不跳）、`renderAchievementBadge`（成就，沿用 achievements-notified 只提醒一次）；全遊戲待處理小圓圈 `.letter-badge`／`.dot` 也在 done-fx.css 改成細框同色（湘 12/6 選 A，蓋過淺色主題的紅底），新加的提示別再用紅底 | 不進存檔 |
| 紙條／劇場 | 紙條收藏、章節尾聲劇場、主線小劇場（12/8：第一～四章每關開打前＋打完後，Boss 只有開打前；第一次點進關卡自動播開打前、第一次通關收戰報後播打完後（把線索演出來）、關卡頁可重看，Boss 關卡頁打倒過還有「重看尾聲劇場／重看後日談」；開關 `MAIN_THEATER_LIVE`）、書靈咕咕 | letters.js、chapter-epilogue.js、main-story-theater.js（劇本，key `main:<關>:before/after`）、gugu*.js | letters（湘寄的紙條 mail[].gift 拆開才檢查，還不認得的居民等更新後再拆；mail[].giftScan＝重看過一次禮物；12/8 後台寄禮物：紙條 payload `rewards` 陣列存成 mail[].gifts，用禮物格子＋「收下禮物」領，mail[].rwScan＝新版重看過 rewards）；battle.story['main:<關>:before']＝看過主線小劇場開打前（第一次點進才自動播） |
| 本機存檔檔案（12/1） | 研究者手記 → 雲端與備份 →「本機存檔」：下載存檔、從檔案還原；手機裡有讀不懂而另存的舊存檔時，多出「下載舊存檔／試著救回／不要了」 | app.js（`backupData`、`applyBackup`、`giveFile`）、state.js（`unreadableSave`、`checkSaveText`） | 不進存檔；檔案格式跟雲端備份一樣 `{ app, v, at, keys }`，舊存檔在 localStorage `siang-collector:v1:unreadable` |
| 相遇紀念日（12/1） | 居民遇見滿 30／100／200／365／520／730／1000／1095 天和每滿一年那天，小恐龍在首頁講一句（開遊戲 6 秒後或閒聊時），不發獎勵 | anniversary.js、app.js `sayAnniversary` | anniv `{ no: 已經講過的天數 }` |
| 分享書頁（12/1） | 研究者手記 → 收藏 →「分享書頁」：入住的居民、圖鑑數、等級、稱號、相遇天數畫成 1080×1350 圖，分享或存圖；只在手機上畫 | share-card.js、app.js `openShare` | 無 |
| 每日相簿 | 主題拍照的縮圖；12/1 起縮圖放 IndexedDB 縮圖倉庫（key `album/日期/願望.jpg`），localStorage 只留清單；舊相簿開遊戲時自動搬 | app.js `saveAlbumPhoto`、`offloadAlbum`、thumbs.js | 不進存檔（localStorage `siang-collector:daily-album:v1`） |
| 徐汀云生日（12/3～12/7） | 首頁生日紙條卡播《四個汀云的生日會》；生日信（附 100 化石）；四個汀云孵化 ×2；餵汀云焦糖＋布丁料理好感 +10（每位每天一次）；12/3 登入送稱號「第一百零一個問題」；化石小舖主題「汀云的筆記本」（tingyun，淺色）。先只開測試服：`XU_BDAY_LIVE`、shop.js `TINGYUN_OPEN` | xu-birthday.js、xu-birthday-theater.js、app.js `homeXuBday`／`checkXuBirthday` | xuBday `{ title }`、letters.mail `bday-xu-2026`、affection[no].bday |
| ㄊㄧ生日特別篇《本日壽星，依法不得上班》（12/16～12/19） | 首頁公文卡進「頁間居民幸福管理局」審公文：16 件（每天開 4 件，測試服全開），核准／退件／補件改四數值（效率／焦慮／幸福／默契），每件同時顯示正式回覆＋💭內心小劇場；焦慮 100 立刻 END04；BOSS 默契 ≥ 80 多「交給小湘」→ TRUE END（續約申請書＋永久核准＋片尾）；其他依退件／補件次數、幸福值判 END01～05；可重新收文再審。PD-001～010 隱藏收藏小卡。每個結局第一次達成送 50 化石（`ENDING_FOSSILS`，湘 12/7 選 A）。結局送生日限定居民（`REWARD_NOS`：任一結局 130、三種結局 131、TRUE END 132、PD 十張 133，不進蛋池）。12/16 登入送稱號「本日壽星」；活動期間打開遊戲收到小湘的紙條介紹活動（`LETTER`，附 100 化石）。化石小舖主題「幸福管理局」（bureau，湘選 C 墨綠深色＋首頁「核准」印章，200 化石，12/16 起上架、之後保留）。先只開測試服：`TI_BDAY_LIVE` | ti-birthday.js（規則＋文案）、ti-bureau.js（畫面）、css/ti-bureau.css、主視覺 assets/events/ti/keyart.webp（首頁卡整張＋開場）、app.js `homeTiBday`／`checkTiBirthday` | tiBday `{ run:{i,s,cnt,siang,end}, endings, pd, runs, gifted, title }` |
| 新手引導 | 初次相遇五步帶路；功能逐步解鎖（出門／轉盤／討伐／檔案館，只算自己孵到的居民，dex 有 `from` 的活動送卡不算）；每個功能第一次打開的小恐龍解說（只一次）；手記「玩法指南」列出各功能怎麼玩。12/1 補上廚房、羈絆與插畫圖鑑（`follows: 'battle'` 跟討伐一起出現）、研究室、化石交換所、稱號櫃、骰命之書（`when: 'dice'` 開放才列）、問題反饋 | tutorial.js、guide.js（`FEATURES`，新系統上線要補一筆）、ui-icons.js | tutorial、guide |

畫面怎麼串起來都在 app.js（約 5,500 行），找某個畫面先搜它的 id。

## 3. 底層（每次改都可能碰到）

- **存檔**：存在本機 localStorage `siang-collector:v1`（state.js）。寫入一律用 `updateState(s => …)`，它有跨分頁的鎖，避免同一份獎勵被領兩次。舊存檔靠 `hydrateProgression` 和各系統的 `ensureXxx(state)` 補齊欄位，**新增欄位時一定要想好舊存檔沒有這欄會怎樣**。12/1 起 `hydrateProgression` 裡每個 `ensureXxx` 各自包起來（出錯只記在 `hydrateErrors`、其他系統照常）；JSON 本身壞掉才算讀不懂，補齊整個出錯時另存到 `:unreadable` 並且這次不寫回。鎖等超過 4 秒就不等（iPhone 凍住的背景分頁可能握著鎖不放）；存檔讀不進來又另存不了備份時，這次開遊戲都不會寫回 `siang-collector:v1`（12/1）。12/8 起：①要寫入圖鑑是空的存檔、或這次開遊戲 getItem 出錯根本沒讀到時，手機裡那份還有居民就不准蓋（`blankOverwrite`，進入保護模式）；②每次存檔另寫一份到 IndexedDB `siang-save-mirror`（js/save-mirror.js），開遊戲發現主存檔不見或圖鑑比它少就自動救回（被換掉的另存 `:replaced`）。玩家自己從雲端／檔案還原時 `applyBackup` 留 `siang-collector:mirror-reset`：有記號就不救、第二份跟著換，等第二份寫好才清記號（12/8 晚巡查修正）。測試服和自動化測試不啟用（測試用 `__SIANG_MIRROR_TEST__`）。
- **編號**：居民的存檔 key 一旦上線就不換，改顯示名稱或換系列都不能動它（已經是數字 key、後來歸到異世的居民，用 `label` 顯示就好）。No.100 是一萬天小湘（11/29 上線，原本保留給特殊小湘的號碼），新居民不能用。`CHARACTERS` 是照編號排的 Proxy；其他用編號當 key 的物件（蛋池、`state.dex`）列舉時要自己排序。
- **世界與口吻**（11/28）：圖鑑第一層「創始｜原典｜異世」來自 eggs.js `WORLDS[].realm`＋`REALMS`；原典・棲川市（`ch`，CH-001～）是棲川往昔的小朋友，異世・墨痕江湖（`mo`）。不是創始的居民都用 world-voice.js 說話（`isMoVoice`），`voiceOf` 分江湖 `mo`／小朋友 `ch`。原典・貓貓系列（湘 12/3，series `cats`，CH-011～018 全員 R，12/3 正式服）是棲川市長大以後的大家＋各自的貓：`voiceOf` 回 `cat`（首頁閒聊 CAT_CHATS／跟小湘 catcross／跟小朋友 catch、推播 CAT_PUSH、出門 MO_SERIES_REPORTS.cats），圖鑑居民檔案顯示「職業／身邊的貓」（CHARACTER_TABLE 的 `cat` 欄）；R 照慣例進普通蛋 5／暗號蛋 8（eggs.js 依 series 加池）。原典・城市漫遊系列（湘 12/7，series `urban`，CH-020～028）是棲川市的大家×微縮交通工具：`voiceOf` 回 `urban`（首頁閒聊 URBAN_CHATS／跟小湘 urbancross、推播 URBAN_PUSH、出門 MO_SERIES_REPORTS.urban），圖鑑居民檔案顯示「職業／交通工具」（`ride`＝`worldRole`）；CH-020～027 進普通＋暗號蛋（R 5／8、SR 2／4，SR 自動進星光蛋），CH-028 有妳的方向是 SSR 雙人卡，只從研究室配方 `urban-together`（CH-020＋CH-027，3 天，`secret`）來，跟 MO-012 一樣不參加首頁閒聊。男生居民在 CHARACTER_TABLE 寫 `he: true`，介面用 `pronoun(no)` 說「他」。
- **圖鑑異世大類**（湘 12/8 選 A，不要細分頁）：異世第二層是 eggs.js `DEX_GROUPS` 的大類方格（一排放得下不用滑）：特殊活動（墨痕江湖 `mo`、本日壽星＝No.130～133 用 `nos` 收進來、冬日奇譚 `nl`）、骰命之書（以龍之名 `di`，之後 COC 加在這）、權衡之書（千金之重 `qh`）、系列收藏（十二生肖 `sx`）。點大類就列這一類全部，分本靠「依系列」（用 `nos` 收進來的本用本名當小標）。`dexBookOf`／`dexKeyOf`／`dexGroups()`；130～133 因此不算在創始的數量裡，編號照樣顯示 No.130。localStorage `dex-world:v1` 存 `all:<大類 id>`，舊的 `mo` 等自動換成它的大類。沒寫進 DEX_GROUPS 的異世世界會自己開一格。
- **十二生肖**（湘 12/7，正式服 v2026.12.07zn）：異世・十二生肖（world `sx`，series `zodiac`）。編號照生肖順序 SX-001～012：001 銀鼠・小蝰（R）、002 玄牛・杜今朝、003 白虎・ㄅㄅ、004 月兔・小湘（R，`siang: true`＝小湘本人，`isMoVoice` 排除、照小湘口吻）、005 墨龍・聞止水、006 銀蝰・小蝰、007 逐風・游未遲、008 玉羊・林晏洄、009 靈猴・簡牧陽、010 銀羽・徐汀云、011 迎福・簡牧陽（R）、012 瑞豚・程不言；沒標的都 SR；SX-013 納祥・ㄊㄧ（卯貓，越南生肖，SSR 普通 0.6／暗號 1.5，湘 12/8）。小蝰 origin `kuikui`。蛋池 SR 普通 2／暗號 4、R 5／8（eggs.js 依 series 加池，SR 自動進星光蛋）。圖鑑居民檔案最後一格「生肖」＝`worldRole`（例：丑牛｜厚土承歲）；介紹（INTROS）是湘寫的那段。`voiceOf` 回 `sx`（首頁閒聊 SX_CHATS／跟小湘 sxcross、推播 SX_PUSH、出門 MO_SERIES_REPORTS.zodiac）。老鼠／兔兔／狗狗小湘留在動物系列（湘 12/7）。文案 docs/SX_ZODIAC.md。
- **冬日限定居民**（湘 12/7，測試服）：異世・冬日奇譚（world `nl`，series `noel`，NL-001～017（011～017 是 NPC，R，`npc: true`，雪人／薑餅人／橘貓用 `pron` 改代名詞），全部 `sidePreview: true`）。`voiceOf` 回 `nl`（首頁閒聊 NOEL_CHATS／跟小湘 nlcross、推播 NOEL_PUSH、出門 MO_SERIES_REPORTS.noel）。NL-001～009 只從冬日蛋 `EGGS.nl` 出（冬日小舖 80 星火；活動居民 30%／保底 10；SSR 1、SR 2、R 3、UR NL-009 0.8）。NL-010 逃跑的聖誕老人不進蛋：js/nl-runaway.js，活動討伐＋小舖期間每 30 秒有機會從畫面跑過（兩次至少隔 20 分鐘，測試服 90 秒），點到三次寄一顆 keepsake 蛋；存檔 events.nl.runaway `{ caught, lastAt, doneAt }`。文案 docs/SIANG_NL_WINTER.md。
- **潮汐之下系列**（湘 12/10，Beneath the Tide）：異世・潮汐之下（world `mw`，series `tide`，圖鑑在「骰命之書」大類的《潮汐之下》）。封面八位穿 1926 年裝 MW-016～023（MW-001～015 是劇本 NPC／深海居民）：016 霧中旅人・小湘、017 海岸花信・林晏洄、019 歸途引路人・杜今朝、022 微光機巧師・簡牧陽＝SR；018 潮刻紀錄者・程不言、020 霧海攝影師・聞止水、021 雨巷過客・游未遲、023 深霧研讀者・徐汀云＝SSR。`sidePreview: TIDE_OPEN`（eggs.js，＝tide.js `TIDE_OPEN_AT` 2027-01-01 00:00），之前只有測試服；開放起進普通蛋＋暗號蛋（SR 2／4、SSR 0.6／1.5，SR 以上自動進星光蛋）；潮汐蛋 EGGS.tide（湘 12/10，圖沿用骰命蛋、assets/eggs/tide 是複製的；池子這八位 SSR 1／SR 2，合計 30%＋70% 普通蛋池、第 10 顆保底）：讀完一章送：每天第一章必給、之後每章 40%（tide.js `chapterEgg`／`CHAPTER_EGG`，state.tide.eggDay 台灣日期，湘 12/10），放 gifts.eggs，app.js `GIFT_EGGS` 有 tide。dice-data `COVER` 的 nos 也收了這八位（《潮汐之下》同行用他們的職業和 1926 立繪）。`voiceOf` 回 `mw`（首頁閒聊 MW_CHATS／跟小湘 mwcross、推播 MW_PUSH、出門 MO_SERIES_REPORTS.tide）；指定兩位都在首頁時的小對話 world-voice `PAIR_CHATS`（home-life `chatPick` 12% 機率，`startChats` 一句接一句演）；首頁點居民台詞 resident-lines.js。集齊八位得稱號「返程人數未定」（titles.js `TIDE_SET_TITLE`，`special:tide-passengers`）。文案 docs/MW_TIDE_1926.md。
- **潮汐之下・深海居民與ㄊㄧ**（湘 12/10）：同世界 `mw`、series `tide`，全部 `sidePreview: TIDE_OPEN`、`special: true`（eggs.js 潮汐蛋池那圈跳過 special，**不進任何蛋池**）。取得（湘 12/10）：遇到ㄊㄧ送那一位的專屬潮汐蛋（tide.js `tiEgg`，run.tiEgg 一份調查一位一次）；結局孵化送那一型深海居民的專屬潮汐蛋，每天第一次（`hatchEgg`，state.tide.hatchDay）。MW-010～015 深海居民（SSR，`pron: '牠'`，對應 tide-data.js `HATCH` 六傾向：聆夢／拾光／潮歌／擬態／守眠／星淵種）；MW-024 港口老水手・ㄊㄧ、MW-025 旅館幽靈・ㄊㄧ（SSR，tide-ti.js `TI` 彩蛋）；MW-026 萬象歸檔者・ㄊㄧ（UR）＝研究室配方 recipes.js `tide-archivist`（024＋025，3 天，secret）。稱號「深淵不受理急件」titles.js `TIDE_ARCHIVIST_TITLE`（`special:tide-abyss-closed`，擁有 MW-026；沒拿到顯示「？？？」）。首頁：深海居民閒聊先開口用 world-voice `MW_DEEP_*`（home-life `chatPick` kind `deep`／`deepcross`）；MW-026 深夜彩蛋 world-voice `archivistNight`（22:00～04:59、每次閒聊 3%，他一個人也會播；「十五年」那段要有創始小湘、「請假」那段要有別的居民），home-life `startChats` 先擲它；024×025 雙人小對話在 `PAIR_CHATS`。圖鑑取得說明 app.js。文案 docs/MW_TIDE_HATCH_TI.md。
- **贊助限定居民**（湘 12/10）：No.140 幕後金主・ㄊㄧ（UR，series `devteam`）寫 `sponsor: true`：不進任何蛋池；沒有的人圖鑑看不到這格、也不算進圖鑑總數（eggs.js `dexVisible`，app.js `dexMembers`／完成時刻小卡用）。贊助系統上線前由湘從後台寄「指定居民」，gifts.js `SPONSOR_NOS` 會把它變成 keepsake 紀念蛋（from `sponsor:140`）。稱號「不願具名的最大贊助商」（titles.js `SPONSOR_TITLE`，`special:sponsor`）擁有才出現，戴著沒有加成。
- **潮汐之下・霧汐鎮 NPC R 卡**（湘 12/10「r卡文案給你寫」，德寶寫）：同世界 `mw`、series `tide`，MW-001～008 對應 tide-data.js `NPCS` 八位（001 夜診醫師・艾德蒙、002 霧汐鎮長・維克多、003 六席女主人・伊芙琳、004 靜默神父・馬修、005 不眠守燈人・塞繆爾、006 潮間研究員・比阿特麗斯、007 灰鷗老闆娘・艾莉絲、008 拾貝少年・奧利弗），全部 R、`sidePreview: TIDE_OPEN`，**不是** special：開放起進普通蛋 5／暗號蛋 8（eggs.js tide 那圈照稀有度加，R 不進星光蛋），潮汐蛋 `EGGS.tide.pool` 各 3 份。MW-009（觀察紀錄）沒有卡。立繪 assets/characters/mw-00N-<名字>-r.webp（從 art/original 的 NPC 原圖用 cutout-1926.py 重新去背，storybooks 的 v3 有白底殘留）。雙人小對話 `PAIR_CHATS` 加了艾莉絲×奧利弗、維克多×伊芙琳。文案 docs/MW_TIDE_NPC_R.md。
- **蛋池權重**（eggs.js `rollFor`）：基本權重 → 天氣／深夜／生日等 boosts → 限定居民 `limitedBoost`（12/4 湘選 A+：角色寫 `limitedBoost: N`，限時卡池期間**還沒有這位**的人 ×N，已經有的人不變，墨痕蛋等混池不套；`LIMITED_BOOST_LIVE`（12/4 已開正式服）；第一位是 CH-019 生日卡 ×3）→ 新面孔 ×2 → 保底。機率表（app.js `openEggOdds`）的「你現在」要跟著算。
- **快取規則**（12/1）：`vendor/` 底下（臉部追蹤模型和 wasm）和 assets 的 mp4 也算素材，換版不清；升級 vendor 套件要換資料夾名稱。sw.js 和 boot-guard.js 的 `isAsset` 要一起改。
- **換版**：sw.js 採快取優先，打開遊戲只用 HEAD 檢查 changelog.json 判斷有沒有新版，所以**每次推送都要在 changelog.json 最上面加一筆**。只有測試服看得到的更新加上 `"test": true`。程式檔換版後第一次抓會加 `?v=版本記號`，避開 CDN 舊檔。
- **開機守門員／載入畫面**（12/1）：index.html 的 `#boot-loader` 蓋住首頁，app.js 在 `renderAll()` 後呼叫 `__siangBootDone()` 才收起。js/boot-guard.js 抓到程式檔載不到或開機出錯，會清程式快取（不碰存檔與圖片）自動重開一次，還不行就顯示錯誤＋「重新載入」。**app.js 頂層新增的程式出錯會讓遊戲停在載入畫面**，開場結算要用 `bootStep` 包起來。
- **測試服**：網址加 `?test`（test-boot.js、test-server.js），存檔跟正式服分開，第一次打開會拿到一份全滿的存檔。
- **後台**：server/worker.js（Cloudflare Worker＋D1）負責雲端備份（要邀請碼）、回家和討伐的手機通知（push.js、push-timers.js）、全服信箱、審核室和營運看板（review.js、ops.js、ops-ui.js、cloud.js）。營運分頁另有「玩家」名冊→個人頁（player-ops.js、player-ops-ui.js，湘 12/1 選 A）：進度讀玩家的 `backups/latest.json`，上線日讀 D1 `player_days`（只記邀請碼玩家編號＋台灣日期，留 60 天，GET /admin/player-days 審核員才讀得到）；沒邀請碼的玩家看不到個人。禮物格子統一（湘 12/8 選「全部統一」）：出題寄紙條、全服信、兌換碼、個人頁都用 js/gift-form.js `createGiftForm`（能量／化石／討伐徽章／墨玉／星光糖＋六種蛋＋指定居民＋骰命內測，一次最多 8 樣；紙條只附一樣時同時寫 `reward` 給舊版）。個人頁「✉️ 寄紙條／禮物」（原「寄紙條」「🎁 寄禮物」合一，湘 12/8）：能量／化石／討伐徽章自己填數量（快速 +N 按鈕，按兩次才寄），12/8 再加蛋（願望／天氣／暗號／約會／星光／墨痕各填顆數＋指定居民暗號蛋，一張最多 8 樣），用湘的印章蓋成附 `rewards` 的紙條寫進那位玩家的 `letters/`，不用改 Worker；獎勵型別 `badges`＝討伐徽章（gifts.js，加到 state.battle.badges），全服信／兌換碼表單也能送。邀請碼和 token 只存在玩家自己的裝置上。沒有邀請碼的玩家寄委託照片或「問題反饋」（原寄照片給湘，回報問題／分享生活）時，遊戲跟後台拿一組訪客碼 GUEST-…（localStorage `siang-collector:guest:v1`，不進存檔），只能寄照片、看湘的回覆；用訪客碼寄的委託／記憶記 `guest: true`。給所有人的委託放 `shared/missions/`（公開 GET /missions）。
- **可信時間**：活動和支線開關看伺服器時間（events.js `eventNow`、side.js `sideNowMs`），不看手機時間。

## 4. 湘定好的規則（不能改，除非湘明說要改）

- 成長願望和研究者等級的章節目標不要動。
- 副架可以直接放新的普通蛋，這是設計，不是漏洞。
- 墨痕蛋的新面孔 ×2 不改。
- 外出合照不加口紅。
- 「探索附近」不做手動選縣市，免得縣市蛋可以作弊。
- 視覺改動先給 2～3 種樣式的手機截圖（360–430px）讓湘挑。
- 成就的圖鑑門檻不能超過正式服拿得到的居民數（大約 115 位）。

## 5. 改一處時，沿哪條線看

| 改動 | 連帶影響（先查這些檔案） | 最小驗收 |
|---|---|---|
| 上新角色 | 照 NEW_RESIDENT.md 的 12 個檔填；原典／異世居民還要填 world-voice.js（tests/residents-all.mjs 沒填會擋）；男生加 `he: true` | 還沒收集時不劇透；照指定方式拿得到；孵化後圖鑑和至少一個互動頁的圖文正確；異世居民不要寫成小湘的口吻 |
| 改取得方式或系列 | eggs.js 的蛋池、`JOIN_WHEN_OWNED`、星光蛋；fossils.js 的指定居民；achievements.js；recipes.js；換系列還要查 battle.js 的系列加成、剋制和篩選 | 新玩家拿得到；舊玩家的收藏、好感、隊伍都還對得上；角色沒有混進別的蛋池 |
| 開活動 | events.js 的 `EVENT_DEFS`（排程、章節、關卡、商店、代幣）→ event-theater.js → gifts.js（墨玉）→ ops.js 的 `timeline` | 用測試存檔走開放前、開放當下、討伐結束、商店結束四個時間點；舊紀錄都還在；獎勵只能領一次；剩下的代幣換成能量（`settleLeftovers`）；開跑前要放宣傳片：EVENT_DEFS 加 `pv:{ src, poster }`（影片壓小放 assets/video、.gitignore 加白名單），首頁預告卡就變「▶ 看預告」、點了播（app.js `openPvDialog`，跟支線預告共用 `#side-pv`；冬日奇譚 12/10） |
| 開支線 | side.js 的 `SIDE_LINES`、`WEEKLY_ORDER`、`SIDE_OPEN_AT` → side-story.js → titles.js 的支線稱號 | 跟活動進度分開存；每週一換線之後進度還在 |
| 改骰命之書 | 改字只動 dice-data.js；路線、燭火、獎勵在 dice.js；封面台詞誰會說看 dice.js `coverPresent`；開放時間 `DICE_OPEN_AT`（測試服、`state.dice.beta` 不受限）；DI 居民的 `sidePreview` 是 eggs.js `DICE_OPEN`（跟 `DICE_OPEN_AT` 同一個時間）；日期型 `sidePreview` 載入時藏起來的居民記在 eggs.js `timedHidden`，時間到 app.js `tickOpened` 自動重整、孵專屬蛋時遇到還藏著的居民會重整不會當隨機蛋；支線 NPC 在 `SIDES`（搭話 `chatDc`／`chatNo`）；只有選項 `hit: true` 要打好幾下 | `node tests/dice-rules.mjs`（80 條路線每頁都翻得到）、`tests/dice-book.cjs`（手機走一趟）；擲骰先存檔，重開不能重擲 |
| 改權衡之書 | 改字只動 qh-data.js（事件格式寫在檔案開頭：look 調查、by 顧問、reveal 看見後果、unlock／need 解鎖方案、later 延遲後果、letter 來信）；規則在 qh.js；企劃 /mnt/project-files/weight-of-power/DESIGN.md | `node tests/qh-rules.mjs`、`tests/qh-book.cjs` |
| 改潮汐之下 | 劇本改 /mnt/project-files/dice-book-2/script/CHNN.md 再跑 tools/tide-script.mjs 轉檔（會檢查每個前往目標存在）；規則在 tide.js；規格 dice-book-2/RULES.md；台詞說話人改 dice-book-2/theater/CHNN-speakers.json（`node tools/tide-lines.mjs` 重抽台詞清單）；新章節加進 tide-data.js `CHAPTERS`、場景圖加進 `SCENES` | `node tests/tide-rules.mjs`（CH01～10 連著 3000 趟走完（碎片、童謠完整、結局、孵化分布）、列出主線線索沒拿滿的、主線線索都拿得到）、`tests/tide-book.cjs`（手機走 CH01 存檔進 CH02） |
| 加配方 | recipes.js 加一筆（`secret` 兩位都收集到才出現；`bond` 好感門檻）→ 兩位居民的取得方式 → lab.js 的忙碌狀態和倒數 → 領蛋 → 孵化 | 缺角色不能開始；調配中的兩位不在首頁、不能出門或討伐；每次調配時間到只領一顆（完成後可以再調配，配方角色靠這個升星）；換頁或重開不會重發；任一位是限時取得時，活動結束後要有交代 |
| 改獎勵、成本或資源規則 | 掉落 → 背包 → 兌換 → 成就 → 數字顯示 → 存檔。能量、化石、星光糖、食材、墨玉各有自己的來源和用途 | 對照戰報、背包和成就上的數字；測剛好夠、差 1、已經領過、重開、重複操作 |
| 改討伐數值 | battle.js（`SPEED_CAP` 25%：技能、羈絆、料理共用這個上限，剋制另外算）、skills.js、team-bonds.js、kitchen.js 的 `teamFood`；新增或改「跟關卡有關」的加成（剋制、支線主場／將軍技能破解、活動信物、代幣）要同步 battle.js 的 `stageBoosts`（選隊排序和格子上的加成小牌） | 戰報上的時間和加成有算對；不要只剩一種最佳隊伍 |
| 加新系統／新入口 | guide.js `FEATURES` 加一筆解說（icon 加到 ui-icons.js）→ app.js 打開那個畫面時 `showTip(id, host)` → 要不要跟著別的功能解鎖（`follows`）、限時的用 `when` → index.html 初次相遇指南「之後，還有好多相遇」 | `tests/guide.cjs`：指南列得到、第一次打開有解說、只出現一次 |
| 只改台詞或立繪 | 角色出現的每個畫面，以及共用同一份圖文的地方 | 手機上看一次；確認還沒解鎖的畫面沒有提早露出。沒動到規則就不用重測整個蛋池 |

## 6. 實例：墨痕江湖的頁邊茶肆

茶肆把三條玩法串在一起（studio-jh.js，11/29 12:00 下卷開放後才出現）：

1. **MO-009 江湖百曉・皮寶**：活動畫面藏了 5 滴墨點（`INKS`，其中一滴在 MO-06 的關卡卡片上），全部點到就送紀念蛋。
2. **MO-010 千機巧匠・德寶**：在 3 個不同的日子各扶一次茶肆的門（看伺服器日期），再打贏 MO-05 破廟，就送紀念蛋。
3. **MO-011 頁邊教主・湘寶**：把皮寶和德寶放進研究室調配 2 天（recipes.js 的 `margin-chief`，`secret`）。

所以移動墨點、改破廟的通關條件，或是提早收起茶肆，都可能讓玩家做不到最後的配方。只改茶肆的台詞就不用動研究室。

**寫活動稿時要先講清楚**：活動結束時，下面四種玩家各會怎樣——已經收藏到居民的、領了蛋還沒孵的、配方調配中還沒領的、還沒拿齊材料的。前三種一定要保留進度；最後一種由湘決定：維持限時、等復刻，還是另外開常駐入口，不能偷偷改規則。

## 7. 測試與推送

- 檢查「每位居民都有○○」的測試，第一行 `import './_full-roster.mjs';` 拿完整名單（含還沒開放的），不然會隨日期一下過一下不過。活動期間會自動跳出來的卡（例如紅絲帶小湘）要在自動化測試時跳過（`navigator.webdriver`，自己的測試再打開 `window.__testXxx`）。
- 測試共用同一個本機後台（8787）：會寄全服信的測試（broadcast-giftcode）跟別的測試同時跑，別的測試會被全服信小卡擋住，要分開跑。
- 測試在 tests/：`.cjs` 用 Chromium（`CHROMIUM_PATH=/opt/pw-browsers/chromium`），`.mjs` 直接用 node 跑。跑完要 `git checkout docs/review`。
- main 上已知本來就會失敗或偶爾不穩的測試，以專案記憶裡的清單為準，不要因為它們擋住推送。
- 推送前先 rebase origin/main；作者署名「德寶 (Claude)」；changelog 用寫給玩家看的口吻。
- 營運看板「這版要驗」放這次的關鍵流程，等玩家版真的換成新版再複驗。主分支修好了，不代表玩家版已經驗完。

## 8. 怎麼維護這份地圖

1. **湘定玩法**：每次交件多寫一行：改了什麼｜玩家從哪裡進來｜會得到或失去什麼｜活動結束後怎麼處理。不用寫檔名。
2. **德寶接程式**：有新系統、新的存檔欄位或新規則時，同一次推送裡一起更新第 2～5 節。
3. **皮寶複驗**：用新存檔和舊的測試存檔各走一次受影響的路線。
