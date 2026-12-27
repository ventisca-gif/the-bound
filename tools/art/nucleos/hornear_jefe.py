"""Hornea la Momia Escarlata (8.54, solo APK) en hoja PX3: python3 tools/art/nucleos/hornear_jefe.py [prueba.png]
Columnas: 0-7 caminata, 8-14 golpe, 15-18 reposo, 19 herida; segunda tanda (20-39): 20-26 conjuro y 28-34 vendas."""
import base64, io, json, os, sys; from hornear import A, R, png; from PIL import Image; from playwright.sync_api import sync_playwright
import numpy as np
COL = [('walk', i) for i in range(8)] + [('golpe', x) for x in (1.2, 2.6, 3.8, 4.6, 6, 7.8, 9.2)] + [('idle', i * 2) for i in range(4)] + [('herida', 5)] + [('conjuro', x) for x in (1.2, 2.6, 3.6, 4.4, 6, 8, 9.2)] + [0] + [('vendas', x) for x in (1.2, 2.4, 3.4, 4.6, 6, 8, 9.2)] + [0] * 5
FS = ('../coloso/dibujo.js', 'dibujo.js', 'efectos.js', 'formas2.js', 'formas3.js', 'formas4.js', 'formas5.js', 'formas6.js', 'iconos.js', 'formas7.js', 'formas8.js', 'jefe_momia.js')
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg = b.new_page(); pg.on('pageerror', lambda e: print('ERROR', e)); pg.set_content('<body>'); pg.add_script_tag(content=''.join(open(os.path.join(A, f)).read() + '\n' for f in FS))
    C = [[pg.evaluate("([d,a,f]) => mrCuadro(d,a,f).toDataURL('image/png').split(',')[1]", [d, *q]) if q else None for q in COL] for d in ('down', 'left', 'up')]; b.close()
C = [[png(x) if x else None for x in r] for r in C]; W, H = C[0][0].size; bb = [x.getbbox() for r in C for x in r if x]; X = max(max(210 - q[0], q[2] - 210) for q in bb) + 2; X += X % 2; y0 = min(q[1] for q in bb) - 2; y1 = max(q[3] for q in bb) + 2; w, h = X * 2, (y1 - y0 + 1) // 2 * 2; ay = 300 - y0; ay += ay % 2; y0 = 300 - ay
S = Image.new('RGBA', (w * 20, h * 6))
for r in range(3):
    for c, x in enumerate(C[r]):
        if x: S.paste(x.crop((210 - X, y0, 210 + X, y0 + h)), (c % 20 * w, (r + 3 * (c // 20)) * h))
al = S.getchannel('A'); op = np.array(S)[np.array(al) > 0][:, :3]; n = len(op) // 512 + 1; ti = np.zeros((n * 512, 3), 'uint8'); ti[:len(op)] = op; pal = Image.fromarray(ti.reshape(n, 512, 3)).quantize(150, method=Image.Quantize.FASTOCTREE, dither=0)
S = S.convert('RGB').quantize(palette=pal, dither=0).convert('RGBA'); S.putalpha(al); S.paste((0, 0, 0, 0), mask=al.point(lambda v: 0 if v else 255)); vh = (300 - C[0][15].getbbox()[1]) // 2
def wp(i): o = io.BytesIO(); i.save(o, 'WEBP', lossless=True, quality=100, method=6); return 'data:image/webp;base64,' + base64.b64encode(o.getvalue()).decode()
mini = S.crop((15 * w, 0, 16 * w, h)).resize((w // 2, h // 2), Image.NEAREST); print('celda', w, h, 'ay', ay, 'vh', vh)
if len(sys.argv) > 1:
    o = Image.new('RGBA', (w * 7, h * 6), (120, 92, 58, 255)); 
    for r in range(3):
        for i, c in enumerate((15, 0, 2, 4, 9, 11, 19)): q = S.crop((c * w, r * h, c * w + w, r * h + h)); o.alpha_composite(q, (i * w, r * h))
        for i, c in enumerate((1, 3, 5, 9, 10, 11, 12)): q = S.crop((c * w, (r + 3) * h, c * w + w, (r + 4) * h)); o.alpha_composite(q, (i * w, (r + 3) * h))
    o.convert('RGB').save(sys.argv[1])
else:
    o = "// 8.54 (solo APK): la Momia Escarlata, jefa de la gran pirámide (tools/art/nucleos/jefe_momia.js y hornear_jefe.py). No editar a mano.\nPX3_SRC['bw_momia_roja'] = { w: %d, h: %d, ay: %d, c: 20, vh: %d, cw: 46, pf: 1, mini: '%s', src: '%s' };\n" % (w, h, ay, vh, wp(mini), wp(S)); open(os.path.join(R, 'src/6zzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_v824a_px3_data_ciudad5.js'), 'w').write(o); print('KB', len(o) // 1024)
