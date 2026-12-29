"""8.76: hornea las salas del Video Club y del Museo (solo APK). python3 tools/art/bellwood/hornear_club876.py [carpeta de revisión [solo]] → src/…_v876a_club_data.js"""
import sys, os, json; from hornear import *
from concurrent.futures import ThreadPoolExecutor
SAL = os.path.join(R, 'src', '6zzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_v876a_club_data.js')
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg = b.new_page(); pg.on('pageerror', lambda e: print('ERROR', e)); pg.set_content('<body>')
    pg.add_script_tag(content='\n'.join(open(os.path.join(A, f)).read() for f in ('dibujo.js', 'lugares.js', 'castillo.js', 'laboratorio.js', 'misiones.js', 'pruebas.js', 'cloaca.js', 'club876.js')))
    S = {}; SOL = {}
    for k in pg.evaluate("() => Object.keys(C8_SALAS)"): S[k] = png(pg.evaluate("k => { BW.hal = null; const s = C8_SALAS[k]; return lbLienzo(s.W, s.H, () => s.f()); }", k)); SOL[k] = pg.evaluate("k => C8_SALAS[k].sol.map(q => q.map(Math.round))", k)
    TA = pg.evaluate("C8_TAPA"); b.close()
if len(sys.argv) > 1:
    for k, im in S.items(): im.convert('RGB').save(f'{sys.argv[1]}/c8_{k}.png')
if len(sys.argv) < 3:
    with ThreadPoolExecutor(4) as T: W = dict(zip(S, T.map(lambda im: webp(paleta(im)), S.values())))
    o = "// Hecho por tools/art/bellwood/hornear_club876.py: no editar a mano. Video Club y Museo de Bellwood por dentro (8.76, solo APK).\n"
    o += ''.join(f"BW_SRC.i.c8_{k} = {json.dumps([W[k], *S[k].size])};\n" for k in S) + "const C8_SOL = " + json.dumps(SOL, separators=(',', ':')) + ", C8_TAPA = " + json.dumps(TA) + ";\n"
    open(SAL, 'w').write(o); print('KB', len(o) // 1024, {k: len(W[k]) // 1024 for k in W})
