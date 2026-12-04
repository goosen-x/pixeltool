import math, sys
from PIL import Image, ImageDraw
sys.path.insert(0, sys.argv[2])
from tvbrand import CARD, F, INK, MUTED, T, arrow, footer, logo, pill
from sysfonts import PI_FONTS, first_font
out = sys.argv[1]
BG = (247, 244, 239)
img = Image.new("RGB", (1200, 800), BG)
d = ImageDraw.Draw(img, "RGBA")
BLUE = T["line"]
PI = lambda s: first_font(PI_FONTS, s)  # в Onest нет π
r = 1.5
S = math.pi * r * r
m = lambda v, k=2: f"{v:.{k}f}".replace(".", ",")
d.text((60, 40), "Площадь круга: формула и пример", font=F(44), fill=INK)
cx, cy, R = 330, 385, 210
d.ellipse([cx - R, cy - R, cx + R, cy + R], fill=(219, 234, 254), outline=BLUE, width=4)
d.ellipse([cx - 7, cy - 7, cx + 7, cy + 7], fill=BLUE)
arrow(d, (cx, cy), (cx + R - 4, cy), BLUE)
pill(d, cx + R / 2, cy - 40, "r = 1,5 м", F(30), T["pill_bg"], T["pill_fg"], pad=(18, 9))
arrow(d, (cx - R + 4, cy + R + 32), (cx + R - 4, cy + R + 32), MUTED, dashed=True)
d.text((cx, cy + R + 66), "диаметр d = 2r = 3 м", font=F(26, False), fill=MUTED, anchor="mm")
x0, y0, x1, y1 = 650, 170, 1150, 600
d.rounded_rectangle([x0, y0, x1, y1], radius=22, fill=CARD)
d.text((x0 + 32, y0 + 30), "Площадь круга", font=F(40), fill=INK)
d.rounded_rectangle([x0 + 32, y0 + 100, x1 - 32, y0 + 184], radius=16, fill=(37, 99, 235, 255))
parts = [("S = ", F(46)), ("π", PI(48)), (" · r²", F(46))]
x = (x0 + x1) / 2 - sum(d.textlength(t, font=f) for t, f in parts) / 2
for t, f in parts:
    d.text((x, y0 + 142), t, font=f, fill=(255, 255, 255, 255), anchor="lm")
    x += d.textlength(t, font=f)
d.text((x0 + 32, y0 + 220), "Пример:", font=F(26), fill=MUTED)
d.text((x0 + 32, y0 + 262), "S = 3,14 · 1,5²", font=F(32, False), fill=INK)
d.text((x0 + 32, y0 + 312), f"S = {m(S)} м²", font=F(44), fill=BLUE)
d.text((x0 + 32, y0 + 372), "через диаметр: S = 3,14 · d² / 4", font=F(26, False), fill=INK)
footer(d, "pixeltool.pro · калькулятор площади круга")
logo(d, 1160, 724)
img.save(out, quality=85, method=6)
