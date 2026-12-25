"""Vuelve a comprimir SIN PÉRDIDA los dibujos guardados dentro de src/*.js (data:image/png y webp sin pérdida).

python3 tools/dev/comprimir_img.py            # solo dice cuánto se ahorraría
python3 tools/dev/comprimir_img.py --aplicar  # cambia los archivos (unos 7 min: lanzarlo de fondo)
python3 tools/dev/comprimir_img.py --aplicar src/uno.js …   # solo esos archivos (dibujos recién metidos)

Cada imagen se cambia solo si la nueva pesa menos y sus píxeles son idénticos uno a uno (color y transparencia). Se limpia el
color guardado bajo los píxeles del todo transparentes, que no se ve nunca. No toca los PNG con píxeles semitransparentes (Chromium los
redondea con ±1 de diferencia al cambiar de formato), los webp con pérdida, los animados ni los que llevan perfil de color.
"""
import base64, collections, concurrent.futures as cf, glob, io, re, sys
from PIL import Image

P = re.compile(r'data:image/(png|webp);base64,([A-Za-z0-9+/=]{400,})')


def mejor(b64):
    d = base64.b64decode(b64)
    if d[:4] == b'\x89PNG':
        if d[24] != 8 or any(k in d for k in (b'iCCP', b'gAMA', b'cHRM', b'sRGB', b'acTL')): return None
    elif d[12:16] != b'VP8L': return None
    im = Image.open(io.BytesIO(d)); im.load(); im = im.convert('RGBA')
    # color guardado bajo píxeles del todo transparentes: no se ve nunca (el lienzo lo borra), pero pesa
    im = Image.composite(im, Image.new('RGBA', im.size, (0, 0, 0, 0)), im.getchannel('A').point(lambda v: 255 if v else 0)); ref = im.tobytes(); best = None
    if d[:4] == b'\x89PNG' and sum(im.getchannel('A').histogram()[1:255]): return None   # el navegador redondea distinto (±1) lo semitransparente al pasar de PNG a WebP
    for q in (100, 75, 40):
        o = io.BytesIO(); im.save(o, 'WEBP', lossless=True, quality=q, method=6, exact=True); v = o.getvalue()
        if best is None or len(v) < len(best): best = v
    if len(best) >= len(d): return None
    ok = Image.open(io.BytesIO(best)); ok.load()
    if ok.size != im.size or ok.convert('RGBA').tobytes() != ref: return None
    return base64.b64encode(best).decode('ascii')


if __name__ == '__main__':
    fs = [x for x in sys.argv[1:] if x.endswith('.js')] or sorted(glob.glob('src/*.js') + glob.glob('tools/play/src/*.js')); T = {f: open(f, encoding='utf-8', newline='').read() for f in fs}
    U = sorted({m[2] for t in T.values() for m in P.finditer(t)}, key=len, reverse=True)
    with cf.ProcessPoolExecutor() as ex: N = dict(zip(U, ex.map(mejor, U)))
    a = collections.Counter(); n = 0
    for f, t in T.items():
        def r(m):
            global n
            v = N[m[2]]
            if not v: return m[0]
            n += 1; a[f] += len(m[0]) - len(v) - 23; return 'data:image/webp;base64,' + v
        t2 = P.sub(r, t)
        if t2 != t and '--aplicar' in sys.argv: open(f, 'w', encoding='utf-8', newline='').write(t2)
    print(n, 'imágenes,', round(sum(a.values()) / 1e6, 2), 'MB menos en la página', '(aplicado)' if '--aplicar' in sys.argv else '(sin aplicar)')
    for f, v in a.most_common(12): print('  %.2f MB %s' % (v / 1e6, f[4:]))
