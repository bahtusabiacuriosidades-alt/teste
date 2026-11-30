"""Monta o #008 sequencial: clipes inteiros na ordem, só tira silêncio morto das pontas,
transição suave de 0,15 s, legenda palavra a palavra embaixo e molduras no céu em cima."""
import json, subprocess, os, sys
SC=sys.argv[1]                      # pasta de trabalho
U="/root/.claude/uploads/02ddc91f-4a61-5968-a3c3-366943ab36f5/"
files=[l.strip() for l in open(SC+"/list.txt") if l.strip()]
# VOZ=elevenlabs -> usa as vozes do ElevenLabs alinhadas à boca (alinhar_vozes.py) em vez do áudio do Grok
VOZ=os.environ.get("VOZ","grok")
data=json.load(open(SC+("/words_el.json" if VOZ=="elevenlabs" else "/words.json")))
X=0.15                              # duração da transição
W=SC+("/v3el" if VOZ=="elevenlabs" else "/v3"); os.makedirs(W,exist_ok=True)
def dur(f): return float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f],capture_output=True,text=True).stdout)
# correções do que o transcritor ouviu errado (por clipe); "" apaga a palavra
FIX={}
LAST_FIX={2:{"bate,":"Bah, tchê!"},5:{"ah,":"","uuuf!":""}}
START_OVERRIDE={3:0.8}          # T3: entra já com a Guria girando
END_OVERRIDE={5:5.3}           # T5: pata erguida -> entra o selo
# clipes com pop-up do Grok ficam inteiros (dá tempo de ler o pop-up)
END_OVERRIDE.update({1:4.8, 2:4.3, 3:5.0, 4:4.4})   # mais dinâmico: corta o tempo parado (cartões ainda ficam ~3 s)
FREEZE={}                      # (antigo) congelar último quadro com zoom
SELO={5:3.2}
SPEED={1:1.3}                  # acelera só a abertura (sem fala): ritmo sem mexer na voz
SELO_IMG=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','referencias','selo-aprovado-pelo-cusco.jpg')
SELO_PY=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','008-bah-e-capaz','montagem','selo_final.py')
segs=[]
for n,(f,d) in enumerate(zip(files,data),1):
    D=dur(U+f); ws=d["words"]
    # corrige início "esticado" do Whisper (palavra começando em 0 com duração longa)
    ws=[[max(s,e-0.6) if e-s>0.8 else s,e,w] for s,e,w in ws]
    lw=ws[-1][1] if ws else D
    a=START_OVERRIDE.get(n, 0.0)   # só corta o começo quando indicado: as viradas de câmera ficam
    b=min(D, END_OVERRIDE.get(n, D if n==len(files) or not ws else (min(D,lw+0.8) if D-lw>1.0 else D)))
    segs.append(dict(n=n,f=f,a=round(a,2),b=round(b,2),words=ws))
# --- corta e normaliza cada clipe
VF="scale=720:-2:flags=lanczos,crop=720:1280,fps=24,setsar=1,format=yuv420p"
AF="aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000"
for s in segs:
    d=s["b"]-s["a"]; s["d"]=d; out=f"{W}/s{s['n']:02d}.mov"
    if VOZ=="elevenlabs":
        subprocess.run(["ffmpeg","-v","error","-y","-ss",f"{s['a']}","-t",f"{d}","-i",U+s["f"],
          "-ss",f"{s['a']}","-t",f"{d}","-i",f"{SC}/el/c{s['n']:02d}.wav","-map","0:v:0","-map","1:a","-vf",VF,"-af","aresample=48000,aformat=channel_layouts=stereo",
          "-c:v","libx264","-crf","14","-preset","fast","-c:a","pcm_s16le",out],check=True,stdin=subprocess.DEVNULL)
    else:
        subprocess.run(["ffmpeg","-v","error","-y","-ss",f"{s['a']}","-t",f"{d}","-i",U+s["f"],"-vf",VF,"-af",AF,
          "-c:v","libx264","-crf","14","-preset","fast","-c:a","pcm_s16le",out],check=True,stdin=subprocess.DEVNULL)
    if s["n"] in SPEED:
        k=SPEED[s["n"]]
        subprocess.run(["ffmpeg","-v","error","-y","-i",out,"-filter_complex",f"[0:v]setpts=PTS/{k},fps=24[v];[0:a]atempo={k}[a]",
          "-map","[v]","-map","[a]","-c:v","libx264","-crf","14","-preset","fast","-c:a","pcm_s16le",out+".sp.mov"],check=True)
        os.replace(out+".sp.mov",out); s["d"]=dur(out)
    if s["n"] in SELO:              # selo em HD carimbando a tela sobre o último quadro
        subprocess.run(["ffmpeg","-v","error","-y","-sseof","-0.05","-i",out,"-frames:v","1","-update","1",W+"/last.png"],check=True)
        subprocess.run([sys.executable,SELO_PY,SELO_IMG,W+"/last.png",W+"/selo.mov",str(SELO[s["n"]])],check=True)
        open(W+"/fz.txt","w").write(f"file '{out}'\nfile '{W}/selo.mov'\n")
        subprocess.run(["ffmpeg","-v","error","-y","-f","concat","-safe","0","-i",W+"/fz.txt","-c","copy",out+".tmp.mov"],check=True)
        os.replace(out+".tmp.mov",out); s["d"]=dur(out)
    if s["n"] in FREEZE:            # quadro final congelado com zoom lento + fade
        fd,cx,cy=FREEZE[s["n"]]; nf=int(fd*24); s["freeze"]=(s["d"],fd,cx,cy)
        subprocess.run(["ffmpeg","-v","error","-y","-sseof","-0.05","-i",out,"-frames:v","1","-update","1",W+"/last.png"],check=True)
        z=f"1+0.05*on/{nf}"
        subprocess.run(["ffmpeg","-v","error","-y","-i",W+"/last.png","-f","lavfi","-t",f"{fd}","-i","anullsrc=r=48000:cl=stereo",
          "-filter_complex",f"[0:v]scale=2880:5120:flags=lanczos,zoompan=z='{z}':x='{cx*4}-{cx*4}/zoom':y='{cy*4}-{cy*4}/zoom':d={nf}:s=720x1280:fps=24,"
          f"fade=t=out:st={fd-0.45}:d=0.45,setsar=1,format=yuv420p[v]","-map","[v]","-map","1:a",
          "-c:v","libx264","-crf","14","-preset","fast","-c:a","pcm_s16le","-t",f"{fd}",W+"/freeze.mov"],check=True)
        open(W+"/fz.txt","w").write(f"file '{out}'\nfile '{W}/freeze.mov'\n")
        subprocess.run(["ffmpeg","-v","error","-y","-f","concat","-safe","0","-i",W+"/fz.txt","-c","copy",out+".tmp.mov"],check=True)
        os.replace(out+".tmp.mov",out); s["d"]+=fd
