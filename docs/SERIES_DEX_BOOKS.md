# 動物與天氣系列圖鑑

新增路徑：圖鑑 → 異世 → 系列收藏 → 動物小湘／天氣與時間。系列收藏同時保留「全部」與十二生肖，其他大類繼續原來的整類瀏覽。

## 內容與資料

兩本在 js/eggs.js 的 DEX_GROUPS 登記，以 book.series 對應 animals 或 weather；沿用已登記居民的正式立繪、介紹、神秘線索、好感與取得方式。已開放的正式資料目前為動物26位、天氣與時間14位；尚未開放、贊助限定等可見性仍依現有規則判斷。新增同系列居民後，圖鑑會自動納入。

一張收藏卡只歸入第一本符合的圖鑑。原典貓貓系列、棲川往昔和其他世界不會混入這兩本；角色原本的 world、series、label、no 與 CHARACTERS key 全部保留。只有圖鑑的分類移到系列收藏，沒有遊戲存檔遷移或重新發獎。

## 瀏覽與相容

系列收藏設定 chooseBook，選書按鈕含「全部」與各本收藏數。沿用 siang-collector:dex-world:v1 記住動物或天氣書籤；原來的 all:collect 與 mo 等舊書籤仍可使用。只記錄介面偏好，不寫入 siang-collector:v1 遊戲存檔。

每本都支援依編號、系列、稀有度、戰力排列，未取得者保持剪影與???；取得者可開啟原本的居民詳情、介紹、相遇故事與好感資料。新書的卷首文字放在 book.intro，不改寫個人故事。

## 驗收

- tests/series-dex-books.cjs：實際選書、個別／合併計數不重複、四種排列、剪影與詳情、遊戲存檔完全不變、重開保留書籤、切回創始／其他世界、舊mo書籤與十二生肖相容、360／390／430px櫻花與星藍主題。
- tests/dex-order.cjs、tests/dex-rarity.cjs：既有編號與UR→N排列回歸通過。
- 新增前後的居民編號、名字、世界、系列與其他書籍歸屬逐筆對照，全部保留。

本機可用 python3 -m http.server 3001，然後 TEST_URL=http://127.0.0.1:3001 NODE_PATH=<Playwright依賴目錄> node tests/series-dex-books.cjs。手機截圖在 docs/review/series-dex-books/。
