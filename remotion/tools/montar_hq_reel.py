#!/usr/bin/env python3
"""Monta o diálogo do Reels da HQ (Temporada 1) com pausas por fala.
Uso: python3 tools/montar_hq_reel.py --id t1c03 --pasta ../audio/t1c03
Arquivos NN_X.(mp3|wav): X = L Lauro, P Piá (+3 semitons), G Guria, C Dona Cota, B Bento, E Bela, T Seu Tonico, X Locutor, M música (trecho já cortado: sem acelerar, sem tirar silêncio).
Saída: public/audio/<id>_voz.wav e src/data/<id>/falas.json"""
import argparse, glob, json, os, re, subprocess
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# pausa ANTES da fala n (s); padrão 0.35
PAUSAS = {}
PAUSAS['t1c03'] = {1: 0.4, 5: 0.7, 8: 0.7, 9: 1.1, 10: 1.4, 12: 0.8, 15: 0.7, 17: 0.8, 19: 1.0, 20: 0.9, 23: 0.8, 26: 0.8, 27: 0.9, 28: 1.1}
PAUSAS['t1c04b'] = {1: 0.4, 2: 0.6, 5: 0.8, 9: 0.8, 10: 0.5, 12: 0.5, 13: 0.9, 15: 0.6, 16: 0.8, 19: 0.9, 21: 0.9, 22: 0.9, 23: 0.8, 24: 1.6, 26: 0.5, 27: 1.0, 28: 0.15, 29: 1.1}
PAUSAS['t1c05b'] = {1: 0.3, 2: 0.5, 3: 0.5, 4: 0.7, 5: 0.5, 6: 0.7, 7: 0.3, 8: 0.9, 9: 0.5, 10: 4.8, 11: 0.15, 12: 0.15, 13: 0.4, 14: 0.9, 15: 0.7, 16: 0.15, 17: 1.2, 18: 0.45}
PAUSAS['t1c06b'] = {1: 0.3, 2: 0.5, 3: 0.5, 4: 0.15, 5: 0.6, 6: 0.25, 7: 0.6, 8: 0.9, 9: 0.3, 10: 0.6, 11: 0.15, 12: 0.6, 13: 0.6, 14: 4.2, 15: 0.7, 16: 1.0, 17: 0.45}
PAUSAS['t1c06b_yt'] = PAUSAS['t1c06b']
PAUSAS['t1c07a'] = {1: 0.3, 2: 0.5, 3: 0.5, 4: 0.5, 5: 0.15, 6: 0.5, 7: 0.2, 8: 0.6, 9: 2.2, 10: 0.5, 11: 0.6, 12: 1.0, 13: 3.3, 14: 0.8, 15: 0.6}
PAUSAS['t1c07a_yt'] = PAUSAS['t1c07a']
PAUSAS['t1c08a'] = {1: 0.3, 2: 0.5, 3: 0.6, 4: 0.4, 5: 0.3, 6: 0.4, 7: 0.4, 8: 0.7, 9: 0.4, 10: 0.9, 11: 0.2, 12: 0.9, 13: 0.3, 15: 3.5, 16: 0.4, 17: 0.7, 18: 4.0, 19: 0.8, 20: 0.6}
PAUSAS['t1c08a_yt'] = PAUSAS['t1c08a']
PAUSAS['t1c09a'] = {1: 0.3, 2: 0.5, 3: 1.1, 4: 0.4, 5: 0.6, 6: 0.4, 7: 1.0, 8: 0.4, 9: 0.6, 10: 1.2, 11: 0.25, 12: 1.3, 13: 0.3, 14: 1.0, 15: 1.2, 16: 0.6, 17: 0.6, 18: 5.4, 19: 0.8, 20: 0.6}
PAUSAS['t1c09a_yt'] = PAUSAS['t1c09a']
PAUSAS['t1c10a'] = {1: 0.3, 2: 0.5, 3: 1.1, 4: 0.3, 5: 0.9, 6: 0.5, 7: 0.4, 8: 0.5, 9: 1.6, 10: 1.4, 11: 0.3, 12: 1.1, 13: 0.4, 14: 1.3, 15: 0.4, 16: 1.0, 17: 1.6, 18: 4.6, 19: 0.8, 20: 0.6}
PAUSAS['t1c10a_yt'] = PAUSAS['t1c10a']
PAUSAS['t1c11a'] = {1: 0.3, 2: 0.5, 3: 1.0, 4: 0.5, 5: 1.4, 6: 0.6, 7: 1.4, 8: 0.4, 9: 0.7, 10: 3.0, 11: 0.3, 12: 1.4, 13: 1.6, 14: 0.4, 15: 1.6, 16: 0.4, 17: 1.3, 18: 0.6}
PAUSAS['t1c11a_yt'] = PAUSAS['t1c11a']
PAUSAS['t1c12b'] = {1: 0.3, 2: 0.5, 3: 1.0, 4: 0.4, 5: 0.9, 6: 0.5, 7: 0.6, 8: 1.0, 9: 1.2, 10: 1.2, 11: 0.5, 12: 0.4, 13: 1.0, 14: 1.0, 15: 1.3, 16: 0.3, 17: 1.0, 18: 2.2, 19: 1.0, 20: 1.4, 21: 1.6, 22: 2.4}
PAUSAS['t1c12b_yt'] = PAUSAS['t1c12b']
PAUSAS['piada02'] = {1: 0.4, 2: 0.4, 3: 0.5, 4: 0.5, 5: 0.5, 6: 0.4, 7: 0.6, 8: 0.5, 9: 0.35, 10: 0.35, 11: 0.35, 12: 0.5, 13: 0.35, 14: 0.35, 15: 0.6, 16: 0.5, 17: 0.35, 18: 0.35, 19: 0.5, 20: 0.5, 21: 0.35, 22: 0.5, 23: 1.0, 24: 2.0}
PAUSAS['piada01'] = {1: 0.5, 2: 4.6, 3: 0.6, 4: 0.5, 5: 0.4, 6: 0.5, 7: 0.7, 8: 2.4}
AGUDO = {'P': 3}

