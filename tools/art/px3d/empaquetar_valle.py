"""8.53: python3 hornear_todo.py CARPETA bw_leviacoraza,bw_amasijo && python3 empaquetar_valle.py CARPETA"""
import base64, json, os, sys
import numpy as np
from PIL import Image
c0 = sys.argv[1]; o = "// 8.53 (solo APK): jefe del lago y criaturas del pantano de Bellwood (tools/art/px3d/modelos_30_valle.py y empaquetar_valle.py). No editar a mano.\n"; B = lambda p: 'data:image/webp;base64,' + base64.b64encode(open(p, 'rb').read()).decode()
for i in ('bw_leviacoraza', 'bw_amasijo'):
    c = c0 + '/' + i; q = json.load(open(c + '.json')); w, h = q['w'], q['h']; a = np.array(Image.open(c + '.webp').convert('RGBA')); vh = (q['ay'] - int(np.where(a[:h, 15 * w:16 * w, 3].any(1))[0][0])) // 2
    o += "PX3_SRC['%s'] = { w: %d, h: %d, ay: %d, c: 20, vh: %d, cw: %d, pf: 1, mini: '%s', src: '%s' };\n" % (i, w, h, q['ay'], vh, 64 if 'levi' in i else 48, B(c + '.mini.webp'), B(c + '.webp')); print(i, w, h, vh)
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../src/6zzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_v824a_px3_data_ciudad4.js'), 'w').write(o)
