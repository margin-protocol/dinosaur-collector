// 圖鑑完整名單（12/1）：eggs.js 載入時會把還沒開放的居民（sidePreview、日期還沒到）藏起來，
// 檢查「每位居民都有台詞／介紹」的測試要看完整名單，不然隨著日期和開放狀態一下過一下不過。
// 一定要放在其他 import 之前（ESM 照順序執行）。
globalThis.__SIANG_TEST__ = true;
