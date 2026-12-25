#!/usr/bin/env python3
"""The recording made ready: vo_fix.py <raw.wav> <clean.wav>      same length, every word stays on its moment
The order of the team's guide "如何处理旁白录音 101": 1 repair (breaths, mouth clicks, plosives, s), 2 EQ, 3 compressor, 4 normalize.
Audition's "auto heal" = the spot in the spectrogram is filled from what stands before and after it."""
import sys, numpy as np, soundfile as sf
from scipy.signal import stft, istft, butter, sosfiltfilt, sosfilt, tf2sos, lfilter
from scipy.ndimage import median_filter, uniform_filter1d, maximum_filter1d, minimum_filter1d
SRC, DST = sys.argv[1:3]; x, sr = sf.read(SRC); x = x if x.ndim == 1 else x.mean(1); N = len(x); db = lambda v: 20 * np.log10(np.maximum(v, 1e-9)); rep = {}
def env(y, ms): return np.sqrt(np.maximum(uniform_filter1d(y ** 2, max(1, int(ms / 1000 * sr))), 0))
x = sosfiltfilt(butter(2, 60, "high", fs=sr, output="sos"), x)
speech = np.percentile(db(env(x, 50)), 85)                                             # the usual level of this voice
# ---- 1a mouth clicks: thin bright lines in the spectrogram, shorter than any sound of speech.  Healed from both sides, only the bins that stick out
nf, hop = 512, 64; f, t, Z = stft(x, sr, nperseg=nf, noverlap=nf - hop, window="hann"); A = np.abs(Z); L = db(A)
wide = median_filter(L, size=(1, 23)); out = L - wide; hi = (f > 2500) & (f < 16000); lo = (f > 150) & (f < 1200)
score = np.mean(np.clip(out[hi], 0, 30) > 10, axis=0); quiet = db(np.sqrt((A[lo] ** 2).mean(0)));  ref = np.percentile(quiet, 85)
click = (score > .5); run = np.diff(np.concatenate([[0], click.astype(int), [0]])); a, z = np.where(run == 1)[0], np.where(run == -1)[0]; n = 0
for i, j in zip(a, z):
    ln = (j - i) * hop / sr
    lowjump = quiet[j:j + 26].max(initial=-99) - quiet[max(0, i - 8):i + 1].mean()               # a consonant is followed by a vowel, a click is not
    if ln > .009 or lowjump > 5: continue
    p, q = max(0, i - 3), min(L.shape[1], j + 3); k = out[:, p:q] > 5; k[f < 1200] = False; Z[:, p:q] = np.where(k, Z[:, p:q] * 10 ** ((wide[:, p:q] - L[:, p:q]) / 20), Z[:, p:q]); n += 1
rep["mouth clicks healed"] = n
# ---- 1b plosives: a puff below 120 Hz that stands far over the voice's own bass is pressed down
A = np.abs(Z); bass = db(np.sqrt((A[(f > 40) & (f < 130)] ** 2).mean(0))); body = np.percentile(bass, 93); g = -np.clip(bass - body, 0, 14); g = uniform_filter1d(minimum_filter1d(g, 5), 5); rep["plosives pressed (frames over 3 dB)"] = int((g < -3).sum())
Z *= 10 ** (np.outer(np.clip((190 - f) / 80, 0, 1), g) / 20)
# ---- 1c s, sh, x, q: only the band, only the moments over the usual
A = np.abs(Z); s = db(np.sqrt((A[(f > 5000) & (f < 10500)] ** 2).mean(0))); v = db(np.sqrt((A[(f > 300) & (f < 3000)] ** 2).mean(0))); th = np.percentile(s[v > np.percentile(v, 50)], 88); g = -np.clip((s - th) * .6, 0, 5); g = uniform_filter1d(g, 7); rep["s pressed, most"] = round(float(g.min()), 1)
Z *= 10 ** (np.outer(np.interp(f, [3800, 5200, 11000, 14000], [0, 1, 1, .6]), g) / 20)
_, y = istft(Z, sr, nperseg=nf, noverlap=nf - hop, window="hann"); y = np.pad(y, (0, max(0, N - len(y))))[:N]
# ---- 1d breaths and everything between the phrases: down to nothing, soft edges.  Inside a phrase a breath is only lowered
e = db(env(y, 20)); hf = db(env(sosfiltfilt(butter(4, 2500, "high", fs=sr, output="sos"), y), 20)); lf = db(env(sosfiltfilt(butter(4, [120, 900], "band", fs=sr, output="sos"), y), 20))
breath = (e > speech - 48) & (e < speech - 24) & (hf - lf > -8); voice = e > speech - 26; near = maximum_filter1d(voice.astype(float), int(.16 * sr)) > 0
breath = minimum_filter1d(maximum_filter1d(breath.astype(float), int(.03 * sr)), int(.19 * sr)) > 0; breath = maximum_filter1d(breath.astype(float), int(.16 * sr)) > 0
g = np.where(near, 0., -60.); g = np.where(breath & near, -14., g); g = uniform_filter1d(g, int(.05 * sr)); y *= 10 ** (g / 20); rep["seconds of breath lowered"] = round(float((breath & (e > speech - 45)).mean() * N / sr), 1)
# ---- 2 EQ: the guide's curve, then a little for this voice
def peak(fc, G, Q): A = 10 ** (G / 40); w = 2 * np.pi * fc / sr; al = np.sin(w) / 2 / Q; c = np.cos(w); return tf2sos([1 + al * A, -2 * c, 1 - al * A], [1 + al / A, -2 * c, 1 - al / A])
def shelf(fc, G, high):
    A = 10 ** (G / 40); w = 2 * np.pi * fc / sr; c = np.cos(w); al = np.sin(w) / 2 * np.sqrt(2); r = 2 * np.sqrt(A) * al; s = 1 if high else -1
    return tf2sos([A * ((A + 1) + s * (A - 1) * c + r), -s * 2 * A * ((A - 1) + s * (A + 1) * c), A * ((A + 1) + s * (A - 1) * c - r)], [(A + 1) - s * (A - 1) * c + r, s * 2 * ((A - 1) - s * (A + 1) * c), (A + 1) - s * (A - 1) * c - r])
