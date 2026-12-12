# Romance con la mesera gótica (Lilith) — progreso

Rama: `v798-romance-lilith` (sale de main 7.97 build 419, Play 1.0.68). Pedido de Sergio (11 dic 2026):
conquistar a la mesera gótica del restaurante con el romance que ya existe (cariño, regalos, besos,
pareja, boda, hijos y mezcla de pelo), mecánicas nuevas de romance y de besos, sin lag; publicar en
el actualizador y dejar lista la versión de Play; fotos de cómo se ve.

## Cómo funciona lo que ya había (estudiado)
- Romance: `src/67_romance.js` (ROM, rel/addRel con Confianza `t` y Amor `a` 0-1000, romanceMenu, regalos por
  categoría `giftCat`, abrazo/beso con `romScene`, pareja con Colgante de Promesa). Opción «Relación ♥» sale en
  `62_dialogs.js` si `ROM[relKey(npc.id)]`. Hasta dos parejas (v424 `partner2`), beso francés (cielo2).
- Hijos: `6a_family.js` (`partnerApp` + `mixApps`: pelo de uno u otro, `hair2` bicolor 55 %, piel de uno o media,
  ojos de uno). Hasta 3 por pareja (v428).
- NPC enamorable moderno: Iris (`6zz6_v459.js`): NPCS + ROM + ROM_WHERE + WED_SPOUSE_LINES + atlas de héroe.
- Mesera gótica: personal del restaurante 7.97 (`..._v799_personal.js`), perfil `C.sk.mesero[1]` (2.ª mesera,
  nombre por defecto «Lilith», estilo 0), atlas por partes `rs9Job/rs9Pump` (sin tirones).

## Plan
1. Lilith enamorable (clave `rs9_lilith`): el perfil de la 2.ª mesera de TU restaurante; hablar → Relación ♥
   (proxy del NPC con id `rs9_lilith`); atlas con abrazo/beso por partes; nada de pasear mientras trabaja;
   abrazo/beso fuera de turno. Pareja: vive en tu casa con su aspecto del vestidor. Hijos con su pelo azabache,
   ojos violeta y piel pálida.
2. Mecánicas nuevas (todas las parejas): 💋 Besos (mano, mejilla, frente, buenas noches, de película) con
   contador y premios; racha de cariño por días; heterocromía y piel pálida heredadas en los hijos;
   Lilith: cena tras el turno sentados a una mesa; Rosa negra (regalo nuevo).
3. Lupa, usos/fuente, 7 idiomas, changelog 7.98 / Play 1.0.69, pruebas (Node), fotos, publicar.

## Hecho
- (nada aún)

## Siguiente
- Escribir `src/6zzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_v798_romance_lilith.js`.

## Hecho (12 dic 2026)
- Archivo nuevo `src/..._v799b_romance_lilith.js` con todo el romance y las mecánicas nuevas; 72 textos en los 7 idiomas.
- Pruebas en Node (harness en /home/user/rend, no guardado en el repo): 37 bien en amigos y en Play. Fotos en /mnt/project-files/the-bound/romance-mesera/.
- Versión 7.99 (build 421), Play 1.0.70 (vc 80). La 7.98 la usó la ventana de recompensas de los jefes.
