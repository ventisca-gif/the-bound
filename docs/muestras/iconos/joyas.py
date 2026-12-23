"""8.07 · Iconos HD de las joyas hechas con tesoros (collares y anillos). Pedido de Sergio (23 dic 2026): «bien diseñados…
diseño HD y mejor píxeles superando al actual… que no se vean feos o repetidos por otros collares».
Cada joya tiene su propio dibujo (metal, engaste, gema y motivo distintos), fondo transparente, pintada a 192 px y
reducida a 48 px con la misma biblioteca que los iconos de habilidad (lib.py). `python3 joyas.py` deja out_joyas/,
joyas.png (hoja) y joyas_atlas.webp + joyas_16.json (para src/..._v807_joyas.js)."""
import math, os, sys, json, base64, io
os.chdir(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, '.')
from lib import S, Shape, paint, rgb, mix, I
from PIL import Image, ImageDraw, ImageFilter, ImageChops

def new(): return Image.new('RGBA', (S, S), (0, 0, 0, 0))
def glowA(im, sh, col, rad=12, k=1.0):
    m = sh.m if isinstance(sh, Shape) else sh
    a = m.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(rad)).point(lambda v: min(255, int(v * k * 0.8)))
    lay = Image.new('RGBA', (S, S), rgb(col) + (0,)); lay.putalpha(a); out = Image.new('RGBA', (S, S), (0, 0, 0, 0)); out.alpha_composite(lay); out.alpha_composite(im); return out
def sparkle(im, x, y, r, col='#ffffff'):
    d = ImageDraw.Draw(im); X, Y = x * S, y * S; R = r * S
    for a, L in ((0, 1), (90, 1), (45, 0.45), (135, 0.45)):
        q = math.radians(a); dx, dy = math.cos(q) * R * L, math.sin(q) * R * L
        d.line([(X - dx, Y - dy), (X + dx, Y + dy)], fill=rgb(col) + (235,), width=max(2, int(R * 0.18)))
    d.ellipse([X - R * 0.22, Y - R * 0.22, X + R * 0.22, Y + R * 0.22], fill=rgb(col) + (255,))

# ---------- piezas ----------
def band(im, cx, cy, rx, ry, w, metal, ow=5):
    """Aro de anillo visto en 3/4: elipse menos elipse (la parte de atrás algo más oscura)."""
    o = Shape().ell(cx, cy, rx, ry); i = Shape().ell(cx, cy + w * 0.12, rx - w, ry - w * 0.8); o.sub(i)
    back = Shape().ell(cx, cy, rx, ry); back.sub(Shape().ell(cx, cy + w * 0.12, rx - w, ry - w * 0.8)); back.m = ImageChops.multiply(back.m, Image.linear_gradient('L').point(lambda v: 255 if v < S * 0 + 120 else 0).resize((S, S)))
    paint(im, o, *metal, ow=ow)
    # línea de brillo del metal
    hi = Shape().arc(cx, cy, rx - w * 0.45, 200, 320, w * 0.16); paint(im, hi, mix(metal[1], '#ffffff', 0.5), ow=0, spec=False, flat=True)
    return o
