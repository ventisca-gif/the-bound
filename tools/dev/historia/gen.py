# Historia de las partes VI a VIII: *.txt (clave|es|en|pt|ja|tr|fr|de) -> src/…_v868a_hilos_data.js, src/…_v868d_dawn_data.js y tools/i18n/*.json
# En las claves p. ej. bp1.o1, bp1.o2 van en orden. Lo de Dawn va aparte porque no entra en la edición Play Store.
import json, os
os.chdir(os.path.dirname(os.path.abspath(__file__)) + '/../../..')
L = ['es', 'en', 'pt', 'ja', 'tr', 'fr', 'de']; tr = {k: json.load(open(f'tools/i18n/{k}.json', encoding='utf-8')) for k in L[2:]}; mal = 0
q = lambda s: "'" + s.replace('\\', '\\\\').replace("'", "\\'") + "'"
Z = '6' + 'z' * 30
def hacer(ficheros, var, sale, nota):
    global mal
    H = {}
    for f in ficheros:
        for n, l in enumerate(open('tools/dev/historia/' + f, encoding='utf-8'), 1):
            l = l.rstrip('\n')
            if not l or l[0] == '#': continue
            p = l.split('|'); assert len(p) == 8 and all(p), (f, n, len(p)); assert p[0] not in H, p[0]; H[p[0]] = p[1:3]
            for k, v in zip(L[2:], p[3:]):
                if v == p[2]: continue
                if tr[k].get(p[2], v) != v: mal += 1; print('OJO', p[0], k, p[2][:40], '|', tr[k][p[2]][:40], '|', v[:40]); continue
                tr[k][p[2]] = v
    o = [nota, f'const {var} = {{'] + [f'  {q(k)}: L2({q(a)}, {q(b)}),' for k, (a, b) in H.items()] + ['};']
    open('src/' + Z + sale, 'w', encoding='utf-8').write('\n'.join(o) + '\n'); print(sale, len(H))
hacer(['parte6.txt', 'parte7.txt', 'extra67.txt'], 'H68T', '_v868a_hilos_data.js', '// 8.68 · textos de las partes VI y VII (generado por tools/dev/historia/gen.py: no editar a mano)')
hacer(['parte8_dawn.txt'], 'H68D', '_v868d_dawn_data.js', '// 8.68 · Mar de Dawn en la línea del tiempo, solo APK (generado por tools/dev/historia/gen.py: no editar a mano)')
hacer(['senal.txt'], 'H72D', '_v872a_senal_data.js', '// 8.72 · «La señal del Brazalete», historia del Transmutador, solo APK (generado por tools/dev/historia/gen.py: no editar a mano)')
for k in tr:
    open(f'tools/i18n/{k}.json', 'w', encoding='utf-8').write('{\n' + ',\n'.join(json.dumps(a, ensure_ascii=False) + ': ' + json.dumps(b, ensure_ascii=False) for a, b in tr[k].items()) + '\n}\n')
print('conflictos', mal)
