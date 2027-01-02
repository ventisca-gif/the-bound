"""GIF de las muestras nuevas sobre una captura del juego: python3 muestra_formas17.py fondo.png x y carpeta archivo.js función nombre…  (función(nombre, cuadro) → lienzo 640×420 o null)"""
import os, subprocess, sys, tempfile; from hornear import A, navegador, png; from PIL import Image; from playwright.sync_api import sync_playwright
# c.gris (0-1) en el lienzo: el fondo pierde el color
f, x, y, sal, js, fn = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4], sys.argv[5], sys.argv[6]; F = Image.open(f).convert('RGB').crop((x, y, x + 640, y + 420))
with sync_playwright() as p:
    b, pg, er = navegador(p)
    for q in ['muestra_formas9.js', 'muestra_formas12.js', 'muestra_formas14.js', 'muestra_formas15.js', 'formas18.js', *js.split(',')]: pg.add_script_tag(content=open(os.path.join(A, q)).read())
    for k in sys.argv[7:]:
        T = tempfile.mkdtemp(dir=sal); S = []
        for n in range(420):
            r = pg.evaluate("([e, k, n]) => { const c = (0, eval)(e)(k, n); return c && [c.toDataURL('image/png').split(',')[1], c.gris || 0]; }", [fn, k, n])
            if not r: break
            o = F.copy(); o = Image.blend(o, o.convert('L').convert('RGB'), r[1]) if r[1] else o; im = png(r[0]); o.paste(im, (0, 0), im); o.save(f'{T}/{n:03d}.png'); S.append(o)
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-framerate', '12.5', '-i', f'{T}/%03d.png', '-vf', 'split[a][b];[a]palettegen=stats_mode=single[p];[b][p]paletteuse=new=1:dither=none', f'{sal}/{k}.gif'], check=True)
        N = [int(i * (len(S) - 1) / 15) for i in range(16)]; H = Image.new('RGB', (640 * 4, 420 * 4)); [H.paste(S[n], (i % 4 * 640, i // 4 * 420)) for i, n in enumerate(N)]; H.save(f'{sal}/hoja_{k}.png'); print(k, len(S), er, os.path.getsize(f'{sal}/{k}.gif') // 1024, 'KB')
    b.close()
