"""Build the voice/SFX/music mix for "In This Town: Grandma Gains" and a timeline.json
that the 3D scene uses to sync shots + captions. All SFX + music are synthesized here
(no extra ElevenLabs credits)."""
import json, subprocess, sys, os
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
A = os.path.join(HERE, "audio")
SR = 44100
TEMPO = 1.22          # narrator speed-up (the "lazy storyteller" voice is slow)
rng = np.random.default_rng(7)


def load(path, filt=None):
    cmd = ["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR)]
    if filt:
        cmd += ["-af", filt]
    cmd += ["-f", "f32le", "-"]
    return np.frombuffer(subprocess.check_output(cmd), dtype=np.float32).copy()


# speech segments in ORIGINAL file time (from ffmpeg silencedetect @ -38dB / 0.35s)
NAR = [(0.03, 3.00), (3.65, 4.75), (6.08, 6.61), (7.41, 7.86), (8.66, 9.15), (10.48, 11.31),
       (12.00, 12.82), (13.49, 15.13), (15.99, 17.52), (18.94, 23.02), (24.39, 25.12),
       (26.26, 27.67), (28.34, 29.95), (31.48, 34.61), (35.77, 36.95), (38.44, 39.79),
       (40.55, 42.15), (43.08, 45.37), (46.81, 47.35), (48.59, 49.78), (51.16, 55.00),
       (56.41, 58.09), (59.25, 61.28)]
STV = [(0.03, 1.04), (2.66, 4.13)]
PRE, POST = 0.06, 0.12

nar = load(os.path.join(A, "narrator.mp3"), f"atempo={TEMPO}")
# Steve: a touch deeper (he's big)
stv = load(os.path.join(A, "steve.mp3"), "asetrate=44100*0.9,aresample=44100,atempo=1.111")


def cut(sig, seg, scale):
    a = max(0, int((seg[0] - PRE) / scale * SR))
    b = min(len(sig), int((seg[1] + POST) / scale * SR))
    x = sig[a:b].copy()
    f = int(0.01 * SR)
    x[:f] *= np.linspace(0, 1, f)
    x[-f:] *= np.linspace(1, 0, f)
    return x


nseg = [cut(nar, s, TEMPO) for s in NAR]
sseg = [cut(stv, s, 1.0) for s in STV]

# ---------------------------------------------------------------- SFX synthesis
def env_exp(n, tau):
    return np.exp(-np.arange(n) / (tau * SR))


def sfx_clank():
    n = int(0.45 * SR); t = np.arange(n) / SR
    x = sum(a * np.sin(2 * np.pi * f * t) for f, a in [(523, .5), (1187, .35), (1966, .25), (2741, .18), (3920, .1)])
    x = x * env_exp(n, 0.09)
    x[:200] += rng.normal(0, .6, 200) * np.linspace(1, 0, 200)
    return 0.55 * x


def sfx_whoosh(d=0.35):
    n = int(d * SR)
    noise = rng.normal(0, 1, n)
    # crude band-pass via two moving averages
    k1, k2 = 6, 40
    lp1 = np.convolve(noise, np.ones(k1) / k1, "same")
    lp2 = np.convolve(noise, np.ones(k2) / k2, "same")
    x = lp1 - lp2
    e = np.sin(np.linspace(0, np.pi, n)) ** 2
    return 0.5 * x * e / (np.abs(x).max() + 1e-9)


def sfx_pop():
    n = int(0.25 * SR); t = np.arange(n) / SR
    f = 250 + 1400 * (1 - np.exp(-t / 0.012))
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) * env_exp(n, 0.035)
    x[:400] += rng.normal(0, 1, 400) * np.linspace(1, 0, 400) * .8
    th = np.sin(2 * np.pi * 70 * t) * env_exp(n, 0.06) * .7
    return 0.9 * (x + th)


def sfx_ding():
    n = int(1.2 * SR); t = np.arange(n) / SR
    x = sum(a * np.sin(2 * np.pi * f * t) * env_exp(n, d) for f, a, d in
            [(1318.5, .5, .5), (2637, .2, .25), (1975.5, .25, .35), (3951, .08, .15)])
    return 0.5 * x


