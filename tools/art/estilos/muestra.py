"""Hoja con el payaso en los tres estilos nuevos. python3 tools/art/estilos/muestra.py salida.png"""
import base64, io, os, sys
from PIL import Image
from playwright.sync_api import sync_playwright
A = os.path.dirname(os.path.abspath(__file__))
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg = b.new_page(); pg.on('pageerror', lambda e: print('ERR', e)); pg.set_content('<body>'); pg.add_script_tag(content=open(A + '/payaso.js').read())
    f = lambda E, d, a, n, z=1: Image.open(io.BytesIO(base64.b64decode(pg.evaluate("([E,d,a,n,z])=>{tam(z);return payaso(E,d,a,n).toDataURL().split(',')[1]}", [E, d, a, n, z]))))
    Z = .72; q = [(d, a, n) for d in ('down', 'left', 'up') for a, N in (('idle', 1), ('walk', 8), ('atk', 7), ('hurt', 1)) for n in range(N)]; I = [f('tinta', *k, Z) for k in q]; w, h = I[0].size; o = Image.new('RGB', (w * 9, h * 6), (214, 170, 112))
    for i, im in enumerate(I): r, c = divmod(i, 17); r, c = r * 2 + (c > 8), c if c < 9 else c - 9; o.paste(im, (c * w, r * h), im)
    print(w, h); o.save(sys.argv[1]); b.close()