def gem(im, cx, cy, r, c, cut='oval', rot=0, ow=5, glowc=None, facets=True):
    sh = Shape()
    if cut == 'oval': sh.ell(cx, cy, r, r * 1.18, rot=rot)
    elif cut == 'round': sh.ell(cx, cy, r, r)
    elif cut == 'marquise': sh.poly([(cx, cy - r * 1.5), (cx + r * 0.8, cy - r * 0.4), (cx + r * 0.8, cy + r * 0.4), (cx, cy + r * 1.5), (cx - r * 0.8, cy + r * 0.4), (cx - r * 0.8, cy - r * 0.4)])
    elif cut == 'hex': sh.poly([(cx + math.cos(math.radians(a + 30 + rot)) * r, cy + math.sin(math.radians(a + 30 + rot)) * r) for a in range(0, 360, 60)])
    elif cut == 'tear': sh.poly([(cx, cy - r * 1.5)] + [(cx + math.cos(math.radians(a)) * r, cy + r * 0.25 + math.sin(math.radians(a)) * r) for a in range(-20, 201, 10)])
    elif cut == 'trillion': sh.poly([(cx, cy - r * 1.1), (cx + r * 1.05, cy + r * 0.75), (cx - r * 1.05, cy + r * 0.75)])
    elif cut == 'sq': sh.poly([(cx - r, cy - r * 0.8), (cx + r, cy - r * 0.8), (cx + r * 0.8, cy + r), (cx - r * 0.8, cy + r)])
    if glowc: im2 = glowA(im, sh, glowc, rad=int(r * S * 0.35), k=1.1); im.paste(im2, (0, 0))
    paint(im, sh, *c, ow=ow, hl=0.7)
    if facets:
        d = ImageDraw.Draw(im); L = rgb(mix(c[1], '#ffffff', 0.4)) + (150,); D = rgb(c[2]) + (120,)
        X, Y, R = cx * S, cy * S, r * S
        d.polygon([(X - R * 0.45, Y - R * 0.35), (X + R * 0.1, Y - R * 0.55), (X - R * 0.05, Y + R * 0.05)], fill=L)
        d.polygon([(X + R * 0.15, Y + R * 0.25), (X + R * 0.6, Y + R * 0.1), (X + R * 0.35, Y + R * 0.65)], fill=D)
    return sh
def prongs(im, cx, cy, r, metal, n=4, rot=45):
    for k in range(n):
        q = math.radians(rot + k * 360 / n); x, y = cx + math.cos(q) * r, cy + math.sin(q) * r
        paint(im, Shape().ell(x, y, r * 0.18), *metal, ow=3)
def bezel(im, cx, cy, r, metal, ry=None, cut='round'):
    sh = Shape().ell(cx, cy, r, ry or r) if cut == 'round' else Shape().poly([(cx + math.cos(math.radians(a + 30)) * r, cy + math.sin(math.radians(a + 30)) * r) for a in range(0, 360, 60)])
    paint(im, sh, *metal, ow=5); return sh
def chain(im, pts, metal, link=0.032, ow=3):
    """Cadena: eslabones alternos a lo largo de la curva."""
    acc = []; tot = 0
    for a, b in zip(pts, pts[1:]): tot += math.dist(a, b)
    step = link * 1.5; n = int(tot / step); seg = 0; pos = 0
    P = []
    for k in range(n + 1):
        t = k * step
        while seg < len(pts) - 2 and t > pos + math.dist(pts[seg], pts[seg + 1]): pos += math.dist(pts[seg], pts[seg + 1]); seg += 1
        a, b = pts[seg], pts[seg + 1]; L = math.dist(a, b) or 1; u = (t - pos) / L
        P.append((a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, math.degrees(math.atan2(b[1] - a[1], b[0] - a[0]))))
    for k, (x, y, ang) in enumerate(P):
        o = Shape().ell(x, y, link, link * (0.62 if k % 2 else 0.4), rot=ang)
        if k % 2 == 0: o.sub(Shape().ell(x, y, link * 0.55, link * 0.18, rot=ang))
        paint(im, o, *metal, ow=ow, spec=False)
def cord(im, pts, col, w=0.022, ow=3):
    paint(im, Shape().line(pts, w), *col, ow=ow, spec=False)
def arcpts(cx, cy, rx, ry, a0, a1, n=30): return [(cx + math.cos(math.radians(a0 + (a1 - a0) * i / n)) * rx, cy + math.sin(math.radians(a0 + (a1 - a0) * i / n)) * ry) for i in range(n + 1)]

GOLD = ('#e0a838', '#fff0a0', '#7a4a10'); ROSEG = ('#d8906a', '#ffd8c0', '#6a3420'); SILV = ('#b8c4d8', '#ffffff', '#4a5670')
BRONZE = ('#b0703a', '#f0b880', '#4a2410'); IRON = ('#4a4a5a', '#9a9ab0', '#14141c'); BONE = ('#e8dcc0', '#fffaf0', '#7a6a48')
STARI = ('#6a7a9a', '#d0e0ff', '#1e2638'); OBS = ('#2a1e3a', '#7a6aa0', '#0a0612')

