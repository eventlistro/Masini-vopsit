#!/usr/bin/env bash
# Transformă videoul Seedance în secvențele de cadre pentru scrub-ul pe scroll.
# Folosire:
#   npm run frames -- desktop.mp4                 (mobilul = decupaj central din desktop)
#   npm run frames -- desktop.mp4 mobil-9x16.mp4  (video separat, vertical, pentru telefon)
# Variabilă opțională: FPS=20 (implicit)
# Necesită ffmpeg; folosește cwebp (brew install webp) pentru WebP, altfel JPEG.
set -euo pipefail

IN="${1:?Dă calea către video: npm run frames -- desktop.mp4 [mobil.mp4]}"
IN_MOBILE="${2:-}"
FPS="${FPS:-20}"
OUT="$(cd "$(dirname "$0")/.." && pwd)/public/frames"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

if command -v cwebp >/dev/null; then EXT=webp; else EXT=jpg; fi

render() { # $1 = set, $2 = video, $3 = filtru, $4 = calitate
  local dir="$OUT/$1"
  rm -rf "$dir" && mkdir -p "$dir" "$TMP/$1"
  if [ "$EXT" = webp ]; then
    ffmpeg -loglevel error -i "$2" -an -vf "fps=$FPS,$3" "$TMP/$1/f_%04d.png"
    ls "$TMP/$1"/*.png | xargs -P 8 -I{} sh -c \
      'f="{}"; cwebp -quiet -q '"$4"' -m 5 "$f" -o "'"$dir"'/$(basename "${f%.png}").webp"'
  else
    ffmpeg -loglevel error -i "$2" -an -vf "fps=$FPS,$3" -q:v 4 "$dir/f_%04d.jpg"
  fi
}

echo "→ desktop"
render desktop "$IN" "scale='min(1920,iw)':-2:flags=lanczos" 70
echo "→ mobil"
if [ -n "$IN_MOBILE" ]; then
  render mobile "$IN_MOBILE" "scale='min(900,iw)':-2:flags=lanczos" 68
else
  render mobile "$IN" "crop=ih*9/16:ih,scale='min(900,iw)':-2:flags=lanczos" 68
fi

COUNT=$(ls "$OUT/desktop" | wc -l | tr -d ' ')
MCOUNT=$(ls "$OUT/mobile" | wc -l | tr -d ' ')
cat > "$OUT/manifest.json" <<JSON
{ "count": $COUNT, "ext": "$EXT", "dir": "desktop", "mobile": { "dir": "mobile", "count": $MCOUNT } }
JSON

echo "✓ desktop $COUNT cadre ($(du -sh "$OUT/desktop" | cut -f1)) · mobil $MCOUNT cadre ($(du -sh "$OUT/mobile" | cut -f1))"
