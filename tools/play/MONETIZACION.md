# The Bound (Play Store) · Cómo cobrar: guía paso a paso

> **Estado (3 de diciembre de 2026):**
> - Hecho: perfil de pagos de Play en Perú, creado en sergiodcf150 (falta verificar el depósito pequeño).
> - Hecho: AdMob creado con thebound.soporte@gmail.com, país Perú (editor `pub-7616210220840446`), con la app y el bloque
>   recompensado ya puestos en el juego.
> - Siguiente: subir la **1.0.13** a la prueba cerrada, crear los dos productos (paso 4) y añadir tu teléfono como
>   **dispositivo de prueba** en AdMob.

Esta guía es para Sergio. Explica qué cuentas crear, dónde, cuánto cuesta y en qué orden. Lo técnico ya está hecho en el
juego (`tools/play/android`, `src/6zzzzzzzzzzzzzzzzzz_v731_tienda.js`, compartida con el APK original desde la 7.31; allí todo es gratis). Solo afecta a la edición Play Store
(`com.thebound.play`). El APK original de amigos no cambia y sigue sin tienda.

> Las pantallas de Google cambian de nombre a veces. Si un menú no está exactamente donde dice la guía, busca la palabra
> clave (por ejemplo «perfil de pagos» o «productos») con la lupa de Play Console.

## Qué hay en el juego

| Qué | Cómo se gana dinero | Precio sugerido |
|---|---|---|
| 🎬 **Anuncio: PB ×2 durante 30 min** (2 al día) | AdMob paga por cada anuncio visto | Gratis para el jugador |
| 🎬 **Anuncio: bolsa de oro** (3 al día) | AdMob | Gratis para el jugador |
| ★ **Pase Dorado · Invierno** (`pase_dorado_invierno`) | Compra única en Google Play | **S/ 12.90** |
| 👑 **Pack Fundador** (`pack_fundador`) | Compra única en Google Play | **S/ 7.90** |

- Los anuncios **nunca saltan solos**: el jugador los elige en Pase › 🛒 Tienda.
- Todo lo de pago es de aspecto, sin ventaja en combate ni en PvP. Lo que era gratis sigue gratis.
- **Pase Dorado:** una fila dorada encima del Pase 2, con 12 recompensas (una cada 5 niveles) y el Trineo Real Dorado
  al final. Quien lo compra tarde recibe al momento las recompensas de los niveles que ya tiene. Se puede comprar
  mientras dure la temporada (hasta el 27 de enero de 2027).
- **Pack Fundador:** efecto de arma «Tajo Real», Capa del Fundador, título «Fundador» y 5.000 de oro.
- Las compras las guarda Google: al reinstalar o cambiar de teléfono vuelven solas o con «Restaurar compras».

## Cuánto cuesta y cuánto te queda

- **Cuenta de Play Console:** ya la tienes (fueron 25 US$ una sola vez).
- **Perfil de pagos (cuenta de comerciante) y AdMob:** gratis.
- **Comisión de Google por compras:** 15 % del primer millón de dólares al año (después, 30 %).
- **IGV:** en Perú, Google cobra el 18 % de IGV al comprador y lo paga él a SUNAT. El precio que pones ya lo lleva dentro.
- **Ejemplo:** de un Pase Dorado de S/ 12.90 te quedan unos **S/ 9.30** (S/ 12.90 ÷ 1.18 = S/ 10.93, menos el 15 %).
- **Anuncios con recompensa:** en Perú y Latinoamérica pagan aproximadamente **1–5 US$ por cada 1.000 anuncios vistos**.
  Varía mucho: más en EE. UU. y Europa, y menos los primeros días de la cuenta.
- **Retención en EE. UU. (solo AdMob):** Perú no tiene tratado fiscal con EE. UU., así que Google retiene hasta un
  **30 % de lo que ganes con espectadores de EE. UU.** (no del resto del mundo). Se hace con el formulario W‑8BEN (paso 2).
- **Impuesto a la renta en Perú:** lo que cobres es un ingreso tuyo. Para declararlo bien (RUC, régimen, etc.) consulta
  a un contador; no lo puedo hacer yo.

---

## Paso 1 · Perfil de pagos en Play Console (para las compras) · 15 minutos