SP = {}
def ic(k):
    def w(f): SP[k] = f; return f
    return w

# ================= ANILLOS =================
@ic('rz9_tz_dunas')   # Anillo de las Dunas: oro viejo envuelto en venda, topacio de arena tallado en marquesa, escamas
def _():
    im = new(); band(im, 0.5, 0.62, 0.30, 0.24, 0.085, GOLD)
    for a in range(20, 170, 30):   # dunas grabadas en el aro (ondas de arena)
        x, y = 0.5 + math.cos(math.radians(a)) * 0.265, 0.62 + math.sin(math.radians(a)) * 0.205
        paint(im, Shape().arc(x, y + 0.012, 0.028, 200, 340, 0.011), '#8a5a14', ow=0, spec=False, flat=True)
    paint(im, Shape().band(0.5, 0.62, 0.30, 25, 155, 0.03, 0.03), '#e4d6b4', '#fffaf0', '#8a7a58', ow=3)   # una venda fina que envuelve el aro
    for x in (0.22, 0.78):
        paint(im, Shape().ell(x, 0.56, 0.03, 0.022), '#c8a060', '#ffe0a0', '#6a4a20', ow=3)
    paint(im, Shape().poly([(0.5, 0.06), (0.68, 0.30), (0.5, 0.54), (0.32, 0.30)]), *GOLD, ow=5)
    gem(im, 0.5, 0.30, 0.10, ('#e8a030', '#fff0b0', '#8a4a08'), cut='marquise', glowc='#ffcf60')
    sparkle(im, 0.45, 0.22, 0.05); return im

@ic('rz9_tz_astral')  # Sortija del Ciervo Astral: plata con dos astas, gema estelar azul redonda con polvo de estrellas
def _():
    im = new(); band(im, 0.5, 0.66, 0.27, 0.21, 0.07, SILV)
    for s in (-1, 1):
        paint(im, Shape().line([(0.5 + s * 0.07, 0.40), (0.5 + s * 0.20, 0.24), (0.5 + s * 0.24, 0.10)], 0.035), *BONE, ow=4)
        paint(im, Shape().line([(0.5 + s * 0.17, 0.28), (0.5 + s * 0.30, 0.22)], 0.028), *BONE, ow=4)
        paint(im, Shape().line([(0.5 + s * 0.21, 0.17), (0.5 + s * 0.13, 0.08)], 0.025), *BONE, ow=4)
    bezel(im, 0.5, 0.44, 0.115, SILV)
    gem(im, 0.5, 0.44, 0.085, ('#3a6ad8', '#c8e0ff', '#0e1e5a'), cut='round', glowc='#8ab8ff')
    d = ImageDraw.Draw(im)
    for x, y in ((0.47, 0.42), (0.53, 0.47), (0.51, 0.40), (0.46, 0.48)): d.ellipse([x * S - 2, y * S - 2, x * S + 2, y * S + 2], fill=(255, 255, 255, 230))
    sparkle(im, 0.62, 0.36, 0.045, '#e0f0ff'); sparkle(im, 0.33, 0.30, 0.03, '#e0f0ff'); return im

@ic('rz9_tz_umbrio')  # Anillo Umbrío: hierro negro con placas, dos cuernos de demonio y gema de eclipse hexagonal
def _():
    im = new(); band(im, 0.5, 0.64, 0.30, 0.23, 0.09, IRON)
    for a in (210, 250, 290, 330):
        x, y = 0.5 + math.cos(math.radians(a)) * 0.3, 0.64 + math.sin(math.radians(a)) * 0.23
        paint(im, Shape().ell(x, y, 0.028), '#8a2030', '#ff6a7a', '#3a0610', ow=3)
    for s in (-1, 1):
        paint(im, Shape().poly([(0.5 + s * 0.10, 0.40), (0.5 + s * 0.22, 0.22), (0.5 + s * 0.30, 0.10), (0.5 + s * 0.20, 0.30), (0.5 + s * 0.06, 0.46)]), '#3a1418', '#a04a50', '#0e0406', ow=4)
    bezel(im, 0.5, 0.42, 0.13, IRON, cut='hex')
    gem(im, 0.5, 0.42, 0.095, ('#2a0a3a', '#e07aff', '#0a0010'), cut='hex', glowc='#ff7a20')
    d = ImageDraw.Draw(im); d.ellipse([0.5 * S - 9, 0.42 * S - 9, 0.5 * S + 9, 0.42 * S + 9], outline=(255, 140, 40, 255), width=3)
    return im

