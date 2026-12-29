"""8.68: python3 hornear_todo.py CARPETA tj_hueco && python3 empaquetar_hueco.py CARPETA"""
import base64, json, os, sys
import numpy as np
from PIL import Image
c0 = sys.argv[1]; o = "// 8.68: El Hueco del Telar, jefe de la parte VII (tools/art/px3d/modelos_31_hueco.py y empaquetar_hueco.py). No editar a mano.\n"; B = lambda p: 'data:image/webp;base64,' + base64.b64encode(open(p, 'rb').read()).decode()
for i in ('tj_hueco',):
    c = c0 + '/' + i; q = json.load(open(c + '.json')); w, h = q['w'], q['h']; a = np.array(Image.open(c + '.webp').convert('RGBA')); vh = (q['ay'] - int(np.where(a[:h, 15 * w:16 * w, 3].any(1))[0][0])) // 2
    o += "PX3_SRC['%s'] = { w: %d, h: %d, ay: %d, c: 20, vh: %d, cw: %d, pf: 1, mini: '%s', src: '%s' };\n" % (i, w, h, q['ay'], vh, 64, B(c + '.mini.webp'), B(c + '.webp')); print(i, w, h, vh)
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../src/6zzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_v824a_px3_data_hueco.js'), 'w').write(o)
