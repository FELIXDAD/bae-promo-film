#!/usr/bin/env python3
"""The interface footage of the film: real BAE, drawn offscreen, 3840x2160, 60 fps.  make_ui.py [name…]"""
import json, os, shutil, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from uiseq import draw, movie
from baemcp import Bae
WORK = os.environ.get("FILM_WORK", "/tmp/bae-film"); T, ST, OUT = WORK + "/t", WORK + "/states", os.environ.get("FILM_DIR", os.path.dirname(os.path.dirname(os.path.abspath(__file__)))) + "/footage"
TM = lambda f: 'smoke.time{"frame":%d}' % f
HIDE = "motion.view.show_layer_controls"
OPEN = ["81,475", "81,475,down", "81,475,up", "81,475,down", "81,475,up", "1800,700"]   # double click on the main comp
PAD = ["motion.panel.nop"] * 8

def bez(x, c):
    if x <= 0 or x >= 1: return float(x >= 1)
    lo, hi = 0.0, 1.0
    for _ in range(26):
        m = (lo + hi) / 2; v = 3*(1-m)**2*m*c[0] + 3*(1-m)*m*m*c[2] + m**3
        lo, hi = (m, hi) if v < x else (lo, m)
    return 3*(1-m)**2*m*c[1] + 3*(1-m)*m*m*c[3] + m**3

def state(src, name, code):
    """A copy of a project after a script; kept for the next run."""
    d = f"{ST}/{name}.bae"; stamp = d + ".js"
    if os.path.exists(d) and os.path.exists(stamp) and open(stamp).read() == code and os.path.getmtime(stamp) > os.path.getmtime(src): return d
    if os.path.isdir(d): shutil.rmtree(d)
    elif os.path.exists(d): os.remove(d)
    (shutil.copytree if os.path.isdir(src) else shutil.copy)(src, d)
    b = Bae(project=d, quiet=True, extra_args=("--permission", "any-layer")); b.call("sublayer_set_edit_target", {"id": "root"})
    r = json.loads(b.call("script_run", {"source": code + ";app.project.save();1", "name": "state.jsx"}, check=False)[0])
    if (r.get("output") or {}).get("error"): print(name, r["output"]["error"])
    b.proc.stdin.close(); b.proc.wait(20); open(stamp, "w").write(code); return d

FIND = 'var c;for(var i=1;i<=app.project.numItems;i++)if(app.project.item(i).name=="10 曲线与图案")c=app.project.item(i);'

def empty(): shutil.copy(draw(dict(n=40)), OUT + "/ui-empty.png"); print("ui-empty")

def aep():
    """The file opens and plays, stops, then two presses of U: expressions, then keyframes."""
    P = T + "/图案.aep"; stop = 350
    show = lambda names: [HIDE, TM(stop), 'smoke.select{"names":%s}' % json.dumps(names, ensure_ascii=False), 'motion.reveal{"what":"animated","add":false}']
    fr = [dict(project=P, do=[HIDE, TM(f)], n=160, full=1) for f in range(190, stop + 1)]
    fr += [fr[-1]] * 19 + [dict(project=P, do=show(["鼠标"]), n=160, full=1)] * 33
    fr += [dict(project=P, do=show(["鼠标", "鼠标 路径", "图标 底", "块 wave 5,3", "块 keys 4,3"]), n=160, full=1)] * 60
    movie(fr, OUT + "/ui-aep.mp4")

def graph():
    P = T + "/g6.bae"; base = [TM(60), 'smoke.select{"names":["球"],"keys":"transform:position_x"}', "motion.timeline.graph_editor", HIDE, "motion.panel.nop"]
    a0, a1, b0, b1 = (1131, 1368), (1640, 1368), (1561, 1112), (1060, 1112); D = (.58, 0, .22, 1); wait = ["1500,300"] * 6
    def path(p, q, u, k=8): return ["%d,%d" % (round(p[0] + (q[0]-p[0]) * u * j / k), round(p[1] + (q[1]-p[1]) * u * j / k)) for j in range(1, k + 1)]
    def ptr(u, v):
        s = wait + ["%d,%d" % a0, "%d,%d" % a0]
        if u > 0: s += ["%d,%d,down" % a0] + path(a0, a1, u)
        if u >= 1: s += ["%d,%d,up" % a1, "%d,%d" % b0]
        if v > 0: s += ["%d,%d,down" % b0] + path(b0, b1, v)
        if v >= 1: s += ["%d,%d,up" % b1, "1900,900"]
        return s
    fr = []
    for i in range(411):
        u = bez(min(1, max(0, (i - 46) / 66)), D); v = bez(min(1, max(0, (i - 138) / 62)), D); t = 60
        if i >= 226: t = 6 + (i - 226) % 112
        do = base + (["motion.panel.nop"] * 34 + [TM(t)] if i >= 226 else []); fr.append(dict(project=P, do=do, pointer=ptr(u, v), n=420 if i >= 226 else 160))
    movie(fr, OUT + "/ui-graph.mp4")

