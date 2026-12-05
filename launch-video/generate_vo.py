"""
CiteMerit Launch Film — 3-Person Mastered Neural Voiceover + Locked 10-Scene Timeline.
Cast (rich depth, natural conversational delivery, subtle L/R/C soundstage):
  - Maya  (Co-Founder / Product): en-US-AvaMultilingualNeural (pan -0.11 L)
  - Liam  (Growth / SEO Lead):    en-US-BrianNeural           (pan +0.11 R)
  - Vikas (CiteMerit Founder):    en-US-AndrewNeural          (pan  0.00 C)
"""
import asyncio
import json
import os
import subprocess
import wave
import numpy as np
import edge_tts
import imageio_ffmpeg

SR = 48000
ROOT = os.path.dirname(os.path.abspath(__file__))
VO_DIR = os.path.join(ROOT, "vo")
LINES_DIR = os.path.join(VO_DIR, "lines")
os.makedirs(LINES_DIR, exist_ok=True)
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()

VOICES = {
    "maya": {
        "voice": "en-US-AvaMultilingualNeural",
        "rate": "+8%",
        "pitch": "+0Hz",
        "pan": -0.11,
        "warm_hz": 195.0,
        "warm_db": 2.2,
    },
    "liam": {
        "voice": "en-US-BrianNeural",
        "rate": "+8%",
        "pitch": "-2Hz",
        "pan": +0.11,
        "warm_hz": 138.0,
        "warm_db": 2.8,
    },
    "vikas": {
        "voice": "en-US-AndrewNeural",
        "rate": "+8%",
        "pitch": "-1Hz",
        "pan": 0.00,
        "warm_hz": 150.0,
        "warm_db": 2.6,
    },
}

LINES = [
    # S01: The Invisible Problem (~11s tight hook -> brand drops right at ~11s!)
    {
        "id": "s01_maya",
        "scene": 1,
        "speaker": "maya",
        "text": "We rank top three on Google... yet signups dropped again.",
    },
    {
        "id": "s01_liam",
        "scene": 1,
        "speaker": "liam",
        "text": "I asked ChatGPT and Perplexity. Zero of seventeen answers named us.",
    },
    {
        "id": "s01_vikas",
        "scene": 1,
        "speaker": "vikas",
        "text": "Buyers stopped scrolling links. AI only cites what it trusts.",
    },

    # S02: Meet CiteMerit (Top 36% Dither Hero + Brand Reveal + Domain Bar)
    {
        "id": "s02_vikas",
        "scene": 2,
        "speaker": "vikas",
        "text": "Meet Cite Merit. Answer Engine Optimization built for founders — from audit to verified proof.",
    },

    # S03: 30-Second Smart URL Onboarding
    {
        "id": "s03_maya",
        "scene": 3,
        "speaker": "maya",
        "text": "Do we have to set up fifty spreadsheets first?",
    },
    {
        "id": "s03_vikas",
        "scene": 3,
        "speaker": "vikas",
        "text": "Just drop your URL. In thirty seconds, Cite Merit maps your rivals and scans real buyer questions.",
    },

    # S04: Animated Citation Flowchart (Bottom 34% Dither + TaperedCometBeam PCB Traces)
    {
        "id": "s04_liam",
        "scene": 4,
        "speaker": "liam",
        "text": "Wait — it traces every AI answer back to the exact Reddit thread or guide behind it?",
    },
    {
        "id": "s04_vikas",
        "scene": 4,
        "speaker": "vikas",
        "text": "Every single citation. So you know why rivals win.",
    },

    # S05: AI Visibility Matrix, Share-of-Voice & Source Gaps
    {
        "id": "s05_maya",
        "scene": 5,
        "speaker": "maya",
        "text": "Thirty cited pages... and we're missing from every single one.",
    },
    {
        "id": "s05_liam",
        "scene": 5,
        "speaker": "liam",
        "text": "And it ranks which gaps actually move the needle.",
    },

    # S06: 11-Point AI-Readiness Crawler Audit + Top 3 Weekly Actions
    {
        "id": "s06_vikas",
        "scene": 6,
        "speaker": "vikas",
        "text": "First, we audit how AI crawlers read your site and pricing. Then you get three clear actions every week.",
    },

    # S07: Reply Helper & GEO Comparison Studio (Top 34% Dither)
    {
        "id": "s07_liam",
        "scene": 7,
        "speaker": "liam",
        "text": "Hold on — no spam bots or fake Reddit accounts?",
    },
    {
        "id": "s07_vikas",
        "scene": 7,
        "speaker": "vikas",
        "text": "Never. Founder-disclosed replies, author outreach, and schema comparison drafts — always reviewed and posted by you.",
    },

    # S08: Proof Over Time (TrendChart) + Monday Digest
    {
        "id": "s08_maya",
        "scene": 8,
        "speaker": "maya",
        "text": "Every Monday, you see what moved right next to what you shipped.",
    },
    {
        "id": "s08_liam",
        "scene": 8,
        "speaker": "liam",
        "text": "Honest proof. Zero vanity charts.",
    },

    # S09: Complete Ecosystem (AppHub 5-Node Router + V1 / V1.5 / V2 / V3 Scale)
    {
        "id": "s09_vikas",
        "scene": 9,
        "speaker": "vikas",
        "text": "Start on version one across ChatGPT, Perplexity, and Gemini — scaling into Reply Helper, Slack and Telegram alerts, Claude, agencies, CMS publishing, and M C P.",
    },

    # S10: Hero Closing Endplate (Top 36% Dither + Eclipse Horizon)
    {
        "id": "s10_maya",
        "scene": 10,
        "speaker": "maya",
        "text": "Dropping our domain right now.",
    },
    {
        "id": "s10_vikas",
        "scene": 10,
        "speaker": "vikas",
        "text": "Find where AI leaves you out. Join early access at cite merit dot com.",
    },
]


