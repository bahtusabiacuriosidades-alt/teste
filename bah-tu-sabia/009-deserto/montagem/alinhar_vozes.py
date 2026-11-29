"""Troca a voz do Grok pela do ElevenLabs, encaixando no movimento da boca.

Como funciona: o Grok gerou a boca mexendo no ritmo da voz dele. Eu tenho o tempo de cada palavra
dele (transcrição) e o de cada palavra do ElevenLabs. Casamos as palavras iguais e, a cada começo
de frase, "prendemos" a voz do ElevenLabs no instante em que o Grok começa aquela frase. Entre um
ponto e outro, a fala do ElevenLabs é acelerada ou desacelerada de leve (no máximo ±25%) para
caber no mesmo tempo. Resultado: cada frase começa e termina quando a boca começa e para.

Uso: python3 alinhar_vozes.py <pasta_trabalho>   (precisa de list.txt, words.json, el_words.json)
Gera <pasta_trabalho>/el/cNN.wav (voz alinhada, com a duração do clipe) e words_el.json.
"""
import json, subprocess, sys, os, re, difflib
import numpy as np

SC = sys.argv[1]
U = "/root/.claude/uploads/02ddc91f-4a61-5968-a3c3-366943ab36f5/"
ELD = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "audios-elevenlabs")
SR = 48000
TMIN, TMAX = 0.80, 1.35            # limites de aceleração (tempo) da voz
files = [l.strip() for l in open(SC + "/list.txt") if l.strip()]
grok = json.load(open(SC + "/words.json"))
el = json.load(open(SC + "/el_words.json"))
for k in el:                         # correções de transcrição do ElevenLabs
    for w in el[k]:
        w[2] = {"cagadinha.": "pegadinha.", "Arengue...": "Areni…"}.get(w[2], w[2])

# clipe -> trechos do ElevenLabs (arquivo, palavra inicial, palavra final exclusiva)
def cut(k, a=None, b=None):
    ws = el[k]
    ia = 0 if a is None else next(i for i, w in enumerate(ws) if w[2].lower().strip(",.!?") == a)
    ib = len(ws) if b is None else next(i for i, w in enumerate(ws) if i > ia and w[2].lower().strip(",.!?") == b)
    return (k, ia, ib)
PLAN = {1: [cut("L01")], 2: [cut("L02")], 3: [cut("L03", None, "o")], 4: [cut("L03", "o")],
        5: [cut("L04"), cut("L05")], 6: [cut("L06"), cut("L07", None, "e")], 7: [cut("L07", "e")],
        8: [cut("L08")], 9: [cut("L09")], 10: [cut("L10", None, "a")], 11: [(lambda w: ("L10", w, len(el["L10"])))(
            next(i for i, x in enumerate(el["L10"]) if i > 0 and x[2] == "A" and el["L10"][i + 1][2].startswith("chuva")))],
        12: [cut("L11")], 13: [cut("L12", None, "mais")], 14: [cut("L12", "mais")], 15: [cut("L13")],
        16: [cut("L14", None, "mas")], 17: [cut("L14", "mas")], 18: [cut("L15")], 19: [cut("L16")], 20: [cut("L17")]}
# clipe 10: só até "seco." (a palavra "a" do corte pega o primeiro "A" depois de "Arenização")
PLAN[10] = [("L10", 0, next(i for i, x in enumerate(el["L10"]) if x[2] == "seco.") + 1)]

# clipe 09: o Piá estica o "Areni…" e só depois diz "o quê?" -> cada pedaço preso no seu momento
MANUAL = {(9, "L09"): [(0.0, 2.20), (1.18, 3.30)]}
# o transcritor errou o tempo destas falas: tempos certos medidos no som do arquivo
el["L09"] = [[0.0, 0.78, "Areni…"], [1.18, 1.36, "o"], [1.36, 1.6, "quê?"]]
# início do trecho antes da 1ª palavra (para não cortar risada/fala que o transcritor não marcou)
PSTART = {"L05": 0.15, "L09": 0.0}

def norm(w):
    w = w.lower()
    w = re.sub(r"[^\wáéíóúâêôãõç]", "", w)
    return {"pia": "piá", "pra": "para", "no": "num", "bom": "bah"}.get(w, w)

def load(path, a=None, b=None, video=False):
    cmd = ["ffmpeg", "-v", "error", "-i", path]
    if a is not None: cmd = ["ffmpeg", "-v", "error", "-ss", f"{a:.3f}", "-t", f"{b - a:.3f}", "-i", path]
    cmd += (["-map", "0:a"] if video else []) + ["-ac", "1", "-ar", str(SR), "-f", "f32le", "-"]
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32)

def stretch(x, tempo):
    if abs(tempo - 1) < 0.02: return x
    p = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-",
                        "-af", f"rubberband=tempo={tempo:.4f}:transients=smooth:formant=preserved:pitchq=quality:window=standard", "-f", "f32le", "-"], input=x.tobytes(), capture_output=True, check=True)
    return np.frombuffer(p.stdout, np.float32)

