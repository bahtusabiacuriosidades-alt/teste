"""Depois do montar_dialogo.py: acelera o diálogo, abre um respiro para o selo do Cusco depois de uma fala
e roda o preparar_audio. Generalização do tools/v10_audio.py.
Uso: python3 tools/dialogo_final.py --id v11 --fator 1.14 --selo-depois 9 [--respiro 1.9] [--musica-lufs -35]"""
import argparse, json, subprocess
ap = argparse.ArgumentParser()
ap.add_argument('--id', required=True); ap.add_argument('--fator', type=float, required=True)
ap.add_argument('--selo-depois', type=int, required=True); ap.add_argument('--respiro', type=float, default=1.9)
ap.add_argument('--musica-lufs', type=float, default=-35)
a = ap.parse_args(); F, P, T = a.fator, a.respiro, f'out/tmp_{a.id}'
fp = f'src/data/{a.id}/falas.json'
fal = json.load(open(fp))
cut = next(f for f in fal if f['n'] == a.selo_depois)['e'] / F + 0.12
for f in fal:
    d = P if f['n'] > a.selo_depois else 0
    f['s'] = round(f['s'] / F + d, 3); f['e'] = round(f['e'] / F + d, 3)
json.dump(fal, open(fp, 'w'))
sh = lambda c: subprocess.run(c, shell=True, check=True)
sh(f'ffmpeg -y -loglevel error -i {T}/dialogo.mp3 -af atempo={F} -ar 44100 -ac 1 {T}/d_rapido.wav')
sh(f'ffmpeg -y -loglevel error -i {T}/d_rapido.wav -af "atrim=0:{cut},asetpts=PTS-STARTPTS" {T}/a.wav')
sh(f'ffmpeg -y -loglevel error -i {T}/d_rapido.wav -af "atrim={cut},asetpts=PTS-STARTPTS" {T}/b.wav')
sh(f'ffmpeg -y -loglevel error -f lavfi -t {P} -i anullsrc=r=44100:cl=mono {T}/s.wav')
sh(f'ffmpeg -y -loglevel error -i {T}/a.wav -i {T}/s.wav -i {T}/b.wav -filter_complex concat=n=3:v=0:a=1 {T}/dialogo_final.mp3')
fim = fal[-1]['e']
sh(f'python3 tools/preparar_audio.py --id {a.id} --voz {T}/dialogo_final.mp3 --acorde {fim:.2f} --musica-lufs {a.musica_lufs}')
print('fim da última fala', fim, '| falas:', [(f['n'], f['quem'], f['s']) for f in fal])
