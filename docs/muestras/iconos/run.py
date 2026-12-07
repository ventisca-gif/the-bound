import json, sys, os, traceback
os.chdir(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, '.')
from specs import SP
from lib import finish
from PIL import Image

sk = json.load(open('skills.json'))
want = [x['k'] for x in sk if x['cls'] in ('guerrero', 'mago', 'arquero', 'asesino', 'bardo', 'invocador', 'pez')]
missing = [k for k in want if k not in SP]
print('faltan', missing)
only = sys.argv[1:]
os.makedirs('out', exist_ok=True)
done = {}
for k in want:
    if only and k not in only: continue
    if k not in SP: continue
    try: done[k] = finish(SP[k]()); done[k].save(f'out/{k}.png')
    except Exception: print('ERROR', k); traceback.print_exc()
# hojas por clase
names = {x['k']: x['n'] for x in sk}
from PIL import ImageDraw
for cls in ('g', 'm', 'a', 's', 'd', 'i', 'z'):
    ks = [k for k in want if (k.startswith(cls) and k[1:].isdigit()) or k.startswith('ev_' + cls) or (cls == 'd' and k.startswith('ev_b'))]
    ks = [k for k in ks if k in done]
    if not ks: continue
    W = 10; rows = (len(ks) + W - 1) // W
    sh = Image.new('RGB', (W * 52 + 4, rows * 52 + 4), (30, 30, 34))
    for i, k in enumerate(ks): sh.paste(done[k], (4 + (i % W) * 52, 4 + (i // W) * 52), done[k])
    sh.resize((sh.width * 2, sh.height * 2), Image.NEAREST).save(f'hoja_{cls}.png')
print('ok', len(done))
