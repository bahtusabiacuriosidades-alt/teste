"""Monta o teaser v2 "A perseguição": V1 (15 s) + V2 (15 s, com o quadro já inserido) + selo.

- slow motion (0,5x, com quadros interpolados) na Guria e no Cusco; o Piá já veio em slow motion do Grok;
- som do slow motion: grave e abafado; "vush" quando volta a acelerar;
- pop-ups de nome, "PRÓXIMO EPISÓDIO" e "SEGUE PRA MAIS EPISÓDIOS!" no estilo do canal;
- legenda palavra por palavra; selo HD do Cusco no final.
Uso: python3 montar_teaser_v2.py <pasta_trabalho> <v1.mp4> <v2_com_quadro.mp4> <words.json>
"""
import sys, os, json, subprocess
import numpy as np

SC, V1, V2, WJ = sys.argv[1:5]
HERE = os.path.dirname(os.path.abspath(__file__))
SELO_PY = os.path.join(HERE, "..", "..", "008-bah-e-capaz", "montagem", "selo_final.py")
SELO_IMG = os.path.join(HERE, "..", "..", "referencias", "selo-aprovado-pelo-cusco.jpg")
W = SC + "/tv2"; os.makedirs(W, exist_ok=True)
SR = 48000
VF = "scale=720:1280,fps=24,setsar=1,format=yuv420p"

def run(*a): subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)
def dur(f): return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f],
                                        capture_output=True, text=True).stdout)

# V1 em trechos: (início, fim, velocidade)
V1_PARTS = [(0.00, 6.90, 1.0),      # Piá (slow motion do próprio Grok) + "Piá! Devolve a minha boneca!"
            (6.90, 7.95, 0.5),      # Guria braba de perto — slow motion
            (7.95, 11.00, 1.0),
            (11.00, 12.50, 0.5),    # Cusco de língua de fora — slow motion
            (12.50, 15.04, 1.0)]    # chega no Lauro
V2_END = 14.55                      # pata do Cusco erguida -> selo
V2_GAP = (9.50, 10.85)              # pausa parada entre "já tá pronto" e "Segue a gente": sai do vídeo
X2 = 0.15                           # passagem suave no corte da pausa
X = 0.2                             # passagem V1 -> V2

parts = []
for i, (a, b, sp) in enumerate(V1_PARTS):
    o = f"{W}/p{i}.mov"
    if sp == 1.0:
        run("-ss", f"{a}", "-t", f"{b - a}", "-i", V1, "-map", "0:v:0", "-map", "0:a", "-vf", VF,
            "-af", "aresample=48000,aformat=channel_layouts=stereo", "-c:v", "libx264", "-crf", "14", "-preset", "fast", "-c:a", "pcm_s16le", o)
    else:
        k = 1 / sp
        run("-ss", f"{a}", "-t", f"{b - a}", "-i", V1, "-map", "0:v:0", "-map", "0:a",
            "-vf", f"minterpolate=fps={int(24 * k)}:mi_mode=mci:mc_mode=aobmc:vsbmc=1,setpts={k}*PTS,{VF}",
            "-af", f"aresample=48000,aformat=channel_layouts=stereo,atempo={sp},lowpass=f=1100,volume=0.8",
            "-c:v", "libx264", "-crf", "14", "-preset", "fast", "-c:a", "pcm_s16le", o)
    parts.append(o)
open(W + "/v1.txt", "w").write("".join(f"file '{p}'\n" for p in parts))
run("-f", "concat", "-safe", "0", "-i", W + "/v1.txt", "-c", "copy", W + "/v1.mov")

# V2 até a pata + selo
g0, g1 = V2_GAP
run("-i", V2, "-filter_complex",
    f"[0:v:0]trim=0:{g0},setpts=PTS-STARTPTS,{VF}[a];[0:v:0]trim={g1}:{V2_END},setpts=PTS-STARTPTS,{VF}[b];"
    f"[a][b]xfade=transition=fade:duration={X2}:offset={g0 - X2:.3f}[v];"
    f"[0:a]atrim=0:{g0},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo[aa];"
    f"[0:a]atrim={g1}:{V2_END},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo[ab];"
    f"[aa][ab]acrossfade=d={X2}[au]",
    "-map", "[v]", "-map", "[au]", "-c:v", "libx264", "-crf", "14", "-preset", "fast", "-c:a", "pcm_s16le", W + "/v2.mov")
