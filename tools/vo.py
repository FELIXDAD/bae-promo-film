#!/usr/bin/env python3
"""The voice-over: one table drives the cut of the recording, the subtitles and the film's cue times.
vo.py <recording, made ready by vo_fix.py> <out.wav> <seconds>      also writes film3/cues.jsx.inc
A row: id, film time, (from, to) in the recording, subtitle — no punctuation, a space is a pause, "|" starts a new line; then the moments in the recording where the new lines start.
Lines that were spoken twice: the second take."""
import os, sys
import numpy as np, soundfile as sf
V = [
("a1", .35, 1.75, 3.85, "这是 Adobe 官方自己出的跑分工程"), ("a2", 2.85, 4.25, 6.15, "AE 导出一遍 差不多五分钟"), ("a3", 5.15, 6.40, 8.30, "同样的时间 换成我做的这个"),
("a4", 19.55, 9.60, 10.60, "可以导出二十遍"), ("a5", 21.1, 11.15, 12.85, "它叫 BAE 开源 免费"),
("b1", 24.3, 13.85, 16.0, "每年一到创意大会|熟悉的味道就来了", 14.86), ("b2", 26.7, 16.3, 17.7, "灯光一暗 音乐一起"), ("b3", 28.9, 17.95, 19.05, "至于更新了什么呢"), ("b4", 31.0, 19.45, 20.35, "还是那些东西"),
("b5", 32.6, 20.95, 22.1, "我们一直在用 AE"), ("b5b", 34.4, 22.3, 24.0, "AE 也一直在用我们的时间"),
("b6", 41.65, 24.9, 26.8, "还有件事 大家也都心照不宣"), ("b7", 43.7, 27.05, 30.05, "就是很多人电脑上的 AE|来路嘛 比较神秘", 28.54),
("b8", 47.15, 30.7, 32.4, "某天你照常打开一个工程"), ("b8b", 49.07, 32.6, 33.55, "啪 一个弹窗"), ("b9", 50.35, 33.8, 35.8, "而甲方又说 今天下午就要"),
("c1", 53.45, 37.0, 38.15, "既然 AE 体验不好"), ("c1b", 54.8, 38.4, 39.5, "那就让我来试试"), ("c2", 56.35, 40.05, 43.35, "在对 Adobe 保持敬畏之心的前提下|我创建了这个仓库", 42.18), ("c3", 59.85, 43.6, 44.55, "自己做一个 AE"), ("c4", 61.35, 45.25, 47.1, "BAE|Better After Effects", 46.0),
("d1", 63.65, 50.2, 51.7, "AE 的工程 直接拖进来"), ("d2", 65.85, 51.9, 53.8, "图层 关键帧 表达式 都还在"), ("d3", 68.5, 56.65, 58.2, "AE 的插件和脚本 接着用"),
("d4", 71.05, 58.65, 61.65, "三维模型 直接当图层|几个人同时改一个工程", 60.12), ("d6", 74.35, 61.95, 65.3, "AI 也能直接动手|每一步都看得见 随时能撤回", 63.4),
("e1", 79.05, 65.65, 67.1, "口说无凭 直接来跑分"), ("e2", 80.8, 67.3, 69.25, "还是 Adobe 那个工程 它叫 Pulse"), ("e3", 83.25, 69.95, 72.2, "用对方出的考题来考试|图个公平", 71.45),
("e4", 86.05, 72.7, 77.05, "从 M4 M1 Max M6 到 RTX 5090|四台电脑 成绩都在这里", 75.5), ("e5", 92.45, 83.25, 84.65, "再换八个常见场景"), ("e5b", 94.1, 84.95, 87.45, "AE 的用时是 BAE 的四到十三倍"),
("f1", 98.05, 88.45, 92.1, "接下来 我还想把分镜和剪辑|也放进同一个工程 不用来回导", 90.19),
("g1", 103.25, 93.3, 94.2, "说说感受吧"), ("g2", 104.65, 94.9, 98.85, "做这个项目之前 我一直觉得|做一个 AE 是大公司才敢想的事情", 96.34), ("g3", 109.15, 99.4, 101.4, "但一个月下来 我最大的感受是"), ("g3b", 111.4, 101.65, 102.9, "工具不该是门槛"),
("g4", 113.65, 103.5, 105.15, "我到现在都还清晰地记得"), ("g4b", 115.65, 105.55, 108.95, "苹果 2019 年秋季发布会|开场短片最后的那句话", 107.15),
("g5", 119.45, 111.7, 114.35, "给人们了不起的工具|他们就会做出了不起的事", 113.06),   # one breath: never cut it
("g6", 123.75, 115.3, 117.4, "做动画的人 应该把时间花在动画上"), ("g7", 126.15, 117.8, 120.45, "而不是花在等渲染|找安装包 修崩溃上", 119.12),
("g8", 129.65, 121.55, 123.7, "当然 AE 陪了我很多年|我很尊重它", 122.86), ("g9", 132.55, 124.85, 126.85, "只是我觉得|有时候我们可以多一个选择", 125.4),
("h1", 135.75, 129.75, 131.3, "BAE 肯定还有不少的 bug"), ("h1b", 137.55, 131.55, 133.1, "我先替它给大家道个歉"), ("h2", 139.55, 133.5, 136.35, "GitHub 上搜 betterAfterEffects|下载来试一试", 135.42),
("h3", 143.15, 136.95, 140.45, "哦对了 这条片子|是 Claude 操作 BAE 一步步做出来的", 138.12), ("h3b", 146.9, 140.7, 141.7, "工程也在仓库里"),
("h4", 148.55, 142.2, 143.2, "我负责的部分呢"), ("h4b", 150.15, 144.05, 145.1, "正在体验地球 Online"), ("h5", 152.05, 146.1, 149.75, "在 AI 这个时代|希望每个人都有更多的精力|去感受真实的世界", 147.18, 148.58), ("h6", 156.55, 150.1, 150.95, "我们下期节目见"),
]
def cues(path):
    out = []
    for i, t, a, z, s, *br in V: out.append('["%s",%.2f,%.2f,"%s",[%s]]' % (i, t, t + z - a, s, ",".join("%.2f" % (t + x - a) for x in [a, *br])))
    open(path, "w").write("// 口播时间表：[编号, 开始, 结束, 字幕, 每一行开始的秒数]。由 tools/vo.py 从录音写出来，不要手改\nvar CUE=[\n" + ",\n".join(out) + "];\n")
