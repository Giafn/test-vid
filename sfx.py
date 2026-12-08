# sfx.py — procedural SFX + dual-mood score for "Gimana Kalau Salju Turun di Indonesia?" (48kHz stereo)
import numpy as np, wave, os
from scipy.signal import butter, lfilter

P = '/home/gn/project/video/what-if/indo-turun-salju/'
os.makedirs(P + 'out', exist_ok=True)
SR = 48000
DUR = 83.5
N = int(SR * DUR)
rng = np.random.default_rng(77)

SL = np.zeros(N); SRc = np.zeros(N)
ML = np.zeros(N); MR = np.zeros(N)

tt = lambda n: np.arange(n) / SR
noise = lambda d: rng.standard_normal(max(1, int(d * SR)))

def env(n, att=0.005, rel=0.03):
    e = np.ones(n)
    A = min(n, int(att * SR))
    R = min(n, int(rel * SR))
    if A > 0: e[:A] = np.linspace(0, 1, A)
    if R > 0: e[-R:] *= np.linspace(1, 0, R)
    return e

def lp(x, fc):
    b, a = butter(2, min(0.95, fc / (SR / 2)), 'low')
    return lfilter(b, a, x)

def bp(x, f0, f1):
    b, a = butter(2, [max(0.001, f0 / (SR / 2)), min(0.95, f1 / (SR / 2))], 'band')
    return lfilter(b, a, x)

def add(sig, t0, pan=0.0, g=1.0, mus=False):
    i = int(round(t0 * SR))
    n = min(len(sig), N - i)
    if n <= 0 or i < 0: return
    a = np.cos((pan + 1) * np.pi / 4)
    b = np.sin((pan + 1) * np.pi / 4)
    if mus:
        ML[i:i+n] += sig[:n] * a * g
        MR[i:i+n] += sig[:n] * b * g
    else:
        SL[i:i+n] += sig[:n] * a * g
        SRc[i:i+n] += sig[:n] * b * g

def tone(f, d, dec=5.0, shape='sin'):
    n = max(1, int(d * SR)); t = tt(n); ph = 2 * np.pi * f * t
    if shape == 'sin': s = np.sin(ph)
    elif shape == 'bell': s = np.sin(ph) + 0.45 * np.sin(2.0 * ph) * np.exp(-t * 4) + 0.2 * np.sin(3.0 * ph) * np.exp(-t * 8)
    elif shape == 'piano': s = np.sin(ph) + 0.35 * np.sin(2 * ph) * np.exp(-t * 2.5) + 0.14 * np.sin(3 * ph) * np.exp(-t * 5) + 0.06 * np.sin(4 * ph) * np.exp(-t * 8)
    else: s = np.tanh(3.5 * np.sin(ph)) * 0.6
    return s * np.exp(-t * dec) * env(n, 0.004, min(0.06, d * 0.35))

def sweep(f0, f1, d, dec=1.5):
    n = max(1, int(d * SR)); t = tt(n)
    f = f0 * (f1 / f0) ** (t / d)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * dec) * env(n, 0.005, min(0.04, d * 0.3))

def wind(t0, d, fc0=400, fc1=900, g=0.14):
    n = int(d * SR); t = tt(n)
    w = bp(noise(d), fc0, fc1) * env(n, 0.35, 0.45) * (0.65 + 0.35 * np.sin(2 * np.pi * 0.35 * t))
    add(w, t0, -0.25, g, mus=False)
    add(bp(noise(d), fc0 * 1.1, fc1 * 1.1) * env(n, 0.35, 0.45), t0, 0.25, g * 0.8, mus=False)

def chime_sparkle(t0, pan=0.0, g=0.22):
    for k, f in enumerate([1046.5, 1318.5, 1568.0, 2093.0]):
        add(tone(f, 0.45, 7, 'bell'), t0 + k * 0.07, pan + (k - 1.5) * 0.15, g)

# ============================================================================
# 1. SFX CUES
# ============================================================================
# Scene 1: Window open + shocking snow reveal ("HAH?!")
add(sweep(220, 480, 0.25, 3), 1.45, 0, 0.28)
chime_sparkle(1.90, 0.0, 0.26)
add(sweep(180, 55, 0.30, 9), 2.15, 0, 0.42)  # comic shock thud

