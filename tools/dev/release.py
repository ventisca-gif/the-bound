"""Prepara una versión nueva para el actualizador interno del juego.

Uso:  python3 tools/dev/release.py [--no-build]

1. Compila el juego (python3 build.py) salvo con --no-build.
2. Lee GAME_VER, GAME_BUILD, UPD_MIN_APK y CHANGELOG de src/6zv_update.js.
3. Escribe update/thebound.html (la página del APK sin las hojas de los enemigos), sus paquetes update/*.pak (8.26) y
   update/version.json (versión, tamaño, SHA-256, paquetes y novedades).

Después hay que subir la carpeta update/ a la rama main de GitHub: los teléfonos leen
https://raw.githubusercontent.com/<repo>/main/update/version.json.
El APK se compila aparte con tools/apk/build_apk.py y la clave de siempre.
"""
import base64, glob, gzip, hashlib, json, os, re, struct, subprocess, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SRC = os.path.join(ROOT, 'src', '6zv_update.js')
OUT = os.path.join(ROOT, 'update')


def game_info():
    s = open(SRC, encoding='utf-8').read()
    build = int(re.search(r"GAME_BUILD\s*=\s*(\d+)", s).group(1))
    ver = re.search(r"GAME_VER\s*=\s*'([^']+)'", s).group(1)
    min_apk = int(re.search(r"UPD_MIN_APK\s*=\s*(\d+)", s).group(1))
    cl = json.loads(s.split('/*CL*/', 1)[1].split('/*CL_END*/', 1)[0])
    return build, ver, min_apk, cl


def paquetes(html):
    """8.26 · juego en paquetes: saca de la página las hojas de los enemigos (PX3_SRC) y las deja en update/*.pak, un
    paquete por archivo de datos de src/. Así una tanda nueva no obliga a bajar otra vez las anteriores. El nombre lleva
    el SHA-256, así que un paquete que no cambia conserva su archivo. Formato y lectura: «juego en paquetes» en 6zv_update.js."""
    t = html.decode('utf-8'); D = {}
    def saca(m):
        D[m.group(2) or m.group(3)] = base64.b64decode(m.group(4)); return m.group(1) + '@?' + (m.group(2) or m.group(3)) + "'"
    t = re.sub(r"(PX3_SRC(?:\.(\w+)|\['([^']+)'\])=\{[^{}]*?\bsrc:')data:image/webp;base64,([A-Za-z0-9+/=]+)'", saca, t)
    lista = []
    for f in sorted(glob.glob(os.path.join(ROOT, 'src', '*_data*.js'))):
        ids = [a or b for a, b in re.findall(r"^PX3_SRC(?:\.(\w+)|\['([^']+)'\]) = \{", open(f, encoding='utf-8').read(), re.M)]
        if not ids: continue
        ix, blob = {}, b''
        for i in ids: ix[i] = [len(blob), len(D[i])]; blob += D.pop(i); assert t.count("'@?" + i + "'") == 1, i; t = t.replace("'@?" + i + "'", "'@%d'" % len(lista))
        j = json.dumps(ix, ensure_ascii=False, separators=(',', ':')).encode('utf-8'); b = b'TBPK' + struct.pack('<I', len(j)) + j + blob; h = hashlib.sha256(b).hexdigest()
        lista.append(({'f': 'enemigos-%s.pak' % h[:12], 'n': len(b), 'h': h}, b))
    if D or '@?' in t: raise SystemExit('Hojas sin paquete: ' + ', '.join(D))
    assert lista and t.count('const UPD_PACKS=[];') == 1
    return t.replace('const UPD_PACKS=[];', 'const UPD_PACKS=' + json.dumps([p for p, _ in lista]) + ';').encode('utf-8'), lista


def main():
    if '--no-build' not in sys.argv:
        subprocess.run([sys.executable, 'build.py'], cwd=ROOT, check=True)
    build, ver, min_apk, cl = game_info()
    entry = cl[0]
    if entry.get('v') != ver or entry.get('b') != build:
        raise SystemExit(f'La primera entrada de CHANGELOG ({entry.get("v")}, {entry.get("b")}) no coincide con GAME_VER/GAME_BUILD ({ver}, {build}).')
    html = open(os.path.join(ROOT, 'dist', 'test.html'), 'rb').read()
    # igual que la página del APK (tools/apk/build_apk.py)
    html = html.replace(b'initial-scale=1,viewport-fit=cover', b'initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover', 1)
    found = re.search(rb'GAME_BUILD\s*=\s*(\d+)', html)
    if not found or int(found.group(1)) != build:
        raise SystemExit('dist/test.html no tiene GAME_BUILD = %d: vuelve a compilar.' % build)
    completa = len(html); html, packs = paquetes(html)
    if max([len(html)] + [p['n'] for p, _ in packs]) >= 100 * 1024 * 1024:   # 8.24: GitHub rechaza el push entero
        raise SystemExit('La página pesa %.2f MB y GitHub no admite archivos de más de 104,85 MB: aligera (tools/dev/comprimir_img.py) o parte el juego en paquetes (ver docs/NOTAS.md).' % (len(html) / 1e6))
    os.makedirs(OUT, exist_ok=True)
    try: antes = [p['f'] for p in json.load(open(os.path.join(OUT, 'version.json'), encoding='utf-8')).get('packs', [])]
    except (OSError, ValueError): antes = []
    for p, b in packs: open(os.path.join(OUT, p['f']), 'wb').write(b)
    viva = {p['f'] for p, _ in packs} | set(antes)   # se conservan los de la versión anterior: puede haber teléfonos a medio bajar
    for f in glob.glob(os.path.join(OUT, '*.pak')):
        if os.path.basename(f) not in viva: os.remove(f)
    open(os.path.join(OUT, 'thebound.html'), 'wb').write(html)
    # 6.56: copia comprimida para los teléfonos con 6.56 o más (descargan ~40 % menos). Los de antes siguen usando
    # thebound.html, así que hay que subir los dos.
    gz = gzip.compress(html, 9, mtime=0)
    open(os.path.join(OUT, 'thebound.html.gz'), 'wb').write(gz)
    info = {
        'build': build, 'ver': ver, 'date': entry.get('d', ''), 'file': 'thebound.html',
        'size': len(html), 'sha256': hashlib.sha256(html).hexdigest(), 'minApk': min_apk,
        'gz': 'thebound.html.gz', 'gzSize': len(gz), 'gzSha256': hashlib.sha256(gz).hexdigest(),
        'packs': [p for p, _ in packs],
        'apk': 'https://github.com/ventisca-gif/the-bound-update/releases/latest',
        'notes': {'es': entry.get('es', []), 'en': entry.get('en', [])},
    }
    open(os.path.join(OUT, 'version.json'), 'w', encoding='utf-8').write(json.dumps(info, ensure_ascii=False, indent=1) + '\n')
    print('update', ver, 'build', build, 'bytes', len(html), 'gz', len(gz), 'sha256', info['sha256'][:16] + '…')
    print('paquetes', [(p['f'], p['n']) for p, _ in packs], 'página completa (APK)', completa)
    if len(html) > 140e6: print('AVISO: más de 140 MB; el actualizador acepta hasta 150 MB')


if __name__ == '__main__':
    main()
