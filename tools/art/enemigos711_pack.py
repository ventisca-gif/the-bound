"""7.11: jefes y enemigos rediseñados por Sergio.

Uso:  python3 tools/art/enemigos711_pack.py [--muestra carpeta]

Lee las hojas de tools/art/ref/enemigos711/ (dibujos sobre fondo verde con textura y el nombre arriba), quita el
fondo, recorta cada dibujo, lo reduce al tamaño HD del juego y escribe src/6zzzzzzzzzz_v711_a_enemigos_data.js (WebP
sin pérdida, una imagen por id). El dibujo en el juego lo hace src/6zzzzzzzzzz_v711_b_enemigos.js.

Cada hoja se describe en HOJAS: filas con su franja vertical (sin la etiqueta), los cortes horizontales de las
casillas y el id de cada casilla (None = no se usa: dibujo repetido o que no corresponde a su nombre).
El tamaño en el juego sale de tamanos_actuales.json (lo que mide hoy cada uno) con un mínimo y un máximo.
"""
import base64, io, json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
REF = os.path.join(ROOT, 'tools', 'art', 'ref', 'enemigos711')
OUT = os.path.join(ROOT, 'src', '6zzzzzzzzzz_v711_a_enemigos_data.js')


def grid(n, w):
    return [round(i * w / n) for i in range(n + 1)]


HOJAS = {
    'jefes_24.png': [
        ((45, 253), grid(6, 1536), ['reyslime', 'kragg', 'ent', 'colmillo', 'slime_gema_rey', 'eco_nihil']),
        ((297, 505), grid(6, 1536), ['ignaroth', 'sahrak', 'escorp_rey', 'gusano_roca', 'reina_aracnida', 'kraken']),
        ((548, 755), grid(6, 1536), ['rey_invierno', 'rey_cangrejo', 'micelio_madre', 'sapo_rey', 'ajolote_ancestral', 'guardian_ambar']),
        ((797, 1024), grid(6, 1536), ['salamandra_madre', 'leviatan', 'coloso_ruinas', 'rey_grifo_aurion', 'tifon', 'senor_elemental']),
    ],
    'jefes_humanoides_a.png': [
        ((66, 383), grid(2, 1024), ['renegado', 'gruk']),
        ((448, 763), grid(2, 1024), ['golem_lava', 'desatado']),
        ((830, 1143), grid(2, 1024), ['faraon', 'seraviel']),
        ((1209, 1536), grid(2, 1024), [None, None]),   # Porchemy (One Piece) usa el dibujo de su escena
    ],
    'jefes_humanoides_b.png': [
        ((92, 627), grid(2, 1254), ['coloso', 'eclipsor']),
        ((714, 1254), grid(2, 1254), ['rey_rosas', 'dawn_alvida']),
    ],
    'enemigos_a.png': [
        ((46, 181), [0, 220, 437, 660, 890, 1107, 1330, 1555], ['arpia_tormenta', 'araña_mastil', 'tiburon_espectral', 'medusa_tormenta', 'golem_runico', 'guardian_jade', 'escarabajo_sagrado']),
        # «Murciélago de Hielo» en la hoja es en realidad el slime de esporas (la casilla está corrida una posición)
        ((229, 346), [0, 220, 437, 655, 890, 1105, 1330, 1555], ['lagarto_sabio', 'arpia_dorada', 'muneco_nieve', 'muneco_oscuro', 'lobo_glacial', 'espiritu_escarcha', 'slime_espora']),
        ((398, 519), [0, 220, 440, 657, 858, 1027, 1205, 1385, 1555], ['murci_espora', 'escarabajo_ambar', 'espectro_arena', 'arpia_alba', 'silfide', 'grifo_joven', 'golem_nube', 'colibri_trueno']),
        ((564, 681), [0, 220, 437, 630, 812, 1018, 1200, 1385, 1555], ['elemental_viento', 'halcon_tormenta', 'golem_rayo', 'nube_viva', 'escarabajo_cielo', 'querubin', 'mantis_jade', 'flor_devoradora']),
        # el resto de esta fila se toma de enemigos_b (versiones definitivas); la última fila de la hoja no se usa
        ((726, 846), [0, 212, 425, 622, 812, 1003, 1200, 1378, 1555], ['draco_alado', None, None, None, None, None, None, None]),
    ],
    'enemigos_b.png': [
        # «Imador» (el Imitador es un cofre) y «Hongo Espectral» (el Huargo Espectral es un lobo) no se usan
        ((56, 220), grid(8, 1774), [None, 'espectro_niebla', None, 'polilla_gigante', 'diana_celeste', 'ix_jaguar', 'ix_guerrero', 'ix_serpiente']),
        ((277, 441), grid(8, 1774), ['ix_escarabajo', 'ix_alma', 'ix_momia', 'ix_arana', 'ix_espiritu', 'ix_sapo', 'ix_coatl', 'tp_dummy']),
        # «Araña de la Cumbre» es la Arpía de la Cumbre: se usa el pájaro de la casilla 7, fiel al dibujo actual
        ((497, 661), grid(8, 1774), ['eco_peldano', 'centinela_escalon', 'arana_vertigo', 'lagarto_espiral', None, 'escarabajo_reloj', 'arpia_cumbre', None]),
        ((717, 887), grid(8, 1774), [None, 'golem_telar', 'arana_hilo', 'polilla_luz', 'ojo_vacio', 'sombra_tejida', 'arpia_nihil', 'coloso_umbrio']),
    ],
}


