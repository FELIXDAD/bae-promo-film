#!/usr/bin/env python3
"""Sound effects for the film: real recordings (Soundly), laid from one table.
sfx.py <folder with the recordings> <out.wav>      the plan is in 声音设计.md
A row:  code, at (s), take from (s), length (s), level (dB RMS for beds, dB peak for the rest), options
  hit=t   the moment t inside the take falls on `at`      rate   tape speed, <1 = lower and longer      lp / hp   filters, Hz
  fi / fo   fades, s      pan   -1..1, or (from, to)      wide   side level      swell   (t, dB) points on the row's own clock"""
import glob, os, sys
import numpy as np, soundfile as sf
from scipy.ndimage import minimum_filter1d, uniform_filter1d
from scipy.signal import butter, sosfiltfilt, resample
SR = 48000; BAR = 12 / 7; b = BAR / 4; N = round(376 * b * SR); B = lambda beat: beat * b      # everything hangs on the beats of 90-总合成.jsx
SRC, OUT = sys.argv[1:3]; miss = set()

BED = [  # one floor from 0 to the end: two lanes, every seam covered by the other lane
    ("A1_02", 0, 0, 60, -41, dict(fi=.02, fo=5)), ("A1_03", 54, 0, 60, -41, dict(fi=5, fo=6)), ("A1_01", 107, 0, 55, -43, dict(fi=6, fo=2.5, lp=6000)),
    ("A2_02", 0, 5, 23, -39, dict(fi=.02, fo=1.4, lp=2500)),                                   # the room with the two machines
    ("A3_02", B(56) - .8, 0, 9.5, -42, dict(fi=1.2, fo=1.2, lp=3000, wide=1.5)),               # the hall
    ("A2_02", B(75.5), 30, 9.6, -33, dict(fi=.4, fo=.5, lp=2600, swell=[(0, -8), (2, -6), (4.6, 0), (8.6, 0), (9.6, -6)])),   # nothing but the fans while AE thinks
    ("A2_03", B(124) - .7, 2, 11, -43, dict(fi=1.2, fo=1.6, lp=1800, wide=1.5)),
    ("A2_01", B(148) - .8, 0, 59, -39, dict(fi=1.6, fo=3)),
    ("A3_01", B(264) - 1, 0, 12, -44, dict(fi=1.5, fo=2, lp=2000)),
    ("A3_02", B(294) - 1.2, 0, 24, -40, dict(fi=2.4, fo=3)),
    ("OWN_ski", B(346), .9, 4.0, -37, dict(fi=.25, fo=.5, lp=7000, hp=140)),                    # the user's own clips bring their own air: snow under the skis
]
MOVE = [  # long camera moves and big changes only
    ("B1_03", 1.05, 0, 2.0, -19, dict(hit=.64, rate=.42, lp=700, fi=.6, fo=1.8, pan=(-.3, .2))),
    ("B4_01", 0, 5, 5.1, -27, dict(fi=.05, fo=.3, lp=2400, pan=-.15)),
    ("B2_01", B(42.4), 0, 4, -17, dict(fi=.05, fo=.9, lp=2400, wide=1.4)),
    ("B1_01", B(62), .3, 2.1, -18, dict(hit=.54, rate=.36, lp=520, fi=.7, fo=1.6)),
    ("B2_01", B(124) + 3.53, 0, 4, -17, dict(fi=.02, fo=.9, lp=2600, wide=1.4)),
    ("B1_02", B(124) + 8.74, 0, .95, -22, dict(hit=.27, rate=.5, lp=900, fi=.3, fo=.8)),
    ("B1_01", B(148) + 1.2, .3, 2.1, -20, dict(hit=.54, rate=.38, lp=600, fi=.7, fo=1.6, pan=(.35, 0))),
    ("B6_01", B(165.5) + .5, .1, 2.6, -20, dict(fi=.4, fo=1.2, lp=620, rate=.9)),
    ("B4_01", B(200) + .6, 24, 5.0, -26, dict(fi=.35, fo=.28, lp=2400, pan=(-.4, .4))),
    ("B4_01", B(215) + .5, 34, 4.7, -26, dict(fi=.35, fo=.28, lp=2400, pan=(-.4, .4))),
    ("B3_01", B(228) + .02, 0, 3, -20, dict(fi=.01, fo=.8, lp=3000)),
    ("B3_02", B(231), 0, 3, -23, dict(fi=.01, fo=.7, lp=2600)),
    ("B3_03", B(235), 0, 3, -23, dict(fi=.01, fo=.7, lp=2600)),
    ("B6_02", B(240) + .7, 0, 4.4, -20, dict(fi=1.4, fo=2.4, lp=380, rate=.72)),
    ("B1_02", B(240) + 1.75, 2.1, 1.5, -17, dict(hit=.35, rate=.3, lp=520, fi=1.0, fo=2.2, wide=1.4)),
    ("B1_01", B(329) + 1.2, .3, 2.1, -23, dict(hit=.54, rate=.31, lp=480, fi=.8, fo=1.8, pan=(-.25, .1))),
]
HITS = [B(24), B(114.5), B(148) + 2.1, B(364.5)]
HIT = [  # four in the whole film, low and soft: the bar lets go, the warning, the project lands, the end
    ("C1_02", HITS[0], 0, 2.1, -5, dict(hit=.105, rate=.84, fo=1.1)), ("C2_03", HITS[0] + .02, .68, 6.6, -14, dict(hit=.05, fi=.04, fo=4.2, lp=260)),
    ("C1_02", HITS[1], 0, 2.1, -7, dict(hit=.09, fo=.9)), ("C2_01", HITS[1] + .05, .2, 6.6, -17, dict(hit=.72, fi=.4, fo=3.8, lp=220)),
    ("C1_03", HITS[2], 0, 1.2, -11, dict(hit=.055, fo=.6)),
    ("C1_02", HITS[3], 0, 2.1, -7, dict(hit=.105, rate=.84, fo=1.1)), ("C2_02", HITS[3] + .1, 2.55, 7, -9, dict(hit=.55, fi=.45, fo=5.2, lp=300)),
]
# typing: single strokes out of one recording of an old keyboard, on the moments the letters appear
MOVE += [("OWN_fireworks", B(359) + .58 + .1, 2.3, 1.9, -9, dict(fi=.012, fo=.7, hp=40, wide=1.5))]      # the bang of that very firework, moved up to its light
KEYS = ("B7_03", [B(325) + .12 + i * .074 + (.05 if i > 6 else 0) + (.06 if i > 11 else 0) + (i * 37 % 5) * .006 for i in range(1, 19) if i not in (3, 7, 10, 14, 17)], -27, 1900)
cache = {}
def load(code):
    if code not in cache:
        f = sorted(glob.glob(os.path.join(SRC, code + "_*")))
        if not f: miss.add(code); cache[code] = None
        else:
            x, sr = sf.read(f[0], always_2d=True); x = x[:, :2] if x.shape[1] > 1 else np.repeat(x, 2, 1); assert sr == SR, f[0]; cache[code] = x
    return cache[code]
