"""Edición Play Store: genera tools/play/src/pre_01_stubs.js con funciones vacías para las funciones globales que solo
estaban en los archivos quitados (tools/play/excluir.txt) y que el resto del juego todavía nombra.
Uso: python3 tools/play/stubs.py (antes de python3 build.py --play)."""
import glob, os, fnmatch, re
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); os.chdir(ROOT)
src = sorted(glob.glob('src/*.js')); pats = [l.strip() for l in open('tools/play/excluir.txt') if l.strip() and not l.startswith('#')]
out = [f for f in src if any(fnmatch.fnmatch(os.path.basename(f), p) for p in pats)]; keep = [f for f in src if f not in out]
fn = {}
for f in out:
    s = open(f, encoding='utf-8').read()
    for m in re.finditer(r'^function\s+([A-Za-z_$][\w$]*)', s, re.M): fn[m.group(1)] = os.path.basename(f)
    # también las funciones flecha y function() asignadas a una constante global
    for m in re.finditer(r'^(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?(?:function\b|\([^)]*\)\s*=>|[A-Za-z_$][\w$]*\s*=>)', s, re.M): fn[m.group(1)] = os.path.basename(f)
kdefs = set()
for f in keep:
    for m in re.finditer(r'(?:const|let|var|function)\s+([A-Za-z_$][\w$]*)', open(f, encoding='utf-8').read()): kdefs.add(m.group(1))
for f in glob.glob('tools/play/src/*.js'):
    if f.endswith('pre_01_stubs.js'): continue
    for m in re.finditer(r'(?:const|let|var|function)\s+([A-Za-z_$][\w$]*)', open(f, encoding='utf-8').read()): kdefs.add(m.group(1))
TOK = re.compile(r'[A-Za-z_$][\w$]*'); used = set()
for f in keep:
    s = open(f, encoding='utf-8').read()
    if len(s) > 2_000_000: continue
    used |= set(TOK.findall(re.sub(r"'[^'\n]*'|\"[^\"\n]*\"", '""', s)))
names = sorted(k for k in fn if k in used and k not in kdefs)
vr = {}
for f in out:
    for m in re.finditer(r'^(?:const|let|var)\s+([A-Za-z_$][\w$]*)', open(f, encoding='utf-8').read(), re.M):
        if m.group(1) not in fn: vr[m.group(1)] = os.path.basename(f)
vnames = sorted(k for k in vr if k in used and k not in kdefs and not re.fullmatch(r'[a-z]{1,8}', k))
lines = ['// Edición Play Store: generado por tools/play/stubs.py. Funciones de archivos quitados que el juego aún nombra;', '// no hacen nada (devuelven undefined).']
# las que el juego usa por su resultado no pueden devolver undefined (p. ej. dfNewAbsorb: con undefined la vida era NaN)
BODY = {
    'dfNewAbsorb': '(P, src, d) { return d; }',
    'dawnPx': '(p) { return [(p && p[0] || 0) * 16 + 8, (p && p[1] || 0) * 16 + 8]; }',
    'rmSkin': '(A, s) { const S = (s && s.sk) || (A && A.sk) || SKINS[0]; return Array.from(S).map(c => typeof c === "string" ? C(c) : c); }',
    'baraDodge': '() { return false; }', 'tmActive': '() { return false; }', 'tmFormId': '() { return null; }', 'tmFormName': '() { return ""; }',
}
lines += [f'function {k}{BODY.get(k, "() { }")}   // {fn[k]}' for k in names]
lines += ['// variables de archivos quitados: quedan sin valor (undefined)'] + [f'var {k};   // {vr[k]}' for k in vnames]
open('tools/play/src/pre_01_stubs.js', 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
print(len(names), 'funciones vacías,', len(vnames), 'variables')