def sfx_alarm():
    out = np.zeros(int(0.9 * SR))
    for k in range(3):
        n = int(0.11 * SR); t = np.arange(n) / SR
        b = np.sign(np.sin(2 * np.pi * 2093 * t)) * 0.18
        b[:50] *= np.linspace(0, 1, 50); b[-50:] *= np.linspace(1, 0, 50)
        s = int(k * 0.16 * SR); out[s:s + n] += b
    return out


def saw(f, t):
    return 2 * ((f * t) % 1.0) - 1


def sfx_sting():
    """DUN... DUN... DUNNNN (dramatic)."""
    out = np.zeros(int(2.0 * SR))
    hits = [(0.0, [65.4, 98.0, 130.8], .35, .9), (0.32, [61.7, 92.5, 123.5], .35, .9),
            (0.64, [58.3, 87.3, 116.5, 155.6], 1.3, 1.2)]
    for st, fs, d, amp in hits:
        n = int(d * SR); t = np.arange(n) / SR
        x = sum(saw(f, t) + 0.5 * saw(f * 2.003, t) for f in fs) / (len(fs) * 1.5)
        x = np.convolve(x, np.ones(12) / 12, "same")
        e = np.minimum(1, t / 0.01) * np.exp(-t / (d * 0.6))
        boom = np.sin(2 * np.pi * (55 * np.exp(-t / 0.4)) * t) * np.exp(-t / 0.3)
        s = int(st * SR); out[s:s + n] += amp * (0.5 * x * e + 0.6 * boom)
    return 0.6 * out


def sfx_strain():
    """creaky jar-lid twist."""
    n = int(0.9 * SR); t = np.arange(n) / SR
    clicks = np.zeros(n)
    for k in np.cumsum(rng.uniform(0.018, 0.045, 60)):
        i = int(k * SR)
        if i < n - 300:
            clicks[i:i + 300] += np.sin(2 * np.pi * rng.uniform(900, 1600) * t[:300]) * env_exp(300, 0.002)
    return 0.35 * clicks


def sfx_horn():
    """party horn after the pop."""
    n = int(0.7 * SR); t = np.arange(n) / SR
    f = 520 + 60 * np.sin(2 * np.pi * 7 * t)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sign(np.sin(ph)) * 0.5 + 0.5 * np.sin(2 * ph)
    x = np.convolve(x, np.ones(8) / 8, "same")
    e = np.minimum(1, t / 0.03) * np.minimum(1, (0.7 - t) / 0.1)
    return 0.22 * x * e


def sfx_boing():
    n = int(0.35 * SR); t = np.arange(n) / SR
    f = 180 + 220 * np.sin(2 * np.pi * 9 * t) * np.exp(-t / 0.2) + 120 * t
    ph = 2 * np.pi * np.cumsum(f) / SR
    return 0.35 * np.sin(ph) * env_exp(n, 0.15)


# ---------------------------------------------------------------- timeline
TL = []            # events for the scene
voice = np.zeros(int(70 * SR), dtype=np.float32)
sfx = np.zeros_like(voice)
t = 0.15


def place(buf, x, at, gain=1.0):
    s = int(at * SR)
    buf[s:s + len(x)] += gain * x[: len(buf) - s]


def say(idx, gap, key, text, who="n", gain=1.0):
    global t
    t += gap
    x = (nseg if who == "n" else sseg)[idx]
    place(voice, x, t, gain)
    d = len(x) / SR
    TL.append({"id": key, "t": round(t + PRE / (TEMPO if who == 'n' else 1), 3),
               "end": round(t + d - 0.08, 3), "text": text, "who": who})
    t += d


def mark(key, gap=0.0, dur=0.0):
    global t
    t += gap
    TL.append({"id": key, "t": round(t, 3), "end": round(t + dur, 3)})
    t += dur


def fx(fn_out, at, gain=1.0):
    place(sfx, fn_out, at, gain)


