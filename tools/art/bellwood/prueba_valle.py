"""Vista rápida de los mapas de la 8.53: python3 prueba_valle.py valleMapa|pantanoMapa|marMapa salida.png [factor]"""
import sys, os, json, glob, io, base64; from hornear import *
F = ('dibujo.js', 'lugares.js', 'bosque.js', 'castillo.js', 'desierto.js', 'laboratorio.js', 'circo.js', 'juego.js', 'casas.js', 'interiores.js', 'barrio.js', 'valle.js', 'pantano.js', 'mar.js', 'interiores53.js')
def carga(pg): pg.set_content('<body>'); pg.add_script_tag(content='\n'.join(open(os.path.join(A, f)).read() for f in F if os.path.exists(os.path.join(A, f))))
def ciudad(): s = open(glob.glob(os.path.join(R, 'src', '*_v845a_ciudad_data.js'))[0]).read(); return json.loads(s[s.index('const BW_SRC = ') + 15:].rstrip().rstrip(';'))
def pieza(pg, n): return pg.evaluate("n => { const g = VPR[n]; globalThis.__f = (x, y, ...a) => g[0](x, y, ...a); return bjPieza({ n: '__f', a: g[1], z: 1 }); }", n)
def junta(im, M, CI, P):
    HD = Image.open(io.BytesIO(base64.b64decode(CI['hd'].split(',')[1]))).convert('RGBA'); T = im.convert('RGB')
    for i, x, y, m in sorted(M['piezas'], key=lambda q: q[2]):
        if isinstance(i, str): q = P[i][0]; ox, oy = P[i][1:]
        else: a, c, w, h, ox, oy = CI['p'][i][1]; q = HD.crop((a, c, a + w, c + h))
        if m < 0: q = q.transpose(Image.Transpose.FLIP_LEFT_RIGHT); ox = -ox - q.width
        T.paste(q, (x + ox, y + oy), q)
    return T
if __name__ == '__main__':
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg = b.new_page(); pg.on('pageerror', lambda e: print('ERROR', e)); carga(pg)
        M = pg.evaluate("f => { const m = window.MM = globalThis[f](); return { piezas: m.piezas, T: m.T, W: m.W, H: m.H, base: m.base }; }", sys.argv[1]) if 0 else pg.evaluate("f => { const m = window.MM = (0, eval)(f)(); return { piezas: m.piezas, T: m.T, W: m.W, H: m.H, base: m.base }; }", sys.argv[1])
        im = png(pg.evaluate("() => MM.suelo.toDataURL('image/png').split(',')[1]")); lz = png(pg.evaluate("() => MM.luz.toDataURL('image/png').split(',')[1]")); P = {}
        for n in {q[0] for q in M['piezas'] if isinstance(q[0], str)}: q = pieza(pg, n)[0]; P[n] = (png(q[0]), q[1], q[2])
        b.close()
    T = junta(im, M, ciudad(), P); T.save(sys.argv[2]); z = float(sys.argv[3]) if len(sys.argv) > 3 else 3; T.resize((int(T.width / z), int(T.height / z)), Image.LANCZOS).save(sys.argv[2][:-4] + '_s.png')
    V = T.copy(); m = Image.new('L', (32, 32), 110); C = {'#': (255, 0, 0), 'w': (0, 0, 255), 's': (255, 160, 0), 'c': (160, 160, 160), 'd': (120, 60, 0)}; [V.paste(Image.new('RGB', (32, 32), C[c]), (i * 32, j * 32), m) for j, f in enumerate(M['T']) for i, c in enumerate(f) if c in C]; [V.paste(Image.new('RGB', (32, 32), (255, 255, 0)), (i * 32, y * 32), m) for a, e, y in M['base'] for i in range(a, e + 1)]; V.resize((T.width // 4, T.height // 4)).save(sys.argv[2][:-4] + '_sol.png')
