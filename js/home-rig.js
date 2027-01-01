// 主頁會動的居民（湘 12/23 選 C「會回應」）：用 WebGL 讓立繪呼吸、眨眼、頭髮衣襬輕輕飄，點了笑瞇瞇。不用任何外部套件。
// 兩種做法：
//   大家共用（autoRig）：身體用頁面上那張原立繪，臉和身體不動、越外圍飄越多；眨眼和笑臉是蓋在眼睛上的兩張小補丁。檔案在 assets/rigs/<編號>/，由 tools/home-rig/ 產生。
//   特別拆圖層的（home-rig-data.js 的 RIGS，目前是 136 沙發告急）：每一層各自彎、晃，還能點貓、點燈。
// def = { size, still, field, layers:[{src 或 img, box:[x0,y0,x1,y1], group}], groups:{名字:{zones, breathe, tilt, bend}}, hits }
// zones：[中心x, 中心y, 半徑x, 半徑y, 固定點x, 固定點y, 左右幅度, 上下幅度, 相位, 快慢]，座標都是 1024 畫布
import { RIGS } from './home-rig-data.js';
const MAX = 10, GRID = 28, SIZE = 1024;
const VS = `precision highp float;
attribute vec2 uv; attribute vec4 mv; uniform vec4 amp; uniform vec4 box; uniform float t, size, wind, breathe, lean, bendA; uniform vec4 tilt, bend; uniform vec2 body;
uniform vec4 zA[${MAX}], zB[${MAX}]; uniform vec2 zC[${MAX}]; varying vec2 v, p0;
void main(){ vec2 p = mix(box.xy, box.zw, uv); p0 = p; vec2 d = vec2(0.);
  float h = clamp((body.x - p.y) / max(body.y, 1.), 0., 1.);
  d.y -= breathe * h * (0.5 - 0.5 * cos(t * 1.7)); d.x += lean * h * h * sin(t * .85);
  for (int i = 0; i < ${MAX}; i++) { vec4 a = zA[i], b = zB[i]; if (a.z <= 0.) continue;
    float g = exp(-pow(dot((p - a.xy) / a.zw, (p - a.xy) / a.zw), 1.5)); float L = max(distance(a.xy, b.xy), 1.);
    float k = clamp(distance(p, b.xy) / L, 0., 1.5); float s = sin(zC[i].y * t * 1.7 + zC[i].x - k * 1.3);
    d += wind * b.zw * g * k * s; }
  float lag = p.x * .0026 + mv.x * 1.5; // 大家共用的動法：mv＝飄、呼吸、歪頭（橫、直）的份量，amp＝飄、呼吸、歪頭、搖擺的幅度
  d += amp.x * mv.x * vec2(.62 * sin(t * 1.5 - lag) + .38 * sin(t * 2.37 - lag * 1.6 + 1.), .3 * sin(t * 1.5 - lag + 1.2));
  d.y -= amp.y * mv.y * (.5 - .5 * cos(t * 1.7)); d.x += amp.w * mv.y * mv.y * sin(t * .85); d += amp.z * mv.zw;
  if (tilt.w > 0.) { float w = smoothstep(tilt.y + tilt.w, tilt.y - tilt.w, p.y); float a = tilt.z * w; vec2 q = p - tilt.xy; d += vec2(cos(a)*q.x - sin(a)*q.y, sin(a)*q.x + cos(a)*q.y) - q; }
  if (bend.z > 0.) { vec2 q = p - bend.xy; float k = clamp(length(q) / bend.z, 0., 1.2); float a = bendA * k * k; d += vec2(cos(a)*q.x - sin(a)*q.y, sin(a)*q.x + cos(a)*q.y) - q; }
  vec2 c = (p + d) / size * 2. - 1.; v = uv; gl_Position = vec4(c.x, -c.y, 0., 1.); }`;
