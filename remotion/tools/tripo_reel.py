"""
Vitrine das animações do Tripo com rosto (boca + expressões): linha do tempo + áudio.
Uso (dentro de remotion/):  python3 tools/tripo_reel.py out/tripo_reel
Saída: timeline.json (clipes, rosto por quadro a 24 fps, rótulos, câmera) e audio.wav
Falas do Piá reaproveitadas do #007 e do #009 (sem gastar crédito).
"""
import json, os, random, subprocess, sys
sys.path.insert(0, 'tools')
from visemas import build

OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
FPS = 24
ROSTO = {
    'alegre': {'sorriso': 0.45, 'olhos_apertar': 0.35},
    'curioso': {'sobr_sobe_d': 0.8, 'sobr_sobe_e': 0.3},
    'surpresa': {'sobr_sobe_d': 1, 'sobr_sobe_e': 1, 'arregalar': 1},
    'rindo': {'sorriso': 0.6, 'olhos_apertar': 1, 'sobr_sobe_d': 0.3, 'sobr_sobe_e': 0.3, 'abrir': 0.45, 'largo': 0.3},
    'confuso': {'sobr_sobe_e': 1, 'sobr_franze': 0.4, 'olhos_apertar': 0.3},
    'maroto': {'sobr_sobe_d': 1, 'sorriso': 0.5, 'piscar_e': 0.3, 'piscar_d': 0.3},
    'piscadela': {'piscar_d': 0.85, 'sorriso': 0.55, 'sobr_sobe_e': 0.6},
}
# (ação do Tripo, rótulo, quadro inicial, nº de quadros, câmera segue, plano, rosto, fala (vídeo, início, fim) ou None, atraso da fala)
CLIPES = [
    ('child walks', '1 · CAMINHAR', 0, 96, 1, 'inteiro', 'alegre', None, 0),
    ('Child talks', '2 · FALAR GESTICULANDO', 10, 92, 0, 'medio', 'curioso', ('v07', 3.79, 7.14), 0.25),
    ('Child points', '3 · APONTAR', 10, 72, 0, 'medio', 'curioso', ('v09', 16.83, 17.86), 0.9),
    ('Child laughs', '4 · RIR', 10, 72, 0, 'medio', 'rindo', None, 0),
    ('Child shrugs', '5 · DAR DE OMBROS', 20, 72, 0, 'medio', 'confuso', ('v09', 38.53, 40.13), 0.5),
    ('cheer', 'COMEMORAR · pronta do Tripo', 80, 84, 0, 'inteiro', 'surpresa', ('v09', 78.41, 80.98), 0.4),
    ('clap', 'BATER PALMA · pronta', 60, 60, 0, 'inteiro', 'alegre', None, 0),
    ('greet_01', 'ACENAR · pronta', 0, 66, 0, 'medio', 'piscadela', None, 0),
    ('jump', 'PULAR · pronta', 0, 48, 0, 'inteiro', 'surpresa', None, 0),
    ('dance_01', 'DANÇAR · pronta', 150, 84, 0, 'inteiro', 'alegre', None, 0),
]
WR = {v: (json.load(open(f'src/data/{v}/words.json')), json.load(open(f'src/data/{v}/rms.json'))) for v in ('v07', 'v09')}
nF = sum(c[3] for c in CLIPES)
rosto = [dict() for _ in range(nF)]
boca = [dict() for _ in range(nF)]
falas, rot, clips = [], [], []
f0 = 0
for acao, nome, ini, n, segue, plano, expr, fala, atraso in CLIPES:
    clips.append({'acao': acao, 'ini': ini, 'n': n, 'segue': segue, 'plano': plano, 'f0': f0})
    rot.append([nome, f0 / FPS, (f0 + n) / FPS])
    for k in range(n):
        rosto[f0 + k] = {'_expr': expr}
    if fala:
        v, a, b = fala
        frames, _, _ = build(WR[v][0], WR[v][1], [(a, b)], 0.0)  # 30 fps
        s = f0 / FPS + atraso
        falas.append({'v': v, 'a': a, 'b': b, 's': s})
        for k in range(int((b - a) * FPS) + 1):
            j = int(round(k / FPS * 30))
            if j < len(frames) and f0 + int(atraso * FPS) + k < nF:
                boca[f0 + int(atraso * FPS) + k] = frames[j]
    f0 += n
