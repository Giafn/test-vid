import json, os
from faster_whisper import WhisperModel

P = '/home/gn/project/video/what-if/indo-turun-salju'
os.makedirs(P + '/out', exist_ok=True)
m = WhisperModel('small', compute_type='int8')
segs, _ = m.transcribe(P + '/indonesia_snow_puck.wav', language='id', word_timestamps=True)
W = []
for s in segs:
    print(f"{s.start:6.2f}-{s.end:6.2f} {s.text}")
    for w in s.words:
        W.append([round(w.start, 2), round(w.end, 2), w.word.strip()])
json.dump(W, open(P + '/out/words.json', 'w'), ensure_ascii=False)
print('total words:', len(W))
