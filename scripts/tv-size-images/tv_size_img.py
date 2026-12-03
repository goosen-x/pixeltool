import math, sys
from PIL import Image, ImageDraw
sys.path.insert(0, sys.argv[4]) if len(sys.argv) > 4 else None
from tvbrand import CARD, F, INK, MUTED, T, arrow, fmt, footer, inches, logo, pill
src, n, out = sys.argv[1], int(sys.argv[2]), sys.argv[3]
img = Image.open(src).convert("RGB").resize((1200, 800), Image.LANCZOS)
px = img.load()
dark = lambda x, y: sum(px[x, y]) < 330
col = lambda x: sum(dark(x, y) for y in range(300, 520, 4)) > 12
row = lambda y: sum(dark(x, y) for x in range(420, 780, 4)) > 80
x0 = x1 = 600; y0 = y1 = 400
while x0 > 0 and col(x0 - 1): x0 -= 1
while x1 < 1199 and col(x1 + 1): x1 += 1
while y0 > 0 and row(y0 - 1): y0 -= 1
while y1 < 799 and row(y1 + 1): y1 += 1
cm = n * 2.54; w = cm * 16 / math.sqrt(337); h = cm * 9 / math.sqrt(337)
d = ImageDraw.Draw(img, "RGBA")
d.text((60, 52), f"Телевизор {inches(n)} — размеры экрана", font=F(46), fill=INK)
d.text((60, 108), f"{fmt(w)} × {fmt(h)} см", font=F(58), fill=T["sub"])
logo(d, 1160, 724)
yw = y0 - 34
arrow(d, (x0, yw), (x1, yw), T["line"])
for x in (x0, x1): d.line([(x, yw - 14), (x, y0 - 4)], fill=T["line"], width=2)
pill(d, (x0 + x1) / 2, yw, f"ширина {fmt(w)} см", F(30), T["pill_bg"], T["pill_fg"])
xh = x1 + 40
arrow(d, (xh, y0), (xh, y1), T["line"])
for y in (y0, y1): d.line([(x1 + 4, y), (xh + 14, y)], fill=T["line"], width=2)
d.text((xh + 22, (y0 + y1) / 2 - 22), "высота", font=F(26, False), fill=MUTED)
d.text((xh + 22, (y0 + y1) / 2 + 8), f"{fmt(h)} см", font=F(38), fill=T["num"])
arrow(d, (x0 + 14, y1 - 14), (x1 - 14, y0 + 14), T["diag"], dashed=True, head=18)
pill(d, (x0 + x1) / 2, (y0 + y1) / 2, f"{n}\" = {fmt(cm)} см", F(40), T["diag_bg"], T["diag_fg"], pad=(26, 12))
footer(d)
img.save(out, quality=82, method=6)
