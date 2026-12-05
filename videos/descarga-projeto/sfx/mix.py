import subprocess,sys
END = len(sys.argv)>1 and sys.argv[1]=="end"
D = 55.2 if END else 53.2
cues=[("click",0.3,-6),("flush",0.5,-10),("pop",2.8,-12),("glub",3.1,-10),
 ("swoosh",4.2,-15),("click",7.0,-8),("pop",7.2,-14),("eca",9.2,-12),
 ("swoosh",10.5,-15),("pop",15.82,-8),("pop",19.3,-14),
 ("swoosh",21.0,-13),("pop",22.6,-12),("pop",24.68,-12),
 ("click",26.85,-4),("flush",27.2,-10),("pop",32.9,-12),("glub",34.3,-8),
 ("refill",35.4,-16),("tic",39.6,-4),("pop",41.0,-12),("pop",43.9,-12),
 ("party",45.96,-12),("swoosh",48.8,-14)]
if END: cues += [("click",52.35,-4),("ding",52.42,-10),("swoosh",53.2,-16)]
inputs=["-i","input/voz.mp3","-i","sfx/music2.mp3"]
f=["[0:a]aformat=sample_rates=44100:channel_layouts=stereo[v]",
   f"[1:a]aformat=sample_rates=44100:channel_layouts=stereo,atrim=0:{D},volume=-21dB,afade=t=in:d=1.0,afade=t=out:st={D-2.5}:d=2.5[m]"]
labels=[]
for i,(n,t,g) in enumerate(cues):
  inputs+=["-i",f"sfx/{n}.mp3"]; idx=i+2; ms=int(t*1000)
  f.append(f"[{idx}:a]aformat=sample_rates=44100:channel_layouts=stereo,volume={g}dB,adelay={ms}|{ms}[s{i}]"); labels.append(f"[s{i}]")
f.append("[v]asplit[v1][vk]")
f.append("".join(labels)+f"amix=inputs={len(labels)}:normalize=0:duration=longest[fx]")
f.append("[fx][vk]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=300[fxd]")
f.append(f"[v1][m][fxd]amix=inputs=3:normalize=0:duration=longest,volume=3dB,alimiter=limit=0.95,atrim=0:{D}[out]")
out="work/mix_end.wav" if END else "work/mix.wav"
subprocess.run(["ffmpeg","-v","error","-y",*inputs,"-filter_complex",";".join(f),"-map","[out]","-c:a","pcm_s16le",out],check=True); print("ok",out)
