"""Payaso del circo de Bellwood en estilo «Cómic a tinta» (Ventisca, 26 dic 2026) → src/…_v824a_px3_data_ciudad3.js (solo APK).
python3 tools/art/estilos/hornear.py · hoja PX3: 20 columnas (8 caminata, 7 ataque, 4 reposo, golpe) × 3 vistas (frente, perfil izquierdo, espalda)."""
import base64, io, os
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
A = os.path.dirname(os.path.abspath(__file__)); Z = .72; b64 = lambda b: 'data:image/webp;base64,' + base64.b64encode(b).decode()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg = b.new_page(); er = []; pg.on('pageerror', lambda e: er.append(str(e))); pg.set_content('<body>'); pg.add_script_tag(content=open(A + '/payaso.js').read()); pg.evaluate("z=>tam(z)", Z)
    I = [[Image.open(io.BytesIO(base64.b64decode(pg.evaluate("([d,a,n])=>payaso('tinta',d,a,n).toDataURL().split(',')[1]", [d, a, n])))).convert('RGBA') for a, N in (('walk', 8), ('atk', 7), ('idle', 4), ('hurt', 1)) for n in range(N)] for d in ('down', 'left', 'up')]; ay = pg.evaluate("OY"); b.close()
m = np.stack([np.array(i)[..., 3] > 0 for f in I for i in f]).any(0); W0 = m.shape[1]; ys = np.where(m.any(1))[0]; xs = np.where(m.any(0))[0]; r = max(W0 // 2 - xs.min(), xs.max() + 1 - W0 // 2) + 1; w = r * 2 + (r * 2) % 4 // 2 * 2; y0 = (ys.min() - 1) // 2 * 2; h = (ys.max() + 3 - y0) // 2 * 2; ay -= y0; ay -= ay % 2
H = Image.new('RGBA', (20 * w, 3 * h))
for j, f in enumerate(I):
    for i, q in enumerate(f): H.paste(q.crop((W0 // 2 - w // 2, y0, W0 // 2 + w // 2, y0 + h)), (i * w, j * h))
al = H.getchannel('A'); q = H.convert('RGB').quantize(128, method=Image.Quantize.MEDIANCUT, dither=0).convert('RGBA'); q.putalpha(al); q.paste((0, 0, 0, 0), mask=al.point(lambda v: 0 if v else 255))
o = io.BytesIO(); q.save(o, 'webp', lossless=True, quality=100, method=6); n = io.BytesIO(); c = q.crop((15 * w, 0, 16 * w, h)); c.resize((w // 2, h // 2), Image.BOX).save(n, 'webp', lossless=True, quality=100, method=6)
vh = (ay - int(np.where(np.array(c)[..., 3].any(1))[0][0])) // 2
open(os.path.join(A, '../../../src/6zzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_v824a_px3_data_ciudad3.js'), 'w').write("// 8.50 (solo APK): payaso del circo de Bellwood, estilo Cómic a tinta (tools/art/estilos/payaso.js y hornear.py). No editar a mano.\nPX3_SRC['bw_payaso'] = { w: %d, h: %d, ay: %d, c: 20, vh: %d, cw: 48, pf: 1, mini: '%s', src: '%s' };\n" % (w, h, ay, vh, b64(n.getvalue()), b64(o.getvalue())))
print(w, h, ay, 'vh', vh, len(o.getvalue()) // 1024, 'KB', er)
