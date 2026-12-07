"""Diseño de cada icono de habilidad (7 clases + evoluciones). Un dibujo distinto por habilidad."""
from lib import *

SP = {}


def ic(k):
    def deco(f): SP[k] = f; return f
    return deco


# fondos por tema (centro, borde, estelas)
FIRE = ('#ff8a30', '#4a0a02', '#ffb060')
RED = ('#ff5a3a', '#3a0608', '#ffbe78')
CRIM = ('#d02040', '#2a0410', '#ff8aa0')
GOLDB = ('#ffd060', '#4a2a04', '#fff0b0')
STEELB = ('#6aa0ff', '#06102a', '#bed7ff')
ICE = ('#4ae8d8', '#032a30', '#b4fff5')
FROST = ('#9ae0ff', '#0a2a4a', '#e0f8ff')
ARC = ('#b060ff', '#14042a', '#dcb4ff')
VOID = ('#6a3ad0', '#06021a', '#a080ff')
GREEN = ('#7ae05a', '#0a2a08', '#d2ffaa')
FOREST = ('#3aa04a', '#041a08', '#a8f0a0')
POIS = ('#a0e030', '#142004', '#e0ff90')
MAG = ('#ff4ab0', '#2a0418', '#ffaae6')
SHAD = ('#5a3a7a', '#06020c', '#a888c8')
PINK = ('#ff7ac0', '#3a0a2a', '#ffd0ec')
SKY = ('#5ac8ff', '#062040', '#c8f0ff')
SEA = ('#3a8ae8', '#020a2a', '#a0d0ff')
ABYSS = ('#2a5ab0', '#02041a', '#7aa0e0')
TEAL = ('#3ac8b0', '#022a26', '#a8fff0')
SOUL = ('#4ab0ff', '#040a2a', '#b0e0ff')
DEATH = ('#50a070', '#020c06', '#a0e0b0')
DUSK = ('#ff8a50', '#2a0a3a', '#ffc0a0')
DAWN = ('#ffc0a0', '#3a1a4a', '#fff0d0')
EARTH = ('#d08a40', '#2a1004', '#ffd090')
HOLY = ('#fff0a0', '#6a4a10', '#ffffff')
NIGHT = ('#3a4a9a', '#04061a', '#8aa0e0')
AMBER = ('#ffb040', '#3a1a02', '#ffe0a0')
ROSE = ('#ff9aa0', '#4a1020', '#ffe0e0')
LIME = ('#c0f040', '#1a2a02', '#f0ffb0')
OLIVE = ('#a0a040', '#1a1a04', '#f0f0a0')


def B(th, seed, ang=-45, **kw):
    return bg(th[0], th[1], streak=th[2], ang=ang, seed=seed, **kw)


# ============================== GUERRERO ==============================
@ic('g1')   # Tajo Poderoso
def _(im=None):
    im = B(RED, 1); im = slash(im, 0.52, 0.55, 0.38, 200, 330, '#ffc040')
    return sword(im, T(0.52, 0.5, 0.95, 45))


@ic('g2')   # Torbellino
def _():
    im = B(FIRE, 2, -20); im = spin(im, 0.5, 0.5, 0.38, '#ffd27a', 0.08, 70, 20)
    return sword(im, T(0.5, 0.5, 0.8, -60))


@ic('g3')   # Maestría de Espada (pasiva)
def _():
    im = B(GOLDB, 3, rays=14)
    im = sword(im, T(0.5, 0.55, 0.85, -35)); im = sword(im, T(0.5, 0.55, 0.85, 35))
    return sparkles(im, [(0.5, 0.2, 0.09), (0.22, 0.3, 0.05), (0.8, 0.32, 0.05)], '#fff8c0', '#ffd040')


@ic('g4')   # Juicio Final
def _():
    im = B(CRIM, 4, -90); im = burst(im, 0.5, 0.78, 0.4, 0.18, 9, '#ff7040'); im = cracks(im, 0.5, 0.82, '#ffb040')
    return greatsword(im, T(0.5, 0.42, 0.85, 180), edge='#ffd0a0')


@ic('g5')   # Piel de Hierro (pasiva)
def _():
    im = B(STEELB, 5); im = glow(im, Shape().ell(0.5, 0.52, 0.32), '#a0c8ff', 14)
    return breastplate(im, T(0.5, 0.52, 0.8))


@ic('g6')   # Grito de Guerra
def _():
    im = B(AMBER, 6, -30); im = horn(im, T(0.42, 0.5, 0.9))
    return waves_sound(im, 0.5, 0.2, '#fff8d0', 3, -70, 20, 0.12, 0.1, 0.045)


@ic('g7')   # Vitalidad (pasiva)
def _():
    im = B(CRIM, 7, rays=10); im = glow(im, Shape().ell(0.5, 0.52, 0.3), '#ff4060', 16)
    im = heart(im, T(0.5, 0.52, 0.78)); return plus(im, 0.74, 0.28, 0.1, '#ffffff')


@ic('g8')   # Baluarte
def _():
    im = B(STEELB, 8, -45); im = ring(im, 0.5, 0.52, 0.42, '#bfe0ff', 0.03)
    return shield_heater(im, T(0.5, 0.52, 0.8), emblem=lambda im, t: paint(im, Shape().star(0, 0, 0.9, 0.4, 4, t), *GOLD, ow=3))


@ic('g9')   # Carga
def _():
    im = B(RED, 9, 0); im = speed(im, '#ffe0c0', 0, 7, 9, (0.2, 0.8))
    im = shield_round(im, T(0.56, 0.5, 0.72)); return burst(im, 0.88, 0.5, 0.14, 0.06, 6, '#fff0a0')


@ic('g10')  # Sed de Sangre (pasiva)
def _():
    im = B(('#a0101a', '#1a0204', '#ff6a6a'), 10)
    im = sword(im, T(0.42, 0.45, 0.85, 30), blade=('#c8a0a8', '#ffe0e8', '#5a2030'))
    for (x, y, r) in [(0.7, 0.62, 0.2), (0.6, 0.82, 0.12)]: im = drop(im, T(x, y, r * 1.2), ('#e01020', '#ff8080', '#4a0008'))
    return im


@ic('g11')  # Golpe Sísmico
def _():
    im = B(EARTH, 11, -80); im = cracks(im, 0.5, 0.8, '#ffd060', n=7, L=0.45)
    for (x, s) in [(0.2, 0.2), (0.8, 0.18)]: im = rock(im, T(x, 0.66, s))
    return hammer(im, T(0.5, 0.42, 0.8, -20))


@ic('g12')  # Avatar de Guerra
def _():
    im = B(('#ff4a2a', '#3a0602', '#ffd080'), 12, rays=16); im = glow(im, Shape().ell(0.5, 0.5, 0.3), '#ffb030', 16)
    return helmet(im, T(0.5, 0.52, 0.72))


@ic('g13')  # Tormenta de Acero
def _():
    im = B(TEAL, 13, -20); im = spin(im, 0.5, 0.5, 0.4, '#c8fff8', 0.06, 40, 0)
    for a in (0, 120, 240): im = sword(im, T(0.5 + 0.17 * math.cos(math.radians(a - 90)), 0.5 + 0.17 * math.sin(math.radians(a - 90)), 0.5, a))
    return im


@ic('g14')  # Corte del Vínculo
def _():
    im = B(('#6a5aff', '#0a0630', '#d0c8ff'), 14, -30)
    im = slash(im, 0.5, 0.75, 0.55, 205, 335, '#e8e0ff', 0.2); im = slash(im, 0.5, 0.8, 0.42, 210, 330, '#a090ff', 0.08)
    return sword(im, T(0.24, 0.72, 0.55, 60))