const FS = `precision mediump float; varying highp vec2 v, p0; uniform sampler2D tex; uniform float alpha, glowA; uniform vec3 glow;
void main(){ vec4 c = texture2D(tex, v, -.7); if (glow.z > 0.) { float g = exp(-dot(p0 - glow.xy, p0 - glow.xy) / (glow.z * glow.z)); if (glowA > 0.) c.rgb += vec3(1., .72, .34) * g * glowA * c.a; else c.rgb *= 1. + g * glowA; } gl_FragColor = c * alpha; }`;

const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const clamp = (x) => Math.min(1, Math.max(0, x));
// 大家共用的動法：算出畫布上每個格點要飄多少、跟著呼吸多少、歪頭時往哪移。r.people＝每張臉 [中心x, 中心y, 兩眼距離]
// 站著的人從腳往上呼吸，外圍（頭髮、尾巴、裙擺）都會飄；帶場景的（still）只有人在動，會飄的地方看 r.hair（每格半個位元組，頭髮有多少）
export function fieldOf(r) {
  const n = GRID + 1, out = new Float32Array(n * n * 4), hair = r.hair && Uint8Array.from(atob(r.hair), (c) => c.charCodeAt(0)), reach = r.reach || 2.4;
  for (let j = 0, q = 0; j < n; j++) for (let i = 0; i < n; i++, q++) {
    const x = i * SIZE / GRID, y = j * SIZE / GRID; let far = 1e9, up = 0, puff = 0, tx = 0, ty = 0, sum = 0;
    r.people.forEach(([fx, fy, d], k) => {
      const dist = Math.hypot(x - fx, y - fy), torso = y > fy + 0.4 * d ? Math.hypot(x - fx, Math.min(0, y - fy - 1.2 * d)) - d : 1e9;
      const out1 = Math.max(0, Math.min(dist - 1.25 * d, torso)) / d; if (out1 < far) { far = out1; up = clamp((fy - y) / Math.max(1, dist)); }
      puff = Math.max(puff, r.still ? clamp((fy + 3.2 * d - y) / (4.2 * d)) * (1 - smooth(0.2, 1.6, out1)) : clamp((940 - y) / 860));
      const neck = fy + 1.15 * d, turn = (1 - smooth(neck - 0.8 * d, neck + 0.8 * d, y)) * (1 - (r.still ? smooth(2.2, 3.6, dist / d) : smooth(4, 6, dist / d)));
      const w = 1 / (dist / d + 0.3) ** 4, side = k % 2 ? -1 : 1; tx -= w * turn * (y - neck) * side; ty += w * turn * (x - fx) * side; sum += w;
    });
    const soft = r.still ? (hair ? (q % 2 ? hair[q >> 1] & 15 : hair[q >> 1] >> 4) / 15 : 0) * (1 - clamp((far - reach) / (reach * 0.42))) : clamp((935 - y) / 230);
    out.set([smooth(0, 1.8, far) * (1 - 0.6 * up) * soft, puff, tx / sum, ty / sum], q * 4);
  }
  return out;
}
// 某一層（例如眼睛補丁）的格點，從整張的格點內插出來，才會跟著臉一起動
function fieldAt(field, [x0, y0, x1, y1]) {
  const n = GRID + 1, out = new Float32Array(field.length);
  for (let j = 0, q = 0; j < n; j++) for (let i = 0; i < n; i++, q++) {
    const u = (x0 + (x1 - x0) * i / GRID) * GRID / SIZE, v = (y0 + (y1 - y0) * j / GRID) * GRID / SIZE, a = Math.min(GRID - 1, Math.floor(u)), b = Math.min(GRID - 1, Math.floor(v)), fu = u - a, fv = v - b;
    for (let c = 0; c < 4; c++) { const at = (dx, dy) => field[((b + dy) * n + a + dx) * 4 + c]; out[q * 4 + c] = (at(0, 0) * (1 - fu) + at(1, 0) * fu) * (1 - fv) + (at(0, 1) * (1 - fu) + at(1, 1) * fu) * fv; }
  }
  return out;
}

