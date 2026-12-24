"""Edición Play Store con compras y anuncios: arma dist/TheBound-play.aab con Gradle (tools/play/android).

Uso:  python3 tools/play/build_gradle.py --sdk CARPETA_ANDROID_SDK [--firmar]

Sustituye a build_aab.py (que sigue sirviendo para un AAB sin compras ni anuncios). No toca el APK original,
tools/apk/ ni el actualizador. El paquete sigue siendo com.thebound.play y la actividad com.thebound.game.MainActivity,
así que se instala ENCIMA de las 1.0.x anteriores y las partidas se conservan.

CARPETA_ANDROID_SDK: un SDK de Android con platforms;android-36 y build-tools;36.0.0 (sdkmanager).
Lee la versión de tools/play/src/pre_02_version.js y los IDs de AdMob/productos de tools/play/monetizacion.json.
Firma con la clave de subida de Play igual que build_aab.py (THEBOUND_PLAY_KEYSTORE, THEBOUND_PLAY_PASSWORD).
"""
import json, os, shutil, subprocess, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
sys.path.insert(0, os.path.dirname(__file__))
from build_aab import play_version  # noqa: E402

AND = os.path.join(ROOT, 'tools', 'play', 'android')


def main():
    a = sys.argv
    sdk = a[a.index('--sdk') + 1] if '--sdk' in a else os.environ.get('ANDROID_HOME', '')
    if not os.path.isdir(os.path.join(sdk, 'platforms', 'android-36')): raise SystemExit('Falta un SDK de Android con platforms;android-36 en --sdk')
    vc, vn = play_version()
    cfg = json.load(open(os.path.join(ROOT, 'tools', 'play', 'monetizacion.json'), encoding='utf-8'))
    html = open(os.path.join(ROOT, 'dist', 'play_test.html'), 'rb').read().replace(b'initial-scale=1,viewport-fit=cover', b'initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover', 1)
    assert b'user-scalable=no' in html and b'PLAY_EDITION' in html, 'dist/play_test.html no es la edición Play Store (python3 build.py --play)'
    os.makedirs(os.path.join(AND, 'app', 'src', 'main', 'assets'), exist_ok=True)
    open(os.path.join(AND, 'app', 'src', 'main', 'assets', 'index.html'), 'wb').write(html)
    ic = os.path.join(ROOT, 'tools', 'play', 'icon.png')
    os.makedirs(os.path.join(AND, 'app', 'src', 'main', 'res', 'drawable'), exist_ok=True); shutil.copy(ic, os.path.join(AND, 'app', 'src', 'main', 'res', 'drawable', 'icon.png'))
    shutil.copy(os.path.join(ROOT, 'tools', 'play', 'icon_bg.png'), os.path.join(AND, 'app', 'src', 'main', 'res', 'drawable', 'icon_bg.png'))  # 1.0.87: fondo del icono adaptable
    props = ['-PtbVersionCode=%d' % vc, '-PtbVersionName=' + vn, '-PtbProducts=' + ','.join(cfg.get('products', [])),
             '-PtbAdsTest=' + ('true' if cfg.get('ads_test', True) or not cfg.get('rewarded_unit') else 'false')]
    if cfg.get('admob_app_id') and cfg.get('rewarded_unit') and not cfg.get('ads_test', True):
        props += ['-PtbAdmobAppId=' + cfg['admob_app_id'], '-PtbRewardedUnit=' + cfg['rewarded_unit']]
    env = dict(os.environ, ANDROID_HOME=sdk, ANDROID_SDK_ROOT=sdk)
    subprocess.run(['gradle', '-q', '--console=plain', ':app:bundleRelease'] + props, cwd=AND, env=env, check=True)
    src = os.path.join(AND, 'app', 'build', 'outputs', 'bundle', 'release', 'app-release.aab')
    out = os.path.join(ROOT, 'dist', 'TheBound-play.aab')
    shutil.copy(src, out)
    if '--firmar' in a:
        ks, pw = os.environ.get('THEBOUND_PLAY_KEYSTORE'), os.environ.get('THEBOUND_PLAY_PASSWORD')
        if not ks or not pw: raise SystemExit('Para firmar: THEBOUND_PLAY_KEYSTORE y THEBOUND_PLAY_PASSWORD (clave de subida de Play).')
        alias = os.environ.get('THEBOUND_PLAY_ALIAS', 'upload')
        subprocess.run(['jarsigner', '-keystore', ks, '-storepass:env', 'THEBOUND_PLAY_PASSWORD', '-keypass:env', 'THEBOUND_PLAY_PASSWORD',
                        '-sigalg', 'SHA256withRSA', '-digestalg', 'SHA-256', out, alias], check=True)
    print('aab', out, os.path.getsize(out), 'versión', vn, '(', vc, ')', 'anuncios de PRUEBA' if '-PtbAdsTest=true' in props else 'anuncios reales',
          'firmado' if '--firmar' in a else 'SIN FIRMAR')


if __name__ == '__main__':
    main()
