// 主頁會動的居民（湘 12/23 選 C，目前只在測試服）：把拆好的圖層疊起來，用 WebGL 讓每一層各自彎、晃、眨眼。不用任何外部套件。
// def = { size, layers:[{src, box:[x0,y0,x1,y1], group, show}], groups:{名字:{zones, breathe, tilt, bend}}, glow }
// zones：[中心x, 中心y, 半徑x, 半徑y, 固定點x, 固定點y, 左右幅度, 上下幅度, 相位, 快慢]，座標都是 1024 畫布
import { RIGS } from './home-rig-data.js';
const MAX = 10, GRID = 28;
const VS = `precision highp float;
attribute vec2 uv; uniform vec4 box; uniform float t, size, wind, breathe, lean, bendA; uniform vec4 tilt, bend; uniform vec2 body;
uniform vec4 zA[${MAX}], zB[${MAX}]; uniform vec2 zC[${MAX}]; varying vec2 v, p0;
void main(){ vec2 p = mix(box.xy, box.zw, uv); p0 = p; vec2 d = vec2(0.);
  float h = clamp((body.x - p.y) / max(body.y, 1.), 0., 1.);
  d.y -= breathe * h * (0.5 - 0.5 * cos(t * 1.7)); d.x += lean * h * h * sin(t * .85);
  for (int i = 0; i < ${MAX}; i++) { vec4 a = zA[i], b = zB[i]; if (a.z <= 0.) continue;
    float g = exp(-pow(dot((p - a.xy) / a.zw, (p - a.xy) / a.zw), 1.5)); float L = max(distance(a.xy, b.xy), 1.);
    float k = clamp(distance(p, b.xy) / L, 0., 1.5); float s = sin(zC[i].y * t * 1.7 + zC[i].x - k * 1.3);
    d += wind * b.zw * g * k * s; }
  if (tilt.w > 0.) { float w = smoothstep(tilt.y + tilt.w, tilt.y - tilt.w, p.y); float a = tilt.z * w; vec2 q = p - tilt.xy; d += vec2(cos(a)*q.x - sin(a)*q.y, sin(a)*q.x + cos(a)*q.y) - q; }
  if (bend.z > 0.) { vec2 q = p - bend.xy; float k = clamp(length(q) / bend.z, 0., 1.2); float a = bendA * k * k; d += vec2(cos(a)*q.x - sin(a)*q.y, sin(a)*q.x + cos(a)*q.y) - q; }
  vec2 c = (p + d) / size * 2. - 1.; v = uv; gl_Position = vec4(c.x, -c.y, 0., 1.); }`;
const FS = `precision mediump float; varying highp vec2 v, p0; uniform sampler2D tex; uniform float alpha, glowA; uniform vec3 glow;
void main(){ vec4 c = texture2D(tex, v); if (glow.z > 0.) { float g = exp(-dot(p0 - glow.xy, p0 - glow.xy) / (glow.z * glow.z)); if (glowA > 0.) c.rgb += vec3(1., .72, .34) * g * glowA * c.a; else c.rgb *= 1. + g * glowA; } gl_FragColor = c * alpha; }`;

async function createRig(canvas, def, base = '') {
  const imgs = await Promise.all(def.layers.map(l => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = base + l.src; })));
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true });
  if (!gl) return null; // 不支援就繼續用原本的立繪
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); return s; };
  const prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); gl.useProgram(prog);
  const U = n => gl.getUniformLocation(prog, n), u = {}; for (const n of ['box', 't', 'size', 'wind', 'breathe', 'lean', 'bendA', 'tilt', 'bend', 'body', 'zA', 'zB', 'zC', 'alpha', 'glow', 'glowA']) u[n] = U(n);
  const pts = [], idx = [], n = GRID + 1; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) pts.push(x / GRID, y / GRID);
  for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) { const a = y * n + x; idx.push(a, a + 1, a + n, a + 1, a + n + 1, a + n); }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pts), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'uv'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const tex = imgs.map(i => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i);
    for (const [k, w] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, w); return x; });
  const pack = {}; for (const [k, g] of Object.entries(def.groups)) { const A = new Float32Array(MAX * 4), B = new Float32Array(MAX * 4), C = new Float32Array(MAX * 2);
    (g.zones || []).forEach((z, i) => { A.set(z.slice(0, 4), i * 4); B.set(z.slice(4, 8), i * 4); C.set(z.slice(8, 10), i * 2); }); pack[k] = [A, B, C]; }
  // pose：wind 風、breathe 呼吸、tilt 歪頭（弧度）、bend 尾巴（弧度）、glow 燈、show:{圖層名: 透明度}
  function draw(t, pose) {
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1f(u.t, t); gl.uniform1f(u.size, def.size);
    def.layers.forEach((l, i) => { const a = pose.show?.[l.name] ?? (l.hidden ? 0 : 1); if (a <= 0) return; const g = def.groups[l.group];
      gl.bindTexture(gl.TEXTURE_2D, tex[i]); gl.uniform4fv(u.box, l.box); gl.uniform1f(u.alpha, a);
      gl.uniform1f(u.wind, (g.wind ?? 1) * pose.wind); gl.uniform1f(u.breathe, (g.breathe || 0) * pose.breathe); gl.uniform1f(u.lean, (g.lean || 0) * pose.wind);
      gl.uniform2fv(u.body, g.body || [0, 1]); gl.uniform4fv(u.tilt, g.tilt ? [g.tilt[0], g.tilt[1], pose.tilt || 0, g.tilt[2]] : [0, 0, 0, 0]);
      gl.uniform4fv(u.bend, g.bend ? [...g.bend, 0] : [0, 0, 0, 0]); gl.uniform1f(u.bendA, pose.bend || 0);
      gl.uniform4fv(u.zA, pack[l.group][0]); gl.uniform4fv(u.zB, pack[l.group][1]); gl.uniform2fv(u.zC, pack[l.group][2]);
      gl.uniform3fv(u.glow, l.glow || [0, 0, 0]); gl.uniform1f(u.glowA, pose.glow || 0); gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0); });
  }
  return { draw, free: () => gl.getExtension('WEBGL_lose_context')?.loseContext() };
}

