# Картинки для /tools/tv-size

Две картинки на каждую ходовую диагональ, 1200×800, WebP:

- `televizor-N-dyuymov-razmery.webp`: телевизор на тумбе, поверх ширина, высота и диагональ экрана;
- `televizor-N-dyuymov-rasstoyanie.webp`: комната с диваном и расстояние просмотра для 4K и Full HD.

Готовые файлы лежат в `public/images/tools/tv-size/`, страница берёт их через
`app/tools/(widget)/tv-size/tv-images.ts`.

## Откуда что

- `room.jpg` и `distance.jpg` сгенерированы нейросетью (Codex imagegen). Это фон,
  размеры на нём ничего не значат: телевизор на фото один и тот же для всех диагоналей.
- Все числа считаются формулой, а не берутся с фото. Стороны 16:9 по теореме Пифагора:
  ширина = d · 16/√337, высота = d · 9/√337, где d = N · 2,54 см. Расстояние такое же,
  как в калькуляторе (`lib/utils/screen-size.ts`, `viewingRangeM`): 4K от 1 до 1,5
  диагонали, Full HD от 1,5 до 2,5.
- Шрифт `fonts/Onest.ttf` тот же, что на сайте. Цвет обозначений синий, тема
  переключается переменной `TV_THEME` (`blue`, `graphite`, `black`), см. `tvbrand.py`.
- Положение экрана на `room.jpg` скрипт находит сам по тёмным пикселям, поэтому
  при замене фото телевизор должен стоять примерно по центру кадра.

## Как перегенерировать

Нужны Python 3 и Pillow (`pip install pillow`).

```bash
scripts/tv-size-images/build.sh               # все восемь диагоналей
SIZES="55 65" scripts/tv-size-images/build.sh  # только некоторые
```

Одна картинка вручную:

```bash
python3 scripts/tv-size-images/tv_size_img.py scripts/tv-size-images/room.jpg 55 /tmp/55.webp
```

Если добавляете диагональ, допишите её в `TV_IMAGE_DIAGONALS` в `tv-images.ts`.
