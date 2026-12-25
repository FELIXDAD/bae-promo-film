"""Minimal stdio MCP client for BAE (`bae mcp` / `bae mcp --attach`).

Every tools/call is appended to a JSONL log with a timestamp, the tool name,
an argument summary and a result summary (for the promo's "terminal" overlay).

Usage from Python:
    from baemcp import Bae
    bae = Bae(project="x.bae", create=True, log="mcp-log.jsonl", session="logo-reveal")
    bae.call("stage_describe", {"detail": "brief"})

Which BAE runs: the environment variable BAE_BIN (the `bae` executable: on macOS
BAE.app/Contents/MacOS/bae, on Windows bae.exe), otherwise `bae` / `bae.exe` on PATH.
BAE_HOME, when set, is passed on to BAE (its settings and state folder); otherwise BAE uses its default.
Python 3.8 or newer, standard library only; runs on macOS and Windows.
"""
import base64
import getpass
import json
import os
import shutil
import socket
import subprocess
import sys
import threading
import time
import queue
from datetime import datetime, timezone

# Logs and console output are UTF-8 on every platform (layer names are Chinese and English).
for _s in (sys.stdout, sys.stderr):
    try:
        _s.reconfigure(errors="backslashreplace")
    except (AttributeError, ValueError):
        pass


def bae_executable():
    exe = os.environ.get("BAE_BIN") or shutil.which("bae") or shutil.which("bae.exe")
    if not exe:
        raise RuntimeError("BAE not found: set BAE_BIN to the bae executable "
                           "(macOS: .../BAE.app/Contents/MacOS/bae, Windows: ...\\bae.exe) or put bae on PATH")
    return exe


def _now():
    return datetime.now(timezone.utc).astimezone().isoformat(timespec="milliseconds")


def _summ(v, n=240):
    s = json.dumps(v, ensure_ascii=False, separators=(",", ":"))
    return s if len(s) <= n else s[: n - 1] + "…"


class McpError(RuntimeError):
    pass


