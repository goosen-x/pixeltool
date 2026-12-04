import math, sys
from PIL import Image, ImageDraw
sys.path.insert(0, sys.argv[3])
from tvbrand import CARD, F, INK, MUTED, T, arrow, footer, logo, pill
from sysfonts import PI_FONTS, first_font
src, out = sys.argv[1], sys.argv[2]
img = Image.open(src).convert("RGB").resize((1200, 800), Image.LANCZOS)
d = ImageDraw.Draw(img, "RGBA")
L, R, TOP, BOT = 122, 452, 213, 662          # цилиндр на фото: края и центры верхнего и нижнего оснований
r, h = 0.5, 1.2
V = math.pi * r * r * h
m = lambda v, k=2: f"{v:.{k}f}".replace(".", ",")
BLUE = T["line"]
def litr(n):
    n10, n100 = n % 10, n % 100
    return "литр" if n10 == 1 and n100 != 11 else ("литра" if 2 <= n10 <= 4 and not 12 <= n100 <= 14 else "литров")
arrow(d, (L + 4, TOP), (R - 4, TOP), BLUE)
pill(d, (L + R) / 2, TOP - 58, "диаметр d = 1 м,  r = 0,5 м", F(26), T["pill_bg"], T["pill_fg"], pad=(18, 9))
xh = R + 36
arrow(d, (xh, TOP), (xh, BOT), BLUE)
for y in (TOP, BOT): d.line([(R - 6, y), (xh + 14, y)], fill=BLUE, width=2)
d.text((xh + 20, (TOP + BOT) / 2 - 20), "высота", font=F(24, False), fill=MUTED)
d.text((xh + 20, (TOP + BOT) / 2 + 10), "h = 1,2 м", font=F(34), fill=BLUE)
# карточка с формулой
x0, y0, x1, y1 = 650, 150, 1150, 600
d.rounded_rectangle([x0, y0, x1, y1], radius=22, fill=CARD)
d.text((x0 + 32, y0 + 30), "Объём цилиндра", font=F(40), fill=INK)
d.rounded_rectangle([x0 + 32, y0 + 100, x1 - 32, y0 + 184], radius=16, fill=(37, 99, 235, 255))
PI = first_font(PI_FONTS, 48)   # в Onest нет π
parts = [("V = ", F(46)), ("π", PI), (" · r² · h", F(46))]
tw = sum(d.textlength(t, font=f) for t, f in parts)
x = (x0 + x1) / 2 - tw / 2
for t, f in parts:
    d.text((x, y0 + 142), t, font=f, fill=(255, 255, 255, 255), anchor="lm")
    x += d.textlength(t, font=f)
d.text((x0 + 32, y0 + 220), "Пример:", font=F(26), fill=MUTED)
d.text((x0 + 32, y0 + 262), "V = 3,14 · 0,5² · 1,2", font=F(32, False), fill=INK)
d.text((x0 + 32, y0 + 312), f"V = {m(V)} м³", font=F(44), fill=BLUE)
d.text((x0 + 32, y0 + 372), f"это {round(V * 1000)} {litr(round(V * 1000))}", font=F(30, False), fill=INK)
footer(d, "pixeltool.pro · калькулятор объёма цилиндра")
logo(d, 1160, 724)
img.save(out, quality=85, method=6)
