// 規則測試用：在 node 裡走真的存檔路徑（localStorage → loadState），不開瀏覽器
const box = new Map();
globalThis.localStorage ||= { getItem: (k) => box.get(k) ?? null, setItem: (k, v) => { box.set(k, String(v)); }, removeItem: (k) => { box.delete(k); }, clear: () => box.clear(), key: (i) => [...box.keys()][i] ?? null, get length() { return box.size; } };
const { loadState } = await import('../js/state.js');
export const SAVE_KEY = 'siang-collector:v1';
export function newSave() { localStorage.clear(); return loadState(); }
export function reopen(state) { localStorage.setItem(SAVE_KEY, typeof state === 'string' ? state : JSON.stringify(state)); return loadState(); }
