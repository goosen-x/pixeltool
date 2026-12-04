import sys
from PIL import Image, ImageDraw
sys.path.insert(0, sys.argv[2])
from tvbrand import F, INK, MUTED, T, footer, logo
out = sys.argv[1]
LAT = len(sys.argv) > 3 and sys.argv[3] == "en"
RU = [("А", ".-"), ("Б", "-..."), ("В", ".--"), ("Г", "--."), ("Д", "-.."), ("Е", "."), ("Ж", "...-"), ("З", "--.."),
      ("И", ".."), ("Й", ".---"), ("К", "-.-"), ("Л", ".-.."), ("М", "--"), ("Н", "-."), ("О", "---"), ("П", ".--."),
      ("Р", ".-."), ("С", "..."), ("Т", "-"), ("У", "..-"), ("Ф", "..-."), ("Х", "...."), ("Ц", "-.-."), ("Ч", "---."),
      ("Ш", "----"), ("Щ", "--.-"), ("Ъ", "--.--"), ("Ы", "-.--"), ("Ь", "-..-"), ("Э", "..-.."), ("Ю", "..--"), ("Я", ".-.-")]
EN = [(c, k) for c, k in zip("ABCDEFGHIJKLMNOPQRSTUVWXYZ", [".-","-...","-.-.","-..",".","..-.","--.","....","..",".---","-.-",".-..","--","-.","---",".--.","--.-",".-.","...","-","..-","...-",".--","-..-","-.--","--.."])]
DIG = [(str(i), c) for i, c in enumerate(["-----", ".----", "..---", "...--", "....-", ".....", "-....", "--...", "---..", "----."])]
BG, CARD, LINE = (247, 244, 239), (255, 255, 255), (230, 224, 216)
img = Image.new("RGB", (1200, 800), BG)
d = ImageDraw.Draw(img, "RGBA")
d.text((60, 40), ("Азбука Морзе: латинский алфавит и цифры" if LAT else "Азбука Морзе: русский алфавит и цифры"), font=F(44), fill=INK)
d.text((60, 96), "точка — короткий сигнал, тире — втрое длиннее · между буквами пробел, между словами «/»", font=F(23, False), fill=MUTED)
BLUE = T["num"]


def code(x, y, s, unit=9):
    """Код Морзе кружками и полосками: точка — круг, тире — полоса в три точки."""
    for ch in s:
        if ch == ".":
            d.ellipse([x, y - unit / 2, x + unit, y + unit / 2], fill=BLUE)
            x += unit + 7
        else:
            d.rounded_rectangle([x, y - unit / 2, x + unit * 3, y + unit / 2], radius=unit / 2, fill=BLUE)
            x += unit * 3 + 7


cols, rows = 4, (7 if LAT else 8)
RU = EN if LAT else RU
x0, y0, cw, rh = 60, 148, 274, (57 if LAT else 50)
d.rounded_rectangle([x0 - 16, y0 - 12, x0 + cols * cw, y0 + rows * rh + 4], radius=18, fill=CARD)
for i, (ch, c) in enumerate(RU):
    cx, cy = x0 + (i // rows) * cw, y0 + (i % rows) * rh
    d.text((cx + 8, cy + rh / 2), ch, font=F(34), fill=INK, anchor="lm")
    code(cx + 60, cy + rh / 2, c)
# цифры
y1 = y0 + rows * rh + 24
d.rounded_rectangle([x0 - 16, y1, x0 + cols * cw, y1 + 118], radius=18, fill=CARD)
for i, (ch, c) in enumerate(DIG):
    cx, cy = x0 + (i % 5) * 218, y1 + 32 + (i // 5) * 54
    d.text((cx + 8, cy), ch, font=F(32), fill=INK, anchor="lm")
    code(cx + 44, cy, c, unit=8)
# пробел и слова — справа внизу подпись
footer(d, "pixeltool.pro · переводчик с азбуки Морзе")
logo(d, 1160, 724)
img.save(out, quality=85, method=6)
