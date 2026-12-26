"""Música de Navidad del Polo Norte (8.42). Todo se sintetiza aquí nota a nota: no usa ninguna grabación ajena.
Melodías de dominio público, con arreglo propio:
  - Jingle Bells (James Pierpont, 1857), We Wish You a Merry Christmas (tradicional inglesa),
    Deck the Halls (tradicional galesa), Noche de paz (Franz Gruber, 1818).
  - Krampus: motivo de Shchedryk (Mykola Leontovych, 1916), solo instrumental (la letra inglesa de 1936 no se usa).
NO usar «Feliz Navidad» (José Feliciano, 1970) ni otras modernas: tienen derechos.
Uso: python3 tools/dev/musica_navidad.py   → assets/music/navidad_*.mp3 y src/…_v842a_musica_data.js"""
import base64, json, os, subprocess, sys, wave
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SR = 44100
RNG = np.random.default_rng(1225)
PC = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)


def midi(n):
    s = n[1:-1]; return 12 * (int(n[-1]) + 1) + PC[n[0]] + s.count('#') - s.count('b')


def hz(m): return 440 * 2 ** ((m - 69) / 12)


def notas(txt):
    """«G4 A4:.5 -:2» → [(midi | None, tiempos)]"""
    out = []
    for t in txt.replace('|', ' ').split():
        n, _, d = t.partition(':'); out.append((None if n == '-' else midi(n), float(d or 1)))
    return out


def filtro(x, f, tipo, orden=2): return sosfilt(butter(orden, np.array(f) / (SR / 2), tipo, output='sos'), x)


# ---------- instrumentos ----------
def t_(d): return np.arange(int(d * SR)) / SR


def campana(m, d, v=1.0):   # celesta / caja de música
    f, t = hz(m), t_(max(d, .25) + 1.1)
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 3.0) + .34 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 4.5) + .20 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t * 8) + .10 * np.sin(2 * np.pi * 6.8 * f * t) * np.exp(-t * 15)
    return v * x * np.minimum(1, t / .003)


def tubular(m, d, v=1.0):   # campana grande
    f, t = hz(m), t_(d + 2.2); x = 0
    for r, a, k in ((.5, .35, 1.0), (1, .8, 1.3), (1.19, .28, 1.8), (1.5, .30, 2.2), (2, .55, 2.0), (2.74, .22, 3.4), (3.76, .14, 5), (5.4, .08, 8)): x = x + a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * k)
    return v * x * np.minimum(1, t / .003)


def cuerdas(m, d, v=1.0, brillo=2200):   # colchón suave
    f, t = hz(m), t_(d + .45); x = 0
    for c in (-7, 0, 6):
        fx = f * 2 ** (c / 1200); ph = RNG.random()
        x = x + 2 * ((fx * t + ph) % 1) - 1
    env = np.minimum(1, t / .12) * np.minimum(1, np.maximum(0, (t[-1] - t) / .42))
    return v * .33 * filtro(x, min(brillo, 9000), 'low') * env


def metal(m, d, v=1.0):   # trompa grave
    f, t = hz(m), t_(d + .15); x = 0
    for k in range(1, 9): x = x + np.sin(2 * np.pi * f * k * t) / k ** 1.1 * np.minimum(1, t / (.02 + .012 * k))
    return v * .5 * x * np.minimum(1, np.maximum(0, (t[-1] - t) / .14)) * (.75 + .25 * np.exp(-t * 6))


def bajo(m, d, v=1.0):
    f, t = hz(m), t_(d + .1)
    x = np.sin(2 * np.pi * f * t) + .45 * np.sin(4 * np.pi * f * t) * np.exp(-t * 5) + .22 * np.sin(6 * np.pi * f * t) * np.exp(-t * 9)
    return v * x * np.exp(-t * 1.6) * np.minimum(1, t / .006) * np.minimum(1, np.maximum(0, (t[-1] - t) / .09))


