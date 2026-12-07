"""Muestras de iconos de habilidad al estilo de la referencia de Sergio:
fondo de color con brillo radial y estelas, objeto con contorno oscuro, luz y sombra, marco dorado cuadrado.
Se pinta a 4x (192 px) y se reduce a 48 px (el tamaño del icono en el juego)."""
import math
from PIL import Image, ImageDraw, ImageFilter, ImageChops

S = 192          # lienzo de trabajo
OUT = 48         # tamaño final


def rgb(h):
    h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def mix(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def radial(c_in, c_out, cx=0.5, cy=0.45, r=0.75):
    im = Image.new('RGB', (S, S)); px = im.load()
    for y in range(S):
        for x in range(S):
            d = math.hypot(x / S - cx, y / S - cy) / r
            t = min(1, d); px[x, y] = mix(c_in, c_out, t ** 0.9) if t < 0.85 else mix(mix(c_in, c_out, 0.85 ** 0.9), (8, 4, 6), (t - 0.85) / 0.15 * 0.6)
    return im


def streaks(im, col, ang=-45, n=9, seed=1, alpha=170, width=(2, 7)):
    import random
    R = random.Random(seed)
    lay = Image.new('RGBA', (S * 2, S * 2), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    for i in range(n):
        x = R.randint(0, S * 2); w = R.randint(*width); a = R.randint(alpha // 3, alpha)
        d.rectangle([x, 0, x + w, S * 2], fill=col + (a,))
    lay = lay.filter(ImageFilter.GaussianBlur(2)).rotate(ang, resample=Image.BICUBIC)
    lay = lay.crop((S // 2, S // 2, S // 2 + S, S // 2 + S))
    base = im.convert('RGBA'); base.alpha_composite(lay); return base.convert('RGB')


def glow(im, mask, col, rad=14, k=1.0):
    g = mask.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(rad))
    g = g.point(lambda v: min(255, int(v * k * 0.9)))
    c = Image.new('RGB', (S, S), col)
    add = Image.composite(c, Image.new('RGB', (S, S), (0, 0, 0)), g)
    return ImageChops.add(im, add)


class Shape:
    """Una forma rellena: polígono(s) o elipse, con contorno, luz (desde arriba-izquierda) y sombra."""

    def __init__(self):
        self.m = Image.new('L', (S, S), 0); self.d = ImageDraw.Draw(self.m)

    def poly(self, pts): self.d.polygon([(x * S, y * S) for x, y in pts], fill=255); return self

    def ell(self, x0, y0, x1, y1): self.d.ellipse([x0 * S, y0 * S, x1 * S, y1 * S], fill=255); return self

    def line(self, pts, w): self.d.line([(x * S, y * S) for x, y in pts], fill=255, width=int(w * S), joint='curve'); return self

    def sub(self, other): self.m = ImageChops.subtract(self.m, other.m); self.d = ImageDraw.Draw(self.m); return self


def paint(im, sh, base, light=None, dark=None, outline='#140c10', ow=5, shade=(-0.7, -0.7), hl=0.55, sh_k=0.55, spec=True):
    base = rgb(base); light = rgb(light) if light else mix(base, (255, 255, 255), hl); dark = rgb(dark) if dark else mix(base, (0, 0, 0), sh_k)
    m = sh.m
    # contorno
    big = m.filter(ImageFilter.MaxFilter(ow * 2 + 1))
    im.paste(rgb(outline), (0, 0), big)
    # degradado de luz a sombra según la dirección
    gx, gy = shade
    grad = Image.new('RGB', (S, S)); px = grad.load()
    bb = m.getbbox() or (0, 0, S, S)
    x0, y0, x1, y1 = bb; w = max(1, x1 - x0); h = max(1, y1 - y0)
    for y in range(y0, y1):
        for x in range(x0, x1):
            t = ((x - x0) / w - 0.5) * -gx + ((y - y0) / h - 0.5) * -gy  # >0 = lado iluminado
            t = max(-1, min(1, t * 1.6))
            px[x, y] = mix(base, light, t) if t > 0 else mix(base, dark, -t)
    im.paste(grad, (0, 0), m)
    # borde interior oscuro abajo-derecha y brillo arriba-izquierda
    er = m.filter(ImageFilter.MinFilter(7))
    rim = ImageChops.subtract(m, ImageChops.offset(er, -3, -3))
    im.paste(dark, (0, 0), rim.point(lambda v: v // 2))
    if spec:
        hi = ImageChops.subtract(m, ImageChops.offset(m, 4, 4)).point(lambda v: v * 3 // 4)
        im.paste(mix(light, (255, 255, 255), 0.5), (0, 0), hi)
    return im


def frame(im):
    """Marco dorado cuadrado con bisel (como la referencia) y sombra interior."""
    im = im.convert('RGBA')
    vin = Image.new('L', (S, S), 0); px = vin.load()
    for y in range(S):
        for x in range(S):
            e = min(x, y, S - 1 - x, S - 1 - y) / S
            px[x, y] = int(max(0, 1 - e / 0.16) ** 2 * 170)
    im.paste((10, 6, 8), (0, 0), vin)
    d = ImageDraw.Draw(im)
    o = 0
    for i, c in enumerate(['#2a1806', '#7a4e16', '#c99a3e', '#f1d488', '#d9ad55', '#a5762c', '#5a3a12', '#1a0f06']):
        d.rectangle([o + i * 2, o + i * 2, S - 1 - o - i * 2, S - 1 - o - i * 2], outline=c, width=2)
    # brillo arriba-izquierda del marco
    d.line([(6, 6), (S - 10, 6)], fill='#fff0c0', width=2); d.line([(6, 6), (6, S - 10)], fill='#fff0c0', width=2)
    return im


def finish(im, name):
    im = frame(im)
    small = im.resize((OUT, OUT), Image.LANCZOS)
    small.save(f'{name}.png')
    return small


# ---------------- iconos ----------------
def tajo():   # Guerrero · Tajo Poderoso: espada en diagonal con estela de corte roja
    im = radial(rgb('#ff6a3a'), rgb('#3a0608')); im = streaks(im, (255, 190, 120), -45, 10, 2)
    sl = Shape().ell(0.02, 0.10, 0.92, 1.00); cut = Shape().ell(0.12, 0.02, 1.02, 0.92); sl.sub(cut)
    im = glow(im, sl.m, rgb('#ff8a30'), 10, 1.3); paint(im, sl, '#ffd060', '#ffffe0', '#ff5a10', outline='#6a1004', ow=2, spec=False)
    bl = Shape().poly([(0.70, 0.17), (0.80, 0.27), (0.38, 0.69), (0.31, 0.62)])
    tip = Shape().poly([(0.70, 0.17), (0.86, 0.12), (0.80, 0.27)])
    paint(im, tip, '#e8eef8'); paint(im, bl, '#d8e0ec', '#ffffff', '#6a7890')
    gd = Shape().poly([(0.22, 0.58), (0.30, 0.54), (0.46, 0.70), (0.42, 0.78)]); paint(im, gd, '#e0a838', '#fff0a0', '#7a4a10')
    hd = Shape().poly([(0.30, 0.70), (0.36, 0.76), (0.22, 0.90), (0.16, 0.84)]); paint(im, hd, '#6a3a20', '#a8704a', '#2a1408')
    pm = Shape().ell(0.10, 0.85, 0.20, 0.95); paint(im, pm, '#e0a838', '#fff0a0', '#7a4a10')
    return finish(im, 'g1_tajo')


def bola():   # Mago · Bola de Fuego
    im = radial(rgb('#ff9a30'), rgb('#3a0a02'), 0.6, 0.4); im = streaks(im, (255, 160, 60), -35, 8, 5, 90)
    tail = Shape()
    for (x, y, r) in [(0.20, 0.82, 0.07), (0.30, 0.70, 0.10), (0.42, 0.58, 0.14)]: tail.ell(x - r, y - r, x + r, y + r)
    tail.poly([(0.08, 0.96), (0.36, 0.44), (0.62, 0.70)]); tail.poly([(0.06, 0.70), (0.34, 0.50), (0.30, 0.62)]); tail.poly([(0.30, 0.98), (0.50, 0.60), (0.44, 0.74)])
    im = glow(im, tail.m, rgb('#ff7a10'), 12)
    paint(im, tail, '#ff5a08', '#ffc040', '#7a1000', outline='#3a0600', ow=3, spec=False)
    core = Shape().ell(0.34, 0.14, 0.86, 0.66); im = glow(im, core.m, rgb('#ffa030'), 16, 1.2)
    paint(im, core, '#ff8a10', '#fff2a0', '#a02000', outline='#4a0a00')
    hot = Shape().ell(0.46, 0.24, 0.72, 0.50); paint(im, hot, '#ffe680', '#ffffff', '#ffb030', ow=0, spec=False)
    return finish(im, 'm1_bola_fuego')


def lanza():  # Mago · Lanza de Hielo (como la 4 de la referencia)
    im = radial(rgb('#4ae8d8'), rgb('#032a30')); im = streaks(im, (180, 255, 245), -45, 12, 7, 120, (2, 5))
    sh = Shape().poly([(0.84, 0.10), (0.92, 0.18), (0.30, 0.80), (0.22, 0.72)])
    tip = Shape().poly([(0.84, 0.10), (0.96, 0.04), (0.92, 0.18)])
    im = glow(im, sh.m, rgb('#c8fff8'), 10, 1.1)
    paint(im, sh, '#8ad8f0', '#f0ffff', '#2a6a90'); paint(im, tip, '#d8faff', '#ffffff', '#5aa8c8')
    for (a, b) in [(0.40, 0.52), (0.55, 0.37), (0.68, 0.24)]:
        cr = Shape().poly([(a, b), (a + 0.05, b - 0.10), (a + 0.08, b + 0.02)]); paint(im, cr, '#c8f4ff', '#ffffff', '#4a90b0', ow=3)
    hd = Shape().poly([(0.24, 0.70), (0.30, 0.76), (0.12, 0.94), (0.06, 0.88)]); paint(im, hd, '#3a4a68', '#7a90b8', '#141c2a')
    return finish(im, 'm5_lanza_hielo')


def flechas():  # Arquero · Tormenta de Flechas
    im = radial(rgb('#7ae05a'), rgb('#0a2a08')); im = streaks(im, (210, 255, 170), -60, 10, 9, 100)
    for i, (x, y) in enumerate([(0.30, 0.14), (0.52, 0.06), (0.70, 0.22)]):
        L = 0.50
        sh = Shape().line([(x, y), (x - 0.16, y + L)], 0.035); paint(im, sh, '#a87040', '#e0b080', '#4a2a10', ow=3, spec=False)
        hx, hy = x - 0.16, y + L
        hd = Shape().poly([(hx - 0.06, hy - 0.06), (hx + 0.05, hy - 0.02), (hx - 0.03, hy + 0.11)])
        im = glow(im, hd.m, rgb('#eaffd0'), 8); paint(im, hd, '#d8e0ec', '#ffffff', '#5a6a80')
        fl = Shape().poly([(x - 0.02, y - 0.02), (x + 0.07, y - 0.09), (x + 0.05, y + 0.06)]); paint(im, fl, '#e04040', '#ff9a8a', '#701010', ow=3)
    return finish(im, 'a4_tormenta_flechas')


def daga():   # Asesino · Hoja Envenenada (como la 1 de la referencia)
    im = radial(rgb('#ff4ab0'), rgb('#2a0418')); im = streaks(im, (255, 170, 230), -45, 11, 11, 120)
    bl = Shape().poly([(0.78, 0.14), (0.86, 0.22), (0.44, 0.66), (0.34, 0.56)])
    im = glow(im, bl.m, rgb('#ffb0e8'), 10)
    paint(im, bl, '#aab4c8', '#ffffff', '#3a4258')
    edge = Shape().poly([(0.80, 0.16), (0.84, 0.20), (0.46, 0.62), (0.42, 0.58)]); paint(im, edge, '#7ae05a', '#d8ffb0', '#2a7010', ow=0, spec=False)
    gd = Shape().poly([(0.26, 0.52), (0.34, 0.48), (0.52, 0.66), (0.48, 0.74)]); paint(im, gd, '#4a3040', '#8a6a80', '#1a0c14')
    hd = Shape().poly([(0.36, 0.64), (0.42, 0.70), (0.22, 0.90), (0.16, 0.84)]); paint(im, hd, '#5a2a30', '#9a5a60', '#200a10')
    for (x, y, r) in [(0.56, 0.62, 0.05), (0.62, 0.74, 0.04), (0.52, 0.84, 0.035)]:
        dr = Shape().ell(x - r, y - r, x + r, y + r * 1.4); paint(im, dr, '#7ae05a', '#e0ffc0', '#2a7010', ow=3)
    return finish(im, 's5_hoja_envenenada')


def cancion():  # Bardo · Canción Curativa: laúd y notas verdes
    im = radial(rgb('#ffd060'), rgb('#3a2006')); im = streaks(im, (255, 240, 170), -30, 7, 13, 80)
    body = Shape().ell(0.16, 0.40, 0.60, 0.86); neck = Shape().poly([(0.46, 0.46), (0.82, 0.12), (0.88, 0.18), (0.52, 0.52)])
    paint(im, neck, '#7a4a20', '#b88050', '#2a1408'); paint(im, body, '#c87a30', '#ffc070', '#5a2a08')
    hole = Shape().ell(0.30, 0.54, 0.44, 0.68); paint(im, hole, '#2a1408', '#4a2a10', '#100804', ow=2, spec=False)
    for (x, y) in [(0.66, 0.50), (0.78, 0.66)]:
        n = Shape().ell(x - 0.05, y - 0.035, x + 0.05, y + 0.045).line([(x + 0.045, y), (x + 0.045, y - 0.18)], 0.025)
        im = glow(im, n.m, rgb('#c0ffb0'), 8); paint(im, n, '#6ae08a', '#e0ffe0', '#1a6a2a', ow=3)
    return finish(im, 'd5_cancion_curativa')


def guadana():  # Invocador · Guadaña Giratoria
    im = radial(rgb('#b060ff'), rgb('#14042a')); im = streaks(im, (220, 180, 255), -45, 9, 17, 110)
    sw = Shape().ell(0.06, 0.06, 0.94, 0.94); sw.sub(Shape().ell(0.12, 0.12, 0.88, 0.88)); sw.sub(Shape().poly([(0.5, 0.5), (1, 0.5), (1, 1), (0, 1), (0, 0.6)]))
    im = glow(im, sw.m, rgb('#c080ff'), 8, 1.2); paint(im, sw, '#e0c0ff', '#ffffff', '#9a5ad0', ow=0, spec=False)
    st = Shape().line([(0.26, 0.92), (0.56, 0.18)], 0.05); paint(im, st, '#5a3a2a', '#9a7050', '#1a0c08')
    bl = Shape().ell(0.10, 0.08, 0.96, 0.70); bl.sub(Shape().ell(0.04, 0.20, 0.90, 0.84)); bl.sub(Shape().poly([(0, 0), (0.50, 0), (0.50, 1), (0, 1)]))
    im = glow(im, bl.m, rgb('#e0b0ff'), 12, 1.2); paint(im, bl, '#c8d0e8', '#ffffff', '#4a3a70')
    return finish(im, 'i6_guadana')


def piel():   # Guerrero · Piel de Hierro: peto metálico
    im = radial(rgb('#6aa0ff'), rgb('#06102a')); im = streaks(im, (190, 215, 255), -45, 7, 21, 80)
    pt = Shape().poly([(0.22, 0.24), (0.40, 0.18), (0.50, 0.26), (0.60, 0.18), (0.78, 0.24), (0.74, 0.56), (0.62, 0.84), (0.50, 0.90), (0.38, 0.84), (0.26, 0.56)])
    im = glow(im, pt.m, rgb('#c0d8ff'), 12); paint(im, pt, '#9aa8c0', '#f0f6ff', '#3a4660')
    mid = Shape().poly([(0.48, 0.30), (0.52, 0.30), (0.54, 0.84), (0.46, 0.84)]); paint(im, mid, '#c0cce0', '#ffffff', '#5a6680', ow=2)
    for y in (0.44, 0.60):
        r = Shape().line([(0.30, y), (0.70, y)], 0.02); paint(im, r, '#e0a838', '#fff0a0', '#7a4a10', ow=2, spec=False)
    return finish(im, 'g5_piel_hierro')


if __name__ == '__main__':
    import os
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    icons = [tajo(), bola(), lanza(), flechas(), daga(), cancion(), guadana(), piel()]
    sheet = Image.new('RGBA', (len(icons) * 52 + 4, 56), (30, 30, 30, 255))
    for i, ic in enumerate(icons): sheet.paste(ic, (4 + i * 52, 4), ic)
    sheet.resize((sheet.width * 3, sheet.height * 3), Image.NEAREST).save('hoja.png')
    print('ok')
