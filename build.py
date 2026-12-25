import glob, os, re, sys, fnmatch
src = sorted(glob.glob('src/*.js'))
# Edición Play Store (python3 build.py --play): versión aparte, sin Japón, One Piece, frutas, Transmutador ni actualizador.
# Quita los archivos de tools/play/excluir.txt y añade tools/play/src/ (pre_*.js al principio, post_*.js antes de
# zz_hooks_fin.js). Escribe dist/play.html y dist/play_test.html; no toca dist/thebound.html, dist/test.html ni update/.
PLAY = '--play' in sys.argv
if PLAY:
    pats = [l.strip() for l in open('tools/play/excluir.txt', encoding='utf-8') if l.strip() and not l.startswith('#')]
    quit_ = [f for f in src if any(fnmatch.fnmatch(os.path.basename(f), p) for p in pats)]
    src = [f for f in src if f not in quit_]
    pre_ = sorted(glob.glob('tools/play/src/pre_*.js')); post_ = sorted(glob.glob('tools/play/src/post_*.js'))
    i0 = next(i for i, f in enumerate(src) if os.path.basename(f) > '00h_hooks.js'); src[i0:i0] = pre_
    iz = next(i for i, f in enumerate(src) if os.path.basename(f) == 'zz_hooks_fin.js'); src[iz:iz] = post_
    print('edición Play Store:', len(quit_), 'archivos fuera')
js = '\n'.join('/*@F ' + os.path.basename(f) + '*/\n' + open(f, encoding='utf-8').read() for f in src)  # 7.52: marcas de archivo para tools/i18n/ml.js
# 7.51: sin idioma elegido, el de primera vez sale del teléfono (español si empieza por «es»; si no, inglés).
# Las partidas que ya existían (claves thebound*/tb* en localStorage) se quedan en español. Playwright (navigator.webdriver) sigue en español.
# ---- idioma inglés (v3.6): cada texto traducible se convierte en (LANG_EN ? "inglés" : "español") con tools/i18n/tr.js ----
import json, shutil, subprocess, tempfile
EN = 'tools/i18n/en.json'
if os.path.exists(EN) and shutil.which('node'):
    with tempfile.TemporaryDirectory() as td:
        a, b = os.path.join(td, 'in.js'), os.path.join(td, 'out.js'); open(a, 'w', encoding='utf-8').write(js)
        r = subprocess.run(['node', 'tools/i18n/tr.js', 'apply', a, EN, b], capture_output=True, text=True)
        if r.returncode: print(r.stderr); raise SystemExit('fallo al traducir')
        js = open(b, encoding='utf-8').read(); print(r.stdout.strip())
        # 7.52: idiomas extra (tools/i18n/ml.js numera el inglés; tools/i18n/<idioma>.json = {inglés: traducción})
        c, kf = os.path.join(td, 'ml.js'), os.path.join(td, 'keys.json')
        r = subprocess.run(['node', 'tools/i18n/ml.js', 'apply', b, c, kf], capture_output=True, text=True)
        if r.returncode: print(r.stderr); raise SystemExit('fallo en los idiomas extra')
        js = open(c, encoding='utf-8').read(); print(r.stdout.strip()); ML_KEYS = json.load(open(kf, encoding='utf-8'))
        tpl_en = subprocess.run(['node', 'tools/i18n/tr.js', 'html', EN, 'template.html'], capture_output=True, text=True).stdout or '{}'
else:
    print('AVISO: sin tools/i18n/en.json o sin node -> el juego se compila solo en español'); tpl_en = '{}'
# 7.52: reemplazos de la edición Play (tools/play/reemplazos.txt), también para los diccionarios de idiomas
REPL = []
if PLAY and os.path.exists('tools/play/reemplazos.txt'):
    for l in open('tools/play/reemplazos.txt', encoding='utf-8'):
        l = l.rstrip('\n')
        if l.strip() and not l.startswith('#') and ' => ' in l: REPL.append(tuple(l.split(' => ', 1)))
def _repl(t):
    for a, b in REPL: t = t.replace(a, b)
    return t
