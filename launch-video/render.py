"""
Deterministic 1080p60 Chrome CDP -> FFmpeg Renderer for CiteMerit Launch Film.
Modes:
  python render.py --preview   (Captures 10 crisp 1080p PNG stills across ALL 10 scenes!)
  python render.py --render    (2-worker parallel Chrome CDP -> H.264 High 4.2 crf 15 + AAC 192k +faststart)
"""
import argparse
import base64
import http.server
import json
import os
import shutil
import socket
import socketserver
import struct
import subprocess
import tempfile
import threading
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor

import imageio_ffmpeg

ROOT = os.path.dirname(os.path.abspath(__file__))
PREVIEW_DIR = os.path.join(ROOT, "previews")
os.makedirs(PREVIEW_DIR, exist_ok=True)
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()

CHROME_CANDIDATES = [
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
]


def find_chrome() -> str:
    for p in CHROME_CANDIDATES:
        if os.path.exists(p):
            return p
    raise RuntimeError("No Chrome/Edge binary found")


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)
    def log_message(self, format, *args):
        pass


class ThreadedHTTPServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True


class MiniCDP:
    def __init__(self, ws_url: str, timeout: float = 120.0):
        rest = ws_url[5:]
        host_port, path = rest.split("/", 1)
        path = "/" + path
        host, port = host_port.split(":")
        self.sock = socket.create_connection((host, int(port)), timeout=timeout)
        self.sock.settimeout(timeout)
        key = base64.b64encode(os.urandom(16)).decode()
        req = (
            f"GET {path} HTTP/1.1\r\n"
            f"Host: {host_port}\r\n"
            f"Upgrade: websocket\r\n"
            f"Connection: Upgrade\r\n"
            f"Sec-WebSocket-Key: {key}\r\n"
            f"Sec-WebSocket-Version: 13\r\n\r\n"
        )
        self.sock.sendall(req.encode())
        buf = b""
        while b"\r\n\r\n" not in buf:
            buf += self.sock.recv(4096)
        self._buf = buf.split(b"\r\n\r\n", 1)[1]
        self._id = 0

    def _recv_exact(self, n: int) -> bytes:
        while len(self._buf) < n:
            chunk = self.sock.recv(65536)
            if not chunk:
                raise EOFError("CDP websocket closed")
            self._buf += chunk
        out = self._buf[:n]
        self._buf = self._buf[n:]
        return out

    def _send_text(self, text: str):
        data = text.encode("utf-8")
        mask = os.urandom(4)
        header = bytearray([0x81])
        length = len(data)
        if length < 126:
            header.append(0x80 | length)
        elif length < 65536:
            header.append(0x80 | 126)
            header.extend(struct.pack("!H", length))
        else:
            header.append(0x80 | 127)
            header.extend(struct.pack("!Q", length))
        header.extend(mask)
        masked = bytes(b ^ mask[i & 3] for i, b in enumerate(data))
        self.sock.sendall(bytes(header) + masked)

    def _recv_frame(self) -> str:
        while True:
            b1, b2 = self._recv_exact(2)
            opcode = b1 & 0x0F
            length = b2 & 0x7F
            if length == 126:
                length = struct.unpack("!H", self._recv_exact(2))[0]
            elif length == 127:
                length = struct.unpack("!Q", self._recv_exact(8))[0]
            payload = self._recv_exact(length)
            if opcode == 0x8:
                raise EOFError("CDP close frame")
            if opcode == 0x9:
                continue
            if opcode in (0x1, 0x0):
                return payload.decode("utf-8")

    def call(self, method: str, params=None):
        self._id += 1
        cid = self._id
        self._send_text(json.dumps({"id": cid, "method": method, "params": params or {}}))
        while True:
            msg = json.loads(self._recv_frame())
            if msg.get("id") == cid:
                if "error" in msg:
                    raise RuntimeError(f"CDP error {method}: {msg['error']}")
                return msg.get("result", {})

    def close(self):
        try:
            self.sock.close()
        except Exception:
            pass


