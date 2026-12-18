#!/usr/bin/env python3
"""Trilha de suspense sintetizada (de graça, sem ElevenLabs) para os Domingos de Causo.
Pedido do usuário (6/12/2026): música de fundo de suspense/terror no #012.

Camadas (Ré menor harmônico): drone grave (ré + lá), cordas em acordes lentos (Dm · B♭ · Gm · A),
trêmolo de cordas no meio, caixinha de música esparsa com eco, batida de coração grave na subida,
vento e um "boom" grave no fim. Tudo com reverb de sala grande.

Uso (dentro de remotion/):
  python3 tools/trilha_suspense.py --dur 91.2 --saida public/audio/v12_musica.mp3 [--lufs -34] [--semente 12]"""
import argparse, os, subprocess, tempfile
import numpy as np
import soundfile as sf
from scipy.signal import fftconvolve, butter, sosfilt

SR = 44100


def hz(m):  # MIDI -> Hz
    return 440.0 * 2 ** ((m - 69) / 12)


def env(n, a, r):
    e = np.ones(n)
    na, nr = int(a * SR), int(r * SR)
    if na: e[:na] = np.linspace(0, 1, na)
    if nr: e[-nr:] *= np.linspace(1, 0, nr)
    return e


def corda(f, dur, rng, det=0.004, harm=6):
    t = np.arange(int(dur * SR)) / SR
    out = np.zeros_like(t)
    for d in (-det, 0, det):  # coro de 3 vozes levemente desafinadas
        ph = rng.uniform(0, 2 * np.pi)
        vib = 0.0025 * np.sin(2 * np.pi * 5.2 * t + ph)
        for k in range(1, harm + 1):
            out += np.sin(2 * np.pi * f * (1 + d) * k * t * (1 + vib) + ph * k) / k ** 1.6
    return out / 6


def caixinha(f, dur=2.2):
    t = np.arange(int(dur * SR)) / SR
    s = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 9) + 0.2 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 14)
    return s * np.exp(-t * 2.6) * env(len(t), 0.003, 0.05)


def coracao(dur=0.5):
    t = np.arange(int(dur * SR)) / SR
    f = 55 * np.exp(-t * 6) + 38
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 11)


def main():
    p = argparse.ArgumentParser()
    p.add_argument('--dur', type=float, required=True)
    p.add_argument('--saida', required=True)
    p.add_argument('--lufs', type=float, default=-34)
    p.add_argument('--semente', type=int, default=12)
    a = p.parse_args()
    rng = np.random.default_rng(a.semente)
    D = a.dur
    N = int((D + 3) * SR)
    mix = np.zeros(N)
    t = np.arange(N) / SR

    def add(sig, at, g=1.0):
        i = int(at * SR)
        j = min(N, i + len(sig))
        if i < N: mix[i:j] += g * sig[:j - i]

    # curva de tensão: começa baixo, sobe até ~65% e relaxa no fim
    x = t / D
    tens = np.clip(0.35 + 0.65 * np.sin(np.clip(x / 0.7, 0, 1) * np.pi / 2), 0, 1) * np.where(x > 0.8, np.clip(1 - (x - 0.8) / 0.25, 0.45, 1), 1)

    # 1) drone grave ré + lá, respirando devagar
    dr = corda(hz(38), D + 3, rng, det=0.002, harm=8) + 0.6 * corda(hz(45), D + 3, rng, det=0.002, harm=6)
    dr *= (0.75 + 0.25 * np.sin(2 * np.pi * t / 11)) * env(N, 4, 3)
    sos = butter(2, 380, 'low', fs=SR, output='sos')
    mix += 0.55 * sosfilt(sos, dr)

    # 2) cordas: acordes de 8 s (Dm · B♭ · Gm · A)
    acordes = [[50, 53, 57], [46, 50, 53], [43, 50, 55], [45, 49, 52]]
    k, at = 0, 2.0
    while at < D - 2:
        dur = min(8.6, D + 1 - at)
        s = sum(corda(hz(m + 12), dur, rng) for m in acordes[k % 4])
        s *= env(len(s), 2.6, 2.6)
        add(s, at, 0.22)
        at += 8.0; k += 1

    # 3) trêmolo de cordas agudas na subida (25% a 72%)
    a0, a1 = 0.25 * D, 0.72 * D
    n = int((a1 - a0) * SR)
    tt = np.arange(n) / SR
    trem = (corda(hz(74), a1 - a0, rng, harm=4) + corda(hz(81), a1 - a0, rng, harm=4)) * (0.55 + 0.45 * np.sign(np.sin(2 * np.pi * 9 * tt)))
    trem *= env(n, 6, 5) * np.linspace(0.5, 1, n)
    add(sosfilt(butter(2, [400, 5000], 'band', fs=SR, output='sos'), trem), a0, 0.09)

    # 4) caixinha de música esparsa (ré menor harmônico)
    esc = [74, 77, 81, 73, 76, 79, 82, 86]
    at = 4.0
    while at < D - 4:
        if not (0.55 * D < at < 0.66 * D):  # silêncio num trecho do meio (respiro)
            add(caixinha(hz(int(rng.choice(esc)))), at, 0.10)
            if rng.random() < 0.4: add(caixinha(hz(int(rng.choice(esc)))), at + 0.45, 0.06)
        at += float(rng.choice([2.4, 3.2, 4.0]))

    # 5) batida de coração na subida (60 bpm), cada vez mais presente
    at = 0.3 * D
    while at < 0.74 * D:
        g = 0.35 + 0.65 * (at - 0.3 * D) / (0.44 * D)
        add(coracao(), at, 0.55 * g); add(coracao(), at + 0.28, 0.38 * g)
        at += 1.0

    # 6) vento
    vn = rng.standard_normal(N)
    vn = sosfilt(butter(2, [250, 1400], 'band', fs=SR, output='sos'), vn) * (0.5 + 0.5 * np.sin(2 * np.pi * t / 7.3 + 1)) ** 2
    mix += 0.05 * vn * env(N, 3, 3)

    # 7) boom grave no começo e perto do fim
    for bt in (0.4, D - 7.5):
        b = coracao(2.5) * 1.6
        add(sosfilt(butter(2, 120, 'low', fs=SR, output='sos'), b), bt, 0.9)

    mix *= 0.6 + 0.4 * tens

    # reverb de sala grande
    ir_n = int(3.2 * SR)
    ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR * 2.1)
    ir = sosfilt(butter(1, 3500, 'low', fs=SR, output='sos'), ir)
    ir /= np.sqrt(np.sum(ir ** 2))
    wetL = fftconvolve(mix, ir)[:N]
    wetR = fftconvolve(mix, np.roll(ir, 331))[:N]
    L, R = 0.65 * mix + 0.5 * wetL, 0.65 * mix + 0.5 * wetR
    st = np.stack([L, R], 1)[:int(D * SR)]
    st *= env(len(st), 1.5, 3.0)[:, None]
    st /= np.max(np.abs(st)) + 1e-9
    tmp = os.path.join(tempfile.mkdtemp(), 'trilha.wav')
    sf.write(tmp, st * 0.8, SR)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', f'loudnorm=I={a.lufs}:TP=-9:LRA=11,aresample=48000',
                    '-ar', '48000', '-b:a', '256k', a.saida], check=True)
    print('ok', a.saida)


if __name__ == '__main__':
    main()
