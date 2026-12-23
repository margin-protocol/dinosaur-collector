// 讀存檔的第一關（12/23 資安健檢）：把 JSON 解開，順便確定裡面沒有夾帶網頁標籤。
// 存檔檔案會互相傳（換手機、傳給湘找問題），不一定是遊戲自己存的那份；遊戲很多畫面是把存檔裡的值直接拼進 HTML。
// 遊戲自己存的是編號、日期、數字和劇情代號，用不到 < > " ' ` &：看到就換成全形字，標籤變成普通文字，其他進度照樣留著。
// 每個畫面不用再各自防，新的系統也自動算在內。第二道是各頁最上面的 Content-Security-Policy（只跑本站的程式檔）。

// 湘的信、委託和批註、玩家自己寫的字：這些符號要照原樣留著。
// 它們在畫面上只能用 textContent 放，不能拼進 innerHTML（tests/save-markup.cjs 會檢查）
const FREE_TEXT = ['letters', 'missions', 'memories'];

const WIDE = { '<': '＜', '>': '＞', '"': '＂', "'": '＇', '`': '｀', '&': '＆' };
const wide = (text) => text.replace(/[<>"'`&]/g, (c) => WIDE[c]);
// 先看整份文字，沒有可疑的字就不用逐欄檢查（平常都是這樣）。JSON 裡的引號會寫成 \"，也可以寫成 \u003c 這種編碼
const SUSPECT = /[<>'`&]|\\["u]|__proto__/;

function plain(value) {
  if (typeof value === 'string') return wide(value);
  if (Array.isArray(value)) return value.map(plain);
  if (!value || typeof value !== 'object') return value;
  const out = {};
  for (const [k, v] of Object.entries(value)) if (k !== '__proto__') out[wide(k)] = plain(v);
  return out;
}

export function parseSave(text) {
  const save = JSON.parse(text);
  if (!SUSPECT.test(text) || !save || typeof save !== 'object') return save;
  const out = plain(save);
  for (const k of FREE_TEXT) if (k in save) out[k] = save[k];
  return out;
}