# 7.52: diccionarios de los idiomas extra, comprimidos (deflate + base64) y alineados con los ids de ml.js
import zlib, base64
def _pk(o):
    c = zlib.compressobj(9, zlib.DEFLATED, -15); d = c.compress(json.dumps(o, ensure_ascii=False, separators=(',', ':')).encode('utf-8')) + c.flush(); return base64.b64encode(d).decode('ascii')
ML_LANGS = ['pt', 'ja', 'tr', 'fr', 'de']
try: ML_KEYS
except NameError: ML_KEYS = []
for _v in json.loads(tpl_en).values():   # textos de la página HTML (I18N_TPL): se traducen con i18nRun
    if _v not in ML_KEYS: ML_KEYS.append(_v)
# 7.53: textos extra que ml.js no saca (nombres en tablas de datos…): se traducen con i18nRun al pintarse
for _f in sorted(glob.glob('tools/i18n/ml/extra_*.json')):
    for _v in json.load(open(_f, encoding='utf-8')):
        if _v not in ML_KEYS: ML_KEYS.append(_v)
# 7.52: en Play, fuera del diccionario los textos ingleses con nombres de franquicias (tools/play/franquicias.txt)
FQ_OUT = set()
if PLAY and os.path.exists('tools/play/franquicias.txt'):
    _fq = [l.strip() for l in open('tools/play/franquicias.txt', encoding='utf-8') if l.strip() and not l.startswith('#')]
    _fr = re.compile('(?<![A-Za-zÁÉÍÓÚÜáéíóúüñÑ_])(' + '|'.join(re.escape(t) for t in sorted(_fq, key=len, reverse=True)) + ')(?![A-Za-zÁÉÍÓÚÜáéíóúüñÑ_])')
    FQ_OUT = {k for k in ML_KEYS if _fr.search(k)}   # con el nombre en el inglés original; las traducciones se miran abajo
    print('idiomas extra: textos con franquicias', len(FQ_OUT))
pk, ntr = {'keys': _pk([('' if k in FQ_OUT and _fr.search(_repl(k)) else _repl(k)) for k in ML_KEYS])}, {}
for lg in ML_LANGS:
    f = 'tools/i18n/' + lg + '.json'; Dl = json.load(open(f, encoding='utf-8')) if os.path.exists(f) else {}
    arr = [(_repl(Dl[k]) if k in Dl and not (k in FQ_OUT and _fr.search(_repl(Dl[k]))) else None) for k in ML_KEYS]; ntr[lg] = sum(1 for x in arr if x is not None); pk[lg] = _pk(arr)
