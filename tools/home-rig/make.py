#!/usr/bin/env python3
"""主頁會動的居民：從原立繪做出動態檔 assets/rigs/<編號>/（湘 12/23「可以大家都有嗎」）。

  python3 tools/home-rig/make.py look 160                放大臉，附座標格線，用來讀眼頭、眼尾
  python3 tools/home-rig/make.py add 160 --eyes 眼頭x,y,眼尾x,y,眼頭x,y,眼尾x,y [--scene]
                                                          新居民：先畫面左邊那隻眼睛、再右邊；登記到 people.json 並做出動態檔
  python3 tools/home-rig/make.py 160 037                 重做這幾位（立繪換過、臉沒有移動時用這個就好）
  python3 tools/home-rig/make.py all                     全部重做（約一分鐘）

add 的其他選項：
  --scene              圖裡有沙發、車子、舞台、背景：留在原地不走路，只有人在動
  --long               帶場景的男生留長髮（預設當短髮，才不會連背景一起飄）
  --closed 中心x,y,寬   本來就閉著眼：不做眨眼，寫臉的中心和兩眼距離
  --round x,y,半寬,半高,斜度;…   動物、玩偶的圓眼睛（一隻一組）
  只看得到一隻眼睛：看不到的那隻寫 -,-,-,-

每次都會出檢查圖 /tmp/home-rig/check-*.png（原圖｜眨眼｜笑瞇瞇｜會飄的地方塗藍），一定要放大看過：
眼睛有沒有殘留、眼鏡框有沒有斷、瀏海有沒有破。眼睛怪就重讀 --eyes 再 add 一次；救不了的用 --closed。
半睜的眼睛、戴眼鏡的，上下緣常常量錯：直接改 people.json 的 at／top／bottom，框壓在眼睛上的再加 rim（沿著框的座標），然後只跑編號重做。
檢查圖塗藍的地方連背景都算進去（深色葉子、屋頂）：在 people.json 加 hairbox [x0,y0,x1,y1] 框住頭髮（例：167）。
需要 python 套件 opencv-python-headless、numpy、pillow，還有 node（讀 js/eggs.js 的名單）。
"""
import argparse, base64, json, math, os, subprocess, sys, zlib
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent; ROOT = HERE.parents[1]
OUT = ROOT / 'assets/rigs'; DATA = HERE / 'people.json'; SHOW = Path('/tmp/home-rig')
K = 3   # 眼睛小圖放大幾倍
N = 29  # 格點數，跟 js/home-rig.js 的 GRID + 1 一樣
cv2.setNumThreads(1)
# 閉眼的線條：取自居民自己的閉眼立繪（笑眼 107、閉眼 085），拉直成一條再彎回每個人的角度
STAMP = {n: cv2.imread(str(HERE / f'stamp-{n}.png'), cv2.IMREAD_UNCHANGED).astype(np.float32) for n in ('joyL', 'joyR', 'shutL', 'shutR')}


def cast():
    js = ("globalThis.__SIANG_TEST__=true;globalThis.localStorage={getItem:()=>null,setItem(){},removeItem(){}};const m=await import('./js/eggs.js');"
          "console.log(JSON.stringify(Object.keys(m.CHARACTERS).map(no=>{const c=m.CHARACTERS[no];return [no,{he:!!c.he,src:m.characterSources(c.image)}]})))")
    rows = json.loads(subprocess.run(['node', '--input-type=module', '-e', js], cwd=ROOT, check=True, capture_output=True, text=True).stdout)
    return {no: {'he': c['he'], 'file': next(ROOT / s for s in c['src'] if (ROOT / s).exists())} for no, c in rows}


def load(file):
    im = cv2.imread(str(file), cv2.IMREAD_UNCHANGED)
    if im.shape[2] == 3: im = np.dstack([im, np.full(im.shape[:2], 255, np.uint8)])
    return im if im.shape[0] == 1024 else cv2.resize(im, (1024, 1024), interpolation=cv2.INTER_AREA)


def flat(im, bg=(84, 66, 70)):
    a = im[..., 3:].astype(np.float32) / 255
    return (im[..., :3] * a + np.array(bg) * (1 - a)).astype(np.uint8)


blur = lambda x, s: cv2.GaussianBlur(x, (0, 0), s)
def ramp(x, a, b): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


