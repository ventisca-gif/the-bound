"""GIF de formas9.js sobre una captura del juego: python3 tools/art/nucleos/muestra_formas9.py fondo.png x y carpeta magno|volcan  (x, y: esquina del recorte de 640×420)"""
import os, sys; from hornear import A, navegador, png; from PIL import Image; from playwright.sync_api import sync_playwright
f, x, y, sal, k = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4], sys.argv[5]; F = Image.open(f).convert('RGB').crop((x, y, x + 640, y + 420)); S = []
with sync_playwright() as p:
    b, pg, er = navegador(p)
    for q in ('formas9.js', 'muestra_formas9.js'): pg.add_script_tag(content=open(os.path.join(A, q)).read())
    for n in range(200):
        r = pg.evaluate("([k,n]) => { const c = fuEscena(k, n); return c && c.toDataURL('image/png').split(',')[1]; }", [k, n])
        if not r: break
        o = F.copy(); im = png(r); o.paste(im, (0, 0), im); S.append(o)
    print(k, len(S), er); b.close()
pal = Image.new('RGB', (640 * 4, 420 * 3)); [pal.paste(S[int((i + .5) * len(S) / 12)], (i % 4 * 640, i // 4 * 420)) for i in range(12)]; pal.save(f'{sal}/hoja_{k}.png'); P = pal.quantize(240, dither=0)
Q = [s.quantize(palette=P, dither=0) for s in S]; Q[0].save(f'{sal}/muestra_{k}.gif', save_all=True, append_images=Q[1:], duration=80, loop=0)