def glow():
    code = lambda v: FIND + 'c.time=5;var a=c.layers.addSolid([1,1,1],"光效 S_Glow",3840,2160,1);a.adjustmentLayer=true;a.label=9;var e=a.property("ADBE Effect Parade").addProperty("S_Glow");e.property(23).setValue(%.3f);for(i=1;i<=c.numLayers;i++)c.layer(i).selected=false;a.selected=true' % v
    vals = [0] * 1 + [round(0.95 * bez(j / 47, (.58, 0, .22, 1)), 3) for j in range(1, 48)]
    with ThreadPoolExecutor(3) as p: st = list(p.map(lambda k: state(T + "/g.bae", "glow%02d" % k, code(vals[k])), range(len(vals))))
    sp = lambda k: dict(project=st[k], do=PAD + [TM(300), 'smoke.select{"names":["光效 S_Glow"]}', HIDE], pointer=OPEN + ["1800,700"] * 8 + ["150,78", "150,78,down", "150,78,up", "1800,1000"], n=400, full=1)
    ks = [0] * 30 + [min(47, max(0, round(i / 1.5))) for i in range(72)] + [47] * 104
    movie([sp(k) for k in ks], OUT + "/ui-glow.mp4", jobs=2)

def label():
    n = 24; code = lambda k: FIND + 'c.time=5;var L=[11,14,2,8,4,9,13,3,16];for(i=1;i<=c.numLayers;i++)c.layer(i).label=i<=%d?L[i%%9]:15' % round(k * 83 / n)
    with ThreadPoolExecutor(3) as p: st = list(p.map(lambda k: state(T + "/g.bae", "lab%02d" % k, code(k)), range(n + 1)))
    sp = lambda k: dict(project=st[k], do=PAD + [TM(300), HIDE], pointer=OPEN, n=170)
    movie([sp(k) for k in [0] * 40 + [min(n, i // 2) for i in range(50)] + [n] * 110], OUT + "/ui-label.mp4")

def agent():
    n = 42; code = lambda k: FIND + 'c.time=5;while(c.numLayers>%d)c.layer(c.numLayers-%d).remove()' % (max(1, round(1 + (k / n) ** 1.25 * 82)), 0)
    # keep the ground and the camera: take the layers away from the top
    code = lambda k: FIND + 'var keep=%d;for(var q=0;q<83-keep;q++)c.layer(1).remove();' % max(1, round((k / n) ** 1.3 * 83))
    with ThreadPoolExecutor(3) as p: st = list(p.map(lambda k: state(T + "/g.bae", "ag%02d" % k, code(k)), range(n + 1)))
    sp = lambda k, f: dict(project=st[k], do=PAD + [TM(f), HIDE], pointer=OPEN, n=240, **({"full": 1} if k > 20 else {}))
    movie([sp(min(n, i // 7), 300) for i in range(301)] + [sp(n, 300 + j) for j in range(1, 160)], OUT + "/ui-agent.mp4")

def skins():
    for s in "adobe bae vscode-dark vscode-light codex claude one-dark dracula nord github-dark".split():
        shutil.copy(draw(dict(project=T + "/g.bae", skin=s, do=PAD + [TM(330), HIDE], pointer=OPEN, n=170)), f"{OUT}/ui-skin-{s}.png")
    print("skins")

def bust(frames=[40 + i // 2 * 2 for i in range(416)]):
    P = T + "/bust.bae"; dbl = ["80,382", "80,382,down", "80,382,up", "80,382,down", "80,382,up", "1800,700"]
    fr = [dict(project=P, do=PAD + [TM(f), HIDE], pointer=dbl, n=60) for f in frames]
    if len(fr) == 1: return shutil.copy(draw(fr[0]), T + "/bust1.png")
    movie(fr, OUT + "/ui-bust.mp4", jobs=2)

def bust1(): bust([200])

FILM = WORK + "/film/BAE宣传片.bae"
def film():
    """The film's own project in BAE, the playhead running from beat 240 on.  The picture in the viewer is put in by the film itself."""
    movie([dict(project=FILM, do=[TM(6171 + i // 2 * 2), HIDE], pointer=["1800,700"] * 2, n=40) for i in range(618)], OUT + "/ui-film.mp4", jobs=4)
def earth():
    """The user's own three clips as a BAE project, playing.  Built from scenes/23 alone; the picture in the viewer is put in by the film."""
    movie([dict(project=T + "/地球 Online.bae", do=[TM(i // 2 * 2), HIDE], pointer=["1800,700"] * 2, n=120) for i in range(260)], OUT + "/ui-earth.mp4", jobs=4)

if __name__ == "__main__":
    for f in sys.argv[1:] or "empty aep graph glow label agent skins".split(): globals()[f]()
