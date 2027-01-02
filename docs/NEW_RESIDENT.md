# 新居民上架流程（湘 2026-11-25 選 A）

湘丟立繪＋文案（通常是皮寶的稿子）→ 德寶照這份做 → 湘看手機截圖說 OK → 推上去，那個週五自己開。
湘只要做三件事：**丟素材、回一張選項卡、看截圖**。其他都是德寶的事。

**每週五上新**（湘 12/23 選週五）：週一換支線、週五來新居民和活動，玩家一週有兩個回來的理由。
- 平常做好、湘說 OK 就先推，測試服馬上看得到，正式服到那個週五 00:00 自己開（寫法在第 3、6 節）。當天就是週五，直接開。
- 湘說「現在就上」就不用等。
- 已經排好日子的照原本的：支線每週一輪替、《潮汐之下》1/1、節日和生日。修錯誤、小調整、舊居民換圖隨時上。

## 0. 先確認編號

- 創始系列（小湘）：下一個空號看 `js/eggs.js` 的 CHARACTER_TABLE 最後一位＋1。**No.100 已經是一萬天小湘（11/29 上線），不能用。**
- 異世居民：key 用「世界代碼-編號」，例如 `MO-009`；系列要在 SERIES 寫 `world`。新世界要放進 eggs.js `DEX_GROUPS` 的哪一類（特殊活動／骰命之書／權衡之書／系列收藏）也要寫，沒寫會自己多一格大類。
- 已經用數字 key 上線、後來歸到異世的（例如 117），存檔 key 不換，加 `label: 'MO-002'` 顯示就好。

## 1. 一張選項卡問完（request_decision 一次一題，一題一張，最多四張）

能從稿子判斷的就不要問，直接寫「我先照 X 做」。常要問的：

| 問題 | 慣例（推薦選項） |
|---|---|
| 稀有度 | 稿子有寫就照稿子。健檢 E11（湘 12/22 選「做」）：新角色每 5 位最多 1 位 SSR 以上，一個月算一次，沒用完的留到下個月；想讓她特別就寫「限定」。名額用完時跟湘說一句，要不要給由她決定；舊角色不動 |
| 系列 | 能歸到現有 SERIES 就歸；要開新系列才問 |
| 蛋池機率（普通／暗號） | N 8／6、R 5／8、SR 2／4～5、SSR 0.6／1.5、UR 0.3／0.75；SR 以上進普通或暗號蛋會自動進星光蛋（N、R 不會，公告別寫星光蛋）。召喚蛋改版（1/2）開正式服後：只要寫普通蛋，會照世界自動進創始／棲川／異世之蛋，暗號那格不用再寫 |
| 口頭禪要留幾處 | 湘常要求減少（呵呵、哼、嘿嘿）。慣例留 2～3 處：初見 hatch、好感 Lv.5、廚房隱藏最愛 |
| 隱藏最愛食材 | 照稿子的口味描述挑 2～3 種食材，組合不能跟別人一樣（檢查會擋） |

## 2. 立繪

```
python3 tools/resident-art.py 原圖.png assets/characters/siang-118-xxx.webp --preview /tmp/預覽.png
python3 tools/resident-art.py 原圖.jpg 輸出.webp --white   # 白底原圖
```

規格：1024² 透明畫布、腳底 y=940、WebP 品質 88。工具會自動裁、縮、置中，也會順手做好圖鑑格子用的 300px 小圖（`assets/characters/thumb/`，跟原圖一起推）。
不是用這支工具放的圖，或之後換了立繪，跑一次 `python3 tools/resident-thumbs.py` 補小圖；忘了的話 tests/resident-thumbs.mjs 會擋。
去背邊緣（頭髮、頭紗、半透明）還是要人看，有疑慮就做 A／B 兩版比較圖讓湘挑（117 就是這樣決定保留背景的）。

**讓新居民在主頁也會動**（湘 12/23「可以大家都有嗎」；eggs.js 加好居民之後做，兩分鐘）：

```
python3 tools/home-rig/make.py look 160      # 放大臉、附座標格線，讀兩隻眼睛的眼頭和眼尾
python3 tools/home-rig/make.py add 160 --eyes 左眼頭x,y,左眼尾x,y,右眼頭x,y,右眼尾x,y   # 左右是畫面上的左右；圖裡有沙發、車子、背景的加 --scene
```

做完打開 `/tmp/home-rig/check-0.png` 看眨眼和笑臉乾不乾淨，跟 `assets/rigs/160/`、`tools/home-rig/people.json` 一起推。閉著眼的、動物、只露一隻眼的、半睜眼、戴眼鏡的怎麼寫，看 make.py 開頭。
沒做不會壞，主頁會用原本的立繪。同一位換了立繪，跑 `make.py 160` 重做；臉的位置變了就重新 look、add。忘了的話 tests/home-rig-files.mjs 會擋。

## 3. 要填的格子（12 個檔）