def pulso(m, d, v=1.0):   # la voz «de juego»: cuadrada redondeada
    f, t = hz(m), t_(d + .05)
    x = sum(np.sin(2 * np.pi * f * k * t) / k ** 1.5 for k in (1, 3, 5, 7))
    vib = 1 + .06 * np.sin(2 * np.pi * 5.2 * t) * np.minimum(1, t / .3)
    return v * x * vib * np.minimum(1, t / .008) * np.minimum(1, np.maximum(0, (t[-1] - t) / .06)) * (.6 + .4 * np.exp(-t * 4))


def cascabel(v=1.0):
    t = t_(.16); x = filtro(RNG.standard_normal(len(t)), (5200, 11000), 'band') * .8
    for f in (5230, 6140, 7350, 8420, 9600): x = x + .22 * np.sin(2 * np.pi * f * t + RNG.random() * 6)
    return v * x * np.exp(-t * 26) * np.minimum(1, t / .002)


def bombo(v=1.0, f0=120, f1=48, k=9):
    t = t_(.4); f = f1 + (f0 - f1) * np.exp(-t * 28)
    return v * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * k) * np.minimum(1, t / .002)


def escobilla(v=1.0):
    t = t_(.18); return v * filtro(RNG.standard_normal(len(t)), (1400, 7000), 'band') * np.exp(-t * 20) * np.minimum(1, t / .004)


# ---------- mezcla ----------
class Pista:
    def __init__(s, bpm, tiempos): s.b = 60 / bpm; s.n = int(tiempos * s.b * SR); s.seco = np.zeros(s.n + 4 * SR); s.eco = np.zeros(s.n + 4 * SR)

    def pon(s, x, beat, rev=.25):
        i = max(0, int((beat * s.b + RNG.normal(0, .0025)) * SR)); k = min(len(x), len(s.seco) - i)
        if k > 0: s.seco[i:i + k] += x[:k]; s.eco[i:i + k] += rev * x[:k]

    def linea(s, txt, inst, v, beat=0, sube=0, rev=.25, legato=.92):
        for m, d in notas(txt):
            if m is not None: s.pon(inst(m + sube, d * s.b * legato, v * (1 + RNG.normal(0, .03))), beat, rev)
            beat += d
        return beat

    def sale(s):   # reverberación corta de sala, cola envuelta al principio para que el bucle no se corte
        t = t_(1.5); ir = filtro(RNG.standard_normal(len(t)), (250, 6000), 'band') * np.exp(-t * 4.2); ir /= np.sqrt((ir ** 2).sum())
        x = s.seco + fftconvolve(s.eco, ir)[:len(s.seco)]; x = filtro(x, 35, 'high')
        return x


ACORDE = {'G': 'G2 G3 B3 D4', 'C': 'C3 G3 C4 E4', 'D': 'D3 F#3 A3 D4', 'Em': 'E3 G3 B3 E4', 'A7': 'A2 G3 C#4 E4', 'B7': 'B2 F#3 A3 D#4', 'Am': 'A2 A3 C4 E4', 'D7': 'D3 F#3 C4 D4', 'F': 'F2 A3 C4 F4', 'G7': 'G2 F3 B3 D4',
          'Gm': 'G2 G3 Bb3 D4', 'Eb': 'D#2 G3 Bb3 D#4', 'Cm': 'C3 G3 C4 D#4', 'F7': 'F2 A3 C4 D#4', 'Dm': 'D3 F3 A3 D4', 'Bb': 'A#2 F3 Bb3 D4', 'C/E': 'E3 G3 C4 E4'}


def acordes(p, txt, vp=.10, vb=.42, beat=0, compas=4, mano=None):
    """«G:4 C:2»: colchón de cuerdas + bajo (y rasgueo de caja de música si mano)"""
    for tok in txt.replace('|', ' ').split():
        a, _, d = tok.partition(':'); d = float(d or compas); ns = [midi(n) for n in ACORDE[a].split()]
        for n in ns[1:]: p.pon(cuerdas(n, d * p.b * .98, vp), beat, .45)
        b0 = ns[0] if ns[0] <= 48 else ns[0] - 12
        k = 0.0
        while k < d - .01:
            if compas == 3:
                if k % 3 == 0: p.pon(bajo(b0, 1.6 * p.b, vb), beat + k, .06)
                elif mano: [p.pon(campana(n + 12, .2, mano), beat + k, .3) for n in ns[1:]]
            elif k % 2 == 0: p.pon(bajo(b0 if k % 4 == 0 else b0 + 7 if a != 'B7' else b0, 1.3 * p.b, vb), beat + k, .06)
            elif mano: [p.pon(campana(n + 12, .2, mano), beat + k, .3) for n in ns[1:]]
            k += 1
        beat += d
    return beat


