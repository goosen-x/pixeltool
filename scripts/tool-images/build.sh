#!/usr/bin/env bash
# Перегенерирует картинки зодиака, азбуки Морзе, цилиндра и круга
# в public/images/tools/. Без аргументов рисует всё, иначе только названные
# группы: zodiac, morse, cylinder, circle.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
brand="$here/../tv-size-images"   # tvbrand.py и шрифт Onest общие с tv-size
pub="$here/../../public/images/tools"
groups="${*:-zodiac morse cylinder circle}"

for g in $groups; do
	case "$g" in
	zodiac)
		mkdir -p "$pub/zodiac-sign"
		python3 "$here/zodiac_img.py" "$here/sky.jpg" "$pub/zodiac-sign/znaki-zodiaka-po-datam.webp" "$brand"
		# id как в lib/constants/zodiac-pages.ts, имя как в SIGNS генератора
		while read -r id name; do
			python3 "$here/zodiac_img.py" "$here/sky.jpg" "$pub/zodiac-sign/zodiac-$id.webp" "$brand" "$name"
		done <<-'SIGNS'
			oven Овен
			telets Телец
			bliznetsy Близнецы
			rak Рак
			lev Лев
			deva Дева
			vesy Весы
			skorpion Скорпион
			strelets Стрелец
			kozerog Козерог
			vodoley Водолей
			ryby Рыбы
		SIGNS
		;;
	morse)
		mkdir -p "$pub/morse-code-translator"
		python3 "$here/morse_img.py" "$pub/morse-code-translator/azbuka-morze-russkiy.webp" "$brand"
		python3 "$here/morse_img.py" "$pub/morse-code-translator/azbuka-morze-latinica.webp" "$brand" en
		;;
	cylinder)
		mkdir -p "$pub/volume-calculator"
		python3 "$here/cyl_img.py" "$here/cyl.jpg" "$pub/volume-calculator/obem-cilindra.webp" "$brand"
		;;
	circle)
		mkdir -p "$pub/area-calculator"
		python3 "$here/circle_img.py" "$pub/area-calculator/ploshchad-kruga.webp" "$brand"
		;;
	*)
		echo "Неизвестная группа: $g (есть zodiac, morse, cylinder, circle)" >&2
		exit 1
		;;
	esac
	echo "$g готово"
done