def mp3_to_float_mono(mp3_path: str) -> np.ndarray:
    cmd = [FFMPEG, "-y", "-i", mp3_path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "pipe:1"]
    res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, check=True)
    return np.frombuffer(res.stdout, dtype=np.float32).astype(np.float64)


def trim_silence_natural(x: np.ndarray, thr=0.008, pad_ms=24.0) -> np.ndarray:
    idx = np.where(np.abs(x) > thr)[0]
    if len(idx) == 0:
        return x
    pad = int(SR * pad_ms / 1000.0)
    y = x[max(0, idx[0] - pad):min(len(x), idx[-1] + pad)].copy()

    win = int(SR * 0.012)
    rms = np.sqrt(np.convolve(y ** 2, np.ones(win) / win, mode="same") + 1e-12)
    silent = rms < 0.0075
    max_sil, keep_sil = int(SR * 0.210), int(SR * 0.130)
    chunks, i, n = [], 0, len(y)
    while i < n:
        if not silent[i]:
            j = i
            while j < n and not silent[j]:
                j += 1
            chunks.append(y[i:j])
            i = j
        else:
            j = i
            while j < n and silent[j]:
                j += 1
            if (j - i) > max_sil:
                half = keep_sil // 2
                chunks.append(np.concatenate([y[i:i + half], y[j - (keep_sil - half):j]]))
            else:
                chunks.append(y[i:j])
            i = j
    out = np.concatenate(chunks) if chunks else y
    f = min(int(SR * 0.010), len(out) // 4)
    if f > 0:
        out[:f] *= np.linspace(0.0, 1.0, f)
        out[-f:] *= np.linspace(1.0, 0.0, f)
    return out


def pan_gains(pan: float) -> tuple[float, float]:
    a = (np.clip(pan, -1.0, 1.0) + 1.0) * (np.pi / 4.0)
    return float(np.cos(a)), float(np.sin(a))


def master_vocal_deep(x: np.ndarray, cfg: dict) -> tuple[np.ndarray, np.ndarray]:
    """Warm studio vocal mastering with rich chest resonance, clarity, and subtle room air."""
    n = len(x)
    freqs = np.fft.rfftfreq(n, d=1.0 / SR)
    X = np.fft.rfft(x)

    hp = 1.0 / np.sqrt(1.0 + (75.0 / np.maximum(freqs, 1.0)) ** 4)
    hp[0] = 0.0

    eq_db = np.zeros_like(freqs)
    eq_db += cfg["warm_db"] * np.exp(-0.5 * ((np.log2(np.maximum(freqs, 20.0) / cfg["warm_hz"])) / 0.58) ** 2)
    eq_db -= 1.5 * np.exp(-0.5 * ((np.log2(np.maximum(freqs, 20.0) / 410.0)) / 0.44) ** 2)
    eq_db += 2.2 * np.exp(-0.5 * ((np.log2(np.maximum(freqs, 20.0) / 3050.0)) / 0.65) ** 2)
    eq_db -= 2.4 * np.exp(-0.5 * ((np.log2(np.maximum(freqs, 20.0) / 6900.0)) / 0.30) ** 2)
    eq_db += 1.2 * (1.0 / (1.0 + (9800.0 / np.maximum(freqs, 1.0)) ** 4))
    lp = 1.0 / np.sqrt(1.0 + (freqs / 14500.0) ** 4)

    y = np.fft.irfft(X * hp * lp * (10.0 ** (eq_db / 20.0)), n=n)

    rms = np.sqrt(np.mean(y ** 2) + 1e-12)
    y = y * (0.175 / rms)
    win = int(SR * 0.028)
    smooth_env = np.convolve(np.abs(y), np.ones(win) / win, mode="same") + 1e-6
    thr, ratio = 0.22, 2.45
    y *= np.where(smooth_env > thr, (thr + (smooth_env - thr) / ratio) / smooth_env, 1.0)
    y = np.tanh(y * 1.14) / np.tanh(1.14) * 0.86

    Y_air = np.fft.rfft(y) * (1.0 / np.sqrt(1.0 + (360.0 / np.maximum(freqs, 1.0)) ** 4))
    y_air = np.fft.irfft(Y_air, n=n)

    pad = int(SR * 0.045)
    L, R = np.zeros(n + pad), np.zeros(n + pad)
    gl, gr = pan_gains(cfg["pan"])
    norm = np.sqrt(2.0)
    L[:n] += y * gl * norm * 0.72
    R[:n] += y * gr * norm * 0.72

    d1, d2 = int(SR * 0.010), int(SR * 0.018)
    L[d1:d1 + n] += y_air * 0.036
    R[d2:d2 + n] += y_air * 0.034
    return L, R


def save_wav_stereo(path: str, L: np.ndarray, R: np.ndarray):
    mx = max(np.max(np.abs(L)), np.max(np.abs(R)), 1e-9)
    if mx > 0.95:
        sc = 0.95 / mx
        L, R = L * sc, R * sc
    inter = np.empty((len(L) * 2,), dtype=np.int16)
    inter[0::2] = np.clip(L * 32767.0, -32768, 32767).astype(np.int16)
    inter[1::2] = np.clip(R * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(inter.tobytes())


async def synth_with_retry(text: str, cfg: dict, mp3_path: str):
    last_err = None
    for attempt in range(1, 6):
        try:
            kwargs = {"rate": cfg["rate"]}
            if cfg.get("pitch") and cfg["pitch"] != "+0Hz":
                kwargs["pitch"] = cfg["pitch"]
            await edge_tts.Communicate(text, cfg["voice"], **kwargs).save(mp3_path)
            if os.path.exists(mp3_path) and os.path.getsize(mp3_path) > 512:
                return
        except Exception as e:
            last_err = e
            print(f"  [retry {attempt}/5] {cfg['voice']} failed: {type(e).__name__}")
            await asyncio.sleep(0.8 * attempt)
    raise RuntimeError(f"Failed TTS after 5 retries for {cfg['voice']}: {last_err}")


async def build():
    durs = {}
    for item in LINES:
        wav_path = os.path.join(LINES_DIR, f"{item['id']}.wav")
        mp3_path = os.path.join(LINES_DIR, f"{item['id']}.mp3")
        cfg = VOICES[item["speaker"]]
        await synth_with_retry(item["text"], cfg, mp3_path)
        mono = trim_silence_natural(mp3_to_float_mono(mp3_path))
        L, R = master_vocal_deep(mono, cfg)
        save_wav_stereo(wav_path, L, R)
        dur_s = len(L) / SR
        durs[item["id"]] = round(dur_s, 3)
        print(f"{item['id']:12s} [{item['speaker']:5s}] dur={dur_s:5.2f}s | {item['text']}")
        await asyncio.sleep(0.30)

    OVERLAP = 0.24

    def snap60(sec: float) -> float:
        return round(round(sec * 60.0) / 60.0, 4)

    scene_defs = [
        {
            "id": "s01_problem",
            "title": "The Invisible Problem",
            "dither": "none",
            "lines": [
                ("s01_maya",  0.38),
                ("s01_liam",  0.38 + durs["s01_maya"] + 0.18),
                ("s01_vikas", 0.38 + durs["s01_maya"] + 0.18 + durs["s01_liam"] + 0.22),
            ],
            "min_dur": 10.40,
            "pad_end": 0.45,
        },
        {
            "id": "s02_brand_hero",
            "title": "Meet CiteMerit",
            "dither": "top",
            "lines": [("s02_vikas", 0.45)],
            "min_dur": 5.50,
            "pad_end": 0.65,
        },
        {
            "id": "s03_onboarding",
            "title": "30-Second Smart Onboarding",
            "dither": "none",
            "lines": [
                ("s03_maya",  0.28),
                ("s03_vikas", 0.28 + durs["s03_maya"] + 0.18),
            ],
            "min_dur": 6.20,
            "pad_end": 0.48,
        },
        {
            "id": "s04_flowchart",
            "title": "Animated Citation Flowchart",
            "dither": "bottom",
            "lines": [
                ("s04_liam",  0.30),
                ("s04_vikas", 0.30 + durs["s04_liam"] + 0.18),
            ],
            "min_dur": 6.80,
            "pad_end": 0.54,
        },
        {
            "id": "s05_visibility_gaps",
            "title": "AI Visibility & Source Gaps",
            "dither": "none",
            "lines": [
                ("s05_maya", 0.28),
                ("s05_liam", 0.28 + durs["s05_maya"] + 0.18),
            ],
            "min_dur": 5.80,
            "pad_end": 0.48,
        },
        {
            "id": "s06_readiness_plan",
            "title": "AI-Readiness & Top 3 Weekly Plan",
            "dither": "none",
            "lines": [("s06_vikas", 0.30)],
            "min_dur": 5.60,
            "pad_end": 0.48,
        },
        {
            "id": "s07_content_reply",
            "title": "Reply Helper & GEO Comparison Studio",
            "dither": "top",
            "lines": [
                ("s07_liam",  0.28),
                ("s07_vikas", 0.28 + durs["s07_liam"] + 0.18),
            ],
            "min_dur": 7.00,
            "pad_end": 0.52,
        },
        {
            "id": "s08_proof_digest",
            "title": "Verified Proof & Monday Digest",
            "dither": "none",
            "lines": [
                ("s08_maya", 0.28),
                ("s08_liam", 0.28 + durs["s08_maya"] + 0.18),
            ],
            "min_dur": 5.40,
            "pad_end": 0.48,
        },
        {
            "id": "s09_ecosystem_roadmap",
            "title": "AppHub Router & V1-V3 Roadmap",
            "dither": "bottom",
            "lines": [("s09_vikas", 0.30)],
            "min_dur": 7.40,
            "pad_end": 0.58,
        },
        {
            "id": "s10_closing",
            "title": "Hero Closing Endplate",
            "dither": "top",
            "lines": [
                ("s10_maya",  0.35),
                ("s10_vikas", 0.35 + durs["s10_maya"] + 0.28),
            ],
            "min_dur": 6.40,
            "pad_end": 1.35,
        },
    ]

    scenes_out = []
    placed_vo = []
    t_cursor = 0.0
    line_lookup = {x["id"]: x for x in LINES}

    for idx, sd in enumerate(scene_defs):
        t_start = 0.0 if idx == 0 else snap60(t_cursor - OVERLAP)
        last_vo_local_end = max(off + durs[lid] for lid, off in sd["lines"])
        dur = snap60(max(sd.get("min_dur", 0.0), last_vo_local_end + sd["pad_end"]))
        t_end = snap60(t_start + dur)
        t_cursor = t_end

        scenes_out.append({
            "index": idx + 1,
            "id": sd["id"],
            "title": sd["title"],
            "dither": sd["dither"],
            "t_start": t_start,
            "t_end": t_end,
            "dur": dur,
            "frames": int(round(dur * 60.0)),
        })

        for lid, off in sd["lines"]:
            vo_t0 = round(t_start + off, 3)
            vo_t1 = round(vo_t0 + durs[lid], 3)
            placed_vo.append({
                "id": lid,
                "scene_id": sd["id"],
                "scene": idx + 1,
                "speaker": line_lookup[lid]["speaker"],
                "text": line_lookup[lid]["text"],
                "wav": os.path.join(LINES_DIR, f"{lid}.wav"),
                "t_start": vo_t0,
                "t_end": vo_t1,
                "dur_s": durs[lid],
            })

    total_dur = scenes_out[-1]["t_end"]
    total_frames = int(round(total_dur * 60.0))

    timeline = {
        "project": "CiteMerit",
        "version": 1,
        "fps": 60,
        "width": 1920,
        "height": 1080,
        "bpm": 118,
        "key": "D Major / G Lydian",
        "overlap_s": OVERLAP,
        "total_dur_s": total_dur,
        "total_frames": total_frames,
        "scenes": scenes_out,
        "vo_lines": placed_vo,
    }

    tl_path = os.path.join(ROOT, "timeline.json")
    with open(tl_path, "w", encoding="utf-8") as f:
        json.dump(timeline, f, indent=2)

    print(f"\n=== CITEMERIT LOCKED MASTER TIMELINE: {total_dur:.2f}s ({total_frames} frames @ 60fps) ===")
    for s in scenes_out:
        print(f"  S{s['index']:02d} [dither={s['dither']:6s}] {s['id']:22s} {s['t_start']:6.2f}s -> {s['t_end']:6.2f}s (dur={s['dur']:.2f}s, {s['frames']}f)")


if __name__ == "__main__":
    asyncio.run(build())
