"""Acelera o vídeo montado (imagem + som + legendas) por um fator, sem deixar a voz fina.
Uso: python3 acelerar.py <cut.mov> <legendas.ass> <fator> <saida.mov> <saida.ass>"""
import sys, re, subprocess
CUT, ASS, K, OUT, OASS = sys.argv[1], sys.argv[2], float(sys.argv[3]), sys.argv[4], sys.argv[5]
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", CUT, "-filter_complex",
                f"[0:v]setpts=PTS/{K},fps=24[v];[0:a]rubberband=tempo={K}:transients=smooth:formant=preserved:pitchq=quality[a]",
                "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-crf", "16", "-preset", "fast", "-c:a", "pcm_s16le", OUT], check=True)
def sec(t): h, m, s = t.split(":"); return int(h) * 3600 + int(m) * 60 + float(s)
def fmt(x): return f"{int(x//3600)}:{int(x%3600//60):02d}:{x%60:05.2f}"
out = []
for ln in open(ASS):
    m = re.match(r"(Dialogue: \d+,)([^,]+),([^,]+),(.*)", ln)
    if m:
        txt = m.group(4)
        txt = re.sub(r"\\move\(([^)]*)\)", lambda mm: "\\move(" + mm.group(1) + ")", txt)
        ln = f"{m.group(1)}{fmt(sec(m.group(2))/K)},{fmt(sec(m.group(3))/K)},{txt}\n"
    out.append(ln)
open(OASS, "w").write("".join(out))