def bg_like(c):
    R, G, B = c[..., 0], c[..., 1], c[..., 2]
    mx = np.maximum(np.maximum(R, G), B); mn = np.minimum(np.minimum(R, G), B)
    S = (mx - mn) / np.maximum(mx, 1)
    return (G >= R + 6) & (G >= B + 2) & (mx < 155) & (S < 0.65)


def cut(cell):
    """Devuelve la imagen RGBA del dibujo de una casilla, sin fondo."""
    c = cell.astype(np.float32)
    # fondo = verde apagado y parecido al de los bordes de la casilla (así no se borra el verde de los dibujos, como la copa del Ent)
    border = np.concatenate([c[:3].reshape(-1, 3), c[-3:].reshape(-1, 3), c[:, :3].reshape(-1, 3), c[:, -3:].reshape(-1, 3)])
    ref0 = np.median(border, axis=0)
    bl = bg_like(c) & (np.linalg.norm(c - ref0, axis=2) < 42)
    lab, n = ndimage.label(bl)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(edge))
    ref = np.median(c[bg], axis=0) if bg.any() else np.array([50, 85, 50])
    # huecos de fondo encerrados (entre patas, telarañas): fondo si su color es el del fondo
    for i in range(1, n + 1):
        if i in edge: continue
        m = lab == i
        if m.sum() > 40 and np.linalg.norm(c[m].mean(0) - ref) < 30: bg |= m
    fg = ~bg
    fl, fn = ndimage.label(fg, structure=np.ones((3, 3)))
    if not fn: return None
    areas = ndimage.sum(fg, fl, range(1, fn + 1)); big = int(np.argmax(areas)) + 1
    ys, xs = np.where(fl == big); bx0, bx1, by0, by1 = xs.min(), xs.max(), ys.min(), ys.max()
    pw, ph = (bx1 - bx0) * 0.15 + 6, (by1 - by0) * 0.15 + 6
    keep = np.zeros_like(fg)
    for i, a in enumerate(areas, 1):
        if a < 12: continue
        yy, xx = np.where(fl == i)
        if i != big and (yy.max() - yy.min() <= 3 or xx.max() - xx.min() <= 3): continue   # líneas de separación de casillas
        if i == big or (xx.max() >= bx0 - pw and xx.min() <= bx1 + pw and yy.max() >= by0 - ph and yy.min() <= by1 + ph): keep |= fl == i
    ys, xs = np.where(keep)
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    rgb = c[y0:y1, x0:x1].copy(); al = keep[y0:y1, x0:x1].astype(np.float32)
    # borde sin reflejo verde
    edge_px = al.astype(bool) & ~ndimage.binary_erosion(al.astype(bool))
    g = rgb[..., 1]; lim = np.maximum(rgb[..., 0], rgb[..., 2]) + 10
    rgb[..., 1] = np.where(edge_px & (g > lim), lim, g)
    return Image.fromarray(np.dstack([rgb, al * 255]).clip(0, 255).astype(np.uint8))


