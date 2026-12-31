// 開機時先不載入的檔案（12/23 效能）：首頁用不到的長篇文字，等首頁可以玩了（js/after-boot.js）或真的要用到才載入。
// 用法：const intros = later('./intros.js')　→ intros.now（還沒到是 null）、await intros.load()
// 網路斷掉沒載到，下次換個網址再試：有的瀏覽器會記住「這個檔案載入失敗」，同一個網址不會再抓一次
export function later(file) {
  let now = null, loading = null, tries = 0;
  return {
    get now() { return now; },
    load: () => (loading ||= import(tries ? `${file}?again=${tries}` : file).then((m) => (now = m), (e) => { loading = null; tries += 1; throw e; })),
  };
}

// 一整塊玩法一個檔（骰命之書、數獨、合照…）：第一次打開才載入、建好。
// 用法：const book = laterPart('./dice-ui.js', (m) => m.createDiceBook({…}))　→ book.now（還沒打開過是 null）、await book.open()
// load 只先把檔案抓下來，不會建
// 在原本的順序插入樣式，保留後方主題的覆蓋規則。失敗可重試，不顯示沒排版的內容。
function styleLoader(name) {
  let pending;
  return () => pending ||= new Promise((resolve, reject) => {
    const slot = document.querySelector(`template[data-css="${name}"]`);
    const link = document.createElement('link');
    const timer = setTimeout(fail, 15000);
    function fail() {
      clearTimeout(timer);
      link.remove();
      pending = null;
      reject(new Error(`載入失敗：${name}.css`));
    }
    link.rel = 'stylesheet';
    link.href = `css/${name}.css`;
    link.onload = () => { clearTimeout(timer); resolve(); };
    link.onerror = fail;
    slot.before(link);
  });
}

export function laterPart(file, make, style) {
  const code = later(file); let now = null;
  // 先等檔案到再看建好了沒：檔案還在路上就連點兩次，也只會建一次
  const css = style && styleLoader(style);
  const load = css ? () => Promise.all([code.load(), css()]).then(([m]) => m) : code.load;
  return { get now() { return now; }, load, open: async () => { const m = await load(); return (now ||= make(m)); } };
}