# 1 HOOK
say(0, 0.0, "hook1", "In this town, every grandma knits.")
say(1, 0.15, "hook2", "Except me.")
# 2 HUSS x3 (each = a barbell rep)
for i, k in enumerate((2, 3, 4)):
    say(k, 0.22 if i else 0.25, f"huss{i+1}", ["Huss...", "huss...", "HUSS."][i])
    fx(sfx_clank(), TL[-1]["t"] + 0.02, 0.6)
# 3 knitting town
mark("cut_knit", 0.25); fx(sfx_whoosh(), TL[-1]["t"] - 0.15, 0.8)
say(5, 0.05, "scarves", "Scarves.")
say(6, 0.15, "sweaters", "Sweaters.")
say(7, 0.25, "hat1", "Even a tiny hat")
say(8, 0.02, "hat2", "for the mayor's cat.")
fx(sfx_boing(), TL[-1]["end"] - 0.1, 0.7)
# 4 teacup
mark("cut_tea", 0.3); fx(sfx_whoosh(), TL[-1]["t"] - 0.15, 0.8)
say(9, 0.05, "teacup", "Nobody here lifts anything heavier than a teacup.")
# 5 five AM training
mark("cut_night", 0.3); fx(sfx_whoosh(), TL[-1]["t"] - 0.15, 0.8)
say(10, 0.05, "butme", "But me?")
say(11, 0.3, "fiveam", "Five A.M.")
fx(sfx_alarm(), TL[-1]["t"] - 0.05, 0.9)
say(12, 0.2, "everyday", "Every single day.")
for i, k in enumerate((2, 3, 4)):
    say(k, 0.28 if i else 0.3, f"mhuss{i+1}", ["Huss...", "huss...", "HUSS."][i])
    fx(sfx_clank(), TL[-1]["t"] + 0.02, 0.6)
# 6 pickle jar reveal
mark("cut_fest", 0.35); fx(sfx_whoosh(), TL[-1]["t"] - 0.15, 0.8)
say(13, 0.05, "onceayear", "Because once a year, this town faces...")
say(14, 0.35, "picklejar", "the Pickle Jar.")
fx(sfx_sting(), TL[-1]["t"] - 0.05, 0.9)
mark("sting_hold", 0.0, 1.0)
# 7 attempts
say(15, 0.0, "mayor", "The mayor tried.")
say(16, 0.25, "firemen", "The firemen tried.")
say(17, 0.25, "steve", "Even Big Steve tried.")
say(0, 0.1, "steve_line", "NNNGH! It's... STUCK!", who="s")
# 8 climax
say(18, 0.45, "then", "Then...")
say(19, 0.25, "steppedup", "I stepped up.")
mark("twist", 0.15, 1.05); fx(sfx_strain(), TL[-1]["t"], 1.0)
mark("pop", 0.0, 1.25)
fx(sfx_pop(), TL[-1]["t"], 1.0); fx(sfx_ding(), TL[-1]["t"] + 0.08, 0.5); fx(sfx_horn(), TL[-1]["t"] + 0.2, 0.8)
# 9 new town
say(20, 0.0, "nowlifts", "Now in this town, every grandma lifts.")
crowd_at = t + 0.2
for i, k in enumerate((2, 3, 4)):
    say(k, 0.2, f"chuss{i+1}", ["Huss...", "huss...", "HUSS."][i])
    # layer a chorus of grannies on top (pitch-shifted copies)
    for r, off, g in [(1.09, 0.02, .55), (0.93, 0.035, .5), (1.17, 0.05, .4), (1.03, 0.015, .45)]:
        x = nseg[k]
        idx = np.arange(0, len(x) - 1, r)
        y = np.interp(idx, np.arange(len(x)), x).astype(np.float32)
        place(voice, y, TL[-1]["t"] + off - PRE / TEMPO, g)
    fx(sfx_clank(), TL[-1]["t"] + 0.02, 0.8)
