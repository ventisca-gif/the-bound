"""8.45: hoja del Caballero Eterno → src/…_v824a_px3_data_ciudad.js (aparte de las demás: Play no la lleva).
python3 hornear_todo.py CARPETA bw_caballero && python3 empaquetar_ciudad.py CARPETA"""
import base64, json, os, sys
import numpy as np
from PIL import Image
c = sys.argv[1] + '/bw_caballero'; q = json.load(open(c + '.json')); B = lambda p: 'data:image/webp;base64,' + base64.b64encode(open(p, 'rb').read()).decode()
w, h = q['w'], q['h']; a = np.array(Image.open(c + '.webp').convert('RGBA')); vh = (q['ay'] - int(np.where(a[:h, 15 * w:16 * w, 3].any(1))[0][0])) // 2
r = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../src/6zzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_v824a_px3_data_ciudad.js')
open(r, 'w').write("// 8.45 (solo APK): caballero del castillo de la ciudad nueva (tools/art/px3d/modelos_28_castillo.py). No editar a mano.\nPX3_SRC['bw_caballero'] = { w: %d, h: %d, ay: %d, c: 20, vh: %d, cw: 48, pf: 1, mini: '%s', src: '%s' };\n" % (w, h, q['ay'], vh, B(c + '.mini.webp'), B(c + '.webp')))
