"""Synthesizes the reel's soundtrack: a bouncy marimba + ukulele loop and cartoon sound effects.
Usage: python3 soundtrack.py sfx.json out.wav
sfx.json is written by render.js and holds the video's duration and the sound-cue times."""
import json, sys, wave
import numpy as np

SR = 44100
rs = np.random.default_rng(3)
cues = json.load(open(sys.argv[1]))
DUR = cues["duration"]
N = int(SR * (DUR + 0.5))
music = np.zeros(N)
fx = np.zeros(N)


def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def add(buf, sig, t, gain=1.0):
    i = int(t * SR)
    if i >= len(buf):
        return
    sig = sig[: len(buf) - i]
    buf[i : i + len(sig)] += sig * gain


def env(n, a=0.004, d=6.0):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t * d)


def marimba(f, dur=0.7):
    n = int(SR * dur); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * t) * env(n, 0.003, 7) + 0.35 * np.sin(2 * np.pi * f * 4 * t) * env(n, 0.002, 30)
            + 0.12 * np.sin(2 * np.pi * f * 10 * t) * env(n, 0.001, 70))


def pluck(f, dur=0.9, bright=0.5):
    """Karplus-Strong string, vectorised per period: sounds like a little ukulele."""
    n = int(SR * dur); P = max(2, int(SR / f))
    y = np.zeros(n + P + 1)
    y[: P] = rs.uniform(-1, 1, P) * bright + rs.uniform(-1, 1, P) * (1 - bright) * 0.3
    k = P
    while k < n:
        end = min(k + P, n)
        idx = np.arange(k, end)
        y[idx] = 0.996 * 0.5 * (y[idx - P] + y[idx - P - 1 if k > P else idx - P])
        k = end
    out = y[:n]
    return out * np.minimum(1, np.arange(n) / (SR * 0.002))


def noise_band(n, lo, hi):
    x = rs.standard_normal(n)
    X = np.fft.rfft(x); fr = np.fft.rfftfreq(n, 1 / SR)
    X[(fr < lo) | (fr > hi)] = 0
    y = np.fft.irfft(X, n)
    return y / (np.abs(y).max() + 1e-9)


# ------------------------- music -------------------------
BPM = 120; BEAT = 60 / BPM; E8 = BEAT / 2; BAR = BEAT * 4
CHORDS = [[60, 64, 67], [55, 59, 62, 67], [57, 60, 64], [53, 57, 60, 65]]  # C G Am F
BASS = [36, 43, 45, 41]
R = None
MEL = [
    [76, R, 79, 76, R, 72, 74, 76], [74, R, 79, 74, R, 71, 74, R],
    [72, R, 76, 81, R, 79, 76, R], [77, R, 81, 79, 77, R, 76, 74],
    [79, R, 76, 79, 81, 79, 76, R], [74, 76, 79, R, 74, R, 71, R],
    [72, 76, 81, R, 79, 76, 72, R], [77, R, 74, 77, R, 79, R, R],
]
nbars = int(DUR / BAR) + 1
for b in range(nbars):
    t0 = b * BAR
    ch = CHORDS[b % 4]
    # bass on 1 and 3 (+ a pickup)
    for bt, m in [(0, BASS[b % 4]), (2, BASS[b % 4]), (3.5, BASS[b % 4] + 7)]:
        n = int(SR * 0.45); t = np.arange(n) / SR; f = mtof(m)
        add(music, (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * env(n, 0.005, 5), t0 + bt * BEAT, 0.42)
    # ukulele strums on the off-beats
    for bt in [1, 3, 1.5 if b % 2 else 2.5]:
        for k, m in enumerate(ch):
            add(music, pluck(mtof(m + 12), 0.7), t0 + bt * BEAT + k * 0.012, 0.13)
    # marimba melody (sits out during the intro bar and the outro)
    if 1 <= b and t0 < DUR - 3.5:
        for i, m in enumerate(MEL[(b - 1) % 8]):
            if m is not None:
                add(music, marimba(mtof(m)), t0 + i * E8, 0.30)
    # light percussion: soft kick, finger snap, shaker
    for bt in [0, 2]:
        n = int(SR * 0.25); t = np.arange(n) / SR
        add(music, np.sin(2 * np.pi * np.cumsum(50 + 90 * np.exp(-t * 30)) / SR) * env(n, 0.002, 18), t0 + bt * BEAT, 0.5)
    for bt in [1, 3]:
        n = int(SR * 0.12)
        add(music, noise_band(n, 1500, 6000) * env(n, 0.001, 40), t0 + bt * BEAT, 0.16)
    for i in range(8):
        n = int(SR * 0.05)
        add(music, noise_band(n, 6000, 14000) * env(n, 0.001, 70), t0 + i * E8, 0.05 if i % 2 else 0.03)

# final chord to land the ending
for k, m in enumerate([48, 60, 64, 67, 72]):
    add(music, marimba(mtof(m), 2.0) if m > 50 else pluck(mtof(m), 2.0), DUR - 1.1 + k * 0.02, 0.28)

# fade in / out
t = np.arange(N) / SR
music *= np.clip(t / 0.25, 0, 1) * np.clip((DUR + 0.3 - t) / 1.2, 0, 1)

# ------------------------- sound effects -------------------------
def sweep(f0, f1, dur, d=8, shape='sine', curve=1.0):
    n = int(SR * dur); tt = np.arange(n) / SR
    f = f0 + (f1 - f0) * (tt / dur) ** curve
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) if shape == 'sine' else np.sign(np.sin(ph)) * 0.4 + np.sin(ph) * 0.6
    return s * env(n, 0.003, d)


