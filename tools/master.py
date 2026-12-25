#!/usr/bin/env python3
"""Voice, music and effects together: master.py voice.wav music.wav out.wav [sfx.wav]      -14 LUFS, true peak under -1 dB
The music steps back under the voice (about 9 dB, slowly up again) and gives the voice its own band."""
import sys, subprocess, re
import numpy as np, soundfile as sf
from scipy.ndimage import maximum_filter1d, uniform_filter1d
from scipy.signal import butter, sosfiltfilt
V, M, O, *S = sys.argv[1:]; v, sr = sf.read(V); m, _ = sf.read(M); n = min(len(v), len(m)); v = v[:n]; m = m[:n]
def lufs(f): return float(re.findall(r"I:\s+(-[\d.]+) LUFS", subprocess.run(["ffmpeg", "-nostdin", "-hide_banner", "-i", f, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr)[-1])
v = v * 10 ** ((-15.5 - lufs(V)) / 20); m = m * 10 ** ((-14.5 - lufs(M)) / 20)
e = np.sqrt(np.maximum(uniform_filter1d(v ** 2, int(.05 * sr)), 0)); on = maximum_filter1d((e > .012).astype(float), int(.9 * sr)); g = uniform_filter1d(on, int(.35 * sr))[:, None]   # 1 while somebody speaks, opens before the word, closes after the phrase
# while the official demo stutters the music goes behind a door: the fans and the frozen picture have the room
b = 3 / 7; t = np.arange(n) / sr; q = np.interp(t, [83.6 * b, 85.2 * b, 95.2 * b, 96 * b], [0, 1, 1, 0])[:, None]; m = m * (1 - q) + sosfiltfilt(butter(2, 260, fs=sr, output="sos"), m, axis=0) * q * .5
mid = sosfiltfilt(butter(2, [900, 4500], "band", fs=sr, output="sos"), m, axis=0)
out = m * 10 ** (-9.5 * g / 20) - mid * .3 * g * 10 ** (-9.5 / 20) + v[:, None]
if S: s, _ = sf.read(S[0]); k = min(n, len(s)); out[:k] += s[:k] * (1 - .35 * g[:k])
sf.write(O + ".tmp.wav", out.astype(np.float32), sr, subtype="FLOAT"); L = lufs(O + ".tmp.wav")
subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", O + ".tmp.wav", "-af", f"volume={-14 - L:.2f}dB,aresample=192000,alimiter=limit=0.84:attack=2:release=60:level=false,aresample=48000", "-c:a", "pcm_s24le", O], check=True); subprocess.run(["rm", O + ".tmp.wav"]); print("before", L, "now", lufs(O))
