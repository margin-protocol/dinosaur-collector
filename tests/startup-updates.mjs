// 公開更新紀錄只能在這次 GET 核對為 304 時沿用舊內容。時間使用本次伺服器回應。
import assert from 'node:assert/strict';
import { loadChangelog, serverTime } from '../js/updates.js';

const original = { caches: globalThis.caches, fetch: globalThis.fetch };
let cached, reply, sent;
const cache = {
  async match() { return cached?.clone(); },
  async put(key, res) { assert.equal(key, 'changelog.json'); cached = res; },
};
try {
  globalThis.caches = { open: async () => cache };
  globalThis.fetch = async (url, options) => {
    assert.equal(url, 'changelog.json');
    assert.equal(options.cache, 'no-store');
    sent = options.headers['If-None-Match'];
    return reply;
  };
  const release = version => [{ version, items: ['更新'] }];
  reply = Response.json(release('1'), { headers: { etag: '"v1"' } });
  assert.deepEqual(await loadChangelog(), release('1'));
  assert.equal(sent, undefined);
  const now = 'Fri, 01 Jan 2027 00:00:00 GMT';
  reply = new Response(null, { status: 304, headers: { date: now } });
  assert.deepEqual(await loadChangelog(), release('1'));
  assert.equal(sent, '"v1"');
  assert.equal(serverTime.serverMs, Date.parse(now));
  reply = new Response(null, { status: 503 });
  assert.deepEqual(await loadChangelog(), []);
  reply = Response.json(release('2'), { headers: { etag: '"v2"', 'cache-control': 'no-store' } });
  assert.deepEqual(await loadChangelog(), release('2'));
  assert.equal(cached.headers.get('etag'), '"v1"');
  reply = Response.json(release('3'), { headers: { etag: '"v3"' } });
  assert.deepEqual(await loadChangelog(), release('3'));
  assert.equal(cached.headers.get('etag'), '"v3"');
  globalThis.caches = undefined;
  reply = Response.json(release('4'));
  assert.deepEqual(await loadChangelog(), release('4'));
  assert.equal(sent, undefined);
  console.log('startup updates: conditional GET, server clock, no-store, no cache PASS');
} finally {
  Object.assign(globalThis, original);
}
