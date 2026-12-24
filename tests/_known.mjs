// 已經找到、等湘決定要不要修的跨系統問題（MASTER AUDIT 2026-12-24）。
// known(編號, 檢查)：檢查還沒過 → 印一行「已知」，不算失敗；檢查過了 → 報錯，提醒把 known 拿掉改成一般檢查，之後再壞就擋得住。
import assert from 'node:assert/strict';
export async function known(id, check) {
  let still = null;
  try { await check(); } catch (e) { if (!(e instanceof assert.AssertionError)) throw e; still = e; }
  if (!still) throw new Error(`${id} 已經修好了：把 known('${id}', …) 改成一般的檢查`);
  console.log(`　已知 ${id}：${String(still.message).split('\n')[0]}`);
}
