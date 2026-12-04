"""Системные шрифты для знаков, которых нет в Onest (π и символы зодиака).

Картинки в public/ нарисованы на macOS: Arial Bold для π и Apple Symbols для
♈…♓. На Linux этих файлов нет, поэтому дальше по списку идёт DejaVu Sans
(пакет fonts-dejavu-core). Глифы у DejaVu немного другие, так что картинка,
перерисованная на Linux, будет отличаться от закоммиченной начертанием знаков.
"""
from PIL import ImageFont

PI_FONTS = [
    "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
]
SYMBOL_FONTS = [
    "/System/Library/Fonts/Apple Symbols.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
]


def first_font(paths, size):
    for path in paths:
        try:
            return ImageFont.truetype(path, size)
        except OSError:
            continue
    raise SystemExit("Нет ни одного шрифта из списка: " + ", ".join(paths))
