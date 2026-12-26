"""Hornea la sala del laboratorio (8.49, solo APK): fondo, muebles que tapan y cuadros de pantallas y brazos en una hoja.
python3 tools/art/bellwood/hornear_lab.py [carpeta de revisión] → src/…_v849a_lab_data.js"""
import sys, os, json; from hornear import *
SAL = os.path.join(R, 'src', '6zzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_v849a_lab_data.js')
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg = b.new_page(); pg.on('pageerror', lambda e: print('ERROR', e)); pg.set_content('<body>')
    pg.add_script_tag(content='\n'.join(open(os.path.join(A, f)).read() for f in ('dibujo.js', 'lugares.js', 'laboratorio.js')))
    F = png(pg.evaluate("() => lbLienzo(LB.W, LB.H, labFondo)")); P = pg.evaluate("() => labPiezas()"); C = png(pg.evaluate("() => lbLienzo(480, 420, () => { R(0, 0, 480, 420, '#5a9a40'); BW.hal = []; laboratorioFuera(70, 380); })")); pos = pg.evaluate("() => LB_PZ.map(q => [q[0], q[1], q[2].name])"); b.close()
I = {}; Q = {}
for k, (s, x, y) in P.items(): q = png(s); bb = q.getbbox(); I[k] = q.crop(bb); Q[k] = [x + bb[0], y + bb[1]]
H, O = hoja(I); out = {k: [*O[k], *I[k].size, *Q[k]] for k in I}
open(SAL, 'w').write("// Hecho por tools/art/bellwood/hornear_lab.py: no editar a mano. Laboratorio del doctor Animal (8.49, solo APK).\nBW_SRC.i.lab = " + json.dumps([webp(paleta(F)), *F.size]) + ";\nBW_SRC.lab = " + json.dumps(webp(paleta(H))) + ";\nconst LAB_P = " + json.dumps(out) + ";\n")
print('KB', os.path.getsize(SAL) // 1024, H.size, pos)
if len(sys.argv) > 1: F.save(sys.argv[1] + '/lab_f.png'); H.save(sys.argv[1] + '/lab_h.png'); C.save(sys.argv[1] + '/lab_c.png')
