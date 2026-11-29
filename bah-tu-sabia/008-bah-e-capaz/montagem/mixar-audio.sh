#!/bin/bash
# Mixa fala (do cut.mov) + música com ducking, com duração exata do vídeo.
# Uso: mixar-audio.sh <cut.mov> <musica.mp3> <legendas.ass> <saida.mp4>
set -e
CUT=$1; M=$2; ASS=$3; OUT=$4; T=$(mktemp -d)
D=$(ffprobe -v error -select_streams v:0 -show_entries stream=duration -of csv=p=0 "$CUT")
ffmpeg -v error -y -i "$CUT" -map 0:a -af "aresample=48000:async=1,apad,atrim=0:$D,loudnorm=I=-14:TP=-1.5:LRA=11" -ar 48000 -ac 2 $T/voz.wav
ffmpeg -v error -y -ss 0.3 -t $D -i "$M" -af "aresample=48000,apad,atrim=0:$D,loudnorm=I=-14:TP=-1.5,volume=-13dB,afade=t=in:d=0.4,afade=t=out:st=$(echo "$D-1.5"|bc):d=1.5" -ar 48000 -ac 2 $T/mus.wav
ffmpeg -v error -y -i $T/voz.wav -i $T/mus.wav -filter_complex "[0:a]asplit=2[voz][sc];[1:a][sc]sidechaincompress=threshold=0.03:ratio=5:attack=20:release=300[musd];[voz][musd]amix=inputs=2:normalize=0:duration=longest,atrim=0:$D,loudnorm=I=-14:TP=-1.5:LRA=11" -ar 48000 -ac 2 $T/mix.wav
ffmpeg -v error -y -i "$CUT" -i $T/mix.wav -filter_complex "[0:v]ass=$ASS:fontsdir=/usr/share/fonts/opentype/inter[v]" -map "[v]" -map 1:a -c:v libx264 -crf 20 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$OUT"
rm -rf $T