# ---------- 量眼睛 ----------
# 眼睛記成 at [中心x, 中心y, 半長]、side（-1 畫面左邊、1 右邊）、tilt 傾斜角度、top／bottom 上下緣（拋物線）、mid 中心微調；
# 後面都在「轉正、以半長為 1」的小圖裡算：U 往右、V 往下。
def patch(rgb, cx, cy, tilt, hw, hh):
    W, H = int(2 * hw * K), int(2 * hh * K); t = math.radians(tilt); c, s = math.cos(t) / K, math.sin(t) / K
    M = np.array([[c, -s, cx - (c * W / 2 - s * H / 2)], [s, c, cy - (s * W / 2 + c * H / 2)]], np.float32)
    return cv2.warpAffine(rgb, M, (W, H), flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE), M


def crop(rgb, e):
    cx, cy, a = e['at']; p, M = patch(rgb, cx, cy, e['tilt'], a * 2.3, a * 2.0); lab = cv2.cvtColor(p, cv2.COLOR_BGR2LAB).astype(np.float32); H, W = p.shape[:2]
    U, V = np.meshgrid((np.arange(W) + .5 - W / 2) / K / a, (np.arange(H) + .5 - H / 2) / K / a); L = lab[..., 0]
    ring = (np.hypot((U + e['side'] * .3) / 1.6, V / 1.6) < 1) & ((V > .75) | (V < -.95)); ok = ring & (L > np.percentile(L[ring], 55))  # 眼睛周圍的亮色＝膚色
    if e.get('skin'):
        near = ring & (np.abs(lab - np.array(e['skin'])).max(-1) < 20); ok = near if near.sum() > 200 else np.zeros_like(ring)
    skin = np.median(lab[ok], axis=0) if ok.any() else np.array(e['skin'], np.float32)
    d = np.sqrt((((lab - skin) * np.array([1.0, 1.3, 1.3])) ** 2).sum(-1))
    return dict(p=p, M=M, lab=lab, U=U, V=V, skin=skin, d=d, g=blur(d, 1.0), a=a, side=e['side'])


def curve(u, v, w, prior, stiff, tol=.05):  # 抗雜點的拋物線
    A = np.vander(u, 3); n = max(1, w.sum()); base = np.array([prior[0], prior[1], 0])
    if w.sum() < 8: return np.array(prior + (0,), float) if len(prior) < 3 else np.array(prior, float)
    c = np.array([prior[0], prior[1], np.median(v[w > 0] - A[w > 0] @ base)])
    for i in range(15):
        r = np.abs(v - A @ c); ww = w / (1 + (r / (tol * (3 if i < 4 else 1))) ** 2); R = np.diag([*stiff, 1e-6]) * n / 50
        c = np.linalg.solve(A.T @ (A * ww[:, None]) + R, A.T @ (v * ww) + R @ base)
    return c


def edges(o):  # 上緣：從眼珠往上走到皮膚；下緣：從睫毛往下，遇到第一段皮膚就停（才不會抓到眼鏡框、痣）
    g, a = o['g'], o['a'] * K; H, W = g.shape; u = o['U'][0]; at = lambda v: int(np.clip(H / 2 + v * a, 0, H - 1)); run = max(3, int(.055 * a)); gap = max(3, int(.075 * a))
    top = np.full(W, np.nan); bot = np.full(W, np.nan)
    for x in np.flatnonzero(np.abs(u) <= 1.05):
        n = 0; dark = False
        for y in range(at(.15), at(-1.4), -1):
            dark |= g[y, x] > 75; n = n + 1 if dark and g[y, x] < 34 else 0
            if n >= run: top[x] = (y + run - H / 2) / a; break
    ct = curve(u, np.nan_to_num(top), np.where(np.isnan(top) | (np.abs(u) > .95), 0, 1.0), (.32, 0), (12, 5))
    for x in np.flatnonzero(np.abs(u) <= .8):
        y = last = at(np.polyval(ct, u[x]) + .14); miss = 0
        while y < at(1.1) and miss < gap:
            if g[y, x] > 30: last = y; miss = 0
            else: miss += 1
            y += 1
        bot[x] = (last + 1 - H / 2) / a
    ok = ~np.isnan(bot); low = np.percentile(bot[ok] + .28 * u[ok] ** 2, 72) if ok.any() else .4
    return ct, np.array([-.28, 0, np.clip(low, ct[2] + .3, 1.3)])