@ic('g15')  # Fortaleza
def _():
    im = B(('#8a9ab0', '#0a0c18', '#e0e8f4'), 15, rays=10)
    im = tower(im, T(0.42, 0.5, 0.8))
    return shield_heater(im, T(0.72, 0.68, 0.42), face=('#c83a2a', '#ff8a6a', '#5a0a08'))


@ic('g16')  # Égida Eterna
def _():
    im = B(HOLY, 16, rays=18); im = wings(im, T(0.5, 0.48, 0.95), ('#fff8e0', '#ffffff', '#b89a50'), 3)
    return shield_round(im, T(0.5, 0.52, 0.62), face=('#f0c040', '#fff4b0', '#8a5a08'), rim=('#fff8e0', '#ffffff', '#b89a50'))


@ic('g17')  # Salto Devastador
def _():
    im = B(('#ffa060', '#2a0a1a', '#ffe0c0'), 17, -90); im = speed(im, '#fff0d0', -90, 6, 17, (0.25, 0.75))
    im = ring(im, 0.5, 0.86, 0.3, '#ffd090', 0.03); im = burst(im, 0.5, 0.86, 0.28, 0.1, 10, '#ffb040')
    return sword(im, T(0.5, 0.42, 0.75, 180))


@ic('g18')  # Cataclismo
def _():
    im = B(('#ff5a10', '#1a0402', '#ffa040'), 18, -90); im = burst(im, 0.5, 0.6, 0.45, 0.2, 12, '#ff7a10')
    for (x, y, s, a) in [(0.28, 0.4, 0.3, -20), (0.72, 0.36, 0.34, 30), (0.5, 0.7, 0.4, 0), (0.5, 0.22, 0.22, 10)]: im = rock(im, T(x, y, s, a), lava='#ffd040')
    return im


@ic('g19')  # Juicio Celestial
def _():
    im = B(HOLY, 19, -90); im = beam(im, 0.5, '#fff8c0', 0.34, -0.1, 0.95)
    return greatsword(im, T(0.5, 0.45, 0.95, 180), blade=('#fff8d0', '#ffffff', '#c8a040'), edge='#ffffff')


@ic('ev_g1')  # Juicio del Alba
def _():
    im = B(DAWN, 101, -90); im = sun(im, T(0.5, 0.3, 0.6)); im = beam(im, 0.5, '#ffe0b0', 0.26, 0.25, 0.95)
    return cracks(im, 0.5, 0.86, '#ffe0a0', n=5, L=0.3)


@ic('ev_g2')  # Égida Seráfica
def _():
    im = B(('#a0e8ff', '#0a2a4a', '#ffffff'), 102, rays=12)
    im = wings(im, T(0.5, 0.42, 1.0), ('#ffffff', '#ffffff', '#7ab0d0'), 4)
    im = ring(im, 0.5, 0.16, 0.12, '#fff8c0', 0.035)
    return shield_heater(im, T(0.5, 0.58, 0.58), face=('#e8f8ff', '#ffffff', '#6aa0c8'), emblem=lambda im, t: paint(im, Shape().star(0, 0, 0.9, 0.35, 6, t), *GOLD, ow=3))


# ============================== MAGO ==============================
@ic('m1')   # Bola de Fuego
def _():
    im = B(FIRE, 21, -35)
    im = meteor(im, T(0.56, 0.42, 0.62, 45), c=('#ff8a10', '#fff2a0', '#a02000'), fire='#ff7010') if False else im
    tail = Shape().poly([(0.04, 0.98), (0.32, 0.3), (0.7, 0.68)]).poly([(0.1, 0.7), (0.4, 0.4), (0.3, 0.55)]).poly([(0.3, 0.98), (0.55, 0.55), (0.5, 0.72)]).ell(0.45, 0.55, 0.2)
    im = glow(im, tail, '#ff7a10', 12); paint(im, tail, '#ff5a08', '#ffc040', '#7a1000', outline='#3a0600', ow=3, spec=False)
    return orb(im, T(0.6, 0.4, 0.55), '#ff8a10', '#fff8c0', 16)


@ic('m2')   # Ignición (pasiva)
def _():
    im = B(('#d02a10', '#200402', '#ff9060'), 22, rays=10)
    im = flame(im, T(0.46, 0.55, 0.85)); return uparrow(im, 0.78, 0.3, 0.12, '#ffe060')


@ic('m3')   # Lluvia de Meteoros
def _():
    im = B(('#a04ab0', '#14041a', '#ffa080'), 23, -35)
    for (x, y, s) in [(0.3, 0.3, 0.32), (0.65, 0.42, 0.42), (0.36, 0.72, 0.28)]: im = meteor(im, T(x, y, s, 215))
    return im


@ic('m4')   # Inferno
def _():
    im = B(('#ff7a10', '#2a0402', '#ffd060'), 24, rays=20)
    for a in range(0, 360, 45): im = flame(im, T(0.5 + 0.3 * math.cos(math.radians(a)), 0.5 + 0.3 * math.sin(math.radians(a)), 0.32, a + 90))
    return orb(im, T(0.5, 0.5, 0.36), '#ffd040', '#ffffff', 10)


@ic('m5')   # Lanza de Hielo
def _():
    im = B(ICE, 25)
    for (x, y) in [(0.4, 0.52), (0.55, 0.37), (0.68, 0.24)]: im = crystal(im, T(x, y, 0.2, 45))
    return crystal(im, T(0.55, 0.45, 1.05, 45), ('#8ad8f0', '#f0ffff', '#2a6a90'))


@ic('m6')   # Nova Helada
def _():
    im = B(FROST, 26, rays=16); im = ring(im, 0.5, 0.5, 0.4, '#e0ffff', 0.04)
    return snowflake(im, T(0.5, 0.5, 0.75))


@ic('m7')   # Armadura de Escarcha
def _():
    im = B(('#7ad0ff', '#061a3a', '#e0f8ff'), 27)
    im = breastplate(im, T(0.5, 0.55, 0.72), metal=('#a8e0ff', '#ffffff', '#2a5a90'), trim=('#e0f8ff', '#ffffff', '#5a90c0'))
    for (x, y, a) in [(0.2, 0.3, -30), (0.8, 0.3, 30), (0.5, 0.16, 0)]: im = crystal(im, T(x, y, 0.3, a))
    return im


@ic('m8')   # Ventisca
def _():
    im = B(('#8ab0d0', '#0a1a2a', '#ffffff'), 28, -20)
    im = cloud(im, T(0.5, 0.36, 0.75), ('#c8d8e8', '#ffffff', '#5a7090'))
    s = Shape()
    for k in range(6): x = 0.24 + k * 0.1; s.line([(x, 0.6 + (k % 2) * 0.05), (x - 0.1, 0.84 + (k % 2) * 0.04)], 0.018)
    im = fx(im, s, '#ffffff', rad=4)
    return sparkles(im, [(0.25, 0.75, 0.04), (0.6, 0.8, 0.04), (0.8, 0.68, 0.035)], '#ffffff', '#8ae8ff')


@ic('m9')   # Teletransporte
def _():
    im = B(ARC, 29, 0); im = portal(im, T(0.26, 0.55, 0.5), '#c080ff'); im = portal(im, T(0.76, 0.45, 0.5), '#ff80e0')
    im = speed(im, '#f0d0ff', -10, 4, 29, (0.4, 0.6))
    return sparkles(im, [(0.52, 0.3, 0.06), (0.5, 0.72, 0.04)], '#ffffff', '#ff80ff')


@ic('m10')  # Maestría Arcana (pasiva)
def _():
    im = B(ARC, 30, rays=12); return book(im, T(0.5, 0.6, 0.85), rune='#ffd0ff')


