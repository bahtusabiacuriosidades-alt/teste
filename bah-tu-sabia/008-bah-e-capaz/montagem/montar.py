import json, subprocess, glob, os
SC="/tmp/claude-0/-home-user-teste/02ddc91f-4a61-5968-a3c3-366943ab36f5/scratchpad"
U="/root/.claude/uploads/02ddc91f-4a61-5968-a3c3-366943ab36f5/"
W=SC+"/edit3"; os.makedirs(W,exist_ok=True)
words=json.load(open(SC+"/words.json"))
# (clip, start, end, frame) — cortes no ritmo da fala
SEG=[("dbfc52b3",0.00,5.55,None),
     ("f4cb11fe",1.45,4.15,None),
     ("7e999326",1.00,6.50,None),
     ("ac9ae5d3",0.62,1.45,None),("ac9ae5d3",2.40,6.65,("BAH!","= QUE INCRÍVEL!")),
     ("2f8b5333",0.45,1.25,None),("2f8b5333",2.90,6.45,("BAH…","= QUE PENA")),
     ("f1d902d9",0.48,1.35,None),("f1d902d9",2.00,5.85,("BAH!","= PARA COM ISSO!"))]
def run(c): subprocess.run(c,check=True)
lst=open(W+"/list.txt","w"); t=0.0; mapped=[]; frames=[]
for i,(k,a,b,fr) in enumerate(SEG):
    f=glob.glob(U+k+"-*.mp4")[0]; d=b-a; o=f"{W}/s{i}.mp4"
    run(["ffmpeg","-v","error","-y","-ss",f"{a}","-t",f"{d}","-i",f,
         "-vf","scale=720:-2,crop=720:1280,fps=24,setsar=1,format=yuv420p",
         "-af",f"aresample=48000,aformat=channel_layouts=stereo,afade=t=in:d=0.02,afade=t=out:st={d-0.03:.3f}:d=0.03",
         "-c:v","libx264","-crf","16","-preset","fast","-c:a","pcm_s16le","-f","mov",o.replace(".mp4",".mov")])
    lst.write(f"file '{o.replace('.mp4','.mov')}'\n")
    for ws,we,w in words[k]:
        if ws>=a-0.05 and we<=b+0.1: mapped.append((t+max(ws-a,0),t+min(we-a,d),w))
    if fr: frames.append((t,t+d,fr))
    t+=d
lst.close(); TOTAL=t
run(["ffmpeg","-v","error","-y","-f","concat","-safe","0","-i",W+"/list.txt","-c:v","copy","-c:a","pcm_s16le",W+"/cut.mov"])
# ---------- ASS ----------
def ts(x):
    x=max(x,0); h=int(x//3600); m=int(x%3600//60); s=x%60
    return f"{h}:{m:02d}:{s:05.2f}"
MUS="&H21A0D9&"
def fala(w):
    u=w.upper()
    core=u.strip(",.!?…")
    if core in ("BAH","CAPAZ"): return "{\\c"+MUS+"}"+u+"{\\c&HFFFFFF&}"
    return u
# chunks: até 3 palavras, quebra em pontuação ou pausa
chunks=[]; cur=[]
for j,(s,e,w) in enumerate(mapped):
    if cur and (len(cur)>=3 or s-cur[-1][1]>0.35): chunks.append(cur); cur=[]
    cur.append((s,e,w))
    if w[-1] in ",.!?": chunks.append(cur); cur=[]
if cur: chunks.append(cur)
ev=[]
for j,c in enumerate(chunks):
    s=c[0][0]; e=c[-1][1]+0.12
    if j+1<len(chunks): e=min(max(e,s+0.45), chunks[j+1][0][0])
    txt=" ".join(fala(w) for _,_,w in c)
    ev.append(f"Dialogue: 1,{ts(s)},{ts(e)},Fala,,0,0,0,,{{\\fscx85\\fscy85\\t(0,90,\\fscx100\\fscy100)}}{txt}")
def rrect(x,y,w,h,r):
    k=0.55*r
    return (f"m {x+r} {y} l {x+w-r} {y} b {x+w-r+k} {y} {x+w} {y+r-k} {x+w} {y+r} "
            f"l {x+w} {y+h-r} b {x+w} {y+h-r+k} {x+w-r+k} {y+h} {x+w-r} {y+h} "
            f"l {x+r} {y+h} b {x+r-k} {y+h} {x} {y+h-r+k} {x} {y+h-r} "
            f"l {x} {y+r} b {x} {y+r-k} {x+r-k} {y} {x+r} {y}")
for s,e,(big,small) in frames:
    pop="\\fad(120,120)"
    ev.append(f"Dialogue: 2,{ts(s)},{ts(e)},Moldura,,0,0,0,,{{\\an7\\pos(0,0){pop}\\p1}}{rrect(60,600,600,250,34)}{{\\p0}}")
    ev.append(f"Dialogue: 3,{ts(s)},{ts(e)},Grande,,0,0,0,,{{\\an5\\pos(360,690){pop}\\fscx70\\fscy70\\t(0,140,\\fscx100\\fscy100)}}{big}")
    ev.append(f"Dialogue: 3,{ts(s)},{ts(e)},Sentido,,0,0,0,,{{\\an5\\pos(360,795){pop}}}{small}")
ass=f"""[Script Info]
ScriptType: v4.00+
PlayResX: 720
PlayResY: 1280
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Fala,Inter Display Black,58,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,0,0,0,0,100,100,0,0,1,5,2,2,40,40,150,1
Style: Moldura,Inter Display Black,10,&H30102030,&H30102030,{MUS.replace('&H','&H00')},&H00000000,0,0,0,0,100,100,0,0,1,7,0,7,0,0,0,1
Style: Grande,Inter Display Black,104,{MUS.replace('&H','&H00')},&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,2,0,1,6,0,5,0,0,0,1
Style: Sentido,Inter Display Black,50,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,4,0,5,0,0,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""+"\n".join(ev)+"\n"
open(W+"/legendas.ass","w").write(ass)
print("TOTAL",round(TOTAL,2)); print("\n".join(" ".join(w for _,_,w in c) for c in chunks))
