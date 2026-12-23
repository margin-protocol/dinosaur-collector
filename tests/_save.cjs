// 看故事（第一次看、重看）不會再拿一次東西：存檔只多記一筆「今天看過故事」（js/today.js 的 mark），其他欄位要一模一樣。
// starGiftAt 是收戰報那一刻寫的，遊戲沒有在讀，下一次存檔就會被整理掉，所以不比。
const assert = require('node:assert/strict');
const tidy = (raw) => {
  const { today, ...rest } = typeof raw === 'string' ? JSON.parse(raw) : structuredClone(raw);
  for (const v of Object.values(rest.battle?.stages || {})) delete v.starGiftAt;
  return { base: today?.base, rest };
};
exports.sameButStory = (after, before, why = '看故事不動存檔') => {
  const a = tidy(after), b = tidy(before);
  assert.deepEqual(a.rest, b.rest, why);
  assert.deepEqual(a.base, b.base, `${why}（今天的起點）`);
};
