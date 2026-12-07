"""7.50: iconos pintados de los botones redondos de combate (mismo estilo que las habilidades de la 7.49).
Técnica del arma (✦, una por tipo de arma), posturas (◇ y las 3 posturas) y parry (🛡). Salida: círculo con aro dorado.
Uso: python3 botones.py  ->  out_btn/<id>.png y botones.png (hoja)."""
import os, sys, math
os.chdir(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, '.')
from lib import *
from specs import B, RED, FIRE, CRIM, GOLDB, STEELB, ARC, GREEN, DEATH, SEA, EARTH, AMBER, TEAL, SKY, HOLY, SHAD, LIME

OUTB = 96
SP = {}


def ic(k):
    def deco(f): SP[k] = f; return f
    return deco


# ---------- armas que no estaban en lib ----------
def axe(im, t, head=('#b8c2d4', '#ffffff', '#4a5468'), handle=WOOD):
    paint(im, Shape().poly([(-0.06, -0.9), (0.06, -0.9), (0.06, 0.95), (-0.06, 0.95)], t), *handle)
    h = Shape().poly([(0.04, -0.78), (0.32, -0.92), (0.62, -0.7), (0.72, -0.35), (0.6, -0.05), (0.32, 0.05), (0.04, -0.12)], t)
    paint(im, h, *head)
    paint(im, Shape().poly([(-0.04, -0.7), (-0.3, -0.62), (-0.36, -0.4), (-0.04, -0.3)], t), *head)
    return im


def spear(im, t, head=STEEL, shaft=WOOD, tassel='#e03a3a'):
    paint(im, Shape().poly([(-0.06, -0.55), (0.06, -0.55), (0.06, 0.98), (-0.06, 0.98)], t), *shaft)
    paint(im, Shape().poly([(0, -1.0), (0.2, -0.7), (0.07, -0.5), (-0.07, -0.5), (-0.2, -0.7)], t), *head)
    paint(im, Shape().poly([(-0.12, -0.5), (0.12, -0.5), (0.1, -0.44), (-0.1, -0.44)], t), *GOLD)
    paint(im, Shape().poly([(-0.02, -0.44), (0.12, -0.3), (0.08, -0.22), (-0.06, -0.36)], t), tassel, ow=3)
    return im


def staff(im, t, wood=('#6a3a7a', '#b07ac0', '#20081a'), gem='#c070ff'):
    paint(im, Shape().line([(0.0, 0.98), (0.0, -0.5)], 0.11, t), *wood)
    paint(im, Shape().arc(0, -0.68, 0.2, 200, 340, 0.07, t), *GOLD)
    return orb(im, t.sub(0, -0.68, 0.32), gem)


def mace(im, t, head=('#9aa4b8', '#f0f4ff', '#343c50'), handle=WOOD):
    paint(im, Shape().poly([(-0.06, -0.3), (0.06, -0.3), (0.06, 0.95), (-0.06, 0.95)], t), *handle)
    paint(im, Shape().star(0, -0.55, 0.42, 0.26, 8, t=t), *head)
    paint(im, Shape().ell(0, -0.55, 0.24, t=t), *head)
    return im


def finish_round(im):
    """Círculo con aro dorado (botones redondos de combate)."""
    im = im.convert('RGBA')
    vin = Image.new('L', (S, S), 0); px = vin.load(); c = (S - 1) / 2
    for y in range(S):
        for x in range(S):
            d = math.hypot(x - c, y - c) / c
            px[x, y] = int(max(0, (d - 0.62) / 0.38) ** 2 * 190) if d < 1 else 0
    im.paste((10, 6, 8), (0, 0), vin)
    d = ImageDraw.Draw(im)
    for i, col in enumerate(['#2a1806', '#7a4e16', '#c99a3e', '#f1d488', '#d9ad55', '#a5762c', '#5a3a12', '#1a0f06']):
        d.ellipse([i * 2, i * 2, S - 1 - i * 2, S - 1 - i * 2], outline=col, width=2)
    d.arc([5, 5, S - 6, S - 6], 190, 260, fill='#fff0c0', width=2)
    mask = Image.new('L', (S * 4, S * 4), 0); ImageDraw.Draw(mask).ellipse([0, 0, S * 4 - 1, S * 4 - 1], fill=255)
    im.putalpha(mask.resize((S, S), Image.LANCZOS))
    return im.resize((OUTB, OUTB), Image.LANCZOS)


# ============================== TÉCNICAS DE ARMA (✦) ==============================
@ic('tec_sword')    # Tajo Cruzado: dos tajos en X
def _():
    im = B(RED, 41, -45)
    im = fx(im, Shape().band(0.5, 0.5, 0.36, 200, 340, 0.01, 0.1), '#ffd27a', rad=8)
    im = fx(im, Shape().line([(0.18, 0.18), (0.82, 0.82)], 0.08), '#fff4c0', g='#ff8a30', rad=10)
    im = fx(im, Shape().line([(0.82, 0.18), (0.18, 0.82)], 0.08), '#fff4c0', g='#ff8a30', rad=10)
    return sword(im, T(0.5, 0.52, 0.78, 0))


@ic('tec_lanza')    # Estocada Larga
def _():
    im = B(STEELB, 42, 0)
    im = speed(im, '#bed7ff', 0, 7, 8, (0.25, 0.75))
    im = fx(im, Shape().poly([(0.62, 0.42), (0.98, 0.5), (0.62, 0.58)]), '#e0f0ff', rad=10)
    return spear(im, T(0.46, 0.5, 1.15, 90))


@ic('tec_hacha')    # Hachazo Giratorio
def _():
    im = B(AMBER, 43, 30)
    im = spin(im, 0.5, 0.52, 0.37, '#ffd27a', 0.08, 50, 110)
    return axe(im, T(0.48, 0.52, 0.74, 30))


