#!/usr/bin/env python3
"""小圖：一次排很多張、或只有一小條的地方用小檔案，點開才載原圖（健檢 E17，湘 12/23）。

用法：
  python3 tools/resident-thumbs.py          # 有新圖、換過圖的補做小圖；原圖不在了，小圖一起刪
  python3 tools/resident-thumbs.py --check  # 只列出該補的，不寫檔

- 居民立繪：assets/characters/<檔名>.webp → assets/characters/thumb/<檔名>.webp（圖鑑、選隊的格子）。
  放在子資料夾的居民（例如 No.001 的 siang-001-hd/idle-open）照 js/eggs.js 的 image 找，小圖也放在同名的子資料夾。
- 敵人：assets/enemies/… → assets/enemies/thumb/…（討伐地圖、故事檔案館的小圖示）。
- 活動和支線的主視覺（首頁卡、支線頁、故事檔案館的封面）：js/ 裡的 keyArt、card → assets/events/thumb/。
- 討伐地圖的章節橫幅：js/battle.js 裡章節的 scene → assets/scene/thumb/。
程式用 js/eggs.js 的 thumbSources（居民）和 smallArt（其他）找小圖。
小圖裡藏了原圖的記號（XMP 裡的 src:…），tests/resident-thumbs.mjs 用它看有沒有換了圖卻忘了重做。
"""
import hashlib
import re
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
ASSETS, JS = ROOT / 'assets', ROOT / 'js'
SIZES = {'characters': (300, 60), 'enemies': (200, 70), 'events': (900, 70), 'scene': (900, 70)}  # 資料夾: (最長邊, 品質)


def used(folder, *places):
    """程式裡寫到的圖：places 是 (檔名, 欄位)，例如 ('events.js', 'keyArt')。回傳相對 assets/<folder> 的路徑。"""
    found = set()
    for file, field in places:
        found |= set(re.findall(rf"\b{field}: 'assets/{folder}/([^']+\.webp)'", (JS / file).read_text()))
    return found


def originals(folder):
    """這個資料夾裡要做小圖的原圖，相對 assets/<folder> 的路徑。"""
    base = ASSETS / folder
    if folder == 'characters':  # 最上層全部，加上 eggs.js 裡寫在子資料夾的居民立繪
        nested = {f'{name}.webp' for name in re.findall(r"image: '([^']+/[^']+)'", (JS / 'eggs.js').read_text())}
        names = {p.name for p in base.glob('*.webp')} | nested
    elif folder == 'enemies':
        names = {p.relative_to(base).as_posix() for p in base.rglob('*.webp')}
    elif folder == 'events':
        names = used(folder, ('events.js', 'keyArt'), ('side.js', 'keyArt'), ('app.js', 'card'))
    else:
        names = used(folder, ('battle.js', 'scene'))
    return sorted(n for n in names if not n.startswith('thumb/'))


def mark(source):
    return b'src:' + hashlib.sha1(source.read_bytes()).hexdigest()[:12].encode()


def is_fresh(folder, name):
    thumb = ASSETS / folder / 'thumb' / name
    return thumb.exists() and mark(ASSETS / folder / name) in thumb.read_bytes()


def make(job):
    folder, name = job
    source, thumb = ASSETS / folder / name, ASSETS / folder / 'thumb' / name
    side, quality = SIZES[folder]
    img = Image.open(source)
    img = img.convert('RGB' if img.mode == 'RGB' else 'RGBA')
    img.thumbnail((side, side), Image.LANCZOS)
    thumb.parent.mkdir(parents=True, exist_ok=True)
    img.save(thumb, 'WEBP', quality=quality, method=6, alpha_quality=80, xmp=mark(source))
    return f'{folder}/{name}'


def main():
    todo, extra = [], []
    for folder in SIZES:
        names, small = originals(folder), ASSETS / folder / 'thumb'
        todo += [(folder, n) for n in names if not is_fresh(folder, n)]
        extra += [t for t in sorted(small.rglob('*.webp')) if t.relative_to(small).as_posix() not in names]
    if '--check' in sys.argv:
        for folder, name in todo:
            print('要重做', f'{folder}/{name}')
        for t in extra:
            print('原圖不在了', t.relative_to(ASSETS))
        raise SystemExit(1 if todo or extra else 0)
    with ProcessPoolExecutor() as pool:
        for name in pool.map(make, todo):
            print('做好', name)
    for t in extra:
        t.unlink()
        print('刪掉', t.relative_to(ASSETS))
    for folder in SIZES:
        sizes = [t.stat().st_size for t in (ASSETS / folder / 'thumb').rglob('*.webp')]
        print(f'{folder} 小圖 {len(sizes)} 張，共 {sum(sizes) / 1e6:.1f} MB')


if __name__ == '__main__':
    main()
