#!/usr/bin/env bash
# Перегенерирует все 16 картинок tv-size в public/images/tools/tv-size/.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
out="$here/../../public/images/tools/tv-size"
mkdir -p "$out"
for n in ${SIZES:-32 40 43 50 55 65 75 85}; do
	python3 "$here/tv_size_img.py" "$here/room.jpg" "$n" "$out/televizor-$n-dyuymov-razmery.webp" "$here"
	python3 "$here/tv_distance_img.py" "$here/distance.jpg" "$n" "$out/televizor-$n-dyuymov-rasstoyanie.webp" "$here"
	echo "$n″ готово"
done
