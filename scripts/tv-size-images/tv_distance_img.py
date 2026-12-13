import sys
from PIL import Image, ImageDraw
sys.path.insert(0, sys.argv[4])
from tvbrand import CARD, F, INK, MUTED, T, arrow, footer, inches, logo, pill
src, n, out = sys.argv[1], int(sys.argv[2]), sys.argv[3]
m = lambda v: f"{v:.1f}".replace(".", ",")
dg = n * 0.0254                      # диагональ в метрах
k4 = (dg * 1.0, dg * 1.5)            # 4K: 1–1,5 диагонали (как в калькуляторе на сайте)
fhd = (dg * 1.5, dg * 2.5)           # Full HD: 1,5–2,5 диагонали
img = Image.open(src).convert("RGB").resize((1200, 800), Image.LANCZOS)
d = ImageDraw.Draw(img, "RGBA")
d.text((60, 46), f"Телевизор {inches(n)}:", font=F(46), fill=INK)
d.text((60, 102), "на каком расстоянии сидеть", font=F(46), fill=INK)
# карточка с ответом на пустой стене
cx0, cy0, cx1, cy1 = 250, 190, 830, 330
d.rounded_rectangle([cx0, cy0, cx1, cy1], radius=20, fill=CARD)
d.text((cx0 + 28, cy0 + 38), "4K (Ultra HD)", font=F(32), fill=INK, anchor="lm")
d.text((cx1 - 28, cy0 + 38), f"{m(k4[0])}–{m(k4[1])} м", font=F(40), fill=T["num"], anchor="rm")
d.line([(cx0 + 28, cy0 + 72), (cx1 - 28, cy0 + 72)], fill=(43, 36, 32, 40), width=2)
d.text((cx0 + 28, cy0 + 106), "Full HD", font=F(32), fill=INK, anchor="lm")
d.text((cx1 - 28, cy0 + 106), f"{m(fhd[0])}–{m(fhd[1])} м", font=F(40), fill=MUTED, anchor="rm")
# стрелка от экрана к дивану на уровне глаз
y = 420
arrow(d, (140, y), (880, y), T["line"], dashed=True, wdt=6, head=20)
pill(d, 510, y, f"от экрана до глаз: {m(k4[0])}–{m(k4[1])} м", F(30), T["pill_bg"], T["pill_fg"], pad=(24, 12))
d.text((510, y + 46), f"диагональ {n}\" = {m(dg * 100)} см", font=F(24, False), fill=MUTED, anchor="mm")
footer(d, "pixeltool.pro · расстояние для любой диагонали")
logo(d, 1160, 724)
img.save(out, quality=82, method=6)
