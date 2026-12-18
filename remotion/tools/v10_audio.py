"""#010: acelera o diálogo, abre respiro para o selo do Cusco depois da fala 7 e corrige as legendas.
Uso (depois do montar_dialogo.py): python3 tools/v10_audio.py FATOR"""
import json, subprocess, sys
F = float(sys.argv[1]); P = 1.9; T = 'out/tmp_v10'
fal = json.load(open('src/data/v10/falas.json'))
cut = fal[6]['e'] / F + 0.12
for f in fal:
    d = P if f['n'] > 7 else 0
    f['s'] = round(f['s'] / F + d, 3); f['e'] = round(f['e'] / F + d, 3)
json.dump(fal, open('src/data/v10/falas.json', 'w'))
sh = lambda c: subprocess.run(c, shell=True, check=True)
sh(f'ffmpeg -y -loglevel error -i {T}/dialogo.mp3 -af atempo={F} -ar 44100 -ac 1 {T}/d_rapido.wav')
sh(f'ffmpeg -y -loglevel error -i {T}/d_rapido.wav -af "atrim=0:{cut},asetpts=PTS-STARTPTS" {T}/a.wav')
sh(f'ffmpeg -y -loglevel error -i {T}/d_rapido.wav -af "atrim={cut},asetpts=PTS-STARTPTS" {T}/b.wav')
sh(f'ffmpeg -y -loglevel error -f lavfi -t {P} -i anullsrc=r=44100:cl=mono {T}/s.wav')
sh(f'ffmpeg -y -loglevel error -i {T}/a.wav -i {T}/s.wav -i {T}/b.wav -filter_complex concat=n=3:v=0:a=1 {T}/dialogo_final.mp3')
fim = fal[-1]['e']
sh(f'python3 tools/preparar_audio.py --id v10 --voz {T}/dialogo_final.mp3 --acorde {fim:.2f} --musica-lufs -35')
p = 'src/data/v10/words.json'; W = json.load(open(p)); out = []
for w in W:
    t = w['w']
    if out and t in (',5', "'água"):
        out[-1]['w'] += t; out[-1]['e'] = w['e']; continue
    w['w'] = {'Gúria': 'guria', 'Guria': 'guria', 'para': 'pra', 'centro': 'Centro', 'quer': 'pra', 'Há': 'A', 'tua': 'tu', 'prova?': 'aprova?', 'Iku': 'E tu', 'Inclusive': 'inclusive', 'Outra': 'outra'}.get(t, t); out.append(w)
json.dump(out, open(p, 'w'), ensure_ascii=False)
print('fim da última fala', fim, '| falas:', [(f['n'], f['s']) for f in fal])
