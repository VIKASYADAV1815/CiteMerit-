"""
CiteMerit Launch Film — Master 48kHz 16-bit Stereo Audio Engine.
100% Original 118 BPM D-Major / G-Lydian Studio Groove + Frame-Locked Bespoke SFX + 3-Voice Mastered VO.
  - Progression: Gmaj9 -> A6/9 -> F#m9 -> Bm11, resolving heroically onto Dmaj9
  - Zero mid-video mutes! Unbroken organic studio pocket (kick, layered clap, tuned wood conga, brushed shaker, felt Rhodes, analog arps, singing counter-melody)
  - Smooth 135ms vocal-pocket ducking so Maya, Liam, and Vikas cut through with deep studio clarity
  - Pro Mid-Side (M/S) mastering: <140Hz pure mono bass + 14% stereo width + zero clipping
"""
import json
import os
import wave
import numpy as np

SR = 48000
ROOT = os.path.dirname(os.path.abspath(__file__))
rng = np.random.default_rng(202612)

with open(os.path.join(ROOT, "timeline.json"), "r", encoding="utf-8") as f:
    TL = json.load(f)

SCENES = {s["id"]: s for s in TL["scenes"]}
DUR = float(TL["total_dur_s"])
N = int(round(DUR * SR))

BPM = 118.0
BEAT = 60.0 / BPM
BAR = BEAT * 4.0


def lowpass_fft(x: np.ndarray, cutoff_hz: float) -> np.ndarray:
    freqs = np.fft.rfftfreq(len(x), d=1.0 / SR)
    H = 1.0 / np.sqrt(1.0 + (freqs / cutoff_hz) ** 4)
    return np.fft.irfft(np.fft.rfft(x) * H, n=len(x))


def highpass_fft(x: np.ndarray, cutoff_hz: float) -> np.ndarray:
    freqs = np.fft.rfftfreq(len(x), d=1.0 / SR)
    H = 1.0 / np.sqrt(1.0 + (cutoff_hz / np.maximum(freqs, 1.0)) ** 4)
    H[0] = 0.0
    return np.fft.irfft(np.fft.rfft(x) * H, n=len(x))


def bandpass_fft(x: np.ndarray, low_hz: float, high_hz: float) -> np.ndarray:
    freqs = np.fft.rfftfreq(len(x), d=1.0 / SR)
    hp = 1.0 / np.sqrt(1.0 + (low_hz / np.maximum(freqs, 1.0)) ** 4)
    lp = 1.0 / np.sqrt(1.0 + (freqs / high_hz) ** 4)
    H = hp * lp
    H[0] = 0.0
    return np.fft.irfft(np.fft.rfft(x) * H, n=len(x))