@ic('tec_maza')     # Martillazo
def _():
    im = B(EARTH, 44, -90)
    im = cracks(im, 0.5, 0.8, '#ffb030', n=6, L=0.42, seed=9)
    im = burst(im, 0.5, 0.78, 0.06, 0.2, 8, '#ffe0a0')
    return mace(im, T(0.5, 0.48, 0.72, 0))


@ic('tec_staff')    # Orbe Arcano
def _():
    im = B(ARC, 45, -60, swirl=1)
    im = ring(im, 0.58, 0.36, 0.22, '#dcb4ff', 0.03)
    return staff(im, T(0.5, 0.56, 0.82, 20))


@ic('tec_bow')      # Flecha Perforante: atraviesa la diana
def _():
    im = B(GREEN, 46, -45)
    im = target(im, T(0.66, 0.36, 0.46, 0), '#ff3040')
    im = speed(im, '#d2ffaa', -45, 5, 3, (0.55, 0.9))
    return arrow(im, T(0.46, 0.54, 0.95, 45), glowc='#e0ff90')


@ic('tec_dagger')   # Danza de Hojas
def _():
    im = B(CRIM, 47, -30)
    for k in range(5):
        a = k / 5 * 360 + 20
        im = leaf(im, T(0.5 + math.cos(math.radians(a)) * 0.33, 0.5 + math.sin(math.radians(a)) * 0.33, 0.2, a + 90), ('#ff6a8a', '#ffd0dc', '#6a0a20'))
    im = dagger(im, T(0.42, 0.5, 0.62, -35)); return dagger(im, T(0.6, 0.52, 0.62, 35))


@ic('tec_lute')     # Acorde Sísmico
def _():
    im = B(GOLDB, 48, -90)
    im = cracks(im, 0.5, 0.84, '#ffe080', n=5, L=0.36, seed=4)
    im = waves_sound(im, 0.5, 0.5, '#fff0b0', 3, -60, 60, 0.26, 0.08)
    im = waves_sound(im, 0.5, 0.5, '#fff0b0', 3, 120, 240, 0.26, 0.08)
    return lute(im, T(0.52, 0.5, 0.7, -10))


@ic('tec_scythe')   # Siega
def _():
    im = B(DEATH, 49, -45)
    im = slash(im, 0.5, 0.5, 0.38, 160, 330, '#a0ffc0', 0.13)
    return scythe(im, T(0.52, 0.52, 0.82, -15))


@ic('tec_fins')     # Ola Marina
def _():
    im = B(SEA, 50, 0)
    im = wave(im, T(0.5, 0.58, 0.66, 0))
    return bubble(im, T(0.3, 0.3, 0.16, 0)) if False else sparkles(im, [(0.28, 0.28, 0.06), (0.74, 0.22, 0.05)], '#e0f8ff', '#8ad0ff')


# ============================== POSTURAS (◇) ==============================
@ic('pos_none')     # sin postura: rombo de maestría
def _():
    im = B(SHAD, 51, -45, rays=8)
    s = Shape().poly([(0.5, 0.14), (0.84, 0.5), (0.5, 0.86), (0.16, 0.5)])
    im = glow(im, s, '#a888c8', 10)
    paint(im, s, '#8a7aa8', '#e0d8f0', '#2a2040')
    paint(im, Shape().poly([(0.5, 0.28), (0.72, 0.5), (0.5, 0.72), (0.28, 0.5)]), '#3a2a5a', '#6a5a8a', '#140a20', ow=3)
    return burst(im, 0.5, 0.5, 0.04, 0.16, 4, '#f0e0ff', rot=0)


@ic('pos_of')       # postura ofensiva: espada en llamas
def _():
    im = B(FIRE, 52, -90)
    im = flame(im, T(0.5, 0.42, 0.7, 0))
    return sword(im, T(0.5, 0.52, 0.8, 0), edge='#ffb040')


@ic('pos_de')       # postura defensiva: escudo
def _():
    im = B(STEELB, 53, -45, rays=10)
    return shield_heater(im, T(0.5, 0.52, 0.78, 0), emblem=None)


@ic('pos_ve')       # postura veloz: bota alada
def _():
    im = B(LIME, 54, 0)
    im = speed(im, '#f0ffb0', 180, 6, 5, (0.3, 0.8))
    return boot(im, T(0.54, 0.52, 0.7, 0), wing='#f4f8ff')


# ============================== PARRY (🛡) ==============================
@ic('parry')        # brazos cruzados detrás de una barrera de luz
def _():
    im = B(TEAL, 55, -45)
    im = fx(im, Shape().arc(0.5, 0.56, 0.36, 200, 340, 0.07), '#c8fff8', rad=12)
    im = burst(im, 0.5, 0.3, 0.04, 0.14, 4, '#ffffff', rot=0)
    im = shield_round(im, T(0.5, 0.58, 0.6, 0))
    return sparkles(im, [(0.22, 0.42, 0.05), (0.8, 0.44, 0.05)], '#ffffff', '#a8fff0')


if __name__ == '__main__':
    os.makedirs('out_btn', exist_ok=True); done = {}
    for k, f in SP.items():
        done[k] = finish_round(f()); done[k].save(f'out_btn/{k}.png')
    W = 8; rows = (len(done) + W - 1) // W
    sh = Image.new('RGB', (W * (OUTB + 8) + 8, rows * (OUTB + 8) + 8), (30, 30, 34))
    for i, k in enumerate(done): sh.paste(done[k], (8 + (i % W) * (OUTB + 8), 8 + (i // W) * (OUTB + 8)), done[k])
    sh.save('botones.png'); print('ok', len(done))
