#!/usr/bin/env python3
"""Run JSX files in a BAE project without a window, save it, and render frames.

usage: jsx.py <project.bae> [--create] a.jsx b.jsx … [--shot COMP:frame[:scale] out.png]…
"""
import json, os, subprocess, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from baemcp import Bae, bae_executable

def main(a):
    create = "--create" in a and (a.remove("--create") or True)
    shots = []
    while "--shot" in a:
        i = a.index("--shot"); shots.append((a[i + 1], a[i + 2])); del a[i:i + 3]
    proj, files = a[0], a[1:]
    if files:
        b = Bae(project=proj, create=create, quiet=True, extra_args=("--permission", "any-layer"))
        try: b.call("sublayer_set_edit_target", {"id": "root"})
        except Exception as e: print("edit target:", e)
        for f in files:
            t = time.time(); src = open(f, encoding="utf-8").read()
            txt, _ = b.call("script_run", {"source": src, "name": os.path.basename(f)}, check=False)
            try:
                r = json.loads(txt); o = r.get("output") or r; print(f"{os.path.basename(f)} {time.time()-t:.1f}s ->", str(o.get("result") or o)[:1500])
            except Exception: print(os.path.basename(f), txt[:3000]); 
        b.call("script_run", {"source": "app.project.save(); 'saved'", "name": "save.jsx"}, check=False)
        b.close() if hasattr(b, "close") else b.proc.stdin.close(); b.proc.wait(30)
    for s, o in shots:
        c, f, *sc = s.split(":"); t = time.time()
        r = subprocess.run([bae_executable(), "render", "-c", c, "--frame", f, "--resolution", sc[0] if sc else "full", "--alpha", "background", "--json", "-o", o, proj], capture_output=True, text=True)
        try:
            j = json.loads(r.stdout); print(o, f"{time.time()-t:.1f}s", {k: j[k] for k in ("failed_effects", "failed_footage") if j.get(k)})
        except Exception: print(o, r.returncode, r.stdout[-400:], r.stderr[-1500:])

if __name__ == "__main__": main(sys.argv[1:])