def env_perc(n: int, attack_ms: float, decay_ms: float) -> np.ndarray:
    t = np.arange(n) / SR
    att, dec = max(attack_ms / 1000.0, 1e-4), max(decay_ms / 1000.0, 1e-4)
    e = (1.0 - np.exp(-t / att)) * np.exp(-t / dec)
    fade = min(int(0.010 * SR), n // 4)
    if fade > 0:
        e[-fade:] *= np.linspace(1.0, 0.0, fade)
    return e


def pan_gains(pan: float) -> tuple[float, float]:
    a = (np.clip(pan, -1.0, 1.0) + 1.0) * (np.pi / 4.0)
    return float(np.cos(a)), float(np.sin(a))


V_L, V_R = np.zeros(N), np.zeros(N)  # 3-Voice Broadcast VO Bus
S_L, S_R = np.zeros(N), np.zeros(N)  # Bespoke D-Major Tactile SFX Bus
B_L, B_R = np.zeros(N), np.zeros(N)  # 118 BPM Organic Drums + Rolling Sub-Bass Bus
M_L, M_R = np.zeros(N), np.zeros(N)  # Felt Rhodes + Analog Plucks + Counter-Melody + Juno Pads


def add_mono(busL, busR, t_sec: float, sig: np.ndarray, gain=1.0, pan=0.0):
    i0 = int(round(t_sec * SR))
    if i0 >= N or i0 + len(sig) <= 0:
        return
    src0, dst0 = max(0, -i0), max(0, i0)
    cnt = min(len(sig) - src0, N - dst0)
    if cnt <= 0:
        return
    gl, gr = pan_gains(pan)
    seg = sig[src0:src0 + cnt] * gain
    busL[dst0:dst0 + cnt] += seg * gl
    busR[dst0:dst0 + cnt] += seg * gr


def add_stereo(busL, busR, t_sec: float, sigL: np.ndarray, sigR: np.ndarray, gain=1.0):
    i0 = int(round(t_sec * SR))
    if i0 >= N or i0 + len(sigL) <= 0:
        return
    src0, dst0 = max(0, -i0), max(0, i0)
    cnt = min(len(sigL) - src0, N - dst0)
    if cnt <= 0:
        return
    busL[dst0:dst0 + cnt] += sigL[src0:src0 + cnt] * gain
    busR[dst0:dst0 + cnt] += sigR[src0:src0 + cnt] * gain


# ── V2 ULTRA-CRISP TACTILE FOLEY & UI SFX (ZERO UNWANTED WHOOSH/WIND HISS!) ──
def make_tactile_click(freq=1760.0, decay_ms=11.0, body_freq=440.0) -> np.ndarray:
    n = int(SR * 0.065)
    t = np.arange(n) / SR
    f_inst = body_freq + (freq - body_freq) * np.exp(-t / 0.0020)
    body = np.sin(2.0 * np.pi * np.cumsum(f_inst) / SR) * env_perc(n, 0.25, decay_ms)
    snap = bandpass_fft(rng.normal(0, 1, n), 2200, 5600) * env_perc(n, 0.15, 2.8) * 0.16
    return lowpass_fft(body * 0.88 + snap, 6400.0)


def make_mouse_click(bright=1.0) -> np.ndarray:
    """Authentic precision two-stage mouse micro-switch click (press + 28ms release)."""
    c_dn = make_tactile_click(2450.0 * bright, 8.5, 520.0) * 0.92
    c_up = make_tactile_click(1920.0 * bright, 7.5, 420.0) * 0.56
    off = int(0.028 * SR)
    out = np.zeros(off + len(c_up))
    out[:len(c_dn)] += c_dn
    out[off:off + len(c_up)] += c_up
    return out


def make_key_tap(pitch_mult=1.0) -> np.ndarray:
    """Soft matte low-profile laptop keystroke tick (clean wood/silicone, zero harsh click)."""
    n = int(SR * 0.036)
    t = np.arange(n) / SR
    f0 = 310.0 * pitch_mult
    thock = np.sin(2.0 * np.pi * (f0 + 480.0 * np.exp(-t / 0.0018)) * t) * env_perc(n, 0.2, 6.5) * 0.72
    cap = bandpass_fft(rng.normal(0, 1, n), 1600, 4200) * env_perc(n, 0.15, 2.2) * 0.14
    return lowpass_fft(thock + cap, 4600.0)


def make_wheel_tick(freq=1480.0) -> np.ndarray:
    """Delicate Apple Watch Digital Crown micro-detent tick for vertical drum rolls."""
    n = int(SR * 0.042)
    t = np.arange(n) / SR
    f_inst = 380.0 + (freq - 380.0) * np.exp(-t / 0.0016)
    sig = np.sin(2.0 * np.pi * np.cumsum(f_inst) / SR) * env_perc(n, 0.2, 7.0)
    return lowpass_fft(sig, 4800.0)


def make_chat_pop(f_start=350.0, f_end=640.0) -> np.ndarray:
    """Warm friendly matte bubble pop for group chat messages (zero noise/whoosh!)."""
    n = int(SR * 0.115)
    t = np.arange(n) / SR
    f_inst = f_end + (f_start - f_end) * np.exp(-t / 0.015)
    ph = 2.0 * np.pi * np.cumsum(f_inst) / SR
    pop = (np.sin(ph) * 0.88 + np.sin(2.0 * ph) * 0.14) * env_perc(n, 1.4, 24.0)
    return lowpass_fft(pop, 4200.0)


def make_card_thud(freq=148.0) -> np.ndarray:
    """Grounded tactile hardware plate settle (like placing machined aluminum on matte wood)."""
    n = int(SR * 0.12)
    t = np.arange(n) / SR
    f_inst = freq * (0.65 + 0.95 * np.exp(-t / 0.012))
    ph = 2.0 * np.pi * np.cumsum(f_inst) / SR
    body = np.sin(ph) * env_perc(n, 1.2, 26.0) * 0.82
    tap = make_tactile_click(1320.0, 7.0, 360.0) * 0.28
    out = lowpass_fft(body, 950.0)
    out[:len(tap)] += tap
    return out


def make_circuit_draw_glide(dur=0.40, f0=587.33, f1=880.00) -> tuple[np.ndarray, np.ndarray]:
    """Pure crystalline harmonic wire-draw pulse for S04/S09 SVG path reveals (ZERO noise whoosh!)."""
    n = int(SR * dur)
    tn = np.linspace(0, 1, n)
    env = (np.sin(np.pi * tn) ** 1.4) * np.exp(-tn * 0.65)
    f_inst = f0 + (f1 - f0) * (tn ** 1.15)
    ph = 2.0 * np.pi * np.cumsum(f_inst) / SR
    tone = (np.sin(ph) * 0.72 + np.sin(2.0 * ph) * 0.18 + np.sin(3.0 * ph) * 0.05) * env
    sig = lowpass_fft(tone, 4200.0)
    pan_curve = np.linspace(-0.22, +0.22, n)
    a = (pan_curve + 1.0) * (np.pi / 4.0)
    return sig * np.cos(a), sig * np.sin(a)


def make_leica_shutter(release_s=0.110, ping_hz=1174.66) -> np.ndarray:
    """Two-stage mechanical shutter + clean D6 bell ping."""
    n = int(SR * 0.28)
    c1 = make_tactile_click(2550, 9.5, 540) * 0.92
    c2 = make_tactile_click(1760, 12.5, 400) * 0.62
    t = np.arange(n) / SR
    ping = np.sin(2 * np.pi * ping_hz * t) * env_perc(n, 1.5, 72.0) * 0.18
    out = np.zeros(max(n, int(release_s * SR) + len(c2)))
    out[:len(c1)] += c1
    off = int(round(release_s * SR))
    out[off:off + len(c2)] += c2
    out[:n] += ping
    return out


def make_stark_alert_drop() -> np.ndarray:
    """Deep grounded editorial thud for 0/17 shock stat (zero harsh buzzer, zero whoosh)."""
    n = int(SR * 0.34)
    t = np.arange(n) / SR
    f_inst = 123.47 + 44.0 * np.exp(-t / 0.030)
    body = np.sin(2 * np.pi * np.cumsum(f_inst) / SR) * env_perc(n, 2.5, 118.0) * 0.86
    sub = np.sin(2 * np.pi * 92.50 * t) * env_perc(n, 4.0, 145.0) * 0.44
    click = make_tactile_click(1080, 9.5, 310) * 0.36
    out = lowpass_fft(body + sub, 920.0)
    out[:len(click)] += click
    return out


def make_glass_chime(freq_hz=587.33, dur=0.42) -> np.ndarray:
    """Pure warm glassy marimba-bell chime (zero noisy air hiss!)."""
    n = int(SR * dur)
    t = np.arange(n) / SR
    sig = (
        np.sin(2 * np.pi * freq_hz * t) * env_perc(n, 2.8, 130.0) * 0.80
        + np.sin(2 * np.pi * freq_hz * 2.0 * t) * env_perc(n, 1.8, 62.0) * 0.20
    )
    return lowpass_fft(sig, 4800.0)


def make_metallic_shimmer_sweep(dur=1.18) -> tuple[np.ndarray, np.ndarray]:
    """Pure harmonic brushed-titanium D-major chime bloom (ZERO wind/whoosh wash!)."""
    n = int(SR * dur)
    t = np.arange(n) / SR
    tn = np.linspace(0, 1, n)
    l, r = np.zeros(n), np.zeros(n)
    for idx, hz in enumerate([587.33, 739.99, 880.00, 1174.66, 1479.98]):
        pan = -0.58 + 1.16 * (idx / 4.0)
        gl, gr = pan_gains(pan)
        sh = (
            np.sin(2 * np.pi * hz * t)
            * np.exp(-((tn - (0.20 + idx * 0.14)) / 0.16) ** 2)
            * (0.24 / (1 + idx * 0.22))
        )
        l += sh * gl
        r += sh * gr
    return lowpass_fft(l, 6200.0), lowpass_fft(r, 6200.0)


# ── UNIQUE 118 BPM ORGANIC STUDIO DRUMS & D-MAJOR INSTRUMENTS ────────────
def make_deep_kick(punch=1.0) -> np.ndarray:
    n = int(SR * 0.32)
    t = np.arange(n) / SR
    f_inst = 49.0 + 116.0 * np.exp(-t / 0.021) + 52.0 * np.exp(-t / 0.004)
    sub = np.sin(2.0 * np.pi * np.cumsum(f_inst) / SR) * env_perc(n, 0.9, 152.0)
    click = bandpass_fft(rng.normal(0, 1, n), 1050, 3600) * env_perc(n, 0.25, 5.2) * 0.20 * punch
    return lowpass_fft(np.tanh((sub * 1.15 + click) * 1.40) / np.tanh(1.40), 2900.0)


def make_organic_clap(bright=1.0) -> np.ndarray:
    n = int(SR * 0.19)
    out = np.zeros(n)
    for d_ms, amp in [(0.0, 0.50), (9.5, 0.66), (18.5, 0.90)]:
        i0 = int(d_ms * SR / 1000.0)
        rem = n - i0
        if rem > 16:
            out[i0:] += bandpass_fft(rng.normal(0, 1, rem), 900, 4800) * env_perc(rem, 0.5, 22.0) * amp
    t = np.arange(n) / SR
    body = np.sin(2 * np.pi * (205.0 + 60.0 * np.exp(-t / 0.012)) * t) * env_perc(n, 0.5, 24.0) * 0.44
    wood = np.sin(2 * np.pi * 660.0 * t) * env_perc(n, 0.4, 11.0) * 0.24
    return lowpass_fft(out * bright + body + wood, 7000.0)


def make_wood_conga(freq_hz=146.83) -> np.ndarray:
    """Signature warm tuned wood-conga micro-percussion (gives unique boutique bounce!)."""
    n = int(SR * 0.14)
    t = np.arange(n) / SR
    f_inst = freq_hz * (1.0 + 0.34 * np.exp(-t / 0.014))
    ph = 2 * np.pi * np.cumsum(f_inst) / SR
    body = (np.sin(ph) * 0.85 + 0.22 * np.sin(2.0 * ph)) * env_perc(n, 1.2, 42.0)
    slap = bandpass_fft(rng.normal(0, 1, n), 1200, 3800) * env_perc(n, 0.3, 7.5) * 0.22
    return lowpass_fft(body + slap, 3200.0)


def make_brushed_shaker(accent=1.0, open_s=False) -> np.ndarray:
    n = int(SR * (0.16 if open_s else 0.048))
    raw = rng.normal(0, 1, n)
    sh = bandpass_fft(raw, 4000, 9200) * 0.80 + bandpass_fft(raw, 2200, 4000) * 0.20
    out = sh * env_perc(n, 2.4 if open_s else 4.0, 54.0 if open_s else 14.0)
    return (out / (np.max(np.abs(out)) + 1e-9)) * accent


def make_rolling_sub_bass(freq: float, dur=0.46, slide_from=None, energy=1.0) -> np.ndarray:
    n = int(SR * dur)
    t = np.arange(n) / SR
    f_inst = (freq + (slide_from - freq) * np.exp(-t / 0.028)) if slide_from else np.full(n, freq)
    ph = 2.0 * np.pi * np.cumsum(f_inst) / SR
    sig = (
        np.sin(ph) * 0.94
        + np.sin(2.0 * ph) * (0.38 * np.exp(-t / 0.14) + 0.16)
        + np.sin(3.0 * ph) * (0.15 * energy * np.exp(-t / 0.065))
    )
    env = (1.0 - np.exp(-t / 0.005)) * np.exp(-t / max(dur * 0.88, 0.15))
    fade = min(int(0.022 * SR), n // 3)
    env[-fade:] *= np.linspace(1.0, 0.0, fade)
    return lowpass_fft(np.tanh(sig * env * 1.24) / np.tanh(1.24), 640.0)


def make_felt_rhodes_stab(freqs: list[float], dur=0.68, warm=1.0) -> tuple[np.ndarray, np.ndarray]:
    """Silky felt-Rhodes chord stab (signature warm architectural texture)."""
    n = int(SR * dur)
    t = np.arange(n) / SR
    l, r = np.zeros(n), np.zeros(n)
    for idx, f0 in enumerate(freqs):
        pan = -0.36 + 0.72 * (idx / max(len(freqs) - 1, 1))
        gl, gr = pan_gains(pan)
        eb = env_perc(n, 5.5, dur * 460.0)
        et = env_perc(n, 2.2, 62.0)
        sig = np.sin(2 * np.pi * f0 * t) * eb + 0.20 * np.sin(4 * np.pi * f0 * t) * et + 0.06 * np.sin(6 * np.pi * f0 * t) * et
        l += sig * gl
        r += sig * gr
    sc = 1.0 / max(len(freqs), 1)
    cut = 3200.0 * warm
    return lowpass_fft(highpass_fft(l * sc, 190.0), cut), lowpass_fft(highpass_fft(r * sc, 190.0), cut)


def make_warm_arp_pluck(freq: float, dur=0.46, brightness=1.0) -> tuple[np.ndarray, np.ndarray]:
    n = int(SR * dur)
    t = np.arange(n) / SR
    out_l, out_r = np.zeros(n), np.zeros(n)
    voices = [(0.0, 0.54, 0.54), (-0.0026, 0.64, 0.26), (+0.0028, 0.26, 0.64)]
    for det, gl, gr in voices:
        f0 = freq * (1.0 + det)
        sig = np.zeros(n)
        for k in range(1, 6):
            fk = f0 * k
            if fk > 4900.0:
                break
            amp_k = (1.0 / (k ** 1.72)) * (brightness ** (0.32 * (k - 1)))
            dec_k = max(20.0, 225.0 / (k ** 1.44))
            sig += np.sin(2.0 * np.pi * fk * t + k * 0.6) * amp_k * env_perc(n, 4.2, dec_k)
        out_l += sig * gl
        out_r += sig * gr
    return (
        lowpass_fft(highpass_fft(out_l, 210.0), 3350.0) * 0.56,
        lowpass_fft(highpass_fft(out_r, 210.0), 3350.0) * 0.56,
    )


def make_singing_lead(freq: float, dur=0.98) -> tuple[np.ndarray, np.ndarray]:
    n = int(SR * dur)
    t = np.arange(n) / SR
    vib = 1.0 + 0.0024 * np.sin(2.0 * np.pi * 4.6 * t) * (1.0 - np.exp(-t / 0.18))
    ph_l = 2.0 * np.pi * np.cumsum((freq - 0.34) * vib) / SR
    ph_r = 2.0 * np.pi * np.cumsum((freq + 0.34) * vib) / SR
    eb, et = env_perc(n, 10.0, dur * 440.0), env_perc(n, 3.8, 92.0)
    vl = np.sin(ph_l) * eb + 0.15 * np.sin(2.0 * ph_l) * et + 0.04 * np.sin(3.0 * ph_l) * et
    vr = np.sin(ph_r) * eb + 0.15 * np.sin(2.0 * ph_r) * et + 0.04 * np.sin(3.0 * ph_r) * et
    return lowpass_fft(vl, 3600.0), lowpass_fft(vr, 3600.0)


def make_juno_pad(freqs: list[float], dur: float) -> tuple[np.ndarray, np.ndarray]:
    n = int(SR * dur)
    t = np.arange(n) / SR
    l, r = np.zeros(n), np.zeros(n)
    for idx, f0 in enumerate(freqs):
        lfo = 1.0 + 0.0021 * np.sin(2.0 * np.pi * (0.42 + idx * 0.12) * t)
        ph_l = 2.0 * np.pi * np.cumsum((f0 * 0.9985) * lfo) / SR
        ph_r = 2.0 * np.pi * np.cumsum((f0 * 1.0015) * lfo) / SR
        l += np.sin(ph_l) * 0.74 + np.sin(2.0 * ph_l) * 0.20 + np.sin(3.0 * ph_l) * 0.06
        r += np.sin(ph_r) * 0.74 + np.sin(2.0 * ph_r) * 0.20 + np.sin(3.0 * ph_r) * 0.06
    l /= max(len(freqs), 1)
    r /= max(len(freqs), 1)
    env = np.ones(n)
    fi, fo = min(int(0.30 * SR), n // 3), min(int(0.46 * SR), n // 2)
    env[:fi] = np.sin(np.linspace(0, np.pi / 2, fi)) ** 2
    env[-fo:] = np.cos(np.linspace(0, np.pi / 2, fo)) ** 2
    return lowpass_fft(highpass_fft(l * env, 175.0), 1950.0), lowpass_fft(highpass_fft(r * env, 175.0), 1950.0)


KICK_MAIN = make_deep_kick(1.05)
KICK_ACC = make_deep_kick(1.28)
KICK_GHOST = make_deep_kick(0.72) * 0.58
CLAP_M = make_organic_clap(1.04)
CONGA_LO = make_wood_conga(146.83)  # D3
CONGA_HI = make_wood_conga(220.00)  # A3
SH_CL = make_brushed_shaker(0.74, False)
SH_AC = make_brushed_shaker(0.98, False)
SH_OP = make_brushed_shaker(0.90, True)
KICK_TIMES = []


def hit_kick(t: float, kind="main", g=1.0):
    KICK_TIMES.append(t)
    smp = KICK_ACC if kind == "acc" else (KICK_GHOST if kind == "ghost" else KICK_MAIN)
    add_mono(B_L, B_R, t, smp, gain=g, pan=0.0)


# ── 1. COMPOSE 100% ORIGINAL 118 BPM D-MAJOR STUDIO GROOVE ───────────────
# Gmaj9 -> A6/9 -> F#m9 -> Bm11 (warm, uplifting, unmistakably distinct from 60frames!)
PROG = [
    (98.00,  [293.66, 369.99, 440.00, 493.88, 587.33]),  # Gmaj9
    (110.00, [277.18, 329.63, 369.99, 493.88, 554.37]),  # A6/9
    (92.50,  [277.18, 329.63, 369.99, 415.30, 554.37]),  # F#m9
    (123.47, [293.66, 329.63, 369.99, 440.00, 587.33]),  # Bm11
]
INTRO_PROG = [
    (123.47, [293.66, 369.99, 440.00, 554.37]),          # Bm9 (thoughtful problem tension)
    (98.00,  [293.66, 369.99, 440.00, 493.88]),          # Gmaj9
]
DMAJ9 = (73.42, [293.66, 369.99, 440.00, 554.37, 659.25]) # Dmaj9 radiant resolution!

T_DROP = SCENES["s02_brand_hero"]["t_start"] + 0.78      # Exact lock of CiteMerit brand mark!
T_MELODY = SCENES["s04_flowchart"]["t_start"]
T_CLIMAX = SCENES["s09_ecosystem_roadmap"]["t_start"]
T_RESOLVE = SCENES["s10_closing"]["t_start"] + 2.48

first_bar = T_DROP
while first_bar - BAR > -BAR:
    first_bar -= BAR

bar_idx = 0
t_bar = first_bar
while t_bar < T_RESOLVE - 0.16:
    in_intro = (t_bar + 0.08) < T_DROP
    is_climax = t_bar >= (T_CLIMAX - 0.35)

    if in_intro:
        bass_hz, chord = INTRO_PROG[bar_idx % 2]
        pl, pr = make_juno_pad(chord, BAR + 0.30)
        add_stereo(M_L, M_R, t_bar, pl, pr, gain=0.26)
        # Calm introspective Rhodes pulses & subtle heartbeat kick on 1 & 3
        for step in (0, 3, 6):
            ts = t_bar + step * (BEAT * 0.5)
            if 0.08 <= ts < T_DROP - 0.14:
                rl, rr = make_felt_rhodes_stab(chord, dur=0.72, warm=0.78)
                add_stereo(M_L, M_R, ts, rl, rr, gain=0.28)
        for b in (0, 2):
            tb = t_bar + b * BEAT
            if 0.30 <= tb < T_DROP - 0.20:
                hit_kick(tb, "ghost", g=0.64)
        for s8 in range(8):
            ts = t_bar + s8 * (BEAT * 0.5)
            if 0.40 <= ts < T_DROP - 0.15 and s8 % 2 == 1:
                add_mono(B_L, B_R, ts, SH_CL, gain=0.18, pan=-0.16 if s8 % 4 == 1 else +0.16)
    else:
        bass_hz, chord = PROG[bar_idx % 4]
        pad_l, pad_r = make_juno_pad(chord, BAR + 0.26)
        add_stereo(M_L, M_R, t_bar, pad_l, pad_r, gain=0.33 if is_climax else 0.25)

        # Warm Felt-Rhodes off-beat syncopated stabs
        for st_b, st_g in [(0.0, 0.32), (1.50, 0.26), (2.75, 0.24)]:
            ts = t_bar + st_b * BEAT
            if ts < T_RESOLVE - 0.14:
                rl, rr = make_felt_rhodes_stab(chord, dur=0.58, warm=1.12 if is_climax else 0.94)
                add_stereo(M_L, M_R, ts, rl, rr, gain=st_g * (1.16 if is_climax else 1.0))

        # Punchy 118 BPM Studio Kick & Organic Clap
        for b in range(4):
            tb = t_bar + b * BEAT
            if tb >= T_RESOLVE - 0.08:
                break
            hit_kick(tb, "acc" if (b == 0 and is_climax) else "main", g=0.96 if is_climax else 0.88)
            if b in (1, 3):
                add_mono(B_L, B_R, tb, CLAP_M, gain=0.64 if is_climax else 0.54, pan=0.06 if b == 1 else -0.06)

        # Syncopated ghost kick
        tg = t_bar + 2.75 * BEAT
        if tg < T_RESOLVE - 0.10:
            hit_kick(tg, "ghost", g=0.70 if is_climax else 0.60)

        # Unique organic tuned wood-conga micro-pocket!
        for c_step, smp, pan_v in [(3, CONGA_LO, -0.26), (6, CONGA_HI, +0.28), (11, CONGA_LO, -0.24), (14, CONGA_HI, +0.26)]:
            tc = t_bar + c_step * (BEAT * 0.25)
            if tc < T_RESOLVE - 0.10:
                add_mono(B_L, B_R, tc, smp, gain=0.34 if is_climax else 0.27, pan=pan_v)

        # Warm brushed 16th shaker pocket
        for s16 in range(16):
            ts = t_bar + s16 * (BEAT * 0.25)
            if ts >= T_RESOLVE - 0.08:
                break
            if s16 % 4 == 2:
                add_mono(B_L, B_R, ts, SH_OP if s16 in (6, 14) else SH_AC, gain=0.33 if is_climax else 0.27, pan=0.18)
            elif s16 % 2 == 0:
                add_mono(B_L, B_R, ts, SH_CL, gain=0.15, pan=-0.16)

        # Every 4th bar gentle turnaround clap accent
        if bar_idx % 4 == 3 and (t_bar + 3.80 * BEAT) < T_RESOLVE:
            add_mono(B_L, B_R, t_bar + 3.50 * BEAT, CLAP_M, gain=0.48, pan=-0.18)
            add_mono(B_L, B_R, t_bar + 3.75 * BEAT, CLAP_M, gain=0.60, pan=+0.18)
            hit_kick(t_bar + 3.75 * BEAT, "ghost", g=0.68)

        # Rolling Portamento Sub-Bass (pure mono below 140Hz!)
        bass_pat = [
            (0.00, 0.76, 1.0, None),
            (0.75, 0.52, 1.0, None),
            (1.50, 0.72, 2.0 if is_climax else 1.0, bass_hz),
            (2.25, 0.56, 1.0, None),
            (3.00, 0.64, 1.0, None),
            (3.50, 0.44, 1.5 if is_climax else 1.0, bass_hz),
        ]
        for b_off, b_dur_b, mult, slide in bass_pat:
            tb = t_bar + b_off * BEAT
            if tb >= T_RESOLVE - 0.12:
                break
            bs = make_rolling_sub_bass(bass_hz * mult, dur=b_dur_b * BEAT, slide_from=slide, energy=1.16 if is_climax else 0.96)
            add_mono(B_L, B_R, tb, bs, gain=0.86 if mult == 1.0 else 0.60, pan=0.0)

        # Silky Analog Pluck Arp
        for pb, ci in [(0.50, 1), (1.25, 3), (2.00, 2), (2.50, 4), (3.25, 0)]:
            tp = t_bar + pb * BEAT
            if tp >= T_RESOLVE - 0.12:
                break
            pl, pr = make_warm_arp_pluck(chord[ci % len(chord)], dur=0.44, brightness=1.12 if is_climax else 0.92)
            add_stereo(M_L, M_R, tp, pl, pr, gain=0.36 if is_climax else 0.28)

        # Singing D-Major Counter-Melody enters smoothly at S04 Flowchart!
        if t_bar >= T_MELODY - 0.45:
            mel_map = [
                [(0.0, 739.99, 0.88), (1.5, 880.00, 0.78), (3.0, 739.99, 0.82)],  # F#5 -> A5 -> F#5
                [(0.0, 659.25, 0.88), (1.5, 739.99, 0.78), (3.0, 880.00, 0.88)],  # E5 -> F#5 -> A5
                [(0.0, 880.00, 0.88), (1.5, 987.77, 0.78), (3.0, 880.00, 0.82)],  # A5 -> B5 -> A5
                [(0.0, 1174.66, 0.96), (2.0, 987.77, 0.82), (3.25, 880.00, 0.74)],# D6 -> B5 -> A5
            ]
            for mb, mf, md in mel_map[bar_idx % 4]:
                tm = t_bar + mb * BEAT
                if tm >= T_RESOLVE - 0.26:
                    break
                ml, mr = make_singing_lead(mf, dur=md)
                add_stereo(M_L, M_R, tm, ml, mr, gain=0.28 if is_climax else 0.21)

    t_bar += BAR
    bar_idx += 1

# Radiant Dmaj9 Closing Resolution (zero harsh stop!)
res_dur = max(2.2, DUR - T_RESOLVE)
rp_l, rp_r = make_juno_pad(DMAJ9[1], res_dur)
add_stereo(M_L, M_R, T_RESOLVE, rp_l, rp_r, gain=0.44)
rl_l, rl_r = make_felt_rhodes_stab(DMAJ9[1], dur=min(2.2, res_dur), warm=0.95)
add_stereo(M_L, M_R, T_RESOLVE, rl_l, rl_r, gain=0.38)
add_mono(B_L, B_R, T_RESOLVE, make_rolling_sub_bass(DMAJ9[0], dur=min(2.8, res_dur), energy=0.85), gain=0.90)
hit_kick(T_RESOLVE, "main", g=0.78)


# ── 2. V2 FRAME-LOCKED TACTILE FOLEY & UI SFX (ZERO UNWANTED WHOOSHES!) ──
# S01: Group Chat Bubble Pops + Soft Typing + Rival Drum Ticks + 0/17 Shock Thud
s01 = SCENES["s01_problem"]["t_start"]
add_mono(S_L, S_R, s01 + 1.48, make_card_thud(145.0), gain=0.40, pan=-0.26)
add_mono(S_L, S_R, s01 + 1.78, make_chat_pop(360.0, 620.0), gain=0.48, pan=-0.22)  # Maya bubble
# Subtle prompt typing taps on right stage
for k in range(10):
    add_mono(S_L, S_R, s01 + 2.05 + k * 0.088, make_key_tap(0.92 + (k % 3) * 0.07), gain=0.22, pan=+0.24)
add_mono(S_L, S_R, s01 + 3.46, make_chat_pop(320.0, 540.0), gain=0.46, pan=-0.24)  # Liam bubble 1
add_mono(S_L, S_R, s01 + 3.60, make_wheel_tick(1460.0), gain=0.36, pan=+0.24)      # Drum tick 1
add_mono(S_L, S_R, s01 + 4.44, make_wheel_tick(1580.0), gain=0.36, pan=+0.24)      # Drum tick 2
add_mono(S_L, S_R, s01 + 5.02, make_chat_pop(300.0, 490.0), gain=0.44, pan=-0.24)  # Liam bubble 2
add_mono(S_L, S_R, s01 + 5.06, make_stark_alert_drop(), gain=0.68, pan=+0.20)      # 0/17 shock
add_mono(S_L, S_R, s01 + 6.86, make_wheel_tick(1680.0), gain=0.34, pan=+0.24)      # Drum tick 3
add_mono(S_L, S_R, s01 + 7.66, make_chat_pop(340.0, 587.33), gain=0.48, pan=-0.18) # Vikas bubble

# S02: Elastic Hero BrandMark Lock + Groove Drop + Engine Drum Ticks + Typing + Cursor Click!
s02 = SCENES["s02_brand_hero"]["t_start"]
sh2_l, sh2_r = make_metallic_shimmer_sweep(1.05)
add_stereo(S_L, S_R, s02 + 0.14, sh2_l, sh2_r, gain=0.46)
add_mono(S_L, S_R, T_DROP - 0.02, make_leica_shutter(0.110, 1174.66), gain=0.82, pan=0.0)
hit_kick(T_DROP, "acc", g=1.02)
add_mono(B_L, B_R, T_DROP, CLAP_M, gain=0.60)
# Subtle typing of "snapicon.dev"
for k in range(9):
    add_mono(S_L, S_R, s02 + 2.10 + k * 0.085, make_key_tap(0.94 + (k % 4) * 0.05), gain=0.21, pan=-0.06)
add_mono(S_L, S_R, s02 + 2.72, make_wheel_tick(1520.0), gain=0.42, pan=+0.12)      # Perplexity roll
add_mono(S_L, S_R, s02 + 3.92, make_wheel_tick(1760.0), gain=0.42, pan=+0.12)      # Gemini roll
add_mono(S_L, S_R, s02 + 4.22, make_mouse_click(1.08), gain=0.62, pan=+0.16)       # Cursor clicks CTA!

# S03: 30-Second Smart Onboarding — Hardware Plate Settle + LED Ticks + D-Major Completion Triad
s03 = SCENES["s03_onboarding"]["t_start"]
add_mono(S_L, S_R, s03 + 0.38, make_card_thud(155.0), gain=0.44, pan=0.0)
for k in range(6):
    add_mono(S_L, S_R, s03 + 1.05 + k * 0.52, make_wheel_tick(1360.0 + k * 125.0), gain=0.28 + k * 0.03, pan=-0.26 + k * 0.10)
add_mono(S_L, S_R, s03 + 4.34, make_glass_chime(587.33, 0.44), gain=0.40, pan=-0.16)
add_mono(S_L, S_R, s03 + 4.42, make_glass_chime(739.99, 0.44), gain=0.40, pan=0.0)
add_mono(S_L, S_R, s03 + 4.50, make_glass_chime(880.00, 0.48), gain=0.44, pan=+0.16)
add_mono(S_L, S_R, s03 + 6.62, make_wheel_tick(1880.0), gain=0.42, pan=+0.18)

# S04: Progressive Workflow — CARD FIRST (thud) -> PATH DRAWS SECOND (pure harmonic glide) -> CURSOR CLICK!
s04 = SCENES["s04_flowchart"]["t_start"]
add_mono(S_L, S_R, s04 + 0.32, make_card_thud(185.0), gain=0.48, pan=0.0)          # Node 1 lands
g1_l, g1_r = make_circuit_draw_glide(0.42, 587.33, 739.99)
add_stereo(S_L, S_R, s04 + 0.72, g1_l, g1_r, gain=0.34)                            # Path 1 draws!
add_mono(S_L, S_R, s04 + 1.15, make_card_thud(148.0), gain=0.52, pan=0.0)          # Node 2 unlocks
g2_l, g2_r = make_circuit_draw_glide(0.40, 659.25, 880.00)
add_stereo(S_L, S_R, s04 + 1.66, g2_l, g2_r, gain=0.34)                            # Path 2 draws!
add_mono(S_L, S_R, s04 + 2.08, make_glass_chime(880.00, 0.40), gain=0.44, pan=0.0) # Node 3 Verified!
g3_l, g3_r = make_circuit_draw_glide(0.44, 739.99, 1174.66)
add_stereo(S_L, S_R, s04 + 2.48, g3_l, g3_r, gain=0.36)                            # Path 3 S-curve draws!
add_mono(S_L, S_R, s04 + 2.94, make_card_thud(162.0), gain=0.46, pan=+0.28)        # Node 4 arrives!
add_mono(S_L, S_R, s04 + 4.15, make_wheel_tick(1640.0), gain=0.40, pan=0.0)        # ChatGPT -> Perplexity
add_mono(S_L, S_R, s04 + 5.45, make_mouse_click(1.12), gain=0.64, pan=+0.28)       # Cursor clicks Copy draft!
add_mono(S_L, S_R, s04 + 5.49, make_glass_chime(1174.66, 0.42), gain=0.40, pan=+0.28)

# S05: Frameless Share-of-Voice + 3D Deck Card Focus Swap (zero whoosh!)
s05 = SCENES["s05_visibility_gaps"]["t_start"]
add_mono(S_L, S_R, s05 + 0.70, make_card_thud(155.0), gain=0.44, pan=+0.24)
add_mono(S_L, S_R, s05 + 3.34, make_card_thud(172.0), gain=0.46, pan=+0.22)        # Front card swaps!
add_mono(S_L, S_R, s05 + 3.38, make_glass_chime(739.99, 0.36), gain=0.36, pan=+0.22)

# S06: Hardware Readiness Dial (48->100) + Pointer Cursor Clicks Doing -> Done!
s06 = SCENES["s06_readiness_plan"]["t_start"]
add_mono(S_L, S_R, s06 + 0.32, make_card_thud(150.0), gain=0.42, pan=-0.26)
for k, off in enumerate([1.05, 1.55, 2.05]):
    add_mono(S_L, S_R, s06 + off, make_wheel_tick(1500.0 + k * 210.0), gain=0.34 + k * 0.04, pan=-0.24)
add_mono(S_L, S_R, s06 + 2.65, make_mouse_click(1.00), gain=0.58, pan=+0.24)       # Clicks Doing!
add_mono(S_L, S_R, s06 + 3.65, make_mouse_click(1.14), gain=0.64, pan=+0.28)       # Clicks Done!
add_mono(S_L, S_R, s06 + 3.68, make_glass_chime(1174.66, 0.46), gain=0.46, pan=+0.28)
hit_kick(s06 + 3.66, "acc", g=0.90)

# S07: Image-4 Interactive Dock — Typing + 3 Crisp Cursor Clicks Across Tabs!
s07 = SCENES["s07_content_reply"]["t_start"]
for k in range(12):
    add_mono(S_L, S_R, s07 + 0.68 + k * 0.125, make_key_tap(0.90 + (k % 5) * 0.045), gain=0.19, pan=0.0)
add_mono(S_L, S_R, s07 + 3.10, make_mouse_click(1.02), gain=0.62, pan=-0.10)       # Clicks Founder story!
add_mono(S_L, S_R, s07 + 5.45, make_mouse_click(1.08), gain=0.62, pan=+0.06)       # Clicks Direct DM!
add_mono(S_L, S_R, s07 + 7.15, make_mouse_click(1.14), gain=0.64, pan=+0.22)       # Clicks GEO Comparison!
add_mono(S_L, S_R, s07 + 7.46, make_glass_chime(880.00, 0.46), gain=0.44, pan=+0.22)

# S08: Frameless Proof TrendChart Milestones + Floating Monday Digest Drop (zero whoosh!)
s08 = SCENES["s08_proof_digest"]["t_start"]
for off, hz, pan in [(1.08, 587.33, -0.24), (1.72, 739.99, -0.04), (2.32, 880.00, +0.16)]:
    add_mono(S_L, S_R, s08 + off, make_wheel_tick(1680.0), gain=0.38, pan=pan)
    add_mono(S_L, S_R, s08 + off + 0.01, make_glass_chime(hz, 0.36), gain=0.34, pan=pan)
add_mono(S_L, S_R, s08 + 2.75, make_card_thud(162.0), gain=0.46, pan=+0.28)        # Floating digest lands!
add_mono(S_L, S_R, s08 + 2.77, make_glass_chime(1174.66, 0.46), gain=0.42, pan=+0.28)

# S09: AppHub 5-Node Router (Nodes -> Rails Draw -> Roadmap Pings)
s09 = SCENES["s09_ecosystem_roadmap"]["t_start"]
hit_kick(s09 + 0.30, "acc", g=0.98)
add_mono(B_L, B_R, s09 + 0.30, CLAP_M, gain=0.58)
add_mono(S_L, S_R, s09 + 0.32, make_card_thud(165.0), gain=0.46, pan=0.0)
g9_l, g9_r = make_circuit_draw_glide(0.54, 587.33, 987.77)
add_stereo(S_L, S_R, s09 + 0.78, g9_l, g9_r, gain=0.36)                            # PCB rails draw outward!
for off, hz, pan in [(0.98, 587.33, -0.34), (3.65, 659.25, -0.11), (5.45, 739.99, +0.11), (7.65, 880.00, +0.34)]:
    add_mono(S_L, S_R, s09 + off, make_card_thud(170.0), gain=0.40, pan=pan)
    add_mono(S_L, S_R, s09 + off + 0.015, make_glass_chime(hz, 0.44), gain=0.38, pan=pan)

# S10: Hero Closing Endplate — Pure Harmonic Logo Bloom + Shutter + Final CTA Click
s10 = SCENES["s10_closing"]["t_start"]
sh10a_l, sh10a_r = make_metallic_shimmer_sweep(1.20)
add_stereo(S_L, S_R, s10 + 0.38, sh10a_l, sh10a_r, gain=0.48)
add_mono(S_L, S_R, s10 + 2.46, make_leica_shutter(0.135, 1174.66), gain=0.80, pan=0.0)
sh10b_l, sh10b_r = make_metallic_shimmer_sweep(1.42)
add_stereo(S_L, S_R, s10 + 2.86, sh10b_l, sh10b_r, gain=0.50)
add_mono(S_L, S_R, s10 + 5.25, make_mouse_click(1.06), gain=0.58, pan=0.0)         # Final CTA click!


# ── 3. LOAD ALL 18 MASTERED 3-VOICE VO LINES ─────────────────────────────
for vl in TL["vo_lines"]:
    with wave.open(vl["wav"], "rb") as wf:
        raw = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float64) / 32767.0
    add_stereo(V_L, V_R, vl["t_start"], raw[0::2], raw[1::2], gain=1.0)


# ── 4. PRO 4-BUS MIX + DOTTED-8TH DELAY + VOCAL POCKET + M/S MASTERING ───
d_dot8 = int(round(BEAT * 0.75 * SR))
d_dot4 = int(round(BEAT * 1.50 * SR))
del_l, del_r = np.zeros_like(M_L), np.zeros_like(M_R)
del_l[d_dot8:] += M_R[:-d_dot8] * 0.30
del_r[d_dot8:] += M_L[:-d_dot8] * 0.26
del_l[d_dot4:] += M_L[:-d_dot4] * 0.14
del_r[d_dot4:] += M_R[:-d_dot4] * 0.14
M_L += bandpass_fft(del_l, 360.0, 4100.0)
M_R += bandpass_fft(del_r, 360.0, 4100.0)

# Subtle close room air on SFX
r1, r2 = int(0.017 * SR), int(0.031 * SR)
S_L[r1:] += S_R[:-r1] * 0.09
S_R[r2:] += S_L[:-r2] * 0.08

# Gentle 22% kick-only sidechain strictly on melodic bus (NEVER mutes groove!)
sc_env = np.ones(N)
for tk in KICK_TIMES:
    i0 = int(round(tk * SR))
    i1 = min(N, i0 + int(0.155 * SR))
    if 0 <= i0 < i1:
        tk_arr = np.arange(i1 - i0) / SR
        sc_env[i0:i1] *= 1.0 - 0.22 * np.exp(-tk_arr / 0.058) * (1.0 - np.exp(-tk_arr / 0.004))
M_L *= sc_env
M_R *= sc_env

# Smooth 135ms vocal-pocket ducking (voices deep & crystal clear, beats punchy & unbroken!)
vo_mono_abs = 0.5 * (np.abs(V_L) + np.abs(V_R))
win_vo = int(0.135 * SR)
vo_env = np.convolve(vo_mono_abs, np.ones(win_vo) / win_vo, mode="same")
vo_active = np.clip((vo_env - 0.009) / 0.052, 0.0, 1.0)
m_duck = 1.0 - 0.33 * vo_active
b_duck = 1.0 - 0.14 * vo_active

L_raw = V_L * 0.98 + S_L * 0.86 + (B_L * 0.45 * b_duck) + (M_L * 0.34 * m_duck)
R_raw = V_R * 0.98 + S_R * 0.86 + (B_R * 0.45 * b_duck) + (M_R * 0.34 * m_duck)

# Pro Mid-Side (M/S) Mastering: <140Hz pure mono sub-bass + 14% stereo width above 140Hz
mid = 0.5 * (L_raw + R_raw)
side = highpass_fft(0.5 * (L_raw - R_raw), 140.0) * 1.14
L = lowpass_fft(mid + side, 13600.0)
R = lowpass_fft(mid - side, 13600.0)

fade_in, fade_out = int(0.022 * SR), int(0.450 * SR)
L[:fade_in] *= np.linspace(0.0, 1.0, fade_in)
R[:fade_in] *= np.linspace(0.0, 1.0, fade_in)
L[-fade_out:] *= np.cos(np.linspace(0.0, np.pi / 2.0, fade_out)) ** 2
R[-fade_out:] *= np.cos(np.linspace(0.0, np.pi / 2.0, fade_out)) ** 2

peak = max(np.max(np.abs(L)), np.max(np.abs(R)), 1e-9)
drive = 0.90 / peak
L = np.tanh(L * drive * 1.15) / np.tanh(1.15) * 0.93
R = np.tanh(R * drive * 1.15) / np.tanh(1.15) * 0.93

out_path = os.path.join(ROOT, "audio.wav")
inter = np.empty((N * 2,), dtype=np.int16)
inter[0::2] = np.clip(L * 32767.0, -32768, 32767).astype(np.int16)
inter[1::2] = np.clip(R * 32767.0, -32768, 32767).astype(np.int16)
with wave.open(out_path, "wb") as wf:
    wf.setnchannels(2)
    wf.setsampwidth(2)
    wf.setframerate(SR)
    wf.writeframes(inter.tobytes())

rms_db = 20.0 * np.log10(np.sqrt(np.mean(0.5 * (L ** 2 + R ** 2)) + 1e-12))
pk_db = 20.0 * np.log10(max(np.max(np.abs(L)), np.max(np.abs(R)), 1e-12))
print(f"Master audio.wav written: {DUR:.2f}s @ 48kHz stereo | RMS={rms_db:.1f} dBFS | Peak={pk_db:.2f} dBFS -> {out_path}")