# The guide's preset is 116 Hz +1.1, 715 Hz -2.8, 1797 Hz +0.6, 5567 Hz -2.1, 12528 Hz -6.5: made for a voice with sharp highs, and it says to make one per voice.
# This voice has the opposite: 6.3 kHz stands about 10 dB under a usual male voice.  The lower half is the guide's, the upper half opens instead of closing; the s is held by 1c
GUIDE = [shelf(116, 1.1, False), peak(330, -1.5, .9), peak(715, -2.2, .5), peak(1797, .6, .4), peak(3300, 1.5, .8), peak(6200, 4.0, .8), shelf(9500, 3.0, True)]
MINE = [peak(*q) for q in ((float(v) for v in a.split(",")) for a in sys.argv[3:])]
def ltas(y): f, P = stft(y, sr, nperseg=4096)[0], None; A = np.abs(stft(y, sr, nperseg=4096)[2]) ** 2; k = A.sum(0) > np.percentile(A.sum(0), 55); P = A[:, k].mean(1); return [round(10 * np.log10(P[(f >= c / 1.12) & (f < c * 1.12)].mean() + 1e-20), 1) for c in (100, 160, 250, 400, 630, 1000, 1600, 2500, 4000, 6300, 10000, 14000)]
b0 = ltas(x)
for q in GUIDE + MINE: y = sosfilt(q, y)
# ---- 3 the guide's compressor (-8 dB, 11.8:1, 10 ms, 254.9 ms) on a voice whose peaks stand at 99 %; before it a slow hand brings loud and soft phrases together
y *= .99 / np.abs(y).max(); e = db(env(y, 400)); on = db(env(y, 50)) > np.percentile(db(env(y, 50)), 85) - 24; tgt = np.median(e[on]); g = np.clip((tgt - e) * .6, -6, 6) * on; w = uniform_filter1d(on.astype(float), int(.5 * sr)) + 1e-3; g = uniform_filter1d(g, int(.5 * sr)) / w; y *= 10 ** (np.clip(g, -6, 6) / 20); y *= .99 / np.abs(y).max()
def comp(y, th, ratio, at, re):
    d = db(np.abs(y)); G = -np.maximum(d - th, 0) * (1 - 1 / ratio); ds = 16; G = G[: len(G) // ds * ds].reshape(-1, ds).min(1); a1, a2 = np.exp(-ds / sr / at), np.exp(-ds / sr / re); o = np.empty_like(G); c = 0.
    for i, v in enumerate(G): c = a1 * c + (1 - a1) * v if v < c else a2 * c + (1 - a2) * v; o[i] = c
    return y * 10 ** (np.interp(np.arange(len(y)), np.arange(len(o)) * ds + ds / 2, o) / 20), o
y, o = comp(y, -18, 2.2, .012, .18); y *= .99 / np.abs(y).max(); y, o2 = comp(y, -8, 11.8, .010, .2549); rep["compressor, most"] = (round(float(o.min()), 1), round(float(o2.min()), 1))
# ---- 4 normalize
y *= .99 / np.abs(y).max(); sf.write(DST, y, sr, subtype="PCM_24"); rep["tone before"] = b0; rep["tone after"] = ltas(y); rep["same length"] = len(y) == N
for k, v in rep.items(): print(k, v)