class Bae:
    def __init__(self, project=None, create=False, attach=False, log=None, session="",
                 name="claude-code", autosave=False, extra_args=(), quiet=False, calls_log=None):
        args = [bae_executable(), "mcp"]
        if attach:
            args.append("--attach")
        else:
            if create:
                args.append("--create")
            if not autosave:
                args.append("--no-autosave")
            args += ["--name", name]
        args += list(extra_args)
        if project and not attach:
            args.append(project)
        self.proc = subprocess.Popen(args, stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                                     stderr=subprocess.PIPE, env=dict(os.environ))
        self.q = queue.Queue()
        self.stderr = []
        threading.Thread(target=self._reader, daemon=True).start()
        threading.Thread(target=self._errreader, daemon=True).start()
        self.next_id = 1
        self.log = log
        self.calls_log = calls_log
        self.session = session
        self.quiet = quiet
        self.init = self._request("initialize", {
            "protocolVersion": "2025-06-18", "capabilities": {},
            "clientInfo": {"name": name, "version": "1.0"}})
        self._send({"jsonrpc": "2.0", "method": "notifications/initialized"})

    def _reader(self):
        for line in self.proc.stdout:
            line = line.strip()
            if not line:
                continue
            try:
                self.q.put(json.loads(line))
            except json.JSONDecodeError:
                self.stderr.append(b"[stdout non-json] " + line)

    def _errreader(self):
        for line in self.proc.stderr:
            self.stderr.append(line)
            if len(self.stderr) > 500:
                del self.stderr[:250]

    def _send(self, msg):
        self.proc.stdin.write((json.dumps(msg) + "\n").encode())
        self.proc.stdin.flush()

    def _request(self, method, params, timeout=600):
        rid = self.next_id
        self.next_id += 1
        self._send({"jsonrpc": "2.0", "id": rid, "method": method, "params": params})
        deadline = time.time() + timeout
        while True:
            left = deadline - time.time()
            if left <= 0:
                raise McpError(f"timeout waiting for {method}")
            try:
                m = self.q.get(timeout=left)
            except queue.Empty:
                raise McpError(f"timeout waiting for {method}; stderr tail: "
                               + b"".join(self.stderr[-10:]).decode(errors="replace"))
            if m.get("id") == rid:
                if "error" in m:
                    raise McpError(json.dumps(m["error"], ensure_ascii=False))
                return m["result"]

    def tools(self):
        return self._request("tools/list", {})["tools"]

    def call(self, tool, args=None, note=None, save_images=None, check=True):
        """Call a tool. Returns (text, images). Raises McpError when isError and check."""
        args = args or {}
        t0 = time.time()
        ts = _now()
        res = self._request("tools/call", {"name": tool, "arguments": args})
        dt = time.time() - t0
        texts, images = [], []
        for c in res.get("content", []):
            if c.get("type") == "text":
                texts.append(c["text"])
            elif c.get("type") == "image":
                images.append(base64.b64decode(c["data"]))
        text = "\n".join(texts)
        if save_images and images:
            for i, im in enumerate(images):
                p = save_images if len(images) == 1 else save_images.replace(".png", f"_{i}.png")
                with open(p, "wb") as f:
                    f.write(im)
        err = bool(res.get("isError"))
        if self.log:
            entry = {"t": ts, "session": self.session, "tool": tool,
                     "args": _args_summary(tool, args), "ok": not err,
                     "ms": int(dt * 1000), "result": _result_summary(text, images)}
            if note:
                entry["note"] = note
            with open(self.log, "a", encoding="utf-8") as f:
                f.write(_scrub(json.dumps(entry, ensure_ascii=False)) + "\n")
        if self.calls_log:
            full = {"t": ts, "session": self.session, "tool": tool, "args": args, "ok": not err,
                    "ms": int(dt * 1000), "result": text}
            with open(self.calls_log, "a", encoding="utf-8") as f:
                f.write(_scrub(json.dumps(full, ensure_ascii=False)) + "\n")
        if not self.quiet:
            print(f"[{ts[11:23]}] {tool} {'ERR' if err else 'ok'} {int(dt*1000)}ms :: "
                  + _summ(text, 300).replace("\\n", " "), file=sys.stderr)
        if err and check:
            raise McpError(f"{tool}: {text}")
        return text, images

    def batch(self, label, commands, **kw):
        return self.call("command_batch", {"label": label, "commands": commands}, **kw)

    def close(self):
        try:
            self.proc.stdin.close()
        except Exception:
            pass
        try:
            self.proc.wait(timeout=20)
        except subprocess.TimeoutExpired:
            self.proc.terminate()
            self.proc.wait(timeout=10)


_BAE_MADE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def _forms(path):
    """A path as it can appear in a log line: native, with forward slashes, and JSON-escaped (Windows)."""
    forms = {path, path.replace("\\", "/")}
    forms |= {f.replace("\\", "\\\\") for f in list(forms)}
    return sorted(forms, key=len, reverse=True)


_SCRUB = [(f, "bae-made") for f in _forms(_BAE_MADE)] + [(f, "~") for f in _forms(os.path.expanduser("~"))]
for _name in {getpass.getuser(), socket.gethostname().split(".")[0]}:
    if len(_name) >= 4:
        _SCRUB.append((_name, "user"))


def _scrub(text):
    """Remove local paths, the user name and the machine name from what goes into the published logs."""
    for old, new in _SCRUB:
        text = text.replace(old, new)
    return text


def _args_summary(tool, args):
    if tool == "command_batch":
        cmds = args.get("commands", [])
        names = {}
        for c in cmds:
            names[c.get("command")] = names.get(c.get("command"), 0) + 1
        return {"label": args.get("label"), "commands": len(cmds),
                "by_command": names}
    return json.loads(_summ_obj(args))


def _summ_obj(args, n=400):
    s = json.dumps(args, ensure_ascii=False)
    if len(s) <= n:
        return s
    # keep structure but drop long values
    short = {}
    for k, v in args.items():
        vs = json.dumps(v, ensure_ascii=False)
        short[k] = v if len(vs) <= 120 else (vs[:117] + "…")
    return json.dumps(short, ensure_ascii=False)


def _result_summary(text, images):
    s = text.strip().replace("\n", " ")
    if len(s) > 200:
        s = s[:199] + "…"
    if images:
        s = (s + f" [+{len(images)} image(s)]").strip()
    return s
