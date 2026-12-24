// 開機守門員（12/1，湘的 iPhone 卡在「數字都是 0」的首頁）：
// 那個畫面其實是 index.html 原本寫死的樣子，代表遊戲程式（js/app.js）沒有跑完：
// 可能是手機快取裡新舊程式檔混在一起、某個檔案沒抓到，或程式出錯。
// 這裡只做三件事，完全不碰存檔（localStorage）：
// 1. 程式出錯：自動清掉「程式檔」的快取（圖片和存檔都不動）再重開一次，同一次開啟只自動試一次。
// 2. 還是不行，或等太久：在畫面下方跳一條提示，寫出錯誤訊息，給一顆「重新載入」按鈕。
// 3. 讓載入畫面在 Safari 早點出現（12/23）：Safari 要畫面上的東西夠多才肯畫第一次，載入畫面只有幾個字，會白到樣式檔差不多到齊。
//    所以載入畫面裡藏了一張空白小圖（.bl-now），它一到就排版一次，Safari 就會馬上畫；慢速網路早 1 秒多。
// 必須是普通 script（不是 module），而且放在 app.js 之前。
(function () {
  if (globalThis.__siangGuard) return; globalThis.__siangGuard = true;
  document.addEventListener('load', function now(e) { if (e.target.className !== 'bl-now') return; document.removeEventListener('load', now, true); void e.target.offsetWidth; }, true);
  var CACHE = 'siang-collector-v3', META = '__siang-version__', TRIED = 'siang-collector:boot-retry';
  var WAIT_MS = 15000;
  var lastErr = '';
  var booted = function () { return !!globalThis.__siangBooted; };
  // 跟 sw.js 的 isAsset 同一套規則（12/1 起 vendor/ 和影片也算素材，12/23 加上字型），改一邊要一起改
  var isAsset = function (u) { return (u.indexOf('/assets/') >= 0 && /\.(webp|png|jpe?g|svg|gif|mp3|mp4|woff2)(\?|$)/i.test(u)) || u.indexOf('/vendor/') >= 0; };
  function clearCode() {
    if (!globalThis.caches) return Promise.resolve();
    return caches.open(CACHE).then(function (c) {
      return c.keys().then(function (keys) {
        return Promise.all(keys.filter(function (r) { return !isAsset(r.url); }).map(function (r) { return c.delete(r); }));
      }).then(function () { return c.delete(META); });
    }).catch(function () {});
  }
  function tried() { try { return sessionStorage.getItem(TRIED) === '1'; } catch (e) { return true; } }
  function reload() {
    try { sessionStorage.setItem(TRIED, '1'); } catch (e) {}
    clearCode().then(function () { location.reload(); });
  }
  function banner() {
    if (booted() || document.getElementById('boot-guard')) return;
    var box = document.createElement('div');
    box.id = 'boot-guard'; box.setAttribute('role', 'alert');
    box.style.cssText = 'position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:99999;' +
      'background:#2a2233;color:#f4ecff;border:1px solid #8d74b8;border-radius:14px;padding:14px 16px;font:15px/1.5 system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.45)';
    var b = document.createElement('b'); b.textContent = lastErr ? '遊戲沒有順利載入' : '遊戲還在載入中…';
    var p = document.createElement('p'); p.style.cssText = 'margin:6px 0 10px;font-size:13px;opacity:.85';
    p.textContent = '進度存在手機裡，重新載入不會不見。網路慢的話可以再等一下，或按下面重新載入。';
    var btn = document.createElement('button'); btn.type = 'button'; btn.textContent = '重新載入';
    btn.style.cssText = 'appearance:none;border:0;border-radius:10px;padding:10px 18px;background:#d9c6ff;color:#231a30;font:600 15px system-ui,sans-serif';
    btn.addEventListener('click', reload);
    box.append(b, p, btn);
    if (lastErr) { var s = document.createElement('small'); s.style.cssText = 'display:block;margin-top:8px;font-size:11px;opacity:.6;word-break:break-all'; s.textContent = '錯誤：' + lastErr.slice(0, 160); box.append(s); }
    (document.body || document.documentElement).append(box);
    var tip = document.querySelector('#boot-loader .bl-tip'); if (tip) tip.textContent = lastErr ? '載入遇到一點問題' : '網路有點慢，再等一下下…';
  }
  function failed(msg) {
    if (booted()) return;
    if (!lastErr) lastErr = msg || '程式檔沒有載入';
    // 等一下再判斷：有些錯不致命，遊戲還是會開起來
    setTimeout(function () {
      if (booted()) return;
      if (!tried()) { reload(); return; }
      if (document.body) banner(); else addEventListener('DOMContentLoaded', banner);
    }, 2500);
  }
  addEventListener('error', function (e) {
    if (booted()) return;
    var t = e.target;
    if (t && t !== window && t.tagName === 'SCRIPT') { if (/\/js\//.test(t.src || '') || t.type === 'module') failed('抓不到 ' + String(t.src || '').split('/').pop()); return; }
    if (t && t !== window) return; // 圖片之類的載不到不算
    var f = String(e.filename || '');
    if (f && !/\/js\/|index\.html|\/$/.test(f) && f.indexOf(location.origin) !== 0) return; // 別的網站的程式不管
    failed((e.message || '程式錯誤') + (f ? ' @ ' + f.split('/').pop().split('?')[0] + ':' + (e.lineno || 0) : ''));
  }, true);
  addEventListener('load', function () { setTimeout(function () { if (!booted()) banner(); }, WAIT_MS); });
  // 這次開成功了：清掉「已經自動試過」的記號，下次出事還能再自動試一次
  function hideLoader() { var l = document.getElementById('boot-loader'); if (l) { l.classList.add('is-done'); setTimeout(function () { l.remove(); }, 600); } }
  globalThis.__siangBootDone = function () { globalThis.__siangBooted = true; hideLoader(); try { sessionStorage.removeItem(TRIED); } catch (e) {} };
  var iv = setInterval(function () { if (booted()) { clearInterval(iv); hideLoader(); try { sessionStorage.removeItem(TRIED); } catch (e) {} var g = document.getElementById('boot-guard'); if (g) g.remove(); } }, 1000);
})();