def main(src, dst, end):
    x, sr = sf.read(src); x = x if x.ndim == 1 else x.mean(1); assert sr == 48000
    N = round(end * sr); y = np.zeros(N)
    for k, (i, t, a, z, s, *br) in enumerate(V):
        glued = k and abs(V[k - 1][3] - a) < .01; nxt = k + 1 < len(V) and abs(V[k + 1][2] - z) < .01     # cut inside a phrase: short edges
        A, Z = a - (.006 if glued else .07), z + (.006 if nxt else .12); p = x[round(A * sr):round(Z * sr)].copy(); fi, fo = round((.006 if glued else .035) * sr), round((.006 if nxt else .09) * sr)
        p[:fi] *= np.sin(np.linspace(0, np.pi / 2, fi)) ** 2; p[-fo:] *= np.cos(np.linspace(0, np.pi / 2, fo)) ** 2; j = round((t - (a - A)) * sr); y[max(0, j):j + len(p)] += p[max(0, -j):]
    y *= .9 / np.abs(y).max(); sf.write(dst, y, sr, subtype="PCM_24"); print("voice", round(sum(z - a for _, _, a, z, *_ in V), 1), "s in", end, "s")
for (i, t, a, z, *_), n in zip(V, V[1:]): assert t + z - a < n[1] + .001, (i, "runs into", n[0])
cues(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "cues.jsx.inc"))
if len(sys.argv) > 3: main(sys.argv[1], sys.argv[2], float(sys.argv[3]))