| 檔案 | 填什麼 |
|---|---|
| js/eggs.js | CHARACTER_TABLE 一列（no、name、rarity、line、image、series，異世加 world／label；等週五開的加 `sidePreview: '2026-12-25T00:00:00+08:00'`）＋蛋池機率。蛋池和配方（recipes.js）照平常寫，時間到之前正式服自動當作沒有她。**配方居民**：系列標籤會自動帶兩位搭檔的；另外要在 js/team-bonds-v5.js 補一組專屬羈絆（名字、兩條線索、4～6 句小故事、一句圖說、背景），再跑 `NODE_PATH=$(npm root -g) node tools/recipe-bond-art.cjs <id>` 出合照、`node tools/export-team-balance.mjs` 更新平衡表 |
| js/intros.js | INTROS 圖鑑故事、MYSTERY_INTROS 神秘線索（還沒收集時顯示） |
| js/bond-copy.js | BOND_STORIES（好感 Lv.3 故事）、BOND_LINES 2／4／5 |
| js/extra-lines.js | hatch 初見、dispatch 出戰、victory 勝利、defeat 戰敗 |
| js/wish-voice-late.js | color（要有 `{color}`）、other（要有 `{wish}`） |
| js/kitchen-lines.js | 0 討厭、1 普通、2 好吃、3 隱藏最愛 |
| js/taste-profiles.js | like、dislike（要是食材的口味標籤）、secret（2～3 種食材 id） |
| data/SIANG_KITCHEN_TASTE_PROFILES.json | profiles 加一筆，內容跟 taste-profiles.js 一樣 |
| js/errand-copy.js | CHARACTER_REPORTS：conv、park、market、mountain、faraway 各一組 |
| js/world-voice.js（只有異世居民） | MO_PET_LINES 摸頭、MO_POKE_LINES 戳太多、MO_SNACK_LINES 餵布丁、MO_HOME_REPORTS（help 在家幫忙／guard／note／dino）、MO_NOTE_TEXTS 紙條；kitchen-lines.js 也要填 dark 奇怪料理。沒填會說小湘的通用句（湘 11/27） |
| docs/SIANG_118_英文名.md | 稿子裡沒接進遊戲的文案（待機、願望十組、觀察日誌、彩蛋、Lv.5 事件…），口頭禪也照規則刪好 |

稿子的 `**粗體**` 要拿掉（檢查會擋）。台詞裡的 `{name}` 會換成角色名。

## 4. 口頭禪計數

```
node tools/catchphrase.mjs 118 嘿嘿 呵呵
```

列出每一格出現幾次，docs 裡沒接的文案也一起數。數字對上湘選的處數才算完成。

## 5. 檢查

```
node tests/residents-all.mjs                       # 全員格子檢查：少哪一格、隱藏最愛撞到、編號 100、粗體
NO=118 node tests/resident-check.cjs               # 立繪腳位＋圖鑑在手機打得開、不會左右捲
NO=118 W=360,430 SHOT=/mnt/project-files/previews/new-118/dex node tests/resident-check.cjs   # 出給湘看的截圖
```

等週五開的居民，resident-check 前面加 `Q=?test` 用測試服開，不然圖鑑裡找不到她。

（單獨跑 .cjs 要先 `python3 -m http.server 8000`，並設 `CHROMIUM_PATH=/opt/pw-browsers/chromium`；用 `node tests/run.mjs 名字` 跑就都不用管）

**照身分分類的名單**（12/24 健檢，最容易漏）：名字有「ㄊㄧ」→ js/side.js `TI_FRIENDS`；貓、狗、爬蟲 → `ANIMAL_CATS`／`ANIMAL_DOGS`／`ANIMAL_REPTILES`；法律系ㄊㄧ → `LAW_WITNESS`。支線破解和隱藏成就看這些名單，`node tests/content-links.mjs` 會擋ㄊㄧ和爬蟲。

舊角色有些格子放在別的檔案，列在 residents-all.mjs 的 LEGACY 裡；**新角色不要加進 LEGACY**，該填的就填。

## 6. 給湘看、上線

1. 截圖（360、430 各一張）貼給湘，附一句：稀有度／系列／蛋池／口頭禪剩幾處／隱藏最愛是什麼。
2. 湘說 OK → `node tests/run.mjs --only=mjs` 加相關的瀏覽器測試（`node tests/run.mjs 名字`，跑完會自己還原 docs/review）→ changelog.json 最上面加一筆（玩家口吻）→ `python3 tools/build-fonts.py`（名字、文案有新的字才會動到字型檔）→ rebase origin/main → 作者「德寶 (Claude)」推 main。
   等週五開的，公告多寫 `from`，`date` 寫那個週五。那天 00:00 居民、蛋池、配方、公告會一起出現，不用再推一次（tests/friday-release.mjs）：

   ```json
   { "version": "2026.12.24a", "date": "2026-12-25", "from": "2026-12-25T00:00:00+08:00", "title": "…", "items": ["…"] }
   ```
3. 推 main 後 GitHub Pages 和 betweenthepages.pages.dev 都會自動更新，GitHub 也會自動把全部測試跑一遍（約 11 分鐘，看法在 docs/GAME_MAP.md 第 7 節），紅了要先修好。
4. 專案記憶更新下一個空號。

## 最後：更新頁邊工作台（湘 12/7）
上架後在私人 repo `margin-protocol/margin-os` 開一張 Issue（`種類:活動`、`階段:8 結案歸檔`、`大小:小型更新`、`作品:頁間居民`，內文 `<!-- margin-os\nstart: 上線日 -->`，等週五開的寫那個週五）並關掉，當上架紀錄。
工作台總覽的「最近上架」會自動讀 changelog.json，不用另外填；還沒到時間的會標「時間到自己開」。
