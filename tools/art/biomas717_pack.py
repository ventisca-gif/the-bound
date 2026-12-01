"""7.17: texturas de biomas (tools/art/ref/biomas/v2/, hechas por ChatGPT a partir del collage aprobado por Sergio).

Uso: python3 tools/art/biomas717_pack.py  → escribe src/6zzzzzzzzzz_v717_a_biomas_data.js (PNG en base64, sin cambios).
"""
import base64, glob, os
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
REF = os.path.join(ROOT, 'tools', 'art', 'ref', 'biomas', 'v2')
OUT = os.path.join(ROOT, 'src', '6zzzzzzzzzz_v717_a_biomas_data.js')
lines = ['// 7.17: texturas de biomas (64 × 64). Generado por tools/art/biomas717_pack.py (no editar a mano).', 'const V717_SRC = {']
for f in sorted(glob.glob(os.path.join(REF, '*.png'))):
    k = os.path.basename(f)[:-4]
    lines.append(f"  '{k}': 'data:image/png;base64,{base64.b64encode(open(f, 'rb').read()).decode()}',")
lines.append('};')
open(OUT, 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
print('escrito', os.path.relpath(OUT, ROOT), len(lines) - 3, 'texturas')
