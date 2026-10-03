"""Soundtrack: synthesised music, sound effects from the film's cues, voice.

    python mix.py ru|en

Writes three stems to build/<lang>/ (music.wav, sfx.wav, voice.wav), 48 kHz
stereo 16-bit. encode.py does the voice processing and the final loudness.

Everything is made here from oscillators and noise - no samples, nothing
licensed. The music is a bright 120 BPM house-pop loop on D-A-Bm-G. While the
picture is frozen it freezes too: drums drop out and the chords go under a
low-pass, then everything comes back with the "let go".
"""
import json
import sys
import wave
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
SR = 48000
LANG = sys.argv[1] if len(sys.argv) > 1 else 'ru'
OUT = HERE / 'build' / LANG
TL = json.loads((OUT / 'timeline.json').read_text(encoding='utf-8'))
CUES = json.loads((OUT / 'sfx.json').read_text(encoding='utf-8'))
DUR = TL['duration']
N = int(DUR * SR)
rng = np.random.default_rng(7)

BPM = 120.0
BEAT = 60.0 / BPM
BAR = BEAT * 4


def t_axis(sec):
    return np.arange(int(sec * SR)) / SR


def onepole_lp(x, cutoff):
    """One-pole low-pass; cutoff may be a scalar or a per-sample array."""
    a = np.exp(-2 * np.pi * np.asarray(cutoff, dtype=np.float64) / SR)
    a = np.broadcast_to(a, x.shape)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc = (1 - a[i]) * x[i] + a[i] * acc
        y[i] = acc
    return y


def lp_fast(x, cutoff):
    """Constant-cutoff low-pass via FFT (brick-ish, smooth roll-off)."""
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / np.sqrt(1 + (f / cutoff) ** 4)
    return np.fft.irfft(X, len(x))


def hp_fast(x, cutoff):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / np.sqrt(1 + (cutoff / np.maximum(f, 1e-3)) ** 4)
    return np.fft.irfft(X, len(x))


def add(buf, sig, at, gain=1.0, pan=0.0):
    i = int(round(at * SR))
    if i >= len(buf) or i + len(sig) <= 0:
        return
    if i < 0:
        sig, i = sig[-i:], 0
    sig = sig[:len(buf) - i]
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    buf[i:i + len(sig), 0] += sig * gain * l * 1.414
    buf[i:i + len(sig), 1] += sig * gain * r * 1.414


def reverb(sig, seconds=0.9, mix=0.22, seed=3):
    r = np.random.default_rng(seed)
    n = int(seconds * SR)
    tt = np.arange(n) / SR
    ir_l = r.standard_normal(n) * np.exp(-tt * 6.5)
    ir_r = r.standard_normal(n) * np.exp(-tt * 6.5)
    ir_l[0] = ir_r[0] = 0
    out = np.zeros((len(sig) + n, 2))
    m = len(sig) + n
    size = 1 << (m - 1).bit_length()
    for ch, ir in enumerate((ir_l, ir_r)):
        wet = np.fft.irfft(np.fft.rfft(sig[:, ch], size) * np.fft.rfft(ir / np.sqrt((ir ** 2).sum()), size), size)[:m]
        out[:, ch] = wet * mix
    out[:len(sig)] += sig
    return out[:len(sig)]


NOTE = {'D': 62, 'E': 64, 'F#': 66, 'G': 67, 'A': 69, 'B': 71, 'C#': 73}


def hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


