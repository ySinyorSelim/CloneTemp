#!/usr/bin/env python3
"""
Background music for the vertical list videos, synthesised from scratch so the
channel owns it outright (nothing sampled, nothing for Content ID to match).

The beat is locked to the video timeline: one bar per list item, so every item
change lands on a downbeat with an impact; the hook builds up with a riser and
the closing question drops the drums for a held chord.

    python3 scripts/short-music.py --hook 2.4 --slot 2.0 --count 8 --outro 3.4 --seed 21 out.wav

`--seed` picks the key and chord progression so daily videos do not all sound the same.
Needs only numpy.
"""
import argparse
import wave

import numpy as np

SR = 44100
PROGRESSIONS = [
    # (semitones from the key's root, minor chord?) - all built on a minor key
    [(0, True), (8, False), (3, False), (10, False)],  # i  VI  III VII
    [(0, True), (5, True), (8, False), (10, False)],  # i  iv  VI  VII
    [(0, True), (10, False), (8, False), (10, False)],  # i  VII VI  VII
    [(0, True), (8, False), (5, True), (7, False)],  # i  VI  iv  V
]
KEYS = [57, 55, 52, 50, 53]  # A, G, E, D, F (MIDI root notes, octave 3)


def hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


def env(n, attack, decay):
    t = np.arange(n) / SR
    a = np.clip(t / max(attack, 1e-4), 0, 1)
    return a * np.exp(-t / decay)


def fft_filter(x, low=None, high=None):
    """Brick-ish band filter with soft edges, done in the frequency domain."""
    spec = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    mask = np.ones_like(f)
    if high:
        mask *= 1 / (1 + (f / high) ** 4)
    if low:
        mask *= 1 / (1 + (low / np.maximum(f, 1)) ** 4)
    return np.fft.irfft(spec * mask, len(x))


def saw(freq, n, detune=0.0, harmonics=24):
    t = np.arange(n) / SR
    out = np.zeros(n)
    for k in range(1, harmonics + 1):
        if freq * k > SR / 2.5:
            break
        out += np.sin(2 * np.pi * freq * (1 + detune) * k * t) / k
    return out * 0.6


class Mix:
    def __init__(self, seconds):
        self.n = int(seconds * SR)
        self.l = np.zeros(self.n)
        self.r = np.zeros(self.n)

    def add(self, at, sig, gain=1.0, pan=0.0):
        i = int(at * SR)
        if i >= self.n or i + len(sig) <= 0:
            return
        start = max(i, 0)
        sig = sig[start - i :]
        end = min(self.n, start + len(sig))
        sig = sig[: end - start] * gain
        self.l[start:end] += sig * np.sqrt((1 - pan) / 2) * 1.414
        self.r[start:end] += sig * np.sqrt((1 + pan) / 2) * 1.414


def kick():
    n = int(0.45 * SR)
    t = np.arange(n) / SR
    freq = 45 + 110 * np.exp(-t / 0.035)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    body = np.sin(phase) * np.exp(-t / 0.22)
    click = np.random.default_rng(1).standard_normal(n) * np.exp(-t / 0.004) * 0.3
    return np.tanh((body + click) * 1.6)


def clap(rng):
    n = int(0.3 * SR)
    noise = fft_filter(rng.standard_normal(n), low=900, high=6000)
    e = np.zeros(n)
    for off in (0.0, 0.011, 0.022):
        i = int(off * SR)
        e[i:] += env(n - i, 0.001, 0.012 if off < 0.02 else 0.11)
    return noise * e * 0.5


def hat(rng, open_=False):
    n = int((0.3 if open_ else 0.07) * SR)
    noise = fft_filter(rng.standard_normal(n), low=7000)
    return noise * env(n, 0.001, 0.09 if open_ else 0.018) * 0.35


def pluck(freq):
    n = int(0.4 * SR)
    sig = saw(freq, n, harmonics=12) + 0.5 * saw(freq, n, detune=0.004, harmonics=12)
    return fft_filter(sig * env(n, 0.002, 0.12), high=4200) * 0.5


def bass_note(freq, length):
    n = int(length * SR)
    sig = saw(freq, n, harmonics=10) + 0.4 * np.sin(2 * np.pi * freq / 2 * np.arange(n) / SR)
    e = np.minimum(1, np.arange(n) / (0.005 * SR)) * np.minimum(1, (n - np.arange(n)) / (0.02 * SR))
    return fft_filter(sig * e, high=700) * 0.55


def pad(freqs, length):
    n = int(length * SR)
    sig = sum(saw(f, n, d, 16) for f in freqs for d in (-0.004, 0.004))
    t = np.arange(n) / SR
    e = np.clip(t / 0.4, 0, 1) * np.clip((length - t) / 0.8, 0, 1)
    return fft_filter(sig * e, high=2200) * 0.12


