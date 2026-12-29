"""Hornea Tirano, Huésped, Soberano y Quimera (enemigos1.js) en hojas PX3: python3 tools/art/nucleos/hornear_enemigos1.py [quién…]
→ src/6zzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_v824a_px3_data_ciudad6_<quién>.js. Columnas: 0-7 caminata, 8-14 golpe, 15-18 reposo, 19 herida, 20-25 especial.
Filas: abajo, izquierda, arriba y, solo en la Quimera (nr: 4), la derecha de verdad: sus brazos son distintos y no se dan la vuelta."""
import base64, io, os, sys; from concurrent.futures import ProcessPoolExecutor
from hornear import A, R, navegador, png; from PIL import Image; from playwright.sync_api import sync_playwright
import numpy as np
COL = [('walk', i) for i in range(8)] + [('golpe', x) for x in (1.2, 2.6, 3.8, 4.6, 6, 7.8, 9.2)] + [('idle', i * 2) for i in range(4)] + [('herida', 5)] + [('especial', x) for x in (1.6, 2.8, 3.8, 5, 6.8, 8.6)]
Q = {'tirano': (.88, 58), 'huesped': (.44, 34), 'soberano': (.9, 60), 'quimera': (.82, 58)}
def wp(i): o = io.BytesIO(); i.save(o, 'WEBP', lossless=True, quality=100, method=6); return 'data:image/webp;base64,' + base64.b64encode(o.getvalue()).decode()
def uno(k):
    zz, cw = Q[k]; vs = ('down', 'left', 'up') + (('right',) if k == 'quimera' else ()); n = len(COL)
    with sync_playwright() as p:
        b, pg, er = navegador(p); pg.add_script_tag(content=open(os.path.join(A, 'enemigos1.js')).read())
        C = [[png(pg.evaluate("([k,d,a,f,z]) => e1Cuadro(k,d,a,f,z).toDataURL('image/png').split(',')[1]", [k, d, *q, zz])) for q in COL] for d in vs]; b.close()
    bb = [x.getbbox() for r in C for x in r]; X = max(max(380 - q[0], q[2] - 380) for q in bb) + 2; X += X % 2; y0 = min(q[1] for q in bb) - 2; y0 -= y0 % 2; y1 = max(q[3] for q in bb) + 2; y1 += y1 % 2; w, h, ay = X * 2, y1 - y0, 520 - y0
    S = Image.new('RGBA', (w * n, h * len(vs)))
    for r in range(len(vs)):
        for c, x in enumerate(C[r]): S.paste(x.crop((380 - X, y0, 380 + X, y1)), (c * w, r * h))
    al = S.getchannel('A'); op = np.array(S)[np.array(al) > 0][:, :3]; m = len(op) // 512 + 1; ti = np.zeros((m * 512, 3), 'uint8'); ti[:len(op)] = op; pal = Image.fromarray(ti.reshape(m, 512, 3)).quantize(160, method=Image.Quantize.FASTOCTREE, dither=0)
    S = S.convert('RGB').quantize(palette=pal, dither=0).convert('RGBA'); S.putalpha(al); S.paste((0, 0, 0, 0), mask=al.point(lambda v: 0 if v else 255)); vh = (520 - C[0][15].getbbox()[1]) // 2
    mini = S.crop((15 * w, 0, 16 * w, h)).resize((w // 2, h // 2), Image.NEAREST); f = os.path.join(R, 'src/6zzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_v824a_px3_data_ciudad6_%s.js' % k)
    open(f, 'w').write("// Hecho por tools/art/nucleos/hornear_enemigos1.py: no editar a mano. %s de Bellwood (solo APK).\nPX3_SRC['bw_%s'] = { w: %d, h: %d, ay: %d, c: %d, esp: 6%s, vh: %d, cw: %d, pf: 1, mini: '%s', src: '%s' };\n" % (k.capitalize(), k, w, h, ay, n, ', nr: 4' if len(vs) > 3 else '', vh, cw, wp(mini), wp(S)))
    return f'{k}: celda {w}x{h} ay {ay} vh {vh} hoja {S.size} {os.path.getsize(f) // 1024} KB {er}'
if __name__ == '__main__':
    with ProcessPoolExecutor(4) as X:
        for t in X.map(uno, sys.argv[1:] or list(Q)): print(t, flush=True)
