import numpy as np, wave, json, os

P = '/home/gn/project/video/what-if/indo-turun-salju/'
os.makedirs(P + 'out', exist_ok=True)
w = wave.open(P + 'indonesia_snow_puck.wav')
sr = w.getframerate()
ch = w.getnchannels()
a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768.0
if ch > 1:
    a = a.reshape(-1, ch).mean(axis=1)
n = sr // 24
e = [float(np.sqrt(np.mean(a[i*n:(i+1)*n]**2))) for i in range(len(a)//n)]
m = float(np.percentile(e, 95)) or 1.0
json.dump([round(min(1.0, x/m), 3) for x in e], open(P + 'out/env.json', 'w'))
print('env ok', len(e), 'dur:', round(len(a)/sr, 2))
