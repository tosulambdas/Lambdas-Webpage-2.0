#!/bin/sh
# Makes the small portraits used by the Uji family tree.
# Run after adding or replacing a photo in images/bros/:
#   docker compose exec site sh _tools/uji-thumbs.sh
cd "$(dirname "$0")/.." || exit 1
out=images/bros/thumbs
mkdir -p "$out"
for src in images/bros/*.webp images/background.JPG; do
  dest="$out/$(basename "$src")"
  # the chapter photo at the top of the tree
  [ "$src" = images/background.JPG ] && dest="$out/root.webp"
  convert -quiet "$src" -auto-orient -thumbnail '192x192^' -gravity center -extent 192x192 -strip -quality 80 "$dest" \
    || echo "could not convert $src"
done
# match the owner of images/bros so files made inside Docker stay editable
chown -R --reference=images/bros "$out"
echo "$(ls "$out" | wc -l) thumbnails in $out"
