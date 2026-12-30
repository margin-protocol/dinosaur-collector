# MARGIN OS｜頁邊工作台

湘 12/3 要的專案管理台（A 頁邊手帳）。網址：遊戲網址後面加 `os/`（例如 https://betweenthepages.pages.dev/os/）。

- **資料**：私人 repo `margin-protocol/margin-os` 的 Issues（活動＝`種類:活動`、製作清單＝它的子 Issue）。格式見那個 repo 的 README。
  這個公開 repo 只有畫面程式，沒有任何企劃內容。
- **登入**：審核員通行碼（跟審核室同一組，同一支手機登入過會自動帶入）。
- **後台**：`server/worker.js` 的 `/admin/os`（讀 Issues，只回給審核員）、`/admin/os/push`（湘的手機收提醒，存在 push_subs，player `__os__`）。
  每天台灣 20:00 `runOsDigest` 推一則：明天上線的、今天／明天要決定的、7 天內上線但清單不到八成的、7 天內要開始卻還沒到「5 測試中」的（湘 12/8）、一週後生日的角色（`osBirthdays`，Issue 標 `種類:生日`、內文 `birthday: MM-DD`）。
- **要湘設定一次**：Worker secret `GH_OS_TOKEN`——GitHub fine-grained token，只選 `margin-os`、權限只開 Issues: Read-only。
  沒設之前工作台會顯示「後台還沒設定 GH_OS_TOKEN」。token 不進 repo、不進存檔。
- **改資料**：在 GitHub 改（工作台點清單項會打開那張 Issue；關掉＝打勾，換「階段:」標籤＝換階段）。
- **畫面**：`os/index.html`、`os/os.js`（畫面）、`os/os-core.js`（純函式：名額、提醒、月曆）。測試 `tests/os-page.cjs`（假資料；`OS_DATA=` 換真資料出截圖）、`tests/os-worker.mjs`。
- **12/4 手機新增**：右下「＋」（靈感／活動／生日）、活動頁打勾／加清單項／換階段／改日期 → `POST /admin/os/write`（`osWrite`）。GH_OS_TOKEN 要 Issues: Read and write。
- **12/7 分組「複製全部」**：活動頁每組、素材庫每個活動標題右邊圓角小鈕（湘選 B），`groupText` 複製成純文字：標題（誰）進度、共通規則、還沒做的「■ 標題＋說明」、最後「已完成 ✓」。
- 美術、文案項目有說明（note）就有單張「複製」（`canCopy`），不必寫 `<!-- copy -->`。
- **12/30 長說明不截斷**：後台 `osNote` 送 Issue 全文（以前只送前 600 字，長的繪圖指令複製出來會少後半段）。清單項畫面收成兩行、活動說明畫面放前 600 字，複製的是全文、保留空行。
- **12/4 上架節奏**：`osRhythm`（Issue 標 `類型:主線/支線/活動/骰命`、骰命內文 `rule: DnD/CoC`），總覽「上架節奏」，週四 20:00 推沒過關的。
- **12/4 宣傳**：`osPromo`，台灣 10:00 推明天上線／開始的「今天記得 Po 文」；總覽提醒與月曆有「Po 文」。

## 茶水間會議室（湘 12/10）
`GET/POST /admin/os/tea` 讀私人 repo ai-collaboration Issue #2 最新 20 則（`teaFetch`／`teaParse` 拆「名字｜部門｜標題」），湘回話發成「### 湘｜創意總監｜標題」。GH_OS_TOKEN 要多勾 ai-collaboration（Issues Read and write）。樣式湘選 A 對話泡泡（舊→新、框內自己捲）。
