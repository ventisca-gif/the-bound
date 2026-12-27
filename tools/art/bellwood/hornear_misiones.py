"""Hornea la gran pirámide y el castillo de la tormenta (8.54, solo APK): edificios y ocho salas.
python3 tools/art/bellwood/hornear_misiones.py [carpeta de revisión] → src/…_v855a_misiones_data.js"""
import sys, os, json; from hornear import *
from concurrent.futures import ThreadPoolExecutor
SAL = os.path.join(R, 'src', '6zzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_v855a_misiones_data.js')
if __name__ == '__main__':
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg = b.new_page(); pg.on('pageerror', lambda e: print('ERROR', e)); pg.set_content('<body>')
        pg.add_script_tag(content='\n'.join(open(os.path.join(A, f)).read() for f in ('dibujo.js', 'lugares.js', 'castillo.js', 'laboratorio.js', 'misiones.js')))
        K = pg.evaluate("() => Object.keys(MI_SALAS)"); S = {}; SOL = {}
        for k in K: S[k] = png(pg.evaluate("k => { BW.hal = null; const s = MI_SALAS[k]; return lbLienzo(s.W, s.H, () => s.f()); }", k)); SOL[k] = pg.evaluate("k => MI_SALAS[k].sol.map(q => q.map(Math.round))", k)
        EX = {'pir': png(pg.evaluate("() => lbLienzo(776, 412, () => piramideFuera())")), 'cas': png(pg.evaluate("() => lbLienzo(610, 470, () => { BW.luz = []; castilloTormenta(); })")), 'casl': png(pg.evaluate("() => lbLienzo(610, 470, () => { BW.luz.forEach(f => f()); })"))}
        LAB = pg.evaluate("() => ({ ...MI_LAB, L: miLab().map(q => q.join('')) })"); AG = pg.evaluate("() => MI_AGUA"); b.close()
    if len(sys.argv) > 1:
        for k, im in {**S, **EX}.items(): im.save(f'{sys.argv[1]}/mi_{k}.png')
    if len(sys.argv) < 3:
        with ThreadPoolExecutor(4) as T: W = dict(zip([*S, *EX], T.map(lambda im: webp(paleta(im)), [*S.values(), *EX.values()])))
        o = "// Hecho por tools/art/bellwood/hornear_misiones.py: no editar a mano. Gran pirámide y castillo de la tormenta (8.54, solo APK).\n"
        o += ''.join(f"BW_SRC.i.mi_{k} = {json.dumps([W[k], *S[k].size])};\n" for k in S) + "const MI_SRC = " + json.dumps({k: [W[k], *EX[k].size] for k in EX}) + ";\nconst MI_SOL = " + json.dumps(SOL, separators=(',', ':')) + ", MI_LAB = " + json.dumps(LAB, separators=(',', ':')) + ", MI_AGUA = " + json.dumps(AG) + ";\n"
        open(SAL, 'w').write(o); print('KB', len(o) // 1024, {k: len(W[k]) // 1024 for k in W})
