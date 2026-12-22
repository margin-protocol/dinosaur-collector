// 居民怎麼叫玩家（12/22 健檢 E8，湘 12/23 選做）：第一位居民孵出來後問「我要怎麼叫你？」，之後在研究者手記改。
// 名字只存在這支手機：不進遊戲存檔、不進雲端備份。只有玩家自己按「下載存檔」時跟著那個檔案走，
// 放到 iPhone 主畫面後還原，她才還記得名字（app.js local-export／applyBackup）。
// 沒填就照舊叫「飼養員」。只用在固定的幾個位置（見 docs/GAME_MAP.md），不塞進既有台詞。
const KEY = 'siang-collector:player-name:v1';
export const NAME_MAX = 10;
export const DEFAULT_NAME = '飼養員';

// 控制字元、零寬字元、文字方向符號拿掉，空白併成一個；表情符號（含組合的）留著
export function cleanName(text) {
  const plain = String(text ?? '').replace(/[\u0000-\u001f\u007f-\u009f]/g, ' ').replace(/[\u200b\u200c\u200e\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, '');
  return [...plain.replace(/\s+/g, ' ').trim()].slice(0, NAME_MAX).join('').trim();
}
export function playerName() { try { return cleanName(localStorage.getItem(KEY)); } catch { return ''; } }
export function setPlayerName(text) {
  const name = cleanName(text);
  try { if (name) localStorage.setItem(KEY, name); else localStorage.removeItem(KEY); } catch {}
  return name;
}
export const callYou = () => playerName() || DEFAULT_NAME;

// 把句子裡的 {你} 換成名字。英文或數字的名字跟中文字之間空一格（致 Amy：）
const LATIN = /[A-Za-z0-9]/;
const HAN = /[\u3400-\u9fff\u3105-\u312f]/;
export function withName(text, name = callYou()) {
  return text.replace(/(.?)\{你\}(.?)/gu, (_, before, after) => `${before}${HAN.test(before) && LATIN.test(name[0]) ? ' ' : ''}${name}${HAN.test(after) && LATIN.test(name.slice(-1)) ? ' ' : ''}${after}`);
}
