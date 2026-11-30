"""Mixagem final v2: voz + música (abaixa quando alguém fala) + legendas queimadas.

Diferença para o mixar-audio.sh do #008: o volume é ajustado em DUAS passadas, com ganho fixo
(loudnorm linear), em vez da normalização automática que sobe e desce o volume das falas curtas.
Uso: python3 mixar_audio.py <cut.mov> <musica.mp3> <legendas.ass> <saida.mp4>
"""
import json, subprocess, sys, tempfile, os, re

CUT, MUS, ASS, OUT = sys.argv[1:5]
# volume da música (LUFS): -27 = fundo presente; -36 = bem baixinho, só um fundo
MUS_LUFS = float(sys.argv[5]) if len(sys.argv) > 5 else -27
T = tempfile.mkdtemp()
D = float(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=duration",
                          "-of", "csv=p=0", CUT], capture_output=True, text=True).stdout)

def run(*a): subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)

def measure(path, pre=""):
    p = subprocess.run(["ffmpeg", "-hide_banner", "-i", path, "-af", (pre + "," if pre else "") +
                        "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True)
    return json.loads(re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", p.stderr, re.S).group(0))

def linear(m, target=-14):
    return (f"loudnorm=I={target}:TP=-1.5:LRA=11:linear=true:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
            f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}")

# voz com duração exata do vídeo e volume fixo
run("-i", CUT, "-map", "0:a", "-af", f"aresample=48000,apad,atrim=0:{D}", "-ar", "48000", "-ac", "2", f"{T}/voz0.wav")
run("-i", f"{T}/voz0.wav", "-af", linear(measure(f"{T}/voz0.wav")), "-ar", "48000", f"{T}/voz.wav")
# música
run("-ss", "0.3", "-t", f"{D}", "-i", MUS, "-af", f"aresample=48000,apad,atrim=0:{D}", "-ar", "48000", "-ac", "2", f"{T}/mus0.wav")
run("-i", f"{T}/mus0.wav", "-af", linear(measure(f"{T}/mus0.wav"), MUS_LUFS) + f",afade=t=in:d=0.4,afade=t=out:st={D - 1.5}:d=1.5",
    "-ar", "48000", f"{T}/mus.wav")
# mistura com a música abaixando quando há fala
RATIO = 5 if MUS_LUFS > -30 else 2   # música baixinha: quase não precisa abaixar
run("-i", f"{T}/voz.wav", "-i", f"{T}/mus.wav", "-filter_complex",
    f"[0:a]asplit=2[voz][sc];[1:a][sc]sidechaincompress=threshold=0.03:ratio={RATIO}:attack=20:release=300[musd];"
    f"[voz][musd]amix=inputs=2:normalize=0:duration=longest,atrim=0:{D}[m]", "-map", "[m]", "-ar", "48000", f"{T}/mix0.wav")
run("-i", f"{T}/mix0.wav", "-af", linear(measure(f"{T}/mix0.wav")) + ",alimiter=limit=0.89:level=false", "-ar", "48000", f"{T}/mix.wav")
# vídeo final
run("-i", CUT, "-i", f"{T}/mix.wav", "-filter_complex", f"[0:v]ass={ASS}:fontsdir=/usr/share/fonts/opentype/inter[v]",
    "-map", "[v]", "-map", "1:a", "-c:v", "libx264", "-crf", "20", "-preset", "medium", "-pix_fmt", "yuv420p",
    "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", OUT)
subprocess.run(["rm", "-rf", T])