def shrink(img, w2, h2):
    arr = np.asarray(img).astype(np.float32) / 255
    pm = arr.copy(); pm[..., :3] *= pm[..., 3:4]
    o = np.asarray(Image.fromarray((pm * 255).astype(np.uint8)).resize((w2, h2), Image.LANCZOS)).astype(np.float32) / 255
    al = o[..., 3:4]; rgb = np.where(al > 0, o[..., :3] / np.maximum(al, 1e-4), 0); al = np.where(al < 0.14, 0, al)
    out = (np.dstack([rgb, al]).clip(0, 1) * 255).astype(np.uint8)
    # restos de la línea de la cuadrícula: fila/columna del borde casi llena y medio transparente
    for _ in range(3):
        for sl in ((-1, slice(None)), (0, slice(None)), (slice(None), 0), (slice(None), -1)):
            a = out[sl][..., 3]
            if (a > 0).mean() > 0.6 and np.median(a[a > 0]) < 170: out[sl] = 0
    return Image.fromarray(out)


def target(info):
    """Tamaño en el juego (lado mayor, en píxeles base): algo más grande que hoy, con mínimo y máximo."""
    cur = max(info['w'], info['h'])
    if info['boss']: return int(min(150, max(70 if info['art'] == 'hum' else 64, cur * 1.15)))
    return int(min(64, max(30, cur * 1.15)))


def main():
    sizes = json.load(open(os.path.join(REF, 'tamanos_actuales.json')))
    muestra = sys.argv[sys.argv.index('--muestra') + 1] if '--muestra' in sys.argv else None
    if muestra: os.makedirs(muestra, exist_ok=True)
    lines = ['// 7.11: dibujos HD de jefes y enemigos rediseñados por Sergio. Generado por tools/art/enemigos711_pack.py (no editar a mano).',
             'const V711_SRC = {']
    total = 0
    for hoja, filas in HOJAS.items():
        im = np.asarray(Image.open(os.path.join(REF, hoja)).convert('RGB'))
        for (y0, y1), xs, ids in filas:
            for i, id_ in enumerate(ids):
                if not id_: continue
                img = cut(im[y0 + 4:y1 - 4, xs[i] + 3:xs[i + 1] - 3])   # sin las líneas de la cuadrícula
                T = target(sizes[id_]); k = 2 * T / max(img.size)
                k = min(k, 1.0)                                 # nunca agrandar el dibujo original
                w2, h2 = max(2, round(img.width * k)), max(2, round(img.height * k))
                out = shrink(img, w2, h2)
                buf = io.BytesIO(); out.save(buf, 'WEBP', lossless=True, quality=100, method=6); total += len(buf.getvalue())
                lines.append(f"  '{id_}': 'data:image/webp;base64,{base64.b64encode(buf.getvalue()).decode()}',")
                if muestra: out.save(os.path.join(muestra, id_ + '.png'))
                print(f'{id_:20s} {img.size} -> {out.size}  {len(buf.getvalue())} B')
    lines.append('};')
    open(OUT, 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
    print('escrito', os.path.relpath(OUT, ROOT), round(total / 1024), 'KB')


if __name__ == '__main__':
    main()