def filt(x, kind, fc): return sosfiltfilt(butter(2, fc, kind, fs=SR, output="sos"), x, axis=0)
def lay(bus, row, bed):
    code, at, frm, ln, lev, o = row; lev += LIFT[id(bus)]; x = load(code)
    if x is None: return
    x = x[int(frm * SR):int((frm + ln) * SR)]; r = o.get("rate", 1)
    if r != 1: x = resample(x, int(len(x) / r))
    x = filt(x, "low", o["lp"]) if "lp" in o else x; x = filt(x, "high", o.get("hp", 24)); n = len(x); t = np.arange(n) / SR
    fi, fo = min(o.get("fi", .003), n / SR / 2), min(o.get("fo", .3), n / SR / 2)
    e = np.sin(np.clip(t / fi, 0, 1) * np.pi / 2) ** 2 * np.sin(np.clip((n / SR - t) / fo, 0, 1) * np.pi / 2) ** 2
    if "swell" in o: e = e * 10 ** (np.interp(t, *zip(*o["swell"])) / 20)
    if o.get("wide", 1) != 1: m, s = x.mean(1, keepdims=True), (x[:, :1] - x[:, 1:]) / 2 * o["wide"]; x = np.hstack([m + s, m - s])
    ref = np.sqrt((x ** 2).mean()) if bed or o.get("bed") else np.abs(x).max(); x = x * e[:, None] * 10 ** (lev / 20) / (ref + 1e-9)
    p = o.get("pan", 0); p = np.linspace(*p, n) if isinstance(p, tuple) else np.full(n, float(p)); x = x * np.stack([np.cos((p + 1) * np.pi / 4), np.sin((p + 1) * np.pi / 4)], 1) * np.sqrt(2)
    i = round((at - o.get("hit", 0) / r) * SR); a = max(0, -i); z = min(n, N - i)
    if z > a: bus[i + a:i + z] += x[a:z]
bed, mv, hit = (np.zeros((N, 2)) for _ in range(3)); LIFT = {id(bed): 6, id(mv): 9, id(hit): 1.5}   # against music at -14 LUFS
for r in BED: lay(bed, r, True)
for r in MOVE: lay(mv, r, False)
for r in HIT: lay(hit, r, False)
k = load(KEYS[0])
if k is not None:
    a = np.abs(k).max(1); on = []; i = 0
    while i < len(a) - SR // 4:
        if a[i] > .06: on.append(i); i += int(.22 * SR)
        else: i += 24
    for j, t in enumerate(KEYS[1]):
        f = on[(j * 5 + 2) % len(on)] / SR - .004; lay(mv, (KEYS[0], t, max(0, f), .16, KEYS[2] + (j * 7 % 5 - 2) * .9, dict(fi=.002, fo=.08, lp=KEYS[3], hp=60, pan=-.12 + .05 * (j % 4))), False)
# the floor steps back a moment before each hit
g = np.ones(N); t = np.arange(N) / SR
for at, d in zip(HITS, (.3, .4, .65, .45)): g *= np.interp(t, [at - .75, at - .12, at, at + .9], [1, d, d, 1], left=1, right=1)
if '--stems' in sys.argv: [sf.write(OUT[:-4] + '_' + n + '.wav', x, SR) for n, x in (('bed', bed * g[:, None]), ('move', mv), ('hit', hit))]
mix = bed * g[:, None] + mv + hit; e = np.minimum(1, (N - np.arange(N)) / (.9 * SR)); mix *= e[:, None]
pk = np.abs(mix).max(); TH = 10 ** (-4.0 / 20); w = int(.012 * SR)      # only the peaks are held, 12 ms ahead, slow back
gr = uniform_filter1d(minimum_filter1d(np.minimum(1, TH / np.maximum(np.abs(mix).max(1), 1e-9)), 2 * w + 1), w); mix *= gr[:, None]; mix *= min(1, 10 ** (-3.6 / 20) / np.abs(resample(mix, N * 2)).max())
sf.write(OUT, mix, SR, subtype="PCM_24"); print("samples", N, "peak before", round(20 * np.log10(pk), 1), "dB; missing:", sorted(miss) or "none")
