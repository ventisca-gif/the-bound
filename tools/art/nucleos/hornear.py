"""Hornea las cinco formas nuevas del Transmutador (8.44, solo APK) en una hoja webp sin pérdida por forma.
Uso: python3 tools/art/nucleos/hornear.py [forma…]   → src/6zzzzzzzz_transmutador_zz_nucleos_hoja_<forma>.js
NUH_SRC[forma].f[clave] = [x, y, ancho, alto, dx, dy, espejo]: recorte en la hoja y su sitio respecto a los pies, a 2×.
Claves: c_<anim>_<vista>_<n> cuerpo; e0_/e1_… efecto detrás/delante; f_<pieza>_<giro>_<n> pieza suelta del mapa. Vista 0 abajo, 1 izquierda, 2 derecha, 3 arriba."""
import base64, io, json, os, sys
from concurrent.futures import ProcessPoolExecutor
from PIL import Image, ImageOps
from playwright.sync_api import sync_playwright
A = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(A, '..', '..', '..'); W = 2048
J = r"""k => { NU_JUEGO = true; const V = ['down', 'left', 'right', 'up'], O = {}, m = (n, c, ax, ay) => { const w = c.width, h = c.height, D = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data; let a = w, b = h, x1 = -1, y1 = -1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (D[(y * w + x) * 4 + 3]) { a = Math.min(a, x); b = Math.min(b, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } if (x1 < 0) return; const q = document.createElement('canvas'); q.width = x1 - a + 1; q.height = y1 - b + 1; q.getContext('2d').drawImage(c, -a, -b); O[n] = [q.toDataURL('image/png').split(',')[1], a - ax, b - ay]; };
  if (k !== 'gigantes') V.forEach((d, r) => { for (const a of ['idle', 'walk', ...Object.keys(NU_HAB[k])]) for (let f = 0; f < (NU_HAB[k][a] ? NU_N : 8); f++) { (Q => m(`c_${a}_${r}_${f}`, Q, Q.ax ?? CBX, Q.ay ?? CBY))(nuCuadro(k, d, a, f)); if (NU_HAB[k][a] && a !== 'nada') for (const z of [0, 1]) m(`e${z}_${a}_${r}_${f}`, nuEfecto(k, d, a, f, z), NUX, NUY); } });
  for (const K of k === 'gigantes' ? ['coloso', 'astral'] : [k]) for (const t in NU_FX[K]) { const F = NU_FX[K][t]; for (let r = 0; r < F[1]; r++) for (let f = 0; f < F[0]; f++) m(`f_${t}_${r}_${f}`, nuFx(K, t, r, f), F[4], F[5]); }
  if (k === 'gigantes') return [O, Object.fromEntries(['coloso', 'astral'].flatMap(q => ['x1', 'x2', 'x3'].map(n => [q + '_' + n, nuIcono(q, n).toDataURL('image/png').split(',')[1]])))];   // 8.52: piezas de nivel 300 del Coloso y del Titán Astral
  NU_TAM = false; (Q => m('mini', Q, Q.ax ?? CBX, Q.ay ?? CBY))(nuCuadro(k, 'down', 'idle', 0)); NU_TAM = true;   // retrato del dial y del marco: a tamaño grande
  return [O, Object.fromEntries(Object.keys(NU_NOMBRE[k]).map(n => [n, nuIcono(k, n).toDataURL('image/png').split(',')[1]]))]; }"""
def webp(im): b = io.BytesIO(); im.save(b, 'WEBP', lossless=True, quality=100, method=6); return base64.b64encode(b.getvalue()).decode()
png = lambda s: Image.open(io.BytesIO(base64.b64decode(s))).convert('RGBA')
ASTRAL = ['pisoton', 'corona', 'estrellas', 'novaastral']   # el Titán Astral solo lleva iconos
def navegador(p):
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg = b.new_page(); er = []; pg.on('pageerror', lambda e: er.append(str(e))); pg.set_content('<body>')
    pg.add_script_tag(content=''.join(open(os.path.join(A, f)).read() + '\n' for f in ('../coloso/dibujo.js', 'dibujo.js', 'efectos.js', 'formas2.js', 'formas3.js', 'formas4.js', 'formas5.js', 'formas6.js', 'iconos.js', 'formas7.js', 'formas8.js', 'bellwood.js', 'ojon.js', 'noctorius.js', 'tragon_duplo.js', 'formas9.js', 'formas10.js', 'formas11.js', 'formas12.js', 'formas13.js', 'formas14.js', 'formas15.js', 'formas16.js', 'formas17.js', 'formas20.js', 'formas21.js', 'formas22.js', 'formas23.js', 'formas24.js', 'formas25.js'))); return b, pg, er
