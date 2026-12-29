"""GIF y hoja de enemigos1.js sobre una captura del juego: python3 tools/art/nucleos/muestra_enemigos1.py fondo.png x y carpeta huesped|quimera|tirano|soberano"""
import os, sys; from hornear import A, navegador, png; from PIL import Image; from playwright.sync_api import sync_playwright
f, x, y, sal, k = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4], sys.argv[5]; F = Image.open(f).convert('RGB').crop((x, y, x + 640, y + 420)); S = []
with sync_playwright() as p:
    b, pg, er = navegador(p)
    for q in ('enemigos1.js', 'muestra_enemigos1.js'): pg.add_script_tag(content=open(os.path.join(A, q)).read())
    n = 0
    while r := pg.evaluate("([k,n]) => { const c = e1Escena(k,n); return c && c.toDataURL('image/png').split(',')[1]; }", [k, n]): o = F.copy(); im = png(r); o.paste(im, (0, 0), im); S.append(o); n += 1
    print(k, len(S), er); b.close()
N = [2, 14, 30, 46, 62, 80, 88, 106, 110, 116, 122, 130]; pal = Image.new('RGB', (640 * 4, 420 * 3)); [pal.paste(S[min(n, len(S) - 1)], (i % 4 * 640, i // 4 * 420)) for i, n in enumerate(N)]; pal.save(f'{sal}/hoja_{k}.png'); P = pal.quantize(250, dither=0)
Q = [s.quantize(palette=P, dither=0) for s in S]; Q[0].save(f'{sal}/{k}.gif', save_all=True, append_images=Q[1:], duration=80, loop=0)
