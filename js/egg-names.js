// 召喚蛋改版（湘 1/2）：普通蛋（全系列）、創始之蛋（創始系列，新道具 founder）、棲川之蛋（原典，原本的願望蛋）、異世之蛋（異世，原本的暗號蛋）。
// 道具 id 不變（wish、cipher），手上的數量和拿法都照舊，所以是 1:1 轉換，不用搬存檔。
// 名字只寫在這裡，別的檔案要提到這幾種蛋都從這裡拿，不要直接寫死。
export const EGG_REVAMP_LIVE = true; // 湘 1/3 說「上」，正式服開放（false＝只有測試服）
export const EGG_REVAMP = EGG_REVAMP_LIVE || Boolean(globalThis.__SIANG_TEST__);
export const WISH_EGG = EGG_REVAMP ? '棲川之蛋' : '願望蛋';
export const CIPHER_EGG = EGG_REVAMP ? '異世之蛋' : '暗號蛋';
// 指定居民的蛋（湘寄的、化石指定的）：改版後異世之蛋只能孵出異世居民，所以改裝在紀念蛋裡（本來就是固定孵出一位的蛋）
export const PICKED_EGG_ID = EGG_REVAMP ? 'keepsake' : 'cipher';
export const PICKED_EGG = EGG_REVAMP ? '紀念蛋' : '暗號蛋';
// 創始之蛋的拿法（湘 1/2 選「送 3 顆＋化石換＋蛋換蛋」）：每份存檔送幾顆、化石交換所多少化石、能不能拿別的蛋 1 換 1
export const FOUNDER_START = 3;
export const FOUNDER_COST = 15;
export const FOUNDER_TRADE = true;
// index.html、review.html 寫死的字，開頁時換掉
export function renameEggs(root) {
  if (!EGG_REVAMP || !root) return;
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) if (/願望蛋|暗號蛋/.test(n.data)) n.data = n.data.replace(/暗號蛋(?=（指定)/g, PICKED_EGG).replace(/願望蛋/g, WISH_EGG).replace(/暗號蛋/g, CIPHER_EGG);
}