# --- junta com xfade/acrossfade
inp=[]; fc=[]; off=0.0; starts=[0.0]
for s in segs: inp+=["-i",f"{W}/s{s['n']:02d}.mov"]
vl="0:v"
for k in range(1,len(segs)):
    off+=segs[k-1]["d"]-X; starts.append(off)
    fc.append(f"[{vl}][{k}:v]xfade=transition=fade:duration={X}:offset={off:.3f}[v{k}]")
    vl=f"v{k}"
# áudio: cada clipe entra na posição exata da linha do tempo, somando (sem acrossfade,
# que abafava a primeira sílaba quando a fala começa colada no início do clipe)
for k in range(len(segs)):
    ms=int(round(starts[k]*1000)); fc.append(f"[{k}:a]adelay={ms}|{ms}[d{k}]")
fc.append("".join(f"[d{k}]" for k in range(len(segs)))+f"amix=inputs={len(segs)}:normalize=0:duration=longest[am]")
al="am"
subprocess.run(["ffmpeg","-v","error","-y",*inp,"-filter_complex",";".join(fc),"-map",f"[{vl}]","-map",f"[{al}]","-shortest",
   "-c:v","libx264","-crf","16","-preset","fast","-c:a","pcm_s16le",W+"/cut.mov"],check=True)
TOTAL=dur(W+"/cut.mov")
# --- legendas
def ts(x):
    x=max(x,0); return f"{int(x//3600)}:{int(x%3600//60):02d}:{x%60:05.2f}"
MUS="&H21A0D9&"
def fix(n,w):
    lw=w.lower(); d=LAST_FIX.get(n,{})
    if lw in d: return d[lw]
    return FIX.get(lw, w)
def fala(w):
    u=w.upper(); core=u.strip(",.!?…")
    return "{\\c"+MUS+"}"+u+"{\\c&HFFFFFF&}" if core in ("BAH","CAPAZ") else u
ev=[]
for k,s in enumerate(segs):
    g=lambda t: starts[k]+t-s["a"]
    mw=[(g(a),g(b),fix(s["n"],w)) for a,b,w in s["words"] if a>=s["a"]-0.05 and a<=s["b"]]
    mw=[m for m in mw if m[2]]
    chunks=[];cur=[]
    for a,b,w in mw:
        if cur and (len(cur)>=3 or a-cur[-1][1]>0.35): chunks.append(cur);cur=[]
        cur.append((a,b,w))
        if w[-1] in ",.!?…": chunks.append(cur);cur=[]
    if cur: chunks.append(cur)
    for j,c in enumerate(chunks):
        a=c[0][0]; b=c[-1][1]+0.15
        if j+1<len(chunks): b=min(max(b,a+0.45),chunks[j+1][0][0])
        else: b=min(max(b,a+0.6), starts[k]+s["d"]-X/2 if k+1<len(segs) else TOTAL)
        ev.append(f"Dialogue: 1,{ts(a)},{ts(b)},Fala,,0,0,0,,{{\\fscx85\\fscy85\\t(0,90,\\fscx100\\fscy100)}}"+" ".join(fala(w) for _,_,w in c))
