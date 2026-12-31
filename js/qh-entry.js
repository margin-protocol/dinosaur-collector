export function qhOn() { return Boolean(globalThis.__SIANG_TEST__); } // 先只開測試服
export const END_ORDER = ['END01', 'END02', 'END03', 'END04', 'END05', 'END06', 'END07', 'END08'];
export const QH_UR_END_LINES = {"END01": "我們賺了好多錢，可是有些東西，好像再也買不回來了。", "END02": "嗚……我沒能守住公司，但還是想記得那些陪我努力過的人。", "END03": "公司還在呢，希望大家的生活也有一起變好。", "END04": "現在不用坐在那張椅子上了，我還是可以做自己相信的事吧？", "END05": "今天大家都有地方可以回去，光是想到這件事就好開心。", "END06": "希望很多很多年以後，還有人能在那條河邊散步。", "END08": "說出真相真的好可怕，但我不想再假裝自己沒有看見了。"};
export const QH_UR_ALL_LINE = "原來我可以成為這麼多種不同的大人啊……謝謝你陪每一個我走到了最後。";
// 執衡之人・小湘入住時的一句（皮寶 12/1）：八頁收齊說收齊那句；不然從翻過、有寫台詞的終局隨機一句；都沒有就不換
export function urLine(state, rng = Math.random) {
  const ends = Object.keys(state?.qh?.ends || {});
  if (END_ORDER.every((k) => ends.includes(k))) return `「${QH_UR_ALL_LINE}」`;
  const pool = ends.map((k) => QH_UR_END_LINES[k]).filter(Boolean);
  return pool.length ? `「${pool[Math.floor(rng() * pool.length)]}」` : null;
}