@ic('m11')  # Escudo Arcano
def _():
    im = B(('#ff60e0', '#2a0430', '#ffc0f8'), 31)
    hx = lambda r: [(0.5 + r * math.cos(math.radians(30 + 60 * k)), 0.52 + r * math.sin(math.radians(30 + 60 * k))) for k in range(6)]
    hexa = Shape().poly(hx(0.42)); inner = Shape().poly(hx(0.34))
    ringm = Shape(); ringm.m = ImageChops.subtract(hexa.m, inner.m)
    im = Image.blend(im, Image.composite(Image.new('RGB', (S, S), (255, 200, 255)), im, inner.m), 0.25)
    im = fx(im, ringm, '#ff90f0', rad=10)
    return rune_stone(im, T(0.5, 0.52, 0.36), c=('#7a3a9a', '#c080e0', '#2a0a3a'), rune='#ffffff')


@ic('m12')  # Recarga de Maná (pasiva)
def _():
    im = B(('#3a6aff', '#040a30', '#a0c0ff'), 32); im = spin(im, 0.5, 0.52, 0.4, '#a0d0ff', 0.05, 80, 30)
    return flask(im, T(0.5, 0.55, 0.62), glass=('#4a8aff', '#c0e0ff', '#0a2a8a'))


@ic('m13')  # Meteoro
def _():
    im = B(('#ff6a20', '#1a020a', '#ffc080'), 33, -35); return meteor(im, T(0.56, 0.5, 0.95, 215))


@ic('m14')  # Apocalipsis Ígneo
def _():
    im = B(('#c01a08', '#100202', '#ff6040'), 34, -35)
    im = mist(im, '#ff5010', 34, 6, 0.6, (0.1, 0.9, 0.75, 0.95))
    for (x, y, s) in [(0.2, 0.22, 0.2), (0.5, 0.18, 0.22), (0.8, 0.26, 0.2), (0.32, 0.52, 0.26), (0.68, 0.56, 0.3)]: im = meteor(im, T(x, y, s, 200))
    return im


@ic('m15')  # Glaciar Eterno
def _():
    im = B(ICE, 35, -60); im = glacier(im, T(0.5, 0.58, 0.92))
    return snowflake(im, T(0.78, 0.22, 0.24))


@ic('m16')  # Cero Absoluto
def _():
    im = B(('#e0f8ff', '#1a3a6a', '#ffffff'), 36, rays=18)
    for (x, y, s, a) in [(0.3, 0.6, 0.55, -25), (0.7, 0.6, 0.55, 25), (0.5, 0.5, 0.85, 0), (0.38, 0.75, 0.35, -50), (0.62, 0.75, 0.35, 50)]: im = crystal(im, T(x, y, s, a))
    return im


@ic('m17')  # Agujero Negro
def _():
    im = B(VOID, 37, swirl=1); im = whirl(im, T(0.5, 0.5, 0.95), '#c090ff', arms=4, w=0.08)
    o = Shape().ell(0.5, 0.5, 0.17); im = glow(im, o, '#ff80ff', 10, 1.4)
    paint(im, o, '#040008', ow=0, flat=True); return im


@ic('m18')  # Singularidad
def _():
    im = B(('#5a6aff', '#04062a', '#c0c8ff'), 38)
    for k in range(9):
        a = math.radians(k * 40 - 90); im = orb(im, T(0.5 + 0.32 * math.cos(a), 0.5 + 0.32 * math.sin(a), 0.16), '#a0b0ff', '#ffffff', 5)
    return orb(im, T(0.5, 0.5, 0.3), '#e0e8ff', '#ffffff', 14)


@ic('m19')  # Tormenta Prismática
def _():
    im = B(('#ffffff', '#1a1030', '#ffffff'), 39, rays=0)
    for k, c in enumerate(['#ff4040', '#ffa020', '#ffe040', '#40e060', '#40c0ff', '#8060ff', '#ff60d0']):
        a = math.radians(-160 + k * 23); s = Shape().line([(0.5, 0.15), (0.5 + math.cos(a) * -0.0 + (k - 3) * 0.11, 0.92)], 0.045)
        im = fx(im, s, c, rad=5)
    return orb(im, T(0.5, 0.18, 0.3), '#ffffff', '#ffffff', 12)


@ic('ev_m1')  # Lluvia de Runas
def _():
    im = B(('#3ab0b0', '#06102a', '#c0a0ff'), 103, -70)
    for (x, y, s, a) in [(0.28, 0.32, 0.38, -15), (0.72, 0.3, 0.38, 15), (0.5, 0.66, 0.48, 0)]: im = rune_stone(im, T(x, y, s, a), rune='#d0a0ff')
    return im


@ic('ev_m2')  # Vórtice Arcano
def _():
    im = B(MAG, 104, swirl=1); im = whirl(im, T(0.5, 0.5, 1.0), '#ff90f0', arms=3, w=0.13)
    return sparkles(im, [(0.5, 0.5, 0.1), (0.8, 0.22, 0.05), (0.2, 0.78, 0.05)], '#ffffff', '#ff60ff')


# ============================== ARQUERO ==============================
@ic('a1')   # Disparo Cargado
def _():
    im = B(GREEN, 41, 0); im = bow(im, T(0.55, 0.5, 0.9))
    s = Shape().line([(0.15, 0.5), (0.95, 0.5)], 0.02); im = fx(im, s, '#eaffd0', rad=8)
    return arrow(im, T(0.55, 0.5, 0.85, 90), glowc='#d0ffa0')


@ic('a2')   # Ojo de Águila (pasiva)
def _():
    im = B(('#5ad0a0', '#042a1a', '#d0fff0'), 42, rays=12)
    im = feather(im, T(0.2, 0.55, 0.6, -30), ('#8a5a3a', '#d0a070', '#2a1408'))
    return eye(im, T(0.55, 0.5, 0.75), iris='#ffb020', glowc='#ffe070')


@ic('a3')   # Disparo Mortal
def _():
    im = B(('#e03030', '#2a0404', '#ff9a8a'), 43); im = target(im, T(0.5, 0.5, 0.8), '#ffd0c0', '#ff4040')
    return arrow(im, T(0.5, 0.5, 0.95, 45), head=('#ff4040', '#ffb0a0', '#5a0808'), glowc='#ff4040')


@ic('a4')   # Tormenta de Flechas
def _():
    im = B(('#5ab0a0', '#04201a', '#c8fff0'), 44, -60)
    im = cloud(im, T(0.5, 0.16, 0.8), ('#5a6a80', '#a0b0c8', '#1a2030'))
    im = lightning(im, T(0.78, 0.5, 0.35))
    for (x, y) in [(0.25, 0.55), (0.45, 0.62), (0.62, 0.52)]: im = arrow(im, T(x, y, 0.42, 200))
    return im


@ic('a5')   # Flecha Venenosa
def _():
    im = B(('#9a4ad0', '#14042a', '#d0ff90'), 45)
    im = arrow(im, T(0.48, 0.48, 0.95, 45), head=('#7ae05a', '#e0ffc0', '#2a7010'), glowc='#a0ff60')
    for (x, y, r) in [(0.76, 0.42, 0.12), (0.82, 0.6, 0.09)]: im = drop(im, T(x, y, r * 1.2))
    return im


@ic('a6')   # Trampa de Raíces
def _():
    im = B(('#90a040', '#141a04', '#e0f0a0'), 46, -90); im = ring(im, 0.5, 0.82, 0.32, '#c0ff80', 0.03)
    return roots(im, T(0.5, 0.5, 0.85), leafc=('#5ad04a', '#c8ffa0', '#1a5a10'))


@ic('a7')   # Espíritu del Bosque
def _():
    im = B(FOREST, 47, rays=12); im = glow(im, Shape().ell(0.5, 0.5, 0.3), '#a0ff80', 18)
    im = leaf(im, T(0.5, 0.5, 0.85, 20), ('#8af06a', '#eaffd0', '#1a6a10'))
    return sparkles(im, [(0.22, 0.25, 0.06), (0.78, 0.7, 0.05), (0.75, 0.22, 0.04)], '#ffffff', '#a0ff80')


