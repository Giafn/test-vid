#!/bin/sh
# Reproducible build for "Gimana Kalau Salju Turun di Indonesia?" (1080x1920, 24fps, -14 LUFS)
set -e
LIB=/home/gn/lemo-opuscar
PROJ="$(cd "$(dirname "$0")" && pwd)"
PY="$LIB/.venv/bin/python"
"$PY" "$PROJ/envgen.py"
python3 "$PROJ/subs.py"
"$PY" "$PROJ/sfx.py"
ffmpeg -y -loglevel error -i "$PROJ/indonesia_snow_puck.wav" -i "$PROJ/out/sfx.wav" -filter_complex "
  [0]aresample=48000,pan=stereo|c0=c0|c1=c0,apad=whole_dur=83.5,asplit[v1][v2];
  [1]volume=0.78[s];
  [s][v2]sidechaincompress=threshold=0.025:ratio=6:attack=15:release=260[sd];
  [v1][sd]amix=inputs=2:normalize=0,atrim=0:83.5" -ar 48000 "$PROJ/out/mix.wav"
node "$LIB/core/render/video.mjs" "$PROJ" --fps 24 --workers 2 --size 1080x1920 --out "$PROJ/out/video.mp4"
sh "$LIB/core/render/mux.sh" "$PROJ/out/video.mp4" "$PROJ/out/mix.wav" "$PROJ/indo-turun-salju.mp4" 24 0
ffmpeg -y -loglevel error -ss 2.6 -i "$PROJ/indo-turun-salju.mp4" -frames:v 1 "$PROJ/poster.jpg"
echo "Build complete: $PROJ/indo-turun-salju.mp4"
