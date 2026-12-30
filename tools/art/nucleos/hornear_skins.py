"""Hornea los trajes de las formas (8.79, solo APK): skins1.js → src/6zzzzzzzz_transmutador_zz_skins_hoja_<forma>_<traje>.js
Uso: python3 tools/art/nucleos/hornear_skins.py [ascua_nocturna …]
Solo lleva el cuerpo (c_…) y el retrato; los efectos y piezas salen de la hoja de la forma. Si el traje tiene `fuego`, lleva también
los efectos y piezas de la forma con el fuego teñido (Ascua Nocturna: violeta)."""
import colorsys, sys
from hornear import *
JS = r"""([s, k, todo]) => { NU_JUEGO = true; NU_SKIN = s; const V = ['down', 'left', 'right', 'up'], O = {}, m = (n, c, ax, ay) => { const w = c.width, h = c.height, D = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data; let a = w, b = h, x1 = -1, y1 = -1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (D[(y * w + x) * 4 + 3]) { a = Math.min(a, x); b = Math.min(b, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } if (x1 < 0) return; const q = document.createElement('canvas'); q.width = x1 - a + 1; q.height = y1 - b + 1; q.getContext('2d').drawImage(c, -a, -b); O[n] = [q.toDataURL('image/png').split(',')[1], a - ax, b - ay, a === 0 || b === 0]; };
  V.forEach((d, r) => { for (const a of ['idle', 'walk', ...Object.keys(NU_HAB[k]).filter(a => !/^tf_/.test(a))]) for (let f = 0; f < (NU_HAB[k][a] ? NU_N : 8); f++) { (Q => m(`c_${a}_${r}_${f}`, Q, Q.ax ?? CBX, Q.ay ?? CBY))(nuCuadro(k, d, a, f)); if (todo && NU_HAB[k][a] && a !== 'nada') for (const z of [0, 1]) m(`e${z}_${a}_${r}_${f}`, nuEfecto(k, d, a, f, z), NUX, NUY); } });
  if (todo) for (const t in NU_FX[k]) { const F = NU_FX[k][t]; for (let r = 0; r < F[1]; r++) for (let f = 0; f < F[0]; f++) m(`f_${t}_${r}_${f}`, nuFx(k, t, r, f), F[4], F[5]); }
  NU_TAM = false; (Q => m('mini', Q, Q.ax ?? CBX, Q.ay ?? CBY))(nuCuadro(k, 'down', 'idle', 0)); return O; }"""
def violeta(im):   # fuego (rojo → amarillo) a noche (añil → lavanda), sin tocar roca ni humo
    d = {}; p = im.load()
    for y in range(im.height):
        for x in range(im.width):
            c = p[x, y]
            if not c[3]: continue
            q = d.get(c)
            if q is None:
                h, s, v = colorsys.rgb_to_hsv(c[0] / 255, c[1] / 255, c[2] / 255); H = h * 360
                if (H < 68 or H > 335) and s > .34 and v > .2:
                    u = max(0, min(1, (H if H < 180 else 0) / 58)); r = colorsys.hsv_to_rgb((266 - u * 26) / 360, s * (.86 - u * .42), min(1, v * (.96 + u * .1))); q = (*[round(i * 255) for i in r], c[3])
                else: q = c
                d[c] = q
            p[x, y] = q
    return im
def skin(s, todo=None):
    U = 'data:image/webp;base64,'; k = s.split('_')[0]; todo = s in ('ascua_nocturna',); o = os.path.join(R, 'src', f'6zzzzzzzz_transmutador_zz_skins_hoja_{s}.js')
    with sync_playwright() as p:
        b, pg, er = navegador(p); [pg.add_script_tag(content=open(os.path.join(A, f)).read()) for f in ('formas15.js', 'skins1.js')]; O = pg.evaluate(JS, [s, k, todo]); b.close()
    corta = [n for n, v in O.items() if v[3] and n[0] == 'c']; im = {n: png(v[0]) for n, v in O.items()}; im = {n: violeta(q) if n[0] in 'ef' else q for n, q in im.items()}; mini = im.pop('mini'); F, sitio, x, y, alto = {}, {}, 0, 0, 0
    for n in sorted(im, key=lambda n: (-im[n].height, n)):
        q = im[n]; h = (q.size, q.tobytes()); esp = (q.size, ImageOps.mirror(q).tobytes())
        if h not in sitio and esp in sitio: F[n] = [*sitio[esp], q.width, q.height, O[n][1], O[n][2], 1]; continue
        if h not in sitio:
            if x + q.width > W: x, y, alto = 0, y + alto + 1, 0
            sitio[h] = (x, y); x += q.width + 1; alto = max(alto, q.height)
        F[n] = [*sitio[h], q.width, q.height, O[n][1], O[n][2]]
    H = Image.new('RGBA', (W, y + alto)); [H.paste(im[n], F[n][:2]) for n in im if len(F[n]) == 6]
    a = H.getchannel('A'); op = [c for c in getattr(H, 'get_flattened_data', H.getdata)() if c[3]]; tira = Image.new('RGB', (len(op) // 512 + 1, 512), (18, 10, 18)); tira.putdata([c[:3] for c in op]); pal = tira.quantize(180, method=Image.Quantize.FASTOCTREE, dither=0)
    H = H.convert('RGB').quantize(palette=pal, dither=0).convert('RGBA'); H.putalpha(a); H.paste((0, 0, 0, 0), mask=a.point(lambda v: 0 if v else 255))
    if os.environ.get('VER'): H.save(os.path.join(os.environ['VER'], s + '.png'))
    open(o, 'w').write(f'// Hecho por tools/art/nucleos/hornear_skins.py: no editar a mano. Traje «{s}» del Transmutador (solo APK).\n(globalThis.TMS_SRC ||= {{}}).{s} = {{ src: "' + U + webp(H) + '", mini: "' + U + webp(mini) + '", f: ' + json.dumps(F, separators=(',', ':')) + ' };\n')
    return f'{s}: {len(F)} cuadros, {len(sitio)} distintos, hoja {H.size}, {os.path.getsize(o) // 1024} KB, cortados {corta[:6]} {er}'
if __name__ == '__main__':
    with ProcessPoolExecutor(4) as ex:
        for r in ex.map(skin, sys.argv[1:] or ['ascua_nocturna', 'lobezno_ronin', 'tragon_chef', 'duplo_arlequin']): print(r, flush=True)