@ic('a8')   # Lluvia de Flechas
def _():
    im = B(('#4a6ab0', '#06081a', '#c0d0ff'), 48, -90)
    for (x, y) in [(0.2, 0.35), (0.4, 0.55), (0.6, 0.3), (0.8, 0.5), (0.5, 0.82), (0.3, 0.8), (0.72, 0.8)]: im = arrow(im, T(x, y, 0.32, 180))
    return im


@ic('a9')   # Voltereta
def _():
    im = B(LIME, 49, 0); im = spin(im, 0.5, 0.5, 0.32, '#ffffff', 0.08, 90, 180)
    return boot(im, T(0.5, 0.5, 0.5, -30))


@ic('a10')  # Disparo Múltiple
def _():
    im = B(('#8ae03a', '#142a04', '#e0ffb0'), 50)
    for a in (-30, -10, 10, 30, 50): im = arrow(im, T(0.2 + 0.32 * math.cos(math.radians(a - 60 - 20)), 0.8 + 0.32 * math.sin(math.radians(a - 60 - 20)), 0.5, a + 10))
    return im


@ic('a11')  # Pies Ligeros (pasiva)
def _():
    im = B(('#a0f0c0', '#0a2a1a', '#ffffff'), 51, 0); im = speed(im, '#ffffff', 180, 5, 51, (0.3, 0.8))
    return boot(im, T(0.55, 0.5, 0.75), wing='#ffffff')


@ic('a12')  # Furia del Cazador
def _():
    im = B(('#ff7a20', '#2a0802', '#ffd090'), 52, rays=14)
    im = flame(im, T(0.5, 0.45, 1.0), c=('#ff4010', '#ffc040', '#6a0800'))
    return bow(im, T(0.55, 0.52, 0.85, 20))


@ic('a13')  # Flecha Perforante
def _():
    im = B(TEAL, 53, 0)
    for x in (0.38, 0.62): im = ring(im, x, 0.5, 0.16, '#c0fff8', 0.035)
    return arrow(im, T(0.5, 0.5, 1.05, 90), head=('#e0ffff', '#ffffff', '#3a8a90'), glowc='#80ffff')


@ic('a14')  # Juicio del Cazador
def _():
    im = B(('#ffb030', '#3a0a02', '#fff0a0'), 54); im = target(im, T(0.5, 0.5, 0.85), '#ff3040')
    return arrow(im, T(0.5, 0.38, 0.6, 180), head=('#ffd040', '#fff8c0', '#7a4a00'))


@ic('a15')  # Diluvio de Flechas
def _():
    im = B(('#4a7a5a', '#040a06', '#c0e0c0'), 55, -80); im = cloud(im, T(0.5, 0.12, 0.9), ('#3a4a50', '#7a8a90', '#101418'))
    for k in range(9): im = arrow(im, T(0.14 + k * 0.09, 0.42 + (k % 3) * 0.18, 0.26, 190))
    return im


@ic('a16')  # Ira del Bosque
def _():
    im = B(('#60e040', '#041a04', '#e0ffa0'), 56, -90, rays=12); im = burst(im, 0.5, 0.85, 0.45, 0.2, 9, '#a0ff40')
    for (x, a, sc) in [(0.25, -25, 0.7), (0.75, 25, 0.7), (0.5, 0, 0.95)]:
        sp = Shape().poly([(-0.18, 0.95), (0.0, -0.95), (0.18, 0.95)], T(x, 0.58, sc, a))
        for k in range(3): sp.poly([(0.05, 0.4 - k * 0.45), (0.38, 0.2 - k * 0.45), (0.08, 0.25 - k * 0.45)], T(x, 0.58, sc, a)); sp.poly([(-0.05, 0.6 - k * 0.45), (-0.38, 0.4 - k * 0.45), (-0.08, 0.45 - k * 0.45)], T(x, 0.58, sc, a))
        paint(im, sp, '#6a9a3a', '#c0f080', '#1a3a08')
    return cracks(im, 0.5, 0.9, '#c0ff60', n=5, L=0.42)


@ic('a17')  # Abanico Mortal
def _():
    im = B(('#ff9030', '#2a0a02', '#ffe0a0'), 57)
    for k in range(7): a = -75 + k * 25; im = arrow(im, T(0.5 + 0.2 * math.sin(math.radians(a)), 0.82 - 0.2 * math.cos(math.radians(a)), 0.45, a))
    return im


@ic('a18')  # Ojo de Halcón
def _():
    im = B(GOLDB, 58, rays=14); im = wings(im, T(0.5, 0.55, 0.95), ('#8a5a3a', '#d0a070', '#2a1408'), 3)
    return eye(im, T(0.5, 0.45, 0.55), iris='#ff4020', glowc='#ffa040')


@ic('a19')  # Lluvia del Fénix
def _():
    im = B(('#ff5a20', '#2a0204', '#ffc060'), 59, -70); im = bird(im, T(0.5, 0.36, 0.75))
    for x in (0.22, 0.5, 0.78): im = arrow(im, T(x, 0.8, 0.28, 180), head=('#ffa020', '#fff0a0', '#7a2000'), glowc='#ff8020')
    return im


@ic('ev_a1')  # Flecha del Céfiro
def _():
    im = B(SKY, 105, 0)
    s = Shape().arc(0.35, 0.45, 0.14, 180, 470, 0.025).arc(0.6, 0.6, 0.1, 0, 300, 0.02)
    im = fx(im, s, '#ffffff', rad=5)
    return arrow(im, T(0.5, 0.5, 1.0, 70), head=('#e0ffff', '#ffffff', '#3a8ab0'), fl=('#a0e8ff', '#ffffff', '#2a6a90'), glowc='#ffffff')


@ic('ev_a2')  # Tormenta de Plumas
def _():
    im = B(('#8af0e0', '#0a2a3a', '#ffffff'), 106, swirl=1)
    for k in range(5): a = k * 72; im = feather(im, T(0.5 + 0.28 * math.cos(math.radians(a)), 0.5 + 0.28 * math.sin(math.radians(a)), 0.36, a + 120))
    return im


# ============================== ASESINO ==============================
@ic('s1')   # Golpe Sombrío
def _():
    im = B(SHAD, 61); im = shadow_fig(im, T(0.4, 0.55, 0.8))
    return dagger(im, T(0.66, 0.45, 0.7, 40), edge='#c080ff')


@ic('s2')   # Golpe Crítico (pasiva)
def _():
    im = B(('#ff3030', '#2a0204', '#ffb0a0'), 62); im = burst(im, 0.62, 0.38, 0.34, 0.14, 8, '#ffd040')
    return dagger(im, T(0.45, 0.55, 0.85, 40))


@ic('s3')   # Invisibilidad
def _():
    im = B(('#8a8ab0', '#0a0a1a', '#e0e0ff'), 63)
    tmp = hood(im.copy(), T(0.5, 0.5, 0.8)); im = Image.blend(im, tmp, 0.55)
    return sparkles(im, [(0.25, 0.3, 0.05), (0.78, 0.4, 0.06), (0.7, 0.8, 0.04), (0.3, 0.78, 0.04)], '#ffffff', '#c0c0ff')


@ic('s4')   # Marca de Muerte
def _():
    im = B(('#a01020', '#100204', '#ff6a6a'), 64); im = target(im, T(0.5, 0.5, 0.85), '#ff3040')
    return skull(im, T(0.5, 0.5, 0.45))