# Scene 2: Shivering rooster crow + frozen board knock
# Rooster crow with shivering vibrato
n_crow = int(1.1 * SR); t_c = tt(n_crow)
f_crow = 680 + 260 * np.sin(np.pi * t_c / 1.1) + 45 * np.sin(2 * np.pi * 16 * t_c)
crow = (np.sin(2 * np.pi * np.cumsum(f_crow) / SR) + 0.35 * np.sin(4 * np.pi * np.cumsum(f_crow) / SR)) * env(n_crow, 0.06, 0.18)
add(crow, 3.85, -0.1, 0.22)
# Frozen clothes "clack" like wood board!
for kt in [9.8, 10.35, 11.1]:
    add(bp(noise(0.05), 900, 3200) * np.exp(-tt(int(0.05 * SR)) * 65), kt, 0.1, 0.55)
    add(tone(520, 0.09, 28), kt, 0.1, 0.32)

# Scene 3: Sad trombone for Es Teh + Cash register cha-ching for Sultan Bakso!
add(sweep(311, 277, 0.45, 1.5), 13.6, -0.15, 0.22)
add(sweep(277, 233, 0.55, 1.5), 14.1, -0.15, 0.22)
# Cha-ching!
add(tone(1760, 0.28, 10, 'bell'), 16.0, 0.1, 0.32)
add(tone(2349, 0.45, 7, 'bell'), 16.12, 0.15, 0.34)
add(tone(2093, 0.38, 8, 'bell'), 18.7, 0.0, 0.32)

# Scene 4: Motor slip + sleigh bells + kids sliding whoosh
add(lp(noise(1.2), 260) * env(int(1.2 * SR), 0.1, 0.2) * (0.6 + 0.4 * np.sin(2 * np.pi * 24 * tt(int(1.2 * SR)))), 20.0, 0, 0.22)
for jt in [21.9, 22.3, 22.7, 23.1, 23.5, 23.9]:
    add(bp(noise(0.08), 4000, 9500) * np.exp(-tt(int(0.08 * SR)) * 35), jt, 0.2, 0.22)
    add(tone(2637, 0.15, 18, 'bell'), jt, 0.2, 0.16)
add(sweep(320, 920, 0.55, 2.5), 25.4, 0, 0.22)
add(sweep(400, 1100, 0.50, 2.5), 26.5, 0.15, 0.20)

# Scene 5: Comic pops for outfits + Tukang Parkir whistle ("Priiit!")
for pt in [32.7, 34.0, 35.1]:
    add(sweep(260, 640, 0.14, 8), pt, 0, 0.32)
# Pea whistle (trilled high sine)
n_w = int(0.65 * SR); tw = tt(n_w)
fw = 2850 + 180 * np.sin(2 * np.pi * 28 * tw)
whistle = np.sin(2 * np.pi * np.cumsum(fw) / SR) * env(n_w, 0.03, 0.08)
add(whistle, 36.85, 0.0, 0.30)

# Scene 6: Snowman sparkle + camera shutter click!
chime_sparkle(40.2, 0.0, 0.22)
add(bp(noise(0.05), 1600, 6500) * np.exp(-tt(int(0.05 * SR)) * 75), 43.2, 0, 0.55)
add(tone(1200, 0.06, 35), 43.2, 0, 0.25)

# Scene 7 & 8: High-altitude mountain wind + melting water drops
wind(44.5, 21.0, 320, 820, 0.11)
for dt in [66.2, 67.4, 68.5, 69.3]:
    add(sweep(1100, 520, 0.11, 14), dt, 0.0, 0.18)

# Scene 9: Wake-up chime + gentle tropical fan hum
add(sweep(330, 523, 0.35, 3), 70.9, 0, 0.20)
n_fan = int(11.5 * SR); tf = tt(n_fan)
fan_hum = (lp(noise(11.5), 240) * 0.14 + np.sin(2 * np.pi * 92 * tf) * 0.03) * env(n_fan, 0.5, 0.8)
add(fan_hum, 71.2, 0.2, 0.22)

# ============================================================================
# 2. BACKGROUND MUSIC — DUAL MOOD!
#    Part A (0.0 - 44.3s): Cheerful playful winter music (glockenspiel + pizzicato bounce)
#    Part B (44.4 - 82.8s): Soft, majestic, emotional solo piano + warm pad
# ============================================================================
# Part A: Cheerful winter melody in C major (118 BPM)
bpm = 118.0
beat = 60.0 / bpm
mel_a = [
    523.25, 659.25, 783.99, 659.25,  # C5 E5 G5 E5
    587.33, 698.46, 880.00, 698.46,  # D5 F5 A5 F5
    523.25, 659.25, 783.99, 1046.50, # C5 E5 G5 C6
    783.99, 659.25, 587.33, 493.88,  # G5 E5 D5 B4
]
bass_a = [130.81, 130.81, 174.61, 174.61, 130.81, 130.81, 196.00, 196.00]

