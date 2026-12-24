#!/usr/bin/env python3
"""把網站用得到的字裁成小字型檔，放在自己的網站上（不再從 Google Fonts 一片一片下載）。

  pip install fonttools brotli
  python3 tools/build-fonts.py            重做字型檔、@font-face 和各頁的 preload（設定在同一個資料夾的 fonts.json）
  python3 tools/build-fonts.py fonts-about   介紹頁 about/ 的（設定在 fonts-about.json），下面兩個選項一樣可以加
  python3 tools/build-fonts.py --check    只檢查有沒有字沒收進來（有的話列出來，結束碼 1）
  python3 tools/build-fonts.py --regroup  重新照出現次數分檔（平常不用：新的字會接在最後面，其他檔案不動）
  python3 tools/build-fonts.py --all      字沒變的檔案也重裁（改了 fonts.json 的字重、行高，或上面的 OpenType 功能才用）

字型檔跟 Google Fonts 用的是同一版原始檔、同樣的 OpenType 功能，畫面不會變，只是把用不到的字拿掉。
什麼時候要重做：網站加了新的字。忘了重做也不會壞：沒收到的字由 js/font-fallback.js 去 Google Fonts 補，只是慢一點。
字型都是 SIL Open Font License 1.1，裁字後可以放在自己的網站，授權全文（OFL.txt）跟字型檔放在一起。
"""
import collections, glob, hashlib, html.parser, io, json, os, re, sys, tempfile, urllib.parse, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
CONF = os.path.join(HERE, next((a for a in sys.argv[1:] if not a.startswith('-')), 'fonts') + '.json')
UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Safari/537.36'
# 原始檔（google/fonts）和要保留的 OpenType 功能：照 Google Fonts 實際送出來的，一個不多一個不少
SOURCES = {
    'Noto Serif TC': ('ofl/notoseriftc/NotoSerifTC[wght].ttf', 'ccmp liga locl vert vrt2 chws halt kern mark palt vchw vhal vkrn vpal'),
    'Noto Sans TC': ('ofl/notosanstc/NotoSansTC[wght].ttf', 'ccmp liga locl vert vrt2 halt kern mark palt vhal vkrn vpal'),
    'LXGW WenKai TC': ({400: 'ofl/lxgwwenkaitc/LXGWWenKaiTC-Regular.ttf', 700: 'ofl/lxgwwenkaitc/LXGWWenKaiTC-Bold.ttf'}, 'calt frac vert'),
    'Iansui': ({400: 'ofl/iansui/Iansui-Regular.ttf'}, 'ccmp dnom frac liga numr vert abvm halt kern mark mkmk palt vhal vpal'),
    'Cormorant Garamond': ('ofl/cormorantgaramond/CormorantGaramond[wght].ttf', 'calt ccmp dnom frac liga lnum locl numr pnum tnum kern mark mkmk'),
    'JetBrains Mono': ('ofl/jetbrainsmono/JetBrainsMono[wght].ttf', 'calt ccmp frac locl mark'),
}

# 中文標點整套放在同一個檔（第一個用到標點的檔）：相鄰的標點（像是」。）瀏覽器會縮緊，可是只認得同一個檔裡的字
MARKS = '、。，．：；！？「」『』（）《》〈〉【】・'


def download(url, name=None):
    """下載一次就留在暫存資料夾，重跑不用再抓。"""
    cache = os.environ.get('FONT_CACHE') or os.path.join(tempfile.gettempdir(), 'font-cache')
    os.makedirs(cache, exist_ok=True)
    path = os.path.join(cache, name or hashlib.sha1(url.encode()).hexdigest())
    if not os.path.exists(path):
        with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=180) as r:
            data = r.read()
        with open(path, 'wb') as f:
            f.write(data)
    return path


# ---------- 網站上有哪些字 ----------
class Text(html.parser.HTMLParser):
    """HTML 裡會畫出來的字：內文、placeholder、data-*，加上頁面內的程式。<head> 的描述和 JSON-LD 不算。"""
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.out, self.skip = [], None

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag in ('script', 'style'):
            self.skip = 'js' if tag == 'script' and 'ld+json' not in (a.get('type') or '') else 'css' if tag == 'style' else 'no'
        self.out += [v for k, v in attrs if v and (k in ('placeholder', 'value', 'label') or k.startswith('data-'))]

    def handle_endtag(self, tag):
        if tag in ('script', 'style'):
            self.skip = None

    def handle_data(self, data):
        self.out.append(data if not self.skip else strip_js(data) if self.skip == 'js' else css_text(data) if self.skip == 'css' else '')