@ic('s5')   # Hoja Envenenada
def _():
    im = B(MAG, 65)
    im = dagger(im, T(0.5, 0.45, 0.9, 45), edge='#7ae05a')
    for (x, y, r) in [(0.58, 0.66, 0.1), (0.66, 0.8, 0.08), (0.5, 0.86, 0.07)]: im = drop(im, T(x, y, r * 1.2))
    return im


@ic('s6')   # Nube Tóxica
def _():
    im = B(('#4a8a2a', '#061004', '#c0ff80'), 66); im = cloud(im, T(0.5, 0.48, 0.85), ('#8ae04a', '#e0ffb0', '#2a5a10'), '#a0ff40')
    for (x, y) in [(0.38, 0.44), (0.6, 0.44)]: paint(im, Shape().ell(x, y, 0.05, 0.06), '#103008', ow=0, flat=True)
    return sparkles(im, [(0.2, 0.8, 0.04), (0.8, 0.82, 0.04)], '#e0ffb0', '#80ff40')


@ic('s7')   # Toxinas (pasiva)
def _():
    im = B(('#c0a0ff', '#1a0a30', '#e0ffa0'), 67, rays=10); im = flask(im, T(0.5, 0.52, 0.78))
    return skull(im, T(0.5, 0.62, 0.26), bone=('#1a4a10', '#3a7a20', '#0a1a04'), eyes='#c0ff80')


@ic('s8')   # Lanzar Dagas
def _():
    im = B(('#8a5aff', '#0a042a', '#d0c0ff'), 68)
    im = speed(im, '#e0d0ff', -45, 5, 68, (0.5, 0.95))
    for a in (-10, 20, 50, 80): im = dagger(im, T(0.28 + 0.42 * math.sin(math.radians(a)), 0.78 - 0.42 * math.cos(math.radians(a)), 0.42, a))
    return im


@ic('s9')   # Danza de Cuchillas
def _():
    im = B(PINK, 69, -10); im = spin(im, 0.5, 0.5, 0.38, '#ffe0f4', 0.06, 50, 200)
    im = dagger(im, T(0.36, 0.5, 0.55, -50)); return dagger(im, T(0.64, 0.5, 0.55, 130))


@ic('s10')  # Evasión (pasiva)
def _():
    im = B(('#5aa0a0', '#041a1a', '#c0f0f0'), 70, 0)
    for k, a in enumerate((0.25, 0.45, 1.0)): im = shadow_fig(im, T(0.3 + k * 0.2, 0.55, 0.65), '#2a4a5a', eyes='#80ffff', alpha=int(a * 255))
    return im


@ic('s11')  # Paso Veloz (pasiva)
def _():
    im = B(('#6a6aff', '#08082a', '#d0d0ff'), 71, -60); im = speed(im, '#ffffff', -60, 5, 71, (0.5, 0.95))
    return footprints(im, T(0.55, 0.5, 0.85, 30))


@ic('s12')  # Mil Cortes
def _():
    im = B(('#ff3080', '#2a0414', '#ffb0d0'), 72)
    for (a, x, y) in [(30, 0.5, 0.5), (-40, 0.48, 0.52), (80, 0.52, 0.48), (-10, 0.5, 0.55)]: im = slash(im, x + 0.5 * math.cos(math.radians(a + 90)), y + 0.5 * math.sin(math.radians(a + 90)), 0.5, a + 250, a + 290, '#ffffff', 0.06)
    return dagger(im, T(0.5, 0.5, 0.55, 20))


@ic('s13')  # Ejecución (asesino)
def _():
    im = B(('#5a0a10', '#040002', '#ff4040'), 73, -90)
    im = skull(im, T(0.5, 0.7, 0.5)); return dagger(im, T(0.5, 0.32, 0.65, 180), blade=('#c02030', '#ff8080', '#4a0008'))


@ic('s14')  # Danza Sombría
def _():
    im = B(NIGHT, 74); im = moon(im, T(0.62, 0.38, 0.65))
    for a in (20, 70, 130): im = slash(im, 0.5 + 0.45 * math.cos(math.radians(a + 90)), 0.5 + 0.45 * math.sin(math.radians(a + 90)), 0.45, a + 250, a + 290, '#c0a0ff', 0.06)
    return shadow_fig(im, T(0.38, 0.6, 0.6))


@ic('s15')  # Plaga (asesino)
def _():
    im = B(OLIVE, 75, rays=16); im = burst(im, 0.5, 0.5, 0.45, 0.22, 10, '#a0ff40')
    return skull(im, T(0.5, 0.5, 0.5), bone=('#c0f080', '#f0ffd0', '#4a6a20'), eyeglow='#40ff20')


@ic('s16')  # Miasma
def _():
    im = B(('#7a3a9a', '#0a0414', '#c0ff80'), 76)
    im = whirl(im, T(0.5, 0.5, 0.95), '#a0e060', arms=2, w=0.14); im = mist(im, '#c080ff', 76, 6, 0.5)
    return mist(im, '#90ff60', 77, 4, 0.35)


@ic('s17')  # Paso del Vacío
def _():
    im = B(VOID, 77); im = portal(im, T(0.62, 0.5, 0.75), '#8060ff', '#02000a')
    im = speed(im, '#c0b0ff', 0, 5, 77, (0.35, 0.65)); return dagger(im, T(0.4, 0.5, 0.6, 90))


@ic('s18')  # Mil Sombras
def _():
    im = B(('#4a2a5a', '#020004', '#c080ff'), 78, rays=12)
    for x in (0.28, 0.72): im = shadow_fig(im, T(x, 0.62, 0.55), alpha=150)
    return mask(im, T(0.5, 0.48, 0.66))


@ic('s19')  # Mil Cortes Sombríos
def _():
    im = B(('#3a2a8a', '#04020a', '#ff6080'), 79, swirl=1)
    for a in range(0, 360, 45): im = slash(im, 0.5 + 0.3 * math.cos(math.radians(a)), 0.5 + 0.3 * math.sin(math.radians(a)), 0.18, a + 60, a + 150, '#ff80a0', 0.05)
    return moon(im, T(0.5, 0.5, 0.42), '#ffd0e0', '#ff4080')


@ic('ev_s1')  # Corte del Ocaso
def _():
    im = B(DUSK, 107, 0); im = sun(im, T(0.5, 0.62, 0.7), '#ff9040', '#ff5020')
    paint(im, Shape().poly([(0, 0.72), (1, 0.72), (1, 1), (0, 1)]), '#2a0a2a', ow=0, flat=True)
    return dagger(im, T(0.5, 0.42, 0.85, 50), edge='#ffb060')


@ic('ev_s2')  # Paso de Sombra
def _():
    im = B(('#2a6a7a', '#020a10', '#80e0ff'), 108, 0); im = speed(im, '#80e0ff', 0, 6, 108, (0.3, 0.8))
    im = shadow_fig(im, T(0.62, 0.55, 0.7), '#0a2a3a', '#40ffff')
    return dagger(im, T(0.3, 0.5, 0.5, 90), edge='#80ffff')


# ============================== BARDO ==============================
@ic('d1')   # Nota Aguda
def _():
    im = B(PINK, 81); im = note(im, T(0.45, 0.52, 0.75), glowc='#ffd0ff')
    return burst(im, 0.76, 0.3, 0.14, 0.04, 4, '#ffffff')


@ic('d2')   # Acorde Disonante
def _():
    im = B(('#c04aff', '#1a042a', '#ffb0ff'), 82)
    for (x, y, a) in [(0.28, 0.6, -25), (0.5, 0.45, 0), (0.72, 0.6, 25)]: im = note(im, T(x, y, 0.42, a), c=('#ff80e0', '#ffd0f8', '#6a1050'))
    return lightning(im, T(0.5, 0.82, 0.25, 90), '#ffd0ff', '#ff60ff')


