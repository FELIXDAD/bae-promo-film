#!/usr/bin/env python3
"""Looks for single bad frames (a jump away and back), frozen stretches and the real cuts in a render."""
import subprocess, sys
import numpy as np
r = subprocess.Popen(["ffmpeg", "-v", "error", "-i", sys.argv[1], "-vf", "scale=96:54", "-pix_fmt", "gray", "-f", "rawvideo", "-"], stdout=subprocess.PIPE).stdout.read()
a = np.frombuffer(r, np.uint8).reshape(-1, 54, 96).astype(np.float32); n = len(a)
d = np.abs(a[1:] - a[:-1]).mean(axis=(1, 2)); d2 = np.abs(a[2:] - a[:-2]).mean(axis=(1, 2))
pop = [i + 1 for i in range(len(d2)) if d[i] > 4 and d[i + 1] > 4 and d2[i] < .45 * min(d[i], d[i + 1])]
cuts = [i + 1 for i in range(1, len(d) - 1) if d[i] > 11 and d[i] > 3.5 * max(d[i - 1], d[i + 1], .4)]
run, still = 0, []
for i, v in enumerate(d):
    run = run + 1 if v < .02 else 0
    if run == 60: still.append(i - 59)
print("frames", n, "\nsingle bad frames:", pop[:40], "\ncuts:", cuts, "\nfrozen for a second from:", still[:20], "\ndarkest means:", np.round(a.mean(axis=(1, 2)).min(), 1))
