#!/usr/bin/env python3
"""Chamada pra seguir no MEIO do vídeo (dez/2026): o congelamento logo depois do gancho derrubava a retenção
(#010: 32% no 0:09 e #013: 34% no 0:08, contra 50–60% nos vídeos sem chamada). Este script reaproveita os áudios
já gerados no ElevenLabs (sem gastar crédito), cortando o "Antes de eu te contar…", que só faz sentido no começo.

Uso (dentro de remotion/):  python3 tools/chamada_meio.py
Gera public/audio/chamada_vNN_meio[_yt].wav e src/data/chamadas/vNN_meio[_yt].json.
SPEC: nome → lista de trechos (índice da 1ª palavra, índice depois da última), em palavras do json original."""
import json
import numpy as np
import soundfile as sf

SPEC = {
    'v07': [(5, None)], 'v07_yt': [(5, None)],          # "já segue o Bah, tu sabia? pra não perder o próximo!"
    'v09': [(0, 2), (3, 6)], 'v09_yt': [(0, 2), (3, 6)],  # "Segura aí! Aperta o seguir!"
    'v10': [(4, None)], 'v10_yt': [(4, None)],          # "segue o Bah, tu sabia? pra não perder as próximas histórias."
    'v11': [(2, None)], 'v11_yt': [(2, None)],          # "segue o Bah, tu sabia? pra não perder nenhum causo."
    'v12': [(3, None)], 'v12_yt': [(3, None)],          # "já segue o Bah, tu sabia? pra ouvir todos os domingos."
}
GAP = 0.12   # silêncio entre trechos emendados
FADE = 0.015


def cap(w: str) -> str:
    return w[:1].upper() + w[1:]


for nome, trechos in SPEC.items():
    d = json.load(open(f'src/data/chamadas/{nome}.json'))
    audio, sr = sf.read(f'public/audio/chamada_{nome}.wav')
    W, rms = d['words'], d['rms']
    out_a, out_w, out_r, t = [], [], [], 0.0
    for k, (i, j) in enumerate(trechos):
        ws = W[i:j]
        a0 = max(0.0, ws[0]['s'] - 0.04) if i == 0 or W[i - 1]['e'] <= ws[0]['s'] - 0.04 else ws[0]['s']
        a1 = min(len(audio) / sr, ws[-1]['e'] + 0.12) if j is None or j >= len(W) else min(ws[-1]['e'] + 0.06, W[j]['s'])
        seg = audio[int(a0 * sr):int(a1 * sr)].copy()
        nf = int(FADE * sr)
        seg[:nf] *= np.linspace(0, 1, nf)
        seg[-nf:] *= np.linspace(1, 0, nf)
        if k:
            out_a.append(np.zeros(int(GAP * sr)))
            out_r += [0.0] * round(GAP * 30)
            t += GAP
        out_a.append(seg)
        for x in ws:
            out_w.append({'w': x['w'], 's': round(x['s'] - a0 + t, 3), 'e': round(x['e'] - a0 + t, 3)})
        out_r += rms[int(a0 * 30):int(a1 * 30)]
        t += a1 - a0
    out_w[0]['w'] = cap(out_w[0]['w'])
    if nome.startswith('v09'):
        out_w[2]['w'] = cap(out_w[2]['w'])
        out_w[-1]['w'] = out_w[-1]['w'].rstrip(',') + '!'
    sf.write(f'public/audio/chamada_{nome.replace("_yt", "")}_meio{"_yt" if "_yt" in nome else ""}.wav', np.concatenate(out_a), sr, subtype='PCM_16')
    json.dump({'dur': round(t, 3), 'words': out_w, 'rms': out_r},
              open(f'src/data/chamadas/{nome.replace("_yt", "")}_meio{"_yt" if "_yt" in nome else ""}.json', 'w'), ensure_ascii=False)
    print(nome, round(t, 2), ' '.join(x['w'] for x in out_w))
