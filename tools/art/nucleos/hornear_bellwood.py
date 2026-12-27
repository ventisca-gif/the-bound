"""Hornea el Caballero, los dos robots y el Doctor Animal (estilo de las formas) en hojas PX3 y las pone en su sitio de src/:
python3 tools/art/nucleos/hornear_bellwood.py [prueba.png]. Columnas: 0-7 caminata, 8-14 golpe, 15-18 reposo, 19 herida."""
import base64, io, os, re, sys; from hornear import A, R, png; from PIL import Image; from playwright.sync_api import sync_playwright
import numpy as np
COL = [('walk', i) for i in range(8)] + [('golpe', x) for x in (1.2, 2.6, 3.8, 4.6, 6, 7.8, 9.2)] + [('idle', i * 2) for i in range(4)] + [('herida', 5)]
FS = ('../coloso/dibujo.js', 'dibujo.js', 'efectos.js', 'formas2.js', 'formas3.js', 'formas4.js', 'formas5.js', 'formas6.js', 'iconos.js', 'formas7.js', 'formas8.js', 'bellwood.js')
Q = [('caba', 'bw_caballero', 48, 'ciudad'), ('dron', 'bw_dron', 58, 'ciudad2'), ('droni', 'bw_droncito', 44, 'ciudad2'), ('doctor', 'bw_doctor', 48, 'ciudad2')]
def wp(i): o = io.BytesIO(); i.save(o, 'WEBP', lossless=True, quality=100, method=6); return 'data:image/webp;base64,' + base64.b64encode(o.getvalue()).decode()
P = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg = b.new_page(); pg.on('pageerror', lambda e: print('ERROR', e)); pg.set_content('<body>'); pg.add_script_tag(content=''.join(open(os.path.join(A, f)).read() + '\n' for f in FS))
    for n, k, cw, fi in Q:
        C = [[png(pg.evaluate("([n,d,a,f]) => blCuadro(n,d,a,f,BL_JUEGO[n]).toDataURL('image/png').split(',')[1]", [n, d, *q])) for q in COL] for d in ('down', 'left', 'up')]
        bb = [x.getbbox() for r in C for x in r]; X = max(max(210 - q[0], q[2] - 210) for q in bb) + 2; X += X % 2; y0 = min(q[1] for q in bb) - 2; y0 -= y0 % 2; y1 = max(q[3] for q in bb) + 2; y1 += y1 % 2; w, h, ay = X * 2, y1 - y0, 300 - y0
        S = Image.new('RGBA', (w * 20, h * 3))
        for r in range(3):
            for c, x in enumerate(C[r]): S.paste(x.crop((210 - X, y0, 210 + X, y1)), (c * w, r * h))
        al = S.getchannel('A'); op = np.array(S)[np.array(al) > 0][:, :3]; m = len(op) // 512 + 1; ti = np.zeros((m * 512, 3), 'uint8'); ti[:len(op)] = op; pal = Image.fromarray(ti.reshape(m, 512, 3)).quantize(128, method=Image.Quantize.FASTOCTREE, dither=0)
        S = S.convert('RGB').quantize(palette=pal, dither=0).convert('RGBA'); S.putalpha(al); S.paste((0, 0, 0, 0), mask=al.point(lambda v: 0 if v else 255)); vh = (300 - C[0][15].getbbox()[1]) // 2; P.append((S, w, h))
        if len(sys.argv) > 1: print(k, w, h, ay, vh); continue
        mini = S.crop((15 * w, 0, 16 * w, h)).resize((w // 2, h // 2), Image.NEAREST); f = os.path.join(R, 'src/6zzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_v824a_px3_data_%s.js' % fi); t = open(f).read()
        t, z = re.subn(r"PX3_SRC\['%s'\] = \{[^}]*\};" % k, "PX3_SRC['%s'] = { w: %d, h: %d, ay: %d, c: 20, vh: %d, cw: %d, pf: 1, mini: '%s', src: '%s' };" % (k, w, h, ay, vh, cw, wp(mini), wp(S)), t); assert z == 1, k; open(f, 'w').write(t); print(k, w, h, ay, vh)
    b.close()
if len(sys.argv) > 1:
    o = Image.new('RGB', (8 * 260, 12 * 170), (92, 110, 84)); y = 0
    for S, w, h in P:
        for r in range(3):
            for i, c in enumerate((15, 1, 3, 6, 9, 11, 13, 19)): q = S.crop((c * w, r * h, c * w + w, r * h + h)); o.paste(q, (i * 260 + 130 - w // 2, y + 168 - h), q)
            y += 170
    o.save(sys.argv[1])