@ic('d3')   # Virtuoso (pasiva)
def _():
    im = B(GOLDB, 83, rays=14); im = lute(im, T(0.46, 0.55, 0.9))
    return sparkles(im, [(0.78, 0.25, 0.08), (0.2, 0.2, 0.05)], '#ffffff', '#ffd040')


@ic('d4')   # Crescendo
def _():
    im = B(('#ff8a6a', '#3a0a1a', '#ffe0d0'), 84)
    for r in (0.24, 0.33, 0.42): im = ring(im, 0.5, 0.5, r, '#fff0e0', 0.025 + r * 0.04)
    return note(im, T(0.5, 0.5, 0.5), c=('#ffe060', '#fff8c0', '#8a5a08'))


@ic('d5')   # Canción Curativa
def _():
    im = B(('#6ae0a0', '#042a14', '#e0fff0'), 85); im = harp(im, T(0.42, 0.52, 0.8))
    return note(im, T(0.76, 0.42, 0.36), c=('#6ae08a', '#e0ffe0', '#1a6a2a'), glowc='#a0ffb0')


@ic('d6')   # Balada Protectora
def _():
    im = B(('#5ae0ff', '#06203a', '#e0f8ff'), 86); im = bubble(im, T(0.5, 0.52, 0.9), '#a0e8ff')
    for a in range(0, 360, 60): im = note(im, T(0.5 + 0.38 * math.cos(math.radians(a)), 0.52 + 0.38 * math.sin(math.radians(a)), 0.16), c=('#ffffff', '#ffffff', '#5a90b0'))
    return note(im, T(0.5, 0.52, 0.5), c=GOLD)


@ic('d7')   # Melodía Vital (pasiva)
def _():
    im = B(ROSE, 87, rays=10); im = heart(im, T(0.5, 0.52, 0.8), ('#ff6a9a', '#ffd0e0', '#6a0a30'))
    return note(im, T(0.5, 0.5, 0.36), c=('#ffffff', '#ffffff', '#a05a7a'))


@ic('d8')   # Himno del Renacer
def _():
    im = B(HOLY, 88, -90); im = wings(im, T(0.5, 0.55, 0.95), ('#fff8e0', '#ffffff', '#c0a060'), 4)
    im = uparrow(im, 0.5, 0.3, 0.12, '#80ff90'); return note(im, T(0.5, 0.62, 0.36), c=('#6ae08a', '#e0ffe0', '#1a6a2a'))


@ic('d9')   # Paso de Baile
def _():
    im = B(('#ff4aa0', '#2a0420', '#ffd0f0'), 89, -20); im = spin(im, 0.5, 0.6, 0.3, '#ffe0f8', 0.05, 160, 150)
    im = boot(im, T(0.45, 0.52, 0.6, 15), c=('#c02060', '#ff80b0', '#4a0820'))
    return note(im, T(0.78, 0.28, 0.3), c=('#ffe060', '#fff8c0', '#8a5a08'))


@ic('d10')  # Tempo (pasiva)
def _():
    im = B(AMBER, 90); im = metronome(im, T(0.5, 0.52, 0.85))
    return waves_sound(im, 0.5, 0.5, '#fff0c0', 2, -40, 40, 0.38, 0.06, 0.03)


@ic('d11')  # Marcha de Guerra
def _():
    im = B(RED, 91); im = drum(im, T(0.5, 0.6, 0.7))
    for (x, a) in [(0.32, -30), (0.68, 30)]: paint(im, Shape().line([(x, 0.15), (0.5 + (x - 0.5) * 0.3, 0.42)], 0.03), *WOOD, ow=3)
    return im


@ic('d12')  # Ritmo Frenético
def _():
    im = B(('#ffd020', '#3a2002', '#fff0a0'), 92, 0); im = speed(im, '#ffffff', 0, 5, 92, (0.2, 0.8))
    im = tambourine(im, T(0.55, 0.5, 0.75, 15)); return lightning(im, T(0.24, 0.3, 0.3), '#ff8020', '#ff6000')


@ic('d13')  # Sinfonía Destructiva
def _():
    im = B(('#7a3aff', '#0a022a', '#d0a0ff'), 93, -60)
    for (x, y, s) in [(0.25, 0.3, 0.3), (0.55, 0.22, 0.26), (0.4, 0.6, 0.34), (0.72, 0.55, 0.32)]:
        im = fx(im, Shape().poly([(x - 0.04, y), (x + 0.04, y), (x - 0.1, y - 0.25), (x - 0.16, y - 0.2)]), '#ff8040', rad=6)
        im = note(im, T(x, y, s, 20), c=('#ffd040', '#fff8c0', '#8a3a08'))
    return im


@ic('d14')  # Réquiem
def _():
    im = B(('#3a4a7a', '#020208', '#a0b0e0'), 94); im = violin(im, T(0.5, 0.5, 0.85, -20))
    return note(im, T(0.78, 0.3, 0.28), c=('#a0b0e0', '#ffffff', '#2a3a6a'))


@ic('d15')  # Coro Celestial
def _():
    im = B(('#8ad0ff', '#0a1a3a', '#ffffff'), 95, rays=14); im = ring(im, 0.5, 0.5, 0.42, '#fff8c0', 0.035)
    im = bell(im, T(0.5, 0.52, 0.72)); return ring(im, 0.5, 0.17, 0.1, '#ffffff', 0.03)


@ic('d16')  # Aria Eterna
def _():
    im = B(('#ff9ad0', '#3a0a2a', '#ffe0f0'), 96)
    s = Shape().arc(0.33, 0.5, 0.16, 0, 360, 0.04).arc(0.67, 0.5, 0.16, 0, 360, 0.04); im = fx(im, s, '#ffe080', rad=8)
    return flute(im, T(0.5, 0.5, 0.95, -30))


@ic('d17')  # Eco Resonante
def _():
    im = B(TEAL, 97, 0)
    im = waves_sound(im, 0.2, 0.5, '#e0fff8', 4, -40, 40, 0.18, 0.15, 0.055)
    return note(im, T(0.2, 0.52, 0.4), c=('#c0fff0', '#ffffff', '#2a7a6a'))


@ic('d18')  # Gran Final
def _():
    im = B(('#ff6040', '#3a0606', '#ffe080'), 98, rays=18); im = burst(im, 0.72, 0.4, 0.3, 0.14, 10, '#ffd040')
    return trumpet(im, T(0.42, 0.55, 0.85, -25))


@ic('d19')  # Concierto Legendario
def _():
    im = B(('#9a4aff', '#14042a', '#ffe080'), 99, rays=16); im = lyre(im, T(0.5, 0.58, 0.75))
    im = crown(im, T(0.5, 0.16, 0.36)); return sparkles(im, [(0.18, 0.4, 0.05), (0.82, 0.4, 0.05), (0.2, 0.8, 0.04), (0.8, 0.8, 0.04)], '#ffffff', '#ffd040')


@ic('ev_b1')  # Himno Celeste
def _():
    im = B(('#a0e0ff', '#0a2040', '#ffffff'), 109, -90); im = beam(im, 0.5, '#ffffff', 0.4, -0.1, 0.9)
    im = lyre(im, T(0.5, 0.55, 0.72), c=('#e0f0ff', '#ffffff', '#5a8ab0')); return plus(im, 0.78, 0.25, 0.08, '#80ff90')


@ic('ev_b2')  # Acorde del Trueno
def _():
    im = B(('#3a5ad0', '#02041a', '#ffe060'), 110, -60); im = lute(im, T(0.45, 0.58, 0.8), body=('#3a4aa0', '#8a9ae0', '#0a1040'))
    return lightning(im, T(0.72, 0.32, 0.55))


# ============================== INVOCADOR ==============================
@ic('i1')   # Invocar Almas
def _():
    im = B(SOUL, 111, -90); im = ring(im, 0.5, 0.82, 0.3, '#80d0ff', 0.03)
    return ghost(im, T(0.5, 0.46, 0.72))


