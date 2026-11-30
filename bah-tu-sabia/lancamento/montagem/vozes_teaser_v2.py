"""Troca as falas do Grok pelas do ElevenLabs no teaser v2, frase por frase, no tempo da boca.

Cada frase do ElevenLabs é recortada no trecho com som, acelerada ou desacelerada de leve (atempo,
0,8x a 1,25x) para durar o mesmo que a frase do Grok e colocada no início dela. O áudio do Grok
continua em tudo que NÃO é fala (risadas, latidos, passos, vento): só os trechos das falas são silenciados.
Uso: python3 vozes_teaser_v2.py <v1.mp4> <v2.mp4> <pasta_audios_el> <saida_v1.mp4> <saida_v2.mp4>
"""
import sys, subprocess
import numpy as np

V1, V2, ELD, O1, O2 = sys.argv[1:6]
SR = 48000
# (arquivo, início e fim no ElevenLabs em s — None = tudo, início e fim da frase na boca do Grok)
FRASES = {
    "v1": [("L1", 0.0, 1.62, 3.45, 4.55),          # Piá: "Não, não!" (sem o 3º "Não!" extra)
           ("L2", 0.0, None, 5.18, 6.84, 1.35),    # Guria: "Piá! Devolve a minha boneca!" (inteira: dividir causava sobreposição)
           ("L3", 0.0, None, 7.24, 7.84)],         #        "Devolve!"
    "v2": [("L4", 0.0, 0.74, 0.45, 1.10),          # Lauro: "Bah..."
           ("L4", 0.76, 1.40, 1.40, 1.75),         #        "é."
           ("L4", 1.95, None, 2.44, 4.00),         #        "Agora a gente ganhou vida."
           ("L5", 0.0, 1.75, 5.26, 6.90),          #        "Vou te contar um segredo:"
           ("L5", 1.75, None, 7.30, 9.26),         #        "o próximo vídeo já tá pronto."
           ("L6", 0.0, None, 11.00, 12.66)],       #        "Segue a gente pra não perder!"
}

def load(path, video=False):
    cmd = ["ffmpeg", "-v", "error", "-i", path] + (["-map", "0:a"] if video else []) + ["-ac", "1", "-ar", str(SR), "-f", "f32le", "-"]
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).copy()

def trim(x):
    """recorta o silêncio do começo e do fim (limiar de energia), com 40 ms de folga."""
    w = int(0.01 * SR); e = np.array([np.sqrt((x[i:i + w] ** 2).mean()) for i in range(0, max(1, len(x) - w), w)])
    on = np.where(e > max(e.max() * 0.06, 1e-4))[0]
    if not len(on): return x
    a = max(0, (on[0] - 4) * w); b = min(len(x), (on[-1] + 5) * w)
    return x[a:b]

def stretch(x, tempo):   # atempo: mantém o timbre
    if abs(tempo - 1) < 0.02: return x
    p = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", f"atempo={tempo:.4f}",
                        "-f", "f32le", "-"], input=x.tobytes(), capture_output=True, check=True)
    return np.frombuffer(p.stdout, np.float32)

def fade(n, up=True):
    r = np.linspace(0, 1, n); return r if up else r[::-1]

for key, vid, out in (("v1", V1, O1), ("v2", V2, O2)):
    g = load(vid, video=True)
    gain = np.ones(len(g))
    voz = np.zeros(len(g) + SR)
    fim_anterior = 0.0
    for fr in FRASES[key]:
        k, ea, eb, ga, gb = fr[:5]; tmax = fr[5] if len(fr) > 5 else 1.25
        full = load(f"{ELD}/{k}.mp3")
        seg = trim(full[int(ea * SR):int(eb * SR) if eb else len(full)])
        tempo = min(max(len(seg) / SR / (gb - ga), 0.80), tmax)
        st = stretch(seg, tempo)
        f = int(0.012 * SR); st = st.copy(); st[:f] *= fade(f); st[-f:] *= fade(f, False)
        inicio = max(ga - 0.03, fim_anterior + 0.04)            # nunca encosta na fala anterior
        s0 = int(inicio * SR); fim_anterior = inicio + len(st) / SR
        voz[s0:s0 + len(st)] += st[:max(0, len(voz) - s0)]
        # silencia a fala do Grok nesse trecho (com rampas suaves)
        a, b = int((ga - 0.10) * SR), int((max(gb, ga + len(st) / SR) + 0.12) * SR)
        r = int(0.03 * SR)
        gain[max(0, a):min(len(g), b)] = 0
        if a - r > 0: gain[a - r:a] = np.minimum(gain[a - r:a], fade(r, False))
        if b + r < len(g): gain[b:b + r] = np.minimum(gain[b:b + r], fade(r))
        print(f"  {key} {k} {ea:.2f}-{eb if eb else 'fim'} -> {ga:.2f}-{gb:.2f}s  tempo x{tempo:.2f}  (voz {len(st)/SR:.2f}s)")
    mix = g * gain + voz[:len(g)]
    pk = np.abs(mix).max()
    if pk > 0.98: mix *= 0.98 / pk
    pcm = (np.repeat(mix[:, None], 2, axis=1) * 32767).astype("<i2").tobytes()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "-", out + ".wav"], input=pcm, check=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", vid, "-i", out + ".wav", "-map", "0:v:0", "-map", "1:a", "-c:v", "copy",
                    "-c:a", "aac", "-b:a", "256k", "-shortest", out], check=True)
print("ok")