# 10 twist ending
mark("cut_steve", 0.35); fx(sfx_whoosh(), TL[-1]["t"] - 0.15, 0.8)
say(21, 0.05, "exceptsteve", "Except Big Steve.")
say(22, 0.2, "steveknits", "Big Steve knits now.")
say(1, 0.35, "cathat", "I made the cat a hat.", who="s")
mark("endcard", 0.3, 2.2)
TOTAL = round(t + 0.1, 3)

# ---------------------------------------------------------------- music bed (90 BPM lo-fi bounce)
def music(total):
    bpm = 92; beat = 60 / bpm
    n = int(total * SR); out = np.zeros(n)
    tt = np.arange(n) / SR

    def add(x, at, g=1):
        s = int(at * SR)
        if s < n:
            out[s:s + len(x)] += g * x[: n - s]

    kn = int(.35 * SR); kt = np.arange(kn) / SR
    kick = np.sin(2 * np.pi * (45 + 90 * np.exp(-kt / .03)) * kt) * np.exp(-kt / .12)
    sn = int(.2 * SR)
    snare = (rng.normal(0, 1, sn) * .6 + np.sin(2 * np.pi * 190 * np.arange(sn) / SR)) * env_exp(sn, .05)
    hn = int(.05 * SR)
    hat = np.diff(rng.normal(0, 1, hn + 1)) * env_exp(hn, .012) * .35
    chords = [[57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65], [52, 55, 59, 62]]  # Am7 Fmaj7 G7 Em7
    bass = [45, 41, 43, 40]
    bars = int(total / (4 * beat)) + 1
    mid = lambda m: 440 * 2 ** ((m - 69) / 12)
    for b in range(bars):
        t0 = b * 4 * beat
        c = chords[b % 4]
        cn = int(4 * beat * SR); ct = np.arange(cn) / SR
        pad = sum(np.sin(2 * np.pi * mid(m) * ct) + .3 * np.sin(4 * np.pi * mid(m) * ct) for m in c)
        pad *= (np.minimum(1, ct / .05) * np.exp(-ct / 1.6)) * .05
        add(pad, t0)
        bn = int(1.5 * beat * SR); bt = np.arange(bn) / SR
        bl = np.sin(2 * np.pi * mid(bass[b % 4]) * bt) * np.minimum(1, bt / .01) * np.exp(-bt / .5) * .3
        add(bl, t0); add(bl * .7, t0 + 2.5 * beat)
        for q in range(4):
            if q in (0, 2): add(kick, t0 + q * beat, .55)
            if q == 2: add(kick, t0 + 2.75 * beat, .3)
            if q in (1, 3): add(snare, t0 + q * beat, .22)
            for h in range(2): add(hat, t0 + q * beat + h * beat / 2, .5 if h else .3)
    return out


mus = music(TOTAL)
ev = {e["id"]: e for e in TL}
g = np.ones_like(mus)
# duck: drop music at the "Then..." pause, back with a bang on the POP
a = int((ev["then"]["t"] - 0.2) * SR); b = int(ev["pop"]["t"] * SR)
g[a:b] = 0.0
g[a - int(.3 * SR):a] = np.linspace(1, 0, int(.3 * SR))
# soft under the sting
a = int(ev["picklejar"]["t"] * SR); b = int(ev["mayor"]["t"] * SR)
g[a:b] = 0.25
mus *= g

N = int(TOTAL * SR)
voice = voice[:N]; sfx = sfx[:N]
voice /= (np.abs(voice).max() + 1e-9) / 0.9
mix = voice + 0.55 * sfx + 0.33 * mus[:N]
mix /= np.abs(mix).max() / 0.95
raw = os.path.join(A, "mix_raw.wav")
import wave
with wave.open(raw, "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.0:LRA=11",
                       "-ar", "44100", "-ac", "2", os.path.join(A, "mix.wav")])
json.dump({"total": TOTAL, "events": TL}, open(os.path.join(HERE, "timeline.json"), "w"), indent=1)
for e in TL:
    print(f'{e["t"]:6.2f} {e["end"]:6.2f}  {e["id"]:12s} {e.get("text","")}')
print("TOTAL", TOTAL)
