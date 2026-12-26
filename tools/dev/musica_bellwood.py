"""Música de Bellwood (8.48, solo APK). Composición propia, sintetizada nota a nota: sin grabaciones ni melodías ajenas.
Uso: python3 tools/dev/musica_bellwood.py   → assets/music/bellwood_*.mp3 y src/…_v848a_musica_bw_data.js"""
import base64, json, os, subprocess, sys, tempfile, wave
from musica_navidad import *
from musica_navidad import filtro as F
import numpy as np
def fin(t, r=.03): return np.minimum(1, np.maximum(0, (t[-1] - t) / r))
def caja(v=1.):
    t = t_(.24); return v * (.75 * F(RNG.standard_normal(len(t)), (1100, 8500), 'band') * np.exp(-t * 17) + .6 * np.sin(2 * np.pi * (185 + 70 * np.exp(-t * 60)) * t) * np.exp(-t * 24))
def hat(v=1., ab=0):
    t = t_(.3 if ab else .07); return v * F(RNG.standard_normal(len(t)), 7500, 'high') * np.exp(-t * (11 if ab else 60)) * fin(t, .01)
def palma(v=1.):
    t = t_(.2); e = sum(np.where(t >= o, np.exp(-np.maximum(0, t - o) * 90), 0) for o in (0, .011, .022)) + .5 * np.exp(-t * 22)
    return v * .5 * F(RNG.standard_normal(len(t)), (900, 4200), 'band') * e
def platillo(v=1.):
    t = t_(1.6); return v * F(RNG.standard_normal(len(t)), 4200, 'high') * np.exp(-t * 3) * fin(t, .2)
def guitarra(ms, d, v=1., mute=0):   # acorde de quinta con distorsión y caja de altavoz
    t = t_(d + .06); x = 0
    for m in ms:
        for c in (-5, 5): x = x + 2 * ((hz(m) * 2 ** (c / 1200) * t + RNG.random()) % 1) - 1
    x = np.tanh(2.6 * F(x * np.exp(-t * (13 if mute else 1.3)), (90, 3800), 'band')); return v * F(x, (100, 3400 if not mute else 1500), 'band') * np.minimum(1, t / .003) * fin(t)
def bajof(m, d, v=1.):   # bajo eléctrico con ataque
    f, t = hz(m), t_(d + .04); x = 2 * ((f * t) % 1) - 1
    x = .8 * F(x, 420, 'low') + .35 * F(x, (420, 1700), 'band') * np.exp(-t * 14) + .5 * np.sin(2 * np.pi * f * t); return v * x * np.exp(-t * 1.5) * np.minimum(1, t / .004) * fin(t)
def solo(m, d, v=1.):   # guitarra/sinte solista
    f, t = hz(m), t_(d + .08); vib = .006 * np.sin(2 * np.pi * 5.6 * t) * np.minimum(1, t / .35); ph = np.cumsum(f * (1 + vib)) / SR
    x = np.tanh(1.7 * F(2 * (ph % 1) - 1 + .5 * np.sign(np.sin(2 * np.pi * ph)), 3200, 'low')); return v * .7 * x * np.minimum(1, t / .008) * fin(t, .07)
def electrico(m, d, v=1.):   # piano eléctrico
    f, t = hz(m), t_(d + .5); x = np.sin(2 * np.pi * f * t + 1.5 * np.exp(-t * 5) * np.sin(2 * np.pi * f * t)) + .13 * np.sin(2 * np.pi * 7 * f * t) * np.exp(-t * 22)
    return v * x * np.exp(-t * 1.7) * (1 + .12 * np.sin(2 * np.pi * 4.5 * t)) * np.minimum(1, t / .005) * fin(t, .3)
def theremin(m, d, v=1.):
    f, t = hz(m), t_(d + .5); g = f * 2 ** (-1.2 * np.exp(-t * 9) / 12); ph = 2 * np.pi * np.cumsum(g * (1 + .011 * np.sin(2 * np.pi * 5.1 * t) * np.minimum(1, t / .5))) / SR
    return v * (np.sin(ph) + .22 * np.sin(2 * ph) + .06 * np.sin(3 * ph)) * np.minimum(1, t / .11) * fin(t, .4)
def pulsito(m, d, v=1.):
    f, t = hz(m), t_(d + .25); return v * F(2 * ((f * t) % 1) - 1, 1500, 'low') * np.exp(-t * 11) * np.minimum(1, t / .003)
