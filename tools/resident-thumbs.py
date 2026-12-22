#!/usr/bin/env python3
"""居民的小圖：圖鑑、選隊這種一次排很多位的格子用 300px，點開才載 1024px 原圖（健檢 E17，湘 12/23）。

用法：
  python3 tools/resident-thumbs.py          # 有新圖、換過圖的補做小圖；原圖不在了，小圖一起刪
  python3 tools/resident-thumbs.py --check  # 只列出該補的，不寫檔

assets/characters/<檔名>.webp 對應 assets/characters/thumb/<檔名>.webp。
立繪放在子資料夾的居民（例如 No.001 的 siang-001-hd/idle-open）照 js/eggs.js 的 image 找，小圖也放在同名的子資料夾。
小圖裡藏了原圖的記號（XMP 裡的 src:…），tests/resident-thumbs.mjs 用它看有沒有換了圖卻忘了重做。
"""
import hashlib
import re
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from PIL import Image

ART = Path(__file__).resolve().parent.parent / 'assets' / 'characters'
THUMB = ART / 'thumb'
EGGS = ART.parent.parent / 'js' / 'eggs.js'
SIDE, QUALITY = 300, 60


def originals():
    """要做小圖的原圖：最上層全部，加上 eggs.js 裡寫在子資料夾的居民立繪。回傳相對 ART 的路徑。"""
    nested = {f'{name}.webp' for name in re.findall(r"image: '([^']+/[^']+)'", EGGS.read_text())}
    return sorted({p.name for p in ART.glob('*.webp')} | nested)


def mark(source):
    return b'src:' + hashlib.sha1(source.read_bytes()).hexdigest()[:12].encode()


def is_fresh(name):
    thumb = THUMB / name
    return thumb.exists() and mark(ART / name) in thumb.read_bytes()


def make(name):
    img = Image.open(ART / name).convert('RGBA')
    img.thumbnail((SIDE, SIDE), Image.LANCZOS)
    (THUMB / name).parent.mkdir(parents=True, exist_ok=True)
    img.save(THUMB / name, 'WEBP', quality=QUALITY, method=6, alpha_quality=80, xmp=mark(ART / name))
    return name


def main():
    names = originals()
    todo = [n for n in names if not is_fresh(n)]
    extra = [t for t in sorted(THUMB.rglob('*.webp')) if t.relative_to(THUMB).as_posix() not in names]
    if '--check' in sys.argv:
        for name in todo:
            print('要重做', name)
        for t in extra:
            print('原圖不在了', t.relative_to(THUMB))
        raise SystemExit(1 if todo or extra else 0)
    with ProcessPoolExecutor() as pool:
        for name in pool.map(make, todo):
            print('做好', name)
    for t in extra:
        t.unlink()
        print('刪掉', t.relative_to(THUMB))
    total = sum(t.stat().st_size for t in THUMB.rglob('*.webp'))
    print(f'小圖 {len(names)} 張，共 {total / 1e6:.1f} MB')


if __name__ == '__main__':
    main()