print('idiomas extra:', ', '.join('%s %d/%d' % (lg, ntr[lg], len(ML_KEYS)) for lg in ML_LANGS), '· datos', sum(len(v) for v in pk.values()) // 1024, 'KB')
pre = ("const I18N_PK = " + json.dumps(pk) + ";\n" + open('tools/i18n/lang_pre.js', encoding='utf-8').read() + "\n"
       "const I18N_TPL = " + tpl_en + ";\n")
bufandin = ''.join(open('assets/bufandin.b64', encoding='ascii').read().split()) if os.path.exists('assets/bufandin.b64') else ''
if not bufandin: print('AVISO: falta assets/bufandin.b64 (está en el repositorio de GitHub)')
js = pre + js.replace('__BUFANDIN_PNG__', bufandin)
assert '</script' not in js.lower(), 'script close tag inside js'
tpl = open('template.html', encoding='utf-8').read()
# Edición Play Store: reemplazos de texto (tools/play/reemplazos.txt, una línea «viejo => nuevo») en el juego y la plantilla
if PLAY and os.path.exists('tools/play/reemplazos.txt'):
    nrep = 0
    for l in open('tools/play/reemplazos.txt', encoding='utf-8'):
        l = l.rstrip('\n')
        if not l.strip() or l.startswith('#') or ' => ' not in l: continue
        a, b = l.split(' => ', 1); nrep += js.count(a) + tpl.count(a); js = js.replace(a, b); tpl = tpl.replace(a, b)
    print('reemplazos de texto:', nrep)
# fuente Pixelify Sans (SIL OFL, assets/PixelifySans-OFL.txt) incrustada para que la APK sin internet se vea igual que el artefacto
FONT_SYS = '/mnt/skills/examples/canvas-design/canvas-fonts/PixelifySans-Medium.ttf'
if not os.path.exists('assets/pixelify.b64') and os.path.exists(FONT_SYS):
    import base64; os.makedirs('assets', exist_ok=True); open('assets/pixelify.b64', 'w').write(base64.b64encode(open(FONT_SYS, 'rb').read()).decode())
fnt = open('assets/pixelify.b64').read().strip() if os.path.exists('assets/pixelify.b64') else ''
tpl = tpl.replace('/*__FONT__*/', ("@font-face{font-family:'Pixelify Sans';src:url(data:font/ttf;base64," + fnt + ") format('truetype');font-weight:400 700;font-display:block}") if fnt else '')
land = open('assets/ui_land.b64').read().strip() if os.path.exists('assets/ui_land.b64') else ''
if land: tpl = tpl.replace('--land:none;', '--land:url(data:image/png;base64,' + land + ');', 1)
# 7.26: solo caracteres Latin-1 en la página. Chrome guarda en IndexedDB a 2 bytes por carácter los textos que tienen
# algún carácter > U+00FF, y el actualizador guarda así la página descargada: pasó del límite (~133 MB) y fallaba.
# Con escapes \uXXXX (pares sustitutos para emojis) el texto se guarda a 1 byte por carácter; el juego se ve igual.
def _u16(m):
    b = m.group().encode('utf-16-le'); return ''.join('\\u%02x%02x' % (b[i + 1], b[i]) for i in range(0, len(b), 2))
assert not re.search(r'\\[^\x00-\xff]', js), 'barra invertida antes de un carácter no Latin-1'
js = re.sub(r'[^\x00-\xff]', _u16, js)
# 8.24: sin comentarios ni espacios que sobran (GitHub no admite archivos de más de 100 MiB). compacta.js comprueba que el
# programa queda idéntico pieza a pieza; si no, falla y se para aquí.
if shutil.which('node'):
    with tempfile.TemporaryDirectory() as td:
        a, b = os.path.join(td, 'in.js'), os.path.join(td, 'out.js'); open(a, 'w', encoding='utf-8', newline='').write(js)
        r = subprocess.run(['node', '--max-old-space-size=6000', 'tools/dev/compacta.js', a, b], capture_output=True, text=True)
        if r.returncode: print(r.stderr); raise SystemExit('fallo al compactar')
        js = open(b, encoding='utf-8', newline='').read(); print(r.stdout.strip())
out = tpl.replace('/*__GAME__*/', js)
# Photon Realtime SDK (online por internet) solo en la APK/test: el artefacto de claude.ai bloquea servidores externos
SDK = 'vendor/photon-realtime-4.3.2.js'  # npm photon-realtime 4.3.2 (Exit Games) sin el final para Node (require('ws')/module.exports)
sdk = open(SDK, encoding='utf-8').read() if os.path.exists(SDK) else ''
if not sdk: print('AVISO: falta', SDK, '-> la APK se compila SIN online por internet (pide el archivo a Sergio)')
assert '</script' not in sdk.lower()
assert not re.search(r'[^\x00-\xff]', out + sdk), 'carácter no Latin-1 en la plantilla o el SDK (usa &#x...; o \\XXXX en CSS)'
os.makedirs('dist', exist_ok=True)
OUTN = 'play' if PLAY else 'thebound'
open('dist/' + OUTN + '.html', 'w', encoding='utf-8').write(out.replace('<!--__PHOTON__-->', ''))
out = out.replace('<!--__PHOTON__-->', ('<script>' + sdk + '</script>') if sdk else '')
# test page with doctype wrapper (simulating the artifact skeleton)
test = '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"></head><body>' + out + '</body></html>'
open('dist/' + ('play_test' if PLAY else 'test') + '.html', 'w', encoding='utf-8').write(test)
print('files', len(src), 'js bytes', len(js), 'html bytes', len(out))