def riser(rng, length):
    """Noise that rises in volume and brightness."""
    n = int(length * SR)
    out = np.zeros(n)
    steps = 12
    for s in range(steps):
        a, b = s * n // steps, (s + 1) * n // steps
        seg = rng.standard_normal(b - a + 2048)
        cut = 800 * (12000 / 800) ** (s / (steps - 1))
        out[a:b] = fft_filter(seg, low=cut * 0.3, high=cut)[1024 : 1024 + b - a]
    return out * np.linspace(0, 1, n) ** 2 * 0.35


def impact(rng):
    n = int(1.2 * SR)
    t = np.arange(n) / SR
    boom = np.sin(2 * np.pi * (38 + 50 * np.exp(-t / 0.06)) * t) * np.exp(-t / 0.5)
    noise = fft_filter(rng.standard_normal(n), high=5000) * np.exp(-t / 0.15) * 0.4
    return np.tanh((boom + noise) * 1.3) * 0.8


def whoosh(rng, length=0.35):
    n = int(length * SR)
    noise = fft_filter(rng.standard_normal(n), low=1500, high=9000)
    return noise * np.sin(np.pi * np.arange(n) / n) ** 2 * 0.18


def build(hook, slot, count, outro, seed):
    rng = np.random.default_rng(seed)
    key = KEYS[seed % len(KEYS)]
    prog = PROGRESSIONS[(seed // len(KEYS)) % len(PROGRESSIONS)]
    beat = slot / 4
    total = hook + count * slot + outro
    mix = Mix(total + 0.5)
    k = kick()

    def chord(bar):
        root, minor = prog[bar % len(prog)]
        r = key + root
        return [r, r + (3 if minor else 4), r + 7]

    # Hook: soft pad, pulse on the beat, riser into the first item.
    mix.add(0, pad([hz(n + 12) for n in chord(0)], hook + 0.3), 0.9)
    for i in range(int(hook / beat)):
        at = hook - (i + 1) * beat
        mix.add(at, k, 0.45)
    mix.add(max(0, hook - 1.6), riser(rng, 1.6), 1.0)

    # Items: one bar each.
    list_end = hook + count * slot
    for bar in range(count):
        t0 = hook + bar * slot
        intensity = bar / max(1, count - 1)
        notes = chord(bar)
        mix.add(t0, impact(rng) if bar == 0 else whoosh(rng), 0.9 if bar == 0 else 1.0, 0)
        for b in range(4):
            mix.add(t0 + b * beat, k, 0.9)
            if b in (1, 3):
                mix.add(t0 + b * beat, clap(rng), 0.8)
        for s in range(8):
            open_ = s % 2 == 1 and intensity > 0.6
            mix.add(t0 + s * beat / 2 + beat / 2 * (s % 2) * 0, hat(rng, open_), 0.6 if s % 2 else 0.35, 0.3)
        if intensity > 0.3:
            for s in range(16):
                if s % 2:
                    mix.add(t0 + s * beat / 4, hat(rng), 0.25, -0.3)
        # Off-beat bass with a little sidechain feel (kick on the beat, bass between).
        for s in range(8):
            if s % 2:
                mix.add(t0 + s * beat / 2, bass_note(hz(notes[0] - 12), beat / 2 * 0.9), 1.0)
        # Arpeggio with a dotted echo.
        pattern = [0, 1, 2, 1, 2, 0, 2, 1]
        for s, idx in enumerate(pattern):
            f = hz(notes[idx] + 12 + (12 if intensity > 0.7 and s % 4 == 3 else 0))
            p = pluck(f)
            at = t0 + s * beat / 2
            mix.add(at, p, 0.55, -0.2 if s % 2 else 0.2)
            mix.add(at + beat * 0.75, p, 0.22, 0.4 if s % 2 else -0.4)
        mix.add(t0, pad([hz(n + 12) for n in notes], slot), 0.5)
    # Build into the question.
    mix.add(list_end - 1.0, riser(rng, 1.0), 0.7)

    # Outro: drums out, held chord, one impact.
    mix.add(list_end, impact(rng), 0.8)
    end_chord = [hz(n + 12) for n in chord(0)] + [hz(key + 24)]
    mix.add(list_end, pad(end_chord, outro + 0.4), 1.4)
    for s, idx in enumerate([0, 1, 2, 3, 2, 1]):
        mix.add(list_end + 0.2 + s * beat, pluck(end_chord[idx] * 2), 0.35 * (1 - s / 7))

    out = np.stack([mix.l, mix.r], axis=1)[: int(total * SR)]
    fade = int(0.6 * SR)
    out[-fade:] *= np.linspace(1, 0, fade)[:, None]
    out = np.tanh(out / (np.max(np.abs(out)) + 1e-9) * 1.0) * 0.9
    return out


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--hook", type=float, required=True)
    p.add_argument("--slot", type=float, required=True)
    p.add_argument("--count", type=int, required=True)
    p.add_argument("--outro", type=float, required=True)
    p.add_argument("--seed", type=int, default=0)
    p.add_argument("out")
    a = p.parse_args()
    audio = build(a.hook, a.slot, a.count, a.outro, a.seed)
    pcm = (np.clip(audio, -1, 1) * 32767).astype("<i2")
    with wave.open(a.out, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


if __name__ == "__main__":
    main()
