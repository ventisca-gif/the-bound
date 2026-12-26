"""Hornea el Coloso del Transmutador (tools/art/coloso/dibujo.js) en una hoja webp sin pérdida.
Uso: python3 tools/art/coloso/hornear.py   → src/6zzzzzzzz_transmutador_zz_coloso_hoja.js (solo APK: lo excluye 6zzzzzzzz_transmutador_*.js)
CBH_SRC.f[clave] = [x, y, ancho, alto, dx, dy]: recorte en la hoja y su sitio respecto al ancla (pies), a 2×.
Claves: c_<anim>_<vista>_<n> cuerpo, e_… efecto pegado, f_<tipo>_<vista>_<n> efecto suelto del mapa; vista 0 abajo, 1 izquierda, 2 derecha, 3 arriba."""
import base64, io, json, os
from PIL import Image
from playwright.sync_api import sync_playwright
A = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(A, '..', '..', '..'); W = 2048
J = r"""() => { const V = ['down', 'left', 'right', 'up'], O = {}, m = (k, c, ax, ay) => { const w = c.width, h = c.height, D = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data; let a = w, b = h, x1 = -1, y1 = -1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (D[(y * w + x) * 4 + 3]) { a = Math.min(a, x); b = Math.min(b, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } if (x1 < 0) return; const q = document.createElement('canvas'); q.width = x1 - a + 1; q.height = y1 - b + 1; q.getContext('2d').drawImage(c, -a, -b); O[k] = [q.toDataURL('image/png').split(',')[1], a - ax, b - ay]; };
  for (const a in CB_N) V.forEach((d, r) => { for (let f = 0; f < CB_N[a]; f++) { m(`c_${a}_${r}_${f}`, cbCuadro(d, a, f), CBX, CBY); if (a === 'golpes' || a === 'palmada') m(`e_${a}_${r}_${f}`, cbEfecto(d, a, f), CBX, CBY); } });
  for (const t in CB_FX) V.slice(0, CB_FX[t][1]).forEach((d, r) => { for (let f = 0; f < CB_FX[t][0]; f++) m(`f_${t}_${r}_${f}`, cbFx(t, d, f), CB_FX[t][4], CB_FX[t][5]); });
  return [O, ['golpes', 'roca', 'suelo', 'onda'].map(n => cbIcono(n).toDataURL('image/png').split(',')[1])]; }"""
def webp(im): b = io.BytesIO(); im.save(b, 'WEBP', lossless=True, quality=100, method=6); return base64.b64encode(b.getvalue()).decode()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg = b.new_page(); pg.on('pageerror', lambda e: print('ERR', e)); pg.set_content('<body>'); pg.add_script_tag(content=open(A + '/dibujo.js').read()); O, ic = pg.evaluate(J); b.close()
png = lambda s: Image.open(io.BytesIO(base64.b64decode(s))).convert('RGBA')
im = {k: png(v[0]) for k, v in O.items()}; F, sitio, x, y, alto = {}, {}, 0, 0, 0
for k in sorted(im, key=lambda k: (-im[k].height, k)):
    q = im[k]; h = (q.size, q.tobytes())
    if h not in sitio:
        if x + q.width > W: x, y, alto = 0, y + alto + 1, 0
        sitio[h] = (x, y); x += q.width + 1; alto = max(alto, q.height)
    F[k] = [*sitio[h], q.width, q.height, O[k][1], O[k][2]]
H = Image.new('RGBA', (W, y + alto)); [H.paste(im[k], F[k][:2]) for k in im]
# 120 colores fijos (sin tramado): se ve igual y pesa la cuarta parte
a = H.getchannel('A')
op = [c for c in H.getdata() if c[3]]; tira = Image.new('RGB', (len(op) // 512 + 1, 512), (18, 10, 18)); tira.putdata([c[:3] for c in op]); pal = tira.quantize(120, method=Image.Quantize.FASTOCTREE, dither=0)
H = H.convert('RGB').quantize(palette=pal, dither=0).convert('RGBA'); H.putalpha(a); H.paste((0, 0, 0, 0), mask=a.point(lambda v: 0 if v else 255))
s = webp(H); ii = [webp(png(i)) for i in ic]; mini = im['c_idle_0_0']
o = os.path.join(R, 'src', '6zzzzzzzz_transmutador_zz_coloso_hoja.js')
open(o, 'w').write('// Hecho por tools/art/coloso/hornear.py: no editar a mano. Coloso del Transmutador (8.43, solo APK).\nconst CBH_SRC = { src: "data:image/webp;base64,' + s + '", mini: "data:image/webp;base64,' + webp(mini) + '", ic: ' + json.dumps({n: 'data:image/webp;base64,' + i for n, i in zip(['golpes', 'roca', 'suelo', 'palmada'], ii)}) + ', f: ' + json.dumps(F, separators=(',', ':')) + ' };\n')
print(len(F), 'cuadros', len(sitio), 'distintos', H.size, os.path.getsize(o) // 1024, 'KB')
S = os.environ.get('MUESTRA')
if S:
    t = Image.new('RGBA', (4 * 250, 250), (40, 34, 44, 255)); [t.paste(png(i).resize((240, 240), 0), (n * 250 + 5, 5), png(i).resize((240, 240), 0)) for n, i in enumerate(ic)]; t.convert('RGB').save(S)