def laud(m, d, v=1.):   # cuerda pulsada (Karplus-Strong)
    P0 = SR / hz(m) - .5; n = int(np.ceil(P0)) if P0 > 60 else int(np.ceil(P0 * 4) // 1); esc = (n + .5) / (SR / hz(m)); d0 = d; d = d * esc + .9 * (esc - 1); L = int((d + .9) * SR); y = np.zeros(L + n); y[:n] = F(RNG.standard_normal(n + 200), 5200, 'low')[200:]
    for i in range(n, L + n, n):
        k = min(n, L + n - i); a = y[i - n:i]; b = np.concatenate(([a[-1]], a[:-1])); y[i:i + k] = (.996 * .5 * (a + b))[:k]
    y = np.interp(np.arange(0, L - 1, esc), np.arange(L), y[:L]); L = len(y); t = np.arange(L) / SR; return v * 1.6 * y / (np.abs(y).max() + 1e-9) * fin(t, .2)
def coro(m, d, v=1.):
    f, t = hz(m), t_(d + .5); x = 0
    for c in (-9, 0, 8): x = x + 2 * ((f * 2 ** (c / 1200) * t * 1 + RNG.random()) % 1) - 1
    x = sum(g * F(x, b, 'band') for g, b in ((1, (450, 850)), (.6, (950, 1250)), (.25, (2400, 2900)))); return v * x * np.minimum(1, t / .22) * fin(t, .45)
def timbal(v=1.): return bombo(v, 150, 62, 4.5)
def pat(p, s, f, b0, rev=.1, paso=.25):   # patrón de batería por semicorcheas
    for i, c in enumerate(s.replace(' ', '')):
        if c != '.': p.pon(f(1. if c == 'X' else .6 if c == 'x' else .3), b0 + i * paso, rev)
def saca(p, nombre):
    y = p.sale(); n = p.n; b = y[:n].copy(); c = y[n:]; b[:len(c)] += c[:n]   # bucle exacto: la cola entra al principio
    b = np.tanh(b / np.sqrt((b ** 2).mean()) * .22) / 1.15; w = os.path.join(tempfile.gettempdir(), nombre + '.wav'); o = os.path.join(R, 'assets', 'music', f'bellwood_{nombre}.mp3')
    with wave.open(w, 'wb') as h: h.setnchannels(1); h.setsampwidth(2); h.setframerate(SR); h.writeframes((b * 32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', w, '-af', 'loudnorm=I=-18:TP=-2', '-ar', str(SR), '-ac', '1', '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', '64k', o], check=True); os.remove(w)
    print(nombre, 'bucle %.2f s' % (n / SR), os.path.getsize(o) // 1024, 'KB', flush=True)

def dia():   # Mi menor, 138: rock-funk de serie de acción
    p = Pista(138, 96)
    R = {'E': 40, 'G': 43, 'A': 45, 'C': 48, 'D': 50, 'B': 47}
    for c, a in enumerate(('E E G A  E E C D  C D E E ' * 2).split()):
        b = c * 4; vuelta, c = c // 12, c % 12; r = R[a]; r = r - 12 if r > 47 else r
        if c < 8:
            for o, d, m in ((0, .5, 0), (.75, .2, 1), (1, .2, 1), (1.5, .45, 0), (2.25, .2, 1), (2.5, .45, 0), (3.25, .2, 1), (3.5, .4, 0)): p.pon(guitarra((r, r + 7, r + 12), d * p.b, .17 if not m else .15, m), b + o, .08)
            for o, d, i in ((0, .5, 0), (.75, .25, 0), (1.5, .4, 12), (2, .25, 0), (2.5, .5, 10), (3.25, .25, 7), (3.5, .4, 10)): p.pon(bajof(r - 12 + i, d * p.b, .27), b + o, .03)
        else:
            p.pon(guitarra((r, r + 7, r + 12), 3.7 * p.b, .19), b, .15)
            for o in np.arange(0, 4, .5): p.pon(bajof(r - 12, .42 * p.b, .27), b + o, .03)
        pat(p, 'X..x ..X. x.X. ....' if c % 2 == 0 else 'X..x ..X. ..Xx ....', lambda v: bombo(.46 * v), b, .04)
        pat(p, '.... X..- .... X...'.replace('-', 'o') if c % 4 != 3 else '.... X... .x.X XxXX', lambda v: caja(.5 * v), b, .16)
        pat(p, 'x.x. x.x. x.x. x.x.', lambda v: hat(.16 * v), b)
        if c % 4 == 0: p.pon(platillo(.13), b, .2)
    p.linea('-:.5 B4:.5 D5:.5 E5:1 D5:.5 B4:.5 A4:.5 | G4:.75 A4:.75 B4:2 -:.5 | -:.5 B4:.5 D5:.5 G5:1 F#5:.5 D5:.5 B4:.5 | C#5:.75 D5:.75 E5:2.5', solo, .25, 0, 0, .28)
    p.linea('-:.5 E5:.5 G5:.5 A5:1 G5:.5 E5:.5 D5:.5 | E5:.75 D5:.75 B4:2 -:.5 | C5:.5 E5:.5 G5:1 E5:.5 G5:.5 A5:1 | F#5:.75 A5:.75 B5:2.5', solo, .25, 16, 0, .28)
    for v in (0, 48): p.linea('G5:1.5 E5:.5 C5:2 | A5:1.5 F#5:.5 D5:2 | B5:3 A5:.5 G5:.5 | E5:3 -:1', solo, .25, 32 + v, 0, .3)
    p.linea('-:4 | -:2 B4:.5 D5:.5 E5:1 | -:4 | -:2 C#5:.5 E5:.5 C#5:1 | -:4 | -:2 E5:.5 D5:.5 B4:1 | -:2 G4:.5 C5:.5 E5:1 | D5:1 E5:1 F#5:2', metal, .26, 48, 0, .35)
    for b, ch in ((32, 'C4 E4 G4'), (36, 'D4 F#4 A4'), (40, 'E4 G4 B4'), (80, 'C4 E4 G4'), (84, 'D4 F#4 A4'), (88, 'E4 G4 B4')): [p.pon(metal(midi(n), 1.4 * p.b, .09), b, .3) for n in ch.split()]
    saca(p, 'dia')

def noche():   # Re menor 9, 92: sintetizadores y neones
    p = Pista(92, 48); Q = [('D2', 'F3 A3 C4 E4'), ('A#1', 'F3 A3 C4 D4'), ('G1', 'F3 A#3 D4 A4'), ('A1', 'G3 C4 E4 A4')] * 2 + [('G1', 'F3 A#3 D4 A4'), ('C2', 'E3 G3 B3 D4'), ('F1', 'E3 A3 C4 G4'), ('A1', 'G3 C#4 E4 A4')]
    for c, (r, ch) in enumerate(Q):
        b = c * 4; ns = [midi(x.replace('A#', 'Bb')) for x in ch.split()]; r = midi(r.replace('A#', 'Bb'))
        for n in ns: p.pon(cuerdas(n, 3.95 * p.b, .085, 1300), b, .5)
        for o in (0, 1.5): [p.pon(electrico(n + 0, 1.2 * p.b, .06), b + o, .35) for n in ns]
        for i in range(16):
            if i % 8 != 7: p.pon(pulsito([ns[0], ns[2], ns[1], ns[3]][i % 4] + 12, .2, .075 if i % 4 else .11), b + i * .25, .4)
        for o, d, i in ((0, 1.2, 0), (1.5, .4, 0), (2.5, .7, 7), (3.5, .4, 12)): p.pon(bajof(r + (12 if r < 31 else 0), d * p.b, .36) if i == 0 else bajof(r + (12 if r < 31 else 0) + i - (12 if i == 12 else 0), d * p.b, .3), b + o, .04)
        pat(p, 'X... .... x.X. ....', lambda v: bombo(.55 * v, 110, 46), b, .05); pat(p, '.... X... .... X...', lambda v: palma(.5 * v), b, .45); pat(p, '..x. ..x. ..x. ..xo', lambda v: hat(.13 * v), b, .15)
    p.linea('-:1 A4:1 C5:.5 E5:1.5 | D5:2.5 C5:.5 A4:1 | -:1 G4:1 A4:.5 D5:1.5 | C5:3 -:1 | -:1 A4:1 C5:.5 E5:1.5 | F5:2 E5:1 C5:1 | D5:1.5 A4:.5 G4:2 | A4:3 -:1 | -:1 D5:1 F5:.5 G5:1.5 | E5:2.5 D5:.5 B4:1 | C5:1.5 A4:.5 G4:2 | C#5:2 E5:1 -:1', electrico, .2, 0, 0, .5)
    saca(p, 'noche')

def bosque():   # Fa# menor frigio, 76: ciencia ficción
    p = Pista(76, 40); Q = ['F#2 C#4 F#4 A4', 'G2 B3 D4 F#4', 'F#2 C#4 E4 A4', 'D2 A3 D4 F#4', 'B1 B3 D4 F#4', 'G2 B3 D4 F#4', 'E2 B3 E4 G4', 'C#2 B3 D4 G4', 'F#2 C#4 F#4 A4', 'F#2 C#4 F#4 A4']
    for c, ch in enumerate(Q):
        b = c * 4; ns = [midi(x) for x in ch.split()]
        for n in ns[1:]: p.pon(cuerdas(n, 4 * p.b, .10, 1100), b, .7); p.pon(coro(n, 4 * p.b, .10), b, .7)
        p.pon(cuerdas(ns[0] + 12 if ns[0] < 36 else ns[0], 4 * p.b, .26, 500), b, .2); p.pon(bajo(ns[0], 3.6 * p.b, .26), b, .1)
        for i, k in enumerate((1, 3, 2, 3, 1, 2, 3, 2)): p.pon(campana(ns[k] + 12, .3, .085 if i else .12), b + i * .5, .6)
        for o in (0, .6): p.pon(bombo(.4 if o == 0 else .22, 80, 40, 11), b + o, .15)
        for i in range(3): p.pon(pulsito(ns[1 + (i + c) % 3] + 24, .1, .035), b + 2.75 + i * .25, .9)
    p.linea('-:4 | -:1 D5:1 C#5:2 | A4:3 G4:1 | F#4:3 -:1 | -:1 D5:1 F#5:2 | G5:1.5 F#5:.5 D5:2 | E5:2 G5:2 | F5:1 D5:1 C#5:2 | F#4:4 | -:4', theremin, .15, 0, 0, .7)
    saca(p, 'bosque')

def castillo():   # Re menor, 112: medieval y tenso
    p = Pista(112, 48); Q = 'Dm Dm C Dm  Dm F C Dm  Bb C Dm A'.split(); T = {'Dm': 'D2 A2 D3 F3 A3', 'C': 'C2 G2 C3 E3 G3', 'F': 'F2 C3 F3 A3 C4', 'Bb': 'Bb1 F2 Bb2 D3 F3', 'A': 'A1 E2 A2 C#3 E3'}
    for c, a in enumerate(Q):
        b = c * 4; ns = [midi(x) for x in T[a].split()]
        for i, k in enumerate((0, 2, 3, 2, 4, 3, 2, 3)): p.pon(laud(ns[k] + 12, .4, .17 if i % 4 else .24), b + i * .5, .3)
        p.pon(cuerdas(ns[0] + 12, 3.95 * p.b, .3, 600), b, .25)
        for n in ns[2:]: p.pon(coro(n + 12, 3.9 * p.b, .15 if c >= 4 else .08), b, .6)
        pat(p, 'X... ..x. X... x.x.', lambda v: timbal(.5 * v), b, .35)
        if c >= 4: pat(p, 'x.oo x.oo x.oo xoxo', lambda v: caja(.15 * v), b, .3)
        if c >= 8: [p.pon(metal(n, 3.6 * p.b, .16), b, .4) for n in ns[1:3]]
        if c % 4 == 0: p.pon(tubular(62, 2, .16), b, .6)
    p.linea('D5:1.5 E5:.5 F5:1 E5:1 | D5:1 C5:1 A4:2 | C5:1.5 D5:.5 E5:1 C5:1 | D5:3 -:1', laud, .3, 0, 0, .4)
    p.linea('A4:1 D5:1 F5:1.5 E5:.5 | F5:1 G5:1 A5:2 | G5:1.5 F5:.5 E5:1 C5:1 | D5:3 -:1', pulso, .2, 16, 0, .4)
    p.linea('Bb4:1.5 D5:.5 F5:2 | G5:1.5 F5:.5 E5:2 | F5:1 E5:.5 F5:.5 A5:2 | C#5:2 E5:2', metal, .32, 32, 0, .45)
    saca(p, 'castillo')
def hacer_bw(k): globals()[k]()
if __name__ == '__main__':
    T = ('dia', 'noche', 'bosque', 'castillo')
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(4) as ex: list(ex.map(hacer_bw, T))
    d = {'bw_' + k: 'data:audio/mpeg;base64,' + base64.b64encode(open(os.path.join(R, 'assets', 'music', f'bellwood_{k}.mp3'), 'rb').read()).decode() for k in T}
    open(os.path.join(R, 'src', '6zzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_v848a_musica_bw_data.js'), 'w').write('// Generado por tools/dev/musica_bellwood.py (melodías propias, sintetizadas por nosotros). No editar a mano.\nconst MUSICA_BW = ' + json.dumps(d) + ';\n')