os.makedirs(SC + "/el", exist_ok=True)
out_words = []
for n, f in enumerate(files, 1):
    D = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", U + f],
                             capture_output=True, text=True).stdout)
    gw = [w for w in grok[n - 1]["words"] if norm(w[2]) not in ("uh",)]
    gw = [[(w[1] - 0.45 if w[0] == 0.0 and w[1] - w[0] > 0.6 else w[0]), w[1], w[2]] for w in gw]   # início "esticado"
    # tokens do ElevenLabs deste clipe
    et = []
    for (k, ia, ib) in PLAN[n]:
        for i in range(ia, ib): et.append((k, i, *el[k][i]))
    sm = difflib.SequenceMatcher(None, [norm(w[2]) for w in gw], [norm(t[4]) for t in et], autojunk=False)
    pairs = {ej: gi for (gi0, ej0, sz) in sm.get_matching_blocks() for gi, ej in zip(range(gi0, gi0 + sz), range(ej0, ej0 + sz))}
    track = np.zeros(int(D * SR) + SR)
    words = []
    last_end = 0.0
    last_speech = 0.0
    for (k, ia, ib) in PLAN[n]:
        idx = [j for j, t in enumerate(et) if t[0] == k and ia <= t[1] < ib]
        ews = [et[j] for j in idx]
        p_a = PSTART[k] if (k in PSTART and ia == 0) else max(ews[0][2] - 0.06, 0)
        nxt = el[k][ib][0] if ib < len(el[k]) else None
        p_b = min(ews[-1][3] + 0.15, nxt - 0.02) if nxt else ews[-1][3] + 0.15
        # âncoras: só em começo de frase com PAUSA no ElevenLabs (o corte cai no silêncio, sem picotar a voz)
        anchors = []
        for jj, j in enumerate(idx):
            if j not in pairs: continue
            gap_e = ews[jj][2] - ews[jj - 1][3] if jj > 0 else 9
            if gap_e >= 0.15 or not anchors:
                anchors.append((ews[jj][2], gw[pairs[j]][0]))
        mj = [j for j in idx if j in pairs]
        if not anchors:     # nada casou: usa o trecho falado do Grok inteiro
            anchors = [(ews[0][2], gw[0][0])]
            end_map = (ews[-1][3], gw[-1][1])
        else:
            end_map = (et[mj[-1]][3], gw[pairs[mj[-1]]][1])
        # o começo do trecho entra antes da 1ª âncora no mesmo passo
        anchors[0] = (ews[0][2], anchors[0][1] - (anchors[0][0] - ews[0][2]))
        if (n, k) in MANUAL:              # âncoras escritas à mão (tempo no ElevenLabs, tempo na boca do Grok)
            anchors = MANUAL[(n, k)]; end_map = (ews[-1][3], gw[-1][1])
        full = load(ELD + f"/{k}.mp3")    # decodifica o arquivo uma vez só
        # pontos de corte: no meio da pausa antes de cada âncora
        cuts = [p_a]
        for (e0, _) in anchors[1:]:
            prev = max([t[3] for t in ews if t[3] <= e0 + 1e-6] or [e0])
            cuts.append((prev + e0) / 2)
        cuts.append(p_b)
        for i in range(len(anchors)):
            e0, g0 = anchors[i]
            if i == len(anchors) - 1:
                ee, ge = end_map
                tempo = min(max((ee - e0) / max(ge - g0, 0.2), TMIN), TMAX) if ge > g0 else 1.0
            else:
                e1, g1 = anchors[i + 1]
                tempo = min(max((e1 - e0) / max(g1 - g0, 0.2), TMIN), TMAX)
            a0, b0 = cuts[i], cuts[i + 1]
            seg = stretch(full[int(a0 * SR):int(b0 * SR)].copy(), tempo)
            lead = (e0 - a0) / tempo
            place = max(g0 - lead, 0)
            if place + lead < last_speech + 0.04:          # nunca sobrepor fala com fala
                place = last_speech + 0.04 - lead
            s0 = int(place * SR)
            fade = min(len(seg) // 2, int(0.025 * SR))
            seg = seg.copy(); seg[:fade] *= np.linspace(0, 1, fade); seg[-fade:] *= np.linspace(1, 0, fade)
            track[s0:s0 + len(seg)] += seg[:max(0, len(track) - s0)]
            for t in ews:
                if a0 <= t[2] < b0:
                    words.append([round(place + (t[2] - a0) / tempo, 3), round(place + (t[3] - a0) / tempo, 3), t[4]])
                    last_speech = max(last_speech, place + (t[3] - a0) / tempo)
            last_end = place + len(seg) / SR
            e1 = b0
            print(f"  clipe {n:02d} {k} pedaço {i}: EL {a0:5.2f}-{e1:5.2f}s -> entra em {place:5.2f}s  tempo x{tempo:.2f}")
    # depois da última fala, mantém os sons do Grok (risadas, latidos, vento) — sem a voz dele
    g = load(U + f, video=True)
    st = int((max(gw[-1][1] + 0.15, last_end + 0.05)) * SR)
    if st < len(g):
        g2 = g.copy(); g2[:st] = 0
        fi = min(int(0.08 * SR), len(g2) - st); g2[st:st + fi] *= np.linspace(0, 1, fi)
        r = min(len(track), len(g2)); track[:r] += g2[:r] * (0.9 if n == len(files) else 0.7)
    track = track[:int(D * SR)]
    pk = np.abs(track).max()
    if pk > 0.99: track *= 0.99 / pk
    pcm = (np.repeat(track[:, None], 2, axis=1) * 32767).astype("<i2").tobytes()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "-", SC + f"/el/c{n:02d}.wav"],
                   input=pcm, check=True)
    words.sort()
    if words: print(f"  >> clipe {n:02d}: voz termina {words[-1][1]-gw[-1][1]:+.2f}s em relação à boca (fim do clipe {D:.2f}s, voz até {words[-1][1]:.2f}s)")
    out_words.append({"n": n, "file": f, "words": words})
json.dump(out_words, open(SC + "/words_el.json", "w"), ensure_ascii=False, indent=1)
