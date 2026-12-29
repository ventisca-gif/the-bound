"""Hornea las alcantarillas, la nave y los objetos de la ciudad viva (8.69, solo APK).
python3 tools/art/bellwood/hornear_cloaca.py [carpeta de revisión] → src/…_v869a_ciudad_data.js"""
import sys, os, json; from hornear import *
from concurrent.futures import ThreadPoolExecutor
SAL = os.path.join(R, 'src', '6zzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_v869a_ciudad_data.js'); N = os.path.join(A, '..', 'nucleos')
OBJ = open(os.path.join(A, 'objetos869.js')).read()
if __name__ == '__main__':
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg = b.new_page(); er = []; pg.on('pageerror', lambda e: er.append(str(e))); pg.set_content('<body>')
        pg.add_script_tag(content='\n'.join(open(os.path.join(A, f)).read() for f in ('dibujo.js', 'lugares.js', 'castillo.js', 'laboratorio.js', 'misiones.js', 'pruebas.js', 'cloaca.js')))
        S = {'clo': png(pg.evaluate("() => lbLienzo(CL_W * 32, CL_H * 32, clPinta)"))}; SOL = {'clo': pg.evaluate("CL_SOL()")}
        for k in ('nav', 'navf'): S[k] = png(pg.evaluate("k => { BW.hal = null; const s = NV_SALAS[k]; return lbLienzo(s.W, s.H, () => s.f()); }", k)); SOL[k] = pg.evaluate("k => NV_SALAS[k].sol.map(q => q.map(Math.round))", k)
        F = png(pg.evaluate("() => lbLienzo(640, 400, nvFuera)")); M = pg.evaluate('CL_M')
        pg = b.new_page(); pg.on('pageerror', lambda e: er.append(str(e))); pg.set_content('<body>')
        pg.add_script_tag(content='\n'.join(open(os.path.join(N, f)).read() for f in ('../coloso/dibujo.js', 'dibujo.js', 'efectos.js', 'formas2.js', 'formas3.js', 'formas4.js', 'formas5.js', 'formas6.js', 'iconos.js', 'formas7.js', 'formas8.js', 'bellwood.js', 'ojon.js', 'noctorius.js', 'tragon_duplo.js')))
        O, X, Y = pg.evaluate(OBJ); b.close(); print(er)
    I = {k: png(v) for k, v in O.items()}; D = {}; C = {}
    for k, im in I.items(): q = im.getbbox(); C[k] = im.crop(q); D[k] = [q[0] - X, q[1] - Y]
    H, P = Image.new('RGBA', (1024, 2048)), {}; x = y = al = 0
    for k in sorted(C, key=lambda k: -C[k].height):
        c = C[k]
        if x + c.width > 1024: x, y, al = 0, y + al + 1, 0
        H.paste(c, (x, y)); P[k] = [x, y, c.width, c.height, *D[k]]; x += c.width + 1; al = max(al, c.height)
    H = H.crop((0, 0, 1024, y + al)); T = {**S, 'fuera': F, 'obj': H}
    if len(sys.argv) > 1:
        for k, im in T.items(): o = Image.new('RGBA', im.size, (150, 150, 140, 255)); o.alpha_composite(im); o.save(f'{sys.argv[1]}/cl_{k}.png')
    with ThreadPoolExecutor(4) as E: W = dict(zip(T, E.map(lambda im: webp(paleta(im)), T.values())))
    o = "// Hecho por tools/art/bellwood/hornear_cloaca.py: no editar a mano. Alcantarillas, nave estrellada y objetos de la ciudad viva (8.69, solo APK).\n"
    o += ''.join(f"BW_SRC.i.cv_{k} = {json.dumps([W[k], *S[k].size])};\n" for k in S) + "const CV_NAVE = " + json.dumps([W['fuera'], *F.size]) + ", CV_OBJ = " + json.dumps({'src': W['obj'], 'f': P}, separators=(',', ':')) + ", CV_SOL = " + json.dumps(SOL, separators=(',', ':')) + ";\n"
    open(SAL, 'w').write(o); print('KB', len(o) // 1024, {k: len(W[k]) // 1024 for k in W}); print('\n'.join(M))
