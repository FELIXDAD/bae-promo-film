#!/usr/bin/env python3
"""BAE's own interface, frame by frame, without a window (bae --headless --smoke-test).

A sequence is a Python list of dicts, one per film frame:
  {"project": path, "do": ["action{json}", ...groups], "pointer": ["x,y[,down|up]", ...], "skin": id, "n": UI frames to run}
Equal frames are drawn once.  Output: 3840x2160 HEVC 10 bit, visually lossless.
"""
import hashlib, json, os, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
BIN = os.environ["BAE_BIN"]; CACHE = os.environ.get("FILM_WORK", "/tmp/bae-film") + "/uicache"; os.makedirs(CACHE, exist_ok=True)

def draw(spec, size="2560x1440", scale="1.5"):
    k = hashlib.sha1(json.dumps([spec, size, scale, os.path.getmtime(spec["project"]) if spec.get("project") else 0, BIN], sort_keys=True).encode()).hexdigest()[:20]
    out = f"{CACHE}/{k}.png"
    if os.path.exists(out): return out
    do = spec.get("do", []); ptr = spec.get("pointer", [])
    n = spec.get("n") or max(len(do), len(ptr)) + 4
    env = dict(os.environ, BAE_HOME=os.environ.get("FILM_WORK", "/tmp/bae-film") + "/home-ui", BAE_SMOKE_SIZE=size, BAE_SMOKE_SCALE=scale, BAE_LANG="zh-CN",
               BAE_SMOKE_SCREENSHOT=out + ".bmp", BAE_SMOKE_INVOKE="|".join(do) or "motion.panel.nop", BAE_SMOKE_POINTER="|".join(ptr), LANG="zh_CN.UTF-8")
    if spec.get("skin"): env["BAE_SMOKE_SKIN"] = spec["skin"]
    r = subprocess.run([BIN, "--headless", "--smoke-test", str(n), *([spec["project"]] if spec.get("project") else [])], env=env, capture_output=True, text=True)
    if not os.path.exists(out + ".bmp"): raise RuntimeError(r.stdout[-300:] + r.stderr[-600:])
    if spec.get("full") and size == "2560x1440" and spec.get("try", 0) < 4:      # the viewer renders in the background: was it done?
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", out + ".bmp", "-vf", "crop=2234:1257:805:202,scale=32:18", "-pix_fmt", "gray", "-f", "rawvideo", "-"], capture_output=True).stdout
        if raw and max(raw) - min(raw) < 40:
            os.remove(out + ".bmp"); again = draw(dict(spec, n=n * 2, **{"try": spec.get("try", 0) + 1}), size, scale)
            shutil.copy(again, out); return out
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", out + ".bmp", "-compression_level", "1", out], check=True); os.remove(out + ".bmp")
    return out

def stale(files):
    """Pictures that jump away for one to three drawings and come back: the viewer was still a step behind, or a model was still loading."""
    import numpy as np
    seq = [x for i, x in enumerate(files) if i == 0 or x != files[i - 1]]
    small = lambda x: np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", x, "-vf", "scale=384:216", "-pix_fmt", "gray", "-f", "rawvideo", "-"], capture_output=True).stdout, np.uint8).astype(np.float32)
    with ThreadPoolExecutor(8) as p: a = np.stack(list(p.map(small, seq)))
    D = lambda k: np.abs(a[k:] - a[:-k]).mean(axis=1); d = D(1); bad = set()
    for w in (1, 2, 3):
        for i, v in enumerate(D(w + 1) if len(a) > w + 1 else []):
            if d[i] > .25 and d[i + w] > .25 and v < .35 * min(d[i], d[i + w]): bad.update(seq[i + 1:i + w + 1])
    return bad

def movie(frames, out, fps=60, jobs=4):
    key = lambda f: json.dumps(f, sort_keys=True)
    once = {key(f): f for f in frames}                      # equal frames are drawn once
    with ThreadPoolExecutor(jobs) as p: done = dict(zip(once, p.map(draw, once.values())))
    files = [done[key(f)] for f in frames]
    for again in (2, 3, 5):                                 # draw the stale ones once more, with more time and less company
        bad = stale(files); print(os.path.basename(out), "stale:", len(bad), flush=True)
        if not bad: break
        redo = [f for f in once.values() if done[key(f)] in bad]
        with ThreadPoolExecutor(2) as p:
            for f, x in zip(redo, p.map(lambda f: draw(dict(f, n=(f.get("n") or 40) * again)), redo)): shutil.copy(x, done[key(f)])
    else:
        if stale(files): print("STILL STALE", out, file=sys.stderr)
    with tempfile.NamedTemporaryFile("w", suffix=".txt", delete=False) as f:
        for x in files: f.write(f"file '{x}'\nduration {1/fps:.6f}\n")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f.name, "-r", str(fps), "-c:v", "hevc_videotoolbox", "-q:v", "82", "-pix_fmt", "p010le", "-tag:v", "hvc1", out], check=True)
    os.unlink(f.name); print(out, len(files), "frames,", len(set(files)), "drawn,", os.path.getsize(out) // 1024, "KB")