SHIFT = g1 - (g0 - X2)
run("-sseof", "-0.05", "-i", W + "/v2.mov", "-frames:v", "1", "-update", "1", W + "/last.png")
subprocess.run([sys.executable, SELO_PY, SELO_IMG, W + "/last.png", W + "/selo.mov", "3.4"], check=True)
run("-i", W + "/v2.mov", "-i", W + "/selo.mov", "-filter_complex",
    f"[0:v]{VF}[v0];[1:v]{VF}[v1];[0:a]aresample=48000,aformat=channel_layouts=stereo[a0];[1:a]aresample=48000,aformat=channel_layouts=stereo[a1];"
    "[v0][a0][v1][a1]concat=n=2:v=1:a=1[v][a]", "-map", "[v]", "-map", "[a]",
    "-c:v", "libx264", "-crf", "14", "-preset", "fast", "-c:a", "pcm_s16le", W + "/v2s.mov")   # recodifica: junção sem erro de tempo

d1, d2 = dur(W + "/v1.mov"), dur(W + "/v2s.mov")
off = d1 - X
run("-i", W + "/v1.mov", "-i", W + "/v2s.mov", "-filter_complex",
    f"[0:v][1:v]xfade=transition=fade:duration={X}:offset={off:.3f}[v];"
    f"[1:a]adelay={int(off * 1000)}|{int(off * 1000)}[b];[0:a][b]amix=inputs=2:normalize=0:duration=longest[a]",
    "-map", "[v]", "-map", "[a]", "-shortest", "-c:v", "libx264", "-crf", "16", "-preset", "fast", "-c:a", "pcm_s16le", W + "/cut0.mov")
TOTAL = dur(W + "/cut0.mov")

# linha do tempo: tempo original -> tempo final
def t1(t):
    out = 0.0
    for a, b, sp in V1_PARTS:
        if t <= a: break
        out += (min(t, b) - a) / sp
    return out
t2 = lambda t: off + (t if t <= V2_GAP[0] else t - SHIFT)

# "vush" na volta à velocidade normal (fim de cada slow motion, inclusive o do Piá)
def whoosh(n=0.45):
    rng = np.random.default_rng(7); x = rng.standard_normal(int(n * SR))
    env = np.sin(np.linspace(0, np.pi, len(x))) ** 2
    # filtro passa-faixa varrendo de grave para agudo (aproximação simples por média móvel variável)
    y = np.zeros_like(x); acc = 0
    for i in range(len(x)):
        a = 0.02 + 0.5 * i / len(x); acc = acc + a * (x[i] - acc); y[i] = acc
    return (y / np.abs(y).max() * env * 0.5).astype(np.float32)
wh = whoosh()
track = np.zeros(int((TOTAL + 1) * SR), np.float32)
for t in (4.5, t1(7.95), t1(12.5)):
    s0 = int((t - 0.25) * SR); track[s0:s0 + len(wh)] += wh
pcm = (np.repeat(track[:, None], 2, axis=1).clip(-1, 1) * 32767).astype("<i2").tobytes()
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "-", W + "/vush.wav"], input=pcm, check=True)
# animação "Seguir" quando o Lauro diz "Segue a gente pra não perder!"
SEG = os.path.join(HERE, "animacao_seguir.py"); seg_mov = W + "/seguir.mov"
subprocess.run([sys.executable, SEG, SELO_IMG, seg_mov, "3.5"], check=True)
T_SEG = t2(10.85)
run("-i", W + "/cut0.mov", "-i", W + "/vush.wav", "-itsoffset", f"{T_SEG:.3f}", "-i", seg_mov, "-filter_complex",
    "[0:a][1:a]amix=inputs=2:normalize=0:duration=first[a];[0:v][2:v]overlay=0:0:eof_action=pass[v]",
    "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-crf", "16", "-preset", "fast", "-c:a", "pcm_s16le", W + "/cut.mov")

# ---------- legendas e pop-ups ----------
def ts(x):
    x = max(x, 0); return f"{int(x // 3600)}:{int(x % 3600 // 60):02d}:{x % 60:05.2f}"
MUS = "&H21A0D9&"
words = json.load(open(WJ))
ev = []
def fala(w):
    u = w.upper(); core = u.strip(",.!?…")
    return "{\\c" + MUS + "}" + u + "{\\c&HFFFFFF&}" if core in ("BAH", "PIÁ", "BONECA") else u