@ic('rz9_tz_fungico')  # Sello Fúngico de Sangre: bronce con micelio que brilla, sombrerito de seta rojo y gota de sangre
def _():
    im = new(); band(im, 0.5, 0.66, 0.28, 0.21, 0.075, BRONZE)
    for a in range(195, 350, 18):
        x, y = 0.5 + math.cos(math.radians(a)) * 0.285, 0.66 + math.sin(math.radians(a)) * 0.215
        im2 = glowA(im, Shape().ell(x, y, 0.012), '#7affd0', rad=5, k=1.2); im.paste(im2, (0, 0)); paint(im, Shape().ell(x, y, 0.012), '#9affe0', ow=0, spec=False, flat=True)
    paint(im, Shape().poly([(0.44, 0.52), (0.56, 0.52), (0.55, 0.36), (0.45, 0.36)]), '#f0e4cc', '#ffffff', '#8a7a5a', ow=4)
    cap = Shape().ell(0.5, 0.33, 0.20, 0.13); cap.sub(Shape().poly([(0.2, 0.36), (0.8, 0.36), (0.8, 0.6), (0.2, 0.6)]))
    paint(im, cap, '#c8202e', '#ff7a7a', '#5a0610', ow=5)
    for x, y, r in ((0.42, 0.27, 0.022), (0.56, 0.25, 0.028), (0.62, 0.31, 0.017), (0.37, 0.32, 0.015)): paint(im, Shape().ell(x, y, r), '#fff4e8', ow=0, spec=False, flat=True)
    gem(im, 0.5, 0.49, 0.045, ('#b00018', '#ff8a9a', '#40000a'), cut='tear', glowc='#ff2040'); return im

@ic('rz9_tz_tormenta')  # Anillo de la Tormenta Alada: plata celeste, pluma maligna y gema de rayo en triángulo
def _():
    im = new(); band(im, 0.5, 0.64, 0.29, 0.22, 0.075, ('#8ab0d8', '#f0f8ff', '#2a4a70'))
    paint(im, Shape().poly([(0.30, 0.48), (0.20, 0.30), (0.14, 0.12), (0.26, 0.20), (0.36, 0.36), (0.42, 0.46)]), '#4a1a5a', '#b080d0', '#14041e', ow=4)
    for t in range(4):
        x = 0.22 + t * 0.045; y = 0.22 + t * 0.06; paint(im, Shape().line([(x, y), (x - 0.06, y + 0.01)], 0.012), '#7a4a9a', ow=0, spec=False, flat=True)
    bezel(im, 0.54, 0.42, 0.12, ('#8ab0d8', '#f0f8ff', '#2a4a70'))
    gem(im, 0.54, 0.43, 0.10, ('#1e3a8a', '#9ad8ff', '#050a2a'), cut='trillion', glowc='#7ae0ff', facets=False)
    paint(im, Shape().poly([(0.56, 0.35), (0.50, 0.45), (0.55, 0.45), (0.51, 0.53), (0.60, 0.41), (0.555, 0.41)]), '#fff6a0', '#ffffff', '#c8a010', ow=0, spec=False)
    sparkle(im, 0.70, 0.30, 0.04, '#c8f4ff'); return im

