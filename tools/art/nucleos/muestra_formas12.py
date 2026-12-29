"""GIF de formas12.js sobre una captura del juego: python3 tools/art/nucleos/muestra_formas12.py fondo.png x y carpeta fumarola|avispon|geoda  (x, y: esquina del recorte de 640×420)"""
import os, sys; from hornear import A, navegador, png; from PIL import Image; from playwright.sync_api import sync_playwright
f, x, y, sal, k = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4], sys.argv[5]; F = Image.open(f).convert('RGB').crop((x, y, x + 640, y + 420)); S = []
with sync_playwright() as p:
    b, pg, er = navegador(p)
    for q in ('muestra_formas9.js', 'formas12.js', 'muestra_formas12.js'): pg.add_script_tag(content=open(os.path.join(A, q)).read())
    for n in range(200):
        r = pg.evaluate("([k,n]) => { const c = e12(k, n); return c && c.toDataURL('image/png').split(',')[1]; }", [k, n])
        if not r: break
        o = F.copy(); im = png(r); o.paste(im, (0, 0), im); S.append(o)
    print(k, len(S), er); b.close()
N = [5, 20, 28, 45, 57, 75, 90, 95, 106, 109, 112, 116]; pal = Image.new('RGB', (640 * 4, 420 * 3)); [pal.paste(S[min(n, len(S) - 1)], (i % 4 * 640, i // 4 * 420)) for i, n in enumerate(N)]; pal.save(f'{sal}/hoja_{k}.png'); P = pal.quantize(250, dither=0)
Q = [s.quantize(palette=P, dither=0) for s in S]; Q[0].save(f'{sal}/{k}.gif', save_all=True, append_images=Q[1:], duration=80, loop=0)
