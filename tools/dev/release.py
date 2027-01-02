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
OUT = os.environ.get('TB_OUT') or os.path.join(ROOT, 'update')   # TB_OUT: prueba en otra carpeta sin tocar update/


def game_info():
    s = open(SRC, encoding='utf-8').read()
    build = int(re.search(r"GAME_BUILD\s*=\s*(\d+)", s).group(1))
    ver = re.search(r"GAME_VER\s*=\s*'([^']+)'", s).group(1)
    min_apk = int(re.search(r"UPD_MIN_APK\s*=\s*(\d+)", s).group(1))
    cl = json.loads(s.split('/*CL*/', 1)[1].split('/*CL_END*/', 1)[0])
    return build, ver, min_apk, cl


PAQ_BW = ['v845a', 'v849a', 'v850a', 'v853a', 'v854a', 'v862a']   # datos de Bellwood que van en paquetes


def paquetes(html):
    """8.26 · juego en paquetes: saca de la página las hojas de los enemigos (PX3_SRC) y las deja en update/*.pak, un
    paquete por archivo de datos de src/. Así una tanda nueva no obliga a bajar otra vez las anteriores. El nombre lleva
    el SHA-256, así que un paquete que no cambia conserva su archivo. Formato y lectura: «juego en paquetes» en 6zv_update.js."""
    t = html.decode('utf-8'); D = {}
    def saca(m):
        D[m.group(2) or m.group(3)] = base64.b64decode(m.group(4)); return m.group(1) + '@?' + (m.group(2) or m.group(3)) + "'"
    t = re.sub(r"(PX3_SRC(?:\.(\w+)|\['([^']+)'\])=\{[^{}]*?\bsrc:')data:image/webp;base64,([A-Za-z0-9+/=]+)'", saca, t)
    lista = []; T, V = {}, {}   # lo que se cambia en la página, en una sola pasada
    # 8.91: el móvil acepta 40 paquetes; los archivos pequeños de enemigos (< 700 KB) van juntos en uno solo
    F = []
    for f in sorted(glob.glob(os.path.join(ROOT, 'src', '*_data*.js'))):
        ids = [a or b for a, b in re.findall(r"^PX3_SRC(?:\.(\w+)|\['([^']+)'\]) = \{", open(f, encoding='utf-8').read(), re.M)]
        if ids: F.append((os.path.getsize(f) < 700000, ids))
    for ids in [i for chico, i in F if not chico] + [[x for chico, i in F if chico for x in i]]:
        ix, blob = {}, b''
        for i in ids: ix[i] = [len(blob), len(D[i])]; blob += D.pop(i); T[i] = "'@%d'" % len(lista)
        j = json.dumps(ix, ensure_ascii=False, separators=(',', ':')).encode('utf-8'); b = b'TBPK' + struct.pack('<I', len(j)) + j + blob; h = hashlib.sha256(b).hexdigest()
        lista.append(({'f': 'enemigos-%s.pak' % h[:12], 'n': len(b), 'h': h}, b))
    # 8.91: las cinco auras grandes del Armario (10 MB) también salen de la página: «AURA681_X.pk = '@<paquete>:<número>'», las carga pkImg
    ix, blob = {}, b''
    def aura(m):
        nonlocal blob
        d = base64.b64decode(m.group(2)); k = str(len(ix)); ix[k] = [len(blob), len(d)]; blob += d; return "%s.pk='@%d:%s'" % (m.group(1), len(lista), k)
    t = re.sub(r"(AURA681_[A-Z]+)\.src='data:image/webp;base64,([A-Za-z0-9+/=]+)'", aura, t); assert len(ix) == 5, 'auras'
    j = json.dumps(ix, separators=(',', ':')).encode('utf-8'); b = b'TBPK' + struct.pack('<I', len(j)) + j + blob; h = hashlib.sha256(b).hexdigest()
    lista.append(({'f': 'enemigos-%s.pak' % h[:12], 'n': len(b), 'h': h}, b))
    # 8.53: también las hojas del Transmutador y los dibujos de Bellwood, con «@<paquete>:<número>» (la miniatura y los iconos se quedan dentro)
    # el móvil acepta 40 paquetes como mucho: las hojas del Transmutador van de cuatro en cuatro
    H = sorted(glob.glob(os.path.join(ROOT, 'src', '*_transmutador_zz_*_hoja*.js')), key=lambda f: (any(k in f for k in ('hoja_zarcofago', 'hoja_rastrueno', 'hoja_trifauces', 'hoja_argos')), 'skins_hoja' in f, any(k in f for k in ('hoja_volcan', 'hoja_ciclon', 'hoja_arrecife', 'hoja_aullido', 'hoja_grandote')), f))   # las de la 8.70, las skins y las de la 8.80, al final: así los paquetes de antes no cambian y nadie los vuelve a bajar
    # 8.90: se llegó a 40. Lo nuevo va en un paquete por forma (NUEVAS) y los pequeños de Bellwood se juntan; los demás quedan idénticos
    NUEVAS = ['hoja_gigarrex', 'hoja_simiarana', 'hoja_cromalux', 'hoja_boreal', 'hoja_plasmo']
    N = [[f for f in H if k in f] for k in NUEVAS]; H = [f for f in H if not any(k in f for k in NUEVAS)]
    BW = [f for v in PAQ_BW for f in glob.glob(os.path.join(ROOT, 'src', '*_%s_*data.js' % v))]; chicos = [f for f in BW if os.path.getsize(f) < 1000000]
    for G in [H[i:i + 4] for i in range(0, len(H), 4)] + [[f] for f in BW if f not in chicos] + [chicos] + N:
        U = []
        for f in G:
            s = open(f, encoding='utf-8').read(); U += re.findall(r'\bsrc: ?"data:image/webp;base64,([A-Za-z0-9+/=]+)"', s) if '_hoja' in f else [u for u in re.findall(r'"data:image/webp;base64,([A-Za-z0-9+/=]+)"', s) if len(u) > 8000]
        ix, blob = {}, b''; assert U, G
        for k, u in enumerate(dict.fromkeys(U)):
            b = base64.b64decode(u); ix[str(k)] = [len(blob), len(b)]; blob += b; V[u] = '@%d:%d' % (len(lista), k)
        j = json.dumps(ix, separators=(',', ':')).encode('utf-8'); b = b'TBPK' + struct.pack('<I', len(j)) + j + blob; h = hashlib.sha256(b).hexdigest()
        lista.append(({'f': 'enemigos-%s.pak' % h[:12], 'n': len(b), 'h': h}, b))
    assert len(lista) <= 40, 'demasiados paquetes'
    n = [0, set()]
    def pon(m): n[0] += 1; return T[m.group(1)]
    t = re.sub(r"'@\?([^']+)'", pon, t); assert n[0] == len(T)
    def uri(m):
        if m.group(1) in V: n[1].add(m.group(1)); return V[m.group(1)]
        return m.group(0)
    t = re.sub(r'data:image/webp;base64,([A-Za-z0-9+/=]+)', uri, t); assert len(n[1]) == len(V), 'dibujos que no están en la página'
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
