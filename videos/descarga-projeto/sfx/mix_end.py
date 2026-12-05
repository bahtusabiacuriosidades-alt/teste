import subprocess
D=97.5
cues=[("eca",2.2,-12),
 *[("pop",t,-10) for t in (3.32,4.08,4.7,5.3,5.9)],
 ("icedrop",8.85,-11),("clock",11.0,-15),("pop",16.75,-6),
 ("pop",18.7,-16),("fizz",19.6,-12),("suck",22.9,-12),("frost",26.2,-11),
 ("pop",31.85,-16),("swoosh",33.2,-13),("comp",37.9,-12),("pop",41.25,-16),("comp",42.4,-11),
 ("sizzle",44.9,-13),("pop",52.25,-16),("ouch",54.4,-11),("hiss",59.9,-13),("frost",61.7,-12),
 ("pop",63.45,-16),("swoosh",64.4,-13),("freeze",70.3,-12),("click",74.15,-6),("pop",76.9,-16),
 ("door",82.4,-8),("swoosh",83.4,-14),("party",88.4,-12),("pop",91.0,-8),("swoosh",93.2,-14),("click",94.05,-4),("ding",94.12,-10),("swoosh",94.9,-16)]
inputs=["-i","input/voz.mp3","-i","sfx/music1.mp3"]
f=["[0:a]aformat=sample_rates=44100:channel_layouts=stereo[v]",
   f"[1:a]aformat=sample_rates=44100:channel_layouts=stereo,atempo=0.972,atrim=0:{D},volume=-21dB,afade=t=in:d=1.0,afade=t=out:st={D-2.5}:d=2.5[m]"]
labels=["[v]","[m]"]
for i,(n,t,g) in enumerate(cues):
  inputs+=["-i",f"sfx/{n}.mp3"]; idx=i+2; ms=int(t*1000)
  f.append(f"[{idx}:a]aformat=sample_rates=44100:channel_layouts=stereo,volume={g+8}dB,adelay={ms}|{ms}[s{i}]"); labels.append(f"[s{i}]")
f.append("".join(labels)+f"amix=inputs={len(labels)}:normalize=0:duration=longest,volume=3dB,alimiter=limit=0.95,atrim=0:{D}[out]")
cmd=["ffmpeg","-v","error","-y",*inputs,"-filter_complex",";".join(f),"-map","[out]","-c:a","pcm_s16le","work/mix_end.wav"]
subprocess.run(cmd,check=True); print("ok")