1. Entra en <https://play.google.com/console> con la cuenta de desarrollador de The Bound.
2. En el menú de la izquierda (pantalla principal, no dentro de la app), abre **Configuración › Perfil de pagos** (o
   **Monetización › Configuración de monetización › Crear perfil de pagos**).
3. Pulsa **Crear perfil de pagos** y rellena:
   - **Tipo de cuenta:** *Individual* (persona), salvo que tengas empresa con RUC.
   - **Nombre legal y dirección:** como en tu DNI, con dirección en Perú.
   - **Datos de contacto:** tu correo y teléfono.
4. Guarda. Después, en el mismo perfil (<https://payments.google.com>, «Configuración»):
   - **Forma de cobro:** añade tu **cuenta bancaria** a tu nombre (banco, número de cuenta / CCI). Google te manda
     un depósito pequeño para comprobarla: cuando llegue (1–5 días), escribe el importe exacto en la misma pantalla.
   - **Datos fiscales de EE. UU.:** elige *Persona física, no estadounidense* y rellena el **W‑8BEN**: nombre, país
     Perú y tu número de identificación (DNI o RUC). Si no hay tratado, deja vacía la parte del tratado.
5. Comprueba que Google acepta Perú para la cuenta de comerciante: la lista oficial es «Ubicaciones admitidas para
   el registro de desarrolladores y comerciantes» en la ayuda de Play Console. Perú debería estar.
6. **Cobro:** Google paga una vez al mes, hacia el día 15, lo ganado el mes anterior.

## Paso 2 · Cuenta de AdMob (para los anuncios) · 20 minutos

1. Entra en <https://admob.google.com> con la **misma cuenta de Google** y pulsa **Comenzar**.
2. Elige **país: Perú**, tu zona horaria y moneda (te recomiendo **USD**, porque AdMob paga en dólares y así no
   pierdes por el cambio). Acepta las condiciones.
3. **Pagos** (menú de la izquierda › Pagos › Configuración de pagos): nombre, dirección y la misma cuenta bancaria. En
   **Información fiscal de EE. UU.** rellena el **W‑8BEN** igual que en el paso 1.
4. **Añadir la app:** **Apps › Agregar app › Android**.
   - A «¿Ya está publicada en una tienda de apps?» responde **Sí** y busca **com.thebound.play**. Si todavía no sale
     porque no está publicada, responde **No** y vincúlala después del lanzamiento (Apps › Configuración de la app ›
     Vincular).
   - Nombre: **The Bound**.
   - Copia el **ID de la app**, que tiene esta forma: `ca-app-pub-1234567890123456~1234567890`.
5. **Crear el bloque de anuncios:** dentro de la app, **Bloques de anuncios › Agregar › Recompensado**.
   - Nombre: `recompensa`.
   - En la recompensa pon cantidad **1** y artículo **recompensa** (el juego decide lo que da).
   - No actives la verificación en el servidor.
   - Copia el **ID del bloque**, que tiene esta forma: `ca-app-pub-1234567890123456/1234567890`.
6. **Mensaje de consentimiento** (obligatorio para Europa): **Privacidad y mensajería › Reglamentos europeos ›
   Crear mensaje**.
   - Elige la app The Bound, idiomas **español e inglés**, y deja lo que viene por defecto.
   - Pulsa **Publicar**.
   - Haz lo mismo en **Reglamentos estatales de EE. UU.** si te lo ofrece.
   - El juego ya muestra ese aviso y tiene el botón «Privacidad de anuncios».
7. **Mándame los dos ID** (el de la app, con `~`, y el del bloque, con `/`). No son secretos. Yo los pongo en
   `tools/play/monetizacion.json`. Hasta entonces la app usa los **anuncios de prueba de Google**.
8. **Verificación por correo:** cuando llegues a 10 US$, AdMob manda un **PIN por correo postal** a tu dirección para
   comprobarla. Puede tardar 2–4 semanas. Si no llega, en Pagos puedes pedir otro o verificar con tu documento.
9. **Cobro:** AdMob paga hacia el día 21 de cada mes si superas **100 US$** (el umbral se puede subir, no bajar).
   Si no los llegas a juntar, se acumula para el mes siguiente.

> Los primeros días puede haber **«publicación limitada de anuncios»** (salen pocos) mientras AdMob revisa la app y la
> cuenta. Es normal y se quita solo. Ayuda tener el archivo `app-ads.txt` (paso 6).

## Paso 3 · Subir la app nueva a la prueba cerrada · Yo te paso el AAB

Google **no deja crear productos** hasta que subes una versión con el permiso de compras.

1. Yo te paso el AAB firmado (ahora la **1.0.13**, con la tienda y tus anuncios reales).
2. En Play Console › The Bound › **Prueba › Prueba cerrada** (donde ya subes las 1.0.x) › **Crear versión** → sube el
   AAB → **Guardar › Revisar › Enviar a revisión**. Si quieres probarla antes de la revisión, súbela también a
   **Prueba interna**, que no espera.
3. Tu correo debe estar en la lista de **testers**. Instala o actualiza la app **desde Play Store**: las compras no
   funcionan en una app instalada desde un archivo.
4. Se instala encima de la 1.0.11 y las partidas se conservan: es el mismo paquete y la misma pantalla.

## Paso 4 · Crear los dos productos · 10 minutos

En Play Console › The Bound › **Monetizar con Play › Productos › Productos únicos** (o «Productos de compra única»):

1. **Crear producto:**
   - **ID del producto:** `pase_dorado_invierno`. Exactamente así, en minúsculas; el ID no se puede cambiar después.
   - **Nombre:** Pase Dorado · Invierno.
   - **Descripción:** «Fila dorada del Pase 2: 12 recompensas de aspecto y el Trineo Real Dorado».
   - Si te pide **opción de compra**, crea una de tipo **Compra** y márcala como **compatible con versiones
     anteriores** («Backwards compatible»).
   - **Precio:** S/ 12.90 en Perú. Pulsa **Actualizar tipos de cambio** para que lo calcule en los demás países.
   - Guarda y pulsa **Activar**.
2. Haz lo mismo con `pack_fundador` («Pack Fundador»: «Efecto de arma Tajo Real, Capa del Fundador, título Fundador y
   5.000 de oro») a **S/ 7.90**.
3. Los ID deben ser exactamente esos dos. Si quieres otros precios o nombres, solo cámbialos aquí; el juego muestra
   el precio que pongas.

## Paso 5 · Probar sin pagar de verdad · 10 minutos

1. Play Console (pantalla principal) › **Configuración › Pruebas de licencia** → añade tu Gmail y el de tus testers →
   **Respuesta de licencia: RESPOND_NORMALLY** → Guardar.
2. En el teléfono, abre The Bound (instalada desde Play Store, en la prueba) › Pase › 🛒 Tienda:
   - Debe salir el precio real (S/ 12.90) en el botón.
   - Al comprar, Google muestra **«Tarjeta de prueba, siempre se aprueba»**. No te cobra nada.
   - Prueba también «Tarjeta de prueba, siempre se rechaza» y cancelar la compra.
   - Prueba los dos anuncios: salen con la etiqueta «Test Ad».
   - Desinstala, vuelve a instalar y pulsa **Restaurar compras**: lo comprado debe volver.
3. Si algo no sale, mándame captura y lo arreglo.

## Paso 6 · Fichas y formularios de Play Console (obligatorio antes de publicar) · 30 minutos

Todo está en Play Console › The Bound › **Política › Contenido de la app** (o «Supervisar y mejorar › Política»):

1. **Anuncios:** responde **Sí, mi app contiene anuncios**.
2. **ID de publicidad:** **Sí, la app usa el ID de publicidad**. Motivo: **Publicidad o marketing**. La librería de
   AdMob añade el permiso `AD_ID`.
3. **Público objetivo y contenido:** elige **13 a 15, 16 a 17 y 18 o más** (no marques menores de 13).
   - Si marcas menores de 13, entras en el programa de Familias, que tiene reglas de anuncios mucho más estrictas.
   - El juego tiene combate y PvP, así que 13+ es lo razonable.
4. **Seguridad de los datos:** edita el formulario y añade lo que recoge AdMob:
   - **Ubicación aproximada** (por la IP): recogida y compartida, para publicidad.
   - **Identificadores del dispositivo u otros** (ID de publicidad): recogidos y compartidos, para publicidad y
     analíticas.
   - **Actividad en la app** (interacciones con anuncios): recogida, para publicidad y analíticas.
   - **Información de la app y rendimiento** (registros de fallos y diagnósticos): recogida, para analíticas.
   - **Información financiera › historial de compras**: recogida, para la funcionalidad de la app.
   - Los datos **se cifran en tránsito**. Para la eliminación de datos, indica cómo pedirla (tu correo).
5. **Clasificación de contenido:** vuelve a pasar el cuestionario y marca que **hay compras digitales** y **anuncios**.
   Play mostrará «Contiene anuncios · Compras en la app» en la ficha.
6. **Política de privacidad:** la URL de la ficha debe decir que la app muestra **anuncios de Google AdMob** (que usa
   el ID de publicidad y cookies o identificadores) y que hay **compras procesadas por Google Play**. Si quieres, te
   escribo el texto.
7. **app-ads.txt (recomendado):** en **Ficha de Play Store** pon un **sitio web** tuyo. En la raíz de ese sitio debe
   haber un archivo `app-ads.txt` con la línea que te da AdMob (Apps › app-ads.txt). Por ejemplo:
   `google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0`. Te lo puedo preparar con GitHub Pages, gratis.

## Paso 7 · Lanzamiento

1. Cuando me mandes los ID de AdMob, preparo el AAB final con **anuncios reales** (y lo compruebo). En la prueba ya
   no saldrá «Test Ad».
2. **No toques tus propios anuncios reales** a propósito: AdMob puede suspender la cuenta por clics inválidos. Para
   probar, usa tu teléfono como **dispositivo de prueba** (AdMob › Configuración › Dispositivos de prueba).
3. Pasa la versión de prueba a **Producción** (o a prueba cerrada o abierta primero, si quieres).
4. **Revisa los ingresos:**
   - Compras: Play Console › **Informes financieros**.
   - Anuncios: AdMob › **Inicio**.

## Calendario para llegar en 13 días

| Día | Qué | Quién |
|---|---|---|
| 1 | Perfil de pagos (paso 1) y cuenta de AdMob (paso 2) | Sergio |
| 1 | AAB 1.0.12 con tienda y anuncios de prueba | Claude |
| 2 | Subir a la prueba (paso 3) y crear los productos (paso 4) | Sergio |
| 2–3 | Probar con tarjetas de prueba (paso 5) y mandarme los ID de AdMob | Sergio |
| 3–4 | AAB final con anuncios reales | Claude |
| 4–6 | Formularios de Play (paso 6), revisión de Google (1–7 días) | Sergio |
| 13 | Lanzamiento | Los dos |

## Ideas para después (no hechas)

- Un **Pase Dorado nuevo** con cada temporada, con su propio ID de producto (por ejemplo `pase_dorado_verano`).
- **Packs de aspecto** sueltos (S/ 3.90–9.90): un conjunto, una montura o un efecto de arma.
- **Verificar las compras en un servidor propio**, para que nadie haga trampas modificando la app. Por ahora la app
  confía en lo que dice Google en el teléfono, que es lo normal en juegos pequeños.
- Si Google devuelve el dinero de una compra (reembolso), por ahora la recompensa no se quita.

---

### Para el que programa (Claude)

- **Compilar el AAB con compras y anuncios** (sustituye a `build_aab.py`):
  `python3 tools/play/stubs.py && python3 build.py --play && python3 tools/play/build_gradle.py --sdk <SDK> [--firmar]`.
  Necesita un SDK de Android con `platforms;android-36` y `build-tools;36.0.0` (cmdline-tools de dl.google.com +
  `sdkmanager`), Gradle 8.14 y Java 17+. Si Maven Central responde 429, reintenta al cabo de 30 s.
- **IDs:** `tools/play/monetizacion.json`. Si `admob_app_id` o `rewarded_unit` están vacíos, o `ads_test` es `true`, se
  usan los ID de prueba de Google.
- **Puente:** `window.TBPlay` tiene `info()`, `prices()`, `owned()`, `buy(id)`, `showAd(lugar)` y `privacy()`. Las
  respuestas llegan a `window.tbPlayEv(tipo, json)`: `prices`, `owned`, `bought`, `buyPending`, `buyCancel`, `buyFail`,
  `reward`, `adDone`, `adSkip`, `adFail`, `adReady` y `billing`.
- **Probar en el navegador:** `dist/play_test.html?tbsim=1` simula compras y anuncios.
- **Producto nuevo:** añádelo a `SHOP` en `src/6zzzzzzzzzzzzzzzzzz_v731_tienda.js` (y su precio de referencia en `TBP_REF`), a `products` en `monetizacion.json` y créalo en Play
  Console con el mismo ID.
