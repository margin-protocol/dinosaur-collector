# 數獨頭像模式：算每張居民立繪的「臉」裁切框，存成 data/sudoku-faces.json
# 用法：python3 tools/sudoku-faces.py（新居民上架後重跑一次；沒算到的居民用預設框）
# 去背立繪：找不透明範圍的最上緣當頭頂，頭的寬度取上面那段的左右範圍；有背景的立繪（整張不透明）用預設框
import json, os, sys
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIR = os.path.join(ROOT, 'assets', 'characters')
out = {}
names = [f[:-5] for f in sorted(os.listdir(DIR)) if f.endswith('.webp')]
names.append('siang-001-hd/idle-open')
for name in names:
    im = Image.open(os.path.join(DIR, name + '.webp')).convert('RGBA')
    W, H = im.size
    a = im.getchannel('A').point(lambda v: 255 if v > 40 else 0)
    bbox = a.getbbox()
    if not bbox: continue
    l, t, r, b = bbox
    if (r - l) * (b - t) > 0.97 * W * H and a.resize((32, 32)).getextrema()[0] > 0:
        continue  # 整張有背景：用預設框
    h = b - t
    s = 0.40 * h  # 頭大約佔 Q 版身高四成
    band = a.crop((0, t, W, int(t + s)))
    bb = band.getbbox() or (l, 0, r, 0)
    cx = (bb[0] + bb[2]) / 2
    # 頭部那段太寬（帽子、翅膀）就用整體中心
    if bb[2] - bb[0] > 1.6 * s: cx = (l + r) / 2
    cy = t + s * 0.55
    side = max(s * 1.05, (bb[2] - bb[0]) * 0.9 if bb[2] - bb[0] < 1.6 * s else s)
    side = min(side, min(W, H))
    crop = a.crop((int(cx - side / 2), int(cy - side / 2), int(cx + side / 2), int(cy + side / 2)))
    if sum(crop.resize((16, 16)).getdata()) < 0.25 * 255 * 256:
        out[name] = [0.5, 0.5, 1]; continue  # 裁出來幾乎是空的：整張縮小放
    out[name] = [round(cx / W, 3), round(cy / H, 3), round(min(side, min(W, H)) / W, 3)]
with open(os.path.join(ROOT, 'data', 'sudoku-faces.json'), 'w') as f:
    json.dump(out, f, separators=(',', ':'), sort_keys=True)
print(len(out), 'faces')
