# Escenas de los jefes: jefes_*.txt -> src/…_v831_escenas_data.js (L2 español/inglés) y tools/i18n/{pt,ja,tr,fr,de}.json
import json, glob, os, sys
os.chdir(os.path.dirname(os.path.abspath(__file__)) + '/../../..')
L = ['es', 'en', 'pt', 'ja', 'tr', 'fr', 'de']; tr = {k: json.load(open(f'tools/i18n/{k}.json', encoding='utf-8')) for k in L[2:]}
esc = {}; cur = None; mal = 0
for f in sorted(glob.glob('tools/dev/escenas/*.txt')):
    for n, l in enumerate(open(f, encoding='utf-8'), 1):
        l = l.rstrip('\n')
        if not l or l[0] == '#': continue
        if l[0] == '@': cur = l[1:]; assert cur not in esc, cur; esc[cur] = []; continue
        p = l.split('|'); assert len(p) == 8 and all(p), (f, n, len(p)); esc[cur].append(p)
        for k, v in zip(L[2:], p[3:]):
            if v == p[2]: continue
            if tr[k].get(p[2], v) != v: mal += 1; print('OJO', k, p[2][:40], '|', tr[k][p[2]][:40], '|', v[:40])
            tr[k][p[2]] = v
q = lambda s: "'" + s.replace('\\', '\\\\').replace("'", "\\'") + "'"
o = ['// 8.31 · textos de las escenas de los jefes (generado por tools/dev/escenas/gen.py: no editar a mano)',
     '// [quién, texto]: B jefe, P jugador, N narrador, ? respuesta para elegir, 1/2 lo que contesta el jefe a cada una', 'const ESJ = {']
for k, v in esc.items():
    o.append(f'  {k}: [' + ',\n    '.join(f"['{p[0]}', L2({q(p[1])}, {q(p[2])})]" if p[1] != p[2] else f"['{p[0]}', {q(p[1])}]" for p in v) + '],')
o.append('};')
open('src/6zzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_v831a_escenas_data.js', 'w', encoding='utf-8').write('\n'.join(o) + '\n')
for k in tr:
    open(f'tools/i18n/{k}.json', 'w', encoding='utf-8').write('{\n' + ',\n'.join(json.dumps(a, ensure_ascii=False) + ': ' + json.dumps(b, ensure_ascii=False) for a, b in tr[k].items()) + '\n}\n')
print(len(esc), 'jefes', sum(map(len, esc.values())), 'frases', 'conflictos', mal)
