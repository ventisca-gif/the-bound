# Eliminar cuenta (8.08 / Play 1.0.79): lo que tiene que hacer Sergio

Google rechazó la Play 1.0.78 por «Datos de usuario: requisito de eliminación de cuenta». La 8.08 añade el botón en el
juego, una página web y la política al día. Faltan estos 3 pasos, que solo puede hacer Sergio (en este orden):

## 1. Supabase (la nube de partidas) · 2 minutos

1. Abre <https://supabase.com/dashboard/project/pwlifmvuvisvdtukrdot/sql/new> (proyecto «thebound»).
2. Pega **todo** el contenido de `tools/nube/borrar.sql` y pulsa **Run**. Debe decir «Success. No rows returned».
   Se puede repetir sin peligro: no borra ninguna partida al ejecutarlo.
3. Crea la función `tb_save_delete` (el juego borra su copia de la nube) y la tabla `delete_requests` con la función
   `tb_delete_request` (las solicitudes de la página web).

## 2. Firebase (top mundial, eventos, gremios, buzón) · 2 minutos

1. Abre <https://console.firebase.google.com/project/the-bound-3afef/database/the-bound-3afef-default-rtdb/rules>.
2. Borra todo lo que hay y pega el contenido entero de `docs/firebase_rules.json`. Pulsa **Publicar**.
   Cambio: el top (`top`, `lk`) y tres eventos de una sola escritura (`ev/fe`, `ev/ln`, `ev/sav`) ahora se pueden borrar.
   Sin este paso el juego borra todo lo demás y deja el top pendiente: lo reintenta solo cada vez que se abre el juego.

## 3. Play Console · 5 minutos

1. **Política › Contenido de la app › Seguridad de los datos › Editar**.
2. En «Eliminación de cuentas» / «Eliminación de datos»:
   - ¿Tu app permite crear cuentas? **Sí** (nombre de usuario y contraseña).
   - **URL para eliminar la cuenta:** `https://ventisca-gif.github.io/the-bound/eliminar-cuenta.html`
   - ¿Los usuarios pueden pedir que se borren sus datos sin borrar la cuenta? **Sí** (en el juego, «Borrar mis datos» para
     invitados; y la misma página).
3. Revisa que la ficha tenga como política de privacidad `https://ventisca-gif.github.io/the-bound/privacidad.html`
   (ya habla de AdMob, compras y borrado).
4. Guarda, sube el AAB `play/TheBound-play-1.0.79-firmado.aab` en la pista que uses y envía a revisión.

## Solicitudes que llegan por la página web (plazo: 30 días)

En Supabase › SQL Editor:

```sql
-- ver las pendientes
select id, code, name, note, created_at from delete_requests where done_at is null order by id;
-- borrar la copia de la nube de un código (cambia K7QF92MX)
delete from cloud_saves where code = 'K7QF92MX';
-- marcarla como hecha (cambia 1 por su id)
update delete_requests set done_at = now() where id = 1;
-- limpiar las hechas hace más de 90 días (lo promete la página)
delete from delete_requests where done_at < now() - interval '90 days';
```

Si solo dan el nombre del personaje: en Firebase › Realtime Database, busca ese nombre en `top` y `lk` (campo `n`) y
borra esa fila con el icono de la papelera. También llegan por correo a thebound.soporte@gmail.com.

## Qué usa Supabase en el juego (revisado el 23 dic 2026)

Solo **una** cosa: la **Nube** (partidas en la nube con código de 8 letras, `src/6zzzzzj_nube.js`). Funciones:
`tb_save_upload`/`tb_save_upload2` (subir), `tb_save_download`/`tb_save_download2` (bajar, máx. 2 dispositivos),
`tb_save_release` (Liberar dispositivos), `tb_save_devices` y `tb_save_leave` (en el servidor, el juego ya no las llama),
y desde la 8.08 `tb_save_delete` (eliminar cuenta) y `tb_delete_request` (página web). Todo lo demás en línea va por
Firebase (top, gremios, eventos, buzón, restaurante, Torre) y Photon (jugar juntos).
