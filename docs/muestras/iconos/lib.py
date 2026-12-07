"""Biblioteca para pintar iconos de habilidad al estilo de la referencia de Sergio (muestra aprobada el 7 dic 2026).
Lienzo de trabajo S x S, salida 48 x 48. Coordenadas: fracciones del icono (0..1). Los objetos se dibujan en un marco
local [-1, 1] (punta hacia arriba = y negativa) con T(cx, cy, s, a): centro, tamaño (fracción del icono) y giro en grados."""
import math, random
from PIL import Image, ImageDraw, ImageFilter, ImageChops

S = 192
OUT = 48


def rgb(h):
    if isinstance(h, tuple): return h
    h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def mix(a, b, t):
    a, b = rgb(a), rgb(b); return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


# ---------------- transformaciones ----------------
class T:
    def __init__(self, cx=0.5, cy=0.5, s=1.0, a=0.0, fx=1):
        self.cx, self.cy, self.s, self.a, self.fx = cx, cy, s, math.radians(a), fx

    def p(self, x, y):
        x *= self.fx; c, s_ = math.cos(self.a), math.sin(self.a)
        rx, ry = x * c - y * s_, x * s_ + y * c
        return ((self.cx + rx * self.s / 2) * S, (self.cy + ry * self.s / 2) * S)

    def w(self, w): return max(1, int(w * self.s / 2 * S))

    def sub(self, x, y, s=1.0, a=0.0):
        """Un marco hijo dentro de este (para piezas de un objeto)."""
        X, Y = self.p(x, y); return T(X / S, Y / S, self.s * s, math.degrees(self.a) + a, 1)


I = T(0, 0, 2, 0)   # coordenadas absolutas (0..1 del icono)


class Shape:
    def __init__(self):
        self.m = Image.new('L', (S, S), 0); self.d = ImageDraw.Draw(self.m)

    def poly(self, pts, t=I):
        self.d.polygon([t.p(x, y) for x, y in pts], fill=255); return self

    def ell(self, x, y, rx, ry=None, t=I, rot=0):
        ry = rx if ry is None else ry; r = math.radians(rot)
        pts = []
        for i in range(48):
            q = i / 48 * math.tau; ex, ey = math.cos(q) * rx, math.sin(q) * ry
            pts.append((x + ex * math.cos(r) - ey * math.sin(r), y + ex * math.sin(r) + ey * math.cos(r)))
        return self.poly(pts, t)

    def line(self, pts, w, t=I):
        P = [t.p(x, y) for x, y in pts]; W = t.w(w)
        self.d.line(P, fill=255, width=W, joint='curve')
        for q in (P[0], P[-1]): self.d.ellipse([q[0] - W / 2, q[1] - W / 2, q[0] + W / 2, q[1] + W / 2], fill=255)
        return self

    def arc(self, x, y, r, a0, a1, w, t=I, n=40):
        pts = [(x + math.cos(math.radians(a0 + (a1 - a0) * i / n)) * r, y + math.sin(math.radians(a0 + (a1 - a0) * i / n)) * r) for i in range(n + 1)]
        return self.line(pts, w, t)

    def band(self, x, y, r, a0, a1, w0, w1, t=I, n=40):
        """Arco que se afina (media luna de corte): ancho de w0 a w1."""
        outer, inner = [], []
        for i in range(n + 1):
            k = i / n; q = math.radians(a0 + (a1 - a0) * k); w = w0 + (w1 - w0) * k
            outer.append((x + math.cos(q) * (r + w / 2), y + math.sin(q) * (r + w / 2)))
            inner.append((x + math.cos(q) * (r - w / 2), y + math.sin(q) * (r - w / 2)))
        return self.poly(outer + inner[::-1], t)

    def star(self, x, y, r0, r1, n, t=I, rot=-90):
        pts = []
        for i in range(n * 2):
            q = math.radians(rot + i * 180 / n); r = r0 if i % 2 == 0 else r1
            pts.append((x + math.cos(q) * r, y + math.sin(q) * r))
        return self.poly(pts, t)

    def sub(self, o):
        self.m = ImageChops.subtract(self.m, o.m); self.d = ImageDraw.Draw(self.m); return self

    def add(self, o):
        self.m = ImageChops.lighter(self.m, o.m); self.d = ImageDraw.Draw(self.m); return self