@ic('rz9_tz_solar')  # Anillo del Sol de Ixtal: oro solar con rayos, centro de obsidiana viva y anillo interior de jade
def _():
    im = new(); band(im, 0.5, 0.66, 0.28, 0.21, 0.08, GOLD)
    sun = Shape().star(0.5, 0.40, 0.24, 0.15, 12); paint(im, sun, *GOLD, ow=5)
    paint(im, Shape().ell(0.5, 0.40, 0.14), '#2a9a6a', '#9af0c0', '#0a3a24', ow=4)
    gem(im, 0.5, 0.40, 0.095, ('#2a1a40', '#9a7ad0', '#06020e'), cut='round', glowc='#ff9a30')
    d = ImageDraw.Draw(im)
    for a in range(0, 360, 45):
        x, y = 0.5 + math.cos(math.radians(a)) * 0.115, 0.40 + math.sin(math.radians(a)) * 0.115; d.ellipse([x * S - 3, y * S - 3, x * S + 3, y * S + 3], fill=(255, 220, 120, 255))
    paint(im, Shape().arc(0.5, 0.40, 0.05, 200, 330, 0.018), '#ff9a30', ow=0, spec=False, flat=True)
    sparkle(im, 0.66, 0.24, 0.045, '#fff4c0'); return im

# ================= COLLARES =================
NECK = arcpts(0.5, 0.06, 0.42, 0.36, 160, 20)
@ic('rz9_tz_arrecife')  # Collar del Arrecife: cordón marino, tres dientes de tiburón y perla negra de tinta
def _():
    im = new(); cord(im, NECK, ('#2a7a8a', '#8ae0e8', '#0a2a30'))
    for x, y, a in ((0.33, 0.47, 20), (0.67, 0.47, -20), (0.5, 0.56, 0)):
        t = Shape().poly([(-0.06, 0), (0.06, 0), (0.0, 0.22)], t=I.sub(x, y, 1, a)) if False else Shape().poly([(x - 0.055, y - 0.08), (x + 0.055, y - 0.08), (x + math.sin(math.radians(-a)) * 0.16, y + 0.15)])
        paint(im, t, '#f4ecd8', '#ffffff', '#8a7a5a', ow=4)
        paint(im, Shape().ell(x, y - 0.085, 0.045, 0.022), '#2a5a6a', '#6ac8d8', '#0a1e24', ow=3)
    for x in (0.41, 0.59): paint(im, Shape().ell(x, 0.42, 0.03), '#3ac0c8', '#c0ffff', '#0a4a50', ow=3)
    gem(im, 0.5, 0.40, 0.065, ('#1a1430', '#8a7ac8', '#04020a'), cut='round', glowc='#4a3a9a'); sparkle(im, 0.47, 0.37, 0.03, '#e8e0ff'); return im

@ic('rz9_tz_aurora')  # Amuleto de la Aurora: marco de hierro estelar en estrella, flor de aurora de cristal y polvo de estrellas
def _():
    im = new(); chain(im, NECK, STARI)
    paint(im, Shape().star(0.5, 0.56, 0.24, 0.12, 4, rot=-90), *STARI, ow=5)
    for k in range(6):
        q = math.radians(k * 60 - 90); x, y = 0.5 + math.cos(q) * 0.09, 0.56 + math.sin(q) * 0.09
        paint(im, Shape().ell(x, y, 0.06, 0.035, rot=k * 60 - 90), mix('#6affc8', '#ff8af0', k / 5), mix('#e0fff4', '#ffe0fa', k / 5), '#2a1a4a', ow=3)
    gem(im, 0.5, 0.56, 0.045, ('#ffffff', '#ffffff', '#8ad8ff'), cut='round', glowc='#a0ffe8', facets=False)
    for x, y, r in ((0.30, 0.42, 0.03), (0.72, 0.44, 0.035), (0.66, 0.74, 0.025), (0.34, 0.72, 0.022)): sparkle(im, x, y, r, '#e0fff8')
    return im