def launch_chrome_cdp(chrome_bin: str, url: str, tmp_root: str = None):
    sock = socket.socket()
    sock.bind(("127.0.0.1", 0))
    debug_port = sock.getsockname()[1]
    sock.close()
    if tmp_root:
        os.makedirs(tmp_root, exist_ok=True)
    profile = tempfile.mkdtemp(prefix="cdp_cm_", dir=tmp_root)
    proc = subprocess.Popen(
        [
            chrome_bin,
            "--headless=new",
            f"--remote-debugging-port={debug_port}",
            f"--user-data-dir={profile}",
            "--window-size=1920,1080",
            "--force-device-scale-factor=1",
            "--disable-background-timer-throttling",
            "--disable-renderer-backgrounding",
            "--hide-scrollbars",
            "--no-first-run",
            "--no-default-browser-check",
            url,
        ],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    ws_url = None
    for _ in range(90):
        try:
            with urllib.request.urlopen(f"http://127.0.0.1:{debug_port}/json", timeout=2) as r:
                targets = json.loads(r.read().decode())
            for t in targets:
                if t.get("type") == "page" and t.get("webSocketDebuggerUrl"):
                    ws_url = t["webSocketDebuggerUrl"]
                    break
            if ws_url:
                break
        except Exception:
            pass
        time.sleep(0.15)
    if not ws_url:
        proc.terminate()
        shutil.rmtree(profile, ignore_errors=True)
        raise RuntimeError("Failed to connect to Chrome CDP")

    cdp = MiniCDP(ws_url, timeout=120.0)
    cdp.call("Emulation.setDeviceMetricsOverride", {
        "width": 1920, "height": 1080, "deviceScaleFactor": 1, "mobile": False
    })
    ready = False
    for _ in range(150):
        res = cdp.call("Runtime.evaluate", {"expression": "Boolean(window.__READY__)", "returnByValue": True})
        if res.get("result", {}).get("value") is True:
            ready = True
            break
        time.sleep(0.1)
    if not ready:
        err_res = cdp.call("Runtime.evaluate", {"expression": "window.__INIT_ERR__ || 'NOT_READY'", "returnByValue": True})
        print("[WARN] window.__READY__ stayed false:", err_res, flush=True)
    return proc, cdp, profile


def run_previews(url: str, tl: dict):
    chrome = find_chrome()
    tmp_root = os.path.join(ROOT, ".tmp_render")
    proc, cdp, profile = launch_chrome_cdp(chrome, url, tmp_root=tmp_root)
    sc = {s["id"]: s for s in tl["scenes"]}
    shots = [
        ("v3_01a_google_ui.png",    sc["s01_problem"]["t_start"] + 1.10),
        ("v3_01b_chatgpt_ui.png",   sc["s01_problem"]["t_start"] + 4.20),
        ("v3_01c_zero_intercut.png",sc["s01_problem"]["t_start"] + 5.85),
        ("v3_01d_fullchat.png",     sc["s01_problem"]["t_start"] + 9.20),
        ("v3_02_brand_hero.png",    sc["s02_brand_hero"]["t_start"] + 4.22),
        ("v3_03_onboarding.png",    sc["s03_onboarding"]["t_start"] + 5.20),
        ("v3_04a_wf_mid.png",       sc["s04_flowchart"]["t_start"] + 2.75),
        ("v3_04b_wf_done.png",      sc["s04_flowchart"]["t_start"] + 5.46),
        ("v3_05_perplexity_sov.png",sc["s05_visibility_gaps"]["t_start"] + 4.30),
        ("v3_06_app_dashboard.png", sc["s06_readiness_plan"]["t_start"] + 3.66),
        ("v3_07_reply_studio.png",  sc["s07_content_reply"]["t_start"] + 3.12),
        ("v3_08_proof_inbox.png",   sc["s08_proof_digest"]["t_start"] + 4.10),
        ("v3_09_apphub_v1v3.png",   sc["s09_ecosystem_roadmap"]["t_start"] + 8.60),
        ("v3_10_closing.png",       sc["s10_closing"]["t_start"] + 5.22),
    ]
    try:
        for fname, t in shots:
            cdp.call("Runtime.evaluate", {
                "expression": f"new Promise(r => {{ window.renderAt({t:.6f}); requestAnimationFrame(() => requestAnimationFrame(() => r(true))); }})",
                "awaitPromise": True,
            })
            res = cdp.call("Page.captureScreenshot", {
                "format": "png",
                "clip": {"x": 0, "y": 0, "width": 1920, "height": 1080, "scale": 1},
            })
            out = os.path.join(PREVIEW_DIR, fname)
            with open(out, "wb") as f:
                f.write(base64.b64decode(res["data"]))
            print(f"Saved preview @ {t:5.2f}s -> {out}", flush=True)
    finally:
        cdp.close()
        proc.terminate()
        try:
            proc.wait(timeout=5)
        except Exception:
            proc.kill()
        shutil.rmtree(profile, ignore_errors=True)
        shutil.rmtree(tmp_root, ignore_errors=True)


def run_full_render(url: str, tl: dict, workers=3):
    chrome = find_chrome()
    total_frames = int(tl["total_frames"])
    audio_wav = os.path.join(ROOT, "audio.wav")
    out_mp4 = os.path.join(ROOT, "citemerit-launch-master.mp4")
    tmp_root = os.path.join(ROOT, ".tmp_render")
    shutil.rmtree(tmp_root, ignore_errors=True)
    os.makedirs(tmp_root, exist_ok=True)

    if not os.path.exists(audio_wav):
        raise FileNotFoundError(f"Missing audio.wav: {audio_wav}")

    step = (total_frames + workers - 1) // workers
    ranges = []
    for i in range(workers):
        f0 = i * step
        f1 = min(total_frames, (i + 1) * step)
        if f0 < f1:
            ranges.append((f0, f1))

    chunk_mp4s = [os.path.join(tmp_root, f"chunk_{i}.mp4") for i in range(len(ranges))]
    done_counts = [0] * len(ranges)
    print_lock = threading.Lock()
    t_start_all = time.time()

    def worker_fn(idx: int):
        f0, f1 = ranges[idx]
        proc, cdp, profile = launch_chrome_cdp(chrome, url, tmp_root=tmp_root)
        ff_cmd = [
            FFMPEG, "-y",
            "-f", "image2pipe", "-vcodec", "mjpeg", "-framerate", "60", "-i", "pipe:0",
            "-c:v", "libx264", "-profile:v", "high", "-level", "4.2",
            "-preset", "medium", "-crf", "15", "-pix_fmt", "yuv420p",
            "-g", "120", "-video_track_timescale", "60000",
            "-an",
            chunk_mp4s[idx],
        ]
        ff = subprocess.Popen(ff_cmd, stdin=subprocess.PIPE, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
        try:
            for f in range(f0, f1):
                t = f / 60.0
                cdp.call("Runtime.evaluate", {
                    "expression": f"new Promise(r => {{ window.renderAt({t:.6f}); requestAnimationFrame(() => r(true)); }})",
                    "awaitPromise": True,
                })
                res = cdp.call("Page.captureScreenshot", {
                    "format": "jpeg",
                    "quality": 97,
                    "clip": {"x": 0, "y": 0, "width": 1920, "height": 1080, "scale": 1},
                })
                ff.stdin.write(base64.b64decode(res["data"]))
                done_counts[idx] += 1
                with print_lock:
                    tot = sum(done_counts)
                    if tot % 300 == 0 or tot == total_frames:
                        dt = time.time() - t_start_all
                        fps = tot / max(dt, 0.01)
                        eta = (total_frames - tot) / max(fps, 0.01)
                        print(f"  Captured {tot:4d}/{total_frames} ({100*tot/total_frames:5.1f}%) | {fps:4.1f} fps | ETA {eta:4.0f}s", flush=True)
            ff.stdin.close()
            _, err = ff.communicate()
            if ff.returncode != 0:
                raise RuntimeError(f"Worker {idx} FFmpeg failed (rc={ff.returncode}): {err.decode(errors='ignore')[-1000:]}")
        finally:
            try:
                if ff.stdin and not ff.stdin.closed:
                    ff.stdin.close()
            except Exception:
                pass
            cdp.close()
            proc.terminate()
            try:
                proc.wait(timeout=5)
            except Exception:
                proc.kill()
            shutil.rmtree(profile, ignore_errors=True)

    print(f"[CiteMerit 1080p60 Render] Starting {len(ranges)} Chrome CDP->FFmpeg streaming workers for {total_frames} frames ({tl['total_dur_s']:.2f}s)...", flush=True)
    try:
        with ThreadPoolExecutor(max_workers=len(ranges)) as ex:
            list(ex.map(worker_fn, range(len(ranges))))

        concat_txt = os.path.join(tmp_root, "concat.txt")
        with open(concat_txt, "w", encoding="utf-8") as cf:
            for p in chunk_mp4s:
                safe_p = p.replace("\\", "/").replace("'", "'\\''")
                cf.write(f"file '{safe_p}'\n")

        print("[CiteMerit FFmpeg Mux] Lossless concat H.264 High 4.2 + 192k 48kHz AAC (+faststart)...", flush=True)
        mux_cmd = [
            FFMPEG, "-y",
            "-f", "concat", "-safe", "0", "-i", concat_txt,
            "-i", audio_wav,
            "-c:v", "copy",
            "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
            "-shortest", "-movflags", "+faststart",
            out_mp4,
        ]
        res = subprocess.run(mux_cmd, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
        if res.returncode != 0:
            raise RuntimeError(f"FFmpeg mux failed (rc={res.returncode}): {res.stderr.decode(errors='ignore')[-1500:]}")
    finally:
        shutil.rmtree(tmp_root, ignore_errors=True)

    dt = time.time() - t_start_all
    size_mb = os.path.getsize(out_mp4) / (1024 * 1024)
    print(f"[DONE] Rendered {total_frames} frames in {dt:.1f}s ({total_frames/dt:.1f} fps) | {size_mb:.2f} MB -> {out_mp4}", flush=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--preview", action="store_true")
    ap.add_argument("--render", action="store_true")
    args = ap.parse_args()

    with open(os.path.join(ROOT, "timeline.json"), "r", encoding="utf-8") as f:
        tl = json.load(f)

    srv = ThreadedHTTPServer(("127.0.0.1", 0), QuietHandler)
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{port}/scene.html"

    try:
        if args.preview:
            run_previews(url, tl)
        if args.render:
            run_full_render(url, tl, workers=3)
    finally:
        srv.shutdown()


if __name__ == "__main__":
    main()