def trineo(p, ini, fin, compas=4, v=.10, bom=.32, esc=.10, mitad=True):
    b = ini
    while b < fin - .01:
        k = (b - ini) % compas; p.pon(cascabel(v * (1.25 if k == 0 else 1)), b, .22)
        if mitad: p.pon(cascabel(v * .45), b + .5, .2)
        if bom and (k == 0 or (compas == 4 and k == 2)): p.pon(bombo(bom * (1 if k == 0 else .7)), b, .05)
        if esc and (k % 2 == 1 if compas == 4 else k > 0): p.pon(escobilla(esc), b, .15)
        b += 1


# ---------- canciones ----------
JB_CORO = 'B4 B4 B4:2 | B4 B4 B4:2 | B4 D5 G4:1.5 A4:.5 | B4:4 | C5 C5 C5:1.5 C5:.5 | C5 B4 B4 B4:.5 B4:.5 | B4 A4 A4 B4 | A4:2 D5:2 | B4 B4 B4:2 | B4 B4 B4:2 | B4 D5 G4:1.5 A4:.5 | B4:4 | C5 C5 C5:1.5 C5:.5 | C5 B4 B4 B4:.5 B4:.5 | D5 D5 C5 A4 | G4:4'
JB_CORO_A = 'G G G G C G A7 D G G G G C G D7 G'
JB_VERSO = 'D4 B4 A4 G4 | D4:3 D4:.5 D4:.5 | D4 B4 A4 G4 | E4:4 | E4 C5 B4 A4 | F#4:4 | D5 D5 C5 A4 | B4:4 | D4 B4 A4 G4 | D4:4 | D4 B4 A4 G4 | E4:3 E4 | E4 C5 B4 A4 | D5 D5 D5 D5 | E5 D5 C5 A4 | G4:2 D5:2'
JB_VERSO_A = 'G G G C C D7 D7 G G G G C C D7 D7 G'
WW = 'G4 G4:.5 A4:.5 G4:.5 F#4:.5 | E4 E4 E4 | A4 A4:.5 B4:.5 A4:.5 G4:.5 | F#4 D4 D4 | B4 B4:.5 C5:.5 B4:.5 A4:.5 | G4 E4 D4:.5 D4:.5 | E4 A4 F#4 |'
WW_A = 'G C A7 D7 B7 Em Am:1 D7:2 G'
WW_R = 'G4 G4 G4 | F#4:2 F#4 | G4 F#4 E4 | D4:2 A4 | B4 A4 G4 | D5 D4 D4:.5 D4:.5 | E4 A4 F#4 | G4:2 D4'
WW_RA = 'G D7 A7 D7 G D7 Am:1 D7:2 G'
DH1 = 'D5:1.5 C5:.5 B4 A4 | G4 A4 B4 G4 | A4:.5 B4:.5 C5:.5 A4:.5 B4:1.5 A4:.5 | G4 F#4 G4:2 |'
DH1A = 'G:4 G:4 D7:2 G:2 G:1 D7:1 G:2 '
DH2 = 'A4:1.5 B4:.5 C5 A4 | B4:1.5 C5:.5 D5 A4 | B4:.5 C#5:.5 D5 E5:.5 F#5:.5 G5 | F#5 E5 D5:2 |'
DH2A = 'D7:4 G:2 D:2 G:2 Em:2 D:1 A7:1 D7:2 '
DH3 = 'D5:1.5 C5:.5 B4 A4 | G4 A4 B4 G4 | E5:.5 E5:.5 E5:.5 E5:.5 D5:1.5 C5:.5 | B4 A4 G4:2'
DH3A = 'G:4 G:4 C:2 G:2 G:1 D7:1 G:2'
SN = 'G4:1.5 A4:.5 G4 | E4:3 | G4:1.5 A4:.5 G4 | E4:3 | D5:2 D5 | B4:3 | C5:2 C5 | G4:3 | A4:2 A4 | C5:1.5 B4:.5 A4 | G4:1.5 A4:.5 G4 | E4:3 | A4:2 A4 | C5:1.5 B4:.5 A4 | G4:1.5 A4:.5 G4 | E4:3 | D5:2 D5 | F5:1.5 D5:.5 B4 | C5:3 | E5:3 | C5 G4 E4 | G4:1.5 F4:.5 D4 | C4:3 | -:3'
SN_A = 'C C C C G7 G7 C C F F C C F F C C G7 G7 C Am C G7 C C'


