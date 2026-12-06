# 冬日奇譚（EVENT 002）劇情：docs/event-002/NL-xx.md → js/event-nl-story.js
# 格式同墨痕：## 開打前／## 打完後／## 上卷結尾 或 ## 下卷結尾（→ ending）；每行一段。
# NL-07 的 ## 打完後 用 ### 居民名 分段（七封信，帶誰上場播誰的），### 共通 是最後大家一起的那段。
import json, glob
SEC = {'開打前': 'before', '打完後': 'after', '上卷結尾': 'ending', '下卷結尾': 'ending'}
out = {}
for f in sorted(glob.glob('docs/event-002/NL-*.md')):
    sid = f.split('/')[-1][:-3].lower(); secs = {}; letters = {}; cur = None; sub = None
    for line in open(f, encoding='utf-8'):
        line = line.strip()
        if line.startswith('### '): sub = line[4:].strip(); letters[sub] = []
        elif line.startswith('## '): cur = SEC[line[3:].strip()]; secs[cur] = []; sub = None
        elif line and sub: letters[sub].append(line)
        elif line and cur: secs[cur].append(line)
    o = {k: '\n'.join(v) for k, v in secs.items()}
    if letters:
        common = letters.pop('共通', [])
        o['letters'] = {k: '\n'.join(v) for k, v in letters.items()}
        o['after'] = '\n'.join(sum(([f'── {k}的信 ──'] + v for k, v in letters.items()), []) + common)  # 關卡頁重看：全部七封
        o['common'] = '\n'.join(common)
    out[sid] = o
js = "// 冬日奇譚劇情（皮寶 12/7 初稿、德寶照湘的寫作規則修過；原稿 docs/event-002/NL-xx.md，用 python3 tools/event-nl-story.py 重新產生）\n// 每行一段：「名字：「台詞」」是對話，整行（）是旁白。nl-07 的 letters＝七位居民的信（劇場只播隊上的人），common＝最後共通段\nexport const NL_STORY = " + json.dumps(out, ensure_ascii=False, indent=2) + ";\n"
open('js/event-nl-story.js', 'w', encoding='utf-8').write(js)
print(sorted(out), list(out['nl-07'].get('letters', {})), [k for k in out if 'ending' in out[k]])