# expressões com transição suave (0,3 s) entre clipes
pesos = []
tr = int(0.3 * FPS)
for i in range(nF):
    e = rosto[i]['_expr']
    w = dict(ROSTO[e])
    j = i - tr
    if j >= 0 and rosto[j]['_expr'] != e:  # ainda na transição: mistura com a anterior
        prev = ROSTO[rosto[j]['_expr']]
        # quanto já entrou da nova
        q = next(q for q in range(tr + 1) if rosto[i - q]['_expr'] != e) / tr
        w = {k: prev.get(k, 0) * (1 - q) + w.get(k, 0) * q for k in set(prev) | set(w)}
    # boca da fala por cima (na fala a boca manda; o sorriso fica mais leve)
    if boca[i]:
        for k in ('abrir', 'largo', 'redondo', 'apertar', 'fv', 'labio_cima', 'labio_baixo'):
            w[k] = boca[i].get(k, 0)
        w['sorriso'] = min(w.get('sorriso', 0), 0.25) + boca[i].get('sorriso', 0)
    pesos.append({k: round(v, 3) for k, v in w.items() if v > 0.001})
# piscadas automáticas (fora da piscadela)
random.seed(5)
t = 0.9
while t < nF / FPS - 0.3:
    c = int(t * FPS)
    for d, val in ((0, 0.45), (1, 0.85), (2, 0.85), (3, 0.4)):
        if c + d < nF and pesos[c + d].get('piscar_d', 0) < 0.5:
            pesos[c + d]['piscar_d'] = max(pesos[c + d].get('piscar_d', 0), val)
            pesos[c + d]['piscar_e'] = max(pesos[c + d].get('piscar_e', 0), val)
    t += random.uniform(2.4, 4.2)
json.dump({'fps': FPS, 'quadros': nF, 'clipes': clips, 'rosto': pesos, 'rotulos': rot, 'falas': falas}, open(f'{OUT}/timeline.json', 'w'), ensure_ascii=False)
# áudio: falas + efeitos + música baixa
D = nF / FPS
inp, flt = [], []
for i, f in enumerate(falas):
    inp += ['-ss', str(f['a']), '-t', str(f['b'] - f['a']), '-i', f'public/audio/{f["v"]}_voz.mp3']
    ms = int(f['s'] * 1000)
    flt.append(f'[{i}:a]aformat=sample_rates=44100:channel_layouts=stereo,afade=t=in:d=0.02,afade=t=out:st={f["b"] - f["a"] - 0.05:.3f}:d=0.05,adelay={ms}|{ms}[v{i}]')
R = {r[0].split(' ·')[0]: r[1] for r in rot}
sfx = [('passo', 0.2 + 0.5 * i, 0.45) for i in range(8)] + [('pop', r[1], 0.3) for r in rot] + \
      [('aplauso', R['COMEMORAR'] + 0.6, 0.2), ('aplauso', R['BATER PALMA'] + 0.1, 0.3), ('boing', R['PULAR'] + 0.35, 0.4), ('plim', D - 0.5, 0.3)]
n = len(falas)
for j, (nm, at, vol) in enumerate(sfx):
    inp += ['-i', f'public/sfx/{nm}.wav']; ms = int(at * 1000)
    flt.append(f'[{n + j}:a]aformat=sample_rates=44100:channel_layouts=stereo,volume={vol},adelay={ms}|{ms}[s{j}]')
k = n + len(sfx)
inp += ['-t', str(D), '-i', 'public/audio/v07_musica.mp3']
flt.append(f'[{k}:a]aformat=sample_rates=44100:channel_layouts=stereo,volume=0.5,afade=t=in:d=0.4,afade=t=out:st={D - 1.5:.2f}:d=1.5[m]')
flt.append(''.join(f'[v{i}]' for i in range(n)) + ''.join(f'[s{j}]' for j in range(len(sfx))) + f'[m]amix=inputs={k + 1}:normalize=0,atrim=0:{D:.3f}[o]')
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *inp, '-filter_complex', ';'.join(flt), '-map', '[o]', f'{OUT}/audio.wav'], check=True)
print('quadros', nF, 'duração', round(D, 2), 'falas', [(f['v'], round(f['s'], 2)) for f in falas])