def dur(p):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p], capture_output=True, text=True).stdout)

ap = argparse.ArgumentParser(); ap.add_argument('--id', required=True); ap.add_argument('--pasta', required=True)
ap.add_argument('--fator', type=float, default=1.0, help='acelera as falas (atempo), ex. 1.12')
ap.add_argument('--rapido', action='append', default=[], help='acelera mais um personagem, ex. C=1.25 (multiplica o --fator)')
ap.add_argument('--pausas', type=float, default=1.0, help='multiplica as pausas, ex. 0.65')
a = ap.parse_args()
PAUSA = PAUSAS.get(a.id, {})
RAP = {k: float(v) for k, v in (x.split('=') for x in a.rapido)}
tmp = os.path.join(ROOT, 'out', 'tmp_' + a.id); os.makedirs(tmp, exist_ok=True)
arqs = sorted((int(m.group(1)), m.group(2), p) for p in glob.glob(os.path.join(a.pasta, '*')) if (m := re.match(r'^(\d+)_([A-Z])\.', os.path.basename(p))))
partes, falas, t = [], [], 0.0
for n, q, p in arqs:
    g = 1.4 if (n == 10 and a.id == 't1c03') else max(0.2, PAUSA.get(n, 0.35) * a.pausas)  # 10: batida do sapateio (TAC) precisa de 1,4 s
    s = os.path.join(tmp, f's{n:02d}.wav')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=mono', '-t', str(g), s], check=True)
    partes.append(s); t += g
    fq = a.fator * RAP.get(q, 1.0)
    tom = f'atempo={fq:.4f},' if fq != 1 else ''
    if q in AGUDO:
        r = 2 ** (AGUDO[q] / 12); tom += f'aresample=48000,asetrate={48000 * r:.0f},aresample=48000,atempo={1 / r:.5f},'
    o = os.path.join(tmp, f'f{n:02d}.wav')
    if q == 'M':
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', p, '-af', 'loudnorm=I=-17:TP=-2,aresample=48000', '-ac', '1', '-ar', '48000', o], check=True)
    else:
      subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', p, '-af',
                    'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,' + tom + 'loudnorm=I=-16:TP=-2,aresample=48000',
                    '-ac', '1', '-ar', '48000', o], check=True)
    d = dur(o)
    falas.append({'n': n, 'quem': q, 's': round(t, 3), 'e': round(t + d, 3)}); partes.append(o); t += d
lista = os.path.join(tmp, 'lista.txt'); open(lista, 'w').write(''.join(f"file '{p}'\n" for p in partes))
saida = os.path.join(ROOT, 'public', 'audio', f'{a.id}_voz.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lista, saida], check=True)
os.makedirs(os.path.join(ROOT, 'src', 'data', a.id), exist_ok=True)
json.dump(falas, open(os.path.join(ROOT, 'src', 'data', a.id, 'falas.json'), 'w'))
print(f'{len(falas)} falas, {t:.1f}s')
for f in falas: print(f"{f['n']:02d} {f['quem']} {f['s']:6.2f}-{f['e']:6.2f}")
