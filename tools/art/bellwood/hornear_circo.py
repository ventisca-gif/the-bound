"""Hornea la pista del circo (8.50, solo APK) en una imagen. python3 tools/art/bellwood/hornear_circo.py [carpeta de revisión] → src/…_v850a_circo_data.js"""
import sys, os, json; from hornear import *
SAL = os.path.join(R, 'src', '6zzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_v850a_circo_data.js')
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg = b.new_page(); pg.on('pageerror', lambda e: print('ERROR', e)); pg.set_content('<body>')
    pg.add_script_tag(content='\n'.join(open(os.path.join(A, f)).read() for f in ('dibujo.js', 'lugares.js', 'laboratorio.js', 'circo.js')))
    F = png(pg.evaluate("() => lbLienzo(CIS.W, CIS.H, circoDentro)")); b.close()
if len(sys.argv) > 1: F.save(sys.argv[1] + '/circo_f.png')
open(SAL, 'w').write("// Hecho por tools/art/bellwood/hornear_circo.py: no editar a mano. Pista del circo (8.50, solo APK).\nBW_SRC.i.circo = " + json.dumps([webp(paleta(F)), *F.size]) + ";\n")
print('KB', os.path.getsize(SAL) // 1024)