@ic('i2')   # Cosecha de Almas (pasiva)
def _():
    im = B(('#2a8a8a', '#021010', '#a0fff0'), 112)
    lan = Shape().poly([(-0.45, -0.6), (0.45, -0.6), (0.55, 0.7), (-0.55, 0.7)], T(0.5, 0.55, 0.6))
    im = glow(im, lan, '#60ffe0', 12); paint(im, lan, '#a0fff0', '#ffffff', '#2a8a7a', ow=4)
    paint(im, Shape().poly([(0.36, 0.2), (0.64, 0.2), (0.62, 0.28), (0.38, 0.28)]), *GOLD, ow=3)
    paint(im, Shape().arc(0.5, 0.2, 0.08, 180, 360, 0.03), *GOLD, ow=2)
    return wisp(im, T(0.5, 0.58, 0.32), '#40e0ff')


@ic('i3')   # Vínculo Espectral (pasiva)
def _():
    im = B(('#5a7aff', '#06082a', '#c0d0ff'), 113)
    im = chain(im, T(0.5, 0.5, 0.6, -30), ('#a0b0e0', '#ffffff', '#3a4a7a'), 3)
    im = wisp(im, T(0.2, 0.68, 0.36), '#6ad8ff'); return wisp(im, T(0.8, 0.3, 0.36), '#b080ff')


@ic('i4')   # Furia Espectral
def _():
    im = B(('#d03a5a', '#0a0420', '#ff9ab0'), 114, rays=12); im = flame(im, T(0.5, 0.45, 0.9), c=('#4060ff', '#a0c0ff', '#0a1a6a'), core='#e0f0ff', outline='#020818')
    return ghost(im, T(0.5, 0.55, 0.6), angry=True)


@ic('i5')   # Siega
def _():
    im = B(('#8a4ad0', '#10042a', '#e0c0ff'), 115, 0); im = slash(im, 0.5, 0.2, 0.5, 40, 140, '#e0c0ff', 0.12)
    return scythe(im, T(0.5, 0.45, 0.85, -60))


@ic('i6')   # Guadaña Giratoria
def _():
    im = B(ARC, 116, swirl=1); im = spin(im, 0.5, 0.5, 0.42, '#e0c0ff', 0.06, 50, 100)
    return scythe(im, T(0.48, 0.52, 0.75, 20))


@ic('i7')   # Toque Mortal (pasiva)
def _():
    im = B(('#5a7a6a', '#040a08', '#c0e0d0'), 117, rays=10); im = glow(im, Shape().ell(0.5, 0.3, 0.2), '#40ff90', 14)
    return hand(im, T(0.5, 0.55, 0.85))


@ic('i8')   # Ejecución (invocador)
def _():
    im = B(DEATH, 118, -90); im = skull(im, T(0.5, 0.66, 0.5), eyeglow='#60ff90')
    return scythe(im, T(0.55, 0.42, 0.85, -95))


@ic('i9')   # Drenar Vida
def _():
    im = B(('#b02a6a', '#14020a', '#ffa0d0'), 119, 30)
    s = Shape().line([(0.15, 0.25), (0.35, 0.4), (0.3, 0.55), (0.55, 0.62)], 0.05); im = fx(im, s, '#ff4060', rad=8)
    for (x, y) in [(0.22, 0.3), (0.32, 0.47), (0.42, 0.58)]: im = orb(im, T(x, y, 0.1), '#ff6080', '#ffffff', 4)
    return heart(im, T(0.68, 0.66, 0.48), ('#e01030', '#ff8090', '#4a0010'))


@ic('i10')  # Aura de Muerte (pasiva)
def _():
    im = B(DEATH, 120)
    for r in (0.3, 0.42): im = ring(im, 0.5, 0.5, r, '#60ff90', 0.025)
    return skull(im, T(0.5, 0.5, 0.55))


@ic('i11')  # Plaga (invocador)
def _():
    im = B(('#6a8a3a', '#060a02', '#e0c0ff'), 121); im = mist(im, '#a060d0', 121, 6, 0.5, (0.1, 0.9, 0.55, 0.95))
    im = tree(im, T(0.5, 0.48, 0.9)); return mist(im, '#90e050', 122, 4, 0.45, (0.1, 0.9, 0.7, 0.95))


@ic('i12')  # Maldición
def _():
    im = B(('#d040a0', '#14021a', '#ffa0e0'), 123, swirl=1)
    im = ring(im, 0.5, 0.5, 0.38, '#ff80e0', 0.035); im = fx(im, Shape().star(0.5, 0.5, 0.36, 0.14, 5), '#c040ff', rad=6)
    return eye(im, T(0.5, 0.5, 0.42), iris='#c020ff', white='#ffe0f8', glowc='#ff40ff')


@ic('i13')  # Ejército de Sombras
def _():
    im = B(('#6a5a8a', '#06040c', '#c0b0e0'), 124, -90)
    for (x, s, a) in [(0.24, 0.5, 200), (0.76, 0.5, 200), (0.5, 0.62, 255)]: im = shadow_fig(im, T(x, 0.6, s), '#1a1028', '#80a0ff', a)
    return im


@ic('i14')  # Rey de los Muertos
def _():
    im = B(('#c09030', '#0a0602', '#ffe080'), 125, rays=14); im = skull(im, T(0.5, 0.6, 0.62), eyeglow='#40c0ff')
    return crown(im, T(0.5, 0.24, 0.48))


@ic('i15')  # Danza Macabra
def _():
    im = B(('#d050a0', '#1a0414', '#ffc0e0'), 126)
    for k in range(8): a = math.radians(k * 45); im = orb(im, T(0.5 + 0.4 * math.cos(a), 0.5 + 0.4 * math.sin(a), 0.08), '#ffa0e0', '#ffffff', 4)
    im = scythe(im, T(0.42, 0.52, 0.65, -30)); return scythe(im, T(0.58, 0.52, 0.65, 30), blade=('#e0c0e0', '#ffffff', '#6a3a6a'))


@ic('i16')  # Cosecha Final
def _():
    im = B(('#3a3a8a', '#02020a', '#ffe0a0'), 127); im = moon(im, T(0.5, 0.42, 0.85), '#fff0c0', '#ffd080')
    return scythe(im, T(0.5, 0.52, 0.85, 10), blade=('#a0a8c0', '#ffffff', '#2a2a4a'))


@ic('i17')  # Llamas del Inframundo
def _():
    im = B(('#2a6aff', '#02041a', '#a0d0ff'), 128, -90)
    for (x, s) in [(0.25, 0.45), (0.75, 0.45)]: im = flame(im, T(x, 0.62, s), c=('#3a8aff', '#c0e8ff', '#0a1a6a'), core='#e0f8ff', outline='#020818')
    return flame(im, T(0.5, 0.52, 0.8), c=('#3a8aff', '#c0e8ff', '#0a1a6a'), core='#e0f8ff', outline='#020818')


@ic('i18')  # Puerta del Más Allá
def _():
    im = B(('#7a4ab0', '#06020c', '#d0a0ff'), 129); return gate(im, T(0.5, 0.52, 0.85))


@ic('ev_i1')  # Legión de Almas
def _():
    im = B(('#40c0e0', '#021a2a', '#c0f8ff'), 130, -90)
    for (x, y, s, c) in [(0.22, 0.52, 0.3, '#6ad8ff'), (0.78, 0.52, 0.3, '#6ad8ff'), (0.35, 0.3, 0.28, '#a0e8ff'), (0.65, 0.3, 0.28, '#a0e8ff')]: im = wisp(im, T(x, y, s), c)
    return ghost(im, T(0.5, 0.62, 0.52), ('#c0f0ff', '#ffffff', '#4a8ab0'))