@ic('rz9_tz_ambar')  # Colgante de la Momia de Ámbar: cordón de lino, ámbar con escarabajo dentro, tiras de venda y clavos de hierro estelar
def _():
    im = new(); cord(im, NECK, ('#c8b888', '#fff4d0', '#6a5a38'), w=0.028)
    amb = Shape().ell(0.5, 0.58, 0.17, 0.21)
    im2 = glowA(im, amb, '#ffb040', rad=14, k=0.9); im.paste(im2, (0, 0)); paint(im, amb, '#e08a1a', '#ffd890', '#6a3008', ow=5, hl=0.75)
    paint(im, Shape().ell(0.5, 0.60, 0.06, 0.08), '#3a2410', '#8a5a2a', '#120804', ow=0)
    for s in (-1, 1): paint(im, Shape().line([(0.5 + s * 0.04, 0.56), (0.5 + s * 0.10, 0.50)], 0.012), '#3a2410', ow=0, spec=False, flat=True); paint(im, Shape().line([(0.5 + s * 0.05, 0.64), (0.5 + s * 0.10, 0.70)], 0.012), '#3a2410', ow=0, spec=False, flat=True)
    for y, a in ((0.46, -12), (0.72, 10)):
        paint(im, Shape().poly([(0.30, y - 0.025), (0.70, y - 0.025 + math.tan(math.radians(a)) * 0.4), (0.70, y + 0.025 + math.tan(math.radians(a)) * 0.4), (0.30, y + 0.025)]), '#e8dcc0', '#fffaf0', '#7a6a48', ow=3)
    for x, y in ((0.33, 0.46), (0.67, 0.72)): paint(im, Shape().ell(x, y, 0.02), *STARI, ow=2)
    sparkle(im, 0.44, 0.50, 0.04, '#fff0c0'); return im

@ic('rz9_tz_aeris')  # Colgante de Aeris: cadena plateada, núcleo de Aeris (esfera de tormenta) con dos alas de pluma
def _():
    im = new(); chain(im, NECK, SILV)
    for s in (-1, 1):   # alas: cuatro plumas grandes en abanico a cada lado
        for k in range(4):
            ang = s * (-20 + k * 22); x = 0.5 + s * (0.20 + k * 0.02); y = 0.50 + k * 0.06
            paint(im, Shape().ell(x, y, 0.12 - k * 0.012, 0.04, rot=ang), '#f4f8ff', '#ffffff', '#7a8aa8', ow=3)
            paint(im, Shape().line([(x - s * 0.08, y - math.tan(math.radians(ang)) * 0.08 * s), (x + s * 0.07, y + math.tan(math.radians(ang)) * 0.07 * s)], 0.008), '#9aaac8', ow=0, spec=False, flat=True)
    core = Shape().ell(0.5, 0.56, 0.12)
    im2 = glowA(im, core, '#7ae0ff', rad=16, k=1.2); im.paste(im2, (0, 0)); paint(im, core, '#2a8ad0', '#d0f4ff', '#0a2a5a', ow=5, hl=0.8)
    paint(im, Shape().arc(0.5, 0.56, 0.075, 0, 300, 0.016), '#e8fbff', ow=0, spec=False, flat=True)
    paint(im, Shape().poly([(0.52, 0.49), (0.47, 0.57), (0.51, 0.57), (0.48, 0.63), (0.55, 0.54), (0.51, 0.54)]), '#fff6a0', ow=0, spec=False, flat=True)
    paint(im, Shape().ell(0.5, 0.42, 0.035, 0.03), *SILV, ow=3); return im

@ic('rz9_tz_velo')  # Collar del Velo Sonriente: cadena oscura, campana muda morada con una sonrisa y esencia corrupta goteando
def _():
    im = new(); chain(im, NECK, ('#3a2a4a', '#8a6aa8', '#0e0814'))
    bell = Shape().poly([(0.40, 0.42)] + arcpts(0.5, 0.42, 0.10, 0.08, 180, 360)[1:] + [(0.60, 0.42), (0.66, 0.66), (0.34, 0.66)])
    im2 = glowA(im, bell, '#c040ff', rad=12, k=0.9); im.paste(im2, (0, 0)); paint(im, bell, '#5a2a7a', '#c08ae8', '#1a0828', ow=5)
    paint(im, Shape().ell(0.5, 0.67, 0.17, 0.035), '#3a1a50', '#a070d0', '#0e0418', ow=4)
    paint(im, Shape().arc(0.5, 0.52, 0.06, 20, 160, 0.016), '#ffe060', ow=0, spec=False, flat=True)
    for x in (0.465, 0.535): paint(im, Shape().ell(x, 0.49, 0.012, 0.02), '#ffe060', ow=0, spec=False, flat=True)
    gem(im, 0.5, 0.78, 0.035, ('#7a1aa0', '#e0a0ff', '#20042e'), cut='tear', glowc='#d060ff', facets=False)
    paint(im, Shape().ell(0.5, 0.36, 0.03, 0.025), '#3a2a4a', '#8a6aa8', '#0e0814', ow=3); return im

