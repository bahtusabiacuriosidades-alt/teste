import subprocess,sys
END = len(sys.argv)>1 and sys.argv[1]=="end"
D = 60.4 if END else 58.4
cues=[("meow",0.4,-8),("pop",2.4,-14),("click",5.2,-8),("meow",5.7,-10),("eca",7.45,-12),
 ("swoosh",8.85,-14),("sand",9.6,-16),("thump",12.85,-6),("thump",13.7,-8),("sand",14.4,-8),("sand",15.9,-12),("pop",14.6,-12),
 ("thump",17.0,-10),("scratch",17.85,-6),("swoosh",18.95,-14),("scratch",19.8,-16),("scratch",21.6,-16),
 ("thump",23.6,-6),("scratch",24.3,-8),("pop",25.54,-12),
 ("thump",27.9,-8),("thump",29.65,-8),("crash",29.9,-6),
 *[("pop",t,-12) for t in (34.3,34.52,34.74,34.96)],*[("thump",t,-14) for t in (35.7,36.2,36.7,37.2)],
 ("meow",38.6,-16),("swoosh",39.5,-12),("thump",39.85,-4),
 ("pop",45.12,-12),("purr",45.9,-12),
 *[("pop",t,-16) for t in (47.0,47.3,47.6,47.9)],("pop",48.9,-12),
 ("party",51.18,-12),("purr",51.6,-8),("meow",53.2,-10),("swoosh",54.0,-14)]
if END: cues += [("click",57.55,-4),("ding",57.62,-10),("swoosh",58.4,-16)]
inputs=["-i","input/voz.mp3","-i","sfx/music1.mp3"]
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