def sfx(kind):
    if kind == 'pop':
        return sweep(380, 1100, 0.09, 30) * 0.9
    if kind == 'tick':
        return sweep(1400, 1800, 0.05, 50) * 0.4
    if kind == 'whoosh':
        n = int(SR * 0.6); tt = np.arange(n) / SR
        y = noise_band(n, 300, 3500) * np.sin(np.pi * np.clip(tt / 0.6, 0, 1)) ** 2
        return y * 0.55
    if kind == 'boing':
        n = int(SR * 0.45); tt = np.arange(n) / SR
        f = 180 + 420 * (tt / 0.45) ** 0.6 + 25 * np.sin(2 * np.pi * 14 * tt)
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.004, 6) * 0.7
    if kind == 'chomp':
        out = np.zeros(int(SR * 0.3))
        for k, off in enumerate([0, 0.11]):
            n = int(SR * 0.09)
            hit = noise_band(n, 200, 2500) * env(n, 0.001, 35) + sweep(220, 90, 0.09, 30) * 0.8
            i = int(off * SR); out[i : i + n] += hit * (1 if k == 0 else 0.8)
        return out * 0.9
    if kind == 'twinkle':
        out = np.zeros(int(SR * 0.9))
        for k, m in enumerate([84, 88, 91, 96]):
            s = marimba(mtof(m), 0.6); i = int(k * 0.06 * SR); out[i : i + len(s)] += s
        return out * 0.32
    if kind == 'flutter':
        n = int(SR * 1.4); tt = np.arange(n) / SR
        y = noise_band(n, 400, 2500) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 9 * tt)))
        return y * np.sin(np.pi * tt / 1.4) * 0.22
    if kind == 'woo':
        return sweep(500, 1300, 0.55, 3, curve=1.4) * 0.35
    if kind == 'land':
        return sweep(260, 120, 0.12, 25) * 0.6
    if kind == 'bloop':
        out = np.zeros(int(SR * 0.4))
        for k in range(3):
            s = sweep(500 + k * 180, 1300 + k * 200, 0.07, 35); i = int(k * 0.1 * SR); out[i : i + len(s)] += s
        return out * 0.45
    if kind == 'rise':
        n = int(SR * 1.6); tt = np.arange(n) / SR
        f = 300 + 700 * (tt / 1.6) ** 1.3
        s = np.sin(2 * np.pi * np.cumsum(f) / SR) * (1 + 0.3 * np.sin(2 * np.pi * 6 * tt))
        return s * np.sin(np.pi * tt / 1.6) * 0.25
    if kind == 'iris':
        return sweep(900, 200, 0.6, 3) * 0.35
    raise ValueError(kind)


for c in cues["sfx"]:
    add(fx, sfx(c["type"]), c["t"])

mixed = music * 0.75 + fx * 0.8
mixed = np.tanh(mixed * 1.1) / np.tanh(1.1)          # gentle soft-clip glue
mixed = mixed[: int(SR * DUR)]
mixed *= 0.89 / np.abs(mixed).max()
# a touch of stereo width: tiny delay on the right channel for the music bed
right = mixed.copy(); right[30:] = 0.85 * mixed[30:] + 0.15 * mixed[:-30]
st = np.stack([mixed, right], axis=1)
with wave.open(sys.argv[2], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((st * 32767).astype('<i2').tobytes())
print('wrote', sys.argv[2], f'{DUR:.2f}s')