@ic('rz9_tz_jade')  # Collar de Jade de Ixtal: cuentas de jade y oro, serpiente emplumada de jade rodeando un disco solar con obsidiana
def _():
    im = new()
    pts = NECK; n = 13
    for k in range(n):
        x, y = pts[int(k * (len(pts) - 1) / (n - 1))]
        if k % 2: paint(im, Shape().ell(x, y, 0.03), *GOLD, ow=3)
        else: paint(im, Shape().ell(x, y, 0.036), '#2a9a6a', '#9af0c0', '#0a3a24', ow=3)
    paint(im, Shape().ell(0.5, 0.58, 0.17), *GOLD, ow=5)
    ser = Shape().band(0.5, 0.58, 0.17, 150, 470, 0.06, 0.02); paint(im, ser, '#2aa06a', '#a0f8c8', '#0a3a24', ow=4)
    paint(im, Shape().ell(0.5 + math.cos(math.radians(150)) * 0.17, 0.58 + math.sin(math.radians(150)) * 0.17, 0.045, 0.035, rot=-30), '#2aa06a', '#a0f8c8', '#0a3a24', ow=4)
    for k in range(3): paint(im, Shape().ell(0.30 - k * 0.03, 0.62 - k * 0.04, 0.03, 0.012, rot=-40), '#e84a3a', '#ffb0a0', '#5a1008', ow=2)
    gem(im, 0.5, 0.58, 0.08, ('#2a1a40', '#9a7ad0', '#06020e'), cut='round', glowc='#ffb040')
    sparkle(im, 0.62, 0.48, 0.04, '#fff4c0'); return im

def out48(im):
    """Reduce a 48 px conservando el contorno nítido."""
    bb = im.getbbox(); pad = 10
    im = im.crop((max(0, bb[0] - pad), max(0, bb[1] - pad), min(S, bb[2] + pad), min(S, bb[3] + pad)))
    side = max(im.size); sq = Image.new('RGBA', (side, side), (0, 0, 0, 0)); sq.alpha_composite(im, ((side - im.width) // 2, (side - im.height) // 2))
    return sq.resize((48, 48), Image.LANCZOS)

if __name__ == '__main__':
    os.makedirs('out_joyas', exist_ok=True); ids = list(SP); done = {}
    for k in ids: done[k] = out48(SP[k]()); done[k].save(f'out_joyas/{k}.png')
    cols = 8; rows = (len(ids) + cols - 1) // cols
    at = Image.new('RGBA', (cols * 48, rows * 48), (0, 0, 0, 0))
    for i, k in enumerate(ids): at.alpha_composite(done[k], ((i % cols) * 48, (i // cols) * 48))
    at.save('joyas_atlas.webp', lossless=True, quality=100, method=6)
    sm = {}
    for k in ids:
        p = done[k].resize((16, 16), Image.LANCZOS); px = p.load(); raw = bytearray()
        for y in range(16):
            for x in range(16):
                r, g, b, a = px[x, y]; a = 255 if a >= 110 else 0; raw += bytes((r, g, b, a) if a else (0, 0, 0, 0))
        sm[k] = base64.b64encode(bytes(raw)).decode()
    json.dump({'ids': ids, 'cols': cols, 'rows': rows, 'p16': sm}, open('joyas_16.json', 'w'))
    sh = Image.new('RGBA', (len(ids) * 104 + 8, 112), (40, 34, 30, 255))
    for i, k in enumerate(ids): sh.alpha_composite(done[k].resize((96, 96), Image.LANCZOS), (8 + i * 104, 8))
    sh.save('joyas.png'); print('ok', len(ids))
