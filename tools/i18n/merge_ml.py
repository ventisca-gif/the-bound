# merge_ml.py (7.52): une los lotes traducidos tools/i18n/ml/out/*.tsv («id<TAB>pt<TAB>ja<TAB>tr<TAB>fr<TAB>de») con las claves
# inglesas de tools/i18n/ml/keys_*.json y escribe tools/i18n/{pt,ja,tr,fr,de}.json ({inglés: traducción}). Lo que ya
# estaba en esos .json se conserva. Avisa (y no usa) las líneas con variables {…} o etiquetas HTML distintas al inglés.
# Textos nuevos de una versión: python3 tools/i18n/merge_ml.py --nuevos <claves.json> escribe ml/in/ con lo que falta.
import json, glob, os, re, sys
H = os.path.dirname(os.path.abspath(__file__)); M = os.path.join(H, 'ml'); LG = ['pt', 'ja', 'tr', 'fr', 'de']
def jfix(s):   # japonés: espacio tras 、。！？ dentro de la frase, para que los textos del lienzo puedan partir la línea
    return re.sub(r'([、。！？])(?=[^\s、。！？」』）)\]】⏎<])', r'\1 ', s)
tags = lambda s: sorted(re.findall(r'<\s*/?\s*([a-zA-Z0-9]+)', s))
vars_ = lambda s: sorted(re.findall(r'\{[A-Za-z0-9_]+\}', s))
D = {l: (json.load(open(os.path.join(H, l + '.json'), encoding='utf-8')) if os.path.exists(os.path.join(H, l + '.json')) else {}) for l in LG}
if '--nuevos' in sys.argv:
    K = json.load(open(sys.argv[sys.argv.index('--nuevos') + 1], encoding='utf-8')); miss = [k for k in K if any(k not in D[l] for l in LG)]
    print('faltan', len(miss)); raise SystemExit
K = []
for f in sorted(glob.glob(os.path.join(M, 'keys_*.json'))): K = json.load(open(f, encoding='utf-8'))
RUNS = []
for f in sorted(glob.glob(os.path.join(M, 'runs_*.json'))): RUNS = json.load(open(f, encoding='utf-8'))
bad = n = 0
# 7.53: textos extra. ml/in/bNNN.txt con «x<n>\t<en|es>\t<texto>»; los de origen español llevan su inglés en la salida
XIN, EXTRA, ENX = {}, [], {}
for f in sorted(glob.glob(os.path.join(M, 'in', '*.txt'))):
    for line in open(f, encoding='utf-8'):
        q = line.rstrip('\n').split('\t')
        if len(q) == 3 and q[0][:1] == 'x': XIN[q[0]] = (q[1], q[2])
for f in sorted(glob.glob(os.path.join(M, 'out', '*.tsv'))):
    for ln, line in enumerate(open(f, encoding='utf-8'), 1):
        line = line.rstrip('\n')
        if not line.strip(): continue
        p = line.split('\t') if '\t' in line else line.split('¦')   # «¦» vale como separador
        if p[0][:1] == 'x' and p[0][1:].isdigit():   # 7.53: textos extra (fuera del catálogo de ml.js): id¦inglés¦pt¦ja¦tr¦fr¦de
            if len(p) != 7: print('COLUMNAS', os.path.basename(f), ln, line[:80]); bad += 1; continue
            src = XIN.get(p[0])
            if src is None or p[1].strip() in ('', '-'): continue
            k = p[1] if src[0] == 'en' else p[1].strip()
            if src[0] == 'en' and k != src[1]: print('INGLÉS CAMBIADO', p[0], repr(src[1][:60]), repr(k[:60])); bad += 1; continue
            if src[0] == 'es': ENX[src[1]] = k
            if k not in EXTRA: EXTRA.append(k)
            p = [p[0]] + p[2:]
        elif len(p) != 6 or not (p[0].isdigit() or (p[0][:1] == 'r' and p[0][1:].isdigit())): print('COLUMNAS', os.path.basename(f), ln, line[:80]); bad += 1; continue
        k = RUNS[int(p[0][1:])] if p[0][0] == 'r' else (EXTRA[-1] if p[0][0] == 'x' else K[int(p[0])])
        for l, t in zip(LG, p[1:]):
            t = t.replace('⏎', '\n').replace('⇥', '\t')
            if l == 'ja': t = jfix(t)
            if vars_(t) != vars_(k) or tags(t) != tags(k): print('VARIABLES/HTML', os.path.basename(f), p[0], l, repr(k[:60]), repr(t[:60])); bad += 1; continue
            if k[:1] == ' ' and t[:1] != ' ': t = ' ' + t
            if k[-1:] == ' ' and t[-1:] != ' ': t = t + ' '
            D[l][k] = t; n += 1
# textos con HTML: se arman con la traducción de cada tramo de texto (entre etiquetas y en title/placeholder/aria-label/alt)
TAG = re.compile(r'(<[^>]*>)')
def compose(k, Dl):
    out = []
    for seg in TAG.split(k):
        if seg.startswith('<') and seg.endswith('>'):
            def at(m):
                v = m.group(2); c = v.strip()
                if not c or not re.search(r'[A-Za-z]{2}', c): return m.group(0)
                t = Dl.get(c)
                if t is None: raise KeyError(c)
                return '%s="%s"' % (m.group(1), v.replace(c, t))
            out.append(re.sub(r'\b(title|placeholder|aria-label|alt)="([^"]*)"', at, seg)); continue
        c = seg.strip()
        if not c or not re.search(r'[A-Za-z]{2}', re.sub(r'\{\d+\}|&[a-z#0-9]+;', '', c)): out.append(seg); continue
        t = Dl.get(c)
        if t is None: raise KeyError(c)
        out.append(seg.replace(c, t))
    return ''.join(out)
nc = 0
for k in K:
    if '<' not in k or not TAG.search(k): continue
    for l in LG:
        if k in D[l]: continue
        try:
            t = compose(k, D[l])
            if vars_(t) == vars_(k): D[l][k] = t; nc += 1
        except KeyError: pass
print('armados con HTML', nc)
json.dump(EXTRA, open(os.path.join(M, 'extra_7.53.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
if ENX:   # frases que solo estaban en español: su inglés va también a en.json (tr.js las cambia en el código)
    EN = json.load(open(os.path.join(H, 'en.json'), encoding='utf-8')); EN.update({a: b for a, b in ENX.items() if a not in EN})
    json.dump(EN, open(os.path.join(H, 'en.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0, sort_keys=True)
print('extra', len(EXTRA), '· inglés nuevo', len(ENX))
for l in LG: json.dump(D[l], open(os.path.join(H, l + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0, sort_keys=True)
print('traducciones', n, 'avisos', bad, '·', ', '.join('%s %d/%d' % (l, sum(1 for k in K if k in D[l]), len(K)) for l in LG))