def corners(rgb, pts):  # 新居民：眼頭、眼尾座標 → 眼睛
    eyes = []
    for side, q in ((-1, pts[:4]), (1, pts[4:])):
        if None in q: continue
        l, r = (q[2:], q[:2]) if side < 0 else (q[:2], q[2:]); eyes.append({'at': [(l[0] + r[0]) / 2, (l[1] + r[1]) / 2, math.dist(l, r) / 2], 'side': side, 'tilt': round(math.degrees(math.atan2(r[1] - l[1], r[0] - l[0])), 1), 'span': 1})
    skins = [crop(rgb, e)['skin'] for e in eyes]; skin = [round(float(v), 1) for v in max(skins, key=lambda s: s[0])]
    for e in eyes:  # 量兩次：第一次把中心移到眼睛正中間
        e['skin'] = skin; ct, cb = edges(crop(rgb, e)); dv = float(np.clip((ct[2] + cb[2]) / 2 + .02, -.45, .6)); t = math.radians(e['tilt']); a = e['at'][2]
        e['at'] = [round(e['at'][0] - a * dv * math.sin(t), 3), round(e['at'][1] + a * dv * math.cos(t), 3), round(a, 3)]
        ct, cb = edges(crop(rgb, e)); e.update(top=[round(float(v), 4) for v in ct], bottom=[round(float(v), 4) for v in cb])
    return eyes