def strip_js(s):
    return re.sub(r'(^|[\s;{}(,])//[^\n]*', r'\1', re.sub(r'/\*.*?\*/', '', s, flags=re.S))


def css_text(s):
    return ''.join(re.findall(r'content\s*:\s*([^;}]*)', re.sub(r'/\*.*?\*/', '', s, flags=re.S)))


def chars_in(path):
    with open(path, encoding='utf8') as f:
        s = f.read()
    ext = path.rsplit('.', 1)[-1]
    if ext == 'html':
        t = Text(); t.feed(s); s = ''.join(t.out)
    elif ext in ('js', 'mjs', 'jsx', 'ts', 'tsx'):
        s = strip_js(s)
    elif ext == 'css':
        s = css_text(s)
    return collections.Counter(c for c in s if (c.isprintable() or c == '\u3000') and c != '\ufeff')  # 全形空白 Python 不算可見字，但也要收


def files_of(globs):
    out = []
    for g in globs:
        no = g.startswith('!')
        hit = {p for p in glob.glob(os.path.join(ROOT, g.lstrip('!')), recursive=True) if os.path.isfile(p)}
        out = [p for p in out if p not in hit] if no else out + sorted(hit - set(out))
    return out


# ---------- 字型 ----------
def google_faces(family, weights, italic=False):
    """Google Fonts 現在給這個字型的 @font-face：[(子集名稱, 字重, 網址, unicode-range)]"""
    axis = ':ital,wght@' + ';'.join(f'1,{w}' for w in weights) if italic else '' if weights == [400] else ':wght@' + ';'.join(map(str, weights))
    url = f'https://fonts.googleapis.com/css2?family={urllib.parse.quote_plus(family)}{axis}&display=swap'
    css = open(download(url), encoding='utf8').read()
    return [(n.strip(), int(w), u, r) for n, w, u, r in re.findall(r'(?:/\*([^*]*)\*/\s*)?@font-face\s*{[^}]*?font-weight:\s*(\d+)[^}]*?src:\s*url\(([^)]+)\)[^}]*?unicode-range:\s*([^;]+);', css)]


def parse_range(r):
    out = set()
    for part in r.split(','):
        a, _, b = part.strip()[2:].partition('-')
        out |= set(range(int(a, 16), int(b or a, 16) + 1))
    return out


def as_range(chars):
    cps, out = sorted(map(ord, chars)), []
    for c in cps:
        if out and c == out[-1][1] + 1:
            out[-1][1] = c
        else:
            out.append([c, c])
    return ','.join(f'U+{a:x}' if a == b else f'U+{a:x}-{b:x}' for a, b in out)


def source(family, weight):
    path, feats = SOURCES[family]
    path = path[weight] if isinstance(path, dict) else path
    return download('https://raw.githubusercontent.com/google/fonts/main/' + urllib.parse.quote(path), os.path.basename(path)), feats.split()


def subset(family, weight, chars, line=None):
    """weight 是一個字重（靜態檔）或 (最細, 最粗)（可變字重檔）。"""
    from fontTools import subset as ss
    from fontTools.ttLib import TTFont
    from fontTools.ttLib.tables import otTables
    from fontTools.varLib import instancer
    # 裁完沒有替換規則的語言也要留著：整個刪掉的話，瀏覽器會改用預設語言的規則，中文頁面的數字會被換成日文版的字形
    if not hasattr(otTables.LangSys, 'keep'):
        otTables.LangSys.keep = otTables.LangSys.subset_features
        otTables.LangSys.subset_features = lambda self, used: self.keep(used) or True
        otTables.LangSys.prune_features = lambda self, index, old=otTables.LangSys.prune_features: old(self, index) or True
    path, feats = source(family, weight if isinstance(weight, int) else weight[0])
    f = TTFont(path, lazy=True, recalcTimestamp=False)  # 不更新日期：同樣的字做出來的檔名才會一樣
    o = ss.Options()
    o.layout_features, o.name_IDs, o.hinting = feats, [0, 1, 2, 3, 4, 5, 6, 13, 14], True
    o.drop_tables += ['DSIG', 'meta']
    s = ss.Subsetter(o); s.populate(unicodes=[ord(c) for c in chars]); s.subset(f)
    b = io.BytesIO(); f.save(b); b.seek(0); f = TTFont(b, recalcTimestamp=False)
    if 'fvar' in f:
        f = instancer.instantiateVariableFont(f, {'wght': weight})
    if line:  # 行高照網站原本用的那一版字型，換了檔案版面才不會動
        f['hhea'].ascent, f['hhea'].descent = line
    f.flavor = 'woff2'
    b = io.BytesIO(); f.save(b)
    return b.getvalue()


