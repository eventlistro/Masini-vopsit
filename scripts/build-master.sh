#!/usr/bin/env bash
# Lipește cele 7 clipuri MAGI-2 într-un singur film continuu (_source/master.mp4).
# Clipul 06 are o tăietură bruscă la ~2,6 s: îi tăiem începutul, tranziția cade
# exact la granița de capitol (acoperită de titlul de capitol pe site).
set -euo pipefail
cd "$(dirname "$0")/.."
C=clips
ffmpeg -loglevel error -y \
  -i $C/01-impact.mp4 -i $C/02-constatare.mp4 -i $C/03-tinichigerie.mp4 \
  -i $C/04-pregatire.mp4 -i $C/05-vopsire.mp4 -ss 2.64 -i $C/06-polish.mp4 -i $C/07-livrare.mp4 \
  -filter_complex "[0:v][1:v][2:v][3:v][4:v][5:v][6:v]concat=n=7:v=1:a=0,format=yuv420p[v]" \
  -map "[v]" -c:v libx264 -crf 16 -preset slow _source/master.mp4
# Durata fiecărui capitol, pentru src/chapters.js
for f in $C/0*.mp4; do ffprobe -v error -show_entries format=duration -of csv=p=0 "$f"; done
echo "✓ _source/master.mp4 ($(ffprobe -v error -show_entries format=duration -of csv=p=0 _source/master.mp4) s)"
