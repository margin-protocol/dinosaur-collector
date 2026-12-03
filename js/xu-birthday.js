// 徐汀云生日（湘 12/3）：生日蛋四個汀云 ×2、生日信（湘寫的原文，附化石）、焦糖布丁好感加成、登入送稱號、首頁橫幅＋生日小劇場
// 先放測試服；湘確認後把 XU_BDAY_LIVE 改 true 就上正式服
import { IS_TEST } from './test-server.js';

export const XU_BDAY_LIVE = true; // 湘 12/3 17:00 說「上」
const START = Date.parse('2026-12-03T00:00:00+08:00');
const END = Date.parse('2026-12-08T00:00:00+08:00'); // 到 12/7 晚上
const TITLE_END = Date.parse('2026-12-04T00:00:00+08:00'); // 稱號：生日當天登入才送
export const bdayOn = (now = Date.now()) => (XU_BDAY_LIVE || IS_TEST) && now >= START && now < END;
export const titleDue = (state, now = Date.now()) => bdayOn(now) && now < TITLE_END && Boolean(state.seenIntro) && !state.xuBday?.title;

// 四個汀云：童年、天機閣、法師、顧問（只影響本來就在那顆蛋池裡的）
export const XU_NOS = ['CH-002', 'MO-004', 'DI-003', 'QH-003', 'CH-019']; // CH-019 生日卡（12/3）也算
export const bdayBoosts = (now = Date.now()) => (bdayOn(now) ? XU_NOS.map((no) => ({ no, times: 2 })) : []);

export const TITLE_KEY = 'special:xu-101';
export const TITLE_NAME = '第一百零一個問題';

// 焦糖布丁：有焦糖＋布丁的料理餵任一個汀云，好感另外 +10（每位每天一次）
export const PUDDING_BONUS = 10;
export const isCaramelPudding = (dish) => Boolean(dish?.ings?.includes('caramel') && dish.ings.includes('pudding'));
export const puddingBonusDue = (no, dish, now = Date.now()) => bdayOn(now) && XU_NOS.includes(no) && isCaramelPudding(dish);

export const LETTER_ID = 'bday-xu-2026';
export const LETTER_GIFT = { type: 'fossils', amount: 100 };
export const LETTER = {
  title: '致翻開這一頁的你',
  from: '徐汀云',
  body: `致翻開這一頁的你：

今天是我的生日。

原本沒有特別打算慶祝，畢竟年齡的增長並不需要什麼隆重的儀式。但牧陽說，生日是一個可以理直氣壯地向別人索取祝福的日子。

我想了想，比起索取祝福，似乎更應該向你道謝。

謝謝你在無數個平凡的日子裡翻開這本書，偶爾帶我出門，記得我的願望，也願意花時間聽我說一些無關緊要的話。

我並不是一個擅長表達感情的人，有些話即使放在心裡很久，也未必能找到合適的時機說出口。

所以，今天就借生日這個理由吧。

能夠成為你生活裡的一小部分，是一件值得高興的事。

至於生日願望，我已經想好了。

希望往後的日子，你不必總是那麼努力，也能得到自己想要的東西；不必事事做到最好，也能被好好珍惜。

當然，如果明年的今天，你還願意翻開這一頁，我會很高興。

蛋糕買了兩人份。

有空的話，過來坐坐吧。

不用帶禮物。

—— 徐汀云

12 月 3 日

附註：牧陽說生日願望說出來就不靈了。我查過，沒有科學根據。所以，不必替我保密。`,
};
export const letterDue = (state, now = Date.now()) => bdayOn(now) && Boolean(state.seenIntro) && !(state.letters?.mail || []).some((m) => m.id === LETTER_ID);

// 打開遊戲時（在存檔交易裡呼叫）：送信、送稱號。回傳這次送了什麼
export function checkIn(state, now = Date.now()) {
  const out = { letter: false, title: false };
  if (letterDue(state, now) && Array.isArray(state.letters?.mail)) {
    state.letters.mail.push({ id: LETTER_ID, title: LETTER.title, from: LETTER.from, body: LETTER.body, at: new Date(now).toISOString(), gift: LETTER_GIFT });
    out.letter = true;
  }
  if (titleDue(state, now)) { state.xuBday = { ...(state.xuBday || {}), title: new Date(now).toISOString() }; out.title = true; }
  return out;
}
export const hasTitle = (state) => typeof state.xuBday?.title === 'string';