t = 0.0; bi = 0
while t < 44.1:
    fade_out = max(0.0, min(1.0, (44.1 - t) / 1.5))
    # Soft winter sleigh-bell pulse on offbeats
    if bi % 2 == 1:
        add(bp(noise(0.045), 4500, 9500) * np.exp(-tt(int(0.045 * SR)) * 50), t, 0.15, 0.09 * fade_out, mus=True)
    # Bouncy bass
    if bi % 2 == 0:
        bf = bass_a[(bi // 2) % len(bass_a)]
        add(tone(bf, 0.28, 8, 'sin'), t, -0.1, 0.26 * fade_out, mus=True)
    # Glockenspiel / bell melody
    mf = mel_a[bi % len(mel_a)]
    add(tone(mf, 0.36, 6.5, 'bell'), t, 0.18 if bi % 2 else -0.18, 0.14 * fade_out, mus=True)
    t += beat * 0.5
    bi += 1

# Part B: Soft, majestic, touching piano + warm string pad (44.4 - 82.8s)
# Progression in G major / E minor (hopeful & majestic in Scene 7, bittersweet in Scene 8, reflective in Scene 9)
chords_b = [
    # Scene 7: Majestic G - D/F# - Em7 - Cmaj7
    (44.5, 3.2, [196.00, 293.66, 392.00, 493.88], [587.33, 659.25, 783.99]),
    (47.7, 3.2, [185.00, 293.66, 369.99, 440.00], [587.33, 659.25, 739.99]),
    (50.9, 3.4, [164.81, 246.94, 329.63, 392.00], [493.88, 587.33, 659.25]),
    (54.3, 3.6, [130.81, 261.63, 329.63, 392.00], [493.88, 587.33, 783.99]),
    # Scene 8: Touching / melancholic Em - C - G - Dsus4 - Em - C
    (57.9, 3.2, [164.81, 246.94, 329.63, 392.00], [659.25, 587.33, 493.88]),
    (61.1, 3.2, [130.81, 261.63, 329.63, 392.00], [587.33, 493.88, 392.00]),
    (64.3, 3.2, [146.83, 220.00, 293.66, 369.99], [440.00, 493.88, 587.33]),
    (67.5, 3.1, [164.81, 246.94, 329.63, 392.00], [493.88, 440.00, 392.00]),
    # Scene 9: Reflective warm resolution C - G - D - G
    (70.6, 3.0, [130.81, 261.63, 329.63, 392.00], [523.25, 587.33, 659.25]),
    (73.6, 3.0, [196.00, 293.66, 392.00, 493.88], [587.33, 493.88, 392.00]),
    (76.6, 3.0, [146.83, 220.00, 293.66, 369.99], [440.00, 493.88, 587.33]),
    (79.6, 3.6, [196.00, 293.66, 392.00, 493.88], [587.33, 783.99]),
]

for t0, dur_c, chord, arp in chords_b:
    # Warm sustained string pad
    n_p = int(dur_c * SR); tp = tt(n_p)
    pad = np.zeros(n_p)
    for f in chord[:3]:
        pad += (np.sin(2 * np.pi * f * tp) + 0.2 * np.sin(2 * np.pi * f * 2 * tp)) * 0.16
    pad *= env(n_p, 0.55, 0.75)
    add(pad, t0, -0.2, 0.24, mus=True)
    add(pad, t0, 0.2, 0.24, mus=True)

    # Gentle piano chord + arpeggio notes
    for ci, f in enumerate(chord):
        add(tone(f, dur_c * 0.95, 1.4, 'piano'), t0 + ci * 0.04, -0.15 + ci * 0.1, 0.17, mus=True)
    for ai, f in enumerate(arp):
        add(tone(f, 1.8, 1.8, 'piano'), t0 + 0.75 + ai * 0.72, 0.15 if ai % 2 else -0.15, 0.16, mus=True)

# Master soft limiter
Lch = np.tanh((SL + ML * 0.72) * 0.92)
Rch = np.tanh((SRc + MR * 0.72) * 0.92)
stereo = np.stack([Lch, Rch], axis=1)
pcm = (np.clip(stereo, -1, 1) * 32767).astype(np.int16)

with wave.open(P + 'out/sfx.wav', 'wb') as wf:
    wf.setnchannels(2)
    wf.setsampwidth(2)
    wf.setframerate(SR)
    wf.writeframes(pcm.tobytes())
print('sfx.wav ok')