@ic('ev_i2')  # Guadaña del Juicio
def _():
    im = B(('#e0b040', '#1a0a2a', '#fff0b0'), 131, -90); im = beam(im, 0.5, '#fff0c0', 0.3, -0.1, 0.95)
    return scythe(im, T(0.5, 0.52, 0.85, 15), gold=True)


# ============================== PEZ ==============================
@ic('z1')   # Mordisco
def _():
    im = B(SEA, 141); return jaw(im, T(0.5, 0.5, 0.82))


@ic('z2')   # Frenesí de Dientes
def _():
    im = B(('#e04a5a', '#020a2a', '#ffb0c0'), 142, 0)
    for (x, y, s) in [(0.3, 0.3, 0.42), (0.7, 0.42, 0.42), (0.4, 0.72, 0.42)]: im = jaw(im, T(x, y, s), n=4)
    return im


@ic('z3')   # Colmillos Afilados (pasiva)
def _():
    im = B(('#5ad0e0', '#02202a', '#e0ffff'), 143, rays=12); im = glow(im, Shape().ell(0.5, 0.45, 0.25), '#ffffff', 10)
    im = tooth(im, T(0.5, 0.5, 0.8)); return sparkles(im, [(0.7, 0.24, 0.08)], '#ffffff', '#80ffff')


@ic('z4')   # Mandíbula de Tiburón
def _():
    im = B(ABYSS, 144); im = burst(im, 0.5, 0.5, 0.46, 0.3, 12, '#4a7ad0')
    return jaw(im, T(0.5, 0.5, 0.95), gum=('#5a6a8a', '#a0b0d0', '#1a2030'), n=7)


@ic('z5')   # Escamas Duras (pasiva)
def _():
    im = B(TEAL, 145); return scales(im, T(0.5, 0.52, 0.85))


@ic('z6')   # Burbuja Protectora
def _():
    im = B(('#7ad0ff', '#04203a', '#e0f8ff'), 146)
    im = shark(im, T(0.5, 0.55, 0.42, 0), ('#ff9a40', '#ffd0a0', '#7a3a08'), belly='#fff0e0'); return bubble(im, T(0.5, 0.52, 0.82))


@ic('z7')   # Sangre Fría (pasiva)
def _():
    im = B(FROST, 147, rays=10); im = drop(im, T(0.5, 0.52, 0.8), ('#3a7aff', '#c0e0ff', '#0a1a6a'))
    return snowflake(im, T(0.5, 0.6, 0.36), '#ffffff')


@ic('z8')   # Marea Curativa
def _():
    im = B(('#40d0b0', '#022a20', '#e0fff8'), 148); im = wave(im, T(0.5, 0.58, 0.85), ('#40c8c0', '#d0fff8', '#0a5a5a'))
    return plus(im, 0.74, 0.26, 0.11)


@ic('z9')   # Agarre
def _():
    im = B(('#6a5ad0', '#06042a', '#d0c0ff'), 149); im = tentacle(im, T(0.5, 0.52, 0.9, 25))
    return speed(im, '#e0d0ff', 180, 4, 149, (0.2, 0.5))


@ic('z10')  # Instinto Depredador (pasiva)
def _():
    im = B(('#1a3a7a', '#010210', '#ff6060'), 150, rays=8)
    e = Shape().poly([(0.12, 0.5), (0.5, 0.3), (0.88, 0.5), (0.5, 0.7)]); paint(im, e, '#202a40', '#4a5a7a', '#080a10', ow=4)
    o = Shape().ell(0.5, 0.5, 0.13); im = glow(im, o, '#ff2020', 12, 1.4); paint(im, o, '#ff3020', '#ffb0a0', '#6a0000', ow=0)
    paint(im, Shape().ell(0.5, 0.5, 0.03, 0.1), '#100000', ow=0, flat=True); return im


@ic('z11')  # Remolino
def _():
    im = B(('#3a9aff', '#020a2a', '#c0e8ff'), 151, swirl=1); return whirl(im, T(0.5, 0.5, 1.0), '#7ad0ff', arms=3, w=0.12)


@ic('z12')  # Furia del Abismo
def _():
    im = B(('#d03040', '#02041a', '#ff9090'), 152, rays=14); im = glow(im, Shape().ell(0.5, 0.5, 0.35), '#ff3030', 16)
    return shark(im, T(0.5, 0.52, 0.95), ('#4a5a7a', '#a0b0d0', '#101828'), eye_='#ff2020')


@ic('z13')  # Fauces del Megalodón
def _():
    im = B(('#2a8a9a', '#020e14', '#a0f0ff'), 153); im = spin(im, 0.5, 0.5, 0.42, '#c0ffff', 0.06, 50, 0)
    return jaw(im, T(0.5, 0.5, 0.68), gum=('#3a4a6a', '#8a9ab8', '#0a1020'), n=5)


@ic('z14')  # Devorador
def _():
    im = B(('#40b0ff', '#021a3a', '#e0f8ff'), 154)
    im = wave(im, T(0.5, 0.6, 0.85)); return jaw(im, T(0.55, 0.38, 0.5), gum=('#2a7ab0', '#8ad0ff', '#0a2a4a'), n=4)


@ic('z15')  # Tsunami
def _():
    im = B(SEA, 155, -10); im = wave(im, T(0.5, 0.52, 1.0), ('#2a7ae8', '#b0e0ff', '#06205a'))
    return sparkles(im, [(0.2, 0.25, 0.04), (0.3, 0.15, 0.03)], '#ffffff')


@ic('z16')  # Coraza Abisal
def _():
    im = B(('#4a3ab0', '#04021a', '#c0b0ff'), 156); im = glow(im, Shape().ell(0.5, 0.5, 0.3), '#8070ff', 14)
    return shell(im, T(0.5, 0.5, 0.85), ('#6a7ad0', '#c0d0ff', '#1a204a'))


@ic('z17')  # Embestida de Tiburón
def _():
    im = B(TEAL, 157, 0); im = speed(im, '#e0fff8', 180, 6, 157, (0.25, 0.85))
    s = Shape().poly([(0.1, 0.78), (0.95, 0.72), (0.95, 0.85), (0.1, 0.88)]); paint(im, s, '#2a8ab0', '#a0e0ff', '#0a3a5a', ow=0)
    return fin(im, T(0.6, 0.48, 0.7))


@ic('z18')  # Kraken Interior
def _():
    im = B(('#5a3aa0', '#02021a', '#a0c0ff'), 158, swirl=1); im = whirl(im, T(0.5, 0.65, 0.6), '#5a8aff', arms=2, w=0.1)
    for (x, a) in [(0.25, -25), (0.5, 0), (0.75, 25)]: im = tentacle(im, T(x, 0.42, 0.62, a), ('#c04a70', '#ffa0c0', '#4a0a20'))
    return im


@ic('z19')  # Leviatán Interior
def _():
    im = B(('#2a5ab0', '#020414', '#ffe080'), 159, -90); return serpent(im, T(0.5, 0.52, 0.92))


@ic('ev_z1')  # Diluvio Celeste
def _():
    im = B(('#80d0ff', '#0a2040', '#fff0b0'), 160, -90)
    im = beam(im, 0.5, '#a0e0ff', 0.4, 0.2, 0.95); im = cloud(im, T(0.5, 0.22, 0.8), ('#f0f8ff', '#ffffff', '#8aa0c0'))
    return sun(im, T(0.78, 0.15, 0.3))


@ic('ev_z2')  # Remolino Abisal
def _():
    im = B(('#20205a', '#000004', '#6040c0'), 161, swirl=1); im = whirl(im, T(0.5, 0.5, 1.0), '#5040d0', '#000000', arms=4, w=0.1)
    return eye(im, T(0.5, 0.5, 0.36), iris='#40ffd0', white='#203040', glowc='#40ffd0')