// 縮小顯示時細線才不會鋸齒、閃爍：貼圖要分好幾種大小（mipmap），手機規定邊長得是 2 的次方
function pow2(img) {
  const side = (v) => Math.min(SIZE, 2 ** Math.ceil(Math.log2(v))), w = side(img.naturalWidth), h = side(img.naturalHeight);
  if (w === img.naturalWidth && h === img.naturalHeight) return img;
  const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(img, 0, 0, w, h); return c;
}

// 先讓立繪排版和出畫，再分幀建立 WebGL。三位同住時不要同一幀編譯三套著色器、上傳三張紋理。
let nextRig = Promise.resolve();
const frame = () => new Promise(done => requestAnimationFrame(done));
async function createRig(canvas, def, base = '') {
  const imgs = await Promise.all(def.layers.map(l => l.img || new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = base + l.src; })));
  // WebKit 可能已回報載入完成，貼到第三張畫布時卻仍是透明。解碼完成前保留原圖。
  await Promise.all(imgs.map(img => img.decode?.()));
  await frame();
  await (nextRig = nextRig.then(frame));
  if (!canvas.isConnected) return null;
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' }); // 邊緣本來就是透明的，不用再抗鋸齒，省手機記憶體
  if (!gl) return null; // 不支援就繼續用原本的立繪
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); return s; };
  const prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(prog, 0, 'uv'); gl.linkProgram(prog); gl.useProgram(prog);
  const U = n => gl.getUniformLocation(prog, n), u = {}; for (const n of ['box', 't', 'size', 'wind', 'breathe', 'lean', 'bendA', 'tilt', 'bend', 'body', 'zA', 'zB', 'zC', 'alpha', 'glow', 'glowA', 'amp']) u[n] = U(n);
  const pts = [], idx = [], n = GRID + 1; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) pts.push(x / GRID, y / GRID);
  for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) { const a = y * n + x; idx.push(a, a + 1, a + n, a + 1, a + n + 1, a + n); }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pts), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'uv'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const mv = gl.getAttribLocation(prog, 'mv'), fields = def.field && def.layers.map((l) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, fieldAt(def.field, l.box), gl.STATIC_DRAW); return b; });
  if (fields) gl.enableVertexAttribArray(mv); else gl.vertexAttrib4f(mv, 0, 0, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const tex = imgs.map(i => { const x = gl.createTexture(), mip = Boolean(def.field); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, mip ? pow2(i) : i); if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    for (const [k, w] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, w); return x; });
  const pack = {}; for (const [k, g] of Object.entries(def.groups)) { const A = new Float32Array(MAX * 4), B = new Float32Array(MAX * 4), C = new Float32Array(MAX * 2);
    (g.zones || []).forEach((z, i) => { A.set(z.slice(0, 4), i * 4); B.set(z.slice(4, 8), i * 4); C.set(z.slice(8, 10), i * 2); }); pack[k] = [A, B, C]; }
  // pose：wind 風、breathe 呼吸、tilt 歪頭（弧度）、bend 尾巴（弧度）、glow 燈、show:{圖層名: 透明度}
  function draw(t, pose) {
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1f(u.t, t); gl.uniform1f(u.size, def.size); gl.uniform4fv(u.amp, pose.amp || [0, 0, 0, 0]);
    def.layers.forEach((l, i) => { const a = pose.show?.[l.name] ?? (l.hidden ? 0 : 1); if (a <= 0) return; const g = def.groups[l.group];
      if (fields) { gl.bindBuffer(gl.ARRAY_BUFFER, fields[i]); gl.vertexAttribPointer(mv, 4, gl.FLOAT, false, 0, 0); }
      gl.bindTexture(gl.TEXTURE_2D, tex[i]); gl.uniform4fv(u.box, l.box); gl.uniform1f(u.alpha, a);
      gl.uniform1f(u.wind, (g.wind ?? 1) * pose.wind); gl.uniform1f(u.breathe, (g.breathe || 0) * pose.breathe); gl.uniform1f(u.lean, (g.lean || 0) * pose.wind);
      gl.uniform2fv(u.body, g.body || [0, 1]); gl.uniform4fv(u.tilt, g.tilt ? [g.tilt[0], g.tilt[1], pose.tilt || 0, g.tilt[2]] : [0, 0, 0, 0]);
      gl.uniform4fv(u.bend, g.bend ? [...g.bend, 0] : [0, 0, 0, 0]); gl.uniform1f(u.bendA, pose.bend || 0);
      gl.uniform4fv(u.zA, pack[l.group][0]); gl.uniform4fv(u.zB, pack[l.group][1]); gl.uniform2fv(u.zC, pack[l.group][2]);
      gl.uniform3fv(u.glow, l.glow || [0, 0, 0]); gl.uniform1f(u.glowA, pose.glow || 0); gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0); });
  }
  return { draw, free: () => gl.getExtension('WEBGL_lose_context')?.loseContext() };
}

