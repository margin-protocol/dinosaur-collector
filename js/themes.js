export const THEME_KEY = 'siang-collector:theme:v1';
export const THEMES = [
  { id: 'cream', name: '晨光奶油', caption: '暖暖陽光，柔柔地醒來', color: '#f9f2e6' },
  { id: 'sakura', name: '櫻花汽水', caption: '一點粉紅，今天也可愛', color: '#fff0f3' },
  { id: 'daylight', name: '晴空藍', caption: '把好心情，交給晴朗天空', color: '#eef6fc' },
  { id: 'lilac', name: '月霧紫', caption: '溫柔月光，最初的相遇', color: '#151722' },
  { id: 'mint', name: '薄荷星海', caption: '清透綠意，安靜地陪伴', color: '#101e20' },
  { id: 'blue', name: '靜夜藍', caption: '把每個心願，留給星空', color: '#111b2b' },
  { id: 'rose', name: '玫瑰暮色', caption: '一點暖意，慢慢靠近你', color: '#24191f' },
  // 活動限定：要在墨玉閣換到才能用（owned 由 app 傳進來）
  // 化石小舖（湘 11/29）：200 化石買一次永久可以用，小舖可以先試穿
  { id: 'amber', name: '琥珀書房', caption: '燈下翻頁，時間慢慢走', color: '#1e1712', locked: '化石小舖・200 化石', shop: true },
  { id: 'seasalt', name: '海鹽晨霧', caption: '風裡有一點海的味道', color: '#e9f1f2', locked: '化石小舖・200 化石', shop: true },
  { id: 'yozakura', name: '夜櫻燈火', caption: '花開在夜裡，也很好看', color: '#1c1220', locked: '化石小舖・200 化石', shop: true },
  { id: 'island', name: '島嶼不歸檔', caption: '名字是自己的，島也是', color: '#f3ead8', locked: '化石小舖・200 化石', shop: true },
  { id: 'dragon', name: '以龍之名', caption: '翻開骰命之書，龍在等你', color: '#1d1210', locked: '化石小舖・200 化石', shop: true },
  // 徐汀云生日（12/3）：單人主題，背景是他的立繪
  { id: 'tingyun', name: '汀云的筆記本', caption: '還不知道的事情，一起寫下來', color: '#0e1018', locked: '化石小舖・200 化石', shop: true },
  { id: 'bureau', name: '幸福管理局', caption: '本日壽星，依法不得上班', color: '#26332b', locked: '化石小舖・200 化石', shop: true },
  // 骰命之書 II《潮汐之下》（湘 12/11 選 A＋C）
  { id: 'mistharbor', name: '霧港燈火', caption: '霧汐鎮的港口，燈還亮著', color: '#151b24', locked: '化石小舖・200 化石', shop: true },
  { id: 'seawindow', name: '海底之窗', caption: 'Five for my friend beneath the sea', color: '#071820', locked: '化石小舖・200 化石', shop: true },
  { id: 'yanyu', name: '煙雨渡口', caption: '江湖有盡，書頁無涯', color: '#eceee9', locked: '墨痕江湖・墨玉閣兌換', over: '2026-12-10T00:00:00+08:00' },
  { id: 'noel', name: '雪夜小鎮', caption: '郵筒旁的燈，今晚也亮著', color: '#121a2b', locked: '冬日奇譚・冬日小舖兌換', over: '2027-01-04T12:00:00+08:00' },
];
// 活動主題：小舖關了（over）以後寫「活動已結束」，不要再叫人去兌換（MA-15）
export const themeOver = (t, now = Date.now()) => Boolean(t?.over) && now >= Date.parse(t.over);
export const validTheme = id => THEMES.some(theme => theme.id === id) ? id : 'lilac';
// 存不進手機時（空間滿了、私密瀏覽），這次選的主題先記在記憶體，同一次開遊戲裡重開選色畫面或試穿結束都還是它（12/2）
let sessionTheme = null;
export function readTheme() {
  if (sessionTheme) return sessionTheme;
  try { return validTheme(localStorage.getItem(THEME_KEY)); } catch { return 'lilac'; }
}
function rememberTheme(id) {
  try { localStorage.setItem(THEME_KEY, id); sessionTheme = null; return true; } catch { sessionTheme = id; return false; }
}
// 直接換成某個主題並記住（化石小舖買下、套用時用）
export function saveTheme(id) {
  const theme = applyTheme(id);
  rememberTheme(theme.id); // 存不了就只套用這次
  return theme;
}
export function applyTheme(id) {
  const theme = THEMES.find(theme => theme.id === validTheme(id));
  document.documentElement.dataset.theme = theme.id;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.color);
  return theme;
}
export function setupThemes({ onOpen = () => {}, owned = () => new Set(), visible = () => true } = {}) {
  const $ = id => document.getElementById(id);
  const dialog = $('theme-dialog');
  const choices = $('theme-choices');
  function makeChoice(theme) {
    const button = document.createElement('button'); button.type = 'button'; button.className = 'theme-choice'; button.dataset.palette = theme.id;
    const art = document.createElement('span'); art.className = 'theme-choice__preview'; art.setAttribute('aria-hidden', 'true');
    art.innerHTML = '<i></i><i></i><i></i><span>SIANG</span>';
    const name = document.createElement('b'); name.textContent = theme.name;
    const caption = document.createElement('small'); caption.textContent = theme.caption;
    const status = document.createElement('span'); status.className = 'theme-choice__state';
    button.append(art, name, caption, status); return button;
  }
  let selected = readTheme();
  function render(message) {
    const theme = applyTheme(selected);
    // 首頁只需要選到的配色，玩家打開選單才建立各色預覽。
    if (!choices.firstElementChild) choices.replaceChildren(...THEMES.map(makeChoice));
    const have = owned();
    for (const button of choices.children) {
      button.hidden = !visible(THEMES.find(t => t.id === button.dataset.palette));
      const active = button.dataset.palette === theme.id;
      const info = THEMES.find(t => t.id === button.dataset.palette); const lock = info?.locked && themeOver(info) ? `${info.locked.split('・')[0]}限定・活動已結束` : info?.locked; const locked = Boolean(lock) && !have.has(button.dataset.palette);
      button.classList.toggle('is-locked', locked); button.setAttribute('aria-disabled', String(locked));
      button.setAttribute('aria-pressed', String(active));
      button.querySelector('.theme-choice__state').textContent = active ? '✓ 使用中' : locked ? `🔒 ${lock}` : '點選套用';
    }
    $('theme-status').textContent = message || `現在是${theme.name}，選一個喜歡的顏色吧。`;
  }
  choices.addEventListener('click', event => {
    const button = event.target.closest('[data-palette]'); if (!button) return;
    const id = validTheme(button.dataset.palette);
    if (THEMES.find(t => t.id === id)?.locked && !owned().has(id)) { const t = THEMES.find(x => x.id === id); render(themeOver(t) ? `「${t.name}」是${t.locked.split('・')[0]}的限定配色，活動已經結束了。` : `「${t.name}」要在${t.locked}才能使用。`); return; }
    selected = id;
    if (rememberTheme(id)) render(`已換成${THEMES.find(t => t.id === id).name}，下次回來也會記得。`);
    else render('已套用；目前無法儲存配色，下次開啟可能需要再選一次。');
  });
  $('open-themes').addEventListener('click', () => { $('function-center').close(); selected = readTheme(); render(); dialog.showModal(); onOpen(); });
  $('close-themes').addEventListener('click', () => dialog.close());
  $('theme-done').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => { if (!document.querySelector('dialog[open]')) $('open-center').focus({ preventScroll: true }); });
  addEventListener('storage', event => { if (event.key === THEME_KEY || event.key === null) { selected = readTheme(); if (dialog.open) render(); else applyTheme(selected); } });
  applyTheme(selected);
}
