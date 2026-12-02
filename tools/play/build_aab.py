"""Edición Play Store: arma dist/TheBound-play.aab (Android App Bundle) a partir de dist/play_test.html.

Uso:  python3 tools/play/build_aab.py --sdk CARPETA [--firmar]

No toca el APK de amigos (tools/apk/build_apk.py, com.thebound.game) ni su actualizador. Reutiliza la actividad de
tools/apk/mkdex.py SIN cambiarla: la clase sigue llamándose com.thebound.game.MainActivity, pero la app es
com.thebound.play (Android permite que el paquete y el nombre de la clase sean distintos), así que las dos
versiones conviven en el mismo teléfono.

CARPETA debe tener:
  aapt2                       (de com.android.tools.build:aapt2, Google Maven)
  android.jar                 (plataforma Android 36, platform-36_r02.zip)
El AAB se arma a mano (zip con BundleConfig.pb, base/manifest, base/dex, base/res, base/resources.pb y base/assets),
igual que lo haría bundletool. Con --firmar se firma con jarsigner usando la clave de subida de Play
(THEBOUND_PLAY_KEYSTORE, THEBOUND_PLAY_PASSWORD, alias THEBOUND_PLAY_ALIAS o 'upload').
"""
import os, re, subprocess, sys, tempfile, zipfile, shutil
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'apk'))
import mkdex  # noqa: E402  (solo se lee; el APK de amigos no cambia)

PKG = 'com.thebound.play'
ACTIVITY = 'com.thebound.game.MainActivity'   # la clase de mkdex.py
MIN_SDK, TARGET_SDK = 24, 36


def play_version():
    s = open(os.path.join(ROOT, 'tools', 'play', 'src', 'pre_02_version.js'), encoding='utf-8').read()
    return int(re.search(r"PLAY_BUILD\s*=\s*(\d+)", s).group(1)), re.search(r"PLAY_VER\s*=\s*'([^']+)'", s).group(1)


def bundle_config():
    # message BundleConfig { Bundletool bundletool = 1; ... }  message Bundletool { string version = 2; }
    v = b'1.18.3'; inner = b'\x12' + bytes([len(v)]) + v
    return b'\x0a' + bytes([len(inner)]) + inner


MANIFEST = '''<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android" package="{pkg}"
    android:versionCode="{vc}" android:versionName="{vn}">
  <uses-sdk android:minSdkVersion="{min}" android:targetSdkVersion="{target}" />
  <uses-permission android:name="android.permission.INTERNET" />
  <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
  <application android:label="The Bound" android:icon="@drawable/icon" android:allowBackup="true" android:hardwareAccelerated="true">
    <activity android:name="{act}" android:label="The Bound" android:exported="true"
        android:configChanges="keyboard|keyboardHidden|orientation|screenLayout|uiMode|screenSize|smallestScreenSize|navigation">
      <intent-filter>
        <action android:name="android.intent.action.MAIN" />
        <category android:name="android.intent.category.LAUNCHER" />
      </intent-filter>
    </activity>
  </application>
</manifest>
'''


def main():
    a = sys.argv
    sdk = a[a.index('--sdk') + 1] if '--sdk' in a else os.environ.get('THEBOUND_ANDROID_SDK', '')
    aapt2, ajar = os.path.join(sdk, 'aapt2'), os.path.join(sdk, 'android.jar')
    if not (os.path.isfile(aapt2) and os.path.isfile(ajar)): raise SystemExit('Falta aapt2 o android.jar en --sdk ' + sdk)
    vc, vn = play_version()
    html = open(os.path.join(ROOT, 'dist', 'play_test.html'), 'rb').read().replace(b'initial-scale=1,viewport-fit=cover', b'initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover', 1)
    assert b'user-scalable=no' in html and b'PLAY_EDITION' in html, 'dist/play_test.html no es la edición Play Store (python3 build.py --play)'
    with tempfile.TemporaryDirectory() as td:
        os.makedirs(os.path.join(td, 'res', 'drawable'))
        ic = os.path.join(ROOT, 'tools', 'play', 'icon.png')   # ícono propio de Play Store (el del APK original no cambia)
        shutil.copy(ic if os.path.isfile(ic) else os.path.join(ROOT, 'tools', 'apk', 'icon.png'), os.path.join(td, 'res', 'drawable', 'icon.png'))
        man = os.path.join(td, 'AndroidManifest.xml')
        open(man, 'w', encoding='utf-8').write(MANIFEST.format(pkg=PKG, vc=vc, vn=vn, min=MIN_SDK, target=TARGET_SDK, act=ACTIVITY))
        flat = os.path.join(td, 'res.zip')
        subprocess.run([aapt2, 'compile', '--dir', os.path.join(td, 'res'), '-o', flat], check=True)
        proto = os.path.join(td, 'proto.zip')
        subprocess.run([aapt2, 'link', '--proto-format', '-o', proto, '-I', ajar, '--manifest', man, flat], check=True)
        out = os.path.join(ROOT, 'dist', 'TheBound-play.aab')
        z = zipfile.ZipFile(proto)
        with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as w:
            w.writestr('BundleConfig.pb', bundle_config())
            for n in z.namelist():
                d = z.read(n)
                if n == 'AndroidManifest.xml': w.writestr('base/manifest/AndroidManifest.xml', d)
                elif n == 'resources.pb': w.writestr('base/resources.pb', d)
                else: w.writestr('base/' + n, d)
            w.writestr('base/dex/classes.dex', mkdex.build())
            w.writestr('base/assets/index.html', html)
    if '--firmar' in a:
        ks, pw = os.environ.get('THEBOUND_PLAY_KEYSTORE'), os.environ.get('THEBOUND_PLAY_PASSWORD')
        if not ks or not pw: raise SystemExit('Para firmar: THEBOUND_PLAY_KEYSTORE y THEBOUND_PLAY_PASSWORD (clave de subida de Play).')
        alias = os.environ.get('THEBOUND_PLAY_ALIAS', 'upload')
        subprocess.run(['jarsigner', '-keystore', ks, '-storepass:env', 'THEBOUND_PLAY_PASSWORD', '-keypass:env', 'THEBOUND_PLAY_PASSWORD',
                        '-sigalg', 'SHA256withRSA', '-digestalg', 'SHA-256', out, alias], check=True)
    print('aab', out, os.path.getsize(out), 'versión', vn, '(', vc, ')', 'paquete', PKG, 'firmado' if '--firmar' in a else 'SIN FIRMAR')


if __name__ == '__main__':
    main()
