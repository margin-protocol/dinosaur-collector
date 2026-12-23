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