# --- molduras (clipe, palavra-gatilho ou None, palavra-fim ou None, grande, sentido)
FR=[]   # teaser: os pop-ups vieram desenhados pelo Grok
def rrect(x,y,w,h,r):
    k=0.55*r
    return (f"m {x+r} {y} l {x+w-r} {y} b {x+w-r+k} {y} {x+w} {y+r-k} {x+w} {y+r} l {x+w} {y+h-r} "
            f"b {x+w} {y+h-r+k} {x+w-r+k} {y+h} {x+w-r} {y+h} l {x+r} {y+h} b {x+r-k} {y+h} {x} {y+h-r+k} {x} {y+h-r} "
            f"l {x} {y+r} b {x} {y+r-k} {x+r-k} {y} {x+r} {y}")
for n,w0,w1,big,small in FR:
    k=n-1; s=segs[k]; g=lambda t: starts[k]+t-s["a"]
    ws=[(g(a),g(b),w.lower()) for a,b,w in s["words"]]
    a=next(t for t,_,w in ws if w.strip(",.!?")==w0) if w0 else starts[k]+0.1
    b=next(t for t,_,w in ws if w==w1) if w1 else starts[k]+s["d"]-X
    fsb=min(88,int(620/(0.66*len(big)))); fss=min(48,int(600/(0.6*len(small))))
    pop="\\fad(120,120)"
    ev.append(f"Dialogue: 2,{ts(a)},{ts(b)},Moldura,,0,0,0,,{{\\an7\\pos(0,0){pop}\\p1}}{rrect(40,40,640,190,30)}{{\\p0}}")
    ev.append(f"Dialogue: 3,{ts(a)},{ts(b)},Grande,,0,0,0,,{{\\an5\\pos(360,110){pop}\\fs{fsb}\\fscx70\\fscy70\\t(0,140,\\fscx100\\fscy100)}}{big}")
    ev.append(f"Dialogue: 3,{ts(a)},{ts(b)},Sentido,,0,0,0,,{{\\an5\\pos(360,188){pop}\\fs{fss}}}{small}")
# brilho dourado passando pelo selo no quadro congelado
for k,s in enumerate(segs):
    if "freeze" in s:
        d0,fd,cx,cy=s["freeze"]; t0=starts[k]+d0+0.25; R=358
        circ=" ".join(["m",f"{cx} {cy-R}","b",f"{cx+0.55*R} {cy-R}",f"{cx+R} {cy-0.55*R}",f"{cx+R} {cy}","b",f"{cx+R} {cy+0.55*R}",f"{cx+0.55*R} {cy+R}",f"{cx} {cy+R}",
                       "b",f"{cx-0.55*R} {cy+R}",f"{cx-R} {cy+0.55*R}",f"{cx-R} {cy}","b",f"{cx-R} {cy-0.55*R}",f"{cx-0.55*R} {cy-R}",f"{cx} {cy-R}"])
        for dt,wid,al in ((0.0,70,"&H70&"),(0.12,26,"&H90&")):
            bar=f"m 0 -500 l {wid} -500 l {wid+260} 500 l 260 500"
            ev.append(f"Dialogue: 4,{ts(t0+dt)},{ts(t0+dt+0.9)},Moldura,,0,0,0,,{{\\an7\\clip({circ})\\move({cx-R-300},{cy},{cx+R+60},{cy})\\bord0\\1c&HFFFFFF&\\1a{al}\\blur6\\p1}}{bar}{{\\p0}}")
for k,s in enumerate(segs):
    if s["n"] in SELO:
        t0=starts[k]+END_OVERRIDE[s["n"]]+0.9
        ev.append(f"Dialogue: 5,{ts(t0)},{ts(TOTAL)},Sentido,,0,0,0,,{{\\an5\\pos(360,1185)\\fs50\\c&H21A0D9&\\bord5\\fad(250,300)}}SEGUE PRA MAIS EPISÓDIOS!")
M00=MUS.replace("&H","&H00")
ass=f"""[Script Info]
ScriptType: v4.00+
PlayResX: 720
PlayResY: 1280
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Fala,Inter Display Black,56,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,0,0,0,0,100,100,0,0,1,5,2,2,40,40,110,1
Style: Moldura,Inter Display Black,10,&H30102030,&H30102030,{M00},&H00000000,0,0,0,0,100,100,0,0,1,7,0,7,0,0,0,1
Style: Grande,Inter Display Black,88,{M00},&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,2,0,1,6,0,5,0,0,0,1
Style: Sentido,Inter Display Black,48,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,4,0,5,0,0,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""+"\n".join(ev)+"\n"
open(W+"/legendas.ass","w").write(ass)
for s,st in zip(segs,starts): print(f"{s['n']:02d} corte {s['a']:.2f}-{s['b']:.2f}  entra em {st:6.2f}s")
print("TOTAL",round(TOTAL,2))
