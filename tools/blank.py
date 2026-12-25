#!/usr/bin/env python3
"""Finds frames whose viewer is empty (the offscreen interface was caught before the picture was ready)."""
import subprocess, sys
import numpy as np
for f in sys.argv[1:]:
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-vf", "crop=2234:1257:805:202,scale=64:36", "-pix_fmt", "gray", "-f", "rawvideo", "-"], capture_output=True).stdout
    a = np.frombuffer(r, np.uint8).reshape(-1, 36, 64).astype(float); s = a.std(axis=(1, 2)); bad = np.where(s < 3)[0]; d = np.abs(np.diff(a, axis=0)).mean(axis=(1, 2))
    jump = [i + 1 for i in range(1, len(d) - 1) if d[i] > 12 and d[i] > 6 * max(.3, min(d[i - 1], d[i + 1]))]
    print(f.split("/")[-1], len(a), "frames; empty:", len(bad), list(bad[:12]), "jumps:", jump[:12])
