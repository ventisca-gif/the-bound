"""8.79: hornea el STAR ARCADE de Bellwood (solo APK). python3 tools/art/bellwood/hornear_arcade879.py [carpeta de revisión [solo]] → src/…_v879a_arcade_data.js"""
import sys, os, json; from hornear import *
SAL = os.path.join(R, 'src', '6zzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_v879a_arcade_data.js')
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg = b.new_page(); pg.on('pageerror', lambda e: print('ERROR', e)); pg.set_content('<body>')
    pg.add_script_tag(content='\n'.join(open(os.path.join(A, f)).read() for f in ('dibujo.js', 'lugares.js', 'castillo.js', 'laboratorio.js', 'misiones.js', 'pruebas.js', 'cloaca.js', 'club876.js', 'arcade879.js')))
    im = png(pg.evaluate("() => { BW.hal = null; return lbLienzo(S9.W, S9.H, () => S9.f()); }")); sol = pg.evaluate("S9.sol.map(q => q.map(Math.round))"); b.close()
if len(sys.argv) > 1: im.convert('RGB').save(f'{sys.argv[1]}/s9.png')
if len(sys.argv) < 3:
    w = webp(paleta(im)); o = "// Hecho por tools/art/bellwood/hornear_arcade879.py: no editar a mano. STAR ARCADE de Bellwood por dentro (8.79, solo APK).\n" + f"BW_SRC.i.s9 = {json.dumps([w, *im.size])};\nconst S9_SOL = {json.dumps(sol, separators=(',', ':'))};\n"
    open(SAL, 'w').write(o); print('KB', len(o) // 1024, sol)
