"""Hornea la trastienda del circo (8.83, solo APK) con los retratos de los cuatro artistas. python3 tools/art/bellwood/hornear_circo2.py [carpeta de revisión] → src/…_v883a_circo2_data.js"""
import sys, os, json; from hornear import *; N = os.path.join(R, 'tools/art/nucleos'); sys.path.append(N)
import importlib.util as iu; sp = iu.spec_from_file_location('nh', N + '/hornear.py'); nh = iu.module_from_spec(sp); sp.loader.exec_module(nh); from PIL import Image
SAL = os.path.join(R, 'src', '6zzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_v883a_circo2_data.js'); J = [open(os.path.join(A, f)).read() for f in ('dibujo.js', 'lugares.js', 'laboratorio.js', 'circo.js', 'circo2.js')]
with sync_playwright() as p:
    b, pg, er = nh.navegador(p); [pg.add_script_tag(content=open(N + '/' + q).read()) for q in ('enemigos1.js', 'enemigos2.js')]; pg.evaluate('E2_FX = false')
    C = [nh.png(pg.evaluate("k => e2Cuadro(k, 'idle', 0, 1.5).toDataURL('image/png').split(',')[1]", k)) for k in ('mantis', 'melena', 'acido', 'bruto')]; b.close()
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg = b.new_page(); pg.on('pageerror', lambda e: print('ERROR', e)); pg.set_content('<body>'); pg.add_script_tag(content='\n'.join(J))
    F = png(pg.evaluate("() => lbLienzo(CIS.W, CIS.H, circoTrasera)")).convert('RGBA'); T = png(pg.evaluate("() => lbLienzo(CIS.W, CIS.H, c2Rotulos)")).convert('RGBA'); b.close()
for x, im in zip((272, 592, 1072, 1392), C):
    q = im.crop(im.getbbox()); w = min(q.width, 144); m = q.width // 2; q = q.crop((m - w // 2, 0, m - w // 2 + w, 222)); F.alpha_composite(q, (x - w // 2, 98))
F.alpha_composite(T)
F.putalpha(255)
if len(sys.argv) > 1: F.save(sys.argv[1] + '/circo2.png')
open(SAL, 'w').write("// Hecho por tools/art/bellwood/hornear_circo2.py: no editar a mano. Trastienda del circo (8.83, solo APK).\nBW_SRC.i.circo2 = " + json.dumps([webp(paleta(F)), *F.size]) + ";\n")
print('KB', os.path.getsize(SAL) // 1024)