# ---------------- pintura ----------------
def paint(im, sh, base, light=None, dark=None, outline='#140c10', ow=5, hl=0.55, sk=0.55, spec=True, flat=False):
    base = rgb(base); light = rgb(light) if light else mix(base, '#ffffff', hl); dark = rgb(dark) if dark else mix(base, '#000000', sk)
    m = sh.m; bb = m.getbbox()
    if not bb: return im
    if ow: im.paste(rgb(outline), (0, 0), m.filter(ImageFilter.MaxFilter(ow * 2 + 1)))
    if flat:
        im.paste(base, (0, 0), m); return im
    x0, y0, x1, y1 = bb; w = max(1, x1 - x0); h = max(1, y1 - y0)
    g = Image.linear_gradient('L').resize((w, h))     # 0 arriba -> 255 abajo
    gx = Image.linear_gradient('L').rotate(90).resize((w, h))  # 255 izquierda? (rotate 90 = de derecha a izquierda)
    t = ImageChops.add(g, gx, scale=2)    # 0 = arriba-izquierda (luz), 255 = abajo-derecha (sombra)
    lightL = Image.new('RGB', (w, h), light); baseL = Image.new('RGB', (w, h), base); darkL = Image.new('RGB', (w, h), dark)
    upper = Image.composite(baseL, lightL, t.point(lambda v: min(255, v * 2)))
    grad = Image.composite(darkL, upper, t.point(lambda v: max(0, (v - 128) * 2)))
    full = Image.new('RGB', (S, S)); full.paste(grad, (x0, y0))
    im.paste(full, (0, 0), m)
    er = m.filter(ImageFilter.MinFilter(7))
    rim = ImageChops.subtract(m, ImageChops.offset(er, -3, -3))
    im.paste(dark, (0, 0), rim.point(lambda v: v // 2))
    if spec:
        hi = ImageChops.subtract(m, ImageChops.offset(m, 4, 4)).point(lambda v: v * 3 // 4)
        im.paste(mix(light, '#ffffff', 0.5), (0, 0), hi)
    return im


def glow(im, sh, col, rad=12, k=1.0):
    m = sh.m if isinstance(sh, Shape) else sh
    g = m.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(rad)).point(lambda v: min(255, int(v * k * 0.9)))
    add = Image.composite(Image.new('RGB', (S, S), rgb(col)), Image.new('RGB', (S, S), (0, 0, 0)), g)
    return ImageChops.add(im, add)


def fx(im, sh, col, light=None, g=None, rad=10, k=1.1, ow=0, outline='#140c10'):
    """Efecto de energía: brillo + relleno luminoso sin contorno."""
    im = glow(im, sh, g or col, rad, k)
    paint(im, sh, col, light or mix(col, '#ffffff', 0.7), mix(col, '#000000', 0.25), outline=outline, ow=ow, spec=False)
    return im


# ---------------- fondos ----------------
def bg(c_in, c_out, cx=0.5, cy=0.45, r=0.75, streak=None, ang=-45, n=9, seed=1, alpha=170, rays=0, swirl=0):
    c_in, c_out = rgb(c_in), rgb(c_out)
    X = Image.linear_gradient('L')  # helper not used
    im = Image.new('RGB', (S, S)); px = im.load()
    edge = mix(c_out, '#080406', 0.6)
    for y in range(S):
        for x in range(S):
            d = math.hypot(x / S - cx, y / S - cy) / r
            t = min(1, d)
            px[x, y] = mix(c_in, c_out, t ** 0.9) if t < 0.85 else mix(mix(c_in, c_out, 0.86), edge, (t - 0.85) / 0.15)
    R = random.Random(seed)
    if rays:
        lay = Image.new('L', (S, S), 0); d = ImageDraw.Draw(lay)
        for i in range(rays):
            q = (i + R.random() * 0.4) / rays * math.tau; w = 0.06 + R.random() * 0.05
            d.polygon([(cx * S, cy * S), ((cx + math.cos(q - w) * 1.5) * S, (cy + math.sin(q - w) * 1.5) * S), ((cx + math.cos(q + w) * 1.5) * S, (cy + math.sin(q + w) * 1.5) * S)], fill=R.randint(40, 90))
        lay = lay.filter(ImageFilter.GaussianBlur(3))
        im = Image.composite(Image.new('RGB', (S, S), mix(c_in, '#ffffff', 0.35)), im, lay)
    if swirl:
        lay = Image.new('L', (S, S), 0); d = ImageDraw.Draw(lay)
        for k in range(3):
            pts = [((cx + math.cos(q + k * 2.09) * q / 12) * S, (cy + math.sin(q + k * 2.09) * q / 12) * S) for q in [i / 10 for i in range(0, 90)]]
            d.line(pts, fill=70, width=10)
        lay = lay.filter(ImageFilter.GaussianBlur(4))
        im = Image.composite(Image.new('RGB', (S, S), mix(c_in, '#ffffff', 0.3)), im, lay)
    if streak:
        col = rgb(streak)
        lay = Image.new('RGBA', (S * 2, S * 2), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
        for i in range(n):
            x = R.randint(0, S * 2); w = R.randint(2, 7); a = R.randint(alpha // 3, alpha)
            d.rectangle([x, 0, x + w, S * 2], fill=col + (a,))
        lay = lay.filter(ImageFilter.GaussianBlur(2)).rotate(ang, resample=Image.BICUBIC).crop((S // 2, S // 2, S // 2 + S, S // 2 + S))
        b = im.convert('RGBA'); b.alpha_composite(lay); im = b.convert('RGB')
    return im


def frame(im):
    im = im.convert('RGBA')
    vin = Image.new('L', (S, S), 0); px = vin.load()
    for y in range(S):
        for x in range(S):
            e = min(x, y, S - 1 - x, S - 1 - y) / S
            px[x, y] = int(max(0, 1 - e / 0.16) ** 2 * 170)
    im.paste((10, 6, 8), (0, 0), vin)
    d = ImageDraw.Draw(im)
    for i, c in enumerate(['#2a1806', '#7a4e16', '#c99a3e', '#f1d488', '#d9ad55', '#a5762c', '#5a3a12', '#1a0f06']):
        d.rectangle([i * 2, i * 2, S - 1 - i * 2, S - 1 - i * 2], outline=c, width=2)
    d.line([(6, 6), (S - 10, 6)], fill='#fff0c0', width=2); d.line([(6, 6), (6, S - 10)], fill='#fff0c0', width=2)
    return im


def finish(im):
    return frame(im).resize((OUT, OUT), Image.LANCZOS)


# ======================================================================
# OBJETOS (marco local [-1,1], punta hacia arriba). Cada uno: f(im, t, **colores) -> im
# ======================================================================
STEEL = ('#c8d2e2', '#ffffff', '#56627a')
GOLD = ('#e0a838', '#fff0a0', '#7a4a10')
WOOD = ('#7a4a24', '#b8804e', '#2a1408')
LEATH = ('#5a2a30', '#9a5a60', '#200a10')


def sword(im, t, blade=STEEL, guard=GOLD, grip=WOOD, L=1.0, W=0.13, edge=None):
    bl = Shape().poly([(-W, 0.35), (-W, -0.72 * L), (0, -0.98 * L), (W, -0.72 * L), (W, 0.35)], t)
    paint(im, bl, *blade)
    if edge: im = fx(im, Shape().poly([(0.01, 0.3), (0.01, -0.72 * L), (0, -0.92 * L), (W * 0.7, -0.72 * L), (W * 0.7, 0.3)], t), edge, rad=4, k=0.6)
    paint(im, Shape().poly([(-0.34, 0.33), (0.34, 0.33), (0.30, 0.45), (-0.30, 0.45)], t), *guard)
    paint(im, Shape().poly([(-0.07, 0.45), (0.07, 0.45), (0.07, 0.80), (-0.07, 0.80)], t), *grip)
    paint(im, Shape().ell(0, 0.88, 0.1, t=t), *guard)
    return im


def greatsword(im, t, blade=STEEL, guard=GOLD, grip=LEATH, edge=None):
    return sword(im, t, blade, guard, grip, L=1.05, W=0.2, edge=edge)


def dagger(im, t, blade=('#aab4c8', '#ffffff', '#3a4258'), guard=('#4a3040', '#8a6a80', '#1a0c14'), grip=LEATH, edge=None):
    bl = Shape().poly([(-0.13, 0.18), (-0.1, -0.5), (0, -0.95), (0.1, -0.5), (0.13, 0.18)], t); paint(im, bl, *blade)
    if edge: paint(im, Shape().poly([(0.0, 0.14), (0.0, -0.5), (0.0, -0.88), (0.08, -0.5), (0.1, 0.14)], t), edge, ow=0, spec=False)
    paint(im, Shape().poly([(-0.3, 0.16), (0.3, 0.16), (0.26, 0.28), (-0.26, 0.28)], t), *guard)
    paint(im, Shape().poly([(-0.07, 0.28), (0.07, 0.28), (0.07, 0.68), (-0.07, 0.68)], t), *grip)
    paint(im, Shape().ell(0, 0.75, 0.09, t=t), *guard)
    return im


def scythe(im, t, blade=('#c8d0e8', '#ffffff', '#4a3a70'), staff=WOOD, gold=False):
    paint(im, Shape().line([(0.0, 0.95), (0.0, -0.85)], 0.09, t), *staff)
    b = Shape().ell(0.42, -0.55, 0.52, 0.42, t=t); b.sub(Shape().ell(0.36, -0.36, 0.56, 0.42, t=t)); b.sub(Shape().poly([(-1, -1.2), (0, -1.2), (0, 1), (-1, 1)], t))
    if gold: blade = GOLD
    paint(im, b, *blade)
    paint(im, Shape().poly([(-0.1, -0.86), (0.1, -0.86), (0.1, -0.74), (-0.1, -0.74)], t), *GOLD)
    return im


def arrow(im, t, shaft=WOOD, head=('#d8e0ec', '#ffffff', '#5a6a80'), fl=('#e04040', '#ff9a8a', '#701010'), L=1.0, glowc=None):
    paint(im, Shape().line([(0, 0.85 * L), (0, -0.6 * L)], 0.07, t), *shaft, ow=3, spec=False)
    h = Shape().poly([(-0.17, -0.55 * L), (0, -0.98 * L), (0.17, -0.55 * L), (0, -0.62 * L)], t)
    if glowc: im = glow(im, h, glowc, 8)
    paint(im, h, *head, ow=3)
    paint(im, Shape().poly([(0, 0.55 * L), (-0.2, 0.75 * L), (-0.2, 0.98 * L), (0, 0.8 * L)], t), *fl, ow=3)
    paint(im, Shape().poly([(0, 0.55 * L), (0.2, 0.75 * L), (0.2, 0.98 * L), (0, 0.8 * L)], t), *fl, ow=3)
    return im


def bow(im, t, wood=('#8a5428', '#d09a5a', '#3a1c08'), string='#f0e8d0'):
    b = Shape().arc(-0.55, 0, 0.95, -62, 62, 0.13, t)
    paint(im, b, *wood)
    s = Shape().line([t.sub(0, 0).p(0, 0) and (-0.55 + math.cos(math.radians(-62)) * 0.95, math.sin(math.radians(-62)) * 0.95), (-0.55 + math.cos(math.radians(62)) * 0.95, math.sin(math.radians(62)) * 0.95)], 0.025, t)
    paint(im, s, string, ow=2, spec=False, flat=True)
    paint(im, Shape().poly([(0.36, -0.12), (0.46, -0.12), (0.46, 0.12), (0.36, 0.12)], t), *GOLD, ow=3)
    return im


def shield_heater(im, t, face=('#3a6ad0', '#8ab4ff', '#12285a'), rim=GOLD, emblem=None):
    o = Shape().poly([(-0.78, -0.82), (0.78, -0.82), (0.74, 0.05), (0, 0.95), (-0.74, 0.05)], t); paint(im, o, *rim)
    i = Shape().poly([(-0.62, -0.68), (0.62, -0.68), (0.58, 0.02), (0, 0.76), (-0.58, 0.02)], t); paint(im, i, *face, ow=2)
    if emblem: emblem(im, t.sub(0, -0.05, 0.55))
    return im


def shield_round(im, t, face=('#c8902a', '#ffe08a', '#5a3008'), rim=STEEL, boss=GOLD):
    paint(im, Shape().ell(0, 0, 0.92, t=t), *rim)
    paint(im, Shape().ell(0, 0, 0.76, t=t), *face, ow=2)
    paint(im, Shape().ell(0, 0, 0.26, t=t), *boss, ow=3)
    return im


def breastplate(im, t, metal=('#9aa8c0', '#f0f6ff', '#3a4660'), trim=GOLD):
    pt = Shape().poly([(-0.6, -0.65), (-0.2, -0.8), (0, -0.62), (0.2, -0.8), (0.6, -0.65), (0.5, 0.15), (0.25, 0.75), (0, 0.85), (-0.25, 0.75), (-0.5, 0.15)], t)
    paint(im, pt, *metal)
    paint(im, Shape().poly([(-0.05, -0.55), (0.05, -0.55), (0.07, 0.78), (-0.07, 0.78)], t), *metal, ow=2)
    for y in (-0.15, 0.25): paint(im, Shape().line([(-0.42, y), (0.42, y)], 0.06, t), *trim, ow=2, spec=False)
    return im


def heart(im, t, c=('#e83a4a', '#ff9aa8', '#6a0a18')):
    h = Shape().ell(-0.38, -0.3, 0.45, t=t).ell(0.38, -0.3, 0.45, t=t).poly([(-0.8, -0.15), (0.8, -0.15), (0, 0.88)], t)
    paint(im, h, *c); return im


def skull(im, t, bone=('#e8e0c8', '#ffffff', '#6a6048'), eyes='#1a0c10', eyeglow=None):
    sk = Shape().ell(0, -0.15, 0.72, 0.66, t=t).poly([(-0.42, 0.3), (0.42, 0.3), (0.34, 0.82), (-0.34, 0.82)], t)
    paint(im, sk, *bone)
    for x in (-0.3, 0.3):
        e = Shape().ell(x, -0.05, 0.2, 0.22, t=t)
        if eyeglow: im = glow(im, e, eyeglow, 6, 1.2)
        paint(im, e, eyeglow or eyes, ow=0, spec=False, flat=True)
    paint(im, Shape().poly([(0, 0.2), (-0.1, 0.38), (0.1, 0.38)], t), eyes, ow=0, flat=True)
    for x in (-0.2, 0, 0.2): paint(im, Shape().line([(x, 0.55), (x, 0.78)], 0.04, t), mix(bone[2], '#000000', 0.3), ow=0, flat=True)
    return im


def ghost(im, t, c=('#7ad8ff', '#e8fbff', '#2a6a9a'), eyes='#0a1a30', angry=False):
    g = Shape().ell(0, -0.2, 0.62, 0.62, t=t).poly([(-0.62, -0.2), (0.62, -0.2), (0.62, 0.6), (0.35, 0.95), (0.15, 0.6), (-0.1, 0.95), (-0.35, 0.6), (-0.62, 0.9)], t)
    im = glow(im, g, c[0], 10, 1.0); paint(im, g, *c, outline=mix(c[2], '#000000', 0.5), ow=3)
    for x in (-0.24, 0.24):
        if angry: paint(im, Shape().poly([(x - 0.15, -0.3), (x + 0.15, -0.18 if x < 0 else -0.42), (x + 0.12, -0.05), (x - 0.12, -0.05)], t), '#ff3020', ow=0, flat=True)
        else: paint(im, Shape().ell(x, -0.18, 0.11, 0.16, t=t), eyes, ow=0, flat=True)
    return im


def wisp(im, t, c='#6ad8ff'):
    w = Shape().ell(0, 0.25, 0.5, t=t).poly([(-0.5, 0.25), (0.5, 0.25), (0.1, -0.95)], t)
    im = glow(im, w, c, 12, 1.2); paint(im, w, c, mix(c, '#ffffff', 0.8), mix(c, '#000000', 0.3), ow=0, spec=False)
    paint(im, Shape().ell(0, 0.3, 0.22, t=t), mix(c, '#ffffff', 0.85), ow=0, flat=True)
    return im


def flame(im, t, c=('#ff6a10', '#ffe070', '#8a1a00'), core='#fff0a0', outline='#4a0a00'):
    f = Shape().ell(0, 0.35, 0.6, 0.55, t=t).poly([(-0.6, 0.3), (-0.45, -0.35), (-0.25, -0.1), (-0.05, -0.95), (0.2, -0.3), (0.35, -0.55), (0.6, 0.3)], t)
    im = glow(im, f, c[0], 12, 1.1); paint(im, f, *c, outline=outline, ow=3, spec=False)
    i = Shape().ell(0, 0.45, 0.32, 0.32, t=t).poly([(-0.3, 0.4), (0.0, -0.35), (0.3, 0.4)], t)
    paint(im, i, core, mix(core, '#ffffff', 0.6), c[0], ow=0, spec=False)
    return im


def orb(im, t, c='#b060ff', core='#ffffff', rad=14):
    o = Shape().ell(0, 0, 0.7, t=t)
    im = glow(im, o, c, rad, 1.3); paint(im, o, c, mix(c, '#ffffff', 0.7), mix(c, '#000000', 0.4), outline=mix(c, '#000000', 0.7), ow=3)
    paint(im, Shape().ell(-0.2, -0.22, 0.25, t=t), mix(core, c, 0.2), ow=0, spec=False)
    return im


def rock(im, t, c=('#6a4a3a', '#b08060', '#2a1a10'), lava=None):
    r = Shape().poly([(-0.7, -0.2), (-0.35, -0.7), (0.3, -0.75), (0.75, -0.25), (0.65, 0.45), (0.1, 0.75), (-0.55, 0.5)], t)
    paint(im, r, *c)
    if lava:
        for pts in [[(-0.4, -0.3), (-0.1, -0.05), (0.2, -0.35)], [(-0.2, 0.3), (0.15, 0.15), (0.4, 0.35)]]:
            im = fx(im, Shape().line(pts, 0.07, t), lava, rad=4, k=0.8)
    return im


def meteor(im, t, c=('#7a4030', '#c08060', '#2a1008'), fire='#ff7a10'):
    tail = Shape().poly([(-0.35, 0.0), (0.35, 0.0), (0.25, 0.95), (0, 1.3), (-0.25, 0.95)], t)
    tail.ell(0, 0, 0.45, t=t)
    im = glow(im, tail, fire, 12, 1.1); paint(im, tail, fire, '#ffe070', '#8a1a00', outline='#4a0a00', ow=3, spec=False)
    return rock(im, t.sub(0, -0.15, 0.62), c, lava='#ffb030')


def crystal(im, t, c=('#8ad8f0', '#f0ffff', '#2a6a90'), glowc='#c8fff8'):
    cr = Shape().poly([(0, -1), (0.3, -0.55), (0.28, 0.6), (0, 0.95), (-0.28, 0.6), (-0.3, -0.55)], t)
    im = glow(im, cr, glowc, 8, 0.9); paint(im, cr, *c)
    paint(im, Shape().poly([(0, -0.95), (0.06, -0.5), (0.04, 0.85), (0, 0.9)], t), mix(c[1], '#ffffff', 0.5), ow=0, flat=True)
    return im


def snowflake(im, t, c='#e8fbff', glowc='#8ae8ff'):
    s = Shape()
    for k in range(6):
        a = k * 60; tt = T(t.cx, t.cy, t.s, math.degrees(t.a) + a)
        s.line([(0, 0), (0, -0.9)], 0.09, tt); s.line([(0, -0.5), (-0.25, -0.72)], 0.07, tt); s.line([(0, -0.5), (0.25, -0.72)], 0.07, tt)
    im = glow(im, s, glowc, 10, 1.2); paint(im, s, c, '#ffffff', mix(c, '#2a6a90', 0.6), outline='#0a3050', ow=3, spec=False)
    return im


def note(im, t, c=('#ffd040', '#fff4b0', '#8a5a08'), double=False, glowc=None):
    n = Shape().ell(-0.25, 0.55, 0.32, 0.24, t=t, rot=-20).line([(0.04, 0.5), (0.04, -0.75)], 0.11, t)
    n.poly([(0.0, -0.8), (0.45, -0.45), (0.4, -0.25), (0.08, -0.5)], t)
    if double: n.ell(0.55, 0.35, 0.3, 0.22, t=t, rot=-20).line([(0.82, 0.3), (0.82, -0.6)], 0.11, t).poly([(0.04, -0.8), (0.86, -0.65), (0.86, -0.45), (0.04, -0.6)], t)
    if glowc: im = glow(im, n, glowc, 8, 1.1)
    paint(im, n, *c, ow=4); return im


def lute(im, t, body=('#c87a30', '#ffc070', '#5a2a08')):
    paint(im, Shape().poly([(0.12, -0.05), (0.55, -0.85), (0.72, -0.75), (0.3, 0.08)], t), *WOOD)
    paint(im, Shape().poly([(0.52, -0.92), (0.82, -0.98), (0.86, -0.78), (0.66, -0.72)], t), *WOOD, ow=3)
    paint(im, Shape().ell(-0.18, 0.32, 0.6, 0.55, t=t, rot=-30), *body)
    paint(im, Shape().ell(-0.12, 0.25, 0.16, t=t), '#2a1408', ow=2, flat=True)
    paint(im, Shape().line([(-0.42, 0.52), (0.62, -0.8)], 0.025, t), '#f0e8d0', ow=0, flat=True)
    return im


def harp(im, t, frame_=GOLD, strings='#fff4d0'):
    f = Shape().line([(-0.55, 0.85), (-0.55, -0.75), (-0.2, -0.9), (0.3, -0.55), (0.65, -0.6), (0.6, -0.2)], 0.14, t).line([(-0.55, 0.85), (0.6, 0.85), (0.6, -0.2)], 0.12, t)
    for k in range(5):
        x = -0.38 + k * 0.22; y0 = -0.75 + k * 0.06
        paint(im, Shape().line([(x, y0 + 0.1), (x, 0.8)], 0.025, t), strings, ow=0, flat=True)
    paint(im, f, *frame_); return im


def drum(im, t, body=('#c83a2a', '#ff8a6a', '#5a0a08'), skin='#f4e8d0'):
    paint(im, Shape().poly([(-0.7, -0.35), (0.7, -0.35), (0.65, 0.6), (-0.65, 0.6)], t).ell(0, 0.6, 0.65, 0.2, t=t), *body)
    for x in (-0.45, 0, 0.45): paint(im, Shape().line([(x - 0.15, -0.25), (x + 0.15, 0.55)], 0.04, t), *GOLD, ow=0, spec=False)
    paint(im, Shape().ell(0, -0.35, 0.7, 0.24, t=t), skin, '#ffffff', '#b8a888', ow=3)
    return im


def horn(im, t, c=('#e8d0a0', '#fff4d8', '#7a5a30'), band=GOLD):
    pts_o, pts_i = [], []
    for i in range(13):
        k = i / 12; q = math.radians(165 + k * 135)
        cx_, cy_ = math.cos(q) * 0.62 + 0.25, math.sin(q) * 0.62 + 0.35
        w = 0.06 + k * 0.3
        pts_o.append((cx_ + math.cos(q) * w, cy_ + math.sin(q) * w)); pts_i.append((cx_ - math.cos(q) * w * 0.6, cy_ - math.sin(q) * w * 0.6))
    h = Shape().poly(pts_o + pts_i[::-1], t); paint(im, h, *c)
    q = math.radians(90); end = (pts_o[-1], pts_i[-1])
    paint(im, Shape().line([end[0], end[1]], 0.1, t), *band, ow=3, spec=False)
    paint(im, Shape().line([pts_o[5], pts_i[5]], 0.07, t), *band, ow=2, spec=False)
    return im


def eye(im, t, iris='#ffc020', white='#f8f4e8', glowc=None):
    e = Shape().poly([(-0.95, 0), (-0.5, -0.45), (0, -0.55), (0.5, -0.45), (0.95, 0), (0.5, 0.45), (0, 0.55), (-0.5, 0.45)], t)
    if glowc: im = glow(im, e, glowc, 10)
    paint(im, e, white, '#ffffff', '#a8a090')
    paint(im, Shape().ell(0, 0, 0.38, t=t), iris, mix(iris, '#ffffff', 0.5), mix(iris, '#000000', 0.5), ow=2)
    paint(im, Shape().ell(0, 0, 0.14, 0.3, t=t), '#100808', ow=0, flat=True)
    paint(im, Shape().ell(-0.12, -0.14, 0.08, t=t), '#ffffff', ow=0, flat=True)
    return im


def hood(im, t, c=('#3a2a4a', '#6a5a8a', '#120a1a'), eyes='#ff3060'):
    h = Shape().poly([(0, -0.95), (0.55, -0.55), (0.75, 0.2), (0.85, 0.9), (-0.85, 0.9), (-0.75, 0.2), (-0.55, -0.55)], t)
    paint(im, h, *c)
    paint(im, Shape().ell(0, 0.05, 0.45, 0.5, t=t), '#08040c', ow=0, flat=True)
    for x in (-0.18, 0.18):
        e = Shape().poly([(x - 0.13, -0.02), (x + 0.13, -0.02), (x, 0.08)], t); im = glow(im, e, eyes, 5); paint(im, e, eyes, ow=0, flat=True)
    return im


def mask(im, t, c=('#e8e0d8', '#ffffff', '#6a6070'), mark='#c0103a'):
    m = Shape().ell(0, -0.1, 0.72, 0.85, t=t); paint(im, m, *c)
    for x in (-0.3, 0.3): paint(im, Shape().poly([(x - 0.22, -0.2), (x + 0.22, -0.28 if x < 0 else -0.12), (x + 0.18, -0.02), (x - 0.18, 0.02)], t), '#100810', ow=0, flat=True)
    paint(im, Shape().line([(-0.3, 0.42), (0, 0.5), (0.3, 0.42)], 0.05, t), '#100810', ow=0, flat=True)
    paint(im, Shape().line([(0.45, -0.75), (0.25, 0.1)], 0.08, t), mark, ow=0, flat=True)
    return im


def flask(im, t, glass=('#7ae05a', '#e0ffc0', '#2a7010'), cork=WOOD):
    f = Shape().ell(0, 0.35, 0.62, 0.55, t=t).poly([(-0.2, -0.65), (0.2, -0.65), (0.22, 0.0), (-0.22, 0.0)], t)
    paint(im, f, *glass)
    paint(im, Shape().poly([(-0.26, -0.92), (0.26, -0.92), (0.22, -0.65), (-0.22, -0.65)], t), *cork, ow=3)
    paint(im, Shape().ell(-0.22, 0.2, 0.14, 0.2, t=t), '#ffffff', ow=0, flat=True)
    return im


def cloud(im, t, c=('#7ae05a', '#d8ffb0', '#2a5a10'), glowc=None):
    cl = Shape()
    for (x, y, r) in [(-0.5, 0.15, 0.4), (0, -0.15, 0.55), (0.5, 0.1, 0.42), (0.15, 0.35, 0.45), (-0.25, 0.35, 0.4)]: cl.ell(x, y, r, t=t)
    if glowc: im = glow(im, cl, glowc, 10)
    paint(im, cl, *c); return im


def drop(im, t, c=('#7ae05a', '#e0ffc0', '#2a7010')):
    d = Shape().ell(0, 0.3, 0.55, t=t).poly([(-0.52, 0.2), (0, -0.95), (0.52, 0.2)], t)
    paint(im, d, *c); paint(im, Shape().ell(-0.18, 0.2, 0.12, 0.2, t=t), '#ffffff', ow=0, flat=True); return im


def leaf(im, t, c=('#5ad04a', '#c8ffa0', '#1a5a10')):
    l = Shape().ell(0, 0, 0.42, 0.9, t=t)
    paint(im, l, *c)
    paint(im, Shape().line([(0, 0.9), (0, -0.7)], 0.05, t), mix(c[2], '#000000', 0.2), ow=0, flat=True)
    return im


def roots(im, t, c=('#7a5030', '#c09060', '#2a1408'), leafc=None):
    for (x, b) in [(-0.5, -0.4), (0, 0.0), (0.5, 0.4)]:
        r = Shape().line([(x, 0.95), (x + b * 0.4, 0.4), (x - b * 0.2, -0.1), (x + b * 0.3, -0.6), (x, -0.9)], 0.13, t)
        paint(im, r, *c)
    if leafc:
        for (x, y, a) in [(-0.3, -0.3, -40), (0.3, 0.1, 40), (0.1, -0.7, 20)]: leaf(im, t.sub(x, y, 0.22, a), leafc)
    return im


def tooth(im, t, c=('#f4f0e0', '#ffffff', '#8a8068')):
    paint(im, Shape().poly([(-0.45, -0.9), (0.45, -0.9), (0.3, -0.2), (0.05, 0.95), (-0.15, -0.1)], t), *c); return im


def jaw(im, t, gum=('#c83a4a', '#ff8a9a', '#5a0a18'), teeth=('#f4f0e0', '#ffffff', '#8a8068'), n=6):
    top = Shape().band(0, 0.35, 0.8, 200, 340, 0.3, 0.3, t); bot = Shape().band(0, -0.35, 0.8, 20, 160, 0.3, 0.3, t)
    paint(im, top, *gum); paint(im, bot, *gum)
    for k in range(n):
        a = 205 + (130 / (n - 1)) * k; x, y = math.cos(math.radians(a)) * 0.65, 0.35 + math.sin(math.radians(a)) * 0.65
        paint(im, Shape().poly([(x - 0.09, y - 0.02), (x + 0.09, y - 0.02), (x, y + 0.28)], t), *teeth, ow=2)
        a = 25 + (130 / (n - 1)) * k; x, y = math.cos(math.radians(a)) * 0.65, -0.35 + math.sin(math.radians(a)) * 0.65
        paint(im, Shape().poly([(x - 0.09, y + 0.02), (x + 0.09, y + 0.02), (x, y - 0.28)], t), *teeth, ow=2)
    return im


def shark(im, t, c=('#6a8aa8', '#c8dcf0', '#1a2a40'), belly='#e8f0f8', eye_='#101010'):
    b = Shape().poly([(-0.95, 0.05), (-0.6, -0.3), (0.2, -0.38), (0.75, -0.15), (0.95, 0.1), (0.7, 0.3), (-0.4, 0.35), (-0.95, 0.6), (-0.8, 0.12)], t)
    b.poly([(0.0, -0.36), (0.18, -0.85), (0.4, -0.3)], t)
    paint(im, b, *c)
    paint(im, Shape().poly([(-0.4, 0.3), (0.7, 0.28), (0.9, 0.12), (0.2, 0.15)], t), belly, ow=0, flat=True)
    paint(im, Shape().ell(0.6, -0.05, 0.06, t=t), eye_, ow=0, flat=True)
    return im


def fin(im, t, c=('#5a7a98', '#c8dcf0', '#1a2a40')):
    paint(im, Shape().poly([(-0.8, 0.6), (0.1, -0.9), (0.35, -0.6), (0.6, 0.6)], t), *c); return im


def wave(im, t, c=('#3aa8e8', '#c8f4ff', '#0a3a7a'), foam='#f0ffff'):
    w = Shape().poly([(-0.95, 0.9), (-0.95, 0.2), (-0.6, -0.4), (-0.1, -0.85), (0.5, -0.8), (0.85, -0.45), (0.7, -0.15), (0.4, -0.4), (0.15, -0.3), (0.3, 0.0), (0.6, 0.3), (0.95, 0.4), (0.95, 0.9)], t)
    paint(im, w, *c)
    paint(im, Shape().line([(-0.1, -0.78), (0.5, -0.74), (0.8, -0.45)], 0.08, t), foam, ow=0, spec=False, flat=True)
    return im


def whirl(im, t, c='#4ab8f0', dark=None, arms=3, w=0.12):
    s = Shape()
    for k in range(arms):
        pts = [(math.cos(q + k * math.tau / arms) * q / 7.5, math.sin(q + k * math.tau / arms) * q / 7.5) for q in [i / 8 for i in range(4, 60)]]
        s.line(pts, w, t)
    im = glow(im, s, c, 8); paint(im, s, c, mix(c, '#ffffff', 0.7), mix(c, '#000000', 0.4), outline=dark or mix(c, '#000000', 0.7), ow=3, spec=False)
    return im


def tentacle(im, t, c=('#a04ab0', '#e0a0f0', '#3a0a4a'), sucker='#f0c0f0'):
    pts = [(math.sin(k / 10 * 3.2) * 0.35 * (1 - k / 14), 0.95 - k * 0.14) for k in range(14)]
    for i in range(len(pts) - 1):
        w = 0.32 * (1 - i / 14) + 0.04
        paint(im, Shape().line([pts[i], pts[i + 1]], w, t), *c, ow=0, spec=False)
    o = Shape()
    for i in range(len(pts) - 1): o.line([pts[i], pts[i + 1]], 0.32 * (1 - i / 14) + 0.04, t)
    tmp = Image.new('RGB', (S, S)); paint(tmp, o, *c, ow=4)
    im.paste(tmp, (0, 0), o.m.filter(ImageFilter.MaxFilter(9)))
    for i in range(1, 10, 2):
        x, y = pts[i]; paint(im, Shape().ell(x + 0.1, y, 0.06, t=t), sucker, ow=2, flat=True)
    return im


def bubble(im, t, c='#8ae0ff'):
    b = Shape().ell(0, 0, 0.9, t=t); r = Shape().ell(0, 0, 0.78, t=t)
    ring = Shape(); ring.m = ImageChops.subtract(b.m, r.m)
    inner = Image.new('RGB', (S, S), mix(c, '#ffffff', 0.4)); im = Image.blend(im, Image.composite(inner, im, r.m), 0.25)
    im = glow(im, ring, c, 6); paint(im, ring, c, '#ffffff', mix(c, '#000000', 0.3), ow=0, spec=False)
    paint(im, Shape().arc(0, 0, 0.62, 200, 250, 0.1, t), '#ffffff', ow=0, flat=True)
    return im


def scales(im, t, c=('#3ab8a8', '#a8fff0', '#0a4a4a')):
    for row in range(3):
        for col in range(3 - row % 2):
            x = -0.5 + col * 0.5 + (0.25 if row % 2 else 0); y = -0.5 + row * 0.42
            paint(im, Shape().ell(x, y, 0.3, t=t).sub(Shape().poly([(-1, y - 0.45), (1, y - 0.45), (1, y - 0.05), (-1, y - 0.05)], t)), *c, ow=3)
    return im


def shell(im, t, c=('#e890b0', '#ffe0f0', '#7a2a4a')):
    s = Shape().poly([(0, 0.85), (-0.9, -0.1), (-0.7, -0.6), (-0.3, -0.85), (0.3, -0.85), (0.7, -0.6), (0.9, -0.1)], t)
    paint(im, s, *c)
    for k in range(-3, 4): paint(im, Shape().line([(0, 0.8), (k * 0.24, -0.78)], 0.04, t), c[2], ow=0, flat=True)
    paint(im, Shape().poly([(-0.25, 0.7), (0.25, 0.7), (0.15, 0.95), (-0.15, 0.95)], t), *c, ow=3)
    return im


def hammer(im, t, head=('#8a94a8', '#e0e8f4', '#343c50'), handle=WOOD):
    paint(im, Shape().line([(0, 0.95), (0, -0.4)], 0.12, t), *handle)
    paint(im, Shape().poly([(-0.7, -0.85), (0.7, -0.85), (0.7, -0.3), (-0.7, -0.3)], t), *head)
    for x in (-0.7, 0.7): paint(im, Shape().poly([(x - 0.08, -0.92), (x + 0.08, -0.92), (x + 0.08, -0.23), (x - 0.08, -0.23)], t), *GOLD, ow=3)
    return im


def helmet(im, t, metal=('#c8a040', '#fff0a0', '#6a4a10'), wings='#f4f4ff', plume=None):
    if wings:
        for fx_ in (-1, 1):
            w = Shape().poly([(0.5 * fx_, -0.1), (0.95 * fx_, -0.75), (0.85 * fx_, -0.3), (1.0 * fx_, -0.45), (0.8 * fx_, 0.05)], t); paint(im, w, wings, '#ffffff', '#8a8aa8', ow=3)
    h = Shape().ell(0, -0.05, 0.6, 0.65, t=t).poly([(-0.6, -0.05), (0.6, -0.05), (0.55, 0.75), (0.2, 0.8), (0.12, 0.3), (-0.12, 0.3), (-0.2, 0.8), (-0.55, 0.75)], t)
    paint(im, h, *metal)
    paint(im, Shape().poly([(-0.42, 0.05), (-0.08, 0.05), (-0.08, 0.2), (-0.42, 0.2)], t).poly([(0.42, 0.05), (0.08, 0.05), (0.08, 0.2), (0.42, 0.2)], t), '#100808', ow=0, flat=True)
    return im


def tower(im, t, stone=('#9a98a8', '#e0e0ec', '#3a3848')):
    tw = Shape().poly([(-0.5, 0.9), (-0.45, -0.45), (0.45, -0.45), (0.5, 0.9)], t)
    for x in (-0.55, -0.15, 0.25): tw.poly([(x, -0.45), (x, -0.8), (x + 0.3, -0.8), (x + 0.3, -0.45)], t)
    paint(im, tw, *stone)
    for y in (-0.1, 0.3): paint(im, Shape().line([(-0.45, y), (0.45, y)], 0.03, t), stone[2], ow=0, flat=True)
    paint(im, Shape().ell(0, 0.55, 0.18, 0.3, t=t).poly([(-0.18, 0.55), (0.18, 0.55), (0.18, 0.9), (-0.18, 0.9)], t), '#1a1018', ow=0, flat=True)
    return im


def wings(im, t, c=('#f4f8ff', '#ffffff', '#8a9ab8'), n=4):
    for fx_ in (-1, 1):
        for k in range(n):
            y = -0.55 + k * 0.28; L = 0.95 - k * 0.15
            f = Shape().poly([(0.15 * fx_, y + 0.1), (L * fx_, y - 0.2), ((L - 0.1) * fx_, y + 0.1), (0.15 * fx_, y + 0.3)], t)
            paint(im, f, *c, ow=3)
    return im


def feather(im, t, c=('#f4f8ff', '#ffffff', '#7a8aa8')):
    f = Shape().ell(0, -0.1, 0.32, 0.85, t=t); paint(im, f, *c)
    paint(im, Shape().line([(0, 0.95), (0, -0.85)], 0.04, t), c[2], ow=0, flat=True)
    for k in range(4): paint(im, Shape().line([(0, -0.5 + k * 0.3), (0.28 if k % 2 else -0.28, -0.6 + k * 0.3)], 0.025, t), c[2], ow=0, flat=True)
    return im


def boot(im, t, c=('#7a4a2a', '#c08a5a', '#2a1408'), wing=None):
    b = Shape().poly([(-0.35, -0.85), (0.25, -0.85), (0.25, 0.25), (0.85, 0.45), (0.85, 0.85), (-0.4, 0.85)], t); paint(im, b, *c)
    paint(im, Shape().poly([(-0.42, -0.9), (0.32, -0.9), (0.32, -0.7), (-0.42, -0.7)], t), *GOLD, ow=3)
    if wing: wings(im, t.sub(-0.25, -0.3, 0.6, 0), wing, n=3) if False else [paint(im, Shape().poly([(-0.35, -0.4 + k * 0.2), (-0.95, -0.75 + k * 0.25), (-0.85, -0.45 + k * 0.25), (-0.35, -0.2 + k * 0.2)], t), wing, '#ffffff', mix(wing, '#000000', 0.4), ow=3) for k in range(3)]
    return im


def book(im, t, cover=('#5a2a8a', '#a070d0', '#1a0a30'), page='#f4ecd8', rune=None):
    paint(im, Shape().poly([(-0.95, -0.5), (0, -0.3), (0.95, -0.5), (0.95, 0.65), (0, 0.85), (-0.95, 0.65)], t), *cover)
    paint(im, Shape().poly([(-0.85, -0.52), (-0.03, -0.35), (-0.03, 0.72), (-0.85, 0.55)], t).poly([(0.85, -0.52), (0.03, -0.35), (0.03, 0.72), (0.85, 0.55)], t), page, '#ffffff', '#b8a888', ow=2)
    if rune: im = fx(im, Shape().star(0, -0.45, 0.5, 0.2, 5, t), rune, rad=10, k=1.3)
    return im


def lightning(im, t, c='#fff060', glowc='#ffe040'):
    l = Shape().poly([(0.2, -0.95), (-0.35, 0.1), (0.0, 0.1), (-0.25, 0.95), (0.4, -0.15), (0.05, -0.15), (0.35, -0.95)], t)
    im = glow(im, l, glowc, 10, 1.2); paint(im, l, c, '#ffffff', mix(c, '#8a6a00', 0.5), outline='#3a2a00', ow=3, spec=False)
    return im


def portal(im, t, c='#b060ff', inner='#1a0630'):
    o = Shape().ell(0, 0, 0.62, 0.9, t=t)
    im = glow(im, o, c, 12, 1.2)
    paint(im, o, c, mix(c, '#ffffff', 0.6), mix(c, '#000000', 0.4), outline=mix(c, '#000000', 0.7), ow=3, spec=False)
    paint(im, Shape().ell(0, 0, 0.48, 0.76, t=t), inner, ow=0, flat=True)
    sw = Shape()
    for k in range(3): sw.arc(0, 0, 0.18 + k * 0.14, k * 120, k * 120 + 200, 0.05, T(t.cx, t.cy, t.s * 0.95, math.degrees(t.a)))
    paint(im, sw, mix(c, '#ffffff', 0.4), ow=0, flat=True)
    return im


def crown(im, t, c=GOLD, gem='#e0204a'):
    paint(im, Shape().poly([(-0.85, 0.55), (-0.9, -0.55), (-0.45, -0.05), (0, -0.75), (0.45, -0.05), (0.9, -0.55), (0.85, 0.55)], t), *c)
    for x in (-0.45, 0, 0.45): paint(im, Shape().ell(x, 0.3, 0.12, t=t), gem, mix(gem, '#ffffff', 0.6), mix(gem, '#000000', 0.5), ow=2)
    return im


def hand(im, t, c=('#e8e0c8', '#ffffff', '#6a6048'), bony=True):
    w = 0.1 if bony else 0.18
    hnd = Shape().ell(0, 0.4, 0.42, 0.38, t=t)
    for k, (x, L) in enumerate([(-0.33, 0.55), (-0.11, 0.75), (0.11, 0.72), (0.31, 0.55)]): hnd.line([(x, 0.25), (x * 1.2, 0.25 - L)], w, t)
    hnd.line([(-0.4, 0.45), (-0.8, 0.05)], w, t); hnd.line([(0, 0.6), (0, 0.98)], 0.2, t)
    paint(im, hnd, *c); return im


def chain(im, t, c=STEEL, n=4):
    for k in range(n):
        x = -0.75 + k * 0.5
        o = Shape().ell(x, 0, 0.3, 0.18, t=t, rot=0 if k % 2 == 0 else 0); o.sub(Shape().ell(x, 0, 0.18, 0.07, t=t))
        if k % 2: o = Shape().ell(x, 0, 0.12, 0.28, t=t).sub(Shape().ell(x, 0, 0.04, 0.17, t=t))
        paint(im, o, *c, ow=3)
    return im


def target(im, t, c='#ff3040', glowc=None):
    r = Shape().arc(0, 0, 0.75, 0, 360, 0.1, t).arc(0, 0, 0.42, 0, 360, 0.08, t)
    for a in (0, 90, 180, 270): r.line([(math.cos(math.radians(a)) * 0.55, math.sin(math.radians(a)) * 0.55), (math.cos(math.radians(a)) * 0.98, math.sin(math.radians(a)) * 0.98)], 0.08, t)
    im = glow(im, r, glowc or c, 6); paint(im, r, c, mix(c, '#ffffff', 0.6), mix(c, '#000000', 0.4), outline='#1a0408', ow=3, spec=False)
    return im


def bell(im, t, c=GOLD):
    b = Shape().poly([(-0.2, -0.75), (0.2, -0.75), (0.45, -0.3), (0.55, 0.35), (0.85, 0.6), (-0.85, 0.6), (-0.55, 0.35), (-0.45, -0.3)], t)
    paint(im, b, *c); paint(im, Shape().ell(0, 0.72, 0.16, t=t), *c, ow=3)
    paint(im, Shape().arc(0, -0.82, 0.12, 180, 360, 0.06, t), *c, ow=2)
    return im


def trumpet(im, t, c=GOLD):
    tr = Shape().poly([(-0.95, -0.08), (0.2, -0.1), (0.85, -0.55), (0.85, 0.55), (0.2, 0.1), (-0.95, 0.08)], t)
    paint(im, tr, *c)
    paint(im, Shape().ell(0.85, 0, 0.12, 0.55, t=t), mix(c[2], '#000000', 0.3), ow=2, flat=True)
    for x in (-0.4, -0.2): paint(im, Shape().poly([(x - 0.04, -0.1), (x + 0.04, -0.1), (x + 0.04, -0.35), (x - 0.04, -0.35)], t), *c, ow=2)
    return im


def violin(im, t, body=('#5a1a2a', '#a04a5a', '#1a0408')):
    paint(im, Shape().poly([(-0.06, -0.3), (0.06, -0.3), (0.06, -0.85), (-0.06, -0.85)], t), '#1a1010', ow=3, flat=True)
    paint(im, Shape().ell(0, 0.0, 0.42, 0.3, t=t).ell(0, 0.5, 0.5, 0.38, t=t).poly([(-0.25, 0.1), (0.25, 0.1), (0.25, 0.35), (-0.25, 0.35)], t), *body)
    for x in (-0.15, 0.15): paint(im, Shape().line([(x, 0.15), (x * 0.6, 0.5)], 0.03, t), '#100808', ow=0, flat=True)
    paint(im, Shape().ell(0, -0.9, 0.08, t=t), '#1a1010', ow=2, flat=True)
    return im


def flute(im, t, c=('#c8d8f0', '#ffffff', '#4a5a80')):
    paint(im, Shape().poly([(-0.95, -0.06), (0.95, -0.06), (0.95, 0.06), (-0.95, 0.06)], t), *c)
    for x in (-0.3, -0.05, 0.2, 0.45): paint(im, Shape().ell(x, 0, 0.04, t=t), '#202838', ow=0, flat=True)
    return im


def metronome(im, t, c=('#b06a30', '#f0b070', '#4a2008')):
    paint(im, Shape().poly([(-0.25, -0.85), (0.25, -0.85), (0.6, 0.85), (-0.6, 0.85)], t), *c)
    paint(im, Shape().poly([(-0.18, 0.4), (0.18, 0.4), (0.25, 0.7), (-0.25, 0.7)], t), '#f4e8d0', ow=2, flat=True)
    paint(im, Shape().line([(0, 0.55), (0.4, -0.75)], 0.06, t), *STEEL, ow=2)
    paint(im, Shape().poly([(0.22, -0.3), (0.38, -0.25), (0.32, -0.08), (0.16, -0.13)], t), *GOLD, ow=2)
    return im


def tambourine(im, t, c=('#d8a060', '#ffe0a0', '#6a3a10')):
    r = Shape().ell(0, 0, 0.85, t=t); paint(im, r, *c)
    paint(im, Shape().ell(0, 0, 0.68, t=t), '#f4e8d0', '#ffffff', '#b8a888', ow=2)
    for k in range(6):
        a = math.radians(k * 60); paint(im, Shape().ell(math.cos(a) * 0.77, math.sin(a) * 0.77, 0.13, 0.08, t=t, rot=k * 60 + 90), *GOLD, ow=2)
    return im


def lyre(im, t, c=GOLD, strings='#fff4d0'):
    f = Shape().line([(-0.6, -0.85), (-0.7, -0.3), (-0.4, 0.4), (0, 0.7), (0.4, 0.4), (0.7, -0.3), (0.6, -0.85)], 0.13, t).line([(-0.45, -0.55), (0.45, -0.55)], 0.1, t)
    for x in (-0.24, -0.08, 0.08, 0.24): paint(im, Shape().line([(x, -0.5), (x, 0.55)], 0.025, t), strings, ow=0, flat=True)
    paint(im, f, *c)
    paint(im, Shape().poly([(-0.2, 0.68), (0.2, 0.68), (0.25, 0.95), (-0.25, 0.95)], t), *c, ow=3)
    return im


def gate(im, t, stone=('#5a4a6a', '#9a8ab0', '#1a1022'), inner='#b060ff'):
    paint(im, Shape().ell(0, -0.3, 0.8, 0.6, t=t).poly([(-0.8, -0.3), (0.8, -0.3), (0.8, 0.95), (-0.8, 0.95)], t), *stone)
    i = Shape().ell(0, -0.25, 0.55, 0.45, t=t).poly([(-0.55, -0.25), (0.55, -0.25), (0.55, 0.95), (-0.55, 0.95)], t)
    im = glow(im, i, inner, 10, 1.2); paint(im, i, inner, mix(inner, '#ffffff', 0.6), '#1a0630', ow=0, spec=False)
    im = whirl(im, t.sub(0, 0.15, 0.7), mix(inner, '#ffffff', 0.5), arms=3, w=0.09)
    return im


def tree(im, t, bark=('#4a3a3a', '#8a7070', '#140a0a'), dead=True):
    tr = Shape().line([(0, 0.95), (0, -0.1)], 0.22, t)
    for (a, b) in [((0, 0.1), (-0.6, -0.55)), ((0, -0.05), (0.55, -0.7)), ((-0.35, -0.3), (-0.75, -0.2)), ((0.3, -0.4), (0.75, -0.3)), ((0, -0.1), (0.05, -0.9))]:
        tr.line([a, b], 0.09, t)
    paint(im, tr, *bark); return im


def footprints(im, t, c=('#c8d8ff', '#ffffff', '#4a5a90')):
    for (x, y, a) in [(-0.4, 0.55, -10), (0.15, 0.05, 10), (-0.3, -0.45, -10), (0.3, -0.9, 10)]:
        tt = t.sub(x, y, 0.42, a)
        paint(im, Shape().ell(0, 0.1, 0.38, 0.6, t=tt), *c, ow=3)
        for k in range(3): paint(im, Shape().ell(-0.25 + k * 0.25, -0.65, 0.1, t=tt), *c, ow=2)
    return im


def bird(im, t, c=('#ff7a20', '#ffe070', '#8a1a00'), glowc='#ffa030'):
    b = Shape().ell(0, 0.1, 0.25, 0.35, t=t).ell(0, -0.35, 0.18, t=t).poly([(0, -0.38), (0.32, -0.32), (0.05, -0.25)], t)
    for fx_ in (-1, 1): b.poly([(0.1 * fx_, -0.05), (0.95 * fx_, -0.75), (0.85 * fx_, -0.35), (0.7 * fx_, -0.3), (0.6 * fx_, 0.0), (0.15 * fx_, 0.25)], t)
    b.poly([(-0.15, 0.35), (0, 0.98), (0.15, 0.35)], t).poly([(-0.1, 0.4), (-0.4, 0.95), (0, 0.5)], t).poly([(0.1, 0.4), (0.4, 0.95), (0, 0.5)], t)
    im = glow(im, b, glowc, 12, 1.2); paint(im, b, *c, outline='#3a0800', ow=3)
    return im


def serpent(im, t, c=('#2a7ad0', '#8ad0ff', '#0a2a5a'), belly='#e8d080'):
    pts = [(-0.85, 0.85), (-0.7, 0.3), (-0.2, 0.05), (0.2, 0.3), (0.55, 0.1), (0.5, -0.4), (0.15, -0.6)]
    body = Shape().line(pts, 0.28, t); paint(im, body, *c)
    hd = Shape().poly([(0.15, -0.8), (0.55, -0.85), (0.9, -0.6), (0.65, -0.4), (0.2, -0.42)], t); paint(im, hd, *c)
    paint(im, Shape().ell(0.5, -0.68, 0.06, t=t), '#ffe040', ow=0, flat=True)
    for (x, y) in [(0.45, -0.95), (0.3, -1.0)]: paint(im, Shape().poly([(x, y + 0.15), (x + 0.12, y + 0.1), (x + 0.02, y - 0.12)], t), *GOLD, ow=2)
    return im


def shadow_fig(im, t, c='#2a1a3a', eyes='#ff3060', alpha=255):
    f = Shape().ell(0, -0.55, 0.32, t=t).poly([(-0.25, -0.3), (0.25, -0.3), (0.65, 0.2), (0.75, 0.95), (-0.75, 0.95), (-0.65, 0.2)], t)
    tmp = im.copy(); paint(tmp, f, c, mix(c, '#ffffff', 0.25), mix(c, '#000000', 0.5), outline='#06020a', ow=3)
    for x in (-0.12, 0.12):
        e = Shape().ell(x, -0.55, 0.06, 0.04, t=t); tmp = glow(tmp, e, eyes, 4); paint(tmp, e, eyes, ow=0, flat=True)
    return Image.blend(im, tmp, alpha / 255)


def moon(im, t, c='#fff0c0', glowc='#ffe080'):
    m = Shape().ell(0, 0, 0.8, t=t).sub(Shape().ell(0.35, -0.2, 0.7, t=t))
    im = glow(im, m, glowc, 12); paint(im, m, c, '#ffffff', mix(c, '#8a6a20', 0.5), ow=0, spec=False); return im


def sun(im, t, c='#ffe060', glowc='#ffb030'):
    s = Shape().star(0, 0, 0.95, 0.6, 12, t).ell(0, 0, 0.55, t=t)
    im = glow(im, s, glowc, 14, 1.3); paint(im, s, c, '#ffffff', mix(c, '#a05a00', 0.5), ow=0, spec=False)
    paint(im, Shape().ell(0, 0, 0.45, t=t), mix(c, '#ffffff', 0.6), ow=0, spec=False); return im


def rune_stone(im, t, c=('#5a6a80', '#a0b0c8', '#1a2030'), rune='#5af0ff'):
    paint(im, Shape().poly([(-0.55, -0.85), (0.5, -0.9), (0.7, 0.75), (-0.65, 0.85)], t), *c)
    r = Shape().line([(0, -0.6), (0, 0.6)], 0.1, t).line([(0, -0.3), (0.35, -0.55)], 0.1, t).line([(0, 0.1), (-0.35, -0.15)], 0.1, t)
    im = fx(im, r, rune, rad=6, k=1.2); return im


def glacier(im, t, c=('#a8e8ff', '#ffffff', '#3a7ab0')):
    g = Shape().poly([(-0.95, 0.8), (-0.55, -0.3), (-0.3, 0.05), (0.05, -0.85), (0.4, -0.1), (0.6, -0.4), (0.95, 0.8)], t)
    paint(im, g, *c)
    paint(im, Shape().poly([(0.05, -0.85), (-0.15, -0.4), (0.0, -0.45), (0.15, -0.2), (0.25, -0.45)], t), '#ffffff', ow=0, flat=True)
    return im


# ======================================================================
# EFECTOS
# ======================================================================
def slash(im, cx, cy, r, a0, a1, col, w=0.14, light=None):
    s = Shape().band(cx, cy, r, a0, a1, w * 0.15, w)
    s2 = Shape(); s2.m = s.m.copy()
    return fx(im, s, col, light)


def spin(im, cx, cy, r, col, w=0.07, gap=60, a0=0):
    s = Shape().band(cx, cy, r, a0 + gap, a0 + 360, w * 0.35, w * 1.3)
    ang = math.radians(a0 + 360); hx, hy = cx + math.cos(ang) * r, cy + math.sin(ang) * r
    tx, ty = -math.sin(ang), math.cos(ang)
    s.poly([(hx - math.cos(ang) * w * 1.3, hy - math.sin(ang) * w * 1.3), (hx + math.cos(ang) * w * 1.3, hy + math.sin(ang) * w * 1.3), (hx + tx * w * 2.2, hy + ty * w * 2.2)])
    return fx(im, s, col)


def burst(im, cx, cy, r0, r1, n, col, rot=-90):
    return fx(im, Shape().star(cx, cy, r0, r1, n, rot=rot), col, rad=12, k=1.2)


def ring(im, cx, cy, r, col, w=0.04):
    return fx(im, Shape().arc(cx, cy, r, 0, 360, w), col, rad=8)


def cracks(im, cx, cy, col='#ffb030', dark='#1a0a04', n=5, L=0.4, seed=3):
    R = random.Random(seed); s = Shape()
    for k in range(n):
        a = math.radians(-180 + (k + 0.5) * 180 / n + R.uniform(-10, 10)); pts = [(cx, cy)]
        x, y = cx, cy
        for j in range(4):
            x += math.cos(a + R.uniform(-0.4, 0.4)) * L / 4; y += math.sin(a) * L / 8 + 0.01; pts.append((x, y))
        s.line(pts, 0.025)
    paint(im, Shape().ell(cx, cy + 0.02, L * 0.9, L * 0.25), dark, ow=0, flat=True)
    return fx(im, s, col, rad=5)


def speed(im, col, ang=0, n=6, seed=4, area=(0.1, 0.9)):
    R = random.Random(seed); s = Shape()
    for k in range(n):
        y = R.uniform(*area); x = R.uniform(0.05, 0.4); L = R.uniform(0.2, 0.4)
        a = math.radians(ang); s.line([(x, y), (x + math.cos(a) * L, y + math.sin(a) * L)], 0.02)
    return fx(im, s, col, rad=4)


def sparkles(im, pts, col='#ffffff', glowc=None):
    s = Shape()
    for (x, y, r) in pts: s.star(x, y, r, r * 0.25, 4, rot=0)
    return fx(im, s, col, g=glowc, rad=5)


def beam(im, x, col, w=0.22, top=-0.1, bot=0.8):
    b = Shape().poly([(x - w * 0.4, top), (x + w * 0.4, top), (x + w / 2, bot), (x - w / 2, bot)])
    return fx(im, b, col, rad=16, k=1.2)


def waves_sound(im, cx, cy, col, n=3, a0=-50, a1=50, r0=0.12, dr=0.1, w=0.035):
    s = Shape()
    for k in range(n): s.arc(cx, cy, r0 + k * dr, a0, a1, w)
    return fx(im, s, col, rad=5)


def mist(im, col, seed=5, n=7, alpha=0.55, area=(0.15, 0.85, 0.2, 0.9)):
    R = random.Random(seed); s = Shape()
    for k in range(n): s.ell(R.uniform(area[0], area[1]), R.uniform(area[2], area[3]), R.uniform(0.12, 0.22))
    m = s.m.filter(ImageFilter.GaussianBlur(10)).point(lambda v: int(v * alpha))
    return Image.composite(Image.new('RGB', (S, S), rgb(col)), im, m)


def plus(im, cx, cy, r, col='#6af08a'):
    s = Shape().poly([(cx - r * 0.3, cy - r), (cx + r * 0.3, cy - r), (cx + r * 0.3, cy + r), (cx - r * 0.3, cy + r)]).poly([(cx - r, cy - r * 0.3), (cx + r, cy - r * 0.3), (cx + r, cy + r * 0.3), (cx - r, cy + r * 0.3)])
    im = glow(im, s, col, 6); paint(im, s, col, '#ffffff', mix(col, '#000000', 0.5), outline='#0a2a10', ow=3); return im


def uparrow(im, cx, cy, r, col='#ffe060'):
    s = Shape().poly([(cx, cy - r), (cx + r * 0.75, cy), (cx + r * 0.3, cy), (cx + r * 0.3, cy + r), (cx - r * 0.3, cy + r), (cx - r * 0.3, cy), (cx - r * 0.75, cy)])
    im = glow(im, s, col, 6); paint(im, s, col, '#ffffff', mix(col, '#000000', 0.5), outline='#2a1a00', ow=3); return im