def forma(k):
    U = 'data:image/webp;base64,'; o = os.path.join(R, 'src', f'6zzzzzzzz_transmutador_zz_nucleos_hoja_{k}.js'); C = f'// Hecho por tools/art/nucleos/hornear.py: no editar a mano. {k.capitalize()} del Transmutador (solo APK).\n(globalThis.NUH_SRC ||= {{}}).{k} = '
    if k == 'astral':
        with sync_playwright() as p: b, pg, er = navegador(p); ic = pg.evaluate("L => L.map(n => nuIcono('astral', n).toDataURL('image/png').split(',')[1])", ASTRAL); b.close()
        open(o, 'w').write(C + '{ ic: ' + json.dumps({n: U + webp(png(i)) for n, i in zip(ASTRAL, ic)}) + ' };\n'); return f'astral: 4 iconos {er}'
    with sync_playwright() as p: b, pg, er = navegador(p); O, ic = pg.evaluate(J, k); b.close()
    im = {n: png(v[0]) for n, v in O.items()}; mini = im.pop('mini', Image.new('RGBA', (1, 1))); F, sitio, x, y, alto = {}, {}, 0, 0, 0
    for n in sorted(im, key=lambda n: (-im[n].height, n)):
        q = im[n]; h = (q.size, q.tobytes()); esp = (q.size, ImageOps.mirror(q).tobytes())
        if h not in sitio and esp in sitio: F[n] = [*sitio[esp], q.width, q.height, O[n][1], O[n][2], 1]; continue
        if h not in sitio:
            if x + q.width > W: x, y, alto = 0, y + alto + 1, 0
            sitio[h] = (x, y); x += q.width + 1; alto = max(alto, q.height)
        F[n] = [*sitio[h], q.width, q.height, O[n][1], O[n][2]]
    H = Image.new('RGBA', (W, y + alto)); [H.paste(im[n], F[n][:2]) for n in im if len(F[n]) == 6]
    a = H.getchannel('A'); op = [c for c in getattr(H, 'get_flattened_data', H.getdata)() if c[3]]; tira = Image.new('RGB', (len(op) // 512 + 1, 512), (18, 10, 18)); tira.putdata([c[:3] for c in op]); pal = tira.quantize(150, method=Image.Quantize.FASTOCTREE, dither=0)
    H = H.convert('RGB').quantize(palette=pal, dither=0).convert('RGBA'); H.putalpha(a); H.paste((0, 0, 0, 0), mask=a.point(lambda v: 0 if v else 255))
    open(o, 'w').write(C + '{ src: "' + U + webp(H) + '", mini: "' + U + webp(mini) + '", ic: ' + json.dumps({n: U + webp(png(i)) for n, i in ic.items()}) + ', f: ' + json.dumps(F, separators=(',', ':')) + ' };\n')
    return f'{k}: {len(F)} cuadros, {len(sitio)} distintos, hoja {H.size}, {os.path.getsize(o) // 1024} KB {er}'
if __name__ == '__main__':
    with ProcessPoolExecutor(4) as ex:
        for r in ex.map(forma, sys.argv[1:] or ['ascua', 'prisma', 'cefiro', 'insecto', 'pequena', 'astral', 'rastreador', 'abisal', 'bolido', 'zarzal', 'lobezno', 'circuito', 'espectro', 'momia', 'franken', 'vigia', 'noctorius', 'tragon', 'duplo', 'volcan', 'ciclon', 'arrecife', 'aullido', 'grandote', 'fumarola', 'avispon', 'geoda', 'meteoro', 'trifauces', 'zarcofago', 'argos', 'cataclismo', 'zarza', 'coro', 'rastrueno', 'tokmar', 'gigarrex', 'gigarrexm', 'gigarrexg', 'gigarrexfx', 'simiarana', 'cromalux', 'boreal', 'plasmo', 'gigantes']): print(r, flush=True)
