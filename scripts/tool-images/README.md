# Картинки для зодиака, азбуки Морзе, цилиндра и круга

Все 1200×800, WebP, в том же стиле, что картинки tv-size (см.
`scripts/tv-size-images/`).

| Файл в `public/images/tools/`                      | Страница                                                            |
| -------------------------------------------------- | ------------------------------------------------------------------- |
| `zodiac-sign/znaki-zodiaka-po-datam.webp`          | `/tools/zodiac-sign`, все 12 знаков                                 |
| `zodiac-sign/zodiac-<id>.webp`                     | `/tools/zodiac-sign/<id>`, id как в `lib/constants/zodiac-pages.ts` |
| `morse-code-translator/azbuka-morze-russkiy.webp`  | `/tools/morse-code-translator`, русский алфавит и цифры             |
| `morse-code-translator/azbuka-morze-latinica.webp` | там же, латиница и цифры                                            |
| `volume-calculator/obem-cilindra.webp`             | `/tools/volume-calculator/cilindra`                                 |
| `area-calculator/ploshchad-kruga.webp`             | `/tools/area-calculator/kruga`                                      |

Пути, alt, подписи и JSON-LD страницы берут из `lib/constants/tool-images.ts`.
Добавили картинку — допишите её туда.

## Откуда что

- `sky.jpg` (звёздное небо) и `cyl.jpg` (металлический цилиндр) сгенерированы
  нейросетью. Исходники были PNG 1536×1024, сюда положены JPEG того же размера:
  скрипт всё равно уменьшает фон до 1200×800.
- Даты знаков в `zodiac_img.py` записаны руками и совпадают с `ZODIAC_SIGNS` из
  `lib/utils/zodiac.ts`. Поменяли границу там — поменяйте и здесь.
- Коды Морзе в `morse_img.py` совпадают с `lib/utils/morse-code.ts`.
- Числа на цилиндре и круге считаются в скрипте (`math.pi`), положение цилиндра
  на фото задано константами `L, R, TOP, BOT` в `cyl_img.py`. Сменили фото —
  поправьте их.
- Шрифт Onest, цвета, подвал и логотип берутся из
  `scripts/tv-size-images/tvbrand.py`, второй копии нет.
- В Onest нет π и символов зодиака. Их рисует системный шрифт, см.
  `sysfonts.py`: на macOS это Arial Bold и Apple Symbols, а на Linux DejaVu Sans
  (`apt install fonts-dejavu-core`). Картинки в репозитории нарисованы на macOS.
  Если перерисовать их на Linux, значки зодиака и π будут чуть другого
  начертания, всё остальное совпадёт.

## Как перегенерировать

Нужны Python 3 и Pillow (`pip install pillow`).

```bash
scripts/tool-images/build.sh                 # всё: 17 картинок
scripts/tool-images/build.sh zodiac morse    # только некоторые группы
```

Группы: `zodiac`, `morse`, `cylinder`, `circle`. Скрипт перезаписывает файлы в
`public/images/tools/`.

Одна картинка вручную (последний аргумент `zodiac_img.py`, имя знака, рисует
одиночную картинку):

```bash
python3 scripts/tool-images/zodiac_img.py scripts/tool-images/sky.jpg /tmp/lev.webp scripts/tv-size-images Лев
python3 scripts/tool-images/morse_img.py /tmp/lat.webp scripts/tv-size-images en
```