// 開了「減少動態」就不動，沿用原本的立繪。沒有特別拆圖層的居民用共用的做法（AUTO）
const AUTO = {};
export const rigFor = (no) => (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? null : Object.hasOwn(RIGS, no) ? RIGS[no] : AUTO);
async function autoRig(no, img) {
  const res = await fetch(`assets/rigs/${no}/rig.json`); if (!res.ok) throw Error(`${no} 還沒有動態檔`);
  const r = await res.json();
  if (!(img.complete && img.naturalWidth)) await new Promise((ok) => img.addEventListener('load', ok, { once: true }));
  if (/_placeholder/.test(img.src)) throw Error(`${no} 的立繪沒載到`);
  const eyes = (name) => ({ name, src: `${name}.webp?${r.v}`, box: r.eyes, group: 'all', hidden: true });
  return { size: SIZE, still: Boolean(r.still), pair: r.people.length > 1, tilt: r.tilt ?? 1, puff: r.puff ?? 1, field: fieldOf(r), groups: { all: {} },
    layers: [{ name: 'body', img, box: [0, 0, SIZE, SIZE], group: 'all' }, ...(r.eyes ? [eyes('eyes_shut'), eyes('eyes_joy')] : [])] };
}

const FRAME = 1000 / 30; // 一秒 30 格就夠順，手機比較不會燙
const ease = (from, to, k) => from + (to - from) * Math.min(1, k);
// 眨眼：隔幾秒一次，偶爾連眨兩下。回傳 0～1（閉眼程度）
function blinker(min, max, len) {
  let next = 7 + Math.random() * 2; let start = -9;
  return (t) => {
    if (t > next) { start = t; next = t + (Math.random() < 0.18 ? len + 0.13 : min + Math.random() * (max - min)); }
    const d = t - start;
    return d < 0 || d > len ? 0 : Math.min(1, d / 0.05, (len - d) / 0.06);
  };
}