def jingle():
    p = Pista(196, 132 + 64)
    trineo(p, 0, 196)                                   # 1 compás de cascabeles, verso, coro y coro con todo
    acordes(p, 'G ' + JB_VERSO_A.replace(' ', ' ') + ' ' + JB_CORO_A + ' ' + JB_CORO_A, mano=.035)
    b = p.linea(JB_VERSO, pulso, .20, 4); p.linea(JB_VERSO, campana, .16, 4, 12, .4)
    b2 = p.linea(JB_CORO, campana, .42, b, 12, .4); p.linea(JB_CORO, pulso, .10, b)
    p.linea(JB_CORO, campana, .40, b2, 12, .4); p.linea(JB_CORO, pulso, .17, b2); p.linea(JB_CORO, metal, .07, b2, -12, .3)
    return p


def wish():
    p = Pista(168, 3 * 33)
    acordes(p, ' '.join(['G', WW_A, WW_RA, WW_A, WW_A]), compas=3, mano=.05)
    trineo(p, 0, 99, 3, .08, .28, .06)
    p.linea('D4', campana, .3, 2, 12)
    for i, (inst, v, otro, vo) in enumerate([(pulso, .20, campana, .2), (campana, .42, cuerdas, .10), (pulso, .20, campana, .32), (campana, .42, metal, .09)]):
        mel = WW_R if i == 1 else WW + (' G4:2 G4' if i == 0 else ' G4:2 D4' if i == 2 else ' G4:3')
        b = 3 + 24 * i
        p.linea(mel, inst, v, b, 12 if inst is campana else 0, .35); p.linea(mel, otro, vo, b, 12 if otro is campana else -12 if otro is metal else 0, .35)
    return p


def deck():
    p = Pista(176, 4 * 33); una = DH1 + DH1 + DH2 + DH3; ac = DH1A + DH1A + DH2A + DH3A
    acordes(p, 'G:4 ' + ac + ' ' + ac, mano=.035); trineo(p, 0, 132)
    b = p.linea(una, pulso, .20, 4); p.linea(una, campana, .18, 4, 12, .35)
    p.linea(una, campana, .44, b, 12, .35); p.linea(una, pulso, .13, b); p.linea(una, metal, .07, b, -12, .3)
    return p


def noche():
    p = Pista(96, 3 * 26); acordes(p, 'C ' + SN_A + ' C', vp=.13, vb=.30, compas=3, mano=.05)
    trineo(p, 0, 78, 3, .035, 0, 0, False)
    p.linea(SN, campana, .46, 3, 12, .6); p.linea(SN, cuerdas, .20, 3, 0, .6, 1.0)
    return p