# ---------- 畫閉起來的眼睛 ----------
def skin_fill(o, vt, vb):  # 用附近的皮膚補滿眼睛（避開眼珠和反光）
    p = o['p'].astype(np.float32); m = ((o['d'] < 24) & (o['lab'][..., 0] < o['skin'][0] + 9)).astype(np.float32); a = o['a'] * K; U, V = o['U'], o['V']; H, W = m.shape
    m[(np.abs(U - o['mid']) < 1.12) & (V > vt - .1) & (V < vb + .12)] = 0; m = cv2.erode(m * (np.hypot(U / 2.1, V / 1.8) < 1), np.ones((3, 3)))
    f = 4 if a * .16 > 10 else 2; q = cv2.resize(np.dstack([p * m[..., None], m]).astype(np.float32), (max(1, W // f), max(1, H // f)), interpolation=cv2.INTER_AREA); s = np.zeros_like(q)
    for k, w in ((.16, 1), (.32, .05), (.8, .002)): s += w * blur(q, k * a / f)
    s = cv2.resize(s, (W, H), interpolation=cv2.INTER_LINEAR); return s[..., :3] / np.maximum(s[..., 3], 1e-6)[..., None]


def loose_hair(o, vt, vb):  # 垂在眼睛旁邊的髮絲：細長的深色線，留著不要蓋掉
    U, V = o['U'], o['V']; out = (U - o['mid']) * o['side']; n = (o['g'] > 42).astype(np.uint8); n[(out < .98) & (out > -1.3) & (V > vt - .40) & (V < vb + .16)] = 0
    r = (int(.55 * o['a'] * K) | 1) // 2; keep = np.zeros_like(n)
    for g in range(40, 141, 10):
        k = np.zeros((2 * r + 1,) * 2, np.uint8); dx, dy = r * math.cos(math.radians(g)), r * math.sin(math.radians(g))
        cv2.line(k, (int(round(r - dx)), int(round(r - dy))), (int(round(r + dx)), int(round(r + dy))), 1, 1); keep |= cv2.morphologyEx(n, cv2.MORPH_OPEN, k)
    return keep


def lashes(o, down):  # 又黑又連在一起的那一塊＝睫毛（含往上翹的尖）
    L = blur(o['lab'][..., 0], 1.1); U, V = o['U'], o['V']; vt = np.polyval(o['top'], np.clip(U, -1.2, 1.2)); core = (np.abs(U - o['mid']) < .7) & (V > vt - .02) & (V < vt + .2)
    dark = np.percentile(L[core], 25); m = ((L < dark + (o['skin'][0] - dark) * .24) & (V > vt - .44) & (V < vt + down)).astype(np.uint8)
    n, lb = cv2.connectedComponents(m, connectivity=8); s = np.bincount(lb[core & (m > 0)], minlength=n); s[0] = 0; return lb == s.argmax()


def close_eye(o, mode, e, he):
    p = o['p'].astype(np.float32); a = o['a'] * K; H, W = o['U'].shape; Uc = o['U'] - o['mid']; V = o['V']; out = Uc * o['side']; u = o['U'][0]; g = o['g'].astype(np.float32)
    vt, vb = np.polyval(o['top'], o['U']), np.polyval(o['bottom'], o['U']); t0, b0 = np.polyval(o['top'], o['mid']), np.polyval(o['bottom'], o['mid']); span = e.get('span'); rel = V - vt
    fill = skin_fill(o, vt, vb); hair = blur(loose_hair(o, vt, vb).astype(np.float32), 1.6); inner = e.get('inner', 1.17 if span else 1.34); outer = inner + .06 if span else inner
    inside = ramp(np.where(out > 0, outer - out, inner + out), 0, .10)
    # 每一欄從睫毛上緣往上找第一段皮膚：找得到＝瀏海在上面自己收尾了，從那裡開始清；找不到＝瀏海直接蓋到眼睛，那幾欄要補髮尾
    rows = np.arange(-.05, -.47, -.018); lid = np.polyval(o['top'], u); across = lambda n: np.tile(np.arange(W, dtype=np.float32), (n, 1)); down = lambda vs: np.stack([(lid + v) * a + H / 2 - .5 for v in vs]).astype(np.float32)
    pick = lambda im, vs: cv2.remap(im, across(len(vs)), down(vs), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    skin = pick(cv2.blur(g, (3, 3)), rows) < 27; skin = skin & np.vstack([skin[1:], skin[-1:]]); has = skin.any(0); start = np.where(has, rows[np.where(has, skin.argmax(0), 0)], -.05).astype(np.float32)
    fringe = (cv2.medianBlur(((~has) * 255).astype(np.uint8)[None].repeat(3, 0), min(max(3, int(.05 * a) | 1), 31))[1] > 127).astype(np.float32)
    if e.get('nofringe'): fringe = fringe * 0; start = start * 0 - .24
    start = cv2.GaussianBlur(np.where(fringe > .5, -.05, np.where(has, start, -.2)).astype(np.float32)[None], (0, 0), .03 * a + .5)
    # 眼尾翹出去的睫毛：確定是獨立的一小撮（沒有連到頭髮）才一起清
    low = e.get('lashdown', .55); far = e.get('lashout', 1.6); c = lashes(o, low); wing = c & (out > 1.12); joined = 'lashout' not in e and ((wing & (out > 1.52)).any() or wing.sum() / a ** 2 > .17)
    c = lashes(o, .30) if joined else c & (out < far) & (rel < low); reach = inside if joined else ramp(np.where(out > 0, far - out, inner + out), 0, .10)
    c = cv2.dilate(c.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * max(1, int(.06 * a)) + 1,) * 2)).astype(np.float32)
    zone = np.maximum(ramp(rel, start - .01, start + .06) * ramp(vb + e.get('under', .22) - V, 0, .08) * inside,
                      blur(c, 1.4) * ramp(rel, -.46, -.42) * ramp(np.maximum(vb + .2, vt + .75 * (out > .95)) - V, 0, .05) * reach)
    # 補髮尾：寬的瀏海拆成好幾撮、長短不一、往下收尖；顏色取同一欄上面一點的頭髮
    color = pick(p, [-.40 - j * .02 for j in range(6)]).mean(0); tip = np.zeros(W); xs = np.flatnonzero(fringe > .45); rng = np.random.default_rng(int(abs(o['M'][0, 2])) % 997)
    for run in (np.split(xs, np.flatnonzero(np.diff(xs) > 1) + 1) if len(xs) else []):
        w = len(run) / a; n = max(1, int(round(w / .36))); cut = np.linspace(0, 1, n + 1); cut[1:-1] += rng.uniform(-.18, .18, n - 1) / n if n > 1 else 0; t = (np.arange(len(run)) + .5) / len(run)
        for j in range(n):
            q = (t >= cut[j]) & (t < cut[j + 1]); z = (t[q] - cut[j]) / (cut[j + 1] - cut[j]); peak = rng.uniform(.3, .7); tip[run[q]] = .36 * min(1, w / n / .26) * rng.uniform(.6, 1) * np.where(z < peak, z / peak, (1 - z) / (1 - peak)) ** .8 - .02
    d = tip[None] - (rel + .02); tail = ramp(d, -.012, .02) * (fringe[None] > .45); rim = tail * (1 - ramp(d, .02, .075)) * ramp(rel, -.02, .05); tail = blur(tail.astype(np.float32), .8)[..., None]
    fill = fill * (1 - tail) + color[None] * (1 - .28 * blur(rim.astype(np.float32), .8))[..., None] * tail
    zone = zone * (1 - np.clip(hair * 1.3, 0, 1)); img = p * (1 - zone[..., None]) + fill * zone[..., None]
    # 蓋上閉眼的線：眨眼在下緣、往下彎；笑瞇瞇在中間偏下、往上拱。男生拿掉往上翹的睫毛尖
    wide = .97 if span else 1.08; c0, c2, tall = (b0 - .10, -.13, .8) if mode == 'shut' else (t0 + np.clip(b0 - t0, .34, 1.7) * .70, .36, 1); slope = (o['top'][1] + o['bottom'][1]) * .5
    S = (V - (c0 + c2 * Uc ** 2 + slope * Uc)) / wide / tall; s = cv2.remap(STAMP[mode + ('L' if o['side'] < 0 else 'R')], ((Uc / wide + 1.25) / 2.5 * 299).astype(np.float32), ((S + .75) / 1.2 * 159).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=(0, 0, 0, 0))
    al = s[..., 3] / 255 * (ramp(S, -.30, -.24) if he else 1) * .96 * (1 - np.clip(hair * 1.2, 0, 1) * .9)
    if e.get('rim'):  # 眼鏡框壓在眼睛上：沿著框留一條原圖，閉眼時框才不會斷
        q = (np.array(e['rim']) - o['M'][:, 2]) @ np.linalg.inv(o['M'][:, :2]).T; line = np.zeros((H, W), np.uint8); cv2.polylines(line, [np.int32(q * 8)], False, 255, int(1.3 * K), cv2.LINE_AA, 3); keep = 1 - blur(line.astype(np.float32) / 255, .6); zone = zone * keep; al = al * keep; img = p * (1 - zone[..., None]) + fill * zone[..., None]
    core = (np.abs(Uc) < .8) & (V > vt) & (V < vt + .2); Lc = o['lab'][..., 0]; dark = np.median(p[core & (Lc <= np.percentile(Lc[core], 40))], axis=0) if core.sum() > 20 else np.array([45, 38, 55.])  # 線的顏色往她自己的睫毛靠
    ink = np.clip(s[..., :3] * (np.minimum(dark, 120) + 18) / (np.array([50, 42, 68.]) + 18), 0, 255) * .6 + s[..., :3] * .4
    img = img * (1 - al[..., None]) + ink * al[..., None]; mask = np.maximum(zone, al)
    if e.get('strand') and o['side'] < 0:  # 001～061 共用的臉：有一絲頭髮橫過左眼，畫回來
        q = np.array([(1.0, -.60), (.96, -.34), (.86, -.05), (.68, .22), (.45, .52), (.17, .82), (-.12, 1.07), (-.5, 1.25)]); q = np.stack([np.interp(np.linspace(0, 1, 40), np.linspace(0, 1, 8), q[:, j]) for j in (0, 1)], 1)
        q = np.stack([cv2.GaussianBlur(q[:, j][None].astype(np.float32), (0, 0), 2, borderType=cv2.BORDER_REPLICATE)[0] for j in (0, 1)], 1); st = np.zeros((H * 2, W * 2), np.uint8)
        cv2.polylines(st, [np.int32(np.stack([(q[:, 0] * a + W / 2) * 32, (q[:, 1] * a + H / 2) * 32], 1))], False, 255, max(1, int(.062 * a * 2)), cv2.LINE_AA, 4); st = blur(cv2.resize(st, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255, .8)
        sa = (st * .9 * np.clip(mask * 1.2, 0, 1))[..., None]; img = img * (1 - sa) + np.percentile(p[(V < vt - .45) & (V > vt - 1.0) & (np.abs(Uc) < 1) & (o['g'] > 70)], 20, axis=0) * sa
    return o['M'], np.clip(img, 0, 255), mask


def close_round(rgb, e, mode):  # 動物、玩偶：圓眼睛補成周圍的顏色，畫一條彎線（第六個數字寫 0＝只補色、不畫線，用來擦掉多出來的眼線）
    cx, cy, a, b, tilt = e[:5]; p, M = patch(rgb, cx, cy, tilt, a * 1.7, b * 1.9); H, W = p.shape[:2]; q = p.astype(np.float32); U, V = np.meshgrid((np.arange(W) + .5 - W / 2) / K, (np.arange(H) + .5 - H / 2) / K); r = np.hypot(U / a, V / b)
    ring = (r > 1.05) & (r < 1.28); px = q[ring]; med = np.median(px, axis=0); ok = np.abs(px - med).sum(1) < 90; med = np.median(px[ok], axis=0); m = (ring & (np.abs(q - med).sum(-1) < 90)).astype(np.float32); s = np.zeros_like(q); w = np.zeros((H, W), np.float32)
    for k, f in ((.25 * a, 1), (.6 * a, .05), (1.5 * a, .002)): s += f * blur(q * m[..., None], k * K); w += f * blur(m, k * K)
    grain = blur(np.random.default_rng(3).normal(0, 1, (H, W)).astype(np.float32), 1.6)[..., None] * min(np.std(q[ring][ok], axis=0).mean(), 5) * 3; zone = 1 - ramp(r, .98, 1.06)
    img = q * (1 - zone[..., None]) + (s / np.maximum(w, 1e-6)[..., None] + grain) * zone[..., None]; x = U / (a * .86); y = V - (b * .12 + (b * .42 * x ** 2 if mode == 'joy' else b * .34 - b * .34 * x ** 2))
    al = (1 - ramp(np.abs(y) - .15 * a * np.clip(1 - np.abs(x) ** 2.4, 0, 1) ** .7 / 2, -.4, .7)) * (np.abs(x) < 1) * (len(e) < 6); ink = med * .28 if med.mean() < 95 else np.array((48, 40, 62), float)
    return M, np.clip(img * (1 - al[..., None]) + ink * al[..., None], 0, 255), np.maximum(zone, al)


def lids(rgb, r, he):  # → {'shut': (顏色, 透明度), 'joy': …}，1024 畫布
    seen = []
    for e in r.get('eyes', []): o = crop(rgb, e); o.update(top=np.array(e['top']), bottom=np.array(e['bottom']), mid=e.get('mid', 0)); seen.append((o, e))
    res = {}
    for mode in ('shut', 'joy'):
        I = np.zeros((1024, 1024, 3), np.float32); m = np.zeros((1024, 1024), np.float32)
        for M, im, mk in [close_eye(o, mode, e, he) for o, e in seen] + [close_round(rgb, e, mode) for e in r.get('round', [])]:
            H, W = mk.shape; c = M @ np.array([[0, W, 0, W], [0, 0, H, H], [1, 1, 1, 1]], float); x0, y0 = np.maximum(0, np.floor(c.min(1)).astype(int) - 1); x1, y1 = np.minimum(1024, np.ceil(c.max(1)).astype(int) + 2); M = M.copy(); M[:, 2] -= (x0, y0)
            q = cv2.warpAffine(blur(np.dstack([im.astype(np.float32), mk.astype(np.float32)]), K * .28), M, (int(x1 - x0), int(y1 - y0)), flags=cv2.INTER_LINEAR); R = np.s_[y0:y1, x0:x1]; k = q[..., 3]; sel = k > m[R]; I[R][sel] = q[sel][:, :3]; m[R] = np.maximum(m[R], k)
        res[mode] = (I, m)
    return res


# ---------- 帶場景的圖：頭髮在哪 ----------
def hair_map(im, faces, within=None):  # 耳朵兩側最常見的顏色＝髮色，只留跟頭連在一起的那一大片（256²，0～1）
    lab = cv2.cvtColor(cv2.resize(flat(im), (256, 256), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2LAB).astype(np.float32); lab[..., 1:] -= 128; A = cv2.resize(im[..., 3].astype(np.float32) / 255, (256, 256), interpolation=cv2.INTER_AREA)
    V, U = np.mgrid[0:256, 0:256].astype(np.float32) * 4 + 2; out = np.zeros((256, 256), np.float32); light = np.array([.4, 1, 1], np.float32); skin = lambda q: (q[..., 0] > 168) & (q[..., 1] > 3) & (q[..., 2] > 3); box = np.ones((3, 3), np.uint8)
    for fx, fy, d, tilt in faces:
        t = math.radians(tilt); r = np.hypot(U - fx, V - fy); up = ((U - fx) * math.sin(t) - (V - fy) * math.cos(t)) / np.maximum(r, 1); lat = ((U - fx) * math.cos(t) + (V - fy) * math.sin(t)) / d
        side = (r > d) & (r < 1.75 * d) & (np.abs(lat) > .75) & (up < .55) & (up > -.7) & (A > .9); px = lab[side]; px = px[~skin(px)]
        if len(px) < 30: continue
        cv2.setRNGSeed(1); _, lb, ce = cv2.kmeans(px * light, 6, None, (3, 30, .5), 3, cv2.KMEANS_PP_CENTERS); part = np.bincount(lb.ravel(), minlength=6) / len(px); main = ce[part.argsort()[::-1][:2]]
        keep = np.array([c for c, s in zip(ce, part) if s > .06 and np.sqrt(((main - c) ** 2 * np.array([.45, 1, 1])).sum(-1)).min() < 20])
        m = ((np.sqrt(((lab[:, :, None] * light - keep[None, None]) ** 2).sum(-1)).min(-1) < 11) & (A > .6) & ~skin(lab)).astype(np.uint8); m = cv2.morphologyEx(cv2.morphologyEx(m, cv2.MORPH_CLOSE, box), cv2.MORPH_OPEN, box)
        n, l = cv2.connectedComponents(m); h = np.bincount(l[side], minlength=n); h[0] = 0; out = np.maximum(out, (m & (h > max(6, h.max() * .10))[l]).astype(np.float32))
    if within: x0, y0, x1, y1 = within; out *= (U > x0) & (U < x1) & (V > y0) & (V < y1)  # 背景顏色跟頭髮太像時，只留頭髮那一框
    return blur(out, 5)


def pack(hair):  # 每個格點 0～15，兩個一組塞進一個位元組
    v = []
    for y in np.minimum(255, (np.arange(N) * 256 / (N - 1)).astype(int)):
        for x in np.minimum(255, (np.arange(N) * 256 / (N - 1)).astype(int)): v.append(int(round(15 * float(np.clip((hair[max(0, y - 4):y + 5, max(0, x - 4):x + 5].mean() - .12) / .42, 0, 1)))))
    v += [0] * (len(v) % 2); return base64.b64encode(bytes(v[k] << 4 | v[k + 1] for k in range(0, len(v), 2))).decode() if any(v) else None


# ---------- 輸出 ----------
def make(job):
    no, r, c = job; im = load(c['file']); rgb = flat(im); d = OUT / no; d.mkdir(parents=True, exist_ok=True); rig = {'art': c['file'].stat().st_size, 'people': [[round(float(v)) for v in f[:3]] for f in r['faces']]}; view = [rgb]
    if r.get('scene'):
        rig['still'] = True; hair = None if r.get('nohair') else pack(hair_map(im, r['faces'], r.get('hairbox')))
        if hair: rig['hair'] = hair
    for k in ('reach', 'puff', 'tilt'):
        if k in r: rig[k] = r[k]
    if r.get('eyes') or r.get('round'):
        res = lids(rgb, r, c['he']); ys, xs = np.nonzero(np.maximum(res['shut'][1], res['joy'][1]) > .004); x0, x1, y0, y1 = max(0, xs.min() - 2), min(1024, xs.max() + 3), max(0, ys.min() - 2), min(1024, ys.max() + 3); rig['eyes'] = [int(v) for v in (x0, y0, x1, y1)]
        for mode, (I, m) in res.items():
            px = np.where((m > 0)[..., None], I, rgb)[y0:y1, x0:x1, ::-1]; Image.fromarray(np.dstack([np.clip(px, 0, 255), np.clip(m * 255, 0, 255)[y0:y1, x0:x1]]).astype(np.uint8), 'RGBA').save(d / f'eyes_{mode}.webp', 'WEBP', quality=88, alpha_quality=90, method=6)
            view.append(np.clip(rgb * (1 - m[..., None]) + I * m[..., None], 0, 255).astype(np.uint8))
        rig['v'] = f"{zlib.crc32((d / 'eyes_shut.webp').read_bytes() + (d / 'eyes_joy.webp').read_bytes()):08x}"  # 接在圖片網址後面：重做過手機才會重抓
    else: [(d / f'eyes_{m}.webp').unlink(missing_ok=True) for m in ('shut', 'joy')]
    (d / 'rig.json').write_text(json.dumps(rig, separators=(',', ':')) + '\n')
    fx, fy, w = r['faces'][0][:3]; w = int(np.clip(w * 2.4, 170, 420)); x0, y0 = int(np.clip(fx - w / 2, 0, 1024 - w)), int(np.clip(fy - w * .45, 0, 1024 - w)); cell = lambda v: cv2.resize(v, (300, 300), interpolation=cv2.INTER_CUBIC)
    row = [cell(v[y0:y0 + w, x0:x0 + w]) for v in view]; row += [row[0]] * (3 - len(row)); body = cv2.resize(rgb, (300, 300), interpolation=cv2.INTER_AREA).astype(np.float32)
    if rig.get('hair'): h = cv2.resize(np.clip((hair_map(im, r['faces'], r.get('hairbox')) - .12) / .42, 0, 1), (300, 300))[..., None]; body = body * (1 - .6 * h) + np.array([255, 200, 0.]) * .6 * h
    out = np.hstack([*row, body.astype(np.uint8)]); cv2.putText(out, no, (8, 290), 0, .7, (0, 0, 0), 4, cv2.LINE_AA); cv2.putText(out, no, (8, 290), 0, .7, (255, 255, 255), 1, cv2.LINE_AA); return out


def look(no, c, at=None):
    im = flat(load(c['file']), (120, 110, 112)); x, y, w = at or (512, 330, 420); x0, y0 = int(np.clip(x - w / 2, 0, 1024 - w)), int(np.clip(y - w / 2, 0, 1024 - w)); k = 1200 / w; im = cv2.resize(im[y0:y0 + int(w), x0:x0 + int(w)], (1200, 1200), interpolation=cv2.INTER_CUBIC); step = 10 if w <= 240 else 20
    for v in range(0, 1025, step):
        big = v % (step * 5) == 0
        for ax, o in ((0, x0), (1, y0)):
            q = int((v - o) * k)
            if not 0 <= q < 1200: continue
            ov = im.copy(); cv2.line(ov, (q, 0) if ax == 0 else (0, q), (q, 1200) if ax == 0 else (1200, q), (255, 255, 0), 1); im = cv2.addWeighted(ov, .6 if big else .22, im, .4 if big else .78, 0)
            if big: cv2.putText(im, str(v), (q + 3, 16) if ax == 0 else (3, q - 4), 0, .5, (0, 0, 255), 1, cv2.LINE_AA)
    SHOW.mkdir(exist_ok=True); cv2.imwrite(str(SHOW / f'look-{no}.png'), im); print(SHOW / f'look-{no}.png', '（座標是 1024 畫布；看不清楚就加 --at 中心x,中心y,寬）')


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); ap.add_argument('what', nargs='+', help='look 編號｜add 編號｜編號…｜all')
    for k in ('eyes', 'closed', 'round', 'at'): ap.add_argument(f'--{k}')
    for k in ('scene', 'long'): ap.add_argument(f'--{k}', action='store_true')
    q = ap.parse_args(); C = cast(); P = json.loads(DATA.read_text()); nums = lambda s: [None if v.strip() == '-' else float(v) for v in s.split(',')]
    if q.what[0] in ('look', 'add'):
        no = q.what[1]
        if no not in C: sys.exit(f'{no} 不在 js/eggs.js 裡，先把居民加進去')
        if q.what[0] == 'look': return look(no, C[no], q.at and nums(q.at))
        r = {'scene': 1} if q.scene else {}
        if q.scene and C[no]['he'] and not q.long: r['reach'] = .9
        if q.eyes: r['eyes'] = corners(flat(load(C[no]['file'])), nums(q.eyes))
        if q.round: r['round'] = [nums(e) for e in q.round.split(';')]
        at = [e['at'] + [e['tilt'], e['side']] for e in r.get('eyes', [])] or [[*e[:3], e[4], 0] for e in r.get('round', [])]
        if q.closed: r['faces'] = [[*nums(q.closed), -14]]
        elif len(at) > 1: a, b = at[:2]; r['faces'] = [[round((a[0] + b[0]) / 2, 1), round((a[1] + b[1]) / 2, 1), round(math.dist(a[:2], b[:2]), 1), round(math.degrees(math.atan2(b[1] - a[1], b[0] - a[0])), 1)]]
        elif at: x, y, a, tilt, side = at[0]; r['faces'] = [[round(x - side * a * 1.75, 1), round(y + a * .6, 1), round(a * 3.4, 1), tilt]]
        else: sys.exit('要給 --eyes、--round 或 --closed 其中一個')
        P[no] = r; DATA.write_text('{\n' + ',\n'.join(f'{json.dumps(k)}:{json.dumps(P[k], separators=(",", ":"))}' for k in sorted(P, key=lambda k: (not k.isdigit(), k))) + '\n}\n'); todo = [no]
    else: todo = [no for no in P if no in C] if q.what == ['all'] else q.what
    lost = [no for no in todo if no not in P]
    if lost: sys.exit(f'{"、".join(lost)} 還沒登記眼睛位置，先 look 再 add')
    with ProcessPoolExecutor(min(4, os.cpu_count() or 1)) as ex: rows = list(ex.map(make, [(no, P[no], C[no]) for no in todo], chunksize=2))
    SHOW.mkdir(exist_ok=True); [f.unlink() for f in SHOW.glob('check-*.png')]
    for i in range(0, len(rows), 6): cv2.imwrite(str(SHOW / f'check-{i // 6}.png'), np.vstack(rows[i:i + 6]))
    print(f'{len(rows)} 位做好了，檢查圖在 {SHOW}/check-*.png（原圖｜眨眼｜笑瞇瞇｜會飄的地方）')


if __name__ == '__main__': main()