// 有拆圖、在測試服、沒開「減少動態」才動；其他情況沿用原本的立繪
export const rigFor = (no) => (globalThis.__SIANG_TEST__ && !globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches && Object.hasOwn(RIGS, no) ? RIGS[no] : null);

const FRAME = 1000 / 30; // 一秒 30 格就夠順，手機比較不會燙
const ease = (from, to, k) => from + (to - from) * Math.min(1, k);
// 眨眼：隔幾秒一次，偶爾連眨兩下。回傳 0～1（閉眼程度）
function blinker(min, max, len) {
  let next = 1 + Math.random() * 2; let start = -9;
  return (t) => {
    if (t > next) { start = t; next = t + (Math.random() < 0.18 ? len + 0.13 : min + Math.random() * (max - min)); }
    const d = t - start;
    return d < 0 || d > len ? 0 : Math.min(1, d / 0.05, (len - d) / 0.06);
  };
}

// 在 .doll 裡的原立繪上面疊一張會動的畫布。準備好（畫出第一格）才換上去；失敗就呼叫 onFail，畫面維持原立繪。
export function createLiveDoll(no, def, holder, onFail = () => {}) {
  const canvas = document.createElement('canvas'); canvas.className = 'doll__live'; canvas.setAttribute('aria-hidden', 'true');
  holder.append(canvas);
  let rig = null; let running = false; let dead = false; let raf = 0; let last = 0;
  let t = 0; let phase = 0; let wag = 0.17; let tilt = 0; let lamp = true; let lampA = 1; let joyUntil = 0; let catUntil = 0;
  const blink = blinker(2.4, 5.2, 0.19); const catBlink = blinker(4, 8, 0.55);
  const fit = () => {
    const side = Math.min(def.size, Math.round((holder.clientWidth || 245) * Math.min(3, globalThis.devicePixelRatio || 1)));
    if (canvas.width !== side) { canvas.width = side; canvas.height = side; }
  };
  function paint(dt) {
    t += dt;
    const joy = t < joyUntil; const cat = t < catUntil;
    phase += dt * 1.5 * (cat ? 3.4 : 1);
    wag = ease(wag, cat ? 0.26 : 0.17, dt * 4); tilt = ease(tilt, joy ? 0.045 : 0, dt * 6); lampA = ease(lampA, lamp ? 1 : 0, dt * 8);
    rig.draw(t, {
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
  function play() { cancelAnimationFrame(raf); if (!running || !rig) return; last = performance.now(); raf = requestAnimationFrame(frame); }
  function fail() { if (dead) return; api.destroy(); onFail(); }
  const resize = new ResizeObserver(() => { if (!rig) return; fit(); paint(0); });
  const api = {
    start() { if (dead || running) return; running = true; play(); },
    stop() { running = false; cancelAnimationFrame(raf); },
    destroy() { if (dead) return; dead = true; api.stop(); resize.disconnect(); holder.classList.remove('is-live'); canvas.remove(); rig?.free(); },
    live: () => Boolean(rig) && !dead,
    joy() { joyUntil = t + 2; },
    // 點到哪裡就有什麼反應；鍵盤按的沒有座標，當作點她
    tap(event) {
      const r = canvas.getBoundingClientRect();
      const x = (event.clientX - r.left) / r.width * def.size; const y = (event.clientY - r.top) / r.height * def.size;
      const hit = event.detail ? def.hits.find(([, x0, y0, x1, y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1)?.[0] : null;
      if (hit === 'lamp') lamp = !lamp; else if (hit === 'cat') catUntil = t + 2.4; else api.joy();
    },
  };
  canvas.addEventListener('webglcontextlost', fail); // 手機記憶體不夠時會被收走：換回原立繪
  fit();
  createRig(canvas, def, `assets/rigs/${no}/`).then((made) => {
    if (dead) { made?.free(); return; }
    if (!made) { fail(); return; }
    rig = made; fit(); paint(0); holder.classList.add('is-live'); resize.observe(holder); play();
  }).catch(fail);
  return api;
}
