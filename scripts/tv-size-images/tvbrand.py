"""Общее оформление картинок tv-size: цвета лого pixeltool, шрифты, лого в углу, стрелки."""
import math
from PIL import ImageFont

LOGO = [(0, 0, "#E84330"), (1, 0, "#FD850F"), (2, 0, "#FFCD00"), (0, 1, "#FD850F"), (1, 1, "#FFCD00"),
        (2, 1, "#70C727"), (0, 2, "#FFCD00"), (1, 2, "#70C727"), (2, 2, "#2D96D7")]
INK = (43, 36, 32, 255)          # тёплый графит, под бежевую комнату
ACC = (214, 84, 16, 255)         # оранжевый из лого, затемнён для читаемости
YEL = (255, 205, 0, 255)         # жёлтый из лого
CARD = (255, 251, 245, 235)      # тёплый белый
MUTED = (110, 98, 88, 255)
import os
ONEST = os.path.join(os.path.dirname(os.path.abspath(__file__)), "fonts", "Onest.ttf")   # шрифт сайта


def F(size, bold=True):
    f = ImageFont.truetype(ONEST, size)
    f.set_variation_by_axes([700 if bold else 450])
    return f


THEMES = {  # цвета обозначений: линии, цифры, плашки, диагональ
    "graphite": dict(line=(43, 36, 32, 255), num=(43, 36, 32, 255), sub=(43, 36, 32, 255),
                     pill_bg=(255, 255, 255, 240), pill_fg=(43, 36, 32, 255),
                     diag=(255, 255, 255, 235), diag_bg=(255, 255, 255, 245), diag_fg=(43, 36, 32, 255)),
    "blue": dict(line=(37, 99, 235, 255), num=(37, 99, 235, 255), sub=(37, 99, 235, 255),
                 pill_bg=(255, 255, 255, 240), pill_fg=(37, 99, 235, 255),
                 diag=(255, 255, 255, 235), diag_bg=(37, 99, 235, 255), diag_fg=(255, 255, 255, 255)),
    "black": dict(line=(28, 25, 23, 255), num=(28, 25, 23, 255), sub=(120, 105, 92, 255),
                  pill_bg=(28, 25, 23, 225), pill_fg=(255, 255, 255, 255),
                  diag=(255, 255, 255, 235), diag_bg=(255, 255, 255, 245), diag_fg=(28, 25, 23, 255)),
}
T = THEMES[os.environ.get("TV_THEME", "blue")]
fmt = lambda v: f"{v:.1f}".replace(".", ",")


def inches(n):
    """«32 дюйма», «55 дюймов», «21 дюйм» — как inchesWord в lib/utils/screen-size.ts."""
    if 11 <= n % 100 <= 14:
        return f"{n} дюймов"
    return f"{n} " + {1: "дюйм", 2: "дюйма", 3: "дюйма", 4: "дюйма"}.get(n % 10, "дюймов")


def logo(d, x, y, cell=12, text=True):
    """Лого в карточке: сетка 3×3 и надпись pixeltool. (x, y) — правый верхний угол карточки."""
    font = F(28)
    tw = d.textbbox((0, 0), "pixeltool", font=font)[2] if text else 0
    w = 3 * cell + (14 + tw if text else 0) + 28
    h = 3 * cell + 24
    d.rounded_rectangle([x - w, y, x, y + h], radius=14, fill=CARD)
    gx, gy = x - w + 14, y + 12
    for cx, cy, col in LOGO:
        d.rectangle([gx + cx * cell, gy + cy * cell, gx + (cx + 1) * cell - 1, gy + (cy + 1) * cell - 1], fill=col)
    if text:
        d.text((gx + 3 * cell + 14, y + h / 2), "pixeltool", font=font, fill=INK, anchor="lm")


def arrow(d, a, b, col, wdt=5, head=16, dashed=False):
    ang = math.atan2(b[1] - a[1], b[0] - a[0])
    if dashed:
        L = math.dist(a, b); n = int(L // 22)
        for i in range(n):
            t0, t1 = i / n, (i + 0.55) / n
            d.line([(a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0),
                    (a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1)], fill=col, width=wdt)
    else:
        d.line([a, b], fill=col, width=wdt)
    for p, s in ((b, 1), (a, -1)):
        for da in (0.45, -0.45):
            d.line([p, (p[0] - s * head * math.cos(ang + da), p[1] - s * head * math.sin(ang + da))], fill=col, width=wdt)


def pill(d, cx, cy, text, font, bg, fg, pad=(20, 10)):
    tw, th = d.textbbox((0, 0), text, font=font)[2:]
    d.rounded_rectangle([cx - tw / 2 - pad[0], cy - th / 2 - pad[1], cx + tw / 2 + pad[0], cy + th / 2 + pad[1] + 4],
                        radius=th, fill=bg)
    d.text((cx, cy + 2), text, font=font, fill=fg, anchor="mm")


def footer(d, text="pixeltool.pro · калькулятор любой диагонали"):
    font = F(24, False)
    tw = d.textbbox((0, 0), text, font=font)[2]
    d.rounded_rectangle([40, 740, 40 + tw + 36, 784], radius=12, fill=CARD)
    d.text((58, 762), text, font=font, fill=MUTED, anchor="lm")
