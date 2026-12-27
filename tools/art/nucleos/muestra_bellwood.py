"""Muestra de blCuadro: python3 tools/art/nucleos/muestra_bellwood.py salida.png [nombre]"""
import os, sys; from hornear import A, png; from PIL import Image; from playwright.sync_api import sync_playwright
FS = ('../coloso/dibujo.js', 'dibujo.js', 'efectos.js', 'formas2.js', 'formas3.js', 'formas4.js', 'formas5.js', 'formas6.js', 'iconos.js', 'formas7.js', 'formas8.js', 'bellwood.js')
Q = [('down', 'idle', 0), ('left', 'idle', 0), ('up', 'idle', 0), ('down', 'walk', 2), ('left', 'walk', 2), ('left', 'golpe', 4.6), ('down', 'tiro', 5)]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg = b.new_page(); pg.on('pageerror', lambda e: print('ERROR', e)); pg.set_content('<body>'); pg.add_script_tag(content=''.join(open(os.path.join(A, f)).read() + '\n' for f in FS))
    N = sys.argv[2:] or ['caba', 'dron', 'droni', 'doctor']; o = Image.new('RGB', (270 * len(Q), 290 * len(N)), (92, 110, 84))
    for j, n in enumerate(N):
        for i, q in enumerate(Q): im = png(pg.evaluate("([n,q]) => blCuadro(n,...q).toDataURL('image/png').split(',')[1]", [n, q])).crop((75, 30, 345, 320)); o.paste(im, (i * 270, j * 290), im)
    o.save(sys.argv[1]); b.close()
