# Edición Play Store guardada

- `TheBound-play-1.0.0-sinfirmar.aab`: com.thebound.play 1.0.0 (versionCode 1), Android 7+ (API 24), apunta a API 36. Hecho el 2026-12-02 con `python3 tools/play/stubs.py && python3 build.py --play && python3 tools/play/build_aab.py --sdk ...`.
- **Sin firmar**: Play Console lo pide firmado con la clave de subida de Play (no la del APK original). Firmar con `python3 tools/play/build_aab.py --sdk ... --firmar` y las variables THEBOUND_PLAY_KEYSTORE / THEBOUND_PLAY_PASSWORD.
- Contenido: sin Japón, One Piece, frutas, Engranaje, Transmutador ni actualizador; nivel máximo 600. Ver `tools/play/LEEME.md`.
