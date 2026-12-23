# Firmar la versión de Play Store (para el Claude de Sergio)

Sergio pidió (23 dic 2026) que otro Claude, el que usa en su PC, construya y firme la última versión de Play. Estos son
los pasos. **Nunca pongas la contraseña ni el keystore en el repositorio ni en el chat.**

> **Estado (23 dic 2026): la 1.0.79 (vc 89, con la 8.08) ya está firmada** en `play/TheBound-play-1.0.79-firmado.aab`. Google rechazó la 1.0.78 por la eliminación de cuenta: antes de subir la 1.0.79 haz los pasos de `docs/BORRAR_CUENTA.md`.

## Qué versión

- La que diga `tools/play/src/pre_02_version.js` en `main` (`PLAY_VER` / `PLAY_BUILD`). Con la 8.07 es
  **Play 1.0.78 (versionCode 88)**, y es la única que hace falta firmar: lleva todo lo de las anteriores.
- La última firmada y subida es la **1.0.65** (`play/TheBound-play-1.0.65-firmado.aab`). La 1.0.78 va **13 versiones por delante**
  (de la 1.0.66 a la 1.0.78 no se firmó ninguna).

## Qué hace falta en el PC

- Python 3, Node.js, Git, Java 17 (JDK, trae `jarsigner`) y el **SDK de Android** con `platforms;android-36` y `build-tools;36.0.0` (el de Android Studio sirve; en Windows suele estar en
  `%LOCALAPPDATA%\Android\Sdk`, en macOS en `~/Library/Android/sdk`, en Linux en `~/Android/Sdk`).
- En el Google Drive de Sergio, carpeta privada **«The Bound – claves»**: `thebound-play-upload.keystore` (la clave de
  subida de Play, alias `upload`) y `clave-play-upload.txt` (su contraseña). **No uses** `thebound.jks`: esa es la del APK original.

## Pasos

1. Baja `thebound-play-upload.keystore` y `clave-play-upload.txt` a una carpeta temporal **fuera del repositorio**
   (por ejemplo `~/tb-claves/`). Abre `clave-play-upload.txt` para ver en qué línea está la contraseña, sin copiarla al chat.
   Los comandos de abajo leen la **primera línea**; si el archivo tiene otro formato, ajusta solo esa parte.
2. Comandos (Git Bash, macOS o Linux). Cambia `SDK` por la carpeta del SDK de Android:

```bash
git clone https://github.com/ventisca-gif/the-bound.git && cd the-bound   # o: git pull en main si ya lo tienes
grep -o "PLAY_VER = '[^']*', PLAY_BUILD = [0-9]*" tools/play/src/pre_02_version.js
python3 tools/play/stubs.py && python3 build.py --play
export THEBOUND_PLAY_KEYSTORE="$HOME/tb-claves/thebound-play-upload.keystore"
export THEBOUND_PLAY_PASSWORD="$(head -n1 "$HOME/tb-claves/clave-play-upload.txt" | tr -d '\r\n')"
export THEBOUND_PLAY_ALIAS=upload
python3 tools/play/build_gradle.py --sdk "SDK" --firmar
unset THEBOUND_PLAY_PASSWORD
```

   En PowerShell (Windows), lo mismo:

```powershell
git clone https://github.com/ventisca-gif/the-bound.git; cd the-bound
python tools/play/stubs.py; python build.py --play
$env:THEBOUND_PLAY_KEYSTORE = "$HOME\tb-claves\thebound-play-upload.keystore"
$env:THEBOUND_PLAY_PASSWORD = (Get-Content "$HOME\tb-claves\clave-play-upload.txt" -TotalCount 1).Trim()
$env:THEBOUND_PLAY_ALIAS = "upload"
python tools/play/build_gradle.py --sdk "$env:LOCALAPPDATA\Android\Sdk" --firmar
Remove-Item Env:THEBOUND_PLAY_PASSWORD
```

3. El script deja el AAB en `dist/TheBound-play.aab` y escribe una línea como `aab … versión 1.0.78 ( 88 ) anuncios reales firmado`.
   Comprueba que dice la versión de `PLAY_VER`, «anuncios reales» y «firmado».
   Antes de subirlo, si tienes Playwright: `python3 tools/play/franquicias.py file://$PWD/dist/play_test.html` debe dar 0 avisos.
4. Sergio lo sube en Play Console (Producción o la pista que use). Subirlo y publicarlo es paso suyo.
5. Borra la carpeta temporal con las claves (`~/tb-claves/`). Si quieres guardar el AAB en el repositorio como las
   anteriores, cópialo a `play/TheBound-play-<versión>-firmado.aab`, apúntalo en `docs/NOTAS.md` y súbelo en una rama con PR.

## Si algo falla

- «Para firmar: THEBOUND_PLAY_KEYSTORE y THEBOUND_PLAY_PASSWORD»: falta una de las dos variables en esa misma terminal.
- Error de contraseña o alias: revisa en `clave-play-upload.txt` qué línea es la contraseña; el alias es `upload`.
- Play Console dice que el versionCode ya existe: hay que subir `PLAY_BUILD` en `tools/play/src/pre_02_version.js`
  (y `PLAY_VER`), volver a construir y firmar.
- Más detalle de la edición Play: `tools/play/LEEME.md` y `play/LEEME.md`.
