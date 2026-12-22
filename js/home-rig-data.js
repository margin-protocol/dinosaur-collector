// 會動的居民設定（湘 12/23 選 C「會回應」）。編號 → 圖層、怎麼動、點哪裡有什麼反應。
// 圖層放 assets/rigs/<編號>/，座標都是 1024 畫布。圖層名稱固定用：eyes_shut 眨眼、eyes_joy 笑瞇瞇、cat_shut 貓咪眨眼、tail 尾巴、fx 驚嘆號。
// hits：[反應, x0, y0, x1, y1]，由上往下比對，都沒點中就是 joy（笑瞇瞇）。
// 拆圖腳本與原尺寸圖層：/mnt/project-files/between-pages/home-rig/
const BOX = {"base": [57, 137, 966, 943], "tail": [708, 356, 822, 509], "girl": [110, 39, 584, 759], "fx": [561, 173, 617, 399], "eyes_shut": [390, 239, 530, 323], "eyes_joy": [390, 239, 530, 323], "cat_shut": [599, 393, 663, 438]};
const KODA = { size: 1024, hits: [['lamp', 700, 137, 966, 330], ['cat', 575, 330, 850, 600]], layers: [
  { name: 'base', src: 'base.webp', box: BOX.base, group: 'room', glow: [797, 243, 120] },
  { name: 'cat_shut', src: 'cat_shut.webp', box: BOX.cat_shut, group: 'room', hidden: true },
  { name: 'tail', src: 'tail.webp', box: BOX.tail, group: 'tail' },
  { name: 'girl', src: 'girl.webp', box: BOX.girl, group: 'girl' },
  { name: 'eyes_shut', src: 'eyes_shut.webp', box: BOX.eyes_shut, group: 'girl', hidden: true },
  { name: 'eyes_joy', src: 'eyes_joy.webp', box: BOX.eyes_joy, group: 'girl', hidden: true },
  { name: 'fx', src: 'fx.webp', box: BOX.fx, group: 'fx' } ],
 groups: {
  room: { zones: [[650, 290, 60, 55, 700, 370, 4, 2, 0, .8], [797, 298, 60, 26, 797, 262, 4, 0, 1, 1.1]] },
  tail: { bend: [738, 500, 145] },
  girl: { body: [690, 620], breathe: 5, lean: 2, tilt: [430, 370, 70], zones: [
    [185, 510, 110, 170, 340, 330, 9, 4, 0, 1], [240, 610, 70, 60, 320, 440, 8, 2, 1, 1], [215, 260, 60, 80, 305, 175, 6, 5, .6, 1.1],
    [290, 335, 24, 34, 290, 290, 5, 0, 1.6, 1.3], [330, 565, 130, 45, 340, 440, 4, 2, .8, 1], [562, 330, 40, 80, 500, 180, 5, 2, 1.3, 1], [327, 238, 24, 28, 330, 195, 4, 0, 2, 1.3]] },
  fx: { zones: [] } } };

export const RIGS = { '136': KODA };
