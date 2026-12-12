"""Prepara uma chamada (segue/inscreve) a partir do MP3 do ElevenLabs e das palavras com tempo.
Corta o silêncio do começo, acelera 1.08 (como as outras chamadas) e grava public/audio/<saida>.wav
e src/data/chamadas/<saida>.json ({dur, words, rms}).
Uso: python3 tools/chamada_prep.py entrada.mp3 saida 'Antes:0.137:0.24 de:0.32:0.347 …'"""
import json, subprocess, sys, librosa, numpy as np
src, out, ws = sys.argv[1], sys.argv[2], sys.argv[3]
W = [(a, float(s), float(e)) for a, s, e in (x.rsplit(':', 2) for x in ws.split())]
t0, t1, F = max(0, W[0][1] - 0.02), W[-1][2] + 0.05, 1.08
subprocess.run(f'ffmpeg -y -loglevel error -i {src} -af "atrim={t0}:{t1},asetpts=PTS-STARTPTS,atempo={F}" -ar 44100 -ac 1 public/audio/{out}.wav', shell=True, check=True)
y, sr = librosa.load(f'public/audio/{out}.wav', sr=44100); dur = len(y) / sr
hop = sr // 30; r = [float(np.sqrt(np.mean(y[i*hop:(i+1)*hop]**2))) for i in range(int(np.ceil(len(y)/hop)))]
m = np.percentile(r, 95); r = [round(min(1, x/m), 3) for x in r]
f = lambda t: round(max(0, (t - t0) / F), 3)
json.dump({'dur': round(dur, 3), 'words': [{'w': a, 's': f(s), 'e': min(round(dur, 3), f(e))} for a, s, e in W], 'rms': r}, open(f'src/data/chamadas/{out}.json', 'w'), ensure_ascii=False)
print(out, round(dur, 2))
