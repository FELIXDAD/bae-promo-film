#!/usr/bin/env python3
"""The user's own music cut to the film (voice-over version).  music.py <BGM.wav> <out.wav>
Film bars <- source bars.  The gap before bar 6 is real silence: that is what makes the drop land."""
import sys, numpy as np, soundfile as sf
from scipy.signal import resample_poly
SR = 48000; BAR = 12 / 7; END = 94; OFF = -.0236
CUT = [(0, 4.6, 8), (6, 14, 40), (14, 22, 104), (22, 31, 112), (31, 37, 34), (37, 60, 40), (60, 72, 8), (72, 79, 104), (79, 94, 120)]
GAIN = {0: 1.6, 60: 1.3}
x, sr = sf.read(sys.argv[1]); x = resample_poly(x, 160, 147, axis=0) if sr == 44100 else x
N = round(END * BAR * SR); out = np.zeros((N + SR, 2)); X = int(.012 * SR)
for a, z, s in CUT:
    i, n, j = round(a * BAR * SR), round((z - a) * BAR * SR), round((s * BAR + OFF) * SR); p, q = i - (X if a else 0), j - (X if a else 0)
    if q < 0: p -= q; n += q; q = 0
    g = x[q:q + n + 2 * X].copy() * GAIN.get(a, 1); f = np.linspace(0, 1, X)[:, None]
    if a: g[:X] *= f
    tail = int(.22 * SR) if z == 4.6 else X; g[-tail:] *= np.linspace(1, 0, tail)[:, None] ** 1.5; out[p:p + len(g)] += g
out = out[:N]; t = np.arange(N) / SR; out *= np.interp(t, [(END - 2.6) * BAR, END * BAR - .05], [1, 0])[:, None]
sf.write(sys.argv[2], np.clip(out * .62, -1, 1), SR, subtype="PCM_24"); print("seconds", N / SR)