# ------------------------------------------------------------------ music
def kick():
    tt = t_axis(.42)
    f = 46 + 95 * np.exp(-tt * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * np.exp(-tt * 7.5)
    s[:120] += rng.standard_normal(120) * np.linspace(.5, 0, 120)
    return np.tanh(s * 1.6) * .9


def clap():
    tt = t_axis(.35)
    noise = rng.standard_normal(len(tt))
    band = hp_fast(lp_fast(noise, 2600), 900)
    env = np.zeros_like(tt)
    for k, d in enumerate((0, .011, .022)):
        env += np.where(tt >= d, np.exp(-(tt - d) * 85), 0) * (1 if k == 2 else .7)
    env += np.exp(-tt * 14) * .25
    return band * env * .55


def hat(open_=False):
    tt = t_axis(.22 if open_ else .06)
    noise = hp_fast(rng.standard_normal(len(tt)), 7000)
    return noise * np.exp(-tt * (18 if open_ else 70)) * (.22 if open_ else .14)


def pluck(freqs, length=.45, bright=1.0):
    tt = t_axis(length)
    s = np.zeros_like(tt)
    for f in freqs:
        for det in (-0.06, 0.06):
            ph = 2 * np.pi * f * (1 + det / 100) * tt
            s += (2 * (ph / (2 * np.pi) % 1) - 1) * .5 + np.sin(ph) * .5
    cutoff = 900 + 3800 * bright * np.exp(-tt * 9)
    s = onepole_lp(s / len(freqs), cutoff)
    return s * np.exp(-tt * 6.5) * .5


def bass_note(f, length):
    tt = t_axis(length)
    ph = 2 * np.pi * f * tt
    s = (2 * (ph / (2 * np.pi) % 1) - 1) * .6 + np.sin(ph) * .8
    s = lp_fast(s, 520)
    env = np.minimum(1, tt / .005) * np.exp(-tt * 3.5)
    return s * env * .55


def bell(f, length=1.2):
    tt = t_axis(length)
    s = np.sin(2 * np.pi * f * tt + 1.2 * np.exp(-tt * 4) * np.sin(2 * np.pi * f * 3.5 * tt))
    return s * np.exp(-tt * 4.2) * .22


PROG = [('D', ['D', 'F#', 'A']), ('A', ['C#', 'E', 'A']), ('B', ['B', 'D', 'F#']), ('G', ['G', 'B', 'D'])]
MELODY = [(0, 'A', 1), (1, 'F#', 1), (2, 'E', 1), (3.5, 'D', 1), (4, 'E', 1), (5, 'F#', 1), (6, 'A', 1), (7, 'B', 1)]

drums = np.zeros((N + SR, 2))
tonal = np.zeros((N + SR, 2))
K, CL, HC, HO = kick(), clap(), hat(), hat(True)
end_hit = DUR - 2.2
nbeats = int(end_hit / BEAT) + 1
for b in range(nbeats):
    t0 = b * BEAT
    if t0 >= end_hit - .01:
        break
    add(drums, K, t0, 1.0)
    if b % 2 == 1:
        add(drums, CL, t0, .9, .1)
    add(drums, HO, t0 + BEAT / 2, .9, .25)
    add(drums, HC, t0 + BEAT / 4, .7, -.3)
    add(drums, HC, t0 + 3 * BEAT / 4, .55, -.3)
nbars = int(np.ceil(end_hit / BAR))
for bar in range(nbars):
    root, triad = PROG[bar % 4]
    t0 = bar * BAR
    freqs = [hz(NOTE[n] if NOTE[n] >= 66 else NOTE[n] + 12) for n in triad]
    for e in range(8):
        at = t0 + e * BEAT / 2
        if at >= end_hit:
            break
        if e % 2 == 1 or e == 0:
            add(tonal, pluck(freqs, .4, .8 if e % 2 else 1.0), at, .55 if e % 2 else .35, -.15 + .3 * (e % 4 == 3))
        add(tonal, bass_note(hz(NOTE[root] - 24), BEAT / 2 * .9), at, .9)
    if bar % 2 == 1:
        for beat, name, _ in MELODY[:4] if (bar // 2) % 2 == 0 else MELODY[4:]:
            at = t0 - BAR + beat * BEAT / 2 + BAR
            if at < end_hit:
                add(tonal, bell(hz(NOTE[name] + 12)), at, .55, .2)
# Final hit on the end card.
final = sum(pluck([hz(NOTE[n] + 12) for n in ('D', 'F#', 'A')], 2.4, 1.0) for _ in range(1)) * 1.4
add(tonal, final, end_hit, .9)
add(tonal, bell(hz(NOTE['D'] + 24), 2.2), end_hit, .8)
add(drums, K, end_hit, 1.0)
tonal = reverb(tonal, .8, .18, 5)
drums = drums[:N]
tonal = tonal[:N]

# Sidechain pump: everything tonal ducks a little on each kick.
tt = np.arange(N) / SR
phase = (tt % BEAT) / BEAT
pump = 1 - .38 * np.exp(-phase * 9)
pump[tt >= end_hit] = 1
tonal *= pump[:, None]

# The freeze: drums out, chords under a low-pass, while the frame is held.
sc = {s['id']: s for s in TL['scenes']}
freeze_at = sc['freeze']['chunks'][1]['start']
resume_at = sc['resume']['chunks'][0]['start'] + .25
hold = np.clip((tt - freeze_at) / .08, 0, 1) * np.clip((resume_at - tt) / .12, 0, 1)
drums *= (1 - .85 * hold)[:, None]
muffled = np.stack([onepole_lp(tonal[:, c].copy(), 650) for c in range(2)], axis=1)
tonal = tonal * (1 - hold)[:, None] + muffled * hold[:, None] * 1.3
music = drums * .9 + tonal

# Duck under the voice.
voice = np.load(OUT / 'voice.npy')[:N]
voice = np.pad(voice, (0, max(0, N - len(voice))))
env = np.abs(voice)
win = int(.03 * SR)
env = np.convolve(env, np.ones(win) / win, mode='same')
env = env / (env.max() + 1e-9)
gate = (env > .04).astype(np.float64)
# Attack 40 ms, release 280 ms.
smooth = np.empty_like(gate)
acc = 0.0
att, rel = np.exp(-1 / (.04 * SR)), np.exp(-1 / (.28 * SR))
for i in range(N):
    g = gate[i]
    acc = (att if g > acc else rel) * acc + (1 - (att if g > acc else rel)) * g
    smooth[i] = acc
music *= (1 - .5 * smooth)[:, None]
music *= .42 / (np.abs(music).max() + 1e-9)


# ------------------------------------------------------------------ effects
def fx(kind):
    if kind == 'pop':
        tt = t_axis(.12)
        f = 520 + 900 * (1 - np.exp(-tt * 40))
        s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 34)
        s[:60] += rng.standard_normal(60) * .3
        return s * .7
    if kind == 'tap':
        tt = t_axis(.05)
        return (rng.standard_normal(len(tt)) * np.exp(-tt * 380) * .6 + np.sin(2 * np.pi * 1700 * tt) * np.exp(-tt * 140)) * .6
    if kind == 'tick':
        tt = t_axis(.05)
        return np.sin(2 * np.pi * 2300 * tt) * np.exp(-tt * 110) * .4
    if kind in ('whoosh', 'swipe'):
        length = .42 if kind == 'whoosh' else .24
        tt = t_axis(length)
        noise = rng.standard_normal(len(tt))
        cutoff = 300 + 5200 * np.sin(np.pi * tt / length) ** 2
        s = onepole_lp(noise, cutoff)
        s = s - onepole_lp(s, 200)
        return s * np.sin(np.pi * tt / length) ** 1.5 * (.55 if kind == 'whoosh' else .45)
    if kind == 'freeze':
        tt = t_axis(.3)
        s = np.zeros_like(tt)
        for d in (0, .055):
            m = tt >= d
            s[m] += hp_fast(rng.standard_normal(m.sum()), 2500) * np.exp(-(tt[m] - d) * 160) * .9
        s += np.sin(2 * np.pi * 90 * tt) * np.exp(-tt * 22) * .6
        return s * .7
    if kind == 'ding':
        tt = t_axis(1.4)
        s = np.zeros_like(tt)
        for f0, d in ((hz(NOTE['E'] + 24), 0), (hz(NOTE['A'] + 24), .09)):
            m = tt >= d
            x = tt[m] - d
            for k, a in ((1, 1), (2.0, .35), (3.01, .2), (4.2, .12)):
                s[m] += np.sin(2 * np.pi * f0 * k * x) * a * np.exp(-x * (3 + k * 1.5))
        return s * .28
    if kind == 'sparkle':
        tt = t_axis(.5)
        s = np.zeros_like(tt)
        r = np.random.default_rng(11)
        for _ in range(7):
            d = r.uniform(0, .3)
            f0 = r.uniform(2400, 4200)
            m = tt >= d
            x = tt[m] - d
            s[m] += np.sin(2 * np.pi * f0 * x) * np.exp(-x * 45)
        return s * .16
    if kind == 'buzz':
        tt = t_axis(.32)
        f = np.where(tt < .15, 330, 250)
        s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .5
        s = lp_fast(s, 1400) * np.exp(-((tt % .16) * 9)) * (tt < .3)
        return s * .32
    if kind == 'rewind':
        tt = t_axis(.5)
        s = np.zeros_like(tt)
        for k in range(6):
            d = k * .07
            m = (tt >= d) & (tt < d + .07)
            x = tt[m] - d
            f = 1600 - 9000 * x
            s[m] += np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 20)
        s += onepole_lp(rng.standard_normal(len(tt)), 3000) * .15 * np.sin(np.pi * tt / .5)
        return s * .35
    if kind == 'end':
        tt = t_axis(.6)
        f = 60 + 60 * np.exp(-tt * 12)
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 5) * .6
    raise ValueError(kind)


fxbus = np.zeros((N + SR, 2))
for i, c in enumerate(CUES):
    pan = {'swipe': .25, 'whoosh': -.2, 'tap': -.35, 'sparkle': .3}.get(c['type'], 0.0)
    add(fxbus, fx(c['type']), c['t'], c['gain'], pan)
fxbus = reverb(fxbus[:N], .5, .12, 9)


def write(name, data):
    data = np.asarray(data)
    if data.ndim == 1:
        data = np.stack([data, data], axis=1)
    pcm = np.clip(data, -1, 1)
    with wave.open(str(OUT / name), 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((pcm * 32767).astype('<i2').tobytes())


fxbus *= .55 / (np.abs(fxbus).max() + 1e-9)
voice_st = voice * (.9 / (np.abs(voice).max() + 1e-9))
write('music.wav', music)
write('sfx.wav', fxbus)
write('voice.wav', voice_st)
print(LANG, 'stems written', round(DUR, 2), 's,', len(CUES), 'cues')
