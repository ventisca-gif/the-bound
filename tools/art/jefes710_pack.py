"""7.10: jefes rediseñados por Sergio (Arquitecto de la Torre, Monarca del Vacío, Reina del Vértigo, Telar Viviente).

Uso:  python3 tools/art/jefes710_pack.py

Lee tools/art/ref/jefes710/jefes_rediseno.png (cuatro jefes sobre fondo verde, con su nombre arriba), quita el verde,
recorta cada jefe sin la etiqueta, lo reduce al tamaño HD del juego (el doble del tamaño base del jefe) y escribe
src/6zzzzzzzzzz_v710_a_jefes_data.js con una imagen WebP sin pérdida por jefe. El dibujo del juego lo hace
src/6zzzzzzzzzz_v710_b_jefes.js.
"""
import base64, io, os
import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SRC = os.path.join(ROOT, 'tools', 'art', 'ref', 'jefes710', 'jefes_rediseno.png')
OUT = os.path.join(ROOT, 'src', '6zzzzzzzzzz_v710_a_jefes_data.js')
# id del jefe: (recorte en la referencia sin la etiqueta, ancho base en píxeles del juego)
JEFES = {
    'arquitecto_torre': ((0, 58, 724, 515), 136),
    'monarca_vacio': ((724, 58, 1448, 515), 140),
    'reina_vertigo': ((0, 578, 724, 1086), 128),
    'telar_viviente': ((724, 578, 1448, 1086), 120),
}


def key_green(a):
    R, G, B = a[..., 0], a[..., 1], a[..., 2]
    gr = G - np.maximum(R, B)                      # el fondo es verde puro (64,128,44); los jefes no tienen verde
    alpha = np.clip((46 - gr) / 26, 0, 1)
    G2 = np.where(alpha < 1, np.minimum(G, np.maximum(R, B) + (G - np.maximum(R, B)) * alpha * 0.3), G)  # sin halo verde
    return np.dstack([R, G2, B, alpha * 255]).clip(0, 255).astype(np.uint8)


def shrink(img, w2):
    arr = np.asarray(img).astype(np.float32) / 255
    pm = arr.copy(); pm[..., :3] *= pm[..., 3:4]   # alfa premultiplicado: bordes sin oscurecer
    h2 = round(img.height * w2 / img.width)
    o = np.asarray(Image.fromarray((pm * 255).astype(np.uint8)).resize((w2, h2), Image.LANCZOS)).astype(np.float32) / 255
    al = o[..., 3:4]; rgb = np.where(al > 0, o[..., :3] / np.maximum(al, 1e-4), 0); al = np.where(al < 0.12, 0, al)
    return Image.fromarray((np.dstack([rgb, al]).clip(0, 1) * 255).astype(np.uint8))


def main():
    rgba = key_green(np.asarray(Image.open(SRC).convert('RGB')).astype(np.float32))
    lines = ['// 7.10: dibujos HD de los jefes rediseñados por Sergio. Generado por tools/art/jefes710_pack.py (no editar a mano).',
             'const V710_JEFES_SRC = {']
    for k, ((x0, y0, x1, y1), bw) in JEFES.items():
        sub = rgba[y0:y1, x0:x1]; ys, xs = np.where(sub[..., 3] > 40)
        img = shrink(Image.fromarray(sub[ys.min():ys.max() + 1, xs.min():xs.max() + 1]), bw * 2)
        buf = io.BytesIO(); img.save(buf, 'WEBP', lossless=True, quality=100, method=6)
        lines.append(f"  {k}: 'data:image/webp;base64,{base64.b64encode(buf.getvalue()).decode()}',")
        print(k, img.size, len(buf.getvalue()), 'bytes')
    lines.append('};')
    open(OUT, 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
    print('escrito', os.path.relpath(OUT, ROOT))


if __name__ == '__main__':
    main()