for clip, mp in ((0, t1), (1, t2)):
    ws = [(mp(a), mp(b), w) for a, b, w in words[clip]["words"] if not (clip == 1 and (a > V2_END or V2_GAP[0] < a < V2_GAP[1]))]
    chunks, cur = [], []
    for a, b, w in ws:
        if cur and (len(cur) >= 3 or a - cur[-1][1] > 0.35): chunks.append(cur); cur = []
        cur.append((a, b, w))
        if w[-1] in ",.!?": chunks.append(cur); cur = []
    if cur: chunks.append(cur)
    for j, c in enumerate(chunks):
        a = c[0][0]; b = c[-1][1] + 0.15
        if j + 1 < len(chunks): b = min(max(b, a + 0.45), chunks[j + 1][0][0])
        ev.append(f"Dialogue: 1,{ts(a)},{ts(b)},Fala,,0,0,0,,{{\\fscx85\\fscy85\\t(0,90,\\fscx100\\fscy100)}}" + " ".join(fala(w) for _, _, w in c))

def rrect(x, y, w, h, r):
    k = 0.55 * r
    return (f"m {x+r} {y} l {x+w-r} {y} b {x+w-r+k} {y} {x+w} {y+r-k} {x+w} {y+r} l {x+w} {y+h-r} "
            f"b {x+w} {y+h-r+k} {x+w-r+k} {y+h} {x+w-r} {y+h} l {x+r} {y+h} b {x+r-k} {y+h} {x} {y+h-r+k} {x} {y+h-r} "
            f"l {x} {y+r} b {x} {y+r-k} {x+r-k} {y} {x+r} {y}")
def card(a, b, big, small, y=40, h=170):
    fsb = min(84, int(600 / (0.66 * max(len(big), 1)))); fss = min(46, int(600 / (0.6 * max(len(small), 1))))
    pop = "\\fad(120,150)"
    ev.append(f"Dialogue: 2,{ts(a)},{ts(b)},Moldura,,0,0,0,,{{\\an7\\pos(0,0){pop}\\p1}}{rrect(50, y, 620, h, 28)}{{\\p0}}")
    ev.append(f"Dialogue: 3,{ts(a)},{ts(b)},Grande,,0,0,0,,{{\\an5\\pos(360,{y + h * 0.40:.0f}){pop}\\fs{fsb}\\fscx70\\fscy70\\t(0,140,\\fscx100\\fscy100)}}{big}")
    ev.append(f"Dialogue: 3,{ts(a)},{ts(b)},Sentido,,0,0,0,,{{\\an5\\pos(360,{y + h * 0.80:.0f}){pop}\\fs{fss}}}{small}")
card(3.30, 4.55, "PIÁ", "O ARTEIRO")
card(t1(6.90), t1(7.92), "GURIA", "A CURIOSA")
card(t1(11.05), t1(12.48), "CUSCO", "O QUE APROVA")
card(t2(0.4), t2(4.2), "LAURO", "O TIO QUE SABE TUDO")
ev.append(f"Dialogue: 5,{ts(t2(V2_END) + 0.9)},{ts(TOTAL)},Sentido,,0,0,0,,{{\\an5\\pos(360,1185)\\fs50\\c{MUS}\\bord5\\fad(250,300)}}SEGUE PRA MAIS EPISÓDIOS!")
M00 = MUS.replace("&H", "&H00")
ass = f"""[Script Info]
ScriptType: v4.00+
PlayResX: 720
PlayResY: 1280
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Fala,Inter Display Black,56,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,0,0,0,0,100,100,0,0,1,5,2,2,40,40,110,1
Style: Moldura,Inter Display Black,10,&H30102030,&H30102030,{M00},&H00000000,0,0,0,0,100,100,0,0,1,7,0,7,0,0,0,1
Style: Grande,Inter Display Black,84,{M00},&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,2,0,1,6,0,5,0,0,0,1
Style: Sentido,Inter Display Black,46,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,4,0,5,0,0,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
""" + "\n".join(ev) + "\n"
open(W + "/legendas.ass", "w").write(ass)
print("TOTAL", round(TOTAL, 2), "| V2 entra em", round(off, 2), "| selo em", round(t2(V2_END), 2))