def krampus():
    p = Pista(176, 3 * 48); M = 'Bb4 A4:.5 Bb4:.5 G4 '; A = 'D5 C5:.5 D5:.5 Bb4 '
    p.linea(M * 16, campana, .36, 0, 12, .5); p.linea(M * 12, pulso, .11, 12)
    p.linea(A * 8, campana, .34, 48, 12, .5); p.linea(A * 8, pulso, .13, 48); p.linea(M * 8, campana, .16, 48, 0, .4)
    p.linea('D4:.5 E4:.5 F#4:.5 G4:.5 A4:.5 Bb4:.5 C5:.5 Bb4:.5 A4:.5 G4:.5 F#4:.5 E4:.5 ' * 2, pulso, .20, 72); p.linea('D4:.5 E4:.5 F#4:.5 G4:.5 A4:.5 Bb4:.5 C5:.5 Bb4:.5 A4:.5 G4:.5 F#4:.5 E4:.5 ' * 2, campana, .25, 72, 12, .4)
    p.linea('D4:.5 E4:.5 F#4:.5 G4:.5 A4:.5 Bb4:.5 | C5:.5 D5:.5 D#5:.5 D5:.5 C5:.5 A4:.5 |' * 2, pulso, .2, 84); p.linea('D5:3 D5:3 D5:3 D5:3', tubular, .3, 84, 0, .5)
    p.linea(M * 16, campana, .38, 96, 12, .5); p.linea(M * 16, pulso, .15, 96)
    for i, n in enumerate('G4 F4 D#4 D4 G4 F4 D#4 D4'.split()): p.linea(n + ':6', tubular, .26, 96 + 6 * i, 0, .5); p.linea(n + ':6', metal, .16, 96 + 6 * i, -12, .35)
    for i, n in enumerate('G4 F4 D#4 D4'.split()): p.linea(n + ':3', cuerdas, .20, 12 + 3 * i, 0, .5); p.linea(n + ':3', metal, .13, 24 + 3 * i, -12, .35); p.linea(n + ':3', metal, .14, 36 + 3 * i, -12, .35)
    acordes(p, 'Gm Gm Gm Gm Gm F Eb D Gm F Eb D7 Gm F Eb D7 Gm Bb Eb D7 Gm Bb Cm D7 D7 D7 D7 D7 D7 D7 D7 D7 Gm Gm F F Eb Eb D D7 Gm Gm F F Eb Eb D7 D7', vp=.12, vb=.40, compas=3)
    for b in range(12, 144):
        k = b % 3; fuerte = b >= 48
        if k == 0: p.pon(bombo(.62 if fuerte else .45, 130, 42, 6), b, .18)
        elif fuerte: p.pon(bombo(.26, 150, 62, 11), b, .15); p.pon(escobilla(.13), b, .2)
        if fuerte and k == 2: p.pon(bombo(.22, 150, 62, 12), b + .5, .15)
        p.pon(cascabel(.07), b, .25)
    return p


CANCIONES = dict(jingle=jingle, wish=wish, deck=deck, noche=noche, krampus=krampus)


def hacer(k):
    p = CANCIONES[k](); x = p.sale(); n = p.n
    if k == 'krampus': y = x[:n].copy(); y[:len(x) - n] += x[n:]     # bucle exacto: la cola entra al principio
    else: y = x[:n + int(1.6 * SR)].copy(); f = int(1.2 * SR); y[-f:] *= np.linspace(1, 0, f) ** 2
    y = np.tanh(1.25 * y / np.percentile(np.abs(y), 99.7) * .62); y *= .84 / np.abs(y).max()
    tmp = os.path.join(os.environ.get('TMPDIR', '/tmp'), f'nav_{k}.wav')
    with wave.open(tmp, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype('<i2').tobytes())
    out = os.path.join(R, 'assets', 'music', f'navidad_{k}.mp3')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-af', 'loudnorm=I=-18:TP=-2', '-ar', str(SR), '-ac', '1', '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', '56k', out], check=True); os.remove(tmp)
    return round(len(y) / SR, 1), os.path.getsize(out)


if __name__ == '__main__':
    for k in (sys.argv[1:] or CANCIONES): print(k, hacer(k))
    d = {k: 'data:audio/mpeg;base64,' + base64.b64encode(open(os.path.join(R, 'assets', 'music', f'navidad_{k}.mp3'), 'rb').read()).decode() for k in CANCIONES}
    open(os.path.join(R, 'src', '6zzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_v842a_musica_data.js'), 'w').write('// Generado por tools/dev/musica_navidad.py (villancicos de dominio público, sintetizados por nosotros). No editar a mano.\nconst MUSICA_NAVIDAD = ' + json.dumps(d) + ';\n')
    print('datos', sum(map(len, d.values())))
