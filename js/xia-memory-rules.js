// 夏宅《記憶修復｜大哥的抽屜》（湘 12/24 企劃，1/17 大哥生日）的規則：找碎片 → 拼圖 → 看回憶 → 擺進大哥房間。不替他改變人生，只把東西拼回來。
// 台詞 xia-memory-du.js、畫面 xia-memory-ui.js、劇場 xia-theater.js memoryStory。
// 存檔 state.xia.memory：{ at:'intro'｜信物 id｜'ending'｜'end'＝現在在哪一段, act＝看到第幾幕（從 0 算）, packs＝這一樣拿到幾包碎片, solved＝拼好了沒, job／meal＝哪一天拿過那一包, hung{id:時間}＝擺進房間的 }
import { BROTHERS } from './xia-data.js';
export const KEEPS = ['key', 'foil', 'promise', 'seat', 'pig'];
export const PACKS = 3; // 一樣三包；每天大哥打工一包、全家吃晚餐一包
export const OPENS = '2027-01-17';
const OPENS_MS = Date.parse(`${OPENS}T00:00:00+08:00`);
export const memoryOn = (now = Date.now()) => Number(now) >= OPENS_MS || Boolean(globalThis.__SIANG_TEST__); // 湘 1/2「上」→ 大哥生日 1/17 00:00（台灣）正式服自己開
export const memoryReady = (x, now = Date.now()) => memoryOn(now) && (x.chapter >= 7 || Boolean(globalThis.__SIANG_TEST__)); // 正式服要第一季看完
const PLACES = ['intro', ...KEEPS, 'ending', 'end'];
const n0 = (v, max) => Math.max(0, Math.min(max, Math.floor(Number.isFinite(v) ? v : 0)));
const str = (v) => (typeof v === 'string' ? v : '');
export function ensureMemory(o) {
  const m = o && typeof o === 'object' ? o : {}; const at = PLACES.includes(m.at) ? m.at : 'intro'; const packs = n0(m.packs, PACKS);
  return { at, act: n0(m.act, 40), packs, solved: Boolean(m.solved) && packs >= PACKS, job: str(m.job), meal: str(m.meal),
    hung: Object.fromEntries(Object.entries(m.hung && typeof m.hung === 'object' ? m.hung : {}).filter(([k, v]) => KEEPS.includes(k) && typeof v === 'string')) };
}
export const isKeep = (m) => KEEPS.includes(m.at);
// 還能不能拿：'got' 今天拿過了、'ready' 可以拿、'' 還沒做到
export const jobPack = (x, m, day) => (m.job === day ? 'got' : x.log?.[day]?.du?.length ? 'ready' : '');
export const mealPack = (x, m, day) => (m.meal === day ? 'got' : x.dinner?.date === day && BROTHERS.every((b) => x.dinner.ate.includes(b)) ? 'ready' : '');
// 拿一包；force＝測試服直接拿。回傳第幾包（1～3），拿不到回 0
export function takePack(x, m, kind, day, force = false) {
  if (!isKeep(m) || m.packs >= PACKS || (kind !== 'job' && kind !== 'meal')) return 0;
  if (!force) { if ((kind === 'job' ? jobPack : mealPack)(x, m, day) !== 'ready') return 0; m[kind] = day; }
  m.packs += 1; return m.packs;
}
export function solve(m) { if (!isKeep(m) || m.packs < PACKS) return false; m.solved = true; m.act = 0; return true; }
export const canWatch = (m) => m.at === 'intro' || m.at === 'ending' || (isKeep(m) && m.solved);
// 看到第 act 幕、這一段一共 total 幕。看完就往下一段走，回傳剛擺進房間的那一樣（小豬要等尾聲看完）
export function watched(m, act, total, at = new Date().toISOString()) {
  if (!canWatch(m)) return '';
  if (act < total) { m.act = Math.max(m.act, act); return ''; }
  const was = m.at; const next = PLACES[PLACES.indexOf(was) + 1]; const hang = was === 'ending' ? 'pig' : was !== 'intro' && was !== 'pig' ? was : '';
  if (hang) m.hung[hang] ||= at;
  Object.assign(m, { at: next, act: 0, packs: 0, solved: false }); return hang;
}
