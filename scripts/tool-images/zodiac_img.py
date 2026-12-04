import sys
from PIL import Image, ImageDraw
sys.path.insert(0, sys.argv[3])
from tvbrand import F, footer, logo
from sysfonts import SYMBOL_FONTS, first_font
src, out = sys.argv[1], sys.argv[2]
one = sys.argv[4] if len(sys.argv) > 4 else None    # имя знака — картинка одного знака
SIGNS = [("Овен", "♈", "21 марта — 19 апреля", "Огонь"), ("Телец", "♉", "20 апреля — 20 мая", "Земля"),
         ("Близнецы", "♊", "21 мая — 21 июня", "Воздух"), ("Рак", "♋", "22 июня — 22 июля", "Вода"),
         ("Лев", "♌", "23 июля — 22 августа", "Огонь"), ("Дева", "♍", "23 августа — 22 сентября", "Земля"),
         ("Весы", "♎", "23 сентября — 23 октября", "Воздух"), ("Скорпион", "♏", "24 октября — 22 ноября", "Вода"),
         ("Стрелец", "♐", "23 ноября — 21 декабря", "Огонь"), ("Козерог", "♑", "22 декабря — 20 января", "Земля"),
         ("Водолей", "♒", "21 января — 18 февраля", "Воздух"), ("Рыбы", "♓", "19 февраля — 20 марта", "Вода")]
SYM = lambda s: first_font(SYMBOL_FONTS, s)
WHITE, SOFT, BLUE = (255, 255, 255, 255), (203, 213, 235, 255), (147, 197, 253, 255)
GLASS = (255, 255, 255, 30)
img = Image.open(src).convert("RGB").resize((1200, 800), Image.LANCZOS)
d = ImageDraw.Draw(img, "RGBA")
if not one:
    d.text((60, 40), "Знаки зодиака по датам рождения", font=F(46), fill=WHITE)
    d.text((60, 98), "даты по тропическому зодиаку, границы могут сдвигаться на день", font=F(24, False), fill=SOFT)
    cw, rh, x0, y0 = 262, 186, 60, 150
    for i, (name, sym, dates, el) in enumerate(SIGNS):
        cx, cy = x0 + (i % 4) * (cw + 14), y0 + (i // 4) * rh
        d.rounded_rectangle([cx, cy, cx + cw, cy + rh - 14], radius=18, fill=GLASS, outline=(255, 255, 255, 50))
        d.text((cx + 22, cy + 46), sym, font=SYM(56), fill=BLUE, anchor="lm")
        d.text((cx + 88, cy + 46), name, font=F(30), fill=WHITE, anchor="lm")
        a, b = dates.split(" — ")
        d.text((cx + 22, cy + 106), f"{a} —", font=F(23, False), fill=SOFT, anchor="lm")
        d.text((cx + 22, cy + 138), b, font=F(23, False), fill=SOFT, anchor="lm")
else:
    name, sym, dates, el = next(s for s in SIGNS if s[0] == one)
    d.text((600, 200), sym, font=SYM(200), fill=BLUE, anchor="mm")
    d.text((600, 390), name, font=F(84), fill=WHITE, anchor="mm")
    d.text((600, 485), dates, font=F(52), fill=WHITE, anchor="mm")
    d.text((600, 555), f"стихия — {el.lower()}", font=F(30, False), fill=SOFT, anchor="mm")
footer(d, "pixeltool.pro · узнать знак по дате рождения")
logo(d, 1160, 724)
img.save(out, quality=85, method=6)