def cover(family):
    from fontTools.ttLib import TTFont
    return set(TTFont(source(family, 400)[0], lazy=True).getBestCmap())


def main():
    conf = json.load(open(CONF, encoding='utf8'))
    out_dir, css_path = os.path.join(ROOT, conf['out']), os.path.join(ROOT, conf['css'])
    rel = conf.get('css_url') or os.path.relpath(out_dir, os.path.dirname(css_path)).replace(os.sep, '/')
    check = '--check' in sys.argv
    if check:
        made = ''.join(open(p, encoding='utf8').read() for p in [css_path] + files_of(conf.get('pages', [])) if os.path.exists(p))
        cjk = lambda c: 0x3000 <= c <= 0x9fff or 0xf900 <= c <= 0xfaff or 0xff00 <= c <= 0xffef or 0x20000 <= c <= 0x3ffff  # 表情符號不算，本來就用系統的
        ok = True
        for fam in conf['families']:  # 每種字型分開看，跟 js/font-fallback.js 的判斷一樣
            have = parse_range(','.join(re.findall(r'font-family:"' + re.escape(fam['name']) + r'"[^}]*?unicode-range:([^;}]+)', made)))
            text = collections.Counter()
            for g in fam.get('groups', []):
                for p in files_of(g.get('files', [])):
                    text.update(chars_in(p))
            lost = ''.join(sorted(c for c in text if cjk(ord(c)) and ord(c) not in have))
            if lost:
                ok = False
                print(f"{fam['name']} 還沒收進字型檔的字（{len(lost)} 個）：{lost}")
        if ok:
            print('網站上的字都收在字型檔裡了')
        sys.exit(0 if ok else 1)
    os.makedirs(out_dir, exist_ok=True)
    # 上次怎麼分的照舊，新的字接在最後面：只有最後一個檔會變，回訪的人不用重抓其他的。--regroup 才照出現次數重新分
    # 字一樣的檔案直接沿用（made）：每台機器的 fontTools 版本不同，重裁一次內容會差幾個位元組，檔名就全部換掉，回訪的人要整套重抓
    before, made = {}, {}
    if '--regroup' not in sys.argv:
        css = ''.join(open(p, encoding='utf8').read() for p in [css_path] + files_of(conf.get('pages', []))[:1] if os.path.exists(p))
        for fam, w, fn, n, rng in re.findall(r'font-family:"([^"]+)"[^}]*?font-weight:(\d+)[^}]*?/([a-z-]+\.[0-9-]*?-(\d+)\.[0-9a-f]{8}\.woff2)\)[^}]*?unicode-range:([^;}]+)', css):
            before.setdefault((fam, int(w)), {})[int(n)] = parse_range(rng)
            if '--all' not in sys.argv and os.path.exists(os.path.join(out_dir, fn)):
                made[fam, int(w), int(n)] = fn
    old = {p for p in os.listdir(out_dir) if re.fullmatch(r'[a-z-]+\.[0-9a-z-]+\.[0-9a-f]{8}\.woff2', p)}
    rules, first, preload, kept, report = [], [], {}, set(), []

    def save(name, data):
        tag = hashlib.sha256(data).hexdigest()[:8]
        same = next((f for f in kept if f.endswith(f'.{tag}.woff2')), None)  # Google 的可變字型各字重是同一個檔，存一份就好
        if same:
            return same
        fn = f'{name}.{tag}.woff2'
        with open(os.path.join(out_dir, fn), 'wb') as f:
            f.write(data)
        kept.add(fn); report.append((fn, len(data)))
        return fn

    def rule(family, weight, fn, rng, early, style='normal'):
        (first if early or conf.get('inline') else rules).append(f'@font-face{{font-family:"{family}";font-style:{style};font-weight:{weight};font-display:swap;src:url(@/{fn}) format("woff2");unicode-range:{rng}}}')
        if early:
            preload[fn] = early  # True＝每一頁都先抓；也可以是檔名規則的清單，只有那幾頁先抓

    for fam in conf['families']:
        name, weights, slug = fam['name'], fam['weights'], fam['name'].lower().replace(' ', '-')
        faces = google_faces(name, weights, fam.get('italic'))
        if fam.get('as_is'):  # 有微調過字形的小字型（英文、數字）：直接用 Google Fonts 送出來的那一份
            style = 'italic' if fam.get('italic') else 'normal'
            for sub, w, url, rng in faces:
                if sub in fam['as_is']:
                    fn = save(f"{slug}{'-italic' if fam.get('italic') else ''}.{sub}-{w}", open(download(url), 'rb').read())
                    rule(name, w, fn, rng.replace(' ', ''), fam.get('preload'), style)
            continue
        allowed = set().union(*[parse_range(r) for _, _, _, r in faces]) & cover(name)
        for wset in (weights if fam.get('static') else [weights]):
            ws, seen, n = wset if isinstance(wset, list) else [wset], set(), 0
            for g in fam.get('groups', []):
                if g.get('weights') and not set(ws) & set(g['weights']):
                    continue
                count = collections.Counter()
                for p in files_of(g.get('files', [])):
                    count.update(chars_in(p))
                want = list(dict.fromkeys(g.get('chars', '')))  # 指名的照寫的順序，其他的常用字排前面（同一段的字比較可能一起用到）
                top = int(g.get('below', '110000'), 16)
                want += sorted(map(chr, {c for sub, _, _, r in faces if sub in g.get('google', []) for c in parse_range(r) if c < top}))
                if g.get('files'):
                    want += [chr(c) for _, part in sorted(before.get((name, ws[0]), {}).items()) for c in sorted(part) if c >= 0x2e80 or chr(c) in count]
                want += [c for c, _ in sorted(count.items(), key=lambda x: (-x[1], x[0]))]
                if set(want) & set(MARKS) - seen:
                    want = list(MARKS) + want
                chars = [c for c in dict.fromkeys(want) if ord(c) in allowed and c not in seen]
                seen |= set(chars)
                size = g.get('size') or len(chars) or 1
                for i in range(0, len(chars), size):
                    part = chars[i:i + size]; n += 1
                    weight = ws[0] if len(ws) == 1 else (min(ws), max(ws))
                    same = made.get((name, ws[0], n)) if before.get((name, ws[0]), {}).get(n) == set(map(ord, part)) else None
                    if same:
                        kept.add(same); report.append((same, os.path.getsize(os.path.join(out_dir, same))))
                    fn = same or save(f"{slug}.{'-'.join(map(str, [ws[0]] if len(ws) == 1 else [min(ws), max(ws)]))}-{n}", subset(name, weight, part, fam.get('line')))
                    for w in ws:
                        rule(name, w, fn, as_range(part), g.get('preload') and i == 0)
    with open(os.path.join(out_dir, 'OFL.txt'), 'w', encoding='utf8') as f:
        f.write('\n\n'.join(f"{name}\n{'=' * len(name)}\n" + open(download(f"https://raw.githubusercontent.com/google/fonts/main/ofl/{name.lower().replace(' ', '')}/OFL.txt"), encoding='utf8').read().strip() for name in dict.fromkeys(fam['name'] for fam in conf['families'])) + '\n')
    for p in old - kept:
        os.remove(os.path.join(out_dir, p))
    # 一進來就用得到的（設定裡 preload 的）：@font-face 直接寫在頁面裡，檔案先抓；其他的放在樣式表，畫到那些字才會下載。
    # 只有一頁的小網站設 inline，規則全部寫在頁面裡，不用多一個檔案
    note = 'tools/build-fonts.py 產生的，不要手改'
    if rules:
        with open(css_path, 'w', encoding='utf8') as f:
            f.write(f'/* {note} */\n' + '\n'.join(rules).replace('url(@/', f'url({rel}/') + '\n')
    elif os.path.exists(css_path):
        os.remove(css_path)
    for page in files_of(conf.get('pages', [])):
        s = open(page, encoding='utf8').read()
        base = conf.get('url') or os.path.relpath(out_dir, os.path.dirname(page)).replace(os.sep, '/')  # url：要打包的網站，網址不是照檔案位置算的
        if os.path.basename(page) == '404.html':  # 不管哪個網址找不到都會出這一頁，只能用完整路徑
            base = conf['site'] + conf['out']
        tags = ''.join(f'<link rel="preload" href="{base}/{fn}" as="font" type="font/woff2" crossorigin>\n' for fn, only in preload.items() if only is True or page in files_of(only))
        tags += f'<style>/* {note} */\n' + '\n'.join(first).replace('url(@/', f'url({base}/') + '\n</style>\n' if first else ''
        t = re.sub(r'(<!-- FONTS -->\n).*?(<!-- /FONTS -->)', lambda m: m[1] + tags + m[2], s, flags=re.S)
        if '<!-- /FONTS -->' not in s:
            print(f'注意：{os.path.relpath(page, ROOT)} 沒有 <!-- FONTS --> 標記，沒有寫進去')
        elif t != s:
            open(page, 'w', encoding='utf8').write(t)
    for fn, size in report:
        print(f'{size / 1024:7.1f} KB  {fn}')
    print(f'{sum(s for _, s in report) / 1024:7.1f} KB  一共 {len(report)} 個檔')


if __name__ == '__main__':
    if '--help' in sys.argv or '-h' in sys.argv:
        print(__doc__)
    else:
        main()