// 在 .doll 裡的原立繪上面疊一張會動的畫布。準備好（畫出第一格）才換上去；失敗就呼叫 onFail（畫過才被手機收走的傳 true），畫面維持原立繪。
export function createLiveDoll(no, def, holder, onFail = () => {}) {
  const canvas = document.createElement('canvas'); canvas.className = 'doll__live'; canvas.setAttribute('aria-hidden', 'true');
  holder.append(canvas);
  let rig = null; let running = false; let dead = false; let raf = 0; let last = 0;
  let t = Math.random() * 6; let phase = 0; let wag = 0.17; let tilt = 0; let lamp = true; let lampA = 1; let joyUntil = 0; let catUntil = 0;
  const blink = blinker(2.4, 5.2, 0.19); const catBlink = blinker(4, 8, 0.55);
  const fit = () => {
    const side = Math.min(SIZE, Math.round((holder.clientWidth || 245) * Math.min(3, globalThis.devicePixelRatio || 1)));
    if (canvas.width !== side) { canvas.width = side; canvas.height = side; }
  };
  function paint(dt) {
    t += dt;
    const joy = t < joyUntil; const cat = t < catUntil;
    phase += dt * 1.5 * (cat ? 3.4 : 1);
    wag = ease(wag, cat ? 0.26 : 0.17, dt * 4); tilt = ease(tilt, joy ? 0.045 : 0, dt * 6); lampA = ease(lampA, lamp ? 1 : 0, dt * 8);
    const gust = 0.8 + 0.2 * Math.sin(t * 0.37) + 0.15 * Math.sin(t * 0.91 + 2); // 風有時大有時小
    rig.draw(t, {
      amp: def.field && [(def.still ? 8 : 11) * gust, 6.5 * def.puff, (tilt + Math.sin(t * 0.9) * 0.013) * def.tilt * (def.pair ? 0.6 : def.still ? 0.8 : 1), def.still ? 0 : 3],
      wind: 1, breathe: 1, tilt: tilt + Math.sin(t * 0.9) * 0.014, bend: Math.sin(phase) * wag + 0.03,
      glow: lampA * 0.12 * (1 + 0.35 * Math.sin(t * 1.6) + 0.12 * Math.sin(t * 7.3)) - (1 - lampA) * 0.6,
      show: { eyes_joy: joy ? 1 : 0, eyes_shut: joy ? 0 : blink(t), cat_shut: cat ? 1 : catBlink(t), fx: joy ? 0 : 0.55 + 0.45 * Math.min(1, Math.abs(Math.sin(t * 1.3)) * 2.2) },
    });
    canvas.dataset.act = joy ? 'joy' : cat ? 'cat' : ''; canvas.dataset.lamp = lamp ? 'on' : 'off';
  }
  function frame(now) {
    if (!running) return;
    raf = requestAnimationFrame(frame);
    if (now - last < FRAME - 4) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    paint(dt);
  }
  function play() {
    cancelAnimationFrame(raf);
    if (!running || !rig) return;
    fit(); paint(0); holder.classList.add('is-live');
    last = performance.now(); raf = requestAnimationFrame(frame);
  }
  function fail() { if (dead) return; const taken = Boolean(rig); api.destroy(); onFail(taken); }
  const resize = new ResizeObserver(() => { if (!running || !rig) return; fit(); paint(0); });
  const api = {
    still: () => def !== AUTO && def.still !== false, // 帶場景的不走路
    smiles: () => def !== AUTO && def.layers.some((l) => l.name === 'eyes_joy'), // 原本就閉著眼的沒有笑臉可以換
    start() { if (dead || running) return; running = true; play(); },
    stop() { running = false; cancelAnimationFrame(raf); },
    destroy() { if (dead) return; dead = true; api.stop(); resize.disconnect(); holder.classList.remove('is-live'); canvas.remove(); rig?.free(); },
    live: () => Boolean(rig) && !dead,
    joy() { joyUntil = t + 2; },
    // 點到哪裡就有什麼反應；鍵盤按的沒有座標，當作點她
    tap(event) {
      const r = canvas.getBoundingClientRect();
      const x = (event.clientX - r.left) / r.width * SIZE; const y = (event.clientY - r.top) / r.height * SIZE;
      const hit = event.detail && def.hits ? def.hits.find(([, x0, y0, x1, y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1)?.[0] : null;
      if (hit === 'lamp') lamp = !lamp; else if (hit === 'cat') catUntil = t + 2.4; else api.joy();
    },
  };
  canvas.addEventListener('webglcontextlost', fail); // 手機記憶體不夠時會被收走：換回原立繪
  fit();
  (def === AUTO ? autoRig(no, holder.querySelector('img')) : Promise.resolve(def)).then((ready) => { def = ready; return dead ? null : createRig(canvas, def, `assets/rigs/${no}/`); }).then((made) => {
    if (dead) { made?.free(); return; }
    if (!made) { fail(); return; }
    rig = made; resize.observe(holder); play();
  }).catch(fail);
  return api;
}
