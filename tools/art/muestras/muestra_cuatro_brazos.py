"""Muestra (no está en el juego; solo APK de amigos): python3 muestra_cuatro_brazos.py <carpeta>  → vistas.png"""
import sys, os, io, base64; from PIL import Image; from playwright.sync_api import sync_playwright
A = os.path.dirname(os.path.abspath(__file__)); out = sys.argv[1]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); g = b.new_page(); g.set_content('<body></body>'); g.add_script_tag(path=A + '/muestra_cuatro_brazos.js')
    def c(*a): return Image.open(io.BytesIO(base64.b64decode(g.evaluate('a=>{const c=cbCuadro(...a);c.getContext("2d").drawImage(cbEfecto(...a),0,0);return c.toDataURL().split(",")[1]}', list(a))))).convert('RGBA')
    V = [('down', 'idle', 0), ('left', 'idle', 0), ('up', 'idle', 0), ('down', 'walk', 2), ('left', 'walk', 2), ('up', 'walk', 2), ('down', 'golpes', 1), ('left', 'golpes', 1), ('up', 'golpes', 1), ('down', 'palmada', 4), ('left', 'palmada', 4), ('down', 'palmada', 6), ('left', 'palmada', 6), ('up', 'palmada', 6), ('right', 'walk', 5)]
    Z = 2; W, H = 240, 216; o = Image.new('RGBA', (5 * W * Z, 3 * H * Z), (104, 134, 78, 255))
    for i, v in enumerate(V): m = c(*v).crop((30, 8, 270, 224)); o.alpha_composite(m.resize((W * Z, H * Z), 0), (i % 5 * W * Z, i // 5 * H * Z))
    o.convert('RGB').save(out + '/vistas.png'); b.close()
