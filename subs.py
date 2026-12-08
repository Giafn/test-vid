# words.json -> out/subs.json (karaoke chunks) + subtitles_id.srt
import json, re

P = '/home/gn/project/video/what-if/indo-turun-salju/'
W = json.load(open(P + 'out/words.json'))

ws = []
i = 0
while i < len(W):
    a, b, w = W[i]
    # Merge hyphenated words like "ibu" + "-ibu", "Anak" + "-anak"
    if i + 1 < len(W) and W[i + 1][2].startswith('-'):
        b = W[i + 1][1]
        w = w + W[i + 1][2]
        i += 1
    # Merge "tau" + "kak" -> "tahukah"
    if w.lower() == 'tau' and i + 1 < len(W) and W[i + 1][2].lower() == 'kak':
        b = W[i + 1][1]
        w = 'tahukah'
        i += 1
    # Exact corrections
    if w == 'Indonesia.' and a < 4.0:
        w = 'Indonesia?'
    elif w == 'mengigil,':
        w = 'menggigil,'
    elif w == 'ST':
        w = 'es teh'
    elif w == 'mirubus':
        w = 'mi rebus'
    elif w == 'rangtais':
        w = 'rantai'
    elif w == 'Ojo':
        w = 'Ojol'
    elif w == 'lancur.':
        w = 'luncur.'
    elif w == 'pargir,':
        w = 'parkir,'
    elif w == 'kamu,' and 44.0 < a < 47.0:
        w = 'kamu?'
    elif w == 'Dipuncak':
        w = 'Di puncak'
    elif w == 'puncak' and 49.0 < a < 52.0:
        w = 'Puncak'
    elif w == 'jaya' and 49.0 < a < 52.0:
        w = 'Jaya'
    elif w == 'S' and 51.0 < a < 54.0:
        w = 'es'
    elif w == 'Gletser.':
        w = 'gletser.'
    elif w == 'hayalan.':
        w = 'khayalan.'
    elif w == 'tau' and a > 79.0:
        w = 'tahu'
    elif w == 'komen.':
        w = 'komen!'

    ws.append([a, b, w])
    i += 1

ch, cur = [], []
for x in ws:
    cur.append(x)
    txt = ' '.join(c[2] for c in cur)
    if re.search(r'[.,?!:]$', x[2]) or len(cur) >= 3 or len(txt) > 17:
        ch.append(cur)
        cur = []
if cur:
    ch.append(cur)

out = []
for ci, c in enumerate(ch):
    nxt = ch[ci + 1][0][0] if ci + 1 < len(ch) else c[-1][1] + 0.8
    end = min(nxt, c[-1][1] + 0.4)
    out.append({'a': round(c[0][0], 2), 'e': round(end, 2), 'w': c})

json.dump(out, open(P + 'out/subs.json', 'w'), ensure_ascii=False)
st = lambda t: f"{int(t//3600):02d}:{int(t%3600//60):02d}:{int(t%60):02d},{int(round(t*1000))%1000:03d}"
open(P + 'subtitles_id.srt', 'w').write('\n'.join(
    f"{i+1}\n{st(s['a'])} --> {st(s['e'])}\n{' '.join(x[2] for x in s['w'])}\n"
    for i, s in enumerate(out)
))
print(len(out), 'chunks')
