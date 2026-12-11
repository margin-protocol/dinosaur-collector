# 主線第五章《沒有下班的國度》（湘 12/11 企劃）

狀態：正式服 2026-12-11 14:00 開放（`js/battle.js` CHAPTERS 第五章 `openAt`、eggs.js 142 `sidePreview` 同一時間）。湘 12/11 圖到齊後說「直接上正式服」。
上正式服時：`openAt` 填時間（例 `'2026-12-26T12:00:00+08:00'`），eggs.js No.142 `sidePreview` 改成同一個時間字串，changelog 寫正式服公告。

## 關卡與敵人技能

| 關 | id | 敵人 | 戰力 | 剋制 | 技能（side.js SKILL_INFO） | 破解 |
|---|---|---|---|---|---|---|
| 5-1 | honey-contract | 蜜語契約獸 | 165 | 摯友、日常 | family：全隊 −10%、時間 +25%、好感 <Lv.3 −30% | 隊上有好感 Lv.5 |
| 5-2 | dusk-chameleon | 朝暮變色龍 | 175 | 紀念、天氣 | flipflop：剋制不算、戰力最高一位減半、全隊 −10% | 律師／檢察官／法官ㄊㄧ或程不言 |
| 5-3 | audit-owl | 千目稽核官 | 185 | 節日、動物 | audit：N/R −30%、全隊 −10%、料理稱號信物技能都不算 | 相遇滿 30 天的居民 |
| 5-4 | wage-devourer | 吞薪巨獸 | 200 | 縣市、摯友 | wage：全隊 −15%、料理不算、能量化石減半 | 三位同系列 |
| 5-B | tower-lord | 永勤之主・無責者 | 215 | 日常、節日 | tower 四個效果各自破解：剋制不算／−15%／最強非 Lv.5 一位不算／羈絆不算 | 同上四種 |

湘原稿的「降防、追加攻擊、反擊、吸收傷害、轉嫁傷害、召喚物」討伐系統沒有回合，換成上面這些能算的效果；技能名照原稿。

## 信物、居民、成就
- 每關第一次打贏拿一件（`WORKDAY_KEEPSAKES`，存 `state.battle.keepsakes`），五件收齊送 No.142 準時下班・小湘紀念蛋（不進蛋池）。
- 擁有 142 得稱號「時間的所有者」（titles.js `CLOCKOUT_TITLE`）。
- 隱藏成就 `workday-5`「本公司沒有勞資爭議」：五關都打贏過；說明「因為提出爭議的人都已經離職了。」
- 第五章沒有新食材，掉落沿用布丁粉／牛奶／蜜紅豆／月光露（kitchen.js `CHAPTER_REUSE`）。

## 劇場
- 每關開打前／打完後：js/main-story-theater.js（湘原稿拆成對白，德寶只補接話）。打完後最後一張是「📜 信物 n / 5」。
- 終章《今天到這裡就好》：js/chapter-epilogue.js `EPILOGUES['tower-lord']`，照湘原稿；研究者的台詞用旁白帶。
- 原稿裡的金句式結語只留在信物說明（`note`）和終章最後一句，沒有再加新的。

## 要湘畫的圖（還沒到；沒圖時敵人顯示 emoji、劇場沒有背景）
| 圖 | 規格 | 放哪 |
|---|---|---|
| 戰鬥背景：永勤之國（永遠亮燈的城市、中央高塔） | 1200×900 | assets/scene/ch5-workday-battle.webp（放好後在 CHAPTERS 第五章加 `scene`） |
| 蜜語契約獸 | 1024² 透明 | assets/enemies/chapter-05/ch5-01-honey-contract.webp |
| 朝暮變色龍 | 1024² 透明 | assets/enemies/chapter-05/ch5-02-dusk-chameleon.webp |
| 千目稽核官 | 1024² 透明 | assets/enemies/chapter-05/ch5-03-audit-owl.webp |
| 吞薪巨獸 | 1024² 透明 | assets/enemies/chapter-05/ch5-04-wage-devourer.webp |
| 永勤之主・無責者 | 1024² 透明 | assets/enemies/chapter-05/ch5-boss-tower-lord.webp |
| 劇場：高塔頂端（大椅子、名冊） | 1122×1402 | assets/storybooks/chapter-five/tower-top.webp |
| 劇場：停下來的安靜街道 | 1122×1402 | assets/storybooks/chapter-five/quiet-street.webp |
| 劇場：城門外第一次黃昏 | 1122×1402 | assets/storybooks/chapter-five/first-dusk.webp |
| 五件信物 | 512² 透明 | assets/keepsakes/chapter-05/ws-contract／ws-note／ws-record／ws-pay／ws-name.webp（到了再接進信物卡） |
| No.142 準時下班・小湘 | 1024² 透明、腳 y=940 | assets/characters/siang-142-clock-out.webp |
