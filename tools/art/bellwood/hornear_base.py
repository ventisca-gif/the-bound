"""8.72: hornea la base de Max (solo APK). python3 tools/art/bellwood/hornear_base.py [revisión.png] → src/…_v872a_base_data.js"""
import sys, os, json; from hornear import *
SAL = os.path.join(R, 'src', '6zzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_v872a_base_data.js')
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg = b.new_page(); er = []; pg.on('pageerror', lambda e: er.append(str(e))); pg.set_content('<body>')
    pg.add_script_tag(content='\n'.join(open(os.path.join(A, f)).read() for f in ('dibujo.js', 'lugares.js', 'castillo.js', 'laboratorio.js', 'misiones.js', 'pruebas.js', 'base872.js')))
    im = png(pg.evaluate("() => { BW.hal = null; return lbLienzo(MB.W, MB.H, () => MB_SALA.f()); }")); sol = pg.evaluate("MB_SALA.sol.map(q => q.map(Math.round))"); b.close(); print(er)
if len(sys.argv) > 1: im.convert('RGB').save(sys.argv[1])
o = "// Hecho por tools/art/bellwood/hornear_base.py: no editar a mano. Base secreta de Max (8.72, solo APK).\n" + f"BW_SRC.i.sn_base = {json.dumps([webp(paleta(im)), *im.size])};\nconst SN_SOL = {json.dumps(sol, separators=(',', ':'))};\n"
open(SAL, 'w').write(o); print('KB', len(o) // 1024)
