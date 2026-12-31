export const CHAPTERS = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10']; // 十章全開（測試服）
// 開放（湘 12/10）：2027-01-01 00:00 開 CH01～03，之後每天 00:00 多開一章，1/8 開完 CH10。測試服全開。
export const TIDE_OPEN_AT = '2027-01-01T00:00:00+08:00';
export const CH_DAY = { '01': 0, '02': 0, '03': 0, '04': 1, '05': 2, '06': 3, '07': 4, '08': 5, '09': 6, '10': 7 };
const isTest = () => Boolean(globalThis.__SIANG_TEST__);
export const tideOn = (now = Date.now()) => isTest() || now >= Date.parse(TIDE_OPEN_AT);
export const chapterOpenAt = (ch) => Date.parse(TIDE_OPEN_AT) + (CH_DAY[ch] ?? 999) * 86400e3;
export const chapterOpen = (ch, now = Date.now()) => CHAPTERS.includes(ch) && (isTest() || now >= chapterOpenAt(ch));
export const openLabel = (ch) => { const d = new Date(chapterOpenAt(ch) + 8 * 3600e3); return `${d.getUTCMonth() + 1}/${d.getUTCDate()} 開放`; };

export const TI_TITLE = { name: '生死皆須出勤', en: 'On Duty, Dead or Alive', text: '有些人即使跨越了生與死的界線，也沒有跨越下班的界線。' };
export const tiTitleOwned = (state) => Boolean(state?.tide?.seen?.ti?.sailor && state?.tide?.seen?.ti?.ghost);
