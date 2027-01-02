// ================= v4.3: ACTUALIZADOR INTERNO Y NOVEDADES =================
// El juego busca en GitHub (update/version.json) si hay una versión nueva. Si la hay, avisa, descarga el juego nuevo
// (update/thebound.html), lo guarda en el teléfono (IndexedDB) y se reinicia con él. El APK instalado no cambia, así que
// la firma sigue siendo la misma y la partida (localStorage) es compartida: la versión descargada corre en un iframe
// srcdoc, que tiene el mismo origen que la página del APK.
// Seguridad: se comprueban tamaño, SHA-256 y número de versión. Si la versión descargada no llega al título dos veces
// seguidas (o en 60 s), se marca como mala y se vuelve a la versión del APK.
// Publicar una versión nueva: subir GAME_VER/GAME_BUILD, añadir su entrada al principio de CHANGELOG y ejecutar
// python3 tools/dev/release.py (escribe update/thebound.html y update/version.json). Luego subirlo a la rama main.
const GAME_VER = '8.92', GAME_BUILD = 514;
const UPD_MIN_APK = 24;   // primer APK con actualizador; súbelo solo si cambia la parte Android (tools/apk)
const UPD_REPO = 'ventisca-gif/the-bound-update';   // 8.20: el actualizador lee del repositorio público de descargas (el del código pasa a privado)
const UPD_BASE_DEF = 'https://raw.githubusercontent.com/' + UPD_REPO + '/main/update/';
const UPD_APK_PAGE = 'https://github.com/' + UPD_REPO + '/releases/latest';
// Novedades: la más nueva primero. JSON estricto entre las marcas (tools/dev/release.py lo lee).
const CHANGELOG = /*CL*/
[
{"v": "8.92", "b": 514, "d": "2027-01-02", "es": ["✦ Transmutador: dos formas nuevas en el Brazalete Génesis que se abren al llegar al Omninivel 10. Su fuerza es como la de Zarza o un poco más.", "🦋 Boreal: una polilla de hielo con siete técnicas. Garras heladas, Aliento de hielo, Ventisca, Paso fantasma, Lluvia de carámbanos y Noche polar. Con Intangibilidad, durante 5 segundos nada te da y congelas a quien atraviesas. Su tercer golpe seguido también congela.", "🛸 Plasmo: una baba con platillo volador. Brazos elásticos, Chorro ácido, Charco vivo, Platillo volador, Burbujas y Marea verde. Uno de cada cuatro golpes lo atraviesa y le cura."], "en": ["✦ Transmuter: two new forms in the Genesis Bracelet that open when you reach Omnilevel 10. They are as strong as Firethorn or slightly stronger.", "🦋 Borealis: an ice moth with seven techniques. Frost claws, Ice breath, Blizzard, Ghost step, Icicle rain and Polar night. With Intangibility, for 5 seconds nothing can hit you and you freeze anyone you pass through. Its third hit in a row freezes too.", "🛸 Plasmo: a slime with a flying saucer. Stretchy arms, Acid jet, Living puddle, Flying saucer, Bubbles and Green tide. One in every four hits goes right through it and heals it."]},
{"v": "8.91", "b": 513, "d": "2027-01-02", "es": ["🕷️ Transmutador: dos formas nuevas en el Brazalete Génesis (nivel 700), con fuerza y vida parecidas a Zarza y Coro.", "🐒 Simiaraña: cuatro brazos, cuatro ojos y redes. Cuatro zarpas, Red pegajosa, Balanceo, Capullo, Telaraña gigante y Danza de la araña. Cada 6 segundos ve venir un golpe y lo esquiva.", "🌈 Cromalux: un cristal que come luz. Puños de cristal, Rayo arcoíris, Absorber, Estallido de siete colores, Jardín de cristal y Mundo gris. Cada golpe enciende un color; con los siete, el rayo pega el doble.", "⬇️ La descarga de las actualizaciones pesa menos."], "en": ["🕷️ Transmuter: two new forms in the Genesis Bracelet (level 700), with strength and health similar to Firethorn and Chorus.", "🐒 Spidermunk: four arms, four eyes and webs. Four claws, Sticky web, Swing, Cocoon, Giant web and Spider dance. Every 6 seconds it sees a hit coming and dodges it.", "🌈 Chromalux: a crystal that eats light. Crystal fists, Rainbow beam, Absorb, Seven-color burst, Crystal garden and Gray world. Every hit lights up a color; with all seven, the beam deals double damage.", "⬇️ Updates are now a smaller download."]},
{"v": "8.90", "b": 512, "d": "2027-01-02", "es": ["🦖 Transmutador: Gigarrex, la tercera forma del Brazalete Génesis (nivel 700) y la más fuerte hasta ahora. Es un poco más alto que Coloso.", "📈 Crece: cada golpe que recibe lo hace más grande, hasta 4 veces. Le salen púas, pega más, aguanta más y devuelve daño.", "🛡️ Siete técnicas: puños de cantera, crecer, ¡tanque va!, terremoto, palmada de trueno, lluvia de púas y caída del coloso.", "⌚ Está en el dial con el Génesis puesto, junto a Zarza y Coro, con su cinemática y su página en la Omnipedia."], "en": ["🦖 Transmuter: Gigarrex, the third form of the Genesis Bracelet (level 700) and the strongest so far. It is a bit taller than Colossus.", "📈 It grows: every hit it takes makes it bigger, up to 4 times. Spikes come out, it hits harder, resists more and hits back.", "🛡️ Seven techniques: quarry fists, grow, tank toss, earthquake, thunderclap, spike rain and titan drop.", "⌚ It is on the dial while wearing the Genesis, next to Firethorn and Chorus, with its cinematic and its Omnipedia page."]},
{"v": "8.89", "b": 511, "d": "2027-01-02", "es": ["🫖 Tienda nueva en la ciudad de abajo: los tés de Tokmar. Está en la pared del fondo, a la izquierda de la escalera, entre dos teteras gigantes, y se puede entrar.", "🍵 Cinco tés: rojo (+15 % de ataque), azul (+15 % de defensa), dorado (+10 % de los dos), verde (cura y quita el veneno) y el de la casa, gratis una vez al día.", "🪑 En las mesitas puedes sentarte a recuperar la vida y el maná.", "🗺 Sale en el mapa de la ciudad, en el escáner y en la Omnipedia, con cómo llegar y «Llévame»."], "en": ["🫖 New shop in the city below: Tokmar's Fine Teas. It is on the back wall, to the left of the stairs, between two giant teapots, and you can go in.", "🍵 Five teas: red (+15% attack), blue (+15% defense), golden (+10% of both), green (heals and removes poison) and the house tea, free once a day.", "🪑 You can sit at the small tables to recover health and mana.", "🗺 It appears on the city map, in the scanner and in the Omnipedia, with how to get there and \"Take me there\"."]},
{"v": "8.88", "b": 510, "d": "2027-01-02", "es": ["🎵 Forma nueva: Coro, en el Brazalete Génesis (nivel 700). Igual de fuerte y con la misma vida que Zarza, y un poco más bajo que Duplo.", "👥 Sus copias no desaparecen: pelean contigo, repiten tus técnicas y, si una cae, vuelve. Usa «Multiplicarse» una vez y serán tres.", "🔊 Seis habilidades: Grito sónico, Multiplicarse, ¡A coro!, Muro de sonido, Cambio de voz y Resonancia.", "💚 Si te fueran a matar, sigues en una de tus copias (cada 90 segundos; en duelos no)."], "en": ["🎵 New form: Chorus, in the Genesis Bracelet (level 700). As strong as Firethorn and with the same health, and a little shorter than Duplo.", "👥 Its copies do not vanish: they fight with you, repeat your techniques and, if one falls, it comes back. Use \"Multiply\" once and there will be three.", "🔊 Six skills: Sonic scream, Multiply, In chorus!, Wall of sound, Voice swap and Resonance.", "💚 If you would be killed, you live on in one of your copies (every 90 seconds; not in duels)."]},
{"v": "8.87", "b": 509, "d": "2027-01-02", "es": ["⌚ Brazalete Génesis: al llegar a nivel 700 y entrar en el Omninivel, el Brazalete del Transmutador evoluciona. Cambian el botón, el dial y el reloj de tu muñeca.", "🔋 Con él, la batería dura 5 minutos en vez de 3, y mientras se recarga el reloj se queda en verde.", "🌿 Forma nueva: Zarza, solo en el Brazalete Génesis y más fuerte que cualquier fusión. Seis habilidades: bola de fuego, gas del pantano, enredaderas, llamarada doble, vainas explosivas y renacer. Si el fuego toca el gas, explota.", "📱 App nueva «Brazalete» en el teléfono: el Génesis trae a Zarza y tus fusiones; el antiguo, tus formas de siempre y tus fusiones. Cambia cuando quieras, sin perder nada."], "en": ["⌚ Genesis Bracelet: when you reach level 700 and enter the Omnilevel, the Transmuter's Bracelet evolves. The button, the dial and the watch on your wrist all change.", "🔋 With it, the battery lasts 5 minutes instead of 3, and the watch stays green while it recharges.", "🌿 New form: Firethorn, only in the Genesis Bracelet and stronger than any fusion. Six skills: fireball, swamp gas, creepers, double blaze, exploding pods and rebirth. If the fire touches the gas, it explodes.", "📱 New \"Bracelet\" app on the phone: the Genesis brings Firethorn and your fusions; the old one, your usual forms and your fusions. Switch whenever you like, without losing anything."]},
{"v": "8.86", "b": 508, "d": "2027-01-01", "es": ["🏮 Ciudad de abajo: bajo Bellwood hay una ciudad entera, con un mercado de neones, vecinos de otros mundos, una torre y un muelle de camiones. Se puede ir con cualquier clase.", "⬇️ Siete tubos de alcantarilla en los bordes de todos los mapas de Bellwood: tres en la ciudad y uno en el barrio, el valle, el pantano y el fondo del lago. También sirven de atajo.", "🍜 Cuatro vendedores con seis comidas nuevas: uvas lunares, naranja de neón, bayas de tubería, ramen de las profundidades, helado sonriente y tónico burbujeante.", "🟢 Base secreta del Transmutador, en lo alto de la escalera del arco: una vitrina para cada forma, trofeos de los jefes vencidos, un muñeco que mide tu daño por segundo, baúl, nevera, un círculo que te cura y luces de seis colores.", "📱 App nueva «Casa» en el teléfono: los siete tubos, cómo llegar y «Llévame». También sale en la Omnipedia, en el escáner del dial y en el atlas."], "en": ["🏮 The city below: beneath Bellwood there is a whole city, with a neon market, neighbors from other worlds, a tower and a truck dock. Any class can go.", "⬇️ Seven sewer pipes at the edges of every Bellwood map: three in the city and one each in the neighborhood, the valley, the swamp and the lake bed. They also work as shortcuts.", "🍜 Four vendors with six new foods: moon grapes, neon orange, pipe berries, ramen of the deep, smiling ice cream and bubbling tonic.", "🟢 Secret base for the Transmuter, at the top of the stairs in the arch: a display case for each form, trophies from the bosses you have beaten, a dummy that measures your damage per second, a chest, a fridge, a circle that heals you and lights in six colors.", "📱 New \"Home\" app on the phone: the seven pipes, how to get there and \"Take me there\". It is also in the Omnipedia, the dial's scanner and the atlas."]},
{"v": "8.85", "b": 507, "d": "2027-01-01", "es": ["⇄ Nuevo en el teléfono del Transmutador: «Mis equipos». Dos grupos de cuatro formas, uno para jefes y otro para explorar; sus caras salen en la pantalla y con un toque te transformas.", "📜 «Contratos»: cada día, tres cacerías en Bellwood elegidas para tu nivel, con tickets, oro y el botón «Llévame».", "🔥 Jefes despiertos: vence cinco veces a un jefe de Bellwood y podrás llamar a su versión de tu nivel, con un ataque nuevo y una pieza de su equipo asegurada.", "🎭 Gran función del circo: los cuatro artistas seguidos y dos a la vez al final, con cronómetro y estrellas.", "⌚ Transformación de emergencia: si un golpe te fuera a matar, el Brazalete te salva con una forma al azar (una vez cada 10 minutos).", "🤝 Técnica a dúo: dos Transmutadores que usan una técnica a la vez lanzan un ataque combinado. Hay 15 distintos.", "🧬 Nueva en Fusiones: Cataclismo, la primera fusión de tres formas (Coloso, Ascua y Prisma). Está bloqueada: todavía no se puede conseguir."], "en": ["⇄ New on the Transmuter's phone: \"My teams\". Two groups of four forms, one for bosses and one for exploring; their faces appear on screen and one tap transforms you.", "📜 \"Contracts\": every day, three hunts in Bellwood chosen for your level, with tickets, gold and the \"Take me there\" button.", "🔥 Awakened bosses: defeat a Bellwood boss five times and you can call its version at your level, with a new attack and a guaranteed piece of its gear.", "🎭 The circus grand show: all four artists in a row and two at once at the end, with a timer and stars.", "⌚ Emergency transformation: if a hit would kill you, the Bracelet saves you with a random form (once every 10 minutes).", "🤝 Duo technique: two Transmuters who use a technique at the same time launch a combined attack. There are 15 different ones.", "🧬 New in Fusions: Cataclysm, the first fusion of three forms (Colossus, Ember and Prism). It is locked: it can't be obtained yet."]},
{"v": "8.84", "b": 506, "d": "2026-12-30", "es": ["🗺 App nueva en el teléfono del Transmutador: «Dónde salen». Es el mapa de Bellwood con cada enemigo y jefe en su sitio: su nivel, desde qué nivel tuyo aparece, qué suelta y el botón «Llévame».", "🔍 El mismo mapa está en el escáner del dial, en la pestaña «Mapa», y cada ficha tiene «Ver en el mapa».", "📖 En la Omnipedia, todos los enemigos y jefes de Bellwood tienen ya «Cómo llegar»: un trozo de mapa con su sitio, los pasos y la flecha. Su nombre y su nivel se ven aunque no los hayas escaneado; el escáner abre su punto débil.","🐞 Arreglado: Encapuchado, Arácnido, Señor del Cristal, Los Voltios y Chatarra no tenían flecha en el escáner ni en la Omnipedia. Ya te llevan hasta ellos."], "en": ["🗺 New app on the Transmuter's phone: \"Where they appear\". It is the Bellwood map with every enemy and boss in its place: its level, the level you need for it to appear, what it drops and the \"Take me there\" button.", "🔍 The same map is in the dial scanner, under the \"Map\" tab, and every file has \"See on the map\".", "📖 In the Omnipedia, every enemy and boss of Bellwood now has \"How to get there\": a piece of the map with its place, the steps and the arrow. Their name and level can be seen even if you have not scanned them; the scanner opens their weak point.","🐞 Fixed: Hooded One, Arachnid, Crystal Lord, The Volts and Scrapper had no arrow in the scanner or the Omnipedia. Now you are taken to them."]},
{"v": "8.83", "b": 505, "d": "2026-12-30", "es": ["🎭 Trastienda del circo de Bellwood: detrás del telón de la pista hay una sala nueva. Toca un cartel para llamar a su artista: Mantis (nivel 80), Melena (95), Ácido (110) y Bruto (130).", "👑 Cinco jefes nuevos por el mapa de Bellwood: Encapuchado (nivel 210), Arácnido (300), Señor del Cristal (420), Los Voltios (540) y Chatarra (650), que se arranca la coraza y cambia de forma a media vida.", "⚡ Grupos de Voltios (nivel 540) al sur y guardianes de la pirámide (nivel 270) al aire libre: ya no hay saltos grandes de nivel en Bellwood.", "🎁 Diez armaduras completas inspiradas en su ropa, nueve armas (entre ellas la melena de Melena, que azota de lejos) y nueve accesorios, para cualquier clase. Cada jefe suelta lo suyo, con seguro."], "en": ["🎭 Backstage at the Bellwood Circus: there is a new room behind the ring curtain. Touch a poster to call its artist: Mantis (level 80), Mane (95), Acid (110) and Brute (130).", "👑 Five new bosses across the Bellwood map: Hooded One (level 210), Arachnid (300), Crystal Lord (420), The Volts (540) and Scrapper (650), who tears off his plating and changes form at half health.", "⚡ Packs of Volts (level 540) in the south and pyramid guardians (level 270) out in the open: no more big level jumps in Bellwood.", "🎁 Ten full armor sets inspired by their clothes, nine weapons (including Mane's hair, which lashes from afar) and nine accessories, for any class. Each boss drops its own, with a pity counter."]},
{"v": "8.82", "b": 504, "d": "2026-12-30", "es": ["💬 Mensajes, nueva app del teléfono del Transmutador: Max y sus vecinos de Bellwood te escriben con 23 encargos cortos (llevar pedidos, buscar cosas, escanear, hacer fotos o ayudar con una forma), hasta cuatro al día. Dan oro, tickets y fama. A veces escribe también un número desconocido…", "📷 Cámara: haz fotos a los enemigos y lugares de Bellwood y llena un álbum de 43. Cada foto nueva da 2 tickets y hay premios al llegar a 10, 20, 30 y 43. Cada una puede tener hasta tres estrellas.", "👾 Omnipedia de enemigos: escanea un enemigo y se abre su artículo, con su punto débil y las formas que mejor le van. Esas formas, y sus fusiones, le hacen un 15 % más de daño."], "en": ["💬 Messages, a new app on the Transmuter's phone: Max and the neighbors of Bellwood text you with 23 short errands (deliver orders, find things, scan, take photos or lend a hand with a form), up to four a day. They give gold, tickets and fame. Sometimes an unknown number writes too…", "📷 Camera: photograph the enemies and places of Bellwood and fill an album of 43. Each new photo gives 2 tickets, with prizes at 10, 20, 30 and 43. Each one can earn up to three stars.", "👾 Omnipedia of enemies: scan an enemy to open its article, with its weak point and the forms that work best. Those forms, and their fusions, deal 15% more damage to it."]},
{"v": "8.81", "b": 503, "d": "2026-12-30", "es": ["📖 Omnipedia, nueva app en el teléfono del Transmutador: un artículo de cada forma y cada fusión con su resumen, daño, aguante, velocidad, pasiva, técnicas, cómo se consigue y con quién se fusiona.", "🔎 Busca por nombre o por técnica, salta de un artículo a otro y mira cada forma en movimiento. Si te falta una, «Llévame» enciende la flecha.", "⌚ Todas las técnicas de las formas explican ahora lo que hacen, también en «Mi set» del dial."], "en": ["📖 Omnipedia, a new app on the Transmuter's phone: an article on every form and fusion with its summary, damage, toughness, speed, passive, techniques, how to get it and what it fuses with.", "🔎 Search by name or technique, jump from one article to another and watch each form in motion. If you are missing one, “Take me there” turns on the arrow.", "⌚ Every form technique now explains what it does, also in the dial's “My set”."]},
{"v": "8.80", "b": 502, "d": "2026-12-30", "es": ["🧬 Cuatro fusiones nuevas del Transmutador, tan fuertes como las demás, cada una con su mecánica, cuatro técnicas, pasiva, maestría y cinemática de fusión.", "🌹 Zarcófago (Momia + Zarzal, nivel 417): ata con zarzas, y lo que le hagas a un atado lo sienten los demás. Planta una flor que dispara sola.", "⚡ Rastrueno (Frankenstein + Rastreador, nivel 437): marca a su presa, el rayo la persigue y, si cae, la marca salta a otro.", "👄 Trifauces (Duplo + Tragón, nivel 510): se hace tres, traga y guarda bocados que le protegen y que escupe como balas.", "👁 Argos (Vigía + Titán Astral, nivel 530): cinco ojos giran a su alrededor y disparan solos; puedes dejarlos de guardia o hacer que dibujen una estrella de luz."], "en": ["🧬 Four new Transmuter fusions, as strong as the others, each with its own mechanics, four techniques, passive, mastery and fusion cinematic.", "🌹 Thornophagus (Mummy + Bramble, level 417): binds with brambles, and whatever you do to one bound enemy the others feel. It plants a flower that shoots on its own.", "⚡ Thundertrack (Frankenstein + Tracker, level 437): marks its prey, lightning chases it, and the mark jumps to another if it falls.", "👄 Trimaw (Duplo + Glutton, level 510): splits in three, swallows and stores mouthfuls that protect it and that it spits as bullets.", "👁 Argus (Watcher + Astral Titan, level 530): five eyes orbit it and fire on their own; you can leave them on watch or have them draw a star of light."]},
{"v": "8.79", "b": 501, "d": "2026-12-30", "es": ["📱 Nuevo para el Transmutador: un teléfono junto a la barra de abajo. Su app Trajes de formas enseña cada skin, cómo se consigue y una flecha que te lleva.", "🎟️ Abre el STAR ARCADE en el centro de Bellwood: pista de baile, cazaglitches y jaula láser. Gana tickets y cámbialos por cuatro skins con efecto propio: Ascua Nocturna, Tragón Chef, Lobezno Ronin y Duplo Arlequín.", "⌚ Contraataque del Brazalete: transfórmate justo cuando te vayan a dar y el golpe no hace nada; además sueltas una onda que aturde."], "en": ["📱 New for the Transmuter: a phone next to the bottom bar. Its Form outfits app shows each skin, how to get it and an arrow that takes you there.", "🎟️ STAR ARCADE opens in downtown Bellwood: dance floor, glitch hunt and laser cage. Win tickets and trade them for four skins with their own effects: Night Ember, Chef Glutton, Ronin Wolfling and Harlequin Duplo.", "⌚ Bracelet Counter: transform right as you are about to be hit and the blow does nothing; you also release a stunning wave."]},
{"v": "8.78", "b": 500, "d": "2026-12-30", "es": ["👑 El Tirano, el jefe de Bellwood, sube a nivel 160 y aparece desde tu nivel 100. Su armadura, su ropa y sus brazos siguen siendo de nivel 120."], "en": ["👑 The Tyrant, the Bellwood boss, rises to level 160 and appears from your level 100. Its armor, clothes and arms are still level 120."]},
{"v": "8.77", "b": 499, "d": "2026-12-29", "es": ["👾 Los Huéspedes son ahora los enemigos de la calle en Bellwood: van de cuatro en cuatro, más de noche, y son solo un poco más altos que tu personaje. Pegan, escupen baba y saltan encima.", "👑 El Tirano es ahora un jefe único, más grande, en el campo al sur del aeropuerto. Tres ataques nuevos (rayo triple por los ojos, grietas en el suelo y embestida) y una furia con rayos en cruz.", "🎁 Los dos siguen soltando su armadura, su ropa y sus brazos. El Tirano estrena accesorio: Ojos del Tirano."], "en": ["👾 Hosts are now the street enemies of Bellwood: they come in fours, more at night, and are only a bit taller than your character. They punch, spit slime and leap on you.", "👑 The Tyrant is now a single, bigger boss in the field south of the airport. Three new attacks (triple eye beam, cracks in the ground and a charge) and a fury with crossed beams.", "🎁 Both still drop their armor, clothes and arms. The Tyrant gets a new accessory: Tyrant's Eyes."]},
{"v": "8.76", "b": 498, "d": "2026-12-29", "es": ["📼 Duplo se consigue ahora con su propia misión (nivel 500): entra en el Video Club de Bellwood y supera cinco salas con ecos, cintas, copias que se parten en dos y un jefe nuevo, La Primera Copia. Si ya tenías a Duplo, lo conservas.", "👁️ Vigía ya se puede conseguir (nivel 520): habla con Max, busca los seis ojos de piedra que Nora escondió por los mapas de Bellwood y resuelve la cámara del Museo: estatuas, espejos y una sala donde no te pueden ver.", "💪 Más daño contra enemigos: Tragón, Momia y Vigía +20 %, Duplo +10 %. En los duelos no cambia nada.", "➤ El dial explica dónde se consigue cada forma que te falta y, si ya tienes el nivel, el botón «Llévame» enciende la flecha."], "en": ["📼 Duplo now has its own quest (level 500): enter the Bellwood Video Club and clear five rooms with echoes, tapes, copies that split in two and a new boss, The First Copy. If you already had Duplo, you keep it.", "👁️ Watcher can now be obtained (level 520): talk to Max, find the six stone eyes Nora hid across the Bellwood maps and solve the Museum vault: statues, mirrors and a room where you must not be seen.", "💪 More damage against enemies: Glutton, Mummy and Watcher +20%, Duplo +10%. Duels are unchanged.", "➤ The dial explains where to get every form you are missing and, if you have the level, the “Take me there” button turns on the arrow."]},
{"v": "8.75", "b": 497, "d": "2026-12-29", "es": ["👾 Tiranos en Bellwood: enemigos nuevos (nivel 120) que van en grupos de 3 o 4 por la ciudad, más de noche. Rayo rojo por los ojos y golpe que rompe el suelo.", "👑 Tres jefes nuevos con tres ataques y uno de furia: Huésped (nivel 160, bosque), Soberano (nivel 360, pantano) y Quimera (nivel 480, desierto).", "🎁 Los cuatro sueltan con probabilidad su conjunto de armadura, su ropa para el armario y sus brazos como arma, para cualquier clase. Si no salen, hay un seguro.", "🚶 Vecinos nuevos en Bellwood: gente distinta que pasea por la vereda y cuenta la historia de la ciudad, también dentro de las casas. Los personajes de la historia siguen igual y los jugadores cazadores ya no aparecen allí.", "🔍 El escáner enseña, en «Cerca», a todos los enemigos del mapa de Bellwood donde estás y por dónde andan."], "en": ["👾 Tyrants in Bellwood: new enemies (level 120) that roam the city in packs of 3 or 4, more at night. Red beam from their eyes and a blow that cracks the ground.", "👑 Three new bosses with three attacks plus a fury one: Host (level 160, forest), Sovereign (level 360, swamp) and Chimera (level 480, desert).", "🎁 All four can drop their armor set, their clothes for the wardrobe and their arms as a weapon, for any class. If they do not drop, a pity counter guarantees them.", "🚶 New neighbors in Bellwood: different people who stroll along the sidewalk and tell the story of the city, inside the houses too. Story characters stay the same, and hunter players no longer appear there.", "🔍 In \"Nearby\", the scanner shows every enemy of the Bellwood map you are on and where they roam."]},
{"v": "8.74", "b": 496, "d": "2026-12-29", "es": ["☄️ Meteoro, fusión nueva del Transmutador (Bólido + Ascua, nivel 450): la forma que más resiste de todas, la tercera con más vida y de las más fuertes. Con cinemática de fusión, entrada y pasiva propias.", "🔥 Tres técnicas (Rodada de fuego, Caída del meteoro y Columnas de magma) y tres más a los niveles 460, 470 y 480: Lluvia de meteoros, Rebote ardiente e Impacto final.", "🟠 Casilla nueva de modo bola: tócala para rodar más rápido, aguantar más, arrollar enemigos y dejar llamas; tócala otra vez para ponerte de pie.", "🧬 El dial ahora tiene todas las formas juntas y un botón «Fusiones» que enseña las ocho fusiones con la misma información."], "en": ["☄️ Meteor, a new Transmuter fusion (Bolide + Ember, level 450): the toughest form of all, third in health and among the strongest. With its own fusion cutscene, entrance and passive.", "🔥 Three techniques (Fire roll, Meteor fall and Magma pillars) and three more at levels 460, 470 and 480: Meteor shower, Burning ricochet and Final impact.", "🟠 New ball mode slot: tap it to roll faster, resist more, run enemies over and leave flames; tap it again to stand up.", "🧬 The dial now has every form together and a “Fusions” button that shows the eight fusions with the same information."]},
{"v": "8.73", "b": 495, "d": "2026-12-29", "es": ["🧬 Tres fusiones nuevas del Transmutador, las más fuertes después de Grandote: Geoda (Prisma + Forma pequeña, nivel 387), Fumarola (Ascua + Abisal, 397) y Avispón (Insecto + Coloso, 407). Cada una con cuatro técnicas, tres más por desbloquear, pasiva, entrada y cinemática de fusión propia.", "💎 Geoda es la que más aguanta: minas que revientan en púas y escudos de cristal que paran disparos. 🌊 Fumarola mezcla fuego y agua, y al nadar sus llamas se vuelven azules. 🐝 Avispón vuela, cruza lagos, pica y escupe ácido.", "⭐ Como las demás fusiones, con maestría 100 duran mientras quede batería.", "🟥 En el dial, las barras rojas de Daño marcan las formas que pasan del límite normal."], "en": ["🧬 Three new Transmuter fusions, the strongest after Hugeling: Geode (Prism + Small Form, level 387), Fumarole (Ember + Abyssal, 397) and Hornet (Insect + Colossus, 407). Each has four techniques, three more to unlock, a passive, an entrance and its own fusion cutscene.", "💎 Geode is the toughest: mines that burst into spikes and crystal shields that stop shots. 🌊 Fumarole mixes fire and water, and its flames turn blue when it swims. 🐝 Hornet flies, crosses lakes, stings and spits acid.", "⭐ Like the other fusions, at mastery 100 they last as long as there is battery.", "🟥 On the dial, red Damage bars mark the forms that go beyond the normal limit."]},
{"v": "8.72", "b": 494, "d": "2026-12-29", "es": ["⌚ La señal del Brazalete: historia del Transmutador en nueve capítulos, en Bellwood, con cinemáticas, visiones, peleas y decisiones. Habla con Max o ábrela en la Línea del tiempo, en su propia sección. Cada capítulo pide un nivel, del 1 al 400.", "🎁 Cada capítulo sube 1 o 2 niveles y da un premio una sola vez. Se puede repetir sin recompensa. El último abre a Grandote.", "🔧 Base secreta de Max bajo su fontanería y un jefe nuevo, Zhorak, el Oyente. Al final, un portal lleva a la Temporada 2: próximamente.", "✦ Omninivel: desde el nivel 700 el Transmutador sigue subiendo hasta el 2000. Míralo en el dial. No cuenta en los duelos."], "en": ["⌚ The Bracelet's Signal: the Transmuter's story in nine chapters, set in Bellwood, with cutscenes, visions, fights and choices. Talk to Max or open it from its own section in the Timeline. Each chapter needs a level, from 1 to 400.", "🎁 Each chapter gives 1 or 2 levels and a one-time reward. You can replay it with no reward. The last one unlocks Hugeling.", "🔧 Max's secret base under his plumbing shop and a new boss, Zhorak the Listener. At the end, a portal leads to Season 2: coming soon.", "✦ Omnilevel: from level 700 the Transmuter keeps levelling up to 2000. See it on the dial. It does not count in duels."]},
{"v": "8.71", "b": 493, "d": "2026-12-29", "es": ["🏙 Grandote es mucho más grande: el edificio más alto de Bellwood le llega al pecho. La cámara se aleja más y sus golpes, cráteres y rayos crecen con él. Sigue bloqueado.", "⚡ La gente de los pueblos y ciudades se dibuja más rápido, con el mismo aspecto."], "en": ["🏙 Hugeling is much bigger: the tallest building in Bellwood reaches his chest. The camera pulls back further, and his hits, craters and rays grow with him. Still locked.", "⚡ People in towns and cities are drawn faster, looking exactly the same."]},
{"v": "8.70", "b": 492, "d": "2026-12-29", "es": ["🧬 Fusiones del Transmutador, en su propia página del dial: Volcán (Coloso + Ascua, nivel 347), Ciclón (Céfiro + Circuito, 357), Arrecife (Abisal + Prisma, 367) y Aullido (Lobezno + Espectro, 377). Cada una tiene pasiva, maestría, 4 técnicas y 2 más por nivel.", "⏳ Una fusión empieza durando 30 segundos y dura más con cada nivel de maestría. Con 100, dura mientras quede batería.", "🎬 Cinemática propia para cada fusión: chocan, giran, se encierran en cristal o una posee a la otra. Duplo y Tragón estrenan escenario en la suya.", "🏙 Grandote, el gigante más alto que los edificios, ya se ve en el dial. Es el primero en vida y daño, y todavía no se puede conseguir.", "❤ Todas las formas dan más vida: Grandote la que más y las fusiones justo detrás.", "🔧 Frenar a un enemigo mojado ya no lo congela con Duplo ni con las fusiones. Si otro jugador con Tragón se desconecta, su basura también se va."], "en": ["🧬 Transmuter fusions, on their own page of the dial: Volcano (Colossus + Ember, level 347), Cyclone (Zephyr + Circuit, 357), Reef (Abyssal + Prism, 367) and Howler (Wolfling + Specter, 377). Each has a passive, mastery, 4 techniques and 2 more by level.", "⏳ A fusion starts at 30 seconds and lasts longer with each mastery level. At 100, it lasts as long as there is battery.", "🎬 Each fusion has its own cinematic: they clash, spin, get encased in crystal or one possesses the other. Duplo and Glutton get a new stage in theirs.", "🏙 Hugeling, the giant taller than buildings, can already be seen on the dial. It ranks first in health and damage, and cannot be obtained yet.", "❤ Every form gives more health: Hugeling the most, with the fusions right behind.", "🔧 Slowing a wet enemy no longer freezes it with Duplo or the fusions. If another player using Glutton disconnects, the trash goes away too."]},
{"v": "8.69", "b": 491, "d": "2026-12-29", "es": ["🕳 Bellwood por debajo: baja a las alcantarillas, recoge bolsas de basura y búscalas en tu inventario. Un 20 % trae de 5 a 10 de ADN de Tragón; con 100 y nivel 340 desbloqueas la forma. Tragón se come los tapones y abre túneles con cofres.", "🚨 Alarmas en la ciudad (robos, fuego, robots, derrumbes y gatos) y fama de héroe: saludos, regalos y tu estatua en la plaza; si rompes la calle, se apartan y ponen carteles.", "🛸 De noche cae una nave en el desierto: cinco salas, cinco formas y ADN estelar. Y una carrera de formas: corre, nada, vuela y trepa.", "💨 Céfiro camina más rápido y tiene un botón con cinco marchas. Atacar las apaga.", "👥 Duplo: ninguna técnica congela ya. Técnica nueva «¡Te tengo!»: sus clones sujetan al enemigo mientras le pega. En Duplo y Tragón, las que se abren por nivel son las que más dañan."], "en": ["🕳 Bellwood below: go down to the sewers, pick up trash bags and search them in your inventory. 20% hold 5 to 10 Glutton DNA; with 100 and level 340 you unlock the form. Glutton eats the plugs and opens tunnels with chests.", "🚨 City alarms (robberies, fire, robots, collapses and cats) and hero fame: greetings, gifts and your statue in the square; if you wreck the street, people avoid you and put up signs.", "🛸 At night a ship falls in the desert: five rooms, five forms and stellar DNA. And a form race: run, swim, fly and climb.", "💨 Zephyr walks faster and has a button with five gears. Attacking turns them off.", "👥 Duplo: no technique freezes anymore. New technique “Gotcha!”: its clones hold the enemy while it hits. For Duplo and Glutton, the techniques unlocked by level now hit the hardest."]},
{"v": "8.68", "b": 490, "d": "2026-12-29", "es": ["📖 La historia sigue: Parte VI, «El borde de lo pintado» (nivel 400-500). Lienya va contigo a los tres desiertos a buscar los hilos que dejaron Lima, el Monte Osore y Chihuahua.", "🧵 Parte VII, «El hilo que despierta» (nivel 500-600). Las Tierras Tejidas se acortan, la Hilandera no era lo que contaban y descubres el nombre del Tejedor que te guardó sitio.", "🕳 Mapa nuevo, el Revés del tapiz, y jefe nuevo, el Hueco del Telar (nivel 610), con cuatro ataques propios. Al terminar: el Ojal de Oriel y la Capa de los Tres Hilos.", "👁 Escenas nuevas, 12 recuerdos ilustrados y decisiones con respuesta. Todo en los 7 idiomas.", "✨ Línea del tiempo: 14 capítulos nuevos y, aparte, el Mar de Dawn y el Grand Line contados isla por isla."], "en": ["📖 The story goes on: Part VI, “The Edge of the Painted” (level 400-500). Lienya goes with you to the three deserts to find the threads left by Lima, Mount Osore and Chihuahua.", "🧵 Part VII, “The Thread That Wakes” (level 500-600). The Woven Lands are shrinking, the Spinner was not what people said, and you learn the name of the Weaver who kept a place for you.", "🕳 New map, the Back of the Tapestry, and new boss, the Loom's Hollow (level 610), with four attacks of its own. Rewards: Oriel's Eyelet and the Cloak of the Three Threads.", "👁 New scenes, 12 illustrated memories and choices that get an answer. All in the 7 languages.", "✨ Timeline: 14 new chapters and, separately, the Dawn Sea and the Grand Line told island by island."]},
{"v": "8.67", "b": 489, "d": "2026-12-29", "es": ["🟢 Transmutador, forma nueva: Duplo (nivel 350). Siempre lleva un clon libre que pelea por su cuenta, y «Multiplicarse» añade dos más con la mitad de tu vida y de tu fuerza.", "💥 Duplo agarra un clon, gira con él y lo lanza; pega entre los tres; cambia de sitio con uno. Después aprende la Torre de Duplos, que se lanzan en picado, el Eco sónico y la Estampida.", "🗑 Forma nueva: Tragón (nivel 370). La basura sale a su alrededor mientras lo usas y se va al dejarlo. Se come a un enemigo y lo escupe contra los demás, lanza basura, vomita ácido y eructa veneno.", "⭐ Tragón es la cuarta forma en fuerza y en vida; Duplo, la quinta en fuerza y la tercera en vida. Cada una tiene su maestría de 100 niveles, su entrada y su cinemática."], "en": ["🟢 Transmuter, new form: Duplo (level 350). It always has a free clone that fights on its own, and “Multiply” adds two more with half your health and strength.", "💥 Duplo grabs a clone, spins with it and throws it; strikes as a trio; swaps places with one. Later it learns the Tower of Duplos, which dive at the enemy, the Sonic echo and the Stampede.", "🗑 New form: Glutton (level 370). Trash appears around it while you use it and goes away when you stop. It eats an enemy and spits it at the others, throws trash, vomits acid and burps poison.", "⭐ Glutton is the fourth form in strength and in health; Duplo is fifth in strength and third in health. Each has its own 100-level mastery, entrance and cutscene."]},
{"v": "8.66", "b": 488, "d": "2026-12-29", "es": ["⌚ El Brazalete se abre al instante: las caras de las formas se preparan solas al entrar al juego y se guardan toda la sesión. Antes la primera vez tardaba unos segundos.", "🌐 Los textos de Bellwood, el Centro de pruebas, el clon y las cinemáticas ya están también en portugués, japonés, turco, francés y alemán."], "en": ["⌚ The Bracelet opens instantly: the faces of the forms are prepared on their own when you enter the game and kept for the whole session. Before, the first time took a few seconds.", "🌐 The texts of Bellwood, the Trial Center, the clone and the cutscenes are now also in Portuguese, Japanese, Turkish, French and German."]},
{"v": "8.65", "b": 487, "d": "2026-12-29", "es": ["✦ Línea del tiempo: toca Misiones y verás toda la historia en 5 partes y 31 capítulos, cada uno con su jefe o personaje más importante. Lo que ya hiciste sale a color; lo que falta, en gris y con candado.", "👆 Toca un capítulo para leer su resumen y ver sus misiones; toca una misión y se abre en el menú.", "❗ El botón dorado «Misiones» lleva al menú de siempre (historia, secundarias, trabajo y hechas), y desde ahí vuelves a la línea del tiempo.", "🎄 Debajo, la historia extra de Navidad en el Polo Norte.", "🍕 Las comidas ya se parecen a lo que son: 99 iconos nuevos o cambiados (pizza, helado, tacos, sandía, batidos…).", "🌐 La línea del tiempo está en los 7 idiomas."], "en": ["✦ Timeline: tap Quests to see the whole story in 5 parts and 31 chapters, each with its most important boss or character. What you have done is in colour; what is left is grey and locked.", "👆 Tap a chapter to read its summary and see its quests; tap a quest to open it in the menu.", "❗ The golden “Quests” button opens the usual menu (story, side, work and done), and from there you can return to the timeline.", "🎄 Below it, the extra Christmas story at the North Pole.", "🍕 Food now looks like what it is: 99 new or changed icons (pizza, ice cream, tacos, watermelon, smoothies…).", "🌐 The timeline is available in all 7 languages."]},
{"v": "8.64", "b": 486, "d": "2026-12-29", "es": ["🧬 Transmutador: cada una de las 17 formas tiene ahora su propia mutación en la cinemática. En Coloso tu piel se vuelve roja y te salen brazos, en Ascua te prendes, en Insecto te brotan alas… Con fondo, cámara y ataque final propios.", "⭐ Superar la prueba de una forma sube 5 niveles su maestría la primera vez y 1 cada día. Si ya la habías superado, los 5 niveles te llegan al entrar.", "⭐ La barra amarilla de maestría enseña ahora lo que llevas de los 100 niveles.", "💎 Prueba de Prisma rehecha: un círculo verde marca dónde ponerte, el rayo se desvía solo y los cristales se ven siempre. La de Momia ya no se atasca con los dos postes sueltos.", "🎵 Bellwood: «Las piedras que cantan» se mudan del campamento al salar del desierto, con sitio de sobra y su propio suelo.", "🚀 El juego va más fluido en todos los mapas, sobre todo en los teléfonos sencillos."], "en": ["🧬 Transmuter: each of the 17 forms now has its own mutation in the cutscene. As Colossus your skin turns red and you grow extra arms, as Ember you catch fire, as Insect you sprout wings… Each with its own backdrop, camera and final attack.", "⭐ Clearing a form's trial raises its mastery by 5 levels the first time and 1 every day. If you had already cleared it, you get the 5 levels when you log in.", "⭐ The yellow mastery bar now shows how far you are out of the 100 levels.", "💎 Prism's trial remade: a green circle shows where to stand, the beam deflects by itself and the crystals are always in view. Mummy's no longer gets stuck with both posts loose.", "🎵 Bellwood: “The Singing Stones” move from the campsite to the desert salt flat, with plenty of room and their own floor.", "🚀 The game runs more smoothly on every map, especially on basic phones."]},
{"v": "8.63", "b": 485, "d": "2026-12-29", "es": ["⌚ Transmutador: cinemática al transformarte, para todas las formas. Primer plano del Brazalete, media vuelta de cámara mientras cambia tu cuerpo y la cara de tu nueva forma.", "Mientras dura, todo se para y nadie puede hacerte daño. Arriba a la derecha tienes el botón «Saltar».", "Sale completa la primera vez que usas cada forma y después en una versión de un segundo. En Ajustes puedes ponerla siempre completa, siempre corta o quitarla."], "en": ["⌚ Transmuter: a transformation cutscene for every form. A close-up of the Bracelet, a half turn of the camera while your body changes, and the face of your new form.", "While it plays everything stops and nothing can hurt you. The “Skip” button is at the top right.", "You see it in full the first time you use each form and then as a one-second version. In Settings you can make it always full, always short, or turn it off."]},
{"v": "8.62", "b": 484, "d": "2026-12-28", "es": ["🎯 Bellwood: nuevo Centro de pruebas junto al bosque. Una prueba para cada una de las dieciséis formas del Brazalete que tengas desbloqueadas, con premio la primera vez y otro cada día.", "💀 Tu clon con Brazalete (desde nivel 60, para todas las clases): tiene tu nivel y se adapta a tu equipo y a tus despertares. Responde a tu forma con la que cree mejor y, con poca vida, usa Noctorius, una forma que solo tiene él, con cuatro habilidades propias.", "⏳ En esa pelea, cuando alguien usa una forma, el clon y sus ataques van a cámara lenta un momento. También online.", "✨ Cada forma del Brazalete entra a su manera: Coloso cae y agrieta el suelo, la Momia sale de su sarcófago, Espectro sube por un portal… Con un efecto propio cada 15 segundos.", "🌊 Poderes en la calle de Bellwood: Céfiro corre sobre el agua, Coloso aparta rocas, Ascua quema zarzas y la forma pequeña baja por huecos. Hay quince cofres escondidos, marcados en el mapa."], "en": ["🎯 Bellwood: new Trial Center next to the forest. One trial for each of the sixteen Bracelet forms you have unlocked, with a first-time prize and another one every day.", "💀 Your clone with a Bracelet (from level 60, for every class): it has your level and adapts to your gear and awakenings. It answers your form with the one it thinks is best and, at low health, uses Noctorius, a form only it has, with four abilities of its own.", "⏳ In that fight, when someone uses a form, the clone and its attacks go in slow motion for a moment. Online too.", "✨ Each Bracelet form now has its own entrance: Colossus lands and cracks the ground, the Mummy rises from its sarcophagus, Specter comes up through a portal… With its own effect every 15 seconds.", "🌊 Powers around Bellwood: Zephyr runs on water, Colossus pushes boulders, Ember burns brambles and the small form goes down holes. There are fifteen hidden chests, marked on the map."]},
{"v": "8.61", "b": 483, "d": "2026-12-28", "es": ["64 habilidades de las siete clases tienen un dibujo nuevo, propio de cada una y con más detalle. Su daño, su alcance y su espera no cambian.", "🐟 Pez: fauces de megalodón, olas gigantes, un kraken y un leviatán que cae del cielo.", "🔮 Mago: un meteoro de verdad, runas que caen, un agujero negro y púas de hielo.", "🏹 Arquero: fénix en picado, un lobo de hojas, raíces que brotan y una lluvia de plumas.", "🗡 Asesino: hacha de verdugo, sombras que atacan, cuervos y una calavera tóxica.", "🛡 Guerrero: león que ruge, avatar gigante, espada del cielo y rocas con lava.", "💀 Invocador: la Parca, esqueletos que bailan y la Puerta del Más Allá que se abre.", "🎵 Bardo: tambores, coro de ángeles, arpa celestial y una tormenta de rayos."], "en": ["64 skills across the seven classes have new artwork, unique to each one and more detailed. Their damage, range and cooldown stay the same.", "🐟 Fishfolk: megalodon jaws, giant waves, a kraken and a leviathan falling from the sky.", "🔮 Mage: a real meteor, falling runes, a black hole and ice spikes.", "🏹 Archer: diving phoenixes, a wolf made of leaves, sprouting roots and a rain of feathers.", "🗡 Assassin: an executioner's axe, attacking shadows, crows and a toxic skull.", "🛡 Warrior: a roaring lion, a giant avatar, a sword from the sky and lava rocks.", "💀 Summoner: the Reaper, dancing skeletons and the Gate to the Beyond opening.", "🎵 Bard: drums, a choir of angels, a celestial harp and a lightning storm."]},
{"v": "8.60", "b": 482, "d": "2026-12-28", "es": ["Pez, Asesino, Mago y Arquero se juegan ahora distinto. Cada uno tiene su propia mecánica desde el nivel 10, sin botones nuevos.", "🐟 Pez, «Olor a sangre»: cada golpe suma una gota de sangre. Con cinco, tu próximo ⚔ devora al enemigo y te cura.", "🗡 Asesino, «Paso de sombra»: si esquivas justo antes del golpe te vuelves sombra, y tu próximo golpe es un crítico más fuerte.", "🔮 Mago, «Círculo arcano»: quédate quieto en combate y saldrá tu círculo. Cada habilidad enciende una runa y, con tres, estallan sobre el enemigo.", "🏹 Arquero, «Punto débil»: busca la marca dorada junto al enemigo y dispara desde ese lado para un crítico seguro.", "Duelos entre jugadores: ⚔ y las habilidades de clase ya apuntan al rival, y la fuerza de las siete clases queda mucho más pareja.", "Transmutador: contra otros jugadores sus formas pegan más en niveles bajos y menos en niveles altos. Su vida y su daño a monstruos no cambian."], "en": ["Fishfolk, Assassin, Mage and Archer now play differently. Each has its own mechanic from level 10, with no new buttons.", "🐟 Fishfolk, \"Scent of blood\": every hit adds a drop of blood. At five, your next ⚔ devours the enemy and heals you.", "🗡 Assassin, \"Shadow step\": dodge right before the hit to turn into a shadow, and your next hit is a stronger critical.", "🔮 Mage, \"Arcane circle\": stand still in combat and your circle appears. Each skill lights a rune and, with three, they explode on the enemy.", "🏹 Archer, \"Weak spot\": look for the golden mark beside the enemy and shoot from that side for a guaranteed critical.", "Duels between players: ⚔ and class skills now aim at your rival, and the strength of the seven classes is much more even.", "Transmuter: against other players its forms hit harder at low levels and softer at high levels. Its health and its damage to monsters stay the same."]},
{"v": "8.59", "b": 481, "d": "2026-12-28", "es": ["Jefes de nivel 600 a 700: los de pelea larga (Arlong, Smoker, Drum, Alabasta, Skypiea y Garp, entre otros) tienen menos defensa. Tus golpes hacen más daño y las peleas más largas duran unos 2 minutos menos. Su vida, su ataque y sus premios no cambian."], "en": ["Bosses from level 600 to 700: the long fights (Arlong, Smoker, Drum, Alabasta, Skypiea and Garp, among others) have less defence. Your hits deal more damage and the longest fights last about 2 minutes less. Their HP, attack and rewards do not change."]},
{"v": "8.58", "b": 480, "d": "2026-12-27", "es": ["Arreglado: en el cielo, el Reino Celeste, el Velo Roto, el Lienzo y las tres zonas de nivel 400 a 500, cada enemigo contaba ocho veces. Ahora cuenta una, así que de nivel 200 a 500 se avanza más despacio, como estaba previsto.", "Más oro desde el nivel 500: sube poco a poco y, desde el 550, los enemigos dan el doble y los jefes la mitad más."], "en": ["Fixed: in the sky, the Celestial Kingdom, the Broken Veil, the Canvas and the three level 400 to 500 zones, each enemy counted eight times. Now it counts once, so progress from level 200 to 500 is slower, as intended.", "More gold from level 500: it rises little by little and, from level 550, enemies give twice as much and bosses half as much again."]},
{"v": "8.57", "b": 479, "d": "2026-12-27", "es": ["Oficios claros: ▦ Atajos › ¿Qué hago ahora? te dice en pocas líneas qué puedes talar, picar o pescar ahora, a cuántos pasos está, y qué nivel o herramienta te falta para lo siguiente.", "«Llévame» ya solo te lleva a árboles, vetas y orillas que puedes usar. La flecha no se apaga hasta que estás al lado, y una flechita dorada marca el árbol o la veta.", "Si un árbol es de adorno o aún no puedes con él, el juego te dice el motivo exacto y dónde conseguir la herramienta.", "Tu armadura: los materiales de las cuatro piezas van sumados en una sola lista, cada uno con su flecha.", "Arreglado: la flecha ya lleva al aeropuerto, al barco o a la entrada cuando el sitio está en otro país o mapa. Antes no salía nada."], "en": ["Clear jobs: ▦ Shortcuts › What do I do now? tells you in a few lines what you can chop, mine or fish now, how many steps away it is, and which level or tool you need for the next one.", "\"Take me\" now only leads to trees, veins and shores you can use. The arrow stays on until you are right next to it, and a small golden arrow marks the tree or vein.", "If a tree is decorative or you can't handle it yet, the game tells you exactly why and where to get the tool.", "Your armour: the materials for all four pieces are added up in one list, each with its own arrow.", "Fixed: the arrow now leads to the airport, ship or entrance when the place is in another country or map. Before, nothing showed up."]},
{"v": "8.56", "b": 478, "d": "2026-12-27", "es": ["Combo de formas del Transmutador: usa una técnica, cambia de forma antes de 8 segundos y la siguiente hace un 30 % más de daño y suelta un torbellino de las dos formas. Ascua y Céfiro juntas hacen un tornado de fuego.", "Brazalete loco: muy de vez en cuando te transforma en otra de tus formas, con un 25 % más de daño y la batería llena. Se puede apagar en el dial, en «Mejoras».", "El dial tiene una segunda página con Vigía, la forma de los muchos ojos. Todavía está bloqueada: no hay manera de conseguirla por ahora.", "Arreglado: la Arqueóloga del desierto de Bellwood ya no está encajada en su sitio."], "en": ["Transmuter form combo: use a technique, change form within 8 seconds and the next one deals 30% more damage and releases a whirlwind of both forms. Ember and Zephyr together make a fire tornado.", "Crazy Bracelet: very rarely it turns you into another of your forms, with 25% more damage and a full battery. You can turn it off on the dial, under “Upgrades”.", "The dial has a second page with Watcher, the form with many eyes. It is still locked: there is no way to get it for now.", "Fixed: the Archaeologist in the Bellwood desert is no longer stuck in her spot."]},
  {"v": "8.55", "b": 477, "d": "2026-12-27", "es": ["Diseños nuevos de Bellwood, en el estilo de las formas del Brazalete: Caballero Eterno (con su espada), Robot Cazador, Robot Explorador y Doctor Animal.", "Los cinco mapas de Bellwood salen en el atlas: la ciudad, el valle, el barrio, el pantano y el fondo del lago.", "Escáner: pestaña nueva «Guía». Explica cada sitio de Bellwood, sus salidas y sus enemigos, y te lleva con la flecha. Un punto rojo marca lo que no has leído.", "Al acercarte a un borde que lleva a otro mapa, un aviso te dice a cuál. La flecha ya sabe ir de un mapa de Bellwood a otro.", "Arreglado: la mascota ya nada en el lago en vez de andar por encima, la sombra ya no se queda suelta en el agua y el botón de curarte ya no tapa la misión."], "en": ["New Bellwood designs in the style of the Bracelet forms: Forever Knight (with its sword), Hunter Robot, Scout Robot and Doctor Animal.", "Bellwood's five maps are in the atlas: the city, the valley, the residential area, the swamp and the lake bed.", "Scanner: new \"Guide\" tab. It explains each place in Bellwood, its exits and its enemies, and takes you there with the arrow. A red dot marks what you have not read.", "When you get close to an edge that leads to another map, a notice tells you which one. The arrow can now go from one Bellwood map to another.", "Fixed: pets now swim in the lake instead of walking on it, the shadow no longer floats loose on the water and the healing button no longer covers the quest."]},
{"v": "8.54", "b": 476, "d": "2026-12-27", "es": ["Brazalete: las 16 formas caben ya en una sola página del dial, con mejoras propias que se compran con sus puntos: rayo que apuntas con el brazo, onda verde que te salva de morir, más batería, cambio rápido e imán de ADN. Tiene su maestría, del 0 al 30.", "Forma nueva: Momia (nivel 270). Larga y estirada, esquiva uno de cada cinco golpes y enreda, frena y atrapa. Tres técnicas más a nivel 350, 360 y 370.", "Forma nueva: Frankenstein (nivel 400), la que más daño hace. Carga sus puños de electricidad verde, lanza rayos y golpea el suelo. Tres técnicas más a nivel 410, 420 y 430.", "Misión de la gran pirámide, en el desierto de Bellwood: cinco salas que se superan con formas distintas (Coloso, Ascua, Abisal y la Forma pequeña) y una jefa nueva, la Momia Escarlata.", "Misión del castillo de la tormenta, en el bosque de Bellwood: tres salas de puzles para reunir a Frankenstein y despertarlo con un rayo.", "El dial explica cómo conseguir cada forma, y un botón de flecha te guía hasta las que te faltan. El escáner marca con una flecha al enemigo que buscas y enseña su nivel y el tuyo."], "en": ["Bracelet: all 16 forms now fit on a single dial page, with its own upgrades bought with its points: a ray you aim with your arm, a green wave that saves you from death, more battery, quick change and a DNA magnet. It has its own mastery, from 0 to 30.", "New form: Mummy (level 270). Long and stretched, it dodges one hit in five and entangles, slows and traps. Three more techniques at level 350, 360 and 370.", "New form: Frankenstein (level 400), the one that deals the most damage. It charges its fists with green electricity, throws bolts and pounds the ground. Three more techniques at level 410, 420 and 430.", "Quest of the great pyramid, in the Bellwood desert: five rooms cleared with different forms (Colossus, Ember, Abyssal and the Small form) and a new boss, the Scarlet Mummy.", "Quest of the storm castle, in the Bellwood forest: three puzzle rooms to gather Frankenstein and awaken him with a bolt of lightning.", "The dial explains how to get each form, and an arrow button guides you to the ones you are missing. The scanner points an arrow at the enemy you look for and shows its level and yours."]},
{"v": "8.53", "b": 475, "d": "2026-12-26", "es": ["Bellwood crece hacia el oeste, junto al bosque: el Valle de Bellwood, con la Academia de Magia, la Torre Bellwood, la calle GAMES y un lago. Se puede entrar en la Academia, en la torre y en los recreativos.", "Se nada en el lago, y casi todas las formas del Transmutador nadan con su propia animación. Ascua se apaga y Coloso se hunde.", "Sumérgete desde el muelle: en el fondo del lago viven criaturas de nivel 47-48 y un jefe nuevo de nivel 50, el Leviacoraza, con cinco ataques. Puede soltar su perla.", "Abisal saca la cola en el agua: nada mucho más rápido y gana Instinto del mar (+18 % de ataque y +12 % de defensa). También en el Fondo Marino y en Nerea.", "Mapa nuevo al sur del valle: el Pantano de Bellwood, con Amasijos de nivel 45 y la cabaña de Mamá Odile.", "Cinco acertijos por el mapa, con premio una vez al día; si resuelves los cinco, hay otro más.", "Ropa de robot: casco puntiagudo, coraza, piernas y botas. Los robots del bosque sueltan una pieza que no tengas el 5 % de las veces.", "Transmutador: botón «Escáner» en el dial, en forma humana. Un barrido amarillo marca a los enemigos cercanos y abre su ficha; también puedes buscar a cualquiera por su nombre.", "La hoguera del bosque tiene ahora su claro de tierra.", "Arreglado: varios efectos de las formas no se veían, como la transparencia del Espectro, el Rastreador bajo tierra, la bola gigante del Bólido y el salto del Coloso."], "en": ["Bellwood grows to the west, by the forest: Bellwood Valley, with the Academy of Magic, Bellwood Tower, GAMES street and a lake. You can enter the Academy, the tower and the arcade.", "You can swim in the lake, and almost every Transmuter form swims with its own animation. Ember goes out and Colossus sinks.", "Dive from the dock: level 47-48 creatures live on the lake bed, along with a new level 50 boss, the Leviashell, with five attacks. It can drop its pearl.", "Abyssal grows its tail in water: it swims much faster and gains Sea instinct (+18% attack and +12% defense). In the Seabed and Nerea too.", "New map south of the valley: Bellwood Swamp, with level 45 Tangles and Mama Odile's cabin.", "Five puzzles around the map, each with a prize once a day; solve all five and there is one more.", "Robot outfit: pointed helmet, chestplate, legs and boots. The forest robots drop a piece you do not have 5% of the time.", "Transmuter: \"Scanner\" button in the dial, in human form. A yellow sweep marks nearby enemies and opens their file; you can also search any enemy by name.", "The forest campfire now sits in its own dirt clearing.", "Fixed: several form effects were not showing, such as Specter's transparency, Tracker underground, Bolide's giant ball and Colossus's jump."]},
{"v": "8.52", "b": 474, "d": "2026-12-26", "es": ["Transmutador: al nivel 300 cada forma aprende tres técnicas nuevas, animadas y algo más fuertes. Son 42 y ninguna se repite.", "Ascua ya vuela: arranca una roca, se sube y la impulsa con sus llamas. En el mundo cruza agua y barrancos.", "Prisma saca de sus manos un escudo, una navaja y un martillo de cristal; Coloso da un salto gigante y choca sus cuatro puños; Céfiro suelta un ciclón; Espectro se mete en un portal…", "Nuevo botón «Mi set» en el dial ⌚: pon y quita las técnicas que quieras en las casillas de siempre. Cada forma guarda su set.", "La Supernova del Titán Astral ahora se llama Explosión estelar, para que no se llame igual que la de Ascua.", "Bellwood crece: sigue andando hacia el este por las calles del sur y llegas al barrio residencial, con trece casas, jardines, piscinas y un parque con estanque.", "Se entra en ocho sitios distintos por dentro: la casa de los Parker (y el cuarto de Danny), la casa moderna, la de la abuela Rose, la cocina de los Miller, una sala de juegos, el estudio de música y el taller de Gus. Con vecinos y cosas que tocar."], "en": ["Transmuter: at level 300 each form learns three new animated techniques, a bit stronger. There are 42 and none is repeated.", "Ember now flies: it rips out a rock, hops on and pushes it with its flames. In the world it crosses water and cliffs.", "Prism forms a crystal shield, blade and hammer in its hands; Colossus makes a giant leap and clashes its four fists; Zephyr releases a cyclone; Specter steps through a portal…", "New “My set” button on the ⌚ dial: place and remove the techniques you want in the usual slots. Each form keeps its own set.", "The Astral Titan's Supernova is now called Stellar burst, so it no longer shares its name with Ember's.", "Bellwood grows: keep walking east along the southern streets and you reach the residential area, with thirteen houses, gardens, pools and a pond park.", "Eight different interiors to enter: the Parkers' house (and Danny's room), the modern house, Grandma Rose's, the Millers' kitchen, a game room, the music studio and Gus's workshop. With neighbors and things to use."]},
{"v": "8.51", "b": 473, "d": "2026-12-26", "es": ["Más fluido de noche en los pueblos: las luces se calculan una vez cada pocos fotogramas en lugar de en cada uno, y ya no se dibujan sombras que quedan fuera de la pantalla.", "Los objetos malditos ya solo caen si son de un nivel parecido al tuyo y al del enemigo: el Rey Slime no volverá a dar el Yelmo del Vacío (nivel 120).", "Transmutador: cada forma tiene su maestría, del 0 al 100. Sube luchando con ella (unas 5 horas hasta el máximo) y da hasta +15 % de daño y +10 % de vida. Se ve en el dial.", "Transmutador: las siete formas que no tenían pasiva ya la tienen (Forma pequeña, Insecto, Céfiro, Ascua, Prisma, Coloso y Titán Astral).", "Transmutador: si caes en combate, revives en Bellwood.", "Arreglado: el segundo golpe de la Ascensión y el cañón del modo tanque no salían con ⚔ en casi ninguna forma.", "Nueva arma: Pistola de plasma (nivel 30, para todas las clases). La suelta el Doctor Animal: 15 % por victoria, segura a la décima."], "en": ["Smoother at night in towns: lights are computed once every few frames instead of every frame, and shadows outside the screen are no longer drawn.", "Cursed items now only drop if they are close to your level and the enemy's: the Slime King will no longer give the Void Helm (level 120).", "Transmuter: each form has its own mastery, from 0 to 100. It rises by fighting with it (about 5 hours to the maximum) and gives up to +15% damage and +10% health. You can see it on the dial.", "Transmuter: the seven forms without a passive now have one (Small form, Insect, Zephyr, Ember, Prism, Colossus and Astral Titan).", "Transmuter: if you fall in battle, you revive in Bellwood.", "Fixed: the Ascension's second hit and the tank mode cannon did not come out with ⚔ in almost any form.", "New weapon: Plasma Pistol (level 30, for every class). Doctor Animal drops it: 15% per win, guaranteed by the tenth."]},
{"v": "8.50", "b": 472, "d": "2026-12-26", "es": ["🎪 Circo nuevo en Bellwood, entre la ciudad, el bosque y el aeropuerto. Dentro espera un jefe de nivel 60: Carcajada, el payaso, con martillazos, esferas de luz, giros, una risa que frena y un gran final.", "🤡 El payaso puede soltar su ropa (chistera, frac, pantalón y zapatos) y el Martillo de juguete, un arma de nivel 60 para todas las clases: cada cuarto golpe aturde a los de alrededor.", "🥽 El Doctor Animal ahora puede soltar su ropa: casco, chaleco, pantalón y botas. Se adapta a todos los cuerpos.", "🤖 Transmutador, forma nueva Circuito (nivel 250 y 50 de ADN del Doctor Animal): golpes largos, rayo ocular, asimila los robots del bosque y se convierte en tanque con cuatro técnicas propias. Segunda en vida y tercera en fuerza.", "👁 Transmutador, forma nueva Espectro (nivel 60 y 50 de ADN del payaso): flota, da zarpazos, se vuelve intangible unos segundos y se abre para sacar tentáculos que dañan y paralizan.", "❤️ Arreglado: ganar o perder una mejora ya no te quita vida ni maná. Pasaba en todas las clases y formas.", "🔍 Las formas del Transmutador se ven siempre nítidas, también con «Gráficos HD» apagado o en modo optimizado.", "⚡ Céfiro es la forma más rápida: corre más que antes y deja una estela. La Forma pequeña ahora es pequeña de verdad: mide la mitad.", "🚀 El juego va más fluido con viento, huellas y animalitos en pantalla, sin perder nitidez."], "en": ["🎪 New circus in Bellwood, between the city, the forest and the airport. A level 60 boss waits inside: Cackle the Clown, with hammer blows, orbs of light, spins, a laugh that slows you and a grand finale.", "🤡 The clown can drop his clothes (top hat, tailcoat, trousers and shoes) and the Toy Hammer, a level 60 weapon for every class: every fourth hit stuns everyone around.", "🥽 Doctor Animal can now drop his clothes: helmet, vest, trousers and boots. They fit every body.", "🤖 Transmuter, new form Circuit (level 250 and 50 of Doctor Animal's DNA): long punches, an eye beam, it assimilates the forest robots and turns into a tank with four techniques of its own. Second in health and third in strength.", "👁 Transmuter, new form Specter (level 60 and 50 of the clown's DNA): it floats, claws, turns intangible for a few seconds and opens up to release tentacles that damage and paralyze.", "❤️ Fixed: gaining or losing a buff no longer takes away health or mana. It happened with every class and form.", "🔍 Transmuter forms always look sharp, even with “HD graphics” off or in optimized mode.", "⚡ Zephyr is the fastest form: it runs faster than before and leaves a trail. The Small form is now truly small: half its size.", "🚀 The game runs smoother with wind, footprints and small animals on screen, with no loss of sharpness."]},
{"v": "8.49", "b": 471, "d": "2026-12-26", "es": ["🤖 Robots en el oeste del bosque de Bellwood: un Robot Cazador (nivel 30) y Robots Exploradores (nivel 20). Apuntan con una línea roja y disparan un rayo por los ojos; los árboles lo tapan.", "🧪 Edificio nuevo en el parque del norte de Bellwood: el Animal Lab. Dentro esperan tres bestias de nivel 40: el Hámster Titán, el Sapo Titán y la Cacatúa Titán.", "🥽 Jefe nuevo: el Doctor Animal (nivel 40), con su rayo del disco, frascos que dejan charcos, garras y bestias que salen de las cápsulas. Puede soltar el Disco del Doctor.", "🧠 Estos enemigos piensan: rodean los árboles, guardan su distancia, no se amontonan y solo disparan si te ven."], "en": ["🤖 Robots in the west of Bellwood Forest: a Hunter Robot (level 30) and Scout Robots (level 20). They aim with a red line and fire a beam from their eyes; trees block it.", "🧪 New building in the park in the north of Bellwood: the Animal Lab. Three level 40 beasts wait inside: the Titan Hamster, the Titan Toad and the Titan Cockatoo.", "🥽 New boss: Doctor Animal (level 40), with his disc beam, vials that leave puddles, claws and beasts released from the capsules. He can drop the Doctor's Disc.", "🧠 These enemies think: they go around trees, keep their distance, do not crowd together and only fire if they can see you."]},
{"v": "8.48", "b": 470, "d": "2026-12-26", "es": ["🐺 Transmutador: forma nueva Lobezno (nivel 200). Garras desgarradoras, Aullido sónico con la boca abierta, A cuatro patas (salta sobre la presa y luego corre un 40 % más) y Luna llena. Es la quinta que más daño hace y la segunda que más vida da.", "🌵 Bellwood crece: al sur del bosque está el Desierto de Bellwood, con un pueblo del viejo Oeste, tipis, mesetas, un oasis, un salar, un pozo que cura gratis y escorpiones de nivel 14.", "🎵 Bellwood tiene música propia: una canción para la ciudad de día, otra para la noche, otra para el bosque y el cráter y otra para el castillo. Sigue el volumen de música de Opciones.", "🗺️ Bellwood sale en el atlas, con su dibujo, cómo llegar y la flecha al aeropuerto de Albor."], "en": ["🐺 Transmuter: new Wolfling form (level 200). Rending claws, Sonic howl with its mouth wide open, On all fours (it leaps at its prey and then runs 40% faster) and Full moon. It is fifth in damage and second in extra health.", "🌵 Bellwood grows: south of the forest lies the Bellwood Desert, with an Old West town, tepees, mesas, an oasis, a salt flat, a well that heals for free and level 14 scorpions.", "🎵 Bellwood has its own music: one song for the city by day, one for the night, one for the forest and the crater, and one for the castle. It follows the music volume in Options.", "🗺️ Bellwood is on the atlas, with its picture, how to get there and the arrow to Albor Airport."]},
{"v": "8.47", "b": 469, "d": "2026-12-26", "es": ["🌿 Forma nueva del Transmutador: Zarzal, a nivel 150 (sección 2 del dial). Una planta de brazos largos que anda sobre sus raíces; es la cuarta forma que más daño hace.", "💥 Cuatro técnicas: Brazos látigo (dos golpes, el segundo acerca al enemigo), Esferas explosivas (lanza las esferas azules de sus hombros), Enredadera (atrapa a todos los de cerca) y Zarzas gigantes.", "☀️ Pasiva Savia: +15 % a los enemigos atrapados y, de día al aire libre, se cura poco a poco.", "⌚ El aviso de secretos ya no tapa el dial del Brazalete."], "en": ["🌿 New Transmuter form: Bramble, at level 150 (section 2 of the dial). A long-armed plant that walks on its roots; it is the fourth strongest form in damage.", "💥 Four techniques: Whip arms (two hits, the second pulls the enemy in), Explosive orbs (throws the blue orbs from its shoulders), Creeping vines (traps everyone nearby) and Giant brambles.", "☀️ Sap passive: +15% to trapped enemies and, by day outdoors, it heals little by little.", "⌚ The secrets notice no longer covers the Bracelet dial."]},
{"v": "8.46", "b": 468, "d": "2026-12-26", "es": ["🟡 Forma nueva del Transmutador: Bólido, la más resistente y la tercera en daño. Ataca cerrada en una bola: Embestida ígnea, Impacto demoledor (salta, explota y deja un cráter), Remolino gigante y Zigzag.", "🧬 Bólido se consigue con ADN: vence a los Caballeros Eternos de Bellwood (40 % de soltar 5). Con 100, actívalo en tu inventario y queda en el dial. El dial te dice cómo conseguirla.", "🔋 El Brazalete tiene batería: 3 minutos de forma con el 100 %, en una barra debajo del maná. Se recarga sola en forma humana (50 s desde cero, menos si quedaba). Avisa cuando queda poca.", "✨ Todo el juego se ve nítido siempre, aunque tengas apagada la calidad HD: antes, apagada, los dibujos perdían la mitad del detalle.", "💨 Céfiro es mucho más rápido al caminar (hasta +110 % a nivel máximo).", "⭐ El Transmutador ya tiene sus tres despertares: Portador del Núcleo (190), Heraldo de los Núcleos (240) y dos ramas a elegir (500). Antes no podía evolucionar y la misión «Despertar del Vínculo» se quedaba atascada.", "⚖ Todas las formas pegan más a partir del nivel 250, para estar a la altura de las demás clases con sus transformaciones. En PvP siguen igualadas."], "en": ["🟡 New Transmuter form: Bolide, the toughest and the third in damage. It attacks closed into a ball: Blazing charge, Crushing impact (it jumps, explodes and leaves a crater), Giant whirlwind and Zigzag.", "🧬 Bolide is unlocked with DNA: defeat the Forever Knights of Bellwood (40% chance to drop 5). With 100, activate it in your inventory and it stays on the dial. The dial tells you how to get it.", "🔋 The Bracelet has a battery: 3 minutes of form with 100%, on a bar below the mana. It recharges by itself in human form (50 s from zero, less if some was left). It warns you when it runs low.", "✨ The whole game always looks sharp, even with HD quality off: before, with it off, the art lost half its detail.", "💨 Zephyr walks much faster (up to +110% at max level).", "⭐ The Transmuter now has its three awakenings: Core Bearer (190), Herald of the Cores (240) and two branches to choose from (500). Before, it could not evolve and the quest \"Awakening of the Bond\" got stuck.", "⚖ All forms hit harder from level 250, to match the other classes with their transformations. In PvP they stay balanced."]},
{"v": "8.45", "b": 467, "d": "2026-12-26", "es": ["🏙️ Ciudad nueva: Bellwood. Vuela desde el aeropuerto de Albor (2.500 de oro). Centro, bahía, barrios, tráfico y gente, de día y de noche con neones y farolas. Se puede entrar en Mr. Smoothy y en Max's Plumbing, y hay puestos de batidos, gyros, hamburguesas, pizza y limonada.", "🌲 Al sur de la ciudad hay un bosque de pinos con río, campamento y un cráter: de noche cae una estrella dorada y la cápsula se abre una vez al día.", "🏰 En el bosque está el castillo con foso y puente, y se puede entrar en su salón. Alrededor y dentro hay Caballeros Eternos de nivel 10.", "⌚ El Transmutador tiene reloj: icono nuevo en la pantalla y dial verde y negro.", "🌟 Un Transmutador nuevo empieza en el bosque de Bellwood: sigue la flecha hasta el cráter para conseguir el Brazalete de núcleos y usar las formas. El primer vuelo a Albor es gratis. Los personajes que ya tienes no cambian.", "🐾 Dos formas nuevas en la sección 2 del dial: Rastreador (nivel 50), que huele a los enemigos escondidos, y Abisal (nivel 100), que se cura en agua, lluvia o nieve.", "📏 Céfiro, Prisma, Ascua e Insecto son un poco más pequeños.", "🌐 Arreglado: los jugadores de la versión de Play Store no veían a los Transmutadores ni lo que escribían en el chat."], "en": ["🏙️ New city: Bellwood. Fly from Albor airport (2,500 gold). Downtown, bay, neighborhoods, traffic and people, by day and by night with neon signs and street lamps. You can walk into Mr. Smoothy and Max's Plumbing, and there are stalls with smoothies, gyros, burgers, pizza and lemonade.", "🌲 South of the city there is a pine forest with a river, a campsite and a crater: at night a golden star falls and the capsule opens once a day.", "🏰 The forest hides a castle with a moat and a bridge, and you can enter its hall. Level 10 Forever Knights wait around it and inside.", "⌚ The Transmuter has a watch: new icon on the screen and a green and black dial.", "🌟 A new Transmuter starts in Bellwood forest: follow the arrow to the crater to get the Core Bracelet and use the forms. The first flight to Albor is free. Your existing characters do not change.", "🐾 Two new forms in section 2 of the dial: Tracker (level 50), which smells hidden enemies, and Abyssal (level 100), which heals in water, rain or snow.", "📏 Zephyr, Prism, Ember and Insect are a little smaller.", "🌐 Fixed: players on the Play Store version could not see Transmuters or what they wrote in chat."]},
{"v": "8.44", "b": 466, "d": "2026-12-26", "es": ["⌚ Transmutador: cinco formas nuevas. Ascua, Prisma, Céfiro, Insecto y Forma pequeña cambian por completo: dibujo HD en las cuatro direcciones, y cuerpo y brazos que se mueven según el ataque.", "✨ 21 técnicas nuevas con icono propio: bola de fuego, meteoro, muro de cristal que para disparos, torbellino, baba pegajosa, rayo de plasma…", "🎛️ Dial nuevo: gíralo con el dedo y mira cada forma con sus técnicas, su daño, su aguante y la vida que te da.", "⚖️ Las siete formas sirven y crecen con tu nivel. Todas dan más vida que antes. Coloso y Titán Astral son las que más daño hacen, Prisma la que más aguanta y Céfiro la más rápida."], "en": ["⌚ Transmuter: five new forms. Ember, Prism, Zephyr, Insect and Small form change completely: HD art in all four directions, with body and arms that move with each attack.", "✨ 21 new techniques with their own icons: fireball, meteor, a crystal wall that stops shots, whirlwind, sticky slime, plasma ray…", "🎛️ New dial: spin it with your finger and see each form with its techniques, damage, toughness and the health it gives you.", "⚖️ All seven forms are useful and grow with your level. They all give more health than before. Colossus and Astral Titan deal the most damage, Prism is the toughest and Zephyr the fastest."]},
{"v": "8.43", "b": 465, "d": "2026-12-26", "es": ["💪 Transmutador: Coloso renovado. Gigante rojo de cuatro brazos, con dibujo nuevo en las cuatro direcciones y animación de caminar, golpear y lanzar.", "✊ Cuatro técnicas nuevas con icono propio: Cuádruple golpe, Lanzar roca (revienta en área), Golpe sísmico (aturde a todos los de cerca) y Aplauso sónico (empuja, aturde y te da +25 % de ataque).", "📈 Coloso es mucho más fuerte: su daño crece más con tu nivel y ya se compara con las demás clases.", "👥 En online y en multijugador local los demás ya ven tu forma del Brazalete y los ataques del Coloso."], "en": ["💪 Transmuter: Colossus renewed. A red four-armed giant with new art in all four directions and walking, punching and throwing animations.", "✊ Four new techniques with their own icons: Quad strike, Boulder throw (bursts in an area), Seismic slam (stuns everyone nearby) and Sonic clap (pushes, stuns and gives you +25% attack).", "📈 Colossus is much stronger: its damage grows more with your level and now stands up to the other classes.", "👥 Online and in local multiplayer, others now see your Bracelet form and the Colossus attacks."]},
{"v": "8.42", "b": 464, "d": "2026-12-26", "es": ["🎵 Música navideña en el Polo Norte y en la fábrica de Papá Noel: Jingle Bells, We Wish You a Merry Christmas, Deck the Halls y Noche de paz, una tras otra. De noche empieza Noche de paz.", "🔔 El combate contra Krampus tiene su propia música de campanas. Todo sigue el volumen de música de Opciones."], "en": ["🎵 Christmas music at the North Pole and in Santa's factory: Jingle Bells, We Wish You a Merry Christmas, Deck the Halls and Silent Night, one after another. At night it starts with Silent Night.", "🔔 The Krampus fight has its own bell music. It all follows the music volume in Options."]},
{"v": "8.41", "b": 463, "d": "2026-12-26", "es": ["👗 Navidad: traje nuevo, Colegiala marinera (cuerpo de mujer). Es lo más caro de la tienda de Papá Noel: 1.200 cascabeles 🔔. Está en la Tienda de Santa y en el puesto de la Señora Noel, y puedes verlo puesto antes de comprarlo.", "✨ El peinado de coletas con moños detallado ya no deja manchas en la espalda de la ropa."], "en": ["👗 Christmas: new outfit, Sailor Schoolgirl (female bodies). It is the most expensive item in Santa's shop: 1,200 bells 🔔. Find it at Santa's shop and Mrs. Claus's stall, and see it on you before buying.", "✨ The detailed bun pigtails hairstyle no longer leaves stains on the back of your clothes."]},
{"v": "8.40", "b": 462, "d": "2026-12-26", "es": ["🌌 Linaje Estelar: aparece una forma nueva, Infinito. Es demasiado poderosa para verse: en 🌀 Transformaciones solo sale su sombra. Ya son 17 (siguen bloqueadas).", "⚔ Se conocen los nombres de sus cinco ataques: Ráfaga de Manos, Onda Estelar, Esfera de Todos, Grito Primigenio y Paso Instantáneo."], "en": ["🌌 Star Lineage: a new form appears, Infinity. It is too powerful to be seen: in 🌀 Transformations only its shadow shows. That makes 17 (still locked).", "⚔ The names of its five attacks are known: Hand Flurry, Star Wave, Sphere of All, Primeval Scream and Instant Step."]},
{"v": "8.39", "b": 461, "d": "2026-12-26", "es": ["⚡ Linaje Estelar: tres formas nuevas en 🌀 Transformaciones: Colmillo Blanco, Colmillo Dorado y el gigante Titán de Ceniza. Ya son 16 (siguen bloqueadas).", "💪 Botón «Cuerpo musculoso»: los dos Colmillos salen con el cuerpo de tu personaje o con uno musculoso, tú eliges.", "👕 Los Colmillos también se pueden ver con tu ropa o tu armadura, con los dos cuerpos."], "en": ["⚡ Star Lineage: three new forms in 🌀 Transformations: White Fang, Golden Fang and the giant Ashen Titan. That makes 16 (still locked).", "💪 «Muscular body» button: both Fang forms can use your character's body or a muscular one, your choice.", "👕 The Fang forms can also be shown with your own clothes or armor, on both bodies."]},
{"v": "8.38", "b": 460, "d": "2026-12-25", "es": ["⚡ Linaje Estelar: las 12 formas con pelo ya están animadas. Míralas quietas, caminando o atacando en 🌀 Transformaciones (siguen bloqueadas).", "👕 Botón «Ropa de la forma»: quítala y verás la forma con tu ropa o tu armadura. Las que tienen pelaje lo mantienen.", "👗 El Vestido de Gel Real lleva ahora manga larga y ya no deja piel al aire de lado."], "en": ["⚡ Star Lineage: the 12 hair forms are now fully animated. Watch them standing, walking or attacking in 🌀 Transformations (still locked).", "👕 «Form outfit» button: turn it off to see the form with your own clothes or armor. Furry forms keep their fur.", "👗 The Royal Gel Gown now has long sleeves and no longer leaves bare skin on the side."]},
  {"v": "8.37", "b": 459, "d": "2026-12-25", "es": ["⚡ Cinco formas más en el vistazo previo del Linaje Estelar (🌀 Transformaciones): Plata Ancestral, Blanco Sagrado, Furia Abisal, Corona de Oro y Plata y Coloso Elástico. Siguen bloqueadas.", "👊 El Coloso Elástico tiene cuerpo gigante y avanza a botes."], "en": ["⚡ Five more forms in the Star Lineage preview (🌀 Transformations): Ancestral Silver, Sacred White, Abyssal Fury, Crown of Gold and Silver, and Elastic Colossus. They are still locked.", "👊 The Elastic Colossus has a giant body and bounces along."]},
  {"v": "8.36", "b": 458, "d": "2026-12-25", "es": ["🥋 Tres trajes de anime nuevos en la tienda de kimonos de Asakusa (Japón): Gi de combate (250.000 de oro), Segador negro con su espadón a la espalda (300.000) y Capitán pirata con sombrero de paja (280.000).", "👘 Solo cambian tu aspecto y se ven en todas las estructuras de cuerpo. El de Capitán pirata es solo para cuerpo de hombre.", "💇 Peinado nuevo «Púas rebeldes»: corto para hombre y mujer, y largo para mujer. Se tiñe con cualquier color de pelo.", "⚡ En 🌀 Transformaciones hay un vistazo previo del Linaje Estelar: ocho formas bloqueadas con su aura. Todavía no se pueden conseguir."], "en": ["🥋 Three new anime outfits at the Asakusa kimono shop (Japan): Battle Gi (250,000 gold), Black Reaper with its greatsword on the back (300,000) and Pirate Captain with straw hat (280,000).", "👘 They only change your look and show on every body structure. The Pirate Captain one is only for male bodies.", "💇 New hairstyle «Rebel spikes»: short for men and women, and long for women. It takes any hair color.", "⚡ 🌀 Transformations now has a preview of the Star Lineage: eight locked forms with their aura. They cannot be obtained yet."]},
  {"v": "8.35", "b": 457, "d": "2026-12-25", "es": ["🏆 Elige tu nombre en el top: menú › Top jugadores › ✏️ Cambiar nombre. Tu cuenta, tu contraseña y tus partidas siguen igual.", "🔒 El top ya no enseña correos: si alguien usó el suyo como nombre de cuenta, solo se ve un trozo. Y al crear una cuenta te avisa para que pongas un apodo.", "👥 Arreglado: podías salir dos veces en tu propio top después de jugar online.", "🎄 El árbol de Navidad de Albor ahora está en el centro de la plaza, en el sitio de la fuente, y nadie puede atravesarlo. La fuente vuelve al acabar el evento."], "en": ["🏆 Choose your name in the top: menu › Top players › ✏️ Change name. Your account, password and saves stay the same.", "🔒 The top no longer shows emails: if someone used theirs as an account name, only part of it is shown. New accounts also remind you to use a nickname.", "👥 Fixed: you could appear twice in your own top after playing online.", "🎄 Albor's Christmas tree now stands in the middle of the square, where the fountain was, and nobody can walk through it. The fountain returns when the event ends."]},
  {"v": "8.34", "b": 456, "d": "2026-12-25", "es": ["🌲 Los enemigos y jefes ya no se quedan chocando contra árboles y rocas: los rodean para llegar hasta ti, y también para volver a su sitio.", "🦇 Los que vuelan pasan por encima de árboles, rocas y arbustos.", "🐗 Los que embisten ya no arrancan contra un árbol: primero buscan un hueco."], "en": ["🌲 Enemies and bosses no longer get stuck against trees and rocks: they go around them to reach you, and to get back to their spot.", "🦇 Flying enemies now pass over trees, rocks and bushes.", "🐗 Charging enemies no longer ram a tree: they look for a clear path first."]},
  {"v": "8.33", "b": 455, "d": "2026-12-25", "es": ["🐶 ¡Dos pugs para todos! El primer regalo diario trae a Pug Canela (+5 % de vida) y a Pug Bruno (muerde a tus enemigos). Si ya habías recogido tu primer regalo, los recibes al entrar.", "🍖 Dale de comer a cualquier mascota, en 🐾 Mascotas o en casa: come de su cuenco, sube su vínculo y crece. Dina, en Albor, vende croquetas; también sirven los platos cocinados.", "🏠 En tu casa ya caben hasta 4 mascotas a la vez.", "⚖️ Las misiones ya no regalan niveles. Las 12 del cielo te subían del nivel 200 al 681 y te saltabas medio juego: ahora cada misión de la historia sube 2 o 3 niveles.", "📜 También ajustadas las de evolución, los ídolos, el Velo Roto y las Tierras sin Pintar. La caza, los oficios, los encargos, el oro y los objetos siguen igual, y nadie pierde los niveles que ya tiene."], "en": ["🐶 Two pugs for everyone! The first daily gift brings Cinnamon the Pug (+5% HP) and Bruno the Pug (bites your enemies). If you had already collected your first gift, you get them when you log in.", "🍖 Feed any pet, in 🐾 Pets or at home: it eats from its bowl, its bond rises and it grows. Dina, in Albor, sells kibble; cooked dishes work too.", "🏠 Up to 4 pets can now stay at your home at once.", "⚖️ Quests no longer give levels away. The 12 sky quests took you from level 200 to 681 and skipped half the game: now each story quest gives 2 or 3 levels.", "📜 The evolution, idol, Broken Veil and Unpainted Lands quests are adjusted too. Hunting, jobs, contracts, gold and items stay the same, and nobody loses the levels they already have."]},
{"v": "8.32", "b": 454, "d": "2026-12-25", "es": ["🧵 Las 15 criaturas y los 4 jefes de las Tierras Tejidas (la Hilandera, la Reina Polilla, la Rueca, el Nudo…) están rehechos de cero: se acabaron los píxeles rotos. Tienen frente, perfil y espalda de verdad, caminan y cada uno ataca a su manera.", "✨ Otros 21 enemigos y jefes que eran una lámina casi quieta también son nuevos, con el mismo diseño: Volcanus, Yarak, Baalzor, el Rey Sol de Ixtal, el Devorador Carmesí, el Señor de las Tormentas, el Alfa Nocturno, Kaelyra, la Sierpe de Tormenta, el Alce Velado, las setas…", "⏸️ En las escenas se para el tiempo: enemigos, ataques, venenos y zonas de daño esperan a que termine, también jugando con amigos por internet o por WiFi local. Al acabar tienes 1,5 segundos sin daño para reaccionar.", "🏃 Los enemigos que siguen con su lámina se mueven con más fluidez cuando hay muchos juntos.", "🖥️ Pantalla de inicio: el texto de la versión ya no tapa «Nueva partida».", "➤ La flecha amarilla ya no se va sola al evento de Navidad: sigue tu historia, y lo navideño solo te guía si tú lo eliges. En 📜 Misiones se explica a qué te guía la flecha y cómo cambiarla.", "↺ En Personaje puedes restablecer tus estadísticas por 100.000 de oro: te devuelve los 3 puntos de cada nivel para repartirlos de nuevo. Y ahora puedes ponerlos de 10 en 10, de 100 en 100 o todos de una vez.", "🔧 Al subir de nivel ya no se pierden decimales de tus atributos cada vez que cierras el juego.", "❄️ Guerra de bolas de nieve: ya no empiezas atascado dentro del muro de nieve."], "en": ["🧵 The 15 creatures and 4 bosses of the Woven Lands (the Spinner, the Moth Queen, the Spinning Wheel, the Knot…) are remade from scratch: no more broken pixels. They have a real front, side and back, they walk, and each one attacks its own way.", "✨ Another 21 enemies and bosses that were an almost still picture are new too, with the same design: Volcanus, Yarak, Baalzor, the Sun King of Ixtal, the Crimson Devourer, the Lord of Storms, the Night Alpha, Kaelyra, the Storm Serpent, the Veiled Elk, the mushrooms…", "⏸️ Time stops during scenes: enemies, attacks, poison and damage zones wait until it ends, also when playing with friends online or on local WiFi. When it ends you have 1.5 seconds without damage to react.", "🏃 Enemies that still use their picture move more smoothly when there are many together.", "🖥️ Title screen: the version text no longer covers “New game”.", "➤ The yellow arrow no longer jumps to the Christmas event on its own: it follows your story, and Christmas quests only lead you if you choose them. 📜 Quests now explains what the arrow points to and how to change it.", "↺ In Character you can reset your stats for 100,000 gold: you get back the 3 points of every level to spend again. You can also add them 10 at a time, 100 at a time or all at once.", "🔧 Levelling up no longer loses fractions of your attributes every time you close the game.", "❄️ Snowball fight: you no longer start stuck inside the snow wall."]},
{"v": "8.31", "b": 453, "d": "2026-12-25", "es": ["🎬 Los jefes hablan antes de pelear: 56 jefes de la historia e importantes, del Rey Slime a Nihil, tienen su escena al empezar el combate. A veces eliges qué contestarles y cambia lo que dicen. Se repite cada vez, siempre se puede saltar y en Ajustes puedes dejarla solo la primera vez o quitarla.", "🤝 En grupo, por internet o por WiFi local, la escena sale a la vez para todos los que estáis cerca. Contesta quien la empezó y se salta cuando todos lo pedís.", "✨ Lienya, la Diosa sin Pintar, Nihil, el Ente Oscuro, y el Coloso del Telar están rehechos: frente, perfil y espalda de verdad, y se mueven y atacan con todo el cuerpo.", "👊 Más de 50 enemigos atacan y caminan de forma distinta: estocadas, giros, barridos, golpes hacia arriba, saltos, embestidas, dobles tajos… Unos van agachados, otros marchan, corren, cojean o acechan."], "en": ["🎬 Bosses talk before the fight: 56 story and important bosses, from the Slime King to Nihil, now have a scene when the battle starts. Sometimes you choose your answer and what they say changes. It plays every time, you can always skip it, and in Settings you can keep it for the first time only or turn it off.", "🤝 In a group, online or on local WiFi, the scene plays at the same time for everyone nearby. Whoever started it answers, and it is skipped when everyone asks.", "✨ Lienya, the Unpainted Goddess, Nihil, the Dark Entity, and the Loom Colossus are remade: a real front, side and back, and they move and attack with their whole body.", "👊 More than 50 enemies attack and walk in different ways: thrusts, spins, sweeps, uppercuts, leaps, charges, double slashes… Some sneak, others march, run, limp or stalk."]},
{"v": "8.30", "b": 452, "d": "2026-12-25", "es": ["🪨 Los gólems tienen dos aspectos: cada vez que aparece uno (Piedra, Cristal, Hierro, Obsidiana, Rojo, Vacío, Cal, Escarcha y el Inacabado) sale con su dibujo de siempre o con el nuevo esculpido, a partes iguales. Lo mismo con el Lobo Nocturno.", "⚒️ 14 enemigos y jefes de los portales redibujados con todas sus poses: Centinela y Castellano de Obsidiana, Araña y Reina de Cristal Negro, Lagarto de Cristal, Leviatán, Sapo, Cangrejo y Espectro hundidos, Escarabajo, Gólem y Dios de la Forja, Arpía y Guardián del Trono.", "👊 Cada gólem ataca a su manera: puñetazo, gancho, palmada, pisotón, barrido, embestida, puño al suelo…", "🐾 Lobos, osos, arañas, cangrejos, escarabajos y otros 60 enemigos ya no parecen caminar hacia atrás.", "🤝 En grupo, por internet o por WiFi local, todos veis al mismo jefe: en el mismo sitio, con la misma vida y haciendo el mismo ataque a la vez. Los golpes de todos cuentan enteros y, si cae para uno, cae para el grupo. Los gólems y el Lobo Nocturno también salen con el mismo aspecto para todos."], "en": ["🪨 Golems now have two looks: each one that appears (Stone, Crystal, Iron, Obsidian, Red, Void, Chalk, Frost and the Unfinished) shows either its usual art or the new sculpted one, half and half. Same for the Night Wolf.", "⚒️ 14 portal enemies and bosses redrawn with all their poses: Obsidian Sentinel and Castellan, Black Crystal Spider and Queen, Crystal Lizard, Sunken Leviathan, Toad, Crab and Specter, Forge Beetle, Golem and God, Throne Harpy and Guardian.", "👊 Every golem now attacks its own way: punch, hook, clap, stomp, sweep, charge, fist to the ground…", "🐾 Wolves, bears, spiders, crabs, beetles and about 60 other enemies no longer look like they walk backwards.", "🤝 In a group, online or on local WiFi, everyone now sees the same boss: same place, same health and the same attack at the same time. Everyone's hits count in full, and if it falls for one, it falls for the group. Golems and the Night Wolf also look the same for everyone."]},
{"v": "8.29", "b": 451, "d": "2026-12-25", "es": ["🐺 31 enemigos más con dibujo nuevo: los de las ciudades (Oni, Tengu, Kitsune, Jaguar, Calaca, Momia…) y los de Supervivencia (esqueletos, arañas, murciélagos, gólem de roca…).", "✨ 78 enemigos y jefes (Lobo Nocturno, Huargo Espectral, Morena Verde, Vael, Volcanus, Sierpe de la Tormenta…) se ven ahora con toda la nitidez de su dibujo original, caminan moviendo las patas y atacan con su propia pose. Su vida, daño y botín no cambian."], "en": ["🐺 31 more enemies redrawn: the city ones (Oni, Tengu, Kitsune, Jaguar, Calaca, Mummy…) and the Survival ones (skeletons, spiders, bats, rock golem…).", "✨ 78 enemies and bosses (Night Wolf, Spectral Warg, Green Moray, Vael, Volcanus, Storm Serpent…) now show the full sharpness of their original art, walk moving their legs and attack with their own pose. Their health, damage and loot are unchanged."]},
{"v": "8.28", "b": 450, "d": "2026-12-25", "es": ["🐸 43 enemigos más con dibujo nuevo: murciélagos, arañas, escorpiones y salamandras de las cuevas y volcanes, medusas, cangrejos y peces del mar profundo, sapos, ajolotes, espíritus y los Sonrientes con su Luna.", "⚔ Todos tienen frente, perfil y espalda, y caminan y atacan de verdad. Su vida, daño y botín no cambian."], "en": ["🐸 43 more enemies redrawn: bats, spiders, scorpions and salamanders from the caves and volcanoes, jellyfish, crabs and deep-sea fish, toads, axolotls, spirits and the Smilers with their Moon.", "⚔ They all have a real front, side and back, and they truly walk and attack. Their health, damage and loot are unchanged."]},
{"v": "8.27", "b": 449, "d": "2026-12-25", "es": ["🐺 18 enemigos más con dibujo nuevo: Cangrejo Coral, Lobo Sombrío, Lobo de Escarcha, Espectro, Alma Ígnea, Murciélago Ígneo, Hiena, Jaguar, Planta Carnívora, Víbora Esmeralda, Murciélago Vampiro, Espectro Prismático, Araña de Cristal, Escorpión de Cuarzo, Flor de Cuarzo, Demonio Umbrío, Bestia del Vacío y Sombra Errante.", "⚔ Todos tienen frente, perfil y espalda, y caminan y atacan de verdad. Su vida, daño y botín no cambian."], "en": ["🐺 18 more enemies redrawn: Coral Crab, Shadow Wolf, Frost Wolf, Wraith, Fire Soul, Fire Bat, Hyena, Jaguar, Carnivorous Plant, Emerald Viper, Vampire Bat, Prismatic Wraith, Crystal Spider, Quartz Scorpion, Quartz Flower, Shadow Demon, Void Beast and Wandering Shadow.", "⚔ They all have a real front, side and back, and they truly walk and attack. Their health, damage and loot are unchanged."]},
{"v": "8.26", "b": 448, "d": "2026-12-25", "es": ["🐻 12 enemigos con dibujo nuevo: Oso Pardo, Jabalí, Tiburón, Murciélago, Araña de la Selva, Escorpión, Serpiente de las Dunas, Yeti, Ciervo Astral, Guerrero Lagarto, Pirata Fantasma y el Zombi de Supervivencia. Ahora tienen frente, perfil y espalda, y caminan y atacan de verdad. Su vida, daño y botín no cambian.", "📦 Actualizaciones más ligeras: los dibujos de los enemigos van en un paquete aparte que solo se descarga cuando cambia. La primera vez se baja solo al abrir el juego.", "📊 La prueba de rendimiento se cancela con el botón atrás y siempre termina sola."], "en": ["🐻 12 enemies redrawn: Brown Bear, Boar, Shark, Bat, Jungle Spider, Scorpion, Dune Snake, Yeti, Astral Deer, Lizard Warrior, Ghost Pirate and the Survival Zombie. They now have a real front, side and back, and they truly walk and attack. Their health, damage and loot are unchanged.", "📦 Lighter updates: enemy art now comes in a separate package that is only downloaded when it changes. The first time it downloads by itself when you open the game.", "📊 The performance test can be cancelled with the back button and always ends by itself."]},
{"v": "8.25", "b": 447, "d": "2026-12-25", "es": ["📊 Nuevo en Ajustes › Pantalla y rendimiento: «Prueba de rendimiento». En unos 30 segundos mide qué tan fluido va el juego en tu teléfono donde estás, en un pueblo, con enemigos y junto al mar, y te da un resultado para copiar y mandar.", "🛡 Durante la prueba no recibes daño, no pierdes ni ganas nada y vuelves al mismo sitio. Sirve a cualquier nivel. En casas, mazmorras y Supervivencia mide solo donde estás. No se envía nada por internet."], "en": ["📊 New in Settings › Display and performance: “Performance test”. In about 30 seconds it measures how smoothly the game runs on your phone where you are, in a town, with enemies and by the sea, and gives you a result to copy and send.", "🛡 During the test you take no damage, lose or gain nothing, and return to the same spot. It works at any level. In houses, dungeons and Survival it only measures where you are. Nothing is sent over the internet."]},
{"v": "8.24", "b": 446, "d": "2026-12-25", "es": ["👹 125 enemigos y jefes con dibujo nuevo, cada uno distinto a primera vista. Los que no son humanos van esculpidos, como el Guardián Astado: gólems, arañas, grifos, dragones, momias, el Kraken, Ignaroth, el Faraón, Seraviel, los jefes de la Torre y muchos más.", "⚔ 30 enemigos humanos en estilo poligonal: bandidos, ladrones, caballeros, gladiadores, hechiceras, brujas, el Renegado, las Damas Violeta y Carmesí, el Obispo Hueco, el Arcángel Caído, el Último Portador…", "🐺 El goblin, el orco, el esqueleto y el lobo, redibujados en el estilo clásico de The Bound, como Krampus.", "🚶 Todos tienen frente, perfil y espalda de verdad, caminan con 8 cuadros, se mueven al estar quietos y su ataque se ve entero. Los slimes y la Nube Viva siguen como siempre.", "⚡ Se cargan poco a poco cuando te acercas a su zona y se sueltan al alejarte, para que no den tirones. Su vida, daño, ataques y botín no cambian."], "en": ["👹 125 enemies and bosses with new art, each one easy to tell apart. Non-human ones are sculpted like the Antlered Guardian: golems, spiders, griffins, dragons, mummies, the Kraken, Ignaroth, the Pharaoh, Seraviel, the Tower bosses and many more.", "⚔ 30 human enemies in a polygonal style: bandits, thieves, knights, gladiators, sorceresses, witches, the Renegade, the Violet and Crimson Ladies, the Hollow Bishop, the Fallen Archangel, the Last Bearer…", "🐺 The goblin, orc, skeleton and wolf, redrawn in the classic The Bound style, like Krampus.", "🚶 They all have real front, side and back views, walk with 8 frames, move while standing still, and their attack is shown in full. Slimes and the Living Cloud stay the same.", "⚡ They load little by little as you approach their area and are released when you leave, so they don't cause stutters. Their health, damage, attacks and loot are unchanged."]},
{"v": "8.23", "b": 445, "d": "2026-12-24", "es": ["🦌 Jefe nuevo: el Guardián Astado, en un claro del Bosque Susurrante, junto al camino al oeste del prado del Rey Slime. Es el primer enemigo esculpido en 3D y pasado a pixel art: frente, perfil y espalda de verdad, con 8 cuadros de caminata y 8 de ataque. Se adapta a tu fuerza, así que sirve a cualquier nivel.", "🌿 Sus ataques: Zarpazo del bosque (cono delante), Raíces vivas (una línea de raíces que te atrapa) y Bramido del claro (dos anillos que frenan). Además embiste.", "💥 Arreglado: los jefes y enemigos cortaban la animación de su golpe normal en el primer cuadro si estabas cerca. Ahora se ve entera (el daño y los tiempos no cambian)."], "en": ["🦌 New boss: the Antlered Guardian, in a clearing of the Whispering Forest, by the road west of the Slime King's meadow. It is the first enemy sculpted in 3D and turned into pixel art: real front, side and back views, with 8 walking and 8 attack frames. It adapts to your strength, so it suits any level.", "🌿 Its attacks: Forest Swipe (cone in front), Living Roots (a line of roots that traps you) and Glade Roar (two rings that slow you). It charges too.", "💥 Fixed: bosses and enemies cut their basic attack animation on its first frame when you were close. Now you see all of it (damage and timing are unchanged)."]},
{"v": "8.22", "b": 444, "d": "2026-12-24", "es": ["🐾 Los 95 enemigos y jefes con dibujo HD (Rey Slime, Kraken, Faraón, Mantis de jade, los de la Torre…) ahora miran y atacan hacia donde van: antes muchos se veían siempre de frente y atacaban solo hacia un lado.", "💥 Mejor animación con el mismo dibujo: se aplastan y estiran al caminar, toman impulso y brillan al golpear, embisten hacia ti de frente y de espaldas, y retroceden al recibir daño. Se preparan en ratos libres para que no den tirones."], "en": ["🐾 The 95 enemies and bosses with HD art (Slime King, Kraken, Pharaoh, Jade Mantis, the Tower bosses…) now face and attack the way they move: many used to always face front and attack to one side only.", "💥 Better animation with the same art: they squash and stretch as they walk, wind up and flash when they strike, lunge at you from the front and back, and recoil when hit. They are prepared in spare moments so they do not cause stutters."]},
{"v": "8.21", "b": 443, "d": "2026-12-24", "es": ["👆 Arreglado: al tocar «Hablar» con un NPC (o el ataque, el dash o una habilidad) se elegía sola la opción del diálogo que quedaba debajo del dedo. Ahora un toque corto abre el diálogo y puedes elegir con calma."], "en": ["👆 Fixed: tapping «Talk» with an NPC (or attack, dash or a skill) picked the dialogue option that ended up under your finger. Now a quick tap opens the dialogue and you can choose calmly."]},
{"v": "8.20", "b": 442, "d": "2026-12-24", "es": ["🔄 El actualizador busca las versiones nuevas en un sitio nuevo. No tienes que hacer nada: las próximas actualizaciones te llegarán igual que siempre."], "en": ["🔄 The updater now looks for new versions in a new place. You don't need to do anything: future updates will arrive as always."]},
{"v": "8.19", "b": 441, "d": "2026-12-24", "es": ["🎄 El evento de Navidad dura más: el Polo Norte, Krampus, los regalos, el árbol de Albor y el panetón en las ciudades siguen hasta el 31 de enero.", "🎟 Los dos pases de batalla duran 20 días más: ahora terminan el 16 de febrero de 2027 (75 días en total)."], "en": ["🎄 The Christmas event lasts longer: the North Pole, Krampus, the gifts, the Albor tree and the panettone in the cities stay until 31 January.", "🎟 Both battle passes last 20 more days: they now end on 16 February 2027 (75 days in total)."]},
{"v": "8.18", "b": 440, "d": "2026-12-24", "es": ["💇 Peinados arreglados de frente: «Capas abiertas», «Liso largo diagonal», «Ondas a los hombros», «Tirabuzones con flequillo», «Ondas largas abiertas», «Dos trenzas bajas» y los dos bobs ya no tapan los ojos ni la boca con pelo, ni dejan puntos sueltos flotando encima de la cabeza.", "💇 «Capas abiertas» se veía con huecos y motas: ahora usa de frente el mismo peinado HD que de lado y de espaldas, igual en todas las estructuras de cuerpo."], "en": ["💇 Front view of hairstyles fixed: Layered curtains, Long straight fringe, Shoulder waves, Ringlets with bangs, Long open waves, Two low braids and both bobs no longer cover the eyes or mouth with hair or leave loose dots floating above the head.", "💇 Layered curtains looked patchy and speckled: from the front it now uses the same HD hairstyle as from the side and back, on every body type."]},
{"v": "8.17", "b": 439, "d": "2026-12-24", "es": ["🗡 Arma secundaria: en el teléfono, «mantener pulsado» la casilla ya abre la lista para cambiarla o quitarla (Android lo cancelaba). Al cambiarla, la que tenías vuelve al inventario. Y en el Inventario sale la que tienes puesta con «Cambiar» y «Quitar».", "❄ El Cañón de Bolas de Nieve tiene su propio dibujo en la mano: de lado a la altura de la cadera apuntando adonde miras, de frente con la boca hacia ti y de espaldas asomando por el hombro (antes salía el icono inclinado encima del cuerpo).", "🎄 Polo Norte revisado de día y de noche: todos los carteles, puertas, duendes y misiones, sin errores."], "en": ["🗡 Secondary weapon: on phones, long-pressing the slot now opens the list to change or remove it (Android cancelled it). When you change it, the one you had goes back to your inventory. The Inventory also shows the one you have on with «Change» and «Remove».", "❄ The Snowball Cannon has its own drawing in your hand: from the side at hip height pointing where you look, from the front with the muzzle towards you and from the back over the shoulder (before, its tilted icon was drawn over the body).", "🎄 North Pole checked by day and night: all signs, doors, elves and quests, with no errors."]},
{"v": "8.16", "b": 438, "d": "2026-12-24", "es": ["🏘 El Polo Norte crece: al este está la Aldea de los Elfos, con cabañas de troncos con torre, la Casa del Taller con murales de Papá Noel, farolas de piedra y el establo de Rodolfo. De noche todo se oscurece y se encienden ventanas, farolas y luces de colores.", "🧝 8 duendes y duendas nuevos con frases nuevas, y frases nuevas para los de siempre.", "⭐ Mascota exclusiva Estrellita Polar (+6 % de ataque y +4 % de crítico, ilumina la noche): sale en «Chocolate para los duendes» de la Señora Noel, que se repite. 1 % por intento y segura al intento 40. Las mascotas exclusivas tienen recuadro rojo.", "🦌 Misión extra de Rodolfo con cinemáticas y su historia: de noche te sigue alumbrando con su nariz y bajas por las 7 chimeneas de la aldea. Primera vez: la mascota Rodolfito (segura), Astas y Jersey de Rodolfo y el arma secundaria Faro de Rodolfo. Durante la ronda vas montado en Rodolfo, volando de tejado en tejado. Luego se repite por cascabeles.", "📖 Lo que completas en Navidad (misiones de la historia, Krampus, el reparto, el chocolate y la ronda) sale en Misiones › Hechas con la fecha, y el Libro › Historias extra tiene 8 capítulos nuevos de Navidad en el Polo Norte que se abren al descubrirlos.", "🎁 Reparto de regalos arreglado: los 4 vecinos están siempre en la plaza de Albor (de día y de noche), llevan un regalo encima, la flecha dorada va a ellos aunque sigas otra misión y Papá Noel te dice dónde están.", "📖 Papá Noel te deja repetir toda la historia de la Estrella cuando la terminas.", "💨 Dash: 0,5 s de enfriamiento fuera de los duelos.", "🐎 Si te pegan o atacas, te bajas de la montura (también en PvP) y no puedes volver a subir durante 3 s.", "🗡 Las armas secundarias navideñas se ven en la mano (sin el palo) y, activadas, ya no atacas a la vez con tu arma principal.", "🐾 En la tienda y en Mascotas ya no salen precios «0 oro» o «NaN oro» de las que no se compran."], "en": ["🏘 The North Pole grows: to the east is the Elf Village, with log cabins with towers, the Workshop House with Santa murals, stone lanterns and Rudolph's stable. At night everything goes dark and windows, lanterns and coloured lights come on.", "🧝 8 new elves with new lines, and new lines for the old ones.", "⭐ Exclusive pet Little Polar Star (+6% attack and +4% crit, lights up the night): it comes from Mrs. Claus's repeatable «Hot chocolate for the elves». 1% per try, guaranteed on try 40. Exclusive pets have a red frame.", "🦌 Extra Rudolph quest with cutscenes and his story: at night he follows you lighting the way with his nose and you go down the village's 7 chimneys. First time: the Little Rudolph pet (guaranteed), Rudolph's Antlers and Sweater and the Rudolph's Beacon secondary weapon. During the round you ride Rudolph, flying from roof to roof. Then it repeats for bells.", "📖 What you complete at Christmas (story quests, Krampus, deliveries, the chocolate and the round) shows in Quests › Done with the date, and Book › Extra stories has 8 new Christmas at the North Pole chapters that open as you discover them.", "🎁 Gift delivery fixed: the 4 neighbours are always in Albor's square (day and night), have a gift above them, the golden arrow points to them even if you track another quest and Santa tells you where they are.", "📖 Santa lets you replay the whole Star story once you finish it.", "💨 Dash: 0.5 s cooldown outside duels.", "🐎 If you get hit or attack, you get off your mount (also in PvP) and can't get back on for 3 s.", "🗡 Christmas secondary weapons show in your hand (no staff) and, when on, you no longer attack with your main weapon at the same time.", "🐾 The shop and Pets no longer show «0 gold» or «NaN gold» prices for pets that can't be bought."]},
{"v": "8.15", "b": 437, "d": "2026-12-24", "es": ["💬 Arreglado: los diálogos de Krampus (y de quien no está en el mapa) no se podían pasar tocando; solo dejaba Saltar.", "😈 Krampus es más fácil: menos vida (70-110 golpes tuyos) y menos daño; Castigo sube un 4 % por golpe (máximo 4) y se cura más lento. La Noche de Krampus ahora tiene nieve oscura cayendo.", "🏃 Esquivar ya no tiene recarga, salvo en PvP (cuando te pega otro jugador online o en el multijugador local): ahí vuelve en 2 s y sale el número.", "🎁 Recompensas más difíciles: el Regalo de Navidad da 18 % una prenda navideña, 5 % un arma secundaria y si no Carbón; el Regalo sorpresa también da Carbón. Las habilidades navideñas ya no salen en regalos ni en la tienda: las suelta Krampus (20 % por victoria). La ropa en la tienda de Santa cuesta 450 🍬 y los regalos más.", "🦊 Mascotas: el animal domesticado que te sigue (ciervo, zorro o gato callejero) sale ahora en 🐾 Mascotas, donde puedes mandarlo a casa, elegir otro para que te siga o dejarlo libre."], "en": ["💬 Fixed: Krampus's lines (and those of anyone not on the map) couldn't be advanced by tapping; only Skip worked.", "😈 Krampus is easier: less HP (70-110 of your hits) and less damage; Punishment adds 4% per hit (up to 4) and he heals slower. Krampus Night now has dark snow falling.", "🏃 Dodge has no cooldown anymore, except in PvP (when another online or local-multiplayer player hits you): there it's back in 2 s with the number.", "🎁 Harder rewards: the Christmas gift gives 18% a Christmas outfit piece, 5% a secondary weapon, otherwise Coal; the Surprise gift can also give Coal. Christmas skills are no longer in gifts or the shop: Krampus drops them (20% per win). Outfits in Santa's shop cost 450 🍬 and gifts cost more.", "🦊 Pets: the tamed animal following you (deer, fox or stray cat) now shows up in 🐾 Pets, where you can send it home, pick another to follow you or set it free."]},
{"v": "8.14", "b": 436, "d": "2026-12-24", "es": ["✨ Habilidades › botón «Habilidades de temporada»: una vista propia con todas las de temporada en orden (las de Navidad primero), con su icono, recarga, maná y botones 1-4 para equiparlas o ✕ para quitarlas. Las temporadas futuras saldrán ahí mismo.", "😈 Krampus es un jefe de verdad: su vida y su daño se ajustan a tu fuerza real (ataque, crítico, vida y defensa con tu equipo), en cualquier nivel. Anda moviendo piernas y brazos, alza los brazos al preparar un golpe y los baja al atacar.", "😈 Habilidades nuevas de Krampus con efectos: Azote de abedul (latigazos delante), Cadena (te atrae hacia él), ¡Al saco! (cae un saco y te atrapa: esquiva para salir), Lluvia de carbón (trozos ardiendo que queman), Cencerros (anillos de campanas doradas), golpe con grieta en el suelo y, con poca vida, Noche de Krampus (se oscurece la pantalla).", "😈 Pasivas de Krampus: Castigo (cada golpe que te da sube su daño un 6 %, hasta 5 veces) y Pelaje de la noche (si dejas de pegarle 4 s, se cura).", "🏃 El botón de esquivar muestra cuánto le falta para volver (número y barrido); si lo pulsas antes, tiembla."], "en": ["✨ Skills › 'Seasonal skills' button: its own view with every seasonal skill in order (Christmas first), with icon, cooldown, mana and 1-4 buttons to equip them or ✕ to remove them. Future seasons will appear there too.", "😈 Krampus is a real boss now: his HP and damage match your real strength (attack, crits, HP and defence with your gear) at any level. He walks moving legs and arms, raises his arms to wind up and slams them down to attack.", "😈 New Krampus skills with effects: Birch lash (lashes in front), Chain (pulls you to him), Into the sack! (a sack falls and traps you: dodge to escape), Coal shower (burning coal), Cowbells (rings of golden bells), a ground-cracking slam and, at low HP, Krampus Night (the screen goes dark).", "😈 Krampus passives: Punishment (each hit on you raises his damage by 6%, up to 5 times) and Night Fur (he heals if you stop hitting him for 4 s).", "🏃 The dodge button shows when it's back (number and sweep); pressing it too early makes it shake."]},
{"v": "8.13", "b": 435, "d": "2026-12-24", "es": ["📷 La pantalla ya no tiembla al caminar cerca de los bordes del Polo Norte (y de cualquier mapa pequeño)", "😈 Transformación Krampus: 15 % de que la suelte Krampus en cada victoria y segura como mucho a las 30 (ya no es segura la primera vez)", "😈 Su poder crece con tu nivel: 25 % al nivel 1 y 100 % al nivel de la transformación más fuerte (600), igual de fuerte que ella", "😈 Al activarla en el inventario se gasta; si no la activas puedes intercambiarla", "🖤 Krampus (jefe y transformación) con la cara negra de verdad, ya no gris", "🎄 En el Polo Norte sale arriba hasta cuándo dura el evento (20 de enero) y los días que quedan", "😈 Forma Krampus renovada como la postal clásica: estola dorada, faja roja con rombo, manos con garras, patas de caballo con cascos, orejas, lengua, cadena y canasta de mimbre a la espalda", "🎅 Krampus Navideño: la capucha roja se ve aunque lleves pelo largo, barba larga gris y blanca, lengua fuera y la cola en todas las formas", "🎬 Las cinemáticas de Navidad se repiten: la llegada al Polo Norte cada vez que entras desde Albor y la entrada de Krampus en cada pelea (botón «Saltar ⏭»)"], "en": ["📷 The screen no longer shakes when walking near the edges of the North Pole (and any small map)", "😈 Krampus Transformation: 15% drop chance per win, guaranteed by the 30th at most (no longer guaranteed the first time)", "😈 Its power grows with your level: 25% at level 1 and 100% at the level of the strongest transformation (600), just as strong", "😈 Activating it in the inventory uses it up; if you don't activate it you can trade it", "🖤 Krampus (boss and transformation) now has a truly black face, no longer grey", "🎄 At the North Pole the top of the screen shows until when the event lasts (January 20) and the days left", "😈 Krampus Form redesigned like the classic postcard: golden stole, red sash with a diamond, clawed hands, horse legs with hooves, ears, tongue, chain and a wicker basket on the back", "🎅 Christmas Krampus: the red hood shows even with long hair, long grey-white beard, tongue out, and the tail in every form", "🎬 Christmas cutscenes repeat: the North Pole arrival every time you come from Albor and Krampus's entrance in every fight («Skip ⏭» button)"]},
{"v": "8.12", "b": 434, "d": "2026-12-24", "es": ["📷 Arreglado el temblor de la cámara al caminar con el joystick (también en el Polo Norte): ahora se mueve a medio píxel, suave.", "🎄 Las misiones de Navidad salen en Misiones › «Misiones de evento» y en el rastreador (ya no se borran al hablar con alguien). Krampus sale ahí con su flecha a la cueva.", "😈 Nueva transformación exclusiva: Krampus (la suelta Krampus; seguro la primera vez, 8 % en cada reto). Se intercambia. Tres estados: Mitad, Krampus y Krampus Navideño con capucha, barba y túnica larga que se arrastra. Tu pelo se ve, pero negro.", "⛓ Igual de fuerte que la transformación más fuerte, pero estratégica: «Castigo» (+30 % a enemigos ralentizados) o «Lista de traviesos» (curas). 6 habilidades: Látigo de Abedul, Cadenas, Saco, Noche, Cencerros de Krampus y Lista de Traviesos.", "✨ Habilidades navideñas con efectos HD: la Tormenta de Nieve es un remolino que te sigue, el Trineo Fugaz se ve dorado y deslizándose, los regalos marcan su sombra y la Estrella baja sobre ti.", "⛸ Patinaje más difícil (15 de 18 estrellas en 40 s y grietas en el hielo), con patines en los pies, el cuerpo inclinándose y premios claros: 10 %, 25 % o 50 % de Regalo sorpresa según tus estrellas.", "🌐 Las habilidades de Navidad y de Krampus, el cambio de forma y el arma secundaria en la mano se ven en el online y en el multijugador local.", "🗺 El minimapa del Polo Norte ya no dice «INTERIOR»."], "en": ["📷 Fixed the camera shaking when walking with the joystick (also at the North Pole): it now moves by half pixels, smoothly.", "🎄 Christmas quests show under Quests › «Event quests» and in the tracker (they no longer vanish after talking to someone). Krampus is listed there with an arrow to his cave.", "😈 New exclusive transformation: Krampus (Krampus drops it; guaranteed the first time, 8% per challenge). Tradeable. Three states: Half, Krampus and Christmas Krampus with hood, beard and a long dragging robe. Your hair shows, but black.", "⛓ As strong as the strongest transformation, but strategic: «Punishment» (+30% vs slowed enemies) or «Naughty list» (healing). 6 skills: Birch Switch, Chains, Sack, Night, Krampus Bells and Naughty List.", "✨ Christmas skills with HD effects: Snowstorm is a whirl that follows you, Comet Sleigh shows a gliding golden sleigh, gifts cast shadows and the Star comes down on you.", "⛸ Harder skating (15 of 18 stars in 40 s and cracks in the ice), with skates on your feet, a leaning body and clear prizes: 10%, 25% or 50% for a Surprise gift depending on your stars.", "🌐 Christmas and Krampus skills, form changes and the secondary weapon in hand are visible online and in local multiplayer.", "🗺 The North Pole minimap no longer says «INTERIOR»."]},
{"v": "8.11", "b": 433, "d": "2026-12-24", "es": ["❄ El Cañón de Bolas de Nieve ahora es un arma secundaria (casilla cuadrada): dispara 6 bolas gigantes que congelan poco a poco, pega según tu poder y recarga en 10 s. Sale con un 10 % en los regalos y está en la tienda de Santa. Quien lo tenía como habilidad recibe el arma.", "🎅 Nuevos regalos únicos de Navidad: el Traje de Papá Noel del Polo Norte (con el gorro con barba y el gorro con gafas de la Señora Noel) y el Traje de duende de la fábrica. También en la tienda de Santa.", "🗡 Al usar cualquier arma secundaria, el personaje la saca en la mano durante un momento (con su dibujo).", "🟥 Rareza nueva «Exclusiva»: todo lo de Navidad (ropa, habilidades de temporada, armas secundarias, regalos y caramelos) lleva un recuadro rojo en el inventario y el nombre en rojo.", "⚔ Las armas secundarias también sirven en PvP como acompañamiento (menos daño, recarga ×1,5; la galleta cura un 16 %). Las habilidades de Navidad también golpean a jugadores.", "❄ Efecto de frío celeste: el cañón y la Tormenta de Nieve dejan un halo con copos a monstruos y jugadores; al 4.º golpe se congelan un momento.", "📈 Habilidades de Navidad: a nivel bajo ahora pegan un poco más que las de clase (de ×1,5 a ×2,6 según tu nivel)."], "en": ["❄ The Snowball Cannon is now a secondary weapon (square slot): it fires 6 giant snowballs that freeze little by little, hits according to your power and recharges in 10 s. 10% chance in gifts and sold in Santa's shop. Whoever had it as a skill gets the weapon.", "🎅 New unique Christmas gifts: the North Pole Santa suit (with the bearded hat and Mrs. Claus's hat with glasses) and the Factory elf suit. Also in Santa's shop.", "🗡 When you use any secondary weapon, your character holds it in their hand for a moment (with its own art).", "🟥 New «Exclusive» rarity: everything from Christmas (clothes, seasonal skills, secondary weapons, gifts and candies) has a red frame in the inventory and a red name.", "⚔ Secondary weapons also work in PvP as a backup (less damage, ×1.5 cooldown; the cookie heals 16%). Christmas skills also hit players.", "❄ Light-blue frost effect: the cannon and the Snowstorm leave a halo with snowflakes on monsters and players; on the 4th hit they freeze for a moment.", "📈 Christmas skills: at low level they now hit a bit harder than class skills (×1.5 to ×2.6 depending on your level)."]},
{"v": "8.10", "b": 432, "d": "2026-12-23", "es": ["🎄 Navidad en el Polo Norte (hasta el 20 de enero, fecha real): entra por el portal navideño de Aldea Albor (junto al camino del norte). Papá Noel, la Señora Noel, los duendes y los renos te esperan en un mapa HD nevado con trineos, árboles con luces, lago helado y la cueva de Krampus.", "🎬 Historia «La Estrella del Gran Árbol» con cinemáticas en pleno juego (los personajes caminan y hablan): envolver regalos, buscar los renos perdidos, guerra de bolas de nieve, patinaje con estrellas, repartir regalos en Albor y vencer a Krampus. Después, un reparto de regalos nuevo cada día.", "🏭 Fábrica de Santa por dentro: pared de ladrillo con guirnaldas, estanterías llenas de juguetes, mostrador, caballito, tambores, oso gigante, árbol decorado y duendes trabajando en la cinta y en las mesas.", "❄ Bolas de nieve: recógelas en los montones de nieve y lánzalas con ⚔. Minijuegos en el mapa: envolver regalos, guerra de bolas de nieve y patinaje en el lago (dan cascabeles y un regalo al día).", "😈 Krampus, jefe HD sin sangre que se adapta a tu nivel. Se puede volver a retar cada día.", "🎁 Regalos de Papá Noel: dan ropa única e intercambiable (disfraz de árbol, botarga de galleta cabezona, vestido de galleta con medias de rayas y lazo, pijama de galleta) o habilidades de temporada. Nunca se repiten.", "✨ Habilidades de temporada (Tormenta de Nieve, Trineo Fugaz, Lluvia de Regalos y Estrella de Navidad): objetos únicos e intercambiables; al usarlos se activan, salen en Habilidades › Habilidades de temporada y se equipan. Su fuerza y su icono crecen con tu nivel (7 marcos del 1 al 700).", "🌲 Árbol de Navidad HD en Albor y adornos con puesto de panetón en Lima, Lima Norte, Trujillo, Cusco, México y España. Todo se quita solo el 20 de enero.", "🍬 Tienda de Santa: los caramelos se ganan cada 3 misiones de Santa (historia, minijuegos ganados, reparto, Krampus o el encargo repetible de envolver 4 regalos) y compran todo lo del Polo Norte: trajes, habilidades de temporada, armas secundarias y regalos.", "🗡 Armas secundarias de Navidad (se pueden intercambiar): Galleta Navideña (infinita, cura el 40 % de la vida, recarga 60 s; Ramita te la regala en la misión de envolver) y Lanzador de Regalos (a distancia, pega según tu poder; 10 % en los regalos). Nueva habilidad de temporada: Cañón de Bolas de Nieve, que congela poco a poco. El dash ahora recarga en 1,5 s."], "en": ["🎄 Christmas at the North Pole (until 20 January, real date): go through the Christmas portal in Albor Village (by the north road). Santa, Mrs. Claus, the elves and the reindeer are waiting on a snowy HD map with sleighs, trees with lights, a frozen lake and Krampus's cave.", "🎬 Story \"The Great Tree's Star\" with in-game cutscenes (characters walk and talk): wrap gifts, find the lost reindeer, snowball fight, skating for stars, deliver gifts in Albor and defeat Krampus. Afterwards, a new gift delivery every day.", "🏭 Inside Santa's Factory: brick wall with garlands, shelves full of toys, counter, rocking horse, drums, giant teddy bear, a decorated tree and elves working on the belt and at the tables.", "❄ Snowballs: pick them up from snow piles and throw them with ⚔. Minigames on the map: gift wrapping, snowball fight and lake skating (they give bells and one gift a day).", "😈 Krampus, an HD boss without blood that adapts to your level. You can challenge him again every day.", "🎁 Santa's gifts: unique tradeable clothes (tree costume, big-head gingerbread mascot, gingerbread dress with striped tights and bow, gingerbread onesie) or seasonal skills. They never repeat.", "✨ Seasonal skills (Snowstorm, Comet Sleigh, Gift Shower and Christmas Star): unique tradeable items; using one activates it, it appears in Skills › Seasonal skills and can be equipped. Their power and icon grow with your level (7 frames from 1 to 700).", "🌲 HD Christmas tree in Albor and decorations with a panettone stall in Lima, Lima Norte, Trujillo, Cusco, Mexico and Spain. Everything goes away by itself on 20 January.", "🍬 Santa's shop: candies are earned every 3 Santa quests (story, won minigames, deliveries, Krampus or the repeatable errand of wrapping 4 gifts) and buy everything from the North Pole: costumes, seasonal skills, secondary weapons and gifts.", "🗡 Christmas secondary weapons (tradeable): Christmas Cookie (infinite, heals 40% of your HP, 60 s cooldown; Twig gives it to you in the wrapping quest) and Gift Launcher (ranged, hits according to your power; 10% in gifts). New seasonal skill: Snowball Cannon, which freezes little by little. Dash cooldown is now 1.5 s."]},
{"v": "8.09", "b": 431, "d": "2026-12-23", "es": ["🎒 Iconos HD: armas, armaduras, joyas, pociones, minerales, herramientas, trofeos y demás objetos del inventario se ven a 64 px con bordes redondeados, brillo y volumen (se preparan en ratos libres, sin tirones). La comida y la percha de la ropa siguen como siempre.", "✦ El equipo Shiny (armaduras, armas y accesorios) lleva un marco arcoíris en el inventario, en el equipo puesto y en el intercambio.", "🎥 La cámara ya no tiembla al caminar (el héroe bailaba 1 píxel adelante y atrás).", "🧭 Flecha guía más precisa: en «mata slimes verdes» te lleva a los slimes verdes (antes al prado del Rey Slime) y en la misión del Rey Slime sigue al jefe aunque se mueva. Vale para todas las misiones de cazar monstruos y de jefes."], "en": ["🎒 HD icons: weapons, armour, jewels, potions, ores, tools, trophies and the other inventory items are now 64 px with rounded edges, highlights and volume (prepared in idle time, no stutter). Food and the clothes hanger stay as before.", "✦ Shiny gear (armour, weapons and accessories) has a rainbow frame in the inventory, equipped gear and trades.", "🎥 The camera no longer shakes while walking (the hero jittered 1 pixel back and forth).", "🧭 More accurate guide arrow: “kill green slimes” now leads to green slimes (it used to point to the Slime King's meadow), and the Slime King quest follows the boss as it moves. This works for every monster-hunting and boss quest."]},
{"v": "8.08", "b": 430, "d": "2026-12-23", "es": ["🗑 Eliminar cuenta y datos: en el título (barra de la cuenta › «Eliminar cuenta», o «Borrar mis datos» si juegas como invitado) y en Ajustes. Borra para siempre la cuenta y sus héroes, la copia en la nube y tus datos del top mundial, los eventos, la Torre, el restaurante, el buzón y tu plaza en el gremio.", "🌐 Página web para pedir el borrado sin el juego y política de privacidad al día (anuncios con recompensa y compras de Google Play). Las compras no se pierden al borrar la cuenta."], "en": ["🗑 Delete account and data: on the title screen (account bar › “Delete account”, or “Delete my data” if you play as a guest) and in Settings. Permanently deletes the account and its heroes, the cloud backup and your data in the world ranking, events, Tower, restaurant, mailbox and your guild place.", "🌐 Web page to request deletion without the game, and an updated privacy policy (rewarded ads and Google Play purchases). Purchases are not lost when you delete the account."]},
{"v": "8.07", "b": 429, "d": "2026-12-23", "es": ["💍 12 joyas nuevas en la herrería (6 anillos y 6 collares, de nivel 104 a 440), cada una con su propio dibujo HD. Se forjan con los 26 tesoros que antes solo se vendían, salen con calidad (hasta Shiny) y se pueden intercambiar.", "🏛 Museo de aventuras de tu casa: premios por colección. Trofeos 10, 25, 50 y todos (+1 % de daño a jefes cada uno), todos los hallazgos (+3 % de experiencia) y todas las medallas (+3 % de experiencia de oficios), con oro.", "🔍 La Lupa explica para qué sirven los materiales de las tribus y los de Supervivencia, y dónde se consiguen los objetos de Supervivencia y del taller de tu casa.", "💍 Los anillos y collares ahora se ven en tu personaje: el collar en el pecho y el anillo en la mano, con los colores de su joya (también online). Si no los quieres ver: Armario › «Ocultar anillos y collares»."], "en": ["💍 12 new jewels at the blacksmith (6 rings and 6 necklaces, level 104 to 440), each with its own HD art. They are forged from the 26 treasures that used to be only for selling, roll a quality (up to Shiny) and can be traded.", "🏛 Your home's Adventure museum: collection rewards. Trophies 10, 25, 50 and all (+1% boss damage each), all finds (+3% experience) and all medals (+3% job experience), with gold.", "🔍 The Magnifier explains what tribe and Survival materials are for, and where Survival and home workshop items come from.", "💍 Rings and necklaces now show on your character: the necklace on the chest and the ring on the hand, in the colours of the jewel (also online). To hide them: Wardrobe › \"Hide rings and necklaces\"."]},
{"v": "8.06", "b": 428, "d": "2026-12-23", "es": ["🗡 Arma secundaria: toca su casilla cuadrada (o pulsa G) para activarla. Se ilumina en verde con «ON», tu personaje la lleva en la mano y tu ataque la usa cada vez que está lista.", "⚔ Tócala otra vez para volver a tu arma principal. Mientras recarga, el ataque sigue con tu arma principal, y si mantienes pulsado puedes cambiarla o quitarla.", "👥 Se recuerda al guardar y los demás jugadores la ven en tu mano. En duelos y PvP se apaga sola.", "🔧 Arreglado: si cargabas la partida con un arma secundaria puesta, su casilla podía no verse."], "en": ["🗡 Secondary weapon: tap its square slot (or press G) to turn it on. It glows green with \"ON\", your character holds it and your attack uses it whenever it is ready.", "⚔ Tap it again to go back to your main weapon. While it recharges, your attack still uses your main weapon, and a long press lets you change or remove it.", "👥 It is remembered when you save and other players see it in your hand. In duels and PvP it turns off by itself.", "🔧 Fixed: if you loaded your game with a secondary weapon equipped, its slot could stay hidden."]},
{"v": "8.05", "b": 427, "d": "2026-12-13", "es": ["🧑‍🤝‍🧑 Nueva casilla en Ajustes › Juego, la primera: «Jugadores cazadores en el mapa». Si la apagas, desaparecen todos al momento de todos los mapas y no vuelven a salir.", "💾 La casilla ahora se guarda también con tu partida, así no vuelven a aparecer al reinstalar el juego o recuperar la partida de la nube.", "🗼 El equipo de 4 de la Torre Infinita sigue funcionando igual, porque ese modo lo eliges tú."], "en": ["🧑‍🤝‍🧑 New checkbox in Settings › Game, the first one: \"Player hunters on the map\". Turn it off and they all disappear at once from every map and don't come back.", "💾 The checkbox is now also saved with your game, so they don't come back after reinstalling the game or restoring your save from the cloud.", "🗼 The Infinite Tower team of 4 still works the same, because you choose that mode yourself."]},
{"v": "8.04", "b": 426, "d": "2026-12-13", "es": ["🩺 Nuevo: Seguro Médico del Gremio. Fermín, agente del seguro, te espera en el Gremio de Arxar (el de Kael). Cuesta 500 de oro al contratarlo y otros 500 cada 7 días de juego (unos 35 minutos).", "💊 Con el seguro, Iris (Albor) te cura gratis el resfriado y las contusiones, y el resto de curas cuesta un 10 % menos. Al comprar pociones de vida y maná, antídotos y elixires te devuelven el 10 %. Cada semana pagada trae 3 Pociones de Vida Pequeñas y 1 Antídoto.", "🩹 El Dr. Remiendo hace una revisión gratis al día (+5 % de vida) con diagnósticos muy dudosos. La atención es deplorable y a veces te cobran recargos absurdos, como «recargo por existir» (75 de oro como mucho).", "🧾 Si un día antes del cobro no te alcanza el oro, te avisan; si el día del cobro sigue sin alcanzar, la póliza se cancela sin deudas. Darse de baja es gratis. En Supervivencia el seguro queda en pausa.", "👔 Ropa nueva: el traje de agente de seguros (Fermín), la bata manchada y el espejo frontal de médico (Dr. Remiendo)."], "en": ["🩺 New: Guild Medical Insurance. Fermín, the insurance agent, waits for you in the Arxar Guild (Kael’s). It costs 500 gold to sign up and another 500 every 7 game days (about 35 minutes).", "💊 With the insurance, Iris (Albor) cures colds and bruises for free, and every other treatment costs 10% less. Buying health and mana potions, antidotes and elixirs gives you 10% back. Every paid week brings 3 Small Health Potions and 1 Antidote.", "🩹 Dr. Remiendo gives you a free checkup once a day (+5% HP) with very doubtful diagnoses. The care is deplorable and sometimes there are absurd surcharges, like a “surcharge for existing” (75 gold at most).", "🧾 If you are short of gold the day before the charge, you get a warning; if you are still short on the day, the policy is cancelled with no debt. Cancelling is free. In Survival the insurance is paused.", "👔 New clothes: the insurance agent suit (Fermín), the stained coat and the doctor’s head mirror (Dr. Remiendo)."]},
{"v": "8.03", "b": 425, "d": "2026-12-12", "es": ["✦ Las armas y accesorios de las tribus y de la Reina Slime (armas de gel, armas reales, collares y anillos de zona) ahora salen con calidad, igual que las armaduras: Mala, Normal, Buena, Excelente o Shiny. Nunca pasan al arma o accesorio siguiente.", "🌈 Un arma Shiny se ve con otro color en tu personaje, también en el online, y su icono cambia de color. En PvP, el ataque extra de la calidad cuenta solo el 30 %.", "🤝 Se pueden intercambiar en el online con su calidad, su % y la fecha en que las conseguiste.", "🗡 El arma secundaria ahora es una casilla cuadrada a la izquierda de la barra de abajo (en vertical, la primera de la barra): ya no tapa las habilidades ni el botón de atacar. Se usa igual: tócala o pulsa G, y mantén pulsado para cambiarla."], "en": ["✦ Tribe and Slime Queen weapons and accessories (gel weapons, royal weapons, necklaces and zone rings) now roll a quality, like armour: Poor, Normal, Good, Excellent or Shiny. They never go above the next weapon or accessory.", "🌈 A Shiny weapon shows a different colour on your character, also online, and its icon changes colour. In PvP, the extra attack from quality only counts 30%.", "🤝 They can be traded online with their quality, their % and the date you got them.", "🗡 The secondary weapon is now a square slot to the left of the bottom bar (in portrait, the first slot of the bar): it no longer covers your skills or the attack button. It works the same: tap it or press G, and long-press to change it."]},
{"v": "8.02", "b": 424, "d": "2026-12-12", "es": ["🗡 Casilla nueva de arma secundaria, junto a las habilidades (botón con espada o tecla G; mantén pulsado para cambiarla). Unas no hacen daño: la Red de Gel pega al enemigo al suelo, las Burbujas lo aturden, el Yoyó lo trae hacia ti, y el Cuerno, el Tambor y el Espejo dan un buff corto. Otras pegan como un arma de su nivel: Hachas Arrojadizas, Látigo de Cadena y Bomba de Gel Real. Solo contra monstruos, no en PvP.", "👑 Botín real: cada rey suelta un arma de tu clase con efecto propio (Grumak aturde cada 6.º golpe, Urzhak da un segundo tajo, Ssarok envenena). Cada reina suelta un regalo: Morgha un lobezno, Zhara un corcel de guerra, Sszara un lagarto y la Reina Slime un Slime Real. Todo con pity y se puede comerciar.", "💎 Los 53 enemigos que solo soltaban una cosa tienen ahora un drop raro de su zona (cuevas, volcán, portales, Velo, zona sin pintar, Camino de los Bambúes y Torre Infinita): 1 %, seguro a los 150.", "🏕 Campamentos más vivos: aldeanos y un mercader en cada tribu, reputación (Amigo, Aliado, Hermano) que abre su tienda y baja los precios, patrullas que van de campamento en campamento (más grandes de noche) y campamentos que cambian un poco de sitio cada día.", "⚔ Guerras de tribus: a veces una tribu ataca el campamento de otra cerca de ti. Ayuda al bando que quieras; si gana, te da oro, materiales y reputación.", "🩷 La Reina Slime en HD: cuerpo de gel brillante que gotea, pelo largo de slime y su vestido rosa.", "👗 Las mujeres de las tribus vuelven a tener su figura de siempre, con el pecho tapado por la ropa; la Reina Slime también, bajo su vestido de gel, y con pelo largo hasta las rodillas.", "🗺 Mapa del mundo: sección nueva «Tribus» con los campamentos de hoy, la guarida de cada realeza, la patrulla, la guerra en curso, tu reputación y la ira de la Reina Slime."], "en": ["🗡 New secondary weapon slot next to your skills (sword button or key G; long-press to change it). Some do no damage: the Gel Net sticks the enemy to the ground, the Bubbles stun it, the Yo-yo pulls it to you, and the Horn, the Drum and the Mirror give a short buff. Others hit like a weapon of their level: Throwing Axes, Chain Whip and Royal Gel Bomb. Monsters only, not in PvP.", "👑 Royal loot: each king drops a weapon of your class with its own effect (Grumak stuns every 6th hit, Urzhak lands a second slash, Ssarok poisons). Each queen drops a gift: Morgha a wolf pup, Zhara a war steed, Sszara a lizard and the Slime Queen a Royal Slime. All with pity and tradeable.", "💎 The 53 enemies that only dropped one thing now have a rare drop from their zone (caves, volcano, portals, the Veil, the unpainted zone, the Bamboo Path and the Infinite Tower): 1%, guaranteed by 150.", "🏕 Livelier camps: villagers and a merchant in each tribe, reputation (Friend, Ally, Sibling) that opens their shop and lowers prices, patrols that walk from camp to camp (bigger at night) and camps that move a little every day.", "⚔ Tribe wars: sometimes a tribe attacks another tribe's camp near you. Help whichever side you want; if it wins, you get gold, materials and reputation.", "🩷 The Slime Queen in HD: a glossy dripping gel body, long slime hair and her pink dress.", "👗 The tribeswomen have their usual figure again, with their chest covered by their clothes; so does the Slime Queen, under her gel dress, now with knee-length hair.", "🗺 World map: new «Tribes» section with today's camps, each royal lair, the patrol, the current war, your reputation and the Slime Queen's wrath."]},
{"v": "8.01", "b": 423, "d": "2026-12-12", "es": ["👕 Corrección: los ogros, el Clan Colmillo Verde, los Escamados, los goblins y otros enemigos ya no tienen marcas en el pecho. Los guerreros llevan una correa de cuero cruzada y las mujeres de las tribus van siempre con el pecho tapado."], "en": ["👕 Fix: ogres, the Green Fang Clan, the Scaled, goblins and other enemies no longer have marks on their chest. The warriors wear a crossed leather strap, and the tribeswomen always have their chest covered."]},
{"v": "8.00", "b": 422, "d": "2026-12-12", "es": ["🧬 Enciclopedia › Razas: todos los enemigos y jefes agrupados por raza (slimes, ogros, orcos, reptiles…) y por zona. El bestiario también dice la raza.", "👹 Tres tribus nuevas con campamentos fijos (los ves igual que los demás jugadores online): Ogros (Colinas Orcas, nv 198-215), Clan Colmillo Verde, la más grande (Pantano Gris, nv 250-285) y Escamados (Selva, nv 300-325). Cada tribu tiene rey y reina.", "🎬 La realeza entra como en una cinemática: camina hacia ti mientras habla y luego empieza la pelea.", "👑 La Reina Slime (nv 400): si matas 40 slimes siendo nivel 200 o más, viene a vengarlos. Charcos que frenan, abrazo de gel que te pega al suelo (el dash te suelta) y una ola con un solo hueco. Después puedes enamorarla.", "👗 Ropa de gel de la Reina (25 % por prenda, segura a los 8) y coronas de la realeza de cada tribu (15 %, seguras a las 10). Caen a tu mochila: guárdalas en el armario o intercámbialas con otros jugadores.", "📿 Collares de fuerza nuevos de nivel 210, 270, 320 y 400 (1 % en las tribus, 10 % con sus jefes, seguro a los 120). Se pueden comerciar.", "🟣 Arma pegajosa de Gel Real para cada clase: 5 capas de gel dejan al enemigo pegado al suelo.", "✨ 53 enemigos que no tenían botín ahora sueltan Esencias de su raza: 25 dan +3 % de daño contra esa raza (hasta +15 %)."], "en": ["🧬 Encyclopedia › Races: every enemy and boss grouped by race (slimes, ogres, orcs, reptiles…) and by zone. The bestiary also shows the race.", "👹 Three new tribes in fixed camps (other online players see them in the same place): Ogres (Orc Hills, lv 198-215), the Green Fang Clan, the biggest (Grey Swamp, lv 250-285) and the Scaled (Jungle, lv 300-325). Each tribe has a king and a queen.", "🎬 Royalty make a cinematic entrance: they walk up to you while they talk, then the fight begins.", "👑 The Slime Queen (lv 400): kill 40 slimes at level 200 or higher and she comes to avenge them. Slowing puddles, a gel hug that sticks you to the ground (dash breaks free) and a wave with a single gap. Afterwards you can win her heart.", "👗 The Queen's gel clothes (25% per piece, guaranteed by 8) and crowns from each tribe's royalty (15%, guaranteed by 10). They drop into your bag: add them to your wardrobe or trade them with other players.", "📿 New strength necklaces at level 210, 270, 320 and 400 (1% from the tribes, 10% from their bosses, guaranteed by 120). Tradeable.", "🟣 Sticky Royal Gel weapon for every class: 5 layers of gel stick the enemy to the ground.", "✨ 53 enemies that had no loot now drop their race's Essences: 25 give +3% damage against that race (up to +15%)."]},
{"v": "7.99", "b": 421, "d": "2026-12-12", "es": ["💋 Ahora puedes enamorar a Lilith, la mesera gótica de tu restaurante (la 2.ª mesera; su nombre y su aspecto son los del Vestidor). Habla con ella en el local y elige «Relación ♥». Le encantan las Rosas negras, nuevas en las tiendas y en Alquimia. Con un Colgante de Promesa puede ser tu pareja: vive en tu casa, se casa contigo y tienen hijos con su pelo Negro azabache, sus ojos violeta y su piel pálida mezclados con los tuyos.", "🍷 Cena tras el turno: con 3 corazones de Amor y fuera del turno, invitas a Lilith a cenar a una mesa libre de tu local (una vez al día: vida y maná al máximo). Durante el turno no se la puede abrazar ni besar, y no sale de paseo: está trabajando.", "💋 Besos nuevos para todas las parejas, en «Relación ♥ › Besos»: en la mano, en la mejilla, en la frente (cura), de buenas noches (con tu pareja y de noche: vida y maná al máximo) y de película, con pétalos. Cada uno tiene su espera, y hay regalos a los 10, 30, 60 y 100 besos.", "🔥 Racha de cariño: cada día seguido que pasas con tu pareja suma uno, con regalos a los 3, 7, 14 y 30 días. 👶 Los hijos ahora pueden heredar heterocromía (un ojo de cada uno) y la piel pálida.", "⚡ Sin lag: el dibujo de Lilith con abrazo y beso se prepara por partes cuando el juego está libre; mientras tanto se ve su sprite de siempre."], "en": ["💋 You can now romance Lilith, the gothic waitress at your restaurant (the 2nd waitress; her name and look come from the Wardrobe). Talk to her in the restaurant and choose «Relationship ♥». She loves Black roses, new in shops and in Alchemy. With a Promise Pendant she can become your partner: she lives in your house, marries you and you can have children with her Jet black hair, violet eyes and pale skin mixed with yours.", "🍷 After-shift dinner: with 3 Love hearts and outside a shift, invite Lilith to dinner at a free table in your restaurant (once a day: full HP and mana). During a shift you can't hug or kiss her, and she won't go for walks: she's working.", "💋 New kisses for every partner, in «Relationship ♥ › Kisses»: on the hand, on the cheek, on the forehead (heals), goodnight (with your partner, at night: full HP and mana) and a movie kiss with petals. Each one has its own wait, and there are gifts at 10, 30, 60 and 100 kisses.", "🔥 Affection streak: every day in a row you spend with your partner adds one, with gifts at 3, 7, 14 and 30 days. 👶 Children can now inherit heterochromia (one eye from each parent) and pale skin.", "⚡ No lag: Lilith's hug and kiss sprites are drawn bit by bit while the game is idle; until then she shows her usual sprite."]},
{"v": "7.98", "b": 420, "d": "2026-12-11", "es": ["🎁 Ventana de recompensas al vencer a un jefe: sale todo lo que te tocó, cada objeto en su cuadro con su icono y cantidad, más el oro y la experiencia. Pulsa «¡OK!» para cerrarla. Vale para todos los jefes y también para el cofre de los portales; si vences a varios jefes seguidos, salen juntos en la misma ventana.", "🧥 La ropa nueva sale puesta en tu personaje, las armaduras enseñan su calidad (Buena, Excelente, Shiny) y lo que no cupo en la mochila sale tachado con ✕. Si el jefe abre un diálogo o un cartel, la ventana espera a que lo cierres. En la Torre Infinita no sale (tiene sus propias recompensas).", "⚡ Sin lag: la ventana no hace nada mientras juegas; se prepara una sola vez y la ropa se dibuja de una prenda en una mientras está abierta."], "en": ["🎁 Reward window when you beat a boss: it shows everything you got, each item in its own square with its icon and amount, plus the gold and experience. Press «OK!» to close it. It works for every boss and for the portal chest too; if you beat several bosses in a row, they show together in the same window.", "🧥 New clothes show on your character, armour shows its quality (Good, Excellent, Shiny) and anything that did not fit in the bag is crossed out with ✕. If the boss opens a dialogue or a poster, the window waits until you close it. It doesn't show in the Infinite Tower (it has its own rewards).", "⚡ No lag: the window does nothing while you play; it is built once and clothes are drawn one piece at a time while it is open."]},
{"v": "7.97", "b": 419, "d": "2026-12-11", "es": ["🧑‍🍳 Tu restaurante tiene equipo propio: cada chef, mesero, mesera y pianista tiene nombre, aspecto y nivel. Cada local sale con personal distinto, que no se parece a los demás NPC.", "👗 Vestidor del personal (Carta y gestión › Tu equipo, o hablando con ellos): nombre, pelo, maquillaje, ojos, piel y uniforme, con vista en 4 direcciones. 10 estilos rápidos (entre ellos la mesera gótica de pelo negro azabache y maquillaje blanco) y 10 uniformes. Los socios y los invitados lo ven igual.", "⭐ Niveles del personal (1 a 5): suben cocinando y sirviendo; cada nivel trabaja más rápido y sube la caja. Al nivel 5 su uniforme pasa a tu Armario (cofias, vestido gótico, de bistró, de café y VIP, chalecos y frac).", "💬 Habla con ellos: el chef te deja probar el plato del día (+40 % de vida y maná, cada 3 min), los meseros te cuentan cómo va el local y puedes darles ánimos (+20 % de rapidez un turno).", "🎉 Eventos en el turno: hora punta (20 s con más clientes y propinas dobles), familias de 4 (bonus del 50 % si los sirves a todos) y clientes que se quejan (ve a su mesa sin nada en las manos y pulsa ⚔ para invitarles al postre; un mesero de nivel 3 o más lo arregla solo).", "🎹 Pianista para el salón VIP (se contrata en la gestión con el salón VIP abierto): los clientes VIP esperan un 20 % más y dejan un 25 % más de propina. Puedes pedirle una canción.", "🖤 Pelo nuevo: Negro azabache, un negro puro que no tira a azul. Los dibujos del personal se preparan poco a poco para no dar tirones."], "en": ["🧑‍🍳 Your restaurant has its own team: every chef, waiter, waitress and pianist has a name, a look and a level. Each place starts with different staff that don't look like other NPCs.", "👗 Staff wardrobe (Menu and management › Your team, or by talking to them): name, hair, makeup, eyes, skin and uniform, with a 4-direction preview. 10 quick styles (including the gothic waitress with jet-black hair and white makeup) and 10 uniforms. Partners and guests see them the same way.", "⭐ Staff levels (1 to 5): they level up by cooking and serving; each level works faster and raises the till. At level 5 their uniform goes to your Wardrobe (maid caps, gothic, bistro, café and VIP dresses, waistcoats and tailcoat).", "💬 Talk to them: the chef lets you taste the dish of the day (+40% HP and mana, every 3 min), waiters tell you how the place is doing and you can cheer them on (+20% speed for one shift).", "🎉 Shift events: rush hour (20 s with more customers and double tips), families of 4 (50% bonus if you serve them all) and complaining customers (go to their table empty-handed and press ⚔ to offer dessert; a level 3+ waiter handles it alone).", "🎹 Pianist for the VIP lounge (hire them in management once the VIP lounge is open): VIP customers wait 20% longer and tip 25% more. You can request a song.", "🖤 New hair: Jet black, a pure black that doesn't look blue. Staff sprites are prepared bit by bit so there are no hitches."]},
{"v": "7.96", "b": 418, "d": "2026-12-11", "es": ["🌙 Ropa gótica turquesa: La Luna Sonriente (jefe del Velo Roto, nivel 350) suelta la Peluca Gatuna de Coletas Turquesa, el Corsé Nocturno Turquesa con Sobrefalda y las Medias Negras con Encaje Blanco. 15 % por prenda en cada victoria y segura a los 20 intentos; la barra del jefe enseña lo que te falta.", "🖤 Morwenna (Albor) vende el conjunto de dragón negro y morado: Torera Alada de Dragón Negro y Sobrefalda de Ala de Dragón. Es lo más caro de su taller.", "💇 Armario › Pelucas: pestaña nueva con todas las pelucas (las góticas y la nueva), separadas de los sombreros de Cabeza.", "✕ Barra de vida de los jefes: botón para ocultarla, vuelve si te alejas y te acercas otra vez. Arreglado: ya no se queda en pantalla si te vas del mapa en plena pelea.", "🎁 Edición Play Store: el botín del jefe sale ahora bajo su barra de vida, como en el APK original."], "en": ["🌙 Turquoise gothic clothes: The Smiling Moon (Broken Veil boss, level 350) drops the Turquoise Twin-Tail Wig with Cat Ears, the Turquoise Night Corset with Overskirt and the Black Socks with White Lace. 15% per piece on every win and guaranteed by the 20th try; the boss bar shows what you are missing.", "🖤 Morwenna (Albor) sells the black and purple dragon outfit: Black Dragon Winged Bolero and Dragon Wing Overskirt. It is the priciest set in her workshop.", "💇 Wardrobe › Wigs: a new tab with every wig (the gothic ones and the new one), apart from the hats in Head.", "✕ Boss health bar: a button to hide it; it comes back if you walk away and come back. Fixed: it no longer stays on screen if you leave the map mid-fight.", "🎁 Play Store edition: the boss loot now shows under its health bar, like in the original APK."]},
{"v": "7.95", "b": 417, "d": "2026-12-11", "es": ["🛠 Edición Play Store: en las Tierras sin Pintar ya no salta un error en cada fotograma (esa edición no tiene Transmutador).", "📶 Online: sin armadura Shiny, el juego ya no reenvía tu presencia completa cada vez que se recalculan tus estadísticas; menos mensajes al servidor y menos riesgo de llegar al límite. Las Shiny se ven igual: su color, el botón «🎨 Color Shiny» y el aura no cambian."], "en": ["🛠 Play Store edition: the Unpainted Lands no longer throw an error every frame (that edition has no Transmuter).", "📶 Online: without Shiny armour, the game no longer resends your full presence every time your stats are recalculated; fewer messages to the server and less risk of hitting the limit. Shiny armour looks the same: its colour, the «🎨 Shiny colour» button and the aura are unchanged."]},
{"v": "7.94", "b": 416, "d": "2026-12-10", "es": ["🛡 Iconos de armadura arreglados: las armaduras de nivel 400 a 700 (100 piezas) usaban todas el mismo icono genérico, por eso en la Enciclopedia parecían repetidas y en el inventario no salía la pieza real. Ahora cada una tiene su icono dibujado con la propia armadura (y según tu clase), igual que las de nivel bajo."], "en": ["🛡 Armour icons fixed: armour from level 400 to 700 (100 pieces) all used the same generic icon, so they looked repeated in the Encyclopedia and the inventory didn't show the real piece. Now each has its own icon drawn from the armour itself (and by your class), like the low-level ones."]},
{"v": "7.93", "b": 415, "d": "2026-12-10", "es": ["🎨 Botón para quitar el color Shiny: en el detalle de una pieza Shiny (inventario) pulsa «🎨 Color Shiny» y tu armadura Shiny se ve con su color normal; el aura y la pasiva siguen. Los demás jugadores también la ven así. Se vuelve a activar con el mismo botón.", "🌐 En el menú principal, el botón de idioma ahora dice «Lenguaje» (en cada idioma).", "⚡ Revisado que lo nuevo de la 7.90-7.93 no dé lag: medido a CPU ×1, ×4 y ×6 en Albor, el Velo Roto, el mar y un interior con armadura Shiny completa."], "en": ["🎨 Button to remove the Shiny colour: in a Shiny piece's details (inventory) tap «🎨 Shiny colour» and your Shiny armour shows its normal colour; the aura and passive stay. Other players see it that way too. Turn it back on with the same button.", "🌐 On the main menu, the language button now says «Language» (in each language).", "⚡ Checked that the 7.90-7.93 additions cause no lag: measured at CPU ×1, ×4 and ×6 in Albor, the Torn Veil, the sea and an interior with a full Shiny set."]},
{"v": "7.92", "b": 414, "d": "2026-12-10", "es": ["🎨 Variante Shiny: cada pieza Shiny equipada se ve con otro color, más vivo, y ribetes dorados (siempre la misma variante para la misma armadura), en todas las clases, estructuras de cuerpo y familias de armadura (también las del Lienzo y las de nivel 650-700). El aura se mantiene.", "🌐 La variante y el aura de cada jugador se ven en el online y en el multijugador local.", "🎒 El icono de una pieza Shiny también cambia de color en el inventario y en el intercambio.", "🔍 Lupa › Sistemas › ✦ Armaduras Shiny y calidades: probabilidades, cuánto suben, pasiva, variante, aura, fecha e intercambio, en los 7 idiomas."], "en": ["🎨 Shiny variant: each equipped Shiny piece shows a different, brighter colour with golden trim (always the same variant for the same armour), for every class, body type and armour family (Canvas and level 650-700 sets too). The aura stays.", "🌐 Every player's variant and aura are visible online and in local multiplayer.", "🎒 A Shiny piece's icon changes colour too in the inventory and in trades.", "🔍 Magnifier › Systems › ✦ Shiny armour and qualities: chances, how much they add, passive, variant, aura, date and trading, in all 7 languages."]},
{"v": "7.91", "b": 413, "d": "2026-12-10", "es": ["🌈 Auras Shiny nuevas: cada pieza brilla con el color de su propia armadura en su zona (casco arriba, pechera en el torso, grebas en las piernas, botas abajo). Cuanto mejor la armadura, mejor el aura: las de nivel 60+ sueltan chispas que suben, las de 200+ un halo más grande y más chispas, y las de 450+ además una corona de luz y destellos. También en el online.", "⚖ Excelente (y Buena) se ajustan como la Shiny: en las armaduras altas dan una parte de lo que da la Shiny, así la Shiny siempre vale más la pena.", "🛡 Pasiva Resplandor revisada contra el jefe más fuerte y en PvP de las dos ediciones: ahora +2,5 % de daño y −2,5 % de daño recibido por pieza contra monstruos (en PvP −0,75 %). El set completo Shiny aguanta unos 15 % más golpes del jefe más fuerte y unos 6 % más en PvP.", "🤝 En el intercambio cada armadura muestra su calidad en %, defensa, vida, la pasiva y la fecha en que se consiguió; la fecha se conserva al pasar de mano."], "en": ["🌈 New Shiny auras: each piece glows with its own armour's colour in its area (helmet on top, chest on the torso, greaves on the legs, boots at the bottom). Better armour, better aura: level 60+ gives rising sparkles, 200+ a bigger halo and more sparkles, and 450+ also a crown of light and glints. Also online.", "⚖ Excellent (and Good) scale like Shiny: on high armour they give part of what Shiny gives, so Shiny is always worth more.", "🛡 Radiance passive checked against the strongest boss and in PvP in both editions: now +2.5% damage and −2.5% damage taken per piece against monsters (−0.75% in PvP). A full Shiny set survives about 15% more hits from the strongest boss and about 6% more in PvP.", "🤝 In trades each armour shows its quality %, defence, HP, the passive and the date it was obtained; the date is kept when it changes hands."]},
{"v": "7.90", "b": 412, "d": "2026-12-10", "es": ["✨ Armaduras Shiny ahora salen con un 1 % (antes 0,5 %), igual que la calidad Excelente.", "📅 Las armaduras de calidad especial (Mala, Buena, Excelente, Shiny) guardan el día en que las conseguiste y se ve en su detalle; también al recibirlas por intercambio.", "💎 Precios de lujo: el oro se gana fácil a nivel alto, así que la ropa de las tiendas de moda y cosméticos, los tintes del armario, las auras, los bailes, la peluquería y los talleres de ropa cuestan más según tu nivel (×1 hasta nivel 20, ×2 a nivel 100, ×6 a 300, ×9 a 400, hasta ×20). Pociones, herramientas, armas y armaduras no cambian, y vender no cambia. La tienda muestra el multiplicador."], "en": ["✨ Shiny armour now drops at 1 % (was 0.5 %), the same as Excellent quality.", "📅 Special-quality armour (Poor, Good, Excellent, Shiny) stores the day you got it and shows it in its details; also when received by trade.", "💎 Luxury prices: gold comes easily at high level, so clothes in fashion and cosmetic shops, wardrobe dyes, auras, dances, the barber and clothing workshops cost more with your level (×1 up to level 20, ×2 at 100, ×6 at 300, ×9 at 400, up to ×20). Potions, tools, weapons and armour don't change, nor does selling. The shop shows the multiplier."]},
{"v": "7.89", "b": 411, "d": "2026-12-10", "es": ["⚖ Armaduras Shiny equilibradas: el extra de defensa y vida ya no pasa de la armadura siguiente de esa ranura (nunca salta dos). En las armaduras de nivel bajo sigue siendo +25 %; en las altas, que están muy juntas, es menor; la última de cada ranura sube como un escalón (unos +3 %). Vale igual en todas las ediciones. El detalle y el aviso muestran el % real de cada pieza. La pasiva Resplandor no cambia."], "en": ["⚖ Balanced Shiny armour: the extra defence and HP no longer goes above the next armour of that slot (it never skips two). On low-level armour it is still +25%; on high-level armour, which is very close together, it is smaller; the last one of each slot goes up by one step (about +3%). Same in every edition. The details and the notice show each piece's real %. The Radiance passive is unchanged."]},
{"v": "7.88", "b": 410, "d": "2026-12-10", "es": ["🍷 Restaurante de dos pisos: dos ampliaciones nuevas, «Casa de dos pisos» (24 mesas) y «Gran casa del sabor» (28 mesas), con escalera HD al segundo piso, el Salón VIP: alfombra y papel pintado con damasco, ventanales con la ciudad de noche, piano de cola, barra y montaplatos. Los platos del VIP valen ×1,8.", "🤵 Más personal: más chefs y meseros en cada ampliación y un puesto nuevo, el Mesero VIP, que atiende arriba. Los chefs de abajo mandan los platos por el montaplatos (y tú también puedes pedirlos).", "🎩 Mecánicas nuevas: el crítico gastronómico (poca paciencia, paga ×3 y da prestigio), el plato del día (lo eliges en la carta: lo piden más y paga ×1,4) y la racha de propinas (sirve rápido varias mesas seguidas: hasta +50 %).", "👥 Invita a comer a jugadores del online (🌐 › Restaurante): entran a tu restaurante, se sientan a una mesa y piden; quien hace el turno los ve como clientes y todos los ven sentados. Al servirles recuperan vida y maná y ganan +10 % de experiencia 20 min; tú cobras ×1,5 y ganas prestigio.", "👨‍🍳 Uniforme de Chef Ejecutivo (gorro con banda dorada, chaqueta negra con botones dorados y pantalón con franja) por clientes servidos en tus turnos: 100, 300 y 600. Se ajusta a todos los cuerpos.", "💰 El restaurante gana más: todos los platos pagan ×1,3 y la caja (el local abierto sin ti) junta 4 veces más y hasta 16 h.", "🔧 Arreglo: el personal del restaurante vuelve a aparecer al regresar al local."], "en": ["🍷 Two-storey restaurant: two new expansions, «Two-storey house» (24 tables) and «Grand house of flavour» (28 tables), with HD stairs to the second floor, the VIP lounge: damask carpet and wallpaper, big windows with the city at night, a grand piano, a bar and a dumbwaiter. VIP dishes are worth ×1.8.", "🤵 More staff: more chefs and waiters per expansion and a new job, the VIP waiter, who serves upstairs. The chefs downstairs send dishes up the dumbwaiter (you can order them too).", "🎩 New mechanics: the food critic (little patience, pays ×3 and gives prestige), the dish of the day (pick it on the menu: ordered more and pays ×1.4) and the tip streak (serve several tables quickly in a row: up to +50%).", "👥 Invite online players to eat (🌐 › Restaurant): they enter your restaurant, sit at a table and order; whoever runs the shift sees them as customers and everyone sees them seated. Once served they recover HP and mana and get +10% experience for 20 min; you earn ×1.5 and gain prestige.", "👨‍🍳 Executive Chef uniform (toque with a gold band, black jacket with gold buttons and striped trousers) for customers served in your shifts: 100, 300 and 600. Fits every body.", "💰 The restaurant earns more: every dish pays ×1.3 and the till (the place open without you) collects 4 times more, for up to 16 h.", "🔧 Fix: the restaurant staff appear again when you come back to the place."]},
{"v": "7.87", "b": 409, "d": "2026-12-10", "es": ["✦ Nueva rareza de armadura: Shiny (0,5 %, más rara que Excelente). Cualquier casco, armadura, pantalón o botas puede salir Shiny: +25 % de defensa y vida y la pasiva Resplandor.", "🌈 Resplandor: +3 % de daño y −3 % de daño recibido contra monstruos por cada pieza Shiny (hasta 4). En PvP solo −1 % de daño recibido por pieza, para no romper los duelos.", "✨ Las piezas Shiny dan un aura irisada HD que sigue tu silueta (no son puntitos); más piezas, más brillo. Se ve en el online y se prepara en ratos libres, sin lag.", "🤝 En el intercambio se ve la rareza de cada armadura (Mala, Buena, Excelente o Shiny) y se pasa con ella; una Shiny vale mucho más.", "🕸 El Coloso del Telar (jefe de fin de semana) se deshace a los 10 minutos si nadie lo mata; tu daño cuenta para la clasificación."], "en": ["✦ New armour rarity: Shiny (0.5%, rarer than Excellent). Any helmet, armour, trousers or boots can drop Shiny: +25% defence and HP and the Radiance passive.", "🌈 Radiance: +3% damage and −3% damage taken against monsters per Shiny piece (up to 4). In PvP only −1% damage taken per piece, so duels stay fair.", "✨ Shiny pieces give an HD iridescent aura that follows your silhouette (not dots); more pieces, more glow. It shows online and is prepared in spare time, without lag.", "🤝 Trades show each armour's rarity (Poor, Good, Excellent or Shiny) and it is kept; a Shiny is worth much more.", "🕸 The Loom Colossus (weekend boss) unravels after 10 minutes if nobody kills it; your damage counts for the ranking."]},
{"v": "7.86", "b": 408, "d": "2026-12-10", "es": ["🏙 Países en HD: todas las casas, edificios, monumentos y objetos de la calle de Japón, Lima, Lima Norte, México (con Acapulco), España, Trujillo, Cusco y Machu Picchu se repintan a doble resolución: ventanas con marco y cristal que refleja el cielo, ventanas encendidas con luz cálida, paredes de estuco con grano y sombra bajo cornisas, balcones y toldos, letreros con brillo y contorno suave.", "🚕 Coches, taxis, combis, buses, el Metropolitano, el tren, motos, vochos y vespas también en HD.", "⚡ Sin lag: se preparan poco a poco en ratos libres (la misma cola de las aldeas HD) y cuestan lo mismo que antes; los FPS en los países no cambian (60 en un móvil rápido)."], "en": ["🏙 Countries in HD: every house, building, monument and street object in Japan, Lima, North Lima, Mexico (with Acapulco), Spain, Trujillo, Cusco and Machu Picchu is repainted at double resolution: framed windows with glass reflecting the sky, warmly lit windows, stucco walls with grain and shade under cornices, balconies and awnings, glossy signs and a soft outline.", "🚕 Cars, taxis, combis, buses, the Metropolitano, the train, motorbikes, Beetles and Vespas in HD too.", "⚡ No lag: they are prepared little by little in spare time (the same queue as the HD villages) and cost the same as before; FPS in the countries doesn't change (60 on a fast phone)."]},
{"v": "7.85", "b": 407, "d": "2026-12-10", "es": ["👨‍👩‍👧 Tus hijos ya no salen a pasear por la plaza de tu pueblo: cuando descansan lo hacen en casa. Con muchos hijos y nietos paseando el pueblo iba con lag (en Albor, en gama media, de unos 19 a 13 FPS y con muchos más tirones); ahora va igual que sin familia.", "🍲 Cena en familia: vienen todos a casa a la vez (hijos, nietos y las parejas de tus hijos casados), no solo unos pocos, y se sientan alrededor de la mesa. Aparecen poco a poco para que no dé tirones."], "en": ["👨‍👩‍👧 Your children no longer stroll around your town's plaza: when they rest, they do it at home. With many children and grandchildren strolling, the town lagged (in Albor, on mid-range phones, from about 19 to 13 FPS with many more hitches); now it runs the same as without a family.", "🍲 Family dinner: everyone comes home at once (children, grandchildren and your married children's spouses), not just a few, and they sit around the table. They appear little by little so there are no hitches."]},
{"v": "7.84", "b": 406, "d": "2026-12-10", "es": ["📶 Online por internet con mensajes mucho más ligeros: tu personaje ya no manda su aspecto, equipo y rangos 5 veces por segundo, solo lo que cambia (casi siempre la posición). Unas 10 veces menos datos, gasta menos datos móviles y deja el online listo para crecer. Todo se ve igual que antes."], "en": ["📶 Internet online with much lighter messages: your character no longer sends its look, gear and ranks 5 times a second, only what changes (almost always its position). About 10 times less data, uses less mobile data and gets online ready to grow. Everything looks the same as before."]},
{"v": "7.83", "b": 405, "d": "2026-12-10", "es": ["💤 Online: si llevas 5 minutos sin tocar la pantalla ni moverte en un mundo (10 en sala privada), sales solo para dejar la plaza a otros, con aviso 30 s antes. Al volver a tocar o moverte, entras otra vez a la misma sala.", "🌐 Online lleno: ahora te dice que puedes seguir jugando sin conexión y lo vuelve a intentar solo cada minuto (hasta 30 veces). Cuando hay sitio, entras y te avisa."], "en": ["💤 Online: if you go 5 minutes without touching the screen or moving in a world (10 in a private room), you leave by yourself to free the slot for others, with a warning 30 s before. When you touch or move again, you rejoin the same room.", "🌐 Online full: it now tells you that you can keep playing offline and tries again by itself every minute (up to 30 times). When a slot opens, you join and get a notice."]},
{"v": "7.82", "b": 404, "d": "2026-12-10", "es": ["🖼 El perfil de otro jugador muestra la foto de su personaje tal como se ve ahora: su piel, peinado, armadura y cosméticos, con el mismo dibujo HD del juego.", "⚡ Su poder sale arriba, junto al nivel, en el menú y en el perfil (con perfil privado sale 🔒)."], "en": ["🖼 Another player's profile shows a picture of their character exactly as it looks now: skin, hairstyle, armour and cosmetics, with the game's same HD drawing.", "⚡ Their power appears at the top, next to their level, in the menu and the profile (🔒 with a private profile)."]},
{"v": "7.81", "b": 403, "d": "2026-12-10", "es": ["👤 Toca a otro jugador (online o WiFi): sale un menú pequeño con 3 opciones: Ver perfil (otra ventana pequeña con su título, gremio, equipo y estadísticas), Agregar amistad e Intercambiar.", "🤝 Intercambio entre jugadores con 30 niveles de diferencia como mucho y del mismo modo de juego: armas, armaduras, materiales y dinero (también puedes donar sin pedir nada). Cada objeto muestra su valor de tienda y abajo te dice si el cambio te conviene, es justo o pierdes. Solo se cambia cuando los dos confirman lo mismo; si alguien toca su oferta, hay que volver a confirmar. Sin duplicados: al confirmar, lo tuyo queda apartado y guardado; si se corta la conexión, se resuelve solo al volver a coincidir (lo suyo o lo tuyo de vuelta, nunca en los dos lados). En Supervivencia se intercambia con Vínculo Platinum.", "🔔 Cuando te piden un intercambio sale un aviso arriba con Aceptar y Rechazar, aunque tengas otra ventana abierta. 🔒 Ajustes › Amigos y perfil: perfil privado, «No recibir solicitudes de intercambio» y tu lista de amigos, con quién está conectado contigo.", "🌐 El online ocupa menos plazas: la pantalla de título ya no se conecta a Photon 25 s cada vez que abres el juego, en segundo plano se suelta la conexión a los 90 s (al volver entra solo a la misma sala) y mirando la lista de mundos sin entrar se desconecta a los 2 minutos.", "⛏ Supervivencia: arreglada la «pared invisible» en los bordes de las regiones. Lo que construías, rompías o talabas cerca del borde no se actualizaba en la región de al lado: tus paredes bloqueaban sin verse, o lo roto seguía en pie. Ahora las dos regiones quedan iguales.", "⛏ Supervivencia: el agua ya no cambia de color en línea recta entre un pantano y un lago normal; pasa poco a poco de un color al otro. Sin coste de fps."], "en": ["👤 Tap another player (online or WiFi): a small menu with 3 options appears: View profile (another small window with their title, guild, gear and stats), Add friend and Trade.", "🤝 Trading between players at most 30 levels apart and in the same game mode: weapons, armour, materials and money (you can also donate without asking for anything). Each item shows its shop value and the bottom line tells you whether the deal is good for you, fair or a loss. Items change hands only when both confirm the same offers; if someone changes their offer, you must confirm again. No duplicates: when you confirm, your offer is set aside and saved; if the connection drops, it settles by itself when you meet again (their items or yours back, never on both sides). In Survival you trade with Platinum Bond.", "🔔 When someone asks you to trade, a notice with Accept and Decline appears at the top, even with another window open. 🔒 Settings › Friends and profile: private profile, «Do not receive trade requests» and your friends list, showing who is connected with you.", "🌐 Online uses fewer slots: the title screen no longer connects to Photon for 25 s every time you open the game, in the background the connection is released after 90 s (it rejoins the same room when you return) and looking at the worlds list without joining disconnects after 2 minutes.", "⛏ Survival: fixed the «invisible wall» at region borders. What you built, broke or chopped near a border was not updated in the next region: your walls blocked without being seen, or broken things still stood. Now both regions match.", "⛏ Survival: water no longer changes colour in a straight line between a swamp and a normal lake; it blends gradually. No fps cost."]},
{"v": "7.80", "b": 402, "d": "2026-12-10", "es": ["👥 NPC más ligeros: su ropa se dibuja sin el atlas HD (más simples) y los NPC normales se dibujan por un atajo directo en vez de pasar por decenas de capas en cada imagen. El juego comprueba solo cada NPC: si alguno lleva algo especial (paraguas, efectos, partículas), sigue dibujándose como antes. Dibujar cada NPC cuesta la mitad; en la Torre de los Portales, en gama media, pasa de unos 34 a 45 FPS."], "en": ["👥 Lighter NPCs: their clothes are drawn without the HD atlas (simpler) and regular NPCs are drawn through a direct shortcut instead of going through dozens of layers every frame. The game checks each NPC on its own: if one has something special (umbrella, effects, particles), it keeps being drawn as before. Drawing each NPC costs half; in the Portal Tower on mid-range phones it goes from about 34 to 45 FPS."]},
{"v": "7.79", "b": 401, "d": "2026-12-10", "es": ["🧵 Arreglado: en la casa con jardín el Telar de recuerdos aparecía fuera, pegado a la pared, y al tejer te metía dentro atravesando la pared. Ahora está dentro del salón y tejer nunca te mueve a través de una pared.", "🧭 Si en tu casa quedas en un sitio sin salida (por un mueble o un bug), el juego te mueve solo a la casilla con salida más cercana.", "🏘 Ajustes › ¿Atascado?: botón «Volver a la aldea principal» que te lleva a Aldea Albor estés donde estés (no en Supervivencia)."], "en": ["🧵 Fixed: in the house with a garden the Loom of memories appeared outside, against the wall, and weaving put you inside through the wall. It is now inside the living room and weaving never moves you through a wall.", "🧭 If you end up somewhere with no way out in your house (because of furniture or a bug), the game moves you to the nearest tile with a way out.", "🏘 Settings › Stuck?: a \"Return to the main village\" button takes you to Albor Village wherever you are (not in Survival)."]},
{"v": "7.78", "b": 400, "d": "2026-12-10", "es": ["⚡ Modo optimizado más rápido: los personajes, cazadores y armaduras se dibujan sin el atlas HD (más ligero) y se libera su memoria. En la Torre de los Portales, a gama baja, pasa de unos 35 a 45 FPS. Sin el modo optimizado se ve todo igual que antes."], "en": ["⚡ Faster optimized mode: characters, hunters and armour are drawn without the HD atlas (lighter) and its memory is freed. In the Portal Tower on low-end phones it goes from about 35 to 45 FPS. Without optimized mode everything looks the same as before."]},
{"v": "7.77", "b": 399, "d": "2026-12-09", "es": ["🏛 Torre de los Portales mucho más fluida: cada cazador tenía un dibujo HD enorme y el celular lo subía entero a la tarjeta gráfica en cada imagen. Ahora solo sube el trozo que se ve (se ve exactamente igual). Ayuda también en pueblos y ciudades con mucha gente.", "🌙 Arreglada una fuga de memoria de noche: una luz que parpadea creaba un dibujo nuevo en cada imagen (unos 3 MB por segundo), lo que daba tirones en Albor de noche.", "🌍 En el mundo abierto, los personajes genéricos muy lejanos (a más de 5 pantallas) «duermen» y vuelven antes de que llegues. Los de misiones, familia y vida diaria no se tocan.", "⏱ Tiempo jugado: si recuperas la partida con el código o la nube, el Top mundial ya no vuelve a empezar de cero; toma como mínimo las horas de tus personajes."], "en": ["🏛 Portal Tower much smoother: every hunter had a huge HD drawing and the phone uploaded all of it to the graphics card every frame. Now only the visible piece is uploaded (it looks exactly the same). Also helps in busy towns and cities.", "🌙 Fixed a memory leak at night: a flickering light created a new drawing every frame (about 3 MB per second), which caused stutters in Albor at night.", "🌍 In the open world, generic characters very far away (more than 5 screens) \"sleep\" and come back before you arrive. Quest, family and daily-life characters are untouched.", "⏱ Play time: if you restore your save with the code or the cloud, the world Top no longer starts from zero; it takes at least your characters' hours."]},
{"v": "7.76", "b": 398, "d": "2026-12-09", "es": ["🏙 Ciudades más fluidas en celulares de gama media y baja: la gente genérica que está muy lejos (a más de 3 pantallas) «duerme» y vuelve antes de que la veas. En España, a gama baja, pasa de unos 24 a 38 FPS.", "🍷 En España hay camarero en la puerta de 1 de cada 4 bares (antes 1 de cada 2, más de 800 personas): los bares venden igual.", "⚙ Varias comprobaciones que recorrían a todos los personajes en cada imagen ahora se hacen unas pocas veces por segundo. No cambia nada de lo que se ve."], "en": ["🏙 Smoother cities on mid- and low-end phones: generic people who are very far away (more than 3 screens) \"sleep\" and come back before you see them. In Spain, on low-end phones, it goes from about 24 to 38 FPS.", "🍷 In Spain there is a waiter at the door of 1 in 4 bars (before 1 in 2, over 800 people): bars still sell the same.", "⚙ Several checks that went through every character on every frame now run a few times per second. Nothing you see changes."]},
{"v": "7.75", "b": 397, "d": "2026-12-09", "es": ["⚡ Más FPS de noche sin cambiar nada de lo que se ve: las luces de faroles, ventanas y antorchas se dibujan juntas en una sola capa en vez de una por una. En Albor de noche, en un celular de gama media, pasa de unos 20 a 26 FPS y los tirones bajan a casi la mitad.", "🔎 Revisado todo el juego: todas las pestañas, botones de Atajos, fichas de la Lupa y los 27 mapas, sin errores."], "en": ["⚡ More FPS at night without changing anything you see: the glow of street lamps, windows and torches is drawn together in a single layer instead of one by one. In Albor at night, on a mid-range phone, it goes from about 20 to 26 FPS and stutters drop by almost half.", "🔎 Whole game checked: every tab, Shortcuts button, Lupa entry and all 27 maps, with no errors."]},
{"v": "7.74", "b": 396, "d": "2026-12-09", "es": ["🎚 Calidad automática paso a paso y sin prisas: si el juego va muy lento, primero pone el modo ligero (menos de 34 FPS), luego apaga los dibujos HD de aldeas y edificios (menos de 28) y, si aún hace falta, el modo optimizado (menos de 22). Así nadie tiene que acordarse de cambiarlo a mano, y en celulares que van bien el HD se queda."], "en": ["🎚 Step-by-step, unhurried automatic quality: if the game is very slow, it first turns on light mode (under 34 FPS), then turns off the HD drawings of towns and buildings (under 28) and, if still needed, optimized mode (under 22). Nobody has to remember to change it by hand, and on phones that run well HD stays."]},
{"v": "7.73", "b": 395, "d": "2026-12-09", "es": ["🏘 El HD se queda: la calidad automática ya no apaga los dibujos HD de aldeas, edificios y molino por bajar de 40 FPS. Si el juego va muy lento (menos de 34 FPS seguidos) pone primero el modo ligero (hierba al viento, clima y gente lejana, que es lo que de verdad pesa) y solo si sigue muy lento (menos de 22) el modo optimizado.", "✨ Si la calidad automática de la 7.70/7.71 te había apagado el HD de las aldeas, vuelve a encenderse solo una vez."], "en": ["🏘 HD stays: automatic quality no longer turns off the HD drawings of towns, buildings and the windmill just for dropping under 40 FPS. If the game is very slow (under 34 FPS for a while) it first turns on light mode (wind on the grass, weather and far-away people, which is what really weighs) and only if it is still very slow (under 22) optimized mode.", "✨ If the automatic quality of 7.70/7.71 had turned off your town HD, it turns back on by itself once."]},
{"v": "7.72", "b": 394, "d": "2026-12-09", "es": ["🚀 Sin el tope de 30 FPS: el modo optimizado ya no frena el juego a 30 imágenes por segundo. Con la calidad automática, los celulares de gama media se quedaban clavados en 30 aunque pudieran ir más rápido. Si prefieres ahorrar batería, hay una casilla nueva «Limitar a 30 FPS» en Ajustes › Pantalla y rendimiento."], "en": ["🚀 No more 30 FPS cap: optimized mode no longer holds the game at 30 frames per second. With automatic quality, mid-range phones got stuck at 30 even when they could go faster. If you prefer to save battery, there is a new \"Limit to 30 FPS\" box in Settings › Display and performance."]},
{"v": "7.71", "b": 393, "d": "2026-12-09", "es": ["⚡ Más fluido en todas partes: cada cuadro hace menos trabajo (ganchos más rápidos, textos del mapa guardados como dibujo, hierba al viento más ligera y la pantalla de botones ya no se reescribe sin cambios). En pueblos y zonas con muchos gráficos se nota sobre todo en celulares de gama media y baja.", "🎚 Calidad automática por pasos (activada de fábrica): si el juego va lento seguido, primero apaga los dibujos HD de aldeas, luego activa el nuevo modo ligero (sin hierba al viento ni clima dibujado y menos gente lejos) y, si aún hace falta, el modo optimizado. Puedes desactivarla en Ajustes › Pantalla y rendimiento y elegir tú; el modo ligero también se puede poner a mano. Arreglado: en celulares muy lentos la calidad automática no llegaba a actuar nunca.", "🌑 El Velo Roto, en HD: árboles muertos retorcidos (tres formas), sauces de ramas colgantes con luciérnagas, lápidas y tumbas talladas con musgo, faroles y velas con fuego verde que se mueve, el campanario con su campana de bronce, el Castillo de la Luna Sonriente con torres de pizarra y ventanas verdes, y columnas de mármol.", "🏚 La Aldea de las Campanas Muertas por fin tiene casas: casas en ruinas con tejado hundido, ventanas tapiadas con luz verde, telarañas y una campanita en la puerta.", "🌊 El mar hundido y Nerea, en HD: algas que se mecen, corales con pólipos, anémonas que ondulan, coral luminoso, chimeneas del fondo con burbujas, rocas con percebes y la cuerda con su boya. El suelo de Nerea, del fondo del mar y del Velo Roto tiene relieve, juntas entre adoquines, brillo mojado y luz del agua (cáusticas)."], "en": ["⚡ Smoother everywhere: each frame does less work (faster hooks, map labels kept as pictures, lighter wind on the grass and the button screen is no longer rewritten when nothing changed). It shows most in towns and busy areas on mid and low-end phones.", "🎚 Step-by-step automatic quality (on by default): if the game keeps lagging, it first turns off the HD town drawings, then the new light mode (no wind on the grass, no weather effects, fewer far-away people) and, if still needed, optimized mode. You can turn it off in Settings › Display and performance and choose yourself; light mode can also be set by hand. Fixed: on very slow phones automatic quality never kicked in.", "🌑 The Broken Veil in HD: twisted dead trees (three shapes), weeping willows with fireflies, carved mossy headstones and graves, lanterns and candles with moving green fire, the bell tower with its bronze bell, the Castle of the Smiling Moon with slate towers and green windows, and marble columns.", "🏚 The Village of the Dead Bells finally has houses: ruined houses with sunken roofs, boarded windows with green light, cobwebs and a little bell by the door.", "🌊 The sunken sea and Nerea in HD: swaying kelp, corals with polyps, rippling anemones, glowing coral, seabed vents with bubbles, rocks with barnacles and the rope with its buoy. The ground of Nerea, the seabed and the Broken Veil now has relief, cobble joints, a wet sheen and light from the water (caustics)."]},
{"v": "7.70", "b": 392, "d": "2026-12-09", "es": ["📈 FPS a la vista junto al oro (verde, amarillo o rojo según vaya el juego). Se puede ocultar en Ajustes › Pantalla y rendimiento.", "⚡ Calidad automática: si el juego va lento seguido, primero apaga los dibujos HD de aldeas y edificios y, si sigue lento, activa el modo optimizado. Funciona también si tocaste el modo a mano, y se puede desactivar.", "🏘 Los pueblos HD gastan mucho menos: el dibujo de cada cuadro es más rápido, los dibujos HD que no ves desde hace rato se liberan de la memoria (la mitad en celulares con poca memoria) y se pintan más despacio cuando el juego va justo. Nueva opción para apagar los dibujos HD de aldeas, objetos y edificios.", "🎮 Botones a tu medida: tres tamaños (pequeño, normal y grande) y «Mover botones» para arrastrar el ataque, las habilidades, el joystick y la barra adonde quieras, con «Botones en su sitio original» para volver a como estaban.", "🌀 Mundo espiritual: al encender las tres velas se abre un portal en el centro (anillo de piedra con una runa por llama y remolino de luz). Entra en él para volver a la vida como siempre. Los braseros espirituales, en HD con fuego azul."], "en": ["📈 FPS shown next to your gold (green, yellow or red depending on how the game runs). You can hide it in Settings › Display and performance.", "⚡ Automatic quality: if the game keeps lagging, it first turns off the HD drawings of towns and buildings and, if it is still slow, turns on optimized mode. It also works if you changed the mode by hand, and it can be turned off.", "🏘 HD towns cost much less: each frame draws faster, HD drawings you haven't seen for a while are freed from memory (half as much on low-memory phones) and they are painted more slowly when the game is struggling. New option to turn off the HD drawings of towns, objects and buildings.", "🎮 Buttons your way: three sizes (small, normal and large) and \"Move buttons\" to drag attack, skills, joystick and the bar wherever you want, with \"Buttons back to their original place\" to undo it.", "🌀 Spirit world: lighting the three candles opens a portal in the centre (a stone ring with one rune per flame and a swirl of light). Step into it to come back to life as always. The spirit braziers are now HD with blue fire."]},
{"v": "7.69", "b": 391, "d": "2026-12-09", "es": ["🏰 El castillo, en HD: torres con tejados cónicos de pizarra azul, corona de matacanes, banderas que ondean, estandartes con ribete dorado, ventanas en arco encendidas, hiedra, portón de roble con rastrillo de hierro y antorchas.", "🔮 La torre del mago, en HD: tejado morado con estrellas y luna doradas, runas talladas que brillan y laten, ventanas con marco dorado, puerta en arco con runas y un orbe flotante que pulsa.", "🌋 El volcán, en HD: ríos de lava que corren, cráter incandescente, humo y brasas, y la roca iluminada por la lava. 🧙 La choza de la bruja: paja con musgo, pilotes con setas, escalera, calavera, hierbas colgando, ventana verde que parpadea y humo verdoso. ⛵ El barco: casco de tablas, ojos de buey dorados, velas con costuras y jarcia.", "⚡ Menos tirones: al acercarte a un pueblo ya no se prepara todo de golpe, la ropa del día de los aldeanos se cambia poco a poco y las monturas Lobo de Escarcha y Draco de Brasa se preparan a trozos (antes casi 1 s de parón)."], "en": ["🏰 The castle in HD: towers with blue slate cone roofs, machicolation crowns, waving flags, banners with gold trim, lit arched windows, ivy, an oak gate with an iron portcullis and torches.", "🔮 The mage tower in HD: purple roof with gold stars and moon, carved runes that glow and pulse, gold-framed windows, an arched door with runes and a floating, pulsing orb.", "🌋 The volcano in HD: flowing lava rivers, a glowing crater, smoke and embers, and rock lit by the lava. 🧙 The witch hut: mossy thatch, stilts with mushrooms, a ladder, a skull, hanging herbs, a flickering green window and greenish smoke. ⛵ The ship: plank hull, gold portholes, stitched sails and rigging.", "⚡ Fewer stutters: getting close to a town no longer prepares everything at once, villagers change their daily outfits little by little, and the Frost Wolf and Ember Drake mounts are prepared in pieces (before, almost 1 s of freeze)."]},
{"v": "7.68", "b": 390, "d": "2026-12-09", "es": ["🏘 Aldeas de Tierra Vínculo en HD: todas las casas, tiendas, posadas, herrerías y el molino redibujados a doble resolución (tejas, pizarra o paja con sombreado, paredes de yeso, piedra o troncos, ventanas con contraventanas y macetas, puertas en arco y letreros colgantes). Las casas iguales ahora cambian de techo, color y adornos para que el pueblo no se vea repetido.", "⛲ Objetos de la calle y del mundo en HD: reloj, fuente animada, faroles, pozos, bancos, puestos, carros, vallas, barriles, estatuas, fogatas y braseros con fuego animado, forjas, faro, tótems y mucho más.", "🏠 Por dentro también: suelo de roble y paredes de piedra HD en casas y tiendas, y mostradores, estanterías, chimeneas, camas, mesas, cofres y calderos nuevos.", "⚡ Sin lag: el arte HD se prepara poco a poco en ratos libres y el pueblo cercano se adelanta. Arreglado un tirón de casi 1 s al ver por primera vez a alguien en el Lobo de Escarcha o el Draco de Brasa."], "en": ["🏘 Bond Land villages in HD: every house, shop, inn, smithy and the windmill redrawn at double resolution (shaded clay tiles, slate or thatch, plaster, stone or log walls, windows with shutters and flower boxes, arched doors and hanging signs). Identical houses now get different roofs, colours and details so the town does not look repetitive.", "⛲ Street and world objects in HD: clock, animated fountain, lamps, wells, benches, stalls, carts, fences, barrels, statues, campfires and braziers with animated fire, forges, lighthouse, totems and much more.", "🏠 Inside too: HD oak floors and stone walls in houses and shops, plus new counters, shelves, fireplaces, beds, tables, chests and cauldrons.", "⚡ No lag: the HD art is prepared little by little in idle moments and the nearby town is prepared ahead. Fixed a stutter of almost 1 s the first time you saw someone on the Frost Wolf or the Ember Drake."]},
{"v": "7.67", "b": 389, "d": "2026-12-09", "es": ["⚡ Restaurante y sede del gremio más fluidos: el suelo HD sale directo (entrar ya no da tirón: de ~0,3 s a ~0,07 s en móviles lentos), el arte se prepara en ratos libres y los pedidos y la luz de las lámparas se dibujan desde imágenes guardadas."], "en": ["⚡ Smoother restaurant and guild hall: the HD floor is drawn directly (entering no longer stutters: from ~0.3 s to ~0.07 s on slow phones), the art is prepared in idle moments and the orders and lamp light are drawn from saved images."]},
{"v": "7.66", "b": 388, "d": "2026-12-09", "es": ["🍜 Tu restaurante, renovado: local elegante en HD con cocina aparte (damero y fogones de verdad), pase con lámparas, parqué, pared verde con moldura dorada, alfombra roja, barra, pizarra con la carta y mesas con mantel, vela y rosa.", "🏗 Amplía el local: Local (6 mesas) → Salón (10) → Gran salón (14) → Palacio del sabor (20). Contrata chefs que cocinan solos y meseros que sirven solos; con los dos el local abre sin ti y la caja junta oro (máx. 12 h).", "💰 Mucho más dinero: 8 platos con precio según el nivel, clientes en grupos y propinas. Hasta 5 socios.", "🛡 La sede del gremio también en HD: suelo de roble, alfombra carmesí con ribete dorado, losas de piedra, columnas de mármol, trono dorado, estanterías, armeros, armaduras, chimenea, trofeos y muñecos nuevos.", "⚔ PvP: mientras peleas con otro jugador, el dash tarda 2 s en volver (se ve en el botón)."], "en": ["🍜 Your restaurant, renewed: an elegant HD place with a separate kitchen (checkered floor and real stoves), a pass with lamps, parquet, a green wall with gold moulding, a red carpet, a bar, a menu board and tables with tablecloth, candle and rose.", "🏗 Expand the place: Eatery (6 tables) → Dining hall (10) → Grand hall (14) → Palace of flavour (20). Hire chefs who cook by themselves and waiters who serve by themselves; with both the place opens without you and the till collects gold (max 12 h).", "💰 Much more money: 8 dishes priced by level, customers in groups and tips. Up to 5 partners.", "🛡 The guild hall in HD too: oak floor, crimson carpet with gold trim, stone flags, marble columns, a golden throne and new bookcases, weapon racks, armour, fireplace, trophies and dummies.", "⚔ PvP: while you fight another player, the dash takes 2 s to come back (shown on the button)."]},
{"v": "7.65", "b": 387, "d": "2026-12-09", "es": ["⚙ Tuerca de Ajustes debajo del oro (o de las monedas VP en Supervivencia): abre la configuración con un toque.", "🧑‍🤝‍🧑 Ajustes › Juego: nueva casilla para quitar los Jugadores cazadores (los personajes de la IA que farmean y charlan por los mapas).", "🧪 Al elegir Supervivencia se avisa de que el modo está en beta: cualquier fallo o mejora, cuéntaselo al creador.", "⚡ Menos tirones: el suelo se pinta casi el doble de rápido, los mapas grandes cargan antes y en Supervivencia cruzar de región ya no congela el juego (de ~1 s a ~0,2 s en móviles lentos)."], "en": ["⚙ Settings gear under the gold (or the VP coins in Survival): opens the settings with one tap.", "🧑‍🤝‍🧑 Settings › Game: new box to remove the Player hunters (the AI characters that farm and chat around the maps).", "🧪 Choosing Survival now warns that the mode is in beta: tell the creator about any bug or improvement.", "⚡ Less stutter: the ground is painted almost twice as fast, big maps load sooner and in Survival crossing into another region no longer freezes the game (from ~1 s to ~0.2 s on slow phones)."]},
{"v": "7.64", "b": 386, "d": "2026-12-08", "es": ["🛤 Supervivencia: minas abandonadas en el Subsuelo, las Cavernas y el Abismo, con raíles, postes y faroles. Los vagones con carga tienen botín y en los vacíos te montas para recorrer el raíl.", "🧱 Subir con bloques: ponte bajo el hueco de luz, lleva un bloque (pared de madera o de piedra) en 🧱 y toca a tu personaje: cada toque apila un bloque bajo tus pies y con 3 sales. Sin hueco, la pala o el pico abren el techo. Con Romper, o moviéndote, recoges los bloques.", "🕳 Al bajar por un hoyo caes desde arriba y queda el hueco de luz por donde caíste. Si caes en roca, Nilo te dice hacia dónde está la cueva más cercana."], "en": ["🛤 Survival: abandoned mines in the Underground, the Caverns and the Abyss, with rails, posts and lanterns. Loaded minecarts have loot and you ride the empty ones along the rail.", "🧱 Climb with blocks: stand under the light hole, carry a block (wood or stone wall) in 🧱 and tap your character: each tap stacks a block under your feet and with 3 you climb out. Without a hole, the shovel or pickaxe opens the ceiling. With Break, or by moving, you pick the blocks up.", "🕳 Going down a hole you fall from above and the light hole you fell through stays. If you land in rock, Nilo tells you where the nearest cave is."]},
{"v": "7.63", "b": 385, "d": "2026-12-08", "es": ["⛏ Supervivencia bajo tierra: palas (madera, piedra, hierro, oro, diamante e ignita) en la casilla 🧱 para cavar hoyos y bajar al Subsuelo, las Cavernas, el Abismo y el Inframundo, todos infinitos.", "🕳 Cava donde quieras: según el sitio caes en una cueva hecha al azar o en roca maciza, donde abres túneles con la pala o el pico. Sube por la escalera.", "💎 Minerales nuevos (cuarzo, ignita y diamantes), herramientas, armas y armadura de ignita, poción de brasa y lámparas de ignita.", "👾 Monstruos nuevos: murciélagos, babosas, arañas de cueva, el hongo bomba que explota, esqueletos negros, almas ígneas que lanzan fuego y trasgos que cambian cosas por oro.", "🧭 Nilo te explica cada capa y te dice dónde está cada monstruo, con su nivel y coordenadas (en los 7 idiomas)."], "en": ["⛏ Survival underground: shovels (wood, stone, iron, gold, diamond and ignite) in the 🧱 slot to dig holes and go down to the Subsoil, the Caverns, the Abyss and the Underworld, all endless.", "🕳 Dig anywhere: depending on the spot you fall into a random cave or solid rock, where you open tunnels with the shovel or pickaxe. Climb back up the ladder.", "💎 New ores (quartz, ignite and diamonds), ignite tools, weapons and armor, ember potion and ignite lamps.", "👾 New monsters: bats, cave slimes and spiders, the exploding bomb fungus, black skeletons, fire wisps that throw fire and goblins that trade things for gold.", "🧭 Nilo explains each layer and tells you where every monster is, with its level and coordinates (in the 7 languages)."]},
{"v": "7.62", "b": 384, "d": "2026-12-08", "es": ["🛏 Supervivencia: ya no se puede dormir con cualquier monstruo cerca (antes solo contaban los de la noche o los que te perseguían).", "⌨ Los comandos salen con su nombre en inglés en los idiomas que no son español (/help, /home…; el nombre en español sigue sirviendo).", "✅ Revisión completa antes de publicar: todas las pruebas, los 7 idiomas, partidas antiguas y fluidez (60 fps con 320 bloques, 120 árboles plantados y la noche)."], "en": ["🛏 Survival: you can no longer sleep with any monster nearby (before, only night monsters or chasing ones counted).", "⌨ Commands show their English name in every language other than Spanish (/help, /home…; the Spanish name still works).", "✅ Full check before release: all tests, the 7 languages, old saves and smoothness (60 fps with 320 blocks, 120 planted trees and night)."]},
{"v": "7.61", "b": 383, "d": "2026-12-08", "es": ["🧱 Supervivencia: casilla de construir en la barra de abajo. Equipa un bloque, mueble o semilla y colócalo delante, donde quieras; 🔨 rompe lo que tienes delante.", "🌱 Aquí los árboles talados ya no vuelven: sueltan semillas para replantarlos (abono para que crezcan al momento). En el modo Normal todo sigue igual.", "🏠 Casas medianas con cocina (madera, piedra y abedul de dos cuartos), 12 suelos, 5 materiales de pared y 55 muebles y objetos nuevos: hoguera de 4 min, TNT, horno, caldero, colmena, trampas, pozo, sacos de dormir y más.", "👥 Vecinos: Bruno el constructor (vende materiales), Tita la cocinera y Lía la curandera se mudan a tus casas y viven de día y duermen de noche.", "🧟 Los monstruos fuertes y los de la noche rompen poco a poco tus paredes y puertas. 🤧 Resfriado: dormir a la intemperie enfría; se cura con cama, sopa, té o jarabe.", "🪙 Moneda nueva de Supervivencia: el Vínculo Platinum, monedas plateadas que solo sueltan los monstruos (con ellas compras a tus vecinos; el oro del modo Normal no se toca). Aquí se ve tu armadura (sin el casco ni cosméticos) y cualquier clase usa las armas y armaduras de todas.", "⌨ Comandos: toca ⌨ o escribe «/» en el chat (/ayuda, /casa, /coords…) y /creativo para un modo creativo inmortal con materiales sin fin (sin armas ni armaduras).", "📖 El guía Nilo lo explica todo, también las armas y armaduras que se pueden forjar. 21 objetos nuevos de Supervivencia, todo traducido a los 7 idiomas."], "en": ["🧱 Survival: build slot in the bottom bar. Equip a block, furniture or seed and place it in front of you, anywhere; 🔨 breaks what is in front.", "🌱 Chopped trees no longer come back here: they drop seeds to replant (fertilizer makes them grow at once). Normal mode is unchanged.", "🏠 Medium houses with a kitchen (wood, stone and two-room birch), 12 floors, 5 wall materials and 55 new furniture and objects: 4-minute campfire, TNT, oven, cauldron, beehive, traps, well, sleeping bags and more.", "👥 Neighbours: Bruno the builder (sells materials), Tita the cook and Lía the healer move into your houses, live by day and sleep at night.", "🧟 Strong and night monsters slowly break your walls and doors. 🤧 Colds: sleeping outdoors chills you; a bed, soup, tea or syrup cures it.", "🪙 New Survival currency: the Platinum Bond, silver coins dropped only by monsters (you buy from your neighbours with them; Normal mode gold is untouched). Here your armour shows (without the helmet or cosmetics) and any class can use every class's weapons and armour.", "⌨ Commands: tap ⌨ or type «/» in the chat (/help, /home, /coords…) and /creative for an immortal creative mode with endless materials (no weapons or armour).", "📖 Nilo the guide explains everything, including the weapons and armour you can forge. 21 new Survival items, all translated into the 7 languages."]},
{"v": "7.60", "b": 382, "d": "2026-12-08", "es": ["🏊 Supervivencia: ahora se puede nadar (más despacio y da hambre) y fabricar botes 🛶 (6 troncos en la mesa de trabajo) para cruzar el agua deprisa.", "🛏 Cama: dormir de noche te lleva a la mañana, te cura y fija tu punto de reaparición. Si hay monstruos cerca no puedes dormir.", "🧟 Monstruos de la noche que solo existen en Supervivencia: zombis, esqueletos arqueros y arañas. No aparecen sobre tus suelos ni cerca de tus antorchas, y al amanecer se deshacen.", "🧭 Nilo, el guía: te acompaña a tu lado y te da consejos según lo que te pase (hambre, noche, mesa, cama, bote…). Puedes pedirle que no te siga y volver a llamarlo desde ⛏.", "🏠 Construir al estilo Supervivencia: suelos nuevos para cambiar la textura del suelo (césped, arena, tierra, nieve, ladrillo, piedra con musgo, tablones), planos de casitas que se montan solas, y lo que costaba oro ahora cuesta troncos o piedra. Todo se guarda.", "🍗 Barra de hambre en Supervivencia.", "🔓 Supervivencia se abre ahora al llegar a nivel 200 (antes 300). Arreglado: el cambio de modo dejaba entrar a Supervivencia sin tenerla desbloqueada.", "🛡 Progreso separado de verdad: en Supervivencia no se pueden pasar objetos con el modo Normal (baúl compartido, mercado, correo), el Salón de héroes guarda tu personaje Normal y se ocultan los botones del mundo normal (torre, taxi, casa, historia…). «¿Qué hago ahora?» da los consejos del guía.", "🎨 El modo daltónico filtra todo el juego, también la pantalla de título y la creación de personaje, y se mantiene al volver a abrir el juego.", "🛠 Con 3 personajes creados, el pie de la pantalla de título ya no tapa el botón «Nueva partida» en móviles apaisados."], "en": ["🏊 Survival: you can now swim (slower and it makes you hungry) and craft boats 🛶 (6 logs at the workbench) to cross water quickly.", "🛏 Bed: sleeping at night takes you to the morning, heals you and sets your respawn point. You cannot sleep with monsters nearby.", "🧟 Night monsters that only exist in Survival: zombies, skeleton archers and spiders. They do not appear on your floors or near your torches, and they crumble at dawn.", "🧭 Nilo the guide: walks beside you and gives tips for what is happening to you (hunger, night, workbench, bed, boat…). You can ask him to stop following you and call him again from ⛏.", "🏠 Survival-style building: new floors to change the ground texture (grass, sand, dirt, snow, brick, mossy stone, planks), hut blueprints that build themselves, and what used to cost gold now costs logs or stone. Everything is saved.", "🍗 Hunger bar in Survival.", "🔓 Survival now unlocks at level 200 (was 300). Fixed: changing mode let you enter Survival without having it unlocked.", "🛡 Truly separate progress: in Survival items cannot be passed to or from Normal mode (shared chest, market, mail), the Hall of heroes keeps your Normal character and normal-world buttons are hidden (tower, taxi, house, story…). «What do I do now?» gives the guide's tips.", "🎨 The colour-blind mode filters the whole game, including the title screen and character creation, and stays on when you reopen the game.", "🛠 With 3 characters created, the title screen footer no longer covers the «New game» button on landscape phones."]},
{"v": "7.59", "b": 381, "d": "2026-12-08", "es": ["⛏ Supervivencia con los biomas del mundo normal: sus mismos suelos, árboles, rocas, lagos (de lava en las tierras de fuego) y acantilados con escaleras para subir a las mesetas.", "🌸 Biomas nuevos en Supervivencia: Ruinas antiguas (con columnas, arcos y más cofres), Tierras de ceniza, Sabana, Taiga, Bosque de cerezos, Bosque de setas y Tierras tejidas. También campamentos abandonados con tienda, hoguera y cofre.", "🔁 Ajustes › Modo de juego: cambia tu personaje entre Normal y Supervivencia cuando quieras. Cada modo guarda su propio progreso (nivel, objetos, oro, misiones, casa); se comparten tu aspecto, compras, cosméticos, títulos y gremio.", "💀 La Muerte permanente solo se elige al crear un personaje nuevo, antes de entrar al juego; después sale bloqueada. Un personaje de Muerte permanente no puede cambiar de modo.", "🎨 El modo daltónico de Ajustes funciona en cualquier mundo y modo.", "🛠 Se arregla que en Supervivencia no se cargaran tus construcciones al volver a una región."], "en": ["⛏ Survival with the normal world's biomes: the same ground, trees, rocks, lakes (lava ones in the fire lands) and cliffs with stairs up to the plateaus.", "🌸 New Survival biomes: Ancient ruins (with pillars, arches and more chests), Ash wastes, Savanna, Taiga, Cherry grove, Mushroom forest and Woven lands. Also abandoned camps with a tent, campfire and chest.", "🔁 Settings › Game mode: switch your character between Normal and Survival whenever you want. Each mode keeps its own progress (level, items, gold, quests, house); your look, purchases, cosmetics, titles and guild are shared.", "💀 Permadeath can only be chosen when creating a new character, before entering the game; afterwards it is locked. A Permadeath character cannot change mode.", "🎨 The colour-blind mode in Settings works in every world and mode.", "🛠 Fixed Survival not loading your buildings when returning to a region."]},
{"v": "7.58", "b": 380, "d": "2026-12-08", "es": ["🎮 Al crear un personaje eliges el modo de juego: Normal (el de siempre), Supervivencia o Muerte permanente.", "⛏ Supervivencia (se abre cuando un personaje tuyo llega a nivel 300): un mundo sin fin creado con una semilla. Tala, pica, pesca, fabrica y construye; cuanto más lejos del inicio, más fuertes los monstruos y mejores las menas. Sin historia ni puntos de atributo: tu fuerza sale del equipo. Hambre, día y noche, cofres, mesa de trabajo y punto de reaparición.", "⚔ Dificultad de Supervivencia: Fácil, Normal, Difícil o Imposible. Solo cambia los monstruos de ese mundo (el mundo normal no se toca). En Difícil e Imposible tus cosas se quedan en una tumba al caer.", "👥 Hasta 4 amigos en tu mundo de Supervivencia (online o local): misma semilla, ven lo que construyes y pueden levantarte si caes.", "💀 Muerte permanente: el mundo normal, pero si mueres pierdes el personaje para siempre. Te quedas como fantasma que solo mira o borras la partida. Los duelos, el coliseo y las pruebas siguen sin matar.", "🎨 Ajustes › Accesibilidad: modo daltónico (protanopía, deuteranopía y tritanopía).", "🌐 Todo traducido a los 7 idiomas, también unos textos del gremio que faltaban."], "en": ["🎮 When you create a character you choose the game mode: Normal (the usual one), Survival or Permadeath.", "⛏ Survival (opens when one of your characters reaches level 300): an endless world made from a seed. Chop, mine, fish, craft and build; the farther from the start, the stronger the monsters and the better the ores. No story and no attribute points: your strength comes from your gear. Hunger, day and night, chests, workbench and respawn point.", "⚔ Survival difficulty: Easy, Normal, Hard or Impossible. It only changes the monsters of that world (the normal world is untouched). On Hard and Impossible your things stay in a grave when you fall.", "👥 Up to 4 friends in your Survival world (online or local): same seed, they see what you build and can pick you up if you fall.", "💀 Permadeath: the normal world, but if you die you lose the character forever. You stay as a ghost who can only watch, or delete the save. Duels, the colosseum and trials still do not kill.", "🎨 Settings › Accessibility: colour-blind mode (protanopia, deuteranopia and tritanopia).", "🌐 Everything translated into the 7 languages, plus some missing guild texts."]},
{"v": "7.57", "b": 379, "d": "2026-12-08", "es": ["🏆 Belleza de la casa: cada mueble, suelo y mejora suma puntos (más si son piezas distintas). Toca la copa de tu casa: premios por nivel (Acogedora, Bonita, Preciosa, Palacio, Leyenda) y oro cada día al entrar.", "🏅 Concurso de casas de la semana: cada semana un tema (muebles, decoración, variedad, granja, suelos o belleza total). Queda entre los tres primeros del barrio y cobra el premio.", "🍷 Los productos de las máquinas (vino, zumo, néctar, hidromiel, conservas, salsa, crema, masa madre) se venden en tu tienda de casa y en la caravana, y el gremio de oficios pide uno cada día si tienes máquinas.", "🌐 Traducidos los textos de los oficios de Lima, Trujillo y México que salían en inglés, y los saludos de los vecinos."], "en": ["🏆 House beauty: every piece of furniture, floor and upgrade adds points (more for different pieces). Tap the cup in your house: level rewards (Cosy, Pretty, Lovely, Palace, Legend) and gold every day when you come in.", "🏅 House contest of the week: a new theme every week (furniture, decoration, variety, farm, floors or total beauty). Finish in the neighbourhood's top three and claim the prize.", "🍷 Machine products (wine, juice, nectar, mead, preserves, sauce, soup, sourdough) sell in your home shop and the caravan, and the crafters guild asks for one every day if you have machines.", "🌐 Translated the Lima, Trujillo and Mexico job texts that showed in English, and the neighbours' greetings."]},
{"v": "7.56", "b": 378, "d": "2026-12-08", "es": ["🛠 Gremio: el botón ✖ para expulsar, 👑 para ceder el jefe y «Dejar gremio» ahora preguntan con una ventana del juego (en la app el aviso del navegador no salía y no hacían nada). Guardar la descripción dos veces ya no da error.", "🗼 Salir de la Torre Infinita por la puerta vuelve a funcionar en la app (pregunta con una ventana del juego).", "💬 En los diálogos, las misiones (! y ?) salen siempre primero.", "⚡ El modo optimizado automático se activa antes si el juego va lento (menos de ~28 imágenes por segundo) y los suelos nuevos de la casa se dibujan de una vez (más fluido)."], "en": ["🛠 Guild: the ✖ kick button, 👑 hand over leadership and «Leave guild» now ask with an in-game window (in the app the browser prompt never showed and they did nothing). Saving the description twice no longer errors.", "🗼 Leaving the Infinite Tower through the door works again in the app (asks with an in-game window).", "💬 In dialogues, quests (! and ?) always come first.", "⚡ Automatic optimized mode turns on sooner when the game lags (under ~28 frames per second) and the new house floors are drawn in one go (smoother)."]},
{"v": "7.55", "b": 377, "d": "2026-12-08", "es": ["🛡 Gremios 2.0: al fundar eliges color del estandarte, emblema (32), color del emblema, descripción y si es abierto o por solicitud. La lista muestra nivel, miembros, poder y un botón «Inspeccionar».", "👑 Rangos: el jefe nombra hasta 2 oficiales ⭐ (pueden expulsar y aceptar solicitudes), cede el puesto y expulsa. Cada miembro muestra su última conexión (en línea, hace 2 h, hace 3 días).", "🗳 Votaciones del gremio de 72 h con hasta 4 opciones. Más miembros con el nivel (de 30 a 60).", "🏰 La sede es ahora una casona de 44×30: gran salón con el estandarte en vuestros colores, trono, sala de trofeos, sala de entrenamiento (muñecos, nivel 5), cofre diario (nivel 3), comedor, biblioteca y 24 huecos para decorar.", "🏡 Catálogo de casas (cartel a la izquierda del jardín): Casa de campo, Casona y Mansión. Cambian paredes y suelo y abren un ala nueva al norte del salón con taller, patio de granja vallado estilo Stardew y, en las grandes, biblioteca, comedor, salón de baile y galería. Quien te visita la ve igual.", "⚙ Máquinas artesanas en el taller del ala: barril (vino, zumo, néctar, hidromiel), tarro (conservas y salsas), prensa de queso y telar.", "🛋 61 muebles y decoraciones nuevos en la Mesa de trabajo (sofás, piano de cola, arpa, reloj de pie, acuario, bañera, cocina, nevera, plantas, lámparas con luz, alfombras, cuadros…) y 12 suelos nuevos; 8 también en Decorar casa. Muebles que se veían iguales (planta y jarrón, secadero y armero, espantapájaros, maniquí y ancla) tienen dibujo propio."], "en": ["🛡 Guilds 2.0: when founding you choose banner colour, emblem (32), emblem colour, description and whether it is open or by request. The list shows level, members, power and an «Inspect» button.", "👑 Ranks: the leader names up to 2 officers ⭐ (they can kick and accept requests), hands over leadership and kicks. Each member shows their last connection (online, 2 h ago, 3 days ago).", "🗳 72-hour guild votes with up to 4 options. More members with level (from 30 to 60).", "🏰 The hall is now a 44×30 manor: great hall with the banner in your colours, throne, trophy room, training room (dummies, level 5), daily chest (level 3), dining room, library and 24 decoration spots.", "🏡 House catalogue (sign on the left of the garden): Country house, Manor and Mansion. They change walls and floor and open a new wing north of the living room with a workshop, a Stardew-style fenced farm patio and, in the big ones, library, dining room, ballroom and gallery. Visitors see it too.", "⚙ Artisan machines in the wing's workshop: keg (wine, juice, nectar, mead), jar (preserves and sauces), cheese press and loom.", "🛋 61 new furniture and decorations at the Workbench (sofas, grand piano, harp, grandfather clock, aquarium, bathtub, stove, fridge, plants, glowing lamps, rugs, paintings…) and 12 new floors; 8 also in Decorate house. Furniture that looked the same (plant and vase, drying rack and weapon rack, scarecrow, mannequin and anchor) now has its own sprite."]},
{"v": "7.54", "b": 376, "d": "2026-12-08", "es": ["🌐 Idiomas: revisadas todas las pantallas en portugués, japonés, turco, francés y alemán; traducidos los últimos textos sueltos (frases en japonés con su explicación, peinados y descripciones).", "Jaya y Skypiea: el pirata de Mock Town, la Boina Blanca y la vecina de Angel Island ya tienen qué decir (antes su diálogo fallaba).", "Crónicas: los capítulos a partir del XII ya muestran su número (antes salía «undefined»)."], "en": ["🌐 Languages: every screen checked in Portuguese, Japanese, Turkish, French and German; the last loose texts are translated (Japanese phrases with their explanation, hairstyles and descriptions).", "Jaya and Skypiea: the Mock Town pirate, the White Beret and the Angel Island resident now have something to say (their dialogue used to fail).", "Chronicles: chapters from XII onwards now show their number (it used to say «undefined»)."]},
{"v": "7.53", "b": 375, "d": "2026-12-08", "es": ["🌐 Idiomas: traducidos cerca de 2.000 textos más que aún salían en inglés (nombres de equipo, herramientas, comidas, trofeos, oficios, accesorios, descripciones de habilidades con números y diálogos).", "🏆 Animación de victoria: al subir de nivel y al derrotar a un jefe tu héroe gira y salta con anillos dorados y chispas.", "🌀 Portales: al entrar en un portal de la Torre o pasar al siguiente tramo, tu héroe gira dentro de un remolino morado antes de cruzar.", "🧭 Primer minuto más limpio: hasta terminar «Despertar» los avisos de eventos (pueblo del día, festivales, clima…) esperan y salen después, y los nombres de los NPC solo se ven de cerca (los que tienen misión, siempre). Se puede cambiar en Opciones › Interfaz.", "Creación de personaje: los nombres de clase largos ya no se cortan en pantallas pequeñas."], "en": ["🌐 Languages: about 2,000 more texts that still showed in English are now translated (gear names, tools, food, trophies, jobs, accessories, skill descriptions with numbers and dialogue).", "🏆 Victory animation: when you level up or defeat a boss, your hero spins and jumps with golden rings and sparks.", "🌀 Portals: when you enter a Tower portal or move on to the next stretch, your hero spins inside a purple vortex before crossing.", "🧭 Cleaner first minute: until you finish «Awakening», event notices (town of the day, festivals, weather…) wait and show up later, and NPC names only show up close (quest givers always). You can change it in Options › Interface.", "Character creation: long class names no longer get cut off on small screens."]},
{"v": "7.52", "b": 374, "d": "2026-12-08", "es": ["🌐 Cinco idiomas nuevos: portugués, japonés, turco, francés y alemán, además de español e inglés. Todo el juego está traducido: menús, misiones, diálogos, historia, tienda y guías.", "Elige el idioma en Opciones (un botón por idioma) o con 🌐 en la pantalla de título. Tu partida no cambia al cambiar de idioma.", "Los rótulos del mapa muestran los acentos de esos idiomas y, en japonés, los kana y kanji; los globos de diálogo se ajustan en japonés."], "en": ["🌐 Five new languages: Portuguese, Japanese, Turkish, French and German, besides Spanish and English. The whole game is translated: menus, quests, dialogue, story, shop and guides.", "Choose the language in Options (one button per language) or with 🌐 on the title screen. Your save does not change when you switch language.", "Map labels show the accents of those languages and, in Japanese, kana and kanji; speech bubbles adjust in Japanese."]},
{"v": "7.51", "b": 373, "d": "2026-12-07", "es": ["Torre de los Portales: el vestíbulo vuelve a ser blanco con sus cuadros y los 13 portales vuelven a estar en él. Las mazmorras tienen 3 caminos + la sala del jefe, son más largas y cada camino esconde un cofre.", "La torre ya no sube de nivel tan rápido: los monstruos de las mazmorras dan un 45 % menos de experiencia y el cofre final, un 65 % menos.", "Más oro en los encargos: tablón del gremio (Kael), encargos de facción y misiones semanales del gremio (×3).", "Bodas: la ceremonia se monta en un sitio despejado del pueblo, aparta a los vecinos y adornos que estaban en medio y no deja pasar a los monstruos.", "Los rankings, gremios y jugadores online ocultan nombres groseros (español e inglés) o polémicos, y no se pueden usar al crear personaje.", "Mundo espiritual: al encender las tres llamas, la flecha amarilla te lleva al portal de salida.", "🩹 Si tienes heridas, contusiones o enfermedades sale un botón junto a la Bitácora con dónde curarte y la flecha hasta Iris.", "Casa: cartel en el jardín para ampliar el terreno (huerto trasero, corral con animales y granja completa). Quien te visita lo ve.", "Escaleras de la casa arregladas: ya no salen dos juntas; los pisos extra se suben desde la planta alta.", "Pantalla de muerte nueva: «Despierta, héroe…» en blanco. Fama: los vecinos recuerdan tus hazañas y te lo dicen al pasar.", "Idioma: la primera vez el juego sale en el idioma del teléfono (español o inglés).", "Aura del Conquistador con su icono pintado."], "en": ["Portal Tower: the lobby is white with its tiles again and all 13 portals are back in it. Dungeons now have 3 paths + the boss room, are longer and every path hides a chest.", "The tower no longer levels you up so fast: dungeon monsters give 45% less experience and the final chest 65% less.", "More gold from orders: guild board (Kael), faction orders and weekly guild missions (×3).", "Weddings: the ceremony is set up in a clear spot of the town, moves aside villagers and decorations in the way and keeps monsters out.", "Rankings, guilds and online players hide rude (Spanish and English) or controversial names, and they can't be used when creating a character.", "Spirit world: after lighting the three flames, the yellow arrow leads you to the exit portal.", "🩹 If you have injuries, bruises or illnesses a button next to the Logbook shows where to heal and points the arrow to Iris.", "House: a sign in the garden expands your land (back garden, animal pen and full farm). Visitors see it too.", "House stairs fixed: no more two staircases together; extra floors are reached from the upper floor.", "New death screen: «Wake up, hero…» in white. Fame: villagers remember your deeds and mention them as you pass.", "Language: the first time, the game uses the phone's language (Spanish or English).", "Conqueror's Aura with its painted icon."]},
{"v": "7.50", "b": 372, "d": "2026-12-07", "es": ["Torre de los Portales renovada: suelo de piedra con alfombra y runas, tablón con el mapa de la torre y un botón 🏛 en ▦ Atajos para ir a cualquier nivel.", "Mazmorras de 3 tramos: cada portal empieza con dos caminos cortos de escenarios distintos (cristal, magma, cripta, hongos, hielo, ruinas o raíces) antes de la sala del jefe. El portal del fondo de cada camino se abre al derrotar a sus enemigos.", "Tres salas nuevas en la torre con todos los modos online y un NPC para cada uno: Torneos y Guerra, Gremios y Encuentros, Oficios y Festejos.", "Iconos pintados redondos para los botones de técnica del arma (uno por tipo de arma: Tajo Cruzado, Estocada Larga, Siega…), posturas y parry.", "Arreglado: el tajo de las armas salía encima del personaje con una segunda arma dibujada; ahora sale delante, en la dirección del golpe.", "Arreglado: la guía «¿Cómo funciona la nube?» del título tenía las líneas montadas unas sobre otras."], "en": ["Portal Tower revamped: stone floor with carpet and runes, a board with the tower map and a 🏛 button in ▦ Shortcuts to go there at any level.", "3-stretch dungeons: every portal starts with two short paths of different scenery (crystal, magma, crypt, mushrooms, ice, ruins or roots) before the boss room. The portal at the end of each path opens when you defeat its enemies.", "Three new tower halls with every online mode and an NPC for each one: Tournaments and War, Guilds and Gatherings, Trades and Feasts.", "Round painted icons for the weapon technique buttons (one per weapon type: Cross Slash, Long Thrust, Reap…), stances and parry.", "Fixed: the weapon slash appeared on top of the character with a second weapon drawn; now it appears in front, in the direction of the hit.", "Fixed: the “How does the cloud work?” guide on the title screen had its lines overlapping."]},
{"v": "7.49", "b": 371, "d": "2026-12-07", "es": ["Iconos nuevos para las 146 habilidades de las 7 clases y sus evoluciones: cada una tiene su propio dibujo con marco dorado, también en los botones del combate.", "Cada bolsa de oro de la tienda (anuncio o «Reclamar») da mucho más: el 60 % del regalo diario.", "Arreglado el botón de esquivar, que se quedaba sin icono al pasar de un tema de color a Ocaso de Albor."], "en": ["New icons for all 146 skills of the 7 classes and their evolutions: each one has its own art with a golden frame, also on the combat buttons.", "Each bag of gold in the shop (ad or «Claim») gives much more: 60% of the daily gift.", "Fixed the dodge button losing its icon when switching from a colour theme to Albor Dusk."]},
{"v":"7.48","b":370,"d":"2026-12-06","es":["Temple del Vínculo ayuda a las transformaciones de menor ataque a resistir contra monstruos y jefes al 60 % de vida o menos. Consulta la reducción de tu forma en Transformaciones."],"en":["Resolve of the Bond helps lower-attack transformations withstand monsters and bosses at 60% HP or below. Check your form’s damage reduction under Transformations."]},
{"v":"7.47","b":369,"d":"2026-12-06","es":["Ocaso de Albor es un estilo nuevo para la interfaz. Elige tu estilo en Ajustes o al crear un héroe.","Las misiones de historia muestran los retratos de sus enemigos y jefes en español e inglés."],"en":["Albor Dusk is a new interface style. Pick your style in Settings or when creating a hero.","Story quests show portraits of their enemies and bosses in Spanish and English."]},
{"v":"7.46","b":368,"d":"2026-12-05","es":["Mira guía la primera habilidad de cada clase y el Brazalete del Transmutador. Oficios del Valle destaca las herramientas y la forja deja listo el acceso al Rey Slime.","La Enciclopedia abre en páginas y carga sus retratos por partes. Se pulieron los textos del inicio, Relaciones, Habilidades, Pases y Tienda."],"en":["Mira guides each class to its first skill and shows the Transmutador’s Core Bracelet. Valley Trades highlights the tools, and forging prepares you to face the Slime King.","The encyclopedia opens in pages and loads portraits in batches. Polished onboarding, Relationships, Skills, Passes and Shop text."]},
{"v":"7.45","b":367,"d":"2026-12-05","es":["La Historia del Vínculo reúne la campaña y sus epílogos. El prólogo, los diálogos y las crónicas aclaran el Sello, los guardianes y a Nihil.","Misiones de historia muestra el siguiente encargo, sus requisitos y la flecha dorada. Se corrigieron textos en español e inglés."],"en":["The Story of the Bond brings the campaign and its epilogues together. The prologue, dialogue and chronicles clarify the Seal, its guardians and Nihil.","Story Quests now shows the next quest, its requirements and the golden arrow. Spanish and English text fixes."]},
{"v":"7.44","b":366,"d":"2026-12-05","es":["El atlas estrena un mar de olas pixeladas, aguas más oscuras en la capa sumergida y un vacío negro para las dimensiones."],"en":["The atlas gains an ocean with pixel waves, darker water for its submerged layer, and a black void for the dimensions."]},
{"v":"7.43","b":365,"d":"2026-12-05","es":["Un atlas interactivo reúne las Tierras del Vínculo, las rutas marítimas, el cielo, las zonas submarinas y las dimensiones.","Arrastra y amplía el atlas para consultar zonas, puntos, niveles y accesos. Los países se consultan desde su propio selector."],"en":["An interactive atlas brings together the Lands of the Bound, sea routes, sky, underwater areas, and dimensions.","Drag and zoom the atlas to see areas, points of interest, levels, and routes. Countries have their own selector."]},
{"v":"7.42","b":364,"d":"2026-12-04","es":["Cinco citas ilustradas con Miku, Teto, Ado, Neru y Nami, con historias propias y un final opcional en primera persona.","Neru se suma a Relación y a la sección Vínculos de la Bitácora."],"en":["Five illustrated dates with Miku, Teto, Ado, Neru and Nami, each with its own story and an optional first-person ending.","Neru joins Relationships and the Bonds logbook."]},
{"v":"7.41","b":363,"d":"2026-12-04","es":["Citas ilustradas a pantalla completa con Lía en Puerto Coral, Nora en la posada, Hugo en la fragua y Maile en Puerto Esmeralda.","Camina de la mano de Lía hasta el atardecer y consigue su bikini negro con aros dorados para el Armario."],"en":["Full-screen illustrated dates with Lía at Coral Port, Nora at the inn, Hugo at the forge, and Maile at Emerald Port.","Walk hand in hand with Lía until sunset and unlock her gold-ringed black bikini for the Wardrobe."]},
{"v":"7.40","b":362,"d":"2026-12-04","es":["La Bitácora amplía su ventana y estrena Vínculos: consulta personajes, confianza y cariño, y activa la flecha dorada si la ruta está disponible.","Los 46 personajes tienen poses nuevas de alegría, sonrojo y beso cariñoso."],"en":["The expanded logbook now has a Bonds tab for characters, trust, affection, and the golden arrow when a route is available.","All 46 characters have new joy, blush, and affectionate-kiss poses."]},
{"v":"7.39","b":361,"d":"2026-12-04","es":["Retratos ilustrados para las opciones de romance, con expresiones de charla, oficio, regalo, sonrojo, alegría y beso.","El beso cariñoso estrena respuestas más tiernas."],"en":["Illustrated romance portraits for greetings, occupations, gifts, blushing, joy and kisses.","The affectionate kiss now has gentler responses."]},
{"v":"7.38","b":360,"d":"2026-12-04","es":["Lía tiene retratos HD en tienda, romance, regalos y besos. El retrato se alinea sobre el borde izquierdo del diálogo."],"en":["Lía has HD portraits for shop dialogue, romance, gifts and kisses. The portrait is aligned above the left edge of the dialogue box."]},
{"v":"7.37","b":359,"d":"2026-12-03","es":["Horno y parrilla grandes, con aparatos completos y distintos en los modos Motor e Ilustrado."],"en":["Full-size ovens and grills with distinct equipment in Engine and Illustrated mode."]},
{"v":"7.36","b":358,"d":"2026-12-04","es":["La cocina tiene dos estilos pixel art. Cambia entre Motor e Ilustrado desde la barra superior.","Arte nuevo para las 100 recetas y los 54 ingredientes y productos, visible al preparar, cocinar, emplatar y consultar el recetario."],"en":["The kitchen now has two pixel-art styles. Switch between Engine and Illustrated in the top bar.","New artwork for all 100 recipes and 54 ingredients and products, visible while prepping, cooking, plating, and browsing recipes."]},
{"v":"7.35","b":357,"d":"2026-12-04","es":["🏷 Arreglado: en Armario › Títulos no se podía elegir ningún título y no salía el título Fundador.","🛷 En los trineos y en Rodolfo tu personaje ahora va sentado: el frente del trineo (o la cabeza del reno) le tapa las piernas, en las cuatro direcciones.","🛒 Tienda: el Pase Dorado y el Pack Fundador ya no se pueden reclamar en esta versión (son de la versión de Google Play); se ven con su precio y puedes tocar cada recompensa para verla en el armario. Lo que ya reclamaste se queda. Se ve tu nivel del Pase 2 y un 🔒 en las recompensas que aún no alcanzas.","💰 La bolsa de oro diaria da mucho más: 1.500 + 80 por nivel (igual que entregar una caravana)."],"en":["🏷 Fixed: in Wardrobe › Titles no title could be selected and the Founder title did not show.","🛷 On the sleighs and on Rodolfo your character now sits: the front of the sleigh (or the reindeer head) covers the legs, in all four directions.","🛒 Shop: the Golden Pass and Founder Pack can no longer be claimed in this version (they belong to the Google Play version); they show their price and you can tap each reward to preview it in the wardrobe. What you already claimed stays. Your Pass 2 level shows, with a 🔒 on rewards you have not reached yet.","💰 The daily bag of gold gives much more: 1,500 + 80 per level (same as delivering a caravan)."]},
{"v":"7.34","b":356,"d":"2026-12-03","es":["Efectos ilustrados y animados para las armas del Pase Dorado y del Pack Fundador.","Tres auras invernales rediseñadas detrás del personaje, con nuevas miniaturas de los efectos."],"en":["Illustrated animated weapon effects for the Golden Pass and Founder Pack.","Three redesigned winter auras behind the character, with new effect thumbnails."]},
{"v":"7.33","b":355,"d":"2026-12-03","es":["Miniaturas de ropa, auras y aspectos corregidas en Pase Dorado · Invierno y Pack Fundador.","Arte de la lámina aplicado al vestuario. Trineo HD redibujado, animado y ajustado al asiento del jugador."],"en":["Fixed clothing, aura and weapon thumbnails in the Golden Winter Pass and Founder Pack.","Illustrated wardrobe textures and a newly animated HD Sleigh with adjusted rider seating."]},
{"v":"7.32","b":354,"d":"2026-12-03","es":["Pase Dorado · Invierno con ropa rediseñada, dos estilos Carmesí y dos navideños, bastones, auras y efectos de arma.","Pack Fundador con atuendo imperial y Espada del Fundador. Trineo HD se suma al Trineo Real Dorado en el nivel 60."],"en":["Golden Winter Pass with redesigned clothes, two Crimson and two Christmas styles, staff skins, auras and weapon effects.","Founder Pack gains imperial regalia and the Founder Sword. The HD Sleigh joins the Royal Golden Sleigh at level 60."]},
{"v":"7.31","b":353,"d":"2026-12-03","es":["🛒 Tienda nueva en Pase › Tienda: el Pase Dorado de Invierno (una fila dorada encima del Pase 2 con 12 recompensas y el Trineo Real Dorado) y el Pack Fundador (efecto de arma Tajo Real, Capa del Fundador, título Fundador y 5.000 de oro).","🎁 En esta versión todo es gratis: pulsa «Gratis» y lo recibes al momento. Debajo sale el precio que tendrá en Google Play.","⚡ Recompensas diarias sin anuncios: PB ×2 durante 30 minutos (2 al día) y una bolsa de oro (3 al día), con «Reclamar»."],"en":["🛒 New shop in Pass › Shop: the Winter Golden Pass (a golden row on top of Pass 2 with 12 rewards and the Royal Golden Sleigh) and the Founder Pack (Royal Slash weapon effect, Founder Cape, Founder title and 5,000 gold).","🎁 In this version everything is free: tap «Free» and you get it right away. Below it you can see the price it will have on Google Play.","⚡ Daily rewards with no ads: PB ×2 for 30 minutes (2 a day) and a bag of gold (3 a day), with «Claim»."]},
{"v":"7.30","b":352,"d":"2026-12-03","es":["❄ Pase de Batalla 2 · Temporada de Invierno: 60 niveles con ropa navideña para todas las partes del cuerpo (Papá Noel, Mamá Noel, elfo y elfa, reno, jerséis, nieve, hada de hielo), el conjunto Carmesí con aureola y alas demoníacas, 6 bailes nuevos y 7 efectos de arma. El Pase 1 sigue: ahora tiene pestañas.","🛷 Recompensas finales del pase 2: el reno de nariz roja y el Trineo Volador, monturas que vuelan y dejan una estela de luces. 5 gestos navideños con efectos (lanzar regalos, nevada, árbol de luces, muérdago, luces de fiesta) que también ven los demás; los bailes navideños llevan nieve, cascabeles o estrellas.","⏳ Los dos pases duran 55 días (hasta el 27 de enero de 2027). Los PB valen para los dos a la vez. Al terminar, las recompensas que faltan se bloquean; lo que ya ganaste se queda.","⚔ Armario › Armas: los aspectos de arma de la Torre de los Portales (se pueden poner y comprar con esencias desde ahí) y los efectos de arma, que valen para cualquier arma, salen al atacar y se ven en línea.","💃 Todos los bailes mueven los brazos con codo: con los brazos arriba las manos salen junto a la cabeza en vez de quedarse en la barbilla."],"en":["❄ Battle Pass 2 · Winter Season: 60 levels with Christmas clothes for every body part (Santa, Mrs. Claus, elves, reindeer, sweaters, snow, ice fairy), the Crimson set with halo and demon wings, 6 new dances and 7 weapon effects. Pass 1 stays: it now has tabs.","🛷 Final rewards of pass 2: the red-nosed reindeer and the Flying Sleigh, flying mounts that leave a trail of lights. 5 Christmas gestures with effects (throw gifts, snowfall, tree of lights, mistletoe, party lights) that others see too; Christmas dances carry snow, bells or stars.","⏳ Both passes last 55 days (until 27 January 2027). PB count for both at once. When they end, missing rewards are locked; what you earned stays.","⚔ Wardrobe › Weapons: Portal Tower weapon looks (equip and buy them with essences there) and weapon effects, which work with any weapon, show when attacking and are seen online.","💃 All dances move the arms with elbows: with arms up the hands show beside the head instead of stopping at the chin."]},
{"v":"7.29","b":351,"d":"2026-12-03","es":["🎨 85 iconos de habilidad nuevos para guerrero, mago, arquero, bardo, invocador y pez: cada habilidad tiene su propio dibujo y ya no hay dos iguales en una clase.","👢 43 prendas que se veían igual que otra tienen ahora sus colores y un detalle propio (botas con peluche, estrellas, cordones o plataforma; pantalones con raya, rodilleras o cinturón).","👑 Corona Volcánica con llamas, Corona de Rosas Azules, Aureola Dorada doble, peineta flamenca y alas de Satori, Shura, Gedatsu, Ohm y Wyper de colores distintos."],"en":["🎨 85 new skill icons for warrior, mage, archer, bard, summoner and fish: each skill has its own drawing and no two are the same within a class.","👢 43 pieces that looked like another now have their own colours and detail (boots with fur, stars, laces or platform; trousers with stripe, knee pads or belt).","👑 Flaming Volcanic Crown, Blue Rose Crown, double Golden Halo, flamenca comb and Satori, Shura, Gedatsu, Ohm and Wyper wings in different colours."]},
{"v":"7.28","b":350,"d":"2026-12-03","es":["👕 Armario nuevo: vista previa grande que puedes girar, pestañas con dibujo (Cabeza, Torso, Piernas, Pies, Espalda, Auras, Cara, Títulos, Bailes y Estilista) y todas las prendas en cuadrícula con su miniatura.","👁 Pruébate cualquier prenda antes de tenerla: las que te faltan salen en gris con 🔒 y «Cómo conseguirlo» te dice de dónde salen. Filtros Todo / Tengo / Me falta y buscador.","💾 Conjuntos: guarda lo que llevas en una percha y póntelo de un toque; el tinte está ahí mismo.","🗡 Asesino: las 21 habilidades tienen iconos nuevos, uno distinto para cada una.","🐞 Arreglado el «Gorro verde» que daba error al dibujarse."],"en":["👕 New wardrobe: big preview you can turn, picture tabs (Head, Torso, Legs, Feet, Back, Auras, Face, Titles, Dances and Stylist) and every piece in a grid with its thumbnail.","👁 Try on any piece before you own it: missing ones are grey with 🔒 and \"How to get it\" tells you where they come from. All / Owned / Missing filters and search.","💾 Outfits: save what you wear on a hanger and put it on with one tap; the dye is right there.","🗡 Assassin: the 21 skills have new icons, a different one for each.","🐞 Fixed the \"Green bucket hat\" that errored when drawn."]},
{"v":"7.27","b":349,"d":"2026-12-03","es":["🪑 Mover muebles: en tu casa toca 🪑 (arriba) o Decorar › «Mover muebles» y arrastra cualquier mueble con el dedo: encimera, olla, alacena, baúl, escritorio, mesa, sillas, barriles, nevera, horno y los de Decorar. Se guarda donde lo dejes.","🍽 Platos en la mano: en el Inventario, «Llevar en la mano». Lo ves en tus manos y los demás también; ⚔ te lo comes o, si hay un jugador pegado a ti, se lo das.","🎁 Online: «Dar a un amigo» manda un plato a cualquier jugador conectado. Y cuando alguien cocina, los demás ven una sartén sobre su cabeza.","⭐ La cocina de casa sube de nivel mucho más rápido (unos 4 a 7 platos por nivel) y muestra la barra de Cocina al terminar. Con la cocina abierta el mapa de detrás no se dibuja: va más fluida."],"en":["🪑 Move furniture: in your house tap 🪑 (top) or Decorate › \"Move furniture\" and drag any furniture with your finger: counter, pot, cupboard, chest, desk, table, chairs, barrels, fridge, oven and the Decorate ones. It stays where you leave it.","🍽 Dishes in hand: in the Inventory, \"Carry in hand\". You see it in your hands and so do others; ⚔ eats it or, if a player is right next to you, gives it to them.","🎁 Online: \"Give to a friend\" sends a dish to any online player. And when someone cooks, the others see a frying pan over their head.","⭐ The home kitchen levels up much faster (about 4 to 7 dishes per level) and shows the Cooking bar when you finish. With the kitchen open the map behind is not drawn: it runs smoother."]},
{"v":"7.26","b":348,"d":"2026-12-03","es":["🍳 Cocina de casa a pantalla entera: en todas tus casas toca la encimera o la olla de la cocina. Arrastras los ingredientes con el dedo, prendes el fuego con la perilla y ves tu mano moviendo la sartén, volteando la carne en la parrilla, removiendo la olla, horneando o cortando en la tabla.","🔥 La comida se puede quemar y, si te descuidas, sale fuego: tápalo con la tapa (o el extintor del horno). Si no llegas, se incendia la cocina y hay que limpiarla frotando el hollín.","📖 100 recetas: 43 nuevas de casa (arroz chaufa, bistec a lo pobre, pollo a la brasa, carapulcra, adobo, tallarines verdes, lasaña, pizza casera, brownie, pie de limón…), casi todas con 4 o 5 ingredientes, y 5 recetas secretas que se descubren en 🧪 Combinar. Las 50 de las hogueras también se hacen en casa.","🥓 Ingredientes nuevos: lomo de res, cerdo, cordero, pavo, pato, chorizo, tocino, ajo, mantequilla, aceite, frijoles, fideos, pimiento, champiñones, crema, harina, chocolate y espinaca.","🧊 Nevera en cada casa: guarda ingredientes sin ocupar la bolsa, lista de compras con lo que te falta (y botón para pedirlo a domicilio) y notas. 📚 La alacena es el libro de cocina: todas las recetas, tus ingredientes y productos y el diario del cocinero.","🛠 Mejoras de la casa: horno (4.000) y cocinas de gas, acero y chef (más zona perfecta, quema más lento, más experiencia, plato extra y rociadores). Recompensas por platos hechos en casa: oro, Pañuelo de cocina, Delantal y recetas secretas.","💳 Caja del súper a pantalla entera (MERCAPLAZA, VERDEMÁS y ahora también la konbini de Japón): arrastra los productos por el lector, pesa la fruta, embolsa (lo frágil arriba) y da el vuelto con monedas y billetes.","Todo explicado en Lupa › Sistemas › 🍳 Cocina de casa y caja del súper."],"en":["🍳 Full-screen home kitchen: in all your houses tap the kitchen counter or pot. Drag ingredients with your finger, light the fire with the knob and watch your hand shake the pan, flip meat on the grill, stir the pot, bake or chop on the board.","🔥 Food can burn and, if you are careless, catch fire: cover it with the lid (or the oven extinguisher). Too slow and the kitchen catches fire and has to be cleaned by scrubbing the soot.","📖 100 recipes: 43 new home ones (chaufa fried rice, steak a lo pobre, rotisserie chicken, carapulcra, adobo, green noodles, lasagna, homemade pizza, brownie, lemon pie…), almost all with 4 or 5 ingredients, and 5 secret recipes discovered in 🧪 Combine. The 50 campfire dishes can be made at home too.","🥓 New ingredients: beef sirloin, pork, lamb, turkey, duck, chorizo, bacon, garlic, butter, oil, beans, noodles, bell pepper, mushrooms, cream, flour, chocolate and spinach.","🧊 Fridge in every house: stores ingredients without using bag space, a shopping list with what you lack (and a button to order it) and notes. 📚 The shelf is the cookbook: every recipe, your ingredients and products and the chef's diary.","🛠 House upgrades: oven (4,000) and gas, steel and chef's kitchens (wider perfect zone, slower burning, more XP, extra dish and sprinklers). Rewards for home-cooked dishes: gold, Kitchen headscarf, Apron and secret recipes.","💳 Full-screen supermarket till (MERCAPLAZA, VERDEMÁS and now also the konbini in Japan): drag items over the scanner, weigh the fruit, bag them (fragile on top) and give change with coins and notes.","Everything is explained in Magnifier › Systems › 🍳 Home kitchen and supermarket till."]},
{"v":"7.25","b":347,"d":"2026-12-03","es":["Menos botones en combate: tus 4 habilidades ahora van en dos páginas de 2. Toca ⟳ para ver las otras dos (en PC, Tab). Los gestos (carita) están en la página 2.","Construir en el mapa se movió a ▦ Atajos (🔨). Mientras construyes, el martillo vuelve a salir para terminar.","Bloquear ahora se ve: tu personaje se cubre con los brazos y aparece una barrera de luz delante.","Hechizos del mago más vistosos: Inferno (círculo de runas y columna de fuego), Nova Helada (pilares de luz y picos de hielo), Lluvia de Meteoros (zona marcada y meteoros con estela) y Escudo Arcano (esfera de runas). El daño no cambia.","Armas legendarias en la tienda del portal (solo el dibujo, 30 ✦): Espada Astral, Báculo del Fénix y Arco Aurora, con brillo.","Arreglo: los botones de atacar, esquivar, gestos y bloquear podían quedarse sin dibujo al volver a la interfaz Clásica."],"en":["Fewer combat buttons: your 4 skills now sit on two pages of 2. Tap ⟳ to see the other two (Tab on PC). Emotes (smiley) are on page 2.","Building on the map moved to ▦ Shortcuts (🔨). While building, the hammer shows up again so you can finish.","Blocking now shows: your character guards with their arms and a light barrier appears in front.","Flashier mage spells: Inferno (rune circle and fire pillar), Frost Nova (light pillars and ice spikes), Meteor Rain (marked area and trailing meteors) and Arcane Shield (rune sphere). Damage is unchanged.","Legendary weapons in the portal shop (art only, 30 ✦): Astral Sword, Phoenix Staff and Aurora Bow, with a glow.","Fix: the attack, dodge, emote and block buttons could lose their icon when switching back to the Classic interface."]},
{"v":"7.24","b":346,"d":"2026-12-03","es":["Animación más viva: al caminar los brazos se balancean más y, de perfil, el cuerpo se inclina un poco en cada paso (en todos los cuerpos, ropas y también en los aldeanos).","A veces sale un poco de polvo al pisar.","Golpes más claros: al recibir daño tu personaje retrocede un poco con un temblor y saltan chispas; los monstruos también retroceden al golpearlos."],"en":["Livelier animation: arms swing more when walking and, from the side, the body leans a little on each step (every body type, outfit and villagers too).","Sometimes a little dust puffs up when you step.","Clearer hits: when you take damage your character recoils with a small shake and sparks; monsters also recoil when you hit them."]},
{"v":"7.23","b":345,"d":"2026-12-03","es":["Pasto más suave: el verde del pasto era muy intenso. Ahora es un verde más natural y cálido en todos los mapas con pasto (Tierras del Vínculo, Perú, México, España, Japón, islas y casas), y también los árboles, arbustos, setos y macizos de flores, para que todo combine. Los personajes y edificios resaltan más."],"en":["Softer grass: the grass green was very intense. It is now a more natural, warmer green on every map with grass (Lands of the Bound, Peru, Mexico, Spain, Japan, islands and houses), and so are trees, bushes, hedges and flower beds, so everything matches. Characters and buildings stand out more."]},
{"v":"7.22","b":344,"d":"2026-12-03","es":["Menos lag en las ventanas: el Inventario, el Mapa, Oficios, Habilidades y Atajos se abren mucho más rápido la primera vez (el Mapa tardaba más de 1 segundo en móviles medianos; ahora, una décima).","Menos lag con familias grandes: con muchos hijos, nietos y bisnietos el juego se congelaba unos segundos al llegar a tu pueblo, porque salían todos a pasear a la vez. Ahora pasean hasta 8 a la vez (5 en modo optimizado), salen de uno en uno y se turnan: cada día sale otro grupo y cada minuto uno vuelve a casa y sale otro. En casa hay hasta 10 a la vez y en la fiesta familiar 12 descendientes con sus parejas."],"en":["Less lag in menus: Inventory, Map, Jobs, Skills and Shortcuts open much faster the first time (the Map took over 1 second on mid-range phones; now a tenth of that).","Less lag with big families: with many children, grandchildren and great-grandchildren the game froze for a few seconds when you reached your town, because they all went out for a walk at once. Now up to 8 walk at a time (5 in optimized mode), they come out one by one and take turns: a different group each day, and every minute one goes home and another comes out. At home up to 10 at a time, and 12 descendants with their partners at the family party."]},
{"v":"7.21","b":343,"d":"2026-12-03","es":["Temas de interfaz: en Opciones › Interfaz elige Clásica, Dofus, Reino Celestial, Fuego Dracónico o Arcano Neón. Cambian barras, botones, iconos, minimapa, joystick y ventanas. Se guarda en tu móvil.","Con el tema Dofus, el inventario se abre como ficha de Características + Inventario: tu personaje grande sobre un pedestal, el equipo a los lados, pestañas por categoría y atributos para repartir con «+». Toca un objeto para usarlo o equiparlo."],"en":["Interface themes: in Options › Interface pick Classic, Dofus, Celestial Realm, Dragon Fire or Arcane Neon. Bars, buttons, icons, minimap, joystick and windows change. Saved on your phone.","With the Dofus theme the inventory opens as a Characteristics + Inventory sheet: your character big on a pedestal, gear on the sides, category tabs and attributes to spend with “+”. Tap an item to use or equip it."]},
{"v":"7.20","b":342,"d":"2026-12-02","es":["Guía de la nube: en el título, «Nube» › «¿Cómo funciona?» (y en la Lupa) explica el código, el límite de 2 dispositivos, cómo liberar dispositivos y qué pasa al llevar tu partida entre la versión APK y la de Play Store.","Arreglado: un aldeano del título decía «¡Hola, undefined!».","Arreglado: el botón «Copiar» (código de cuenta, nube y otros) no copiaba en la app de Android.","Arreglado: en el Top el mismo jugador salía repetido (al reinstalar o jugar como invitado). Ahora cada héroe tiene su propio identificador y las filas repetidas se juntan."],"en":["Cloud guide: on the title screen, “Cloud” › “How does it work?” (and in the Magnifier) explains the code, the 2-device limit, how to free devices and what happens when you move your save between the APK and the Play Store version.","Fixed: a villager on the title screen said “Hi, undefined!”.","Fixed: the “Copy” button (account code, cloud and others) did not copy in the Android app.","Fixed: the same player appeared several times in the Top (after reinstalling or playing as a guest). Each hero now has its own ID and repeated rows are merged."]},
{"v":"7.19","b":341,"d":"2026-12-02","es":["Partida en la nube más segura: un código sirve en 2 dispositivos como máximo (por ejemplo, el APK y la versión de Play Store). Si alguien copia tu código no podrá clonar tu partida. Si cambias de móvil, toca «Nube» › «Liberar dispositivos» en el móvil donde creaste el código."],"en":["Safer cloud saves: a code works on 2 devices at most (for example, the APK and the Play Store version). If someone copies your code they cannot clone your save. If you change phones, tap “Cloud” › “Free devices” on the phone where you created the code."]},
{"v":"7.18","b":340,"d":"2026-12-02","es":["Clima con consecuencias: después de la lluvia quedan charcos que reflejan el cielo y salpican al pisarlos, el barro mojado frena un poco y al salir el sol aparece un arcoíris.","Estaciones visibles: copas naranjas en otoño, árboles en flor en primavera y nieve en las copas en invierno. En invierno los ríos se congelan y se pueden cruzar caminando.","Constelaciones: de noche, en un sitio alto y sin lluvia, pulsa ⚔ para mirar las estrellas. Hay 12 constelaciones (3 por estación) en Bitácora › ✨ Cielo, con el título «Astrónomo».","Caravana de Mirela: cada día de la semana está en un pueblo distinto (de 7:00 a 20:00) con objetos raros que cambian cada semana.","Rastreo: a veces aparecen huellas frescas de un monstruo. Síguelas hasta su guarida y vence al Alfa (título «Rastreador» con 5).","Ecos del mundo: los aldeanos recuerdan lo que hiciste (el niño que llevaste a casa, el mercader, el cofre, los Alfas, las estrellas)."],"en":["Weather with consequences: after rain there are puddles that reflect the sky and splash when stepped on, wet mud slows you a little and a rainbow appears when the sun comes out.","Visible seasons: orange treetops in autumn, blossoming trees in spring and snow on the treetops in winter. In winter rivers freeze and can be crossed on foot.","Constellations: at night, somewhere high and without rain, press ⚔ to stargaze. There are 12 constellations (3 per season) in Journal › ✨ Sky, with the «Astronomer» title.","Mirela's caravan: each weekday she is in a different town (7:00 to 20:00) with rare items that change every week.","Tracking: sometimes fresh monster tracks appear. Follow them to the den and beat the Alpha («Tracker» title with 5).","World echoes: villagers remember what you did (the child you took home, the merchant, the chest, the Alphas, the stars)."]},
{"v":"7.17","b":339,"d":"2026-12-02","es":["El mundo tiene más vida: huellas en la nieve, la arena y el barro (tuyas, de monstruos, aldeanos, cazadores y otros jugadores) que se borran solas.","Bandadas de pájaros que se van volando si te acercas o peleas, y vuelven después. Animalitos que huyen: conejos, ardillas, ranas en el pantano, lagartijas en el desierto y liebres blancas en la nieve.","Peces que saltan del agua con salpicadura: donde saltan pican antes.","Sacude los manzanos, limoneros, naranjos y plataneras con ⚔: animación nueva para todos los cuerpos, ropa y armaduras; caen frutas y el árbol tarda en recargarse.","De noche hay fogatas con viajeros junto a los caminos: siéntate para recuperarte más rápido y escucha un rumor que marca el mapa (cofre escondido, monstruo raro o banco de peces).","Encuentros en el camino: un mercader con el carro roto, un niño perdido que llevar al pueblo o un aventurero herido. Dan oro y regalos y no se repiten seguidos.","Viento visible: hojas que vuelan, pasto que se mece y árboles que se doblan. En tormenta caen ramas (esquívalas o recógelas como leña)."],"en":["The world feels more alive: footprints in snow, sand and mud (yours, monsters', villagers', hunters' and other players') that fade away.","Bird flocks fly off when you get close or fight, and come back later. Little critters run away: rabbits, squirrels, frogs in the swamp, lizards in the desert and white hares in the snow.","Fish jump out of the water with a splash: they bite sooner where they jump.","Shake apple, lemon, orange and banana trees with ⚔: new animation for every body, outfit and armour; fruit falls and the tree takes a while to refill.","At night there are campfires with travellers by the roads: sit down to recover faster and hear a rumour that marks your map (hidden chest, rare monster or fish school).","Road encounters: a merchant with a broken cart, a lost child to take back to town or an injured adventurer. They give gold and gifts and do not repeat back to back.","Visible wind: flying leaves, swaying grass and bending trees. In storms branches fall (dodge them or pick them up as firewood)."]},
{"v":"7.16","b":338,"d":"2026-12-01","es":["Arena nueva en el Desierto de Sahrim y en los desiertos de Perú y México, nieve con volumen en los Picos Helados y agua profunda con reflejos. La orilla tiene espuma y el agua destellos."],"en":["New sand in the Sahrim Desert and the Peru and Mexico deserts, fuller snow on the Frozen Peaks and deep water with reflections. Shores have foam and the water sparkles."]},
{"v":"7.15","b":337,"d":"2026-12-01","es":["Las luciérnagas solo salen al atardecer y de noche."],"en":["Fireflies only come out at dusk and at night."]},
{"v":"7.14","b":336,"d":"2026-12-01","es":["El pasto con matas y luciérnagas llega a todos los mapas con pasto, también a los países y la selva.","Árboles con más relieve y frutales: manzanos, limoneros, naranjos y plataneras dan su fruta al talarlos. Rocas con luz suave y pasto al pie."],"en":["Tufted grass and fireflies now appear on every grassy map, including the countries and the jungle.","Trees with more depth and fruit trees: apple, lemon, orange and banana trees drop their fruit when chopped. Rocks with soft light and grass at their base."]},
{"v":"7.13","b":335,"d":"2026-12-01","es":["El pasto del mundo principal tiene matas de hojas, manchas de tierra y luciérnagas, con los colores de cada zona."],"en":["Grass in the main world now has leafy tufts, dirt patches and fireflies, tinted to each region."]},
{"v":"7.12","b":334,"d":"2026-12-01","es":["Los 92 jefes y enemigos rediseñados ahora caminan y atacan con su propio dibujo: patas que dan pasos, brazos y armas que golpean, alas que se baten, colas que se mecen y miran hacia donde caminan."],"en":["The 92 redesigned bosses and enemies now walk and attack with their own art: stepping legs, striking arms and weapons, flapping wings, swaying tails, and they face where they walk."]},
{"v":"7.11","b":333,"d":"2026-12-01","es":["35 jefes y 57 enemigos estrenan diseño: el Rey Slime, Ignaroth, el Kraken, el Ent Anciano, el Desatado, el Señor del Eclipse, Tifón, los enemigos del cielo, de Ixtal y de la Escalera, y muchos más."],"en":["35 bosses and 57 enemies get new designs: the Slime King, Ignaroth, the Kraken, the Elder Ent, the Unbound, the Eclipse Lord, Typhoon, the sky, Ixtal and Stairway enemies, and many more."]},
{"v":"7.10","b":332,"d":"2026-12-01","es":["El Arquitecto de la Torre, el Monarca del Vacío, la Reina del Vértigo y el Telar Viviente estrenan diseño.","Los rasguños, moretones y la sangre en el labio ya no se borran al recuperar vida ni al morir: se quedan hasta que Iris, en Albor, te cure."],"en":["The Tower Architect, the Void Monarch, the Vertigo Queen and the Living Loom get new designs.","Scratches, bruises and the lip blood no longer vanish when you heal or die: they stay until Iris in Albor treats you."]},
{"v":"7.09","b":331,"d":"2026-12-01","es":["En el multijugador local y en el online ves los círculos mágicos y los efectos de las habilidades de los demás jugadores. El transmutador ya no muestra círculo."],"en":["In local and online multiplayer you see other players' magic circles and skill effects. The Transmutator no longer shows a circle."]},
{"v":"7.08","b":330,"d":"2026-12-01","es":["Las habilidades se ven mejor: círculos mágicos con runas bajo los magos, invocadores, bardos y demás clases al lanzar, rayos con brillo y chispas, tajos en media luna, ondas, explosiones y columnas de luz más detalladas, y proyectiles mágicos con halo. El daño y los tiempos no cambian."],"en":["Skills look better: rune magic circles under mages, summoners, bards and every class when casting, glowing lightning with sparks, crescent slashes, more detailed shockwaves, explosions and light pillars, and haloed magic projectiles. Damage and timings are unchanged."]},
{"v":"7.07","b":329,"d":"2026-12-01","es":["Se quitó el aro de runas que giraba alrededor del héroe con armaduras avanzadas y le tapaba la cara. Las armaduras se ven limpias."],"en":["Removed the rune ring that orbited the hero with advanced armour and covered their face. Armour now looks clean."]},
{"v":"7.06","b":328,"d":"2026-11-30","es":["Céfiro gana entre 30 y 50 % de velocidad. El mural de Mael recupera color, el puente tiene dos reparaciones y el Brazalete tiene pruebas de poses y núcleos decorativos.","La salida familiar deja un cuadro en casa. Usopp ayuda a apagar conductores del Maxim en solitario."],"en":["Zephyr gains 30–50% movement speed. Mael’s mural regains colour, the bridge has two repair options, and the Bracelet has pose trials and decorative cores.","The family outing leaves a picture at home. Usopp helps disable Maxim conductors in solo play."]},
{"v":"7.05","b":327,"d":"2026-11-30","es":["El Brazalete de núcleos del Transmutador tiene un dial circular con vista previa, flechas y confirmación de forma."],"en":["The Transmutator Core Bracelet has a circular dial with a preview, arrows, and form confirmation."]},
{"v":"7.04","b":326,"d":"2026-11-30","es":["Las victorias de Dawn y Grand Line dan experiencia gradual. Combina unas 12 a 17 victorias de historia y revancha para llegar al nivel de la siguiente isla."],"en":["Dawn and Grand Line boss victories grant gradual experience. Earn about 12 to 17 story and rematch wins to reach the next island’s level."]},
{"v":"7.03","b":325,"d":"2026-11-30","es":["La ruta de Dawn y Grand Line entrega experiencia hasta nivel 700. Los jefes conservan golpes peligrosos con equipo avanzado y la tripulación deja el remate al jugador."],"en":["The Dawn and Grand Line route grants experience through level 700. Boss attacks remain dangerous against advanced gear, and the crew leaves the final blows to the player."]},
{"v":"7.02","b":324,"d":"2026-11-29","es":["Misiones de Usopp y Robin, revanchas de Enel y Crocodile, rival adaptativo de Mock Town, conductores cooperativos del Maxim, la campana restaurada y Puerto del Revés."],"en":["Usopp and Robin missions, Enel and Crocodile rematches, the adaptive Mock Town rival, cooperative Maxim conductors, the restored bell and Inside-Out Port."]},
{"v": "7.01", "b": 323, "d": "2026-11-29", "es": ["Cosméticos de Jaya y Skypiea basados en los atuendos de cada jefe. Enel tiene cuatro tambores, bombachos estampados, faja cruzada y tobilleras doradas."], "en": ["Jaya and Skypiea cosmetics based on each boss outfit. Enel has four drums, patterned trousers, a layered sash, and gold anklets."]},
{"v": "7.00", "b": 322, "d": "2026-11-29", "es": ["La Goro Goro desbloquea Amaru desde nivel 680. Sus técnicas reciben un bono temporal contra monstruos. Enel y Amaru tienen conjuntos cosméticos distintos, y los jefes de Skypiea conservan avisos y golpes esquivables."], "en": ["The Rumble-Rumble Fruit unlocks Amaru at level 680. Its techniques gain a temporary damage bonus against monsters. Enel and Amaru have separate cosmetic sets, and Skypiea bosses keep telegraphed, dodgeable attacks."]},
{"v": "6.99", "b": 321, "d": "2026-11-29", "es": ["Enel se transforma en Amaru. Tras la batalla, activa el Rifle Dorado de Luffy junto a la campana de Shandora. Enel final suelta la Goro Goro, con sprite y efectos de sus cuatro técnicas."], "en": ["Enel transforms into Amaru. After the fight, trigger Luffy’s Golden Rifle at Shandora’s bell. Final Enel drops the Rumble-Rumble Fruit, with new art for the fruit and all four techniques."]},
{"v": "6.98", "b": 320, "d": "2026-11-29", "es": ["Jaya y Skypiea: navega con el Merry desde Mock Town al Mar Blanco, disputa ocho encuentros del 680 al 690 y enfrenta a Enel dos veces. Incluye ropa con garantía, bastón eléctrico para cada clase y mejora de tripulación al completar el arco."], "en": ["Jaya and Skypiea: sail the Merry from Mock Town into the White Sea, fight eight encounters from level 680 to 690, and face Enel twice. Includes guaranteed outfit drops, a lightning staff for every class, and a first-clear crew upgrade."]},
{"v": "6.97", "b": 319, "d": "2026-11-29", "es": ["El mapa de Grand Line muestra Isla Drum y Alabasta incluso antes de navegar. Sus puertos se pueden seguir con la flecha dorada."], "en": ["The Grand Line map shows Drum Island and Alabasta before sailing there. Follow their ports with the golden arrow."]},
{"v": "6.96", "b": 318, "d": "2026-11-29", "es": ["Los seis combatientes del Merry estrenan sprites de Alabasta en cuatro direcciones y poses ilustradas para sus técnicas. El armario conserva el daño y la recarga de cada técnica."], "en": ["All six Merry fighters gain four-direction Alabasta sprites and illustrated skill poses. Wardrobe choices keep each technique’s damage and cooldown."]},
{"v": "6.95", "b": 317, "d": "2026-11-29", "es": ["Armario de la tripulación: elige traje habitual, de Alabasta o según la isla. Los trajes conservan las poses de sus técnicas.", "Robin usa efectos ilustrados para sus cuatro técnicas Hana Hana.", "Crocodile añade Desert Spada, Sables y Desert Girasole. La Suna Suna conserva sus cuatro técnicas de ataque y añade una dispersión Logia del 20 % contra golpes físicos elegibles en tierra."], "en": ["Crew wardrobe: choose the usual outfit, Alabasta clothes, or match the island. Combat poses respect these choices.", "Robin has illustrated effects for her four Flower-Flower techniques.", "Crocodile adds Desert Spada, Sables and Desert Girasole. The Sand-Sand Fruit keeps its four attacks and adds a 20% Logia evade chance against eligible physical hits on land."]},
{"v": "6.94", "b": 316, "d": "2026-11-29", "es": ["Seis jefes de Alabasta usan nuevos sprites HD generados a partir de sus diseños originales, con dos pasos y una pose de ataque en las cuatro direcciones."], "en": ["Six Alabasta bosses use new HD sprites generated from their original designs, with alternating steps and a signature attack pose in all four directions."]},
{"v": "6.93", "b": 315, "d": "2026-11-29", "es": ["Robin se puede unir al Going Merry tras completar Alabasta. Tiene diálogos nuevos y cuatro técnicas de Hana Hana.", "Sprites HD de Alabasta con caminatas y ataques en cuatro direcciones; los ataques de la tripulación conservan su ropa del desierto.", "Nuevos cosméticos de Robin y Crocodile con probabilidad base y garantía visible por pieza."], "en": ["Robin can join the Going Merry after Alabasta, with new conversations and four Flower-Flower crew techniques.", "HD Alabasta sprites have four-direction walk and attack frames; the crew keeps its desert outfit during attacks.", "New Robin and Crocodile cosmetics have a visible base chance and guarantee per piece."]},
{"v": "6.92", "b": 314, "d": "2026-11-29", "es": ["Alabasta llega a Grand Line: desembarca en Nanohana a nivel 670 y habla con Vivi.", "Ocho encuentros, seis cinemáticas, equipos y cosméticos de Baroque Works. Crocodile cierra el arco a nivel 680.", "La tripulación conserva su estructura original y recibe atuendos del desierto y una mejora en la primera victoria."], "en": ["Alabasta arrives in Grand Line: land at Nanohana at level 670 and talk to Vivi.", "Eight encounters, six cinematics, Baroque Works gear and cosmetics. Crocodile closes the arc at level 680.", "The crew keeps its original proportions and gains desert outfits and a first-clear bonus."]},
{"v": "6.91", "b": 313, "d": "2026-11-29", "es": ["Sprites y retratos de Drum completos en las cuatro direcciones.", "Los cañones de Wapol cubren dos zonas al entrar en furia. Habla con Dalton para consultar los dos sets de armadura y tus piezas.", "Pídele a Luffy su abrigo de Drum a bordo y equipa el cosmético en Armario. Toda la tripulación tiene nuevas conversaciones en el Merry."], "en": ["Complete Drum sprites and portraits in all four directions.", "Wapol targets two areas with his cannons when enraged. Ask Dalton about both armor sets and your pieces.", "Ask Luffy for his Drum coat aboard the Merry and equip it in the wardrobe. The whole crew has new ship conversations."]},
{"v": "6.90", "b": 312, "d": "2026-11-29", "es": ["Isla Drum abre en Grand Line a nivel 650. Busca a Dalton para salvar a Nami, llegar al castillo y enfrentarte a Wapol.", "Recluta a Chopper tras completar el arco. Sus cuatro formas se usan con las técnicas de tripulación. Luffy tiene un abrigo de Drum y dos técnicas nuevas.", "Consigue armaduras de nivel 650 y 700 y cosméticos de los jefes. La Lupa muestra sus ataques, botín y garantía. Repetir no vuelve a subir el poder de la tripulación."], "en": ["Drum Island opens in Grand Line at level 650. Find Dalton to help Nami, reach the castle and face Wapol.", "Recruit Chopper after the arc. His four forms use crew techniques. Luffy gets a Drum coat and two new moves.", "Earn level-650 and level-700 armour and boss cosmetics. The Magnifier lists attacks, rewards and pity. Replays do not grant another crew bonus."]},
{"v": "6.89", "b": 311, "d": "2026-11-29", "es": ["Little Garden abre su desembarco en Dawn. Dorry inicia la expedición de nivel 700, con seis combates de nivel 705 a 715 y escenas de la tripulación.", "Dorry y Brogy sueltan armas de nivel 700, equipables tras completar el arco. La ropa, las armas y la fruta tienen garantía acumulada. Repetir la expedición no vuelve a aumentar el poder de la tripulación.", "Galdino puede soltar la fruta Doru Doru con cuatro técnicas de cera: proyectil, servicio de velas, muro y Campeón."], "en": ["Little Garden opens its Dawn landing. At level 700, Dorry starts a six-fight expedition with level 705–715 opponents and crew cutscenes.", "Dorry and Brogy drop level-700 weapons, equipable after completing the arc. Clothing, weapons and the fruit have pity counters. Replays do not give another crew power bonus.", "Galdino can drop the Wax-Wax Fruit with Wax Shot, Candle Service, Wax Wall and Candle Champion."]},
{"v": "6.88", "b": 310, "d": "2026-11-29", "es": ["El Coloso del Telar prioriza a los jugadores cazadores cercanos antes de atacar al héroe.", "Los cazadores interceptan los gólems de obsidiana invocados por el Coloso mientras uno mantiene ocupado al jefe."], "en": ["The Loom Colossus prioritizes nearby player hunters before attacking the hero.", "Hunters intercept the Colossus's summoned obsidian golems while one keeps the boss engaged."]},
{"v": "6.87", "b": 309, "d": "2026-11-29", "es": ["Nuevo diseño para el Coloso del Telar, con armadura de obsidiana, un bastidor de bronce e hilos luminosos.", "Los jugadores cazadores ayudan exclusivamente contra el Coloso. Pueden dañarlo y él puede contraatacar. El ranking cuenta solo tu daño.", "Los ataques enemigos con aviso y los proyectiles conservan el origen del golpe para calcular las fracturas."], "en": ["A new look for the Loom Colossus, with obsidian armor, a bronze frame and luminous threads.", "Player hunters only team up with you against the Loom Colossus. They can damage it and it can strike back. Rankings count your damage only.", "Enemy telegraphs and projectiles retain their attack source when checking for fractures."]},
{"v": "6.86", "b": 308, "d": "2026-11-29", "es": ["Las marcas de combate se ven aunque desactives la ropa rasgada. Tienen un 60 % de probabilidad al recibir daño y quedar por debajo del 75 % de vida.", "Una flecha amarilla guía hasta las tres llamas del Mundo Espiritual. Lúmina abre Más Allá, con la Calzada del Alba y el Santuario de la Vigilia.", "El Aura del Conquistador puede chocar con la de Shanks o la de otro jugador con PvP activo. Pulsa Empuja durante tres segundos para ganar el embate."], "en": ["Battle marks are visible independently of torn clothes. A hit leaving you below 75% HP has a 60% chance to leave marks.", "A yellow arrow leads to the three Spirit World flames. Lumina opens the Beyond, with the Dawn Causeway and Vigil Sanctuary.", "Conqueror’s Aura can clash with Shanks or another player with PvP enabled. Tap Push for three seconds to win."]},
{"v": "6.85", "b": 307, "d": "2026-11-29", "es": ["Rasguños, moretones morados y una pequeña marca de sangre en el labio según el porcentaje de vida, dibujados con el motor en todos los cuerpos y sobre la ropa existente. Las marcas nuevas son estéticas.", "Se mantiene la ropa rasgada y su recuperación habitual con la vida. Iris puede limpiar incluso marcas leves por 100 de oro, sin cambiar el estado de la ropa ni curar vida gratis.", "Adrenalina: 30 % al sobrevivir a un golpe con 15 % de vida o menos; +20 % velocidad y +15 % ataque durante 5 s, con 30 s de recarga desde la activación. Las marcas y la activación se sincronizan online y por WiFi local."], "en": ["Native-engine scratches, purple bruises and a small lip blood mark based on HP percentage, on every body and existing garment. The new marks are cosmetic.", "Preserves existing torn clothes and their usual recovery with HP. Iris cleans even light marks for 100 gold without changing clothing damage or healing HP for free.", "Adrenaline: 30% when surviving a hit at 15% HP or less; +20% speed and +15% attack for 5 seconds, with a 30-second cooldown from activation. Marks and activation synchronize online and over local WiFi."]},
{"v": "6.84", "b": 306, "d": "2026-11-29", "es": ["Reemplazados los veinte efectos de Hie Hie, Goro Goro, Suna Suna, Nikyu Nikyu e Ito Ito por animaciones dibujadas con el motor del juego, con doce cuadros por técnica.", "Retirados los cinco atlas de imágenes de esos ataques: el contenido del juego baja unos 8,56 MB y la descarga unos 6,49 MB.", "Se conservan daño, nivel, equipo, despertares, transformaciones, controles y sincronización online/WiFi. Caché de efectos limitada a 64 cuadros."], "en": ["Replaced all twenty Ice-Ice, Rumble-Rumble, Sand-Sand, Paw-Paw and String-String effects with native engine animations, with twelve frames per technique.", "Removed the five attack image sheets: game content is approximately 8.56 MB smaller and the download approximately 6.49 MB smaller.", "Preserves damage, level, equipment, awakenings, transformations, controls and online/WiFi synchronization. Effect cache limited to 64 frames."]},
{"v": "6.83", "b": 305, "d": "2026-11-28", "es": ["Cinco Frutas del Diablo: Hie Hie, Goro Goro, Suna Suna, Nikyu Nikyu e Ito Ito, con cuatro técnicas cada una y veinte animaciones HD de ataque.", "Daño según ataque total, rango por nivel y bono de habilidades: conserva equipo, mejoras, despertares y transformaciones. El Transmutador puede usar las frutas de la barra normal en sus formas.", "Aparecen en tierra firme de Dawn con el permiso existente, aviso y marcador. Inventario, una sola fruta, agua y retirada por Shanks mantienen sus reglas; efectos visibles en online y WiFi local."], "en": ["Five Devil Fruits: Ice-Ice, Rumble-Rumble, Sand-Sand, Paw-Paw and String-String, each with four techniques and twenty HD attack animations.", "Damage uses total attack, level-based rank and skill bonus, retaining equipment, upgrades, awakenings and transformations. Transmutador can use normal-bar fruit skills while transformed.", "Appear on dry Dawn land with the existing permit, alert and marker. Inventory, one-fruit rule, water and Shanks removal retain their rules; effects visible online and over local WiFi."]},
{"v": "6.82", "b": 304, "d": "2026-11-28", "es": ["Lesiones independientes en brazos y piernas: cojera, cabestrillos y arrastre con las dos piernas fracturadas, con las estructuras originales en cuatro direcciones.", "Se guardan y se sincronizan en online y WiFi local. Los golpes fuertes de monstruos o jugadores con PvP activado pueden causar lesiones; no las causan esquivas ni escudos que absorben todo.", "Iris en Albor muestra cada lesión y cobra el tratamiento completo con oro; protegida la compra ante doble toque."], "en": ["Independent arm and leg injuries: limping, slings and dragging with both legs fractured, using original body structures in four directions.", "Saved and synchronized online and over local WiFi. Strong monster or enabled-PvP hits can cause injuries; dodges and fully absorbed hits cannot.", "Iris in Albor lists every injury and charges gold for the complete treatment, with double-tap protection."]},
{"v": "6.81", "b": 303, "d": "2026-11-28", "es": ["Diez auras cosméticas nuevas en Armario: cinco animadas con el motor y cinco con arte HD de fantasía y anime. Se compran una sola vez con oro, se guardan y no cambian estadísticas.", "El catálogo conserva sus once auras anteriores y anima únicamente las tarjetas visibles."], "en": ["Ten new cosmetic wardrobe auras: five native engine animations and five with HD fantasy and anime artwork. Buy once with gold; saved permanently without stat bonuses.", "The catalogue retains its eleven earlier auras and animates visible cards only."]},
{"v": "6.80", "b": 302, "d": "2026-11-28", "es": ["Titán Astral: nueva paleta blanca, roja y negra con ojos verdes, basada en la referencia de Way Big. Conserva el cuerpo original, sus cuatro direcciones y su tamaño gigante.", "Corregidos los iconos de equipo del Transmutador en personaje, inventario, tiendas y catálogo: las armaduras ahora resuelven su variante de clase registrada. Verificadas también sus 37 espadas."], "en": ["Astral Titan: new white, red and black palette with green eyes based on the Way Big reference. Keeps the original body, four directions and giant size.", "Fixed Transmutador equipment icons in character, inventory, shops and catalogue: armour now resolves a registered class variant. All 37 swords also verified."]},
{"v": "6.79", "b": 301, "d": "2026-11-28", "es": ["Corregidos los efectos de Insecto y Forma pequeña que no se dibujaban al pulsar sus técnicas: el dibujador anterior ahora deja pasar las animaciones nuevas.", "El escupitajo utiliza su nuevo proyectil HD. Se comprueba el dibujado real en el lienzo del mapa al tocar los ocho botones y usar los puños."], "en": ["Fixed Insect and Small form effects not drawing when tapping skills: the older renderer now delegates newer animations.", "Spit uses its new HD projectile. Tests verify actual world-canvas drawing from all eight touch buttons and basic punches."]},
{"v": "6.78", "b": 300, "d": "2026-11-28", "es": ["Insecto y Forma pequeña: ocho animaciones HD nuevas para ácido, resina, alas, vuelo, doble puño, pulso, evasión y escudo táctico.", "Efectos orientados con cada ataque, puñetazos básicos con impacto e iconos que coinciden con las técnicas. Las auras se limpian al volver a humano.", "Mejora visual: conserva daño, estadísticas, controles y partidas de la 6.77."], "en": ["Insect and Small form: eight new HD animations for acid, resin, wings, flight, double punch, pulse, evasion and tactical shield.", "Direction-aware attack effects, basic punch impacts and matching skill icons. Auras clear when reverting to human.", "Visual improvement: preserves 6.77 damage, statistics, controls and saves."]},
{"v": "6.77", "b": 299, "d": "2026-11-28", "es": ["Transmutador: Insecto y Forma pequeña en el Brazalete de núcleos, con cuatro direcciones y sprites HD sin fondo.", "Insecto: escupitajo verde, resina pegajosa, ráfaga de alas y vuelo rasante. Forma pequeña: doble puño, pulso eléctrico, paso evasivo y enfoque táctico.", "Ambas formas escalan con nivel, estadísticas y equipo; conservan joystick, ataque sin espada y guardado. Equilibrio PvP revisado."], "en": ["Transmutador: Insect and Small form in the Core Bracelet, with four directions and transparent HD sprites.", "Insect: green spit, sticky resin, wing gust and low flight. Small form: double punch, electric pulse, evasive step and tactical focus.", "Both forms scale with level, stats and equipment, retaining native joystick, unarmed attacks and saves. PvP balance reviewed."]},
{"v": "6.76", "b": 298, "d": "2026-11-28", "es": ["Gear 4 conserva las proporciones de la cabeza y añade ojeras negras de frente y de perfil.", "Nuevas estelas y destellos en las demostraciones, con una lámina pixel art de las cuatro técnicas."], "en": ["Gear 4 preserves native head proportions and adds dark eye markings to front and side views.", "New trails and flashes in the visual demos, plus a pixel-art storyboard of the four techniques."]},
{"v": "6.75", "b": 297, "d": "2026-11-28", "es": ["Gear 3 y Gear 4 en Transformaciones como adelantos bloqueados de la fruta Goma Goma.", "Gear 4: hombros unidos al torso de perfil y demostraciones visuales de sus cuatro técnicas."], "en": ["Locked Gear 3 and Gear 4 previews in Transformations for the Rubber Fruit.", "Gear 4: fixed shoulder alignment in side views and added visual demos for all four techniques."]},
{
 "v": "6.74",
 "b": 296,
 "d": "2026-11-28",
 "es": [
  "Puerto de las Campanas: duelo de la plaza, tripulación de apoyo sin duplicados y arco repetible. La primera victoria aumenta el poder permanente de la tripulación. El terreno se muestra mientras cargan las texturas."
 ],
 "en": [
  "Bellhaven: square duel, crew support without duplicate actors, and a replayable chapter. The first clear increases permanent crew power. Terrain stays visible while textures load."
 ]
},
{
 "v": "6.73",
 "b": 295,
 "d": "2026-11-28",
 "es": [
  "Grand Line: desembarca en Puerto de las Campanas desde el nivel 620. Investiga el banquete con Naira y desafía a Varda y Mástil Gris."
 ],
 "en": [
  "Grand Line: land at Bellhaven from level 620. Investigate the banquet with Naira and challenge Varda and Grey Mast."
 ]
},
{
 "v": "6.72",
 "b": 294,
 "d": "2026-11-27",
 "es": [
  "Despertar Titánico: los puños gigantes se unen al final de los brazos, a la altura de las manos. La cara queda despejada en reposo y al caminar en las cuatro direcciones."
 ],
 "en": [
  "Titanic Awakening: giant fists attach at the ends of the arms, at hand height. The face stays clear while idle and walking in all four directions."
 ]
},
{
 "v": "6.71",
 "b": 293,
 "d": "2026-11-27",
 "es": [
  "Titán Astral, quinta forma del Transmutador en el brazalete. Es un gigante cósmico con Pisotón estelar, Rayo de la corona, Lluvia de estrellas y Supernova."
 ],
 "en": [
  "Astral Titan is the fifth Transmuter form on the bracelet. This cosmic giant uses Star Stomp, Crown Beam, Star Shower, and Supernova."
 ]
},
{
 "v": "6.70",
 "b": 292,
 "d": "2026-11-27",
 "es": [
  "Activar Gráficos HD manualmente desactiva el modo optimizado y guarda tu elección para que el juego no lo reactive por su cuenta."
 ],
 "en": [
  "Manually enabling HD graphics turns off optimized mode and saves your choice so the game does not turn it back on automatically."
 ]
},
{
 "v": "6.69",
 "b": 291,
 "d": "2026-11-27",
 "es": [
  "Prisma es más grande. Los cuatro sprites del Transmutador conservan más detalle en HD y se ven completos en el retrato."
 ],
 "en": [
  "Prism is larger. All four Transmuter sprites retain more detail in HD and have properly framed portraits."
 ]
},
{
 "v": "6.68",
 "b": 290,
 "d": "2026-11-27",
 "es": [
  "Transmutador: sprites nuevos de reposo y caminata en cuatro direcciones para Ascua, Prisma, Céfiro y Coloso."
 ],
 "en": [
  "Transmuter: new idle and four-direction walk sprites for Ascua, Prisma, Céfiro and Coloso."
 ]
},
{"v":"6.67","b":289,"d":"2026-11-28","es":["Arreglado el error rojo «flt is not a function» que salía en el inventario después de tocar los botones del Transmutador."],"en":["Fixed the red “flt is not a function” error in the inventory after tapping the Transmuter buttons."]},
{"v":"6.66","b":288,"d":"2026-11-28","es":["Transmutador: Brazalete de núcleos con selector de cuatro formas desde el nivel 1: Ascua (fuego), Prisma (cristal celeste resistente), Céfiro (velocidad de tormenta) y Coloso (gigante rojo de cuatro brazos que lanza rocas, el más fuerte). Cada forma tiene sus técnicas y su puño, y se hace más fuerte con tu nivel hasta el máximo.","Efectos de fuego, cristal, rayo, rocas y terremoto nuevos en todas las técnicas. Las armaduras dan un extra de defensa y vida en las formas, y el Transmutador puede llevar anillos y amuletos de cualquier clase.","Arreglado: volver a forma humana después de repartir puntos, el botón de transformar en el móvil y «Mostrar mi ropa base» con el atuendo del Transmutador. Duelos PvP reajustados con la clase nueva."],"en":["Transmuter: Core Bracelet with a four-form selector from level 1: Ember (fire), Prism (tough sky-blue crystal), Zephyr (storm speed) and Colossus (red four-armed giant that hurls rocks, the strongest). Each form has its own techniques and punch, and grows stronger with your level up to the maximum.","New fire, crystal, lightning, rock and quake effects on every technique. Armour gives extra defence and life in the forms, and the Transmuter can wear rings and amulets of any class.","Fixed: returning to human form after spending points, the transform button on phones and “Show my base clothes” with the Transmuter outfit. PvP duels rebalanced with the new class."]},
{"v":"6.65","b":287,"d":"2026-11-27","es":["Nueva clase Transmutador con atuendo personalizable y forma de Fuego. Usa puños y cinco técnicas de fuego cuyo daño escala con tu nivel y ataque."],"en":["New Transmuter class with customizable outfit and a Fire form. Use unarmed attacks and five fire techniques that scale with level and attack."]},
{
 "v": "6.64",
 "b": 286,
 "d": "2026-11-27",
 "es": [
  "Reverse Mountain y Cabos Gemelos con el dibujo de la propuesta original: roca rojiza, espuma, corrientes, faros, casa, palmeras y Laboon. Se mantienen tu personaje y el Going Merry originales.",
  "Nuevo mapa marítimo Grand Line, independiente y por ahora vacío: solo mar navegable y regreso a Cabos Gemelos. No se añade la primera isla.",
  "Desembarco en ambos faros, recorrido de ida y vuelta por la montaña y guardado de ubicación y barco entre ambos mares. Las partidas de la 6.63 se recolocan en el nuevo muelle sin perder progreso."
 ],
 "en": [
  "Reverse Mountain and Twin Cape use the original proposal artwork: red rock, foam, currents, lighthouses, cottage, palms and Laboon. Your original character and Going Merry remain.",
  "New independent Grand Line sea map, empty for now: only navigable ocean and a return route to Twin Cape. No first island is added.",
  "Land at either lighthouse, travel both ways through the mountain and save your location and ship across the seas. Version 6.63 saves move to the new pier without losing progress."
 ]
},
{
 "v": "6.63",
 "b": 285,
 "d": "2026-11-27",
 "es": [
  "Reverse Mountain y Cabos Gemelos dentro del mar de Dawn: canales navegables, dos faros, muelle y Crocus, con las texturas y los barcos originales. La zona ocupa una extensión libre al sureste, sin alterar Shells Town ni las demás islas.",
  "Escenas con el Going Merry y los sprites de la tripulación y tu personaje. La promesa de Laboon conserva el progreso anterior y entrega el premio una sola vez, antes de la cinemática.",
  "La primera isla del Grand Line llegará en otro mapa marítimo; la salida continúa cerrada. Se conservan Brasil y todas las actualizaciones anteriores."
 ],
 "en": [
  "Reverse Mountain and Twin Cape in the Dawn Sea: navigable channels, two lighthouses, a pier and Crocus, using the original textures and ships. The area occupies an unused south-eastern extension without changing Shells Town or the other islands.",
  "Scenes use the Going Merry and the original crew and player sprites. Laboon’s promise preserves previous progress and awards its reward once, before the cutscene.",
  "The first Grand Line island will have its own sea map; the exit remains closed. Brazil and all previous updates are preserved."
 ]
},
{
 "v": "6.62",
 "b": 284,
 "d": "2026-11-27",
 "es": [
  "🇧🇷 ¡Brasil! Avión desde Albor, Lima, México o España (2.500 de oro). Río de Janeiro: Copacabana con edificios frente al mar, el calçadão de ondas y la playa llena de sombrillas; el Cristo Redentor en lo alto del Corcovado (la cámara sube para verlo entero); el morro con casas de ladrillo y tanques azules; la Escalera Selarón y los arcos de Lapa; la Lagoa con el hipódromo.",
  "🚡 Teleférico al Pan de Azúcar. 🌈 Cataratas del Iguazú con pasarelas sobre el río, niebla y arcoíris; 🚤 pilota el bote contra la corriente hasta la niebla de la cascada y vuelve. 🧩 Devuelve los azulejos caídos a los escalones de su color en la Selarón.",
  "🌿 Pasto tropical nuevo, más verde y con florecitas. Comida: feijoada, pan de queso, acaí, agua de coco, coxinha y brigadeiro. Todo en Lupa › Ciudades y vida y en el Mapa."
 ],
 "en": [
  "🇧🇷 Brazil! Plane from Albor, Lima, Mexico or Spain (2,500 gold). Rio de Janeiro: Copacabana with seafront buildings, the wave calçadão and a beach full of umbrellas; Christ the Redeemer on top of Corcovado (the camera rises to see it whole); the morro with brick houses and blue tanks; the Selarón Steps and the Lapa arches; the Lagoa with the racecourse.",
  "🚡 Cable car to the Sugarloaf. 🌈 Iguazu Falls with walkways over the river, mist and rainbow; 🚤 pilot the boat against the current to the falls' mist and back. 🧩 Put the fallen tiles back on the steps of their colour at the Selarón.",
  "🌿 New tropical grass, greener and with little flowers. Food: feijoada, cheese bread, açaí, coconut water, coxinha and brigadeiro. All in Magnifier › Cities and life and on the Map."
 ]
},
{
 "v": "6.61",
 "b": 283,
 "d": "2026-11-27",
 "es": [
  "🏮 Mercado nocturno: ya no se compra desde el diálogo. Cinco pilluelos roban farolillos y huyen de ti entre los puestos; si los persigues mucho se cansan. Acorrálalos y atrápalos.",
  "🛷 Trineo sobre el lago helado (ya no es una carrera cuesta abajo): elige carril, ⚔ para correr y empujar, suéltalo en la línea azul y barre el hielo con ⚔ para dejarlo en la diana. 3 trineos que chocan entre sí.",
  "🌠 Con 5 fragmentos estelares, el astrónomo abre una lluvia de estrellas: botan y ruedan al caer; atrapa todas las que puedas. 🛡 En la defensa del pueblo, ⚔ junto al portón lo repara entre golpe y golpe.",
  "💌 Se quitó la cápsula del tiempo: si enterraste oro, se te devuelve con el +50 % al entrar."
 ],
 "en": [
  "🏮 Night market: no more buying from the dialog. Five rascals steal lanterns and run from you between the stalls; if you chase them long they get tired. Corner them and catch them.",
  "🛷 Sled on the frozen lake (no longer a downhill race): pick a lane, ⚔ to run and push, let go at the blue line and sweep the ice with ⚔ to stop it on the target. 3 sleds that knock each other.",
  "🌠 With 5 star fragments, the astronomer opens a meteor shower: the stars bounce and roll when they land; catch as many as you can. 🛡 In the village defence, ⚔ next to the gate repairs it between hits.",
  "💌 The time capsule was removed: if you buried gold, you get it back with the +50% when you log in."
 ]
},
{
 "v": "6.60",
 "b": 282,
 "d": "2026-11-27",
 "es": [
  "🏰 Vael restaurado: tras vencer al Rey Vael, Ilda de Vael te espera al sur de las Ruinas. Cinco obras con troncos, piedra y oro (columnas y estandartes, torres del portón, jardín y fuente, mercado con vecinos y salón del trono) que cambian las ruinas en el mapa.",
  "👑 Al terminar, el Velo devuelve el eco del rey, capítulo nuevo en el Libro, 300.000 de oro y el título «Restaurador de Vael». La revancha con el rey se pide a Ilda.",
  "🌫 Isla Velada: un islote de Altavela que baja con la niebla (3 días de cada 7). La capitana del puerto de Puerto Coral te lleva; toca las 4 runas en el orden del mural para despertar el santuario de los Vientos: oro, Plumas de Alado y el título «Explorador de la niebla»."
 ],
 "en": [
  "🏰 Vael restored: after defeating King Vael, Ilda of Vael waits south of the Ruins. Five works with logs, stone and gold (columns and banners, gate towers, garden and fountain, a market with neighbours and the throne hall) that change the ruins on the map.",
  "👑 When finished, the Veil returns the king's echo, a new chapter in the Book, 300,000 gold and the title \"Restorer of Vael\". Ask Ilda for a rematch with the king.",
  "🌫 Veiled Isle: an Altavela islet that comes down with the fog (3 days out of 7). The Puerto Coral harbour captain takes you there; touch the 4 runes in the order of the mural to awaken the shrine of the Winds: gold, Alado feathers and the title \"Fog explorer\"."
 ]
},
{
 "v": "6.59",
 "b": 281,
 "d": "2026-11-27",
 "es": [
  "🏮 Mercado nocturno en Albor (20:00-2:00): tres puestos con farolillos y ofertas al 60 % que cambian cada noche. 🥚 Búsqueda de huevos: 8 huevos por el valle con radar frío/tibio/caliente.",
  "🏹 Tiro con arco al norte de Albor: dianas a 3 distancias, viento y una mira que va y viene. 🛷 Carrera de trineos en los Picos Helados: pista de nieve contra 3 rivales, hielo que acelera y troncos que saltas con ⚔.",
  "🛡 Defensa del pueblo: 4 oleadas de monstruos van a por el portón sur de Albor. 🌀 Laberinto que cambia en el Bosque Susurrante: los muros se mueven cada 25 s.",
  "🌠 Estrellas fugaces de noche: corre al brillo y coge el Fragmento estelar; el astrónomo de Albor cambia 5 por un deseo. 💌 Cápsula del tiempo: entierra oro y un mensaje, ábrela a los 7 días con +50 % y tu dibujo de aquel día.",
  "Todo sale en el Mapa (🎪 Actividades) y en Lupa › Sistemas."
 ],
 "en": [
  "🏮 Night market in Albor (20:00-2:00): three lantern-lit stalls with 60% offers that change every night. 🥚 Egg hunt: 8 eggs around the valley with a cold/warm/hot radar.",
  "🏹 Archery north of Albor: targets at 3 distances, wind and a sweeping sight. 🛷 Sled race on the Frozen Peaks: snow track against 3 rivals, ice that speeds you up and logs you jump with ⚔.",
  "🛡 Village defence: 4 waves of monsters go for Albor's south gate. 🌀 Shifting maze in the Whispering Forest: the walls move every 25 s.",
  "🌠 Shooting stars at night: run to the glow and take the Star fragment; the Albor astronomer trades 5 for a wish. 💌 Time capsule: bury gold and a message, open it after 7 days with +50% and your drawing from that day.",
  "Everything is on the Map (🎪 Activities) and in Magnifier › Systems."
 ]
},
{
 "v": "6.58",
 "b": 280,
 "d": "2026-11-27",
 "es": [
  "📔 Diario del héroe con dibujo: cada página nueva guarda cómo eras ese día (cuerpo, pelo, armadura y cosméticos) y el libro te dibuja junto a la hazaña.",
  "🔮 Guardia arcana (mago) e 🌲 Instinto del bosque (arquero): desde nivel 200 reciben menos daño de monstruos y jefes (hasta −40 % y −50 % a nivel 700). No cuenta en PvP. Se ve en Personaje.",
  "⚖ PvP: el mago había quedado un poco fuerte en duelo; las 7 clases vuelven a estar igualadas.",
  "Arreglos: el nombre del NPC más cercano ya no se dibuja encima de otro; la Fruta Transparente dice bien dónde aparece."
 ],
 "en": [
  "📔 Hero's diary with drawings: every new page saves how you looked that day (body, hair, armour and cosmetics) and the book draws you next to the deed.",
  "🔮 Arcane guard (mage) and 🌲 Forest instinct (archer): from level 200 they take less damage from monsters and bosses (up to −40% and −50% at level 700). Not in PvP. Shown in Character.",
  "⚖ PvP: the mage had become a bit strong in duels; all 7 classes are even again.",
  "Fixes: the nearest NPC's name no longer draws over another; the Clear Fruit says correctly where it appears."
 ]
},
{
 "v": "6.57",
 "b": 279,
 "d": "2026-11-27",
 "es": [
  "📦 El juego pesa 3,6 MB menos (39,6 → 35,9 MB): las 564 imágenes de sprites, mapas y armas se recomprimieron sin pérdida. Los píxeles son exactamente los mismos; solo carga y se actualiza antes."
 ],
 "en": [
  "📦 The game is 3.6 MB smaller (39.6 → 35.9 MB): the 564 sprite, map and weapon images were recompressed losslessly. The pixels are exactly the same; it just loads and updates faster."
 ]
},
{
 "v": "6.56",
 "b": 278,
 "d": "2026-11-27",
 "es": [
  "⚡ Más fluido en celulares sencillos: España ~17 % más rápida y la Aldea de Albor hasta ~20 % tras visitar ciudades (los NPC de la ciudad que dejas ya no se recorren desde otros mapas). La multitud lejana de las plazas llenas se dibuja sin el detalle HD fino y se libera memoria al cambiar de mapa.",
  "📦 Actualizaciones ~40 % más pequeñas (descarga comprimida, con la normal de respaldo). Se quitó el límite de 40 MB que pronto habría impedido actualizar.",
  "📱 Crear personaje en horizontal: el botón «Comenzar aventura» queda siempre a la vista y «Novedades» ya no tapa el título. Botones al tamaño del dedo en el título, crear personaje, menús y barra superior.",
  "🗂 Pestañas del menú con iconos distintos (🦴 Mascotas, 🏅 Pase) y borde difuminado cuando hay más para deslizar. Mapa: botón para plegar la leyenda. Texto más legible sobre el atardecer de las ventanas.",
  "💬 Los bocadillos de los NPC ya no se tapan entre sí ni con el clima. Postura ya no pisa a Bloquear. Las casillas «+» vacías solo salen si tienes una habilidad por colocar. Consejos de talar, minar y pescar al día (casillas 🪓 ⛏ 🎣). Números enormes en corto (3,07 mil M)."
 ],
 "en": [
  "⚡ Smoother on low-end phones: Spain ~17% faster and Albor Village up to ~20% after visiting cities (NPCs of the city you leave are no longer processed from other maps). Far crowds in busy squares are drawn without fine HD detail and memory is freed when changing maps.",
  "📦 Updates ~40% smaller (compressed download, with the normal one as backup). Removed the 40 MB limit that would soon have blocked updates.",
  "📱 Character creation in landscape: the «Start adventure» button always stays in view and «What's New» no longer covers the title. Finger-sized buttons on the title, character creation, menus and top bar.",
  "🗂 Menu tabs with distinct icons (🦴 Pets, 🏅 Pass) and a faded edge when there are more to swipe. Map: button to fold the legend. Easier to read text over the sunset of the windows.",
  "💬 NPC speech bubbles no longer cover each other or the weather. Stance no longer overlaps Block. Empty «+» slots only show when you have a skill to place. Chopping, mining and fishing tips updated (🪓 ⛏ 🎣 slots). Huge numbers in short form (3.07B)."
 ]
},
{
 "v": "6.55",
 "b": 277,
 "d": "2026-11-27",
 "es": [
  "🎨 Tinte de ropa: en el Armario puedes teñir el cosmético de cada ranura (8 colores, 5.000 de oro). 👔 Perchas: guarda hasta 3 conjuntos y póntelos de un toque.",
  "💃 Desfile de moda los sábados (16:00-20:00) en las plazas: cada semana un color de tema; compites contra 3 modelos por oro y reputación.",
  "Torre Infinita: pisos especiales 💰 tesoro, 🛒 mercader (cambia piedras por una Pluma de Fénix) y ⚠ trampa; y cada 100 pisos sale 🪞 Tu Reflejo, un enemigo con tu mismo aspecto.",
  "🍲 Devuelve la visita a tus vecinos: después de que te visiten, te esperan para cenar junto a la plaza de cualquier ciudad (18:00-21:00).",
  "💀 Al caer, un aviso dice qué te derrotó; Bitácora › Caídas guarda las últimas 10 con un consejo. ⚖ En el inventario se ve cuánto cambia tu ataque, defensa y vida si te pones cada pieza."
 ],
 "en": [
  "🎨 Clothes dye: in the Wardrobe you can dye the cosmetic in each slot (8 colours, 5,000 gold). 👔 Hangers: save up to 3 outfits and wear them with one tap.",
  "💃 Fashion runway on Saturdays (16:00-20:00) in the squares: a colour theme each week; compete against 3 models for gold and reputation.",
  "Infinite Tower: special floors 💰 treasure, 🛒 merchant (trades stones for a Phoenix Feather) and ⚠ trap; and every 100 floors 🪞 Your Reflection appears, an enemy with your own look.",
  "🍲 Return your neighbours' visit: after they visit you, they wait for you for dinner by the square of any city (18:00-21:00).",
  "💀 When you fall, a notice says what defeated you; Logbook › Falls keeps the last 10 with a tip. ⚖ In the inventory you see how much your attack, defence and HP change if you wear each piece."
 ]
},
{
 "v": "6.54",
 "b": 276,
 "d": "2026-11-27",
 "es": [
  "📅 Reto de la semana de la Torre Infinita con top en línea: la sala muestra los 5 mejores de la semana."
 ],
 "en": [
  "📅 Infinite Tower weekly challenge with an online leaderboard: the hall shows the week's top 5."
 ]
},
{
 "v": "6.53",
 "b": 275,
 "d": "2026-11-27",
 "es": [
  "☕ Chocolatada navideña: en los días de Navidad, Doña Rosa reparte chocolate caliente y panetón junto a la plaza de Lima, Lima Norte, Trujillo y Cusco (una vez al día por ciudad). 🍇 Año Nuevo: las doce uvas de la suerte en la plaza de España.",
  "🍳 Concurso de cocina los domingos (10:00-18:00) en cada ciudad: presenta tu mejor plato contra 3 cocineros y gana oro y reputación.",
  "🐾 Tu mascota te ayuda en los oficios: al talar, minar, pescar o recoger a veces trae una unidad más.",
  "📚 Códice de colecciones en la Bitácora: peces, flores y platos; cada página completa da oro y un título.",
  "Prueba nueva que pulsa dos veces todos los premios de los diálogos de los 2.098 personajes para que no se repita el bug de los regalos infinitos: 0 fallos."
 ],
 "en": [
  "☕ Christmas hot chocolate: on Christmas days, Doña Rosa hands out hot chocolate and panettone by the square of Lima, North Lima, Trujillo and Cusco (once a day per city). 🍇 New Year: the twelve lucky grapes in the square of Spain.",
  "🍳 Cooking contest on Sundays (10:00-18:00) in each city: present your best dish against 3 cooks and win gold and reputation.",
  "🐾 Your pet helps in your jobs: chopping, mining, fishing or gathering sometimes brings one more.",
  "📚 Collections Codex in the Logbook: fish, flowers and dishes; each completed page gives gold and a title.",
  "New test that double-taps every dialog reward of all 2,098 characters so the infinite gifts bug can't come back: 0 failures."
 ]
},
{
 "v": "6.52",
 "b": 274,
 "d": "2026-11-27",
 "es": [
  "Avisos más ordenados: los repetidos se juntan («×2»), los «+N objeto» del mismo objeto se suman, se ven 3 a la vez, ya no tapan la barra del jefe y quedan en Bitácora › 📜 Avisos.",
  "Las barras de tu equipo ya no tapan la misión; el regalo diario espera a que termines de luchar. Opciones › Interfaz: HUD compacto y nombres de NPC solo cerca (los de misión siempre se ven).",
  "📍 Marcadores propios en el mapa (hasta 12): toca «Marcar» y luego el mapa; con 🧭 la flecha te lleva.",
  "Torre Infinita: 📣 avisos rápidos para el grupo (¡Ayuda!, ¡Aquí!, ¡A por el jefe!), 🪶 Pluma de Fénix (te levanta una vez por subida si nadie puede reanimarte), 📅 reto de la semana con la misma mecánica en todos los pisos, títulos y marcos por llegar a los pisos 25, 50, 100 y 200, récord del grupo en línea y el bardo reanima el doble de rápido y cura al equipo."
 ],
 "en": [
  "Tidier notices: repeated ones are merged («×2»), «+N item» of the same item add up, 3 are shown at once, they no longer cover the boss bar and they are kept in Logbook › 📜 Notices.",
  "Your team bars no longer cover the quest; the daily gift waits until you finish fighting. Options › Interface: compact HUD and NPC names only when near (quest NPCs always shown).",
  "📍 Your own map markers (up to 12): tap «Mark» and then the map; with 🧭 the arrow takes you there.",
  "Infinite Tower: 📣 quick calls for the group (Help!, Over here!, Go for the boss!), 🪶 Phoenix Feather (gets you up once per climb if nobody can revive you), 📅 weekly challenge with the same mechanic on every floor, titles and frames for reaching floors 25, 50, 100 and 200, online group record, and the bard revives twice as fast and heals the team."
 ]
},
{
 "v": "6.51",
 "b": 273,
 "d": "2026-11-27",
 "es": [
  "Vestuario de la Torre Infinita: 33 prendas cosméticas nuevas en 14 conjuntos (crop top y short de volantes, vestido salvia de mangas abullonadas, blazer de espiga con pañuelo, chaqueta utilitaria oliva, gabardina, blazer de cuadros, top halter con pantalón ancho blanco, suéter de rayas con minifalda vaquera y gorra, conjuntos de girasol, carácter fuerte y afilado, gótico de volantes, perlas, otoño y calabaza). Para todas las estructuras de cuerpo, de hombre y de mujer, en las cuatro direcciones.",
  "Cómo se consiguen: cada 5 pisos superados de la Torre Infinita (en cualquier modo) recibes la siguiente prenda, y los jefes de la torre dan una prenda que te falte (15 %, segura a los 6 jefes). Lupa › Sistemas › 🧥 Vestuario de la Torre muestra lo que tienes y el siguiente premio."
 ],
 "en": [
  "Infinite Tower wardrobe: 33 new cosmetic pieces in 14 sets (crop top and ruffle shorts, sage puff-sleeve dress, herringbone blazer with scarf, olive utility jacket, trench coat, plaid blazer, halter top with white wide-leg trousers, striped sweater with denim mini skirt and cap, sunflower, strong and sharp character, ruffled gothic, pearls, autumn and pumpkin sets). For every body structure, male and female, in all four directions.",
  "How to get them: every 5 floors cleared in the Infinite Tower (any mode) gives you the next piece, and tower bosses drop a piece you are missing (15%, guaranteed by the 6th boss). Magnifier › Systems › 🧥 Tower wardrobe shows what you have and the next reward."
 ]
},
{
 "v": "6.50",
 "b": 272,
 "d": "2026-11-27",
 "es": [
  "Torre Infinita en línea (de 2 a 7 jugadores): si caes y queda otro jugador de tu grupo en el piso, quedas «Derribado» 18 segundos, como en el mundo normal. Tu amigo puede reanimarte con el botón de acción a tu lado. Si nadie llega o te rindes, tu subida termina como antes. Si tu grupo sube de piso mientras estás derribado, te levantas y vas con ellos.",
  "Torre Infinita en equipo de 4 (con jugadores cazadores y cazadores de los portales): si caes y queda un compañero en pie, quedas «Derribado» y el compañero más cercano corre a levantarte. Tú también puedes reanimar a un compañero caído con el botón de acción a su lado. Si el equipo supera el piso mientras estás derribado, te levantas."
 ],
 "en": [
  "Online Infinite Tower (2 to 7 players): if you fall and another player from your group is still on the floor, you are «Downed» for 18 seconds, like in the normal world. Your friend can revive you with the action button next to you. If nobody comes or you give up, your climb ends as before. If your group goes up a floor while you are downed, you get up and go with them.",
  "Infinite Tower team of 4 (with player hunters and portal hunters): if you fall and a teammate is still standing, you are «Downed» and the closest teammate runs to get you up. You can also revive a fallen teammate with the action button next to them. If the team clears the floor while you are downed, you get up."
 ]
},
{
 "v": "6.49",
 "b": 271,
 "d": "2026-11-27",
 "es": [
  "Arreglo grave: los vecinos que te visitan en casa daban regalos infinitos si no cerrabas la ventana y seguías pulsando «Recibir su regalo». Ahora el botón desaparece en cuanto recibes el regalo.",
  "Arreglo general de las conversaciones: al pulsar una opción del menú de un personaje, la lista se actualiza sola, así las recompensas de una sola vez (regalos, títulos, cobros) ya no se pueden repetir. Los botones viejos que quedaban en pantalla ya no hacen nada.",
  "El botón ↩ (última ventana) ya no tapa el texto de la Bitácora: se coloca justo a su derecha."
 ],
 "en": [
  "Major fix: neighbours visiting your home gave infinite gifts if you kept the window open and pressed «Accept the gift» again. Now the button disappears as soon as you get the gift.",
  "General conversation fix: after choosing an option in a character's menu, the list refreshes by itself, so one-time rewards (gifts, titles, payouts) can no longer be repeated. Stale buttons left on screen no longer do anything.",
  "The ↩ button (last window) no longer covers the Logbook text: it now sits right next to it."
 ]
},
{
 "v": "6.48",
 "b": 270,
 "d": "2026-11-27",
 "es": [
  "Arreglo de la fase de los sellos (Rey Vael y jefes del Velo Roto): a mitad de vida el jefe se vuelve inmune hasta que pisas 3 sellos dorados, pero los sellos podían salir dentro de columnas o muros y era imposible romper el escudo. Ahora salen siempre en suelo que se puede pisar, llevan el rótulo «SELLO» con una barra de progreso, el jefe avisa «INMUNE · pisa los sellos 1/3» y, si algo falla, el escudo se rompe solo a los 35 segundos.",
  "Revisión general de errores a nivel 5, 150, 400 y 700 (todas las pestañas, botones de Atajos, la Lupa y todos los mapas): sin errores. Los jugadores cazadores ya no intentan aparecer en lugares que no son mapas jugables."
 ],
 "en": [
  "Seal phase fix (King Vael and Broken Veil bosses): at half HP the boss becomes immune until you stand on 3 golden seals, but seals could appear inside pillars or walls and the shield was impossible to break. Now they always appear on walkable ground, have a “SEAL” label with a progress bar, the boss shows “IMMUNE · stand on the seals 1/3” and, if something goes wrong, the shield breaks on its own after 35 seconds.",
  "General error check at level 5, 150, 400 and 700 (every tab, Shortcut button, the Magnifier and every map): no errors. Player hunters no longer try to appear in places that aren't playable maps."
 ]
},
{
 "v": "6.47",
 "b": 269,
 "d": "2026-11-27",
 "es": [
  "Arreglo: los ataques en área de enemigos y jefes te alcanzaban más lejos de lo que mostraba la zona roja (por encima y por debajo del enemigo, hasta un 40 % más). Ahora solo te golpean si estás dentro de la zona que se ve.",
  "Devorador Carmesí (asedio de la Luna de Sangre): un anillo en el suelo marca siempre dónde están sus pies y hasta dónde llega su golpe, pega un 15 % menos y pisotea algo menos seguido.",
  "Arreglo: los jugadores cazadores dejaban a los jefes con poca vida. Ahora sus golpes a un jefe no le quitan vida de verdad: el jefe está siempre entero para ti.",
  "Torre Infinita: ya no sale el Muñeco de prueba (era inmortal). La torre no da experiencia, oro ni objetos: solo Piedras de Mejora y, desde el piso 30, Piedras de Mejora Superior (los jefes dan varias). Fuera de la torre los enemigos dan lo de siempre."
 ],
 "en": [
  "Fix: enemy and boss area attacks reached farther than the red zone showed (above and below the enemy, up to 40% more). Now they only hit you if you are inside the zone you see.",
  "Crimson Devourer (Blood Moon siege): a ring on the ground always shows where its feet are and how far its hit reaches, it hits 15% less and stomps a bit less often.",
  "Fix: player hunters left bosses at low HP. Their hits on a boss no longer take real HP: the boss is always whole for you.",
  "Infinite Tower: the Training dummy no longer appears (it was immortal). The tower gives no XP, gold or items: only Upgrade Stones and, from floor 30, Superior Upgrade Stones (bosses give several). Outside the tower enemies give the usual rewards."
 ]
},
{
 "v": "6.46",
 "b": 268,
 "d": "2026-11-27",
 "es": [
  "Arreglo de las armas malditas: al quitarte un arma maldita y volver a ponértela perdía su pacto, el progreso para dominarla, y si estaba dominada o purificada (¡50.000 de oro!), y te volvía a ofrecer el pacto. Ahora lo conserva todo.",
  "Revisado: equipar y quitar objetos malditos (anillo, collar, yelmo y armas con cada pacto) y normales, uno o varios a la vez, no baja tus estadísticas para siempre. Al quitarlos vuelven exactamente igual, y dos malditos a la vez suman sus efectos como deben."
 ],
 "en": [
  "Cursed weapon fix: taking off a cursed weapon and putting it back on lost its pact, the progress to dominate it, and whether it was dominated or purified (50,000 gold!), and offered the pact again. Now it keeps everything.",
  "Checked: equipping and removing cursed items (ring, necklace, helm and weapons with each pact) and normal ones, one or several at once, doesn't lower your stats permanently. When removed they go back exactly the same, and two cursed items at once add up their effects as they should."
 ]
},
{
 "v": "6.45",
 "b": 267,
 "d": "2026-11-27",
 "es": [
  "Arreglo grave de la Torre Infinita en equipo: con un jugador cazador de compañero la vida salía «NaN», los enemigos se quedaban a 0 sin morir y se les seguía pegando sin fin (con lag). Ahora los compañeros tienen su vida y su ataque de verdad, los enemigos mueren y se sube de piso con normalidad. Además, si alguna vez aparece un número roto, el juego lo corrige solo.",
  "Jugadores cazadores con instinto de supervivencia: esquivan con dash (más los ágiles), llevan sus propias pociones (las gastan y las recuperan con el tiempo) y, si se quedan sin pociones y con poca vida, huyen y se sientan a recuperarse antes de volver a pelear."
 ],
 "en": [
  "Major fix for the Infinite Tower in a team: with a player hunter as a companion, HP showed “NaN”, enemies stayed at 0 without dying and kept being hit endlessly (with lag). Companions now have their real HP and attack, enemies die and floors go up normally. If a broken number ever appears, the game fixes it on its own.",
  "Player hunters with survival instinct: they dodge with a dash (agile ones more), carry their own potions (they use them and get them back over time) and, when out of potions and low on HP, they run away and sit down to recover before fighting again."
 ]
},
{
 "v": "6.44",
 "b": 266,
 "d": "2026-11-27",
 "es": [
  "Torre Infinita, más fácil de encontrar: en la Torre de los Portales, la plataforma de teletransporte dorada junto a la entrada te lleva a la Sala de la Torre Infinita (portal, top y la guardiana Ilse).",
  "Jugadores cazadores: su perfil es como tu ficha de personaje (equipo, estadísticas reales, atributos y su historia). Van a tu velocidad, usan dash y montura en los mapas abiertos y rodean los obstáculos. Los enemigos, jefes y súper jefes también los atacan: pueden caer y se levantan solos o los levanta otro. Pueden pelear contra jefes, pero nunca los rematan ni se meten si tú los estás peleando (y el jefe se recupera cuando se van).",
  "Jugadores cazadores: así se llaman ahora (para no confundirlos con los cazadores de los portales). Viven su propia aventura, sin tu hilo: mejoran su equipo (+1 a +10), suben oficios, consiguen formas, vencen jefes, suben la Torre Infinita y viajan por todos los países y mapas. Míralo en su perfil (📖 Su historia).",
  "Se transforman en combate con su aura y su destello, y cambian de forma en plena pelea si tienen varias. Tienen diálogos nuevos según dónde están y qué han hecho. No te pueden revivir.",
  "Puedes atacar a un jugador cazador sin pedirle duelo: se defiende (y se transforma). Si gana o pierde, lo recuerda.",
  "Torre Infinita · Equipo de 4: tú y 3 compañeros con IA (cazadores de los portales y jugadores cazadores de tu nivel), con récord de equipo.",
  "Torre Infinita · En línea: con tu grupo, hasta 4 o hasta 7 jugadores, sin top (solo para ver cuánto aguantáis). Los enemigos que vence uno desaparecen para todos y subís juntos."
 ],
 "en": [
  "Infinite Tower, easier to find: in the Portal Tower, the golden teleporter pad by the entrance takes you to the Infinite Tower Hall (portal, leaderboard and the warden Ilse).",
  "Player hunters: their profile looks like your character sheet (gear, real stats, attributes and their story). They move at your speed, use dash and mounts on open maps and walk around obstacles. Enemies, bosses and super bosses attack them too: they can fall and get up on their own or another one helps them. They can fight bosses but never finish them or join if you are fighting them (and the boss recovers when they leave).",
  "Player hunters: that's their name now (so they aren't confused with the portal hunters). They live their own adventure, without your thread: they upgrade gear (+1 to +10), raise jobs, get forms, defeat bosses, climb the Infinite Tower and travel across every country and map. See it in their profile (📖 Their story).",
  "They transform in combat with their aura and flash, and switch forms mid-fight if they have several. They have new dialogue depending on where they are and what they've done. They can't revive you.",
  "You can attack a player hunter without asking for a duel: they fight back (and transform). Win or lose, they remember it.",
  "Infinite Tower · Team of 4: you and 3 AI companions (portal hunters and player hunters of your level), with a team record.",
  "Infinite Tower · Online: with your group, up to 4 or up to 7 players, no leaderboard (just to see how long you last). Enemies one of you defeats vanish for everyone and you climb together."
 ]
},
{
 "v": "6.43",
 "b": 265,
 "d": "2026-11-27",
 "es": [
  "Torre Infinita: en la Torre de los Portales, el portal dorado del centro. Salas sin fin: cada piso los enemigos suben 5 niveles y entran 5 o más, y cada 10 pisos hay un jefe. Salen todos los enemigos del juego y los jefes de zona, continente, cueva y portal (sin súper jefes ni jefes de la historia), más 6 enemigos y 2 jefes nuevos propios de la torre, con mecánicas por piso (rápidos, acorazados, furiosos, enjambre, élite, oscuridad, se regeneran o explotan). Pueden pasar del nivel 700: es una prueba de resistencia con top en línea.",
  "Si caes en la torre no mueres como siempre: la subida termina, vuelves a la entrada y tu mejor piso queda en el top. Puedes volver a empezar en el último múltiplo de 10 que superaste.",
  "Cazadores por todo el mundo: en cada mapa abierto y en las ciudades hay 8-18 cazadores con nombre propio (Zack, Luna, Vale99…) que van y vienen por el mapa: farmean, viajan, talan, pican, pescan, saludan, charlan entre ellos, descansan y suben de nivel solos; no te ayudan ni comparten experiencia, y no te roban los monstruos ni tu zona de farmeo. Habla con ellos para ver su perfil o desafiarlos a un duelo.",
  "Hay algo menos de gente por las calles de España y muy poco menos en Perú."
 ],
 "en": [
  "Infinite Tower: in the Portal Tower, the golden portal in the middle. Endless rooms: each floor enemies gain 5 levels and 5 or more come in, and every 10 floors there is a boss. Every enemy in the game and the zone, continent, cave and portal bosses show up (no super bosses or story bosses), plus 6 enemies and 2 bosses of the tower’s own, with mechanics per floor (fast, armored, furious, swarm, elite, darkness, regenerating or exploding). They can go past level 700: it is an endurance test with an online leaderboard.",
  "If you fall in the tower you don’t die as usual: the climb ends, you go back to the entrance and your best floor goes on the leaderboard. You can restart at the last multiple of 10 you cleared.",
  "Hunters around the world: every open map and city has 8-18 hunters with their own names (Zack, Luna, Vale99…) who come and go across the map: they farm, travel, chop, mine, fish, wave, chat with each other, rest and level up on their own; they don’t help you or share XP, and they don’t steal your monsters or your farming zone. Talk to them to see their profile or challenge them to a duel.",
  "Slightly fewer people on the streets of Spain and a little fewer in Peru."
 ]
},
{
 "v": "6.42",
 "b": 264,
 "d": "2026-11-26",
 "es": [
  "Auras de transformación: cada forma y cada fusión tiene su aura animada detrás del personaje, solo mientras estás transformado. Despertar Dorado: llamas de luz en punta con el centro blanco y rayos. Alado Caído: aura angelical con alas de luz celeste. Fantasma: niebla de luna con fantasmitas. También Lobo, Vampiro, Dragón (y 2.0), Eco sin Pintar, Hielo (y Cristal 2.0), Engranaje 2, Tejedor Primordial, Dragón de Hielo, Boceto de Fuego y Ángel de Niebla.",
  "Al transformarte sale un destello propio de cada forma que desaparece en menos de medio segundo.",
  "Engranaje 2: al transformarte te agachas un momento (mano en la rodilla y el puño en el suelo) echando vapor.",
  "🌀 Transformaciones › «Aura: sí / no» para apagar el aura si no te gusta (también la dejan de ver los demás en el online)."
 ],
 "en": [
  "Transformation auras: every form and fusion has its own animated aura behind the character, only while transformed. Golden Awakening: spiky flames of light with a white core and lightning. Fallen Winged: an angelic aura with wings of sky-blue light. Ghost: moonlit mist with little ghosts. Also Wolf, Vampire, Dragon (and 2.0), Unpainted Echo, Ice (and Crystal 2.0), Gear 2, Primordial Weaver, Ice Dragon, Fire Sketch and Mist Angel.",
  "When you transform, each form shows its own flash that fades in under half a second.",
  "Gear 2: when you transform you crouch for a moment (hand on the knee and fist on the ground) letting off steam.",
  "🌀 Transformations › «Aura: on / off» to turn the aura off if you don’t like it (other players online stop seeing it too)."
 ]
},
{
 "v": "6.41",
 "b": 263,
 "d": "2026-11-26",
 "es": [
  "Oro equilibrado: la carrera de relevos, la carrera de dragones, los casos del Tren Misterio, el duelo de cocina y las esculturas de arena se podían repetir sin límite pagando 80.000-600.000 cada vez. Ahora pagan entero las 3 primeras veces de cada día, el 40 % de la 4.ª a la 6.ª y el 15 % después (avisa cuando baja).",
  "Revisados los trabajos (100-2.000 por ronda) y los minijuegos de los pueblos: pagan en línea con el resto del juego.",
  "Árbol genealógico: los nietos y bisnietos cuyo padre o madre ya pasó al Memorial volvían a no salir; ahora salen. El Memorial guarda los 100 antepasados más recientes y los más antiguos se borran del todo, para que la partida no crezca (toda la familia ocupa unos 10-16 KB)."
 ],
 "en": [
  "Balanced gold: the relay race, dragon race, Mystery Train cases, cooking duel and sand sculptures could be repeated endlessly paying 80,000-600,000 each time. They now pay in full the first 3 times each day, 40% from the 4th to the 6th and 15% after that (with a notice).",
  "Jobs (100-2,000 per round) and town minigames checked: they pay in line with the rest of the game.",
  "Family tree: grandchildren and great-grandchildren whose parent had moved to the Memorial didn’t show; now they do. The Memorial keeps the 100 most recent ancestors and older ones are deleted for good, so the save doesn’t grow (the whole family takes about 10-16 KB)."
 ]
},
{
 "v": "6.40",
 "b": 262,
 "d": "2026-11-26",
 "es": [
  "Arreglo grave: «Cambiar pigmentos» de Tinta (Tierras sin Pintar) pagaba otra vez cada vez que pulsabas sin cerrar la conversación (oro infinito). Lo mismo en entregar paquetes del cartero, el regalo de la fiesta y los loquitos de las ciudades, el misterio de detective, la leyenda y la última campana del Velo: ahora solo pagan una vez.",
  "Arreglo: el duelo de rivales dejaba la pantalla parada con un error rojo. Además tu pareja y tus hijos que te seguían se duplicaban en la arena: ahora vuelven a casa durante el duelo.",
  "Camposanto: solo las 12 tumbas más recientes de tu familia tienen cuerpo y datos; las generaciones antiguas pasan al Memorial del monumento («Rendir tributo») con su nombre, generación y años, para que no se sature.",
  "En línea, el cementerio se comparte: los demás ven tus 3 últimos fallecidos y tú ves los suyos en hasta 4 tumbas de tu Camposanto, con el nombre de su familia."
 ],
 "en": [
  "Serious fix: Tinta’s «Trade pigments» (Unpainted Lands) paid again every time you tapped without closing the conversation (infinite gold). Same for the postman’s parcels, the city festival gift and calmed nutters, the detective mystery, the legend and the Veil’s last bell: they now pay only once.",
  "Fix: the rival duel froze the screen with a red error. Your partner and children following you also duplicated in the arena: they now go home during the duel.",
  "Graveyard: only your family’s 12 most recent graves have a body and details; older generations move to the monument’s Memorial («Pay tribute») with their name, generation and years, so it doesn’t fill up.",
  "Online, the graveyard is shared: others see your 3 latest departed and you see theirs in up to 4 graves of your Graveyard, with their family’s name."
 ]
},
{
 "v": "6.39",
 "b": 261,
 "d": "2026-11-26",
 "es": [
  "En el Camposanto del Alba ves a tu familiar enterrado delante de su lápida: su cuerpo tumbado bajo la tierra, con su aspecto (con canas si se fue mayor) y tus flores alrededor.",
  "Al acercarte ves sobre la tumba su nombre, el día en que nació, el día en que murió y cuánto lleva fallecido. Descansa con los ojos cerrados.",
  "Acércate a su tumba y elige «Dejar unas palabras» (5 frases o las tuyas): tu personaje las dice y quedan escritas sobre la tumba.",
  "Tu pareja, la madre o el padre de ese hijo, tiene frases nuevas: duelo los primeros días, luto después y recuerdos con el tiempo. En «Relación ♥» sale «Hablar de <nombre>» (un recuerdo cada vez) e «Ir juntos a su tumba» con la flecha dorada."
 ],
 "en": [
  "In the Dawn Graveyard you see your relative buried in front of their headstone: their body lying under the earth, with their look (with grey hair if they left old) and your flowers around.",
  "When you get close you see their name, the day they were born, the day they died and how long ago above the grave. They rest with their eyes closed.",
  "Walk up to their grave and choose «Leave a few words» (5 phrases or your own): your character says them and they stay written above the grave.",
  "Your partner, that child’s mother or father, has new lines: grief in the first days, mourning afterwards and memories over time. «Relationship ♥» shows «Talk about <name>» (a memory each time) and «Go to their grave together» with the golden arrow."
 ]
},
{
 "v": "6.38",
 "b": 260,
 "d": "2026-11-26",
 "es": [
  "Mapa › Tierras del Vínculo: nueva categoría «Camposanto del Alba» con la entrada y la tumba de cada familiar fallecido († nombre y edad). Tócala y la flecha dorada te lleva.",
  "Cuando fallece un hijo o un nieto, la flecha dorada apunta sola a su tumba (al sur de Albor, cruzando la vía del tren).",
  "Árbol genealógico: botón «🕯 Ir al Camposanto»."
 ],
 "en": [
  "Map › Lands of the Bound: new «Dawn Graveyard» category with the entrance and the grave of each relative who passed away († name and age). Tap it and the golden arrow leads you there.",
  "When a child or grandchild passes away, the golden arrow points to their grave by itself (south of Albor, across the railway).",
  "Family tree: «🕯 Go to the Graveyard» button."
 ]
},
{
 "v": "6.37",
 "b": 259,
 "d": "2026-11-26",
 "es": [
  "El maná se recupera más rápido: 1,45 % por segundo en combate (antes 1,2 %) y 4 % fuera de combate (antes 3 %). Con el coste nuevo de la 6.36, la barra baja al empezar la pelea y luego se mantiene.",
  "No hace falta subir Inteligencia para lanzar más habilidades: el coste y la recuperación van en % de tu maná máximo."
 ],
 "en": [
  "Mana regenerates faster: 1.45% per second in combat (was 1.2%) and 4% out of combat (was 3%). With the 6.36 cost, the bar drops at the start of a fight and then holds.",
  "You don’t need Intelligence to cast more skills: cost and regen are a % of your max mana."
 ]
},
{
 "v": "6.36",
 "b": 258,
 "d": "2026-11-26",
 "es": [
  "El maná importa: cada habilidad de tu clase cuesta lo de siempre o un % de tu maná máximo según su recarga (9 s ≈ 3 %, 30 s ≈ 11 %, 60 s ≈ 22 %). Antes el mago, el bardo y el invocador tenían maná casi infinito. Lanzarlas todas en cuanto salen gasta algo más de lo que recuperas en combate: hay que elegir.",
  "La barra pone en gris las habilidades que no te alcanzan y la ficha de cada una dice su coste real.",
  "Arquero: Espíritu del Bosque cura un 25 % (antes 20 %), se recarga en 24 s y da +20 % de defensa durante 8 s. Mago: Escudo Arcano absorbe un 30 % (antes 25 %) y Armadura de Escarcha da +30 % de defensa durante 25 s."
 ],
 "en": [
  "Mana matters: each class skill costs its usual amount or a % of your max mana based on its cooldown (9 s ≈ 3%, 30 s ≈ 11%, 60 s ≈ 22%). Before, mages, bards and summoners had almost infinite mana. Casting them all as soon as they are ready costs a bit more than you regain in combat: you have to choose.",
  "The bar greys out skills you can’t afford and each skill’s card shows its real cost.",
  "Archer: Forest Spirit heals 25% (was 20%), recharges in 24 s and gives +20% defence for 8 s. Mage: Arcane Shield absorbs 30% (was 25%) and Frost Armour gives +30% defence for 25 s."
 ]
},
{
 "v": "6.35",
 "b": 257,
 "d": "2026-11-26",
 "es": [
  "Los enemigos de tu nivel ya hacen daño de verdad: monstruos ×1,6, jefes ×1,8 y súper jefes ×2,2 contra ti (no contra tus aliados ni en PvP). Sube poco a poco de nivel 15 a 60, así que el principio no cambia. Los jefes del Mar de Dawn ya tenían su reto y no suben más. Usa tus habilidades de cura, escudo y defensa, pociones y esquiva.",
  "Calidad de armaduras: cada armadura que consigues (botín, Herrería, tienda, misión) puede salir Mala (12 %, −5 %), Normal (77 %), Buena (10 %, +8 %) o Excelente (1 %, +15 %) en defensa y vida. Se ve en el inventario con un puntito de color y en su detalle, te avisa al conseguirla y se conserva al equiparla. Las que ya tenías son Normales.",
  "Revisadas todas las habilidades activas de las 7 clases: todas se lanzan y hacen lo que dicen."
 ],
 "en": [
  "Enemies of your level now really hurt: monsters ×1.6, bosses ×1.8 and super bosses ×2.2 against you (not against allies or in PvP). It ramps up from level 15 to 60, so the start doesn’t change. Dawn Sea bosses already had their challenge and don’t go higher. Use your heal, shield and defence skills, potions and dodging.",
  "Armour quality: every armour you get (loot, Forge, shop, quest) can be Poor (12%, −5%), Normal (77%), Good (10%, +8%) or Excellent (1%, +15%) in defence and HP. It shows in the bag with a coloured dot and in its details, you get a notice, and it’s kept when equipped. The ones you already had are Normal.",
  "All active skills of the 7 classes checked: they all cast and do what they say."
 ]
},
{
 "v": "6.34",
 "b": 256,
 "d": "2026-11-26",
 "es": [
  "▦ Atajos › ☠ Objetos malditos (nuevo): cómo funcionan (la maldición solo cuenta mientras llevas el objeto puesto; se quita como cualquier equipo y puedes llevar los 3 a la vez), cómo salen (fantasmas, Niebla maldita y jefes: 2 %, jefes 8 %), cuántos tienes, cuáles llevas puestos y el arma maldita de tu clase con su pacto, cómo dominarla o purificarla.",
  "El aviso «¡Un objeto maldito!» dice dónde mirarlo, y está también en Lupa › Sistemas.",
  "Huerto: al tocar un bancal vacío eliges qué plantar. Cada semilla dice el nivel de Agricultura que pide (🔒 si te falta), cuánto tarda y si es de temporada.",
  "Arreglo: «Dónde conseguir» de Coralita, Nacarita, Piedra del Mar y sus troncos daba error; ahora dice en qué islas del Mar de Dawn están."
 ],
 "en": [
  "▦ Shortcuts › ☠ Cursed items (new): how they work (the curse only counts while you wear the item; take it off like any gear and you can wear all 3), how they drop (ghosts, Cursed Fog and bosses: 2%, bosses 8%), how many you have, which you wear, and your class’s cursed weapon with its pact and how to dominate or purify it.",
  "The «A cursed item!» notice says where to look, and it’s also in Magnifier › Systems.",
  "Garden: tapping an empty plot lets you choose what to plant. Each seed shows the Farming level it needs (🔒 if you lack it), how long it takes and whether it is in season.",
  "Fix: «Where to get» for Coralite, Nacrite, Seastone and their logs gave an error; it now says which Dawn Sea islands they are on."
 ]
},
{
 "v": "6.33",
 "b": 255,
 "d": "2026-11-26",
 "es": [
  "▦ Atajos › ¿Qué hago ahora? más claro. ⚔ Para subir de nivel: barra de experiencia, cuánto te falta, cuántos monstruos de tu nivel son, cuáles y dónde están, con ➜ Llévame (flecha dorada).",
  "🛡 Tu armadura (nuevo): por ranura, la mejor que puedes forjar en la Herrería para tu nivel y clase, si ya la llevas, sus materiales (tienes / pide) y el oro, con flecha a la Herrería y al sitio del material que falta.",
  "⚒ Tala, Minería y Pesca: tope 130 y hasta 160 con las 3 maestrías, el árbol, veta o pez de tu nivel y el siguiente, qué herramienta te falta, los árboles, vetas y peces del Mar de Dawn (tier 23-25) con la herramienta que piden, y consejos."
 ],
 "en": [
  "▦ Shortcuts › What do I do now? is clearer. ⚔ To level up: experience bar, how much you need, how many monsters of your level that is, which ones and where, with ➜ Take me (golden arrow).",
  "🛡 Your armour (new): per slot, the best you can forge at the Forge for your level and class, whether you already wear it, its materials (have / need) and gold, with an arrow to the Forge and to where the missing material is.",
  "⚒ Woodcutting, Mining and Fishing: cap 130 and up to 160 with the 3 masteries, your level’s tree, vein or fish and the next, which tool you lack, the Dawn Sea trees, veins and fish (tier 23-25) with the tool they need, and tips."
 ]
},
{
 "v": "6.32",
 "b": 254,
 "d": "2026-11-26",
 "es": [
  "Conjunto de la Bruja Carmesí en el Taller de Morwenna (Albor), por piezas: Sombrero Carmesí con Gafas, Top Doble de Hombro Caído (polera negra de cuello alto, blusa gris, collar con colgante y el hombro al aire), Falda de Capas Rasgada, Botas Altas de Cordones y Capa Rasgada Carmesí.",
  "Cada pieza va a su ranura del Armario (Cabeza, Torso, Piernas, Pies y Espalda), se ajusta a todas las estructuras de hombre y mujer y se ve en las cuatro direcciones. El sombrero deja ver tu peinado por debajo del ala."
 ],
 "en": [
  "Crimson Witch outfit at Morwenna’s Workshop (Albor), sold by pieces: Crimson Hat with Goggles, Off-Shoulder Double Top (black turtleneck, grey blouse, pendant necklace and a bare shoulder), Tattered Layered Skirt, Laced Thigh-High Boots and Tattered Crimson Cape.",
  "Each piece goes to its Wardrobe slot (Head, Torso, Legs, Feet and Back), fits every male and female body type and shows in all four directions. The hat lets your hairstyle show under the brim."
 ]
},
{
 "v": "6.31",
 "b": 253,
 "d": "2026-11-26",
 "es": [
  "Día, tarde y noche en todo el Mar de Dawn, con la hora del reloj de arriba: amanecer rosado, tarde dorada y noche azul con las ventanas encendidas y faroles en el barco.",
  "El mapa del Mar de Dawn ya cabe entero y se ven todas las islas; con + se arrastra con el dedo.",
  "Pesca en la popa del Going Merry con Luffy y Usopp: 6 lances, pulsa ⚔ cuando pique el corcho. Peces de Dawn, botas viejas… y a veces un Rey Marino bebé.",
  "Historias de Usopp: ¿verdad o mentira? Acierta y gana oro.",
  "Banquete de la tripulación: al terminar cada arco (y una vez al día) todos bailan en el comedor y Sanji sirve carne (bono de 20 min).",
  "Mapas de Nami: recorre todos los lugares de cada isla y Nami la dibuja (oro por isla y premio grande al completar el mar).",
  "Den Den Mushi: el caracol teléfono del Merry suena y te llaman Garp, Makino, Zeff, Johnny, Gaimon, Kaya o Smoker con encargos.",
  "Romance con Nami, con sus propias frases y todo el sistema de pareja: coquetear, regalos, abrazo, beso, paseo de la mano, pareja, boda e hijos que mezclan tu pelo con el naranja de Nami.",
  "Todo en el menú del barco y en Lupa › Crossovers › Vida a bordo del Merry."
 ],
 "en": [
  "Day, afternoon and night across the whole Dawn Sea, following the clock at the top: pink dawn, golden afternoon and blue night with lit windows and ship lanterns.",
  "The Dawn Sea map now fits entirely and shows every island; with + you can drag it with your finger.",
  "Fishing off the Going Merry’s stern with Luffy and Usopp: 6 casts, press ⚔ when the float bites. Dawn fish, old boots… and sometimes a baby Sea King.",
  "Usopp’s stories: true or lie? Guess right and win gold.",
  "Crew feast: after clearing each arc (and once a day) everyone dances in the dining room and Sanji serves meat (20-min bonus).",
  "Nami’s maps: visit every place on each island and Nami draws it (gold per island and a big prize for completing the sea).",
  "Den Den Mushi: the Merry’s snail phone rings and Garp, Makino, Zeff, Johnny, Gaimon, Kaya or Smoker call with tasks.",
  "Romance with Nami, with her own lines and the whole couple system: flirting, gifts, hug, kiss, hand-in-hand walk, partner, wedding and children who mix your hair with Nami’s orange.",
  "All in the ship menu and Lupa › Crossovers › Life aboard the Merry."
 ]
},
{
 "v": "6.30",
 "b": 252,
 "d": "2026-11-26",
 "es": [
  "Casa de Dadan nueva en el Monte Colubo (Villa Foosha), igual que en el anime: casa larga de madera con tejas rojas, torre de vigía, tendedero y escaleras. No se puede entrar. Fuera están Dadan, Luffy, Ace y Sabo niños con los sprites de Sergio y su retrato en los diálogos.",
  "Primera historia del Mar de Dawn (antes de Shanks): «Recuerdo de los hermanos». Cinemática de Garp, sigue a Ace hasta el Gray Terminal, conoce a Sabo, pelea con Porchemy, caza el Jabalí Gigante del Colubo, salva el Gray Terminal de Bluejam y la cinemática de las copas de sake. Luffy, Ace y Sabo niños pelean contigo. Se repite hablando con Dadan.",
  "Ropa de los tres hermanos (14 prendas sueltas, para todos los cuerpos): sombrero de paja en la cabeza o colgado a la espalda, camiseta «56», ropa de Ace con su saco y la de Sabo con chistera, abrigo y tubo. La primera vez caen 3 prendas seguras; al repetir, 20 % por prenda y segura a las 8.",
  "Isla nueva: Aldea Shimotsuki con el Dojo Isshin. Koshiro, alumnos con gi entrenando, Zoro niño y Kuina (con retrato). Entrenamiento, duelo con Zoro niño y duelo con Kuina (con la escena de la promesa).",
  "Isla nueva: Cuartel General de la Marina, con su fortaleza y los dos arcos. Se entra al vestíbulo y Garp acepta un duelo de puños (nivel 700). En los costados, zonas restringidas con marines de élite de nivel 690-700.",
  "Todo explicado en Lupa › Crossovers."
 ],
 "en": [
  "New Dadan’s house on Mount Colubo (Foosha Village), just like the anime: a long wooden house with red tiles, a lookout tower, a clothesline and ladders. You can’t go in. Outside are Dadan and young Luffy, Ace and Sabo with Sergio’s sprites and their portraits in dialogue.",
  "First Dawn Sea story (before Shanks): “Memory of the brothers”. Garp cutscene, follow Ace to the Gray Terminal, meet Sabo, fight Porchemy, hunt the Giant Colubo Boar, save the Gray Terminal from Bluejam and the sake cups cutscene. Young Luffy, Ace and Sabo fight alongside you. Replay it by talking to Dadan.",
  "The three brothers’ clothes (14 separate pieces, for every body): straw hat on the head or hanging on the back, the “56” tank top, Ace’s clothes with his sack and Sabo’s with top hat, coat and pipe. The first time 3 pieces are guaranteed; on replays, 20% per piece and guaranteed by the 8th.",
  "New island: Shimotsuki Village with the Isshin Dojo. Koshiro, students in gi training, young Zoro and Kuina (with portraits). Training, a duel with young Zoro and a duel with Kuina (with the promise scene).",
  "New island: Navy Headquarters, with its fortress and the two arches. Go into the hall where Garp accepts a fist duel (level 700). On the sides, restricted zones with level 690-700 elite marines.",
  "Everything is explained in Lupa › Crossovers."
 ]
},
{
 "v": "6.29",
 "b": 251,
 "d": "2026-11-26",
 "es": [
  "Mapas del tesoro de Buggy: los barcos piratas, los Reyes Marinos, los buscados de Johnny y Yosaku y los buques de guerra sueltan trozos. Nami los lee, la flecha te lleva a una isla, buscas la ✗ roja y cavas con la espada (6 toques) para abrir el cofre.",
  "La Marina te persigue más fuerte: con recompensa de peligro 3 o más puede salir un buque de guerra de un vicealmirante (mucha vida, andanadas de 3 proyectiles). Hundirlo da mucho oro y dispara tu recompensa.",
  "Asaltos semanales (pídeselos a Johnny o Yosaku): la venganza de Buggy en Orange Town (cuchillos voladores Bara Bara), la flota de Don Krieg junto al Baratie y Hatchan, Kuroobi y Chew a la vez en Conomi. Cambian cada semana; la primera victoria da 400.000 de oro, 2 trozos de mapa y un material raro.",
  "Todo explicado en Lupa › Crossovers › Tesoros, buques y asaltos."
 ],
 "en": [
  "Buggy’s treasure maps: pirate ships, Sea Kings, Johnny and Yosaku’s wanted pirates and warships drop pieces. Nami reads them, the arrow takes you to an island, you find the red ✗ and dig with the sword (6 taps) to open the chest.",
  "The Navy hunts you harder: with a bounty of danger 3 or more, a vice admiral’s warship may appear (lots of HP, 3-shot volleys). Sinking it gives lots of gold and sends your bounty soaring.",
  "Weekly raids (ask Johnny or Yosaku): Buggy’s revenge in Orange Town (Chop-Chop flying knives), Don Krieg’s fleet by the Baratie, and Hatchan, Kuroobi and Chew at once in Conomi. They change every week; the first win gives 400,000 gold, 2 map pieces and a rare material.",
  "Everything is explained in Lupa › Crossovers › Treasures, warships and raids."
 ]
},
{
 "v": "6.28",
 "b": 250,
 "d": "2026-11-26",
 "es": [
  "Alvida, revancha (muelle de Loguetown): ahora con la fruta Sube Sube; cuando brilla, los golpes resbalan, y tras embestir se marea. Premio: Espejo Sube Sube.",
  "Nezumi vuelve al huerto de Nojiko con sus marines (Conomi, tras Arlong).",
  "Johnny y Yosaku: 3 encargos de cazarrecompensas al día; la flecha te lleva al pirata buscado.",
  "La Montaña del Revés (tras Loguetown, al noreste del mar): sube con el Merry, calma a Laboon a cañonazos y recibe el Log Pose.",
  "La Isla del Barco de Guerra: escolta la balsa de Apis hundiendo 3 barcos de la Marina y conoce al dragón milenario."
 ],
 "en": [
  "Alvida rematch (Loguetown pier): now with the Slip-Slip Fruit; when she shines, hits slip off, and after charging she gets dizzy. Reward: Slip-Slip Mirror.",
  "Nezumi returns to Nojiko’s grove with his marines (Conomi, after Arlong).",
  "Johnny and Yosaku: 3 bounty hunting jobs a day; the arrow takes you to the wanted pirate.",
  "Reverse Mountain (after Loguetown, north-east of the sea): climb it with the Merry, calm Laboon with cannon fire and get the Log Pose.",
  "Warship Island: escort Apis’s raft by sinking 3 Navy ships and meet the thousand-year dragon."
 ]
},
{
 "v": "6.27",
 "b": 249,
 "d": "2026-11-26",
 "es": [
  "Misiones de la tripulación (pídeselas hablando con ellos): Luffy «El sombrero de paja», Zoro «La promesa de Kuina», Usopp «Una carta para Kaya», Sanji «El sueño del All Blue» y Nami «Los mandarinos de Bell-mère». La flecha dorada te lleva a cada isla.",
  "Ataques combinados: al completar las misiones de Luffy, Zoro, Usopp y Sanji, el botón 🤝 (o la tecla C) lanza un gran golpe en área con ese tripulante cuando la barra está llena. La de Nami hace que el Merry navegue un 10 % más rápido y que las tormentas esquivadas paguen el doble.",
  "Sanji ya tiene su cartel de recompensa, y Baratie, Arlong Park y Loguetown suben las recompensas de la tripulación.",
  "Periódico: una gaviota mensajera lo trae una vez al día en el Mar de Dawn (Lupa › Crossovers › Periódico)."
 ],
 "en": [
  "Crew quests (ask them by talking to them): Luffy “The straw hat”, Zoro “Kuina’s promise”, Usopp “A letter for Kaya”, Sanji “The All Blue dream” and Nami “Bell-mère’s tangerine trees”. The golden arrow takes you to each island.",
  "Combined attacks: completing Luffy’s, Zoro’s, Usopp’s and Sanji’s quests lets the 🤝 button (or the C key) launch a big area hit with that crewmate when the bar is full. Nami’s makes the Merry sail 10 % faster and dodged storms pay double.",
  "Sanji now has his bounty poster, and the Baratie, Arlong Park and Loguetown raise the crew’s bounties.",
  "Newspaper: a News Coo brings it once a day in the Dawn Sea (Lupa › Crossovers › Newspaper)."
 ]
},
{
 "v": "6.26",
 "b": 248,
 "d": "2026-11-26",
 "es": [
  "Batallas en el mar: al timón del Going Merry, el botón de la espada dispara los cañones. Hunde barcos piratas (restos de la flota de Krieg) y el barco de la Marina que te persigue (tu recompensa sube).",
  "Reyes Marinos: Tiburón, Martillo y Kraken salen del agua, se sumergen y vuelven. Sueltan Carne de Rey Marino para el Festín del Rey Marino de Sanji.",
  "Sus ataques marcan el agua en rojo: aparta el barco. El Merry tiene 100 de vida; Usopp lo repara y al atracar queda como nuevo. La cámara sigue al enemigo y unas flechas marcan los que no se ven.",
  "Tormentas: Nami avisa hacia dónde girar. Dentro llueve, el viento te arrastra y caen rayos. Si la esquivas: oro y viento a favor."
 ],
 "en": [
  "Sea battles: at the Going Merry’s helm, the sword button fires the cannons. Sink pirate ships (Krieg’s fleet remnants) and the Navy ship chasing you (your bounty rises).",
  "Sea Kings: Shark, Hammerhead and Kraken rise from the water, dive and come back. They drop Sea King meat for Sanji’s Sea King Feast.",
  "Their attacks mark the water in red: move the ship. The Merry has 100 HP; Usopp repairs it and docking makes it as good as new. The camera follows the enemy and arrows mark those off screen.",
  "Storms: Nami tells you which way to turn. Inside it rains, the wind drags you and lightning strikes. Dodge it: gold and a tailwind."
 ]
},
{
 "v": "6.25",
 "b": 247,
 "d": "2026-11-26",
 "es": [
  "Bajo cubierta del Going Merry: navegando, habla con la tripulación y elige «Bajar a la cocina y el comedor». Cocina, comedor con la mesa verde y el mástil, y salita con bodega. Toda tu tripulación está abajo y la escalera te devuelve al timón.",
  "Cocinar con Sanji: recoge 3 ingredientes por la cocina y pulsa ⚔ en el fogón cuando la llama esté en la zona verde. Carne (ataque), risotto (defensa) o postre de mandarina (velocidad) durante 20 min, y la tripulación pega más fuerte.",
  "Entrenamientos en la salita: puntería con Usopp, cortes con Zoro y esquivar a Sanji (30 s, oro y un bono de 10 min).",
  "Lupa › Crossovers: páginas nuevas del Going Merry y del poder y duelos de la tripulación."
 ],
 "en": [
  "Going Merry below deck: while sailing, talk to the crew and choose “Go below to the galley and dining room”. Galley, dining room with the green table and the mast, and a lounge with the hold. Your whole crew is below and the ladder takes you back to the helm.",
  "Cook with Sanji: pick up 3 ingredients around the galley and press ⚔ at the stove when the flame is in the green zone. Meat (attack), risotto (defense) or tangerine dessert (speed) for 20 min, and the crew hits harder.",
  "Training in the lounge: aim with Usopp, cuts with Zoro and dodging Sanji (30 s, gold and a 10 min bonus).",
  "Lupa › Crossovers: new pages for the Going Merry and for crew power and duels."
 ]
},
{
 "v": "6.24",
 "b": 246,
 "d": "2026-11-25",
 "es": [
  "Aura del Conquistador: a los enemigos muy débiles que tumba ahora les sale «¡KO!» en vez de un número gigante (como 1.810.944.828) que parecía daño real. El efecto no cambia."
 ],
 "en": [
  "Conqueror's Aura: very weak enemies it knocks out now show “KO!” instead of a huge number (like 1,810,944,828) that looked like real damage. The effect is unchanged."
 ]
},
{
 "v": "6.23",
 "b": 245,
 "d": "2026-11-25",
 "es": [
  "12 estructuras de cuerpo nuevas. Hombre: Titán, Juvenil, Galán, Compacto y Larguirucho. Mujer: Alta, Guerrera, Chibi, Señorial, Llenita, Cintura y Avispa (las dos últimas con cintura marcada).",
  "Forma de ojos a elegir aparte, con cualquier cuerpo: Chibi, Héroe, Afilados, Amables, Pestañas o Grandes (o la de tu estructura).",
  "Toda la ropa, armaduras, cosméticos, peinados, armas, transformaciones, la clase Pez, nadar y los bailes se adaptan a las estructuras nuevas.",
  "Arreglo: los sombreros altos ya no se salen por arriba en la estructura Atlética."
 ],
 "en": [
  "12 new body builds. Male: Titan, Youthful, Dashing, Stocky and Lanky. Female: Tall, Warrior, Chibi, Graceful, Plump, Waisted and Hourglass (the last two with a defined waist).",
  "Choose your eye shape separately, with any body: Chibi, Hero, Sharp, Gentle, Lashes or Big (or your build's own).",
  "All clothes, armor, cosmetics, hairstyles, weapons, transformations, the Fish class, swimming and dances fit the new builds.",
  "Fix: tall hats no longer stick out of the top on the Athletic build."
 ]
},
{
 "v": "6.22",
 "b": 244,
 "d": "2026-11-25",
 "es": [
  "Partida en la nube con un código corto: en el título toca «Nube» (o en Opciones › Partida, «Subir a la nube») y recibes un código de 8 letras, como K7QF-92MX.",
  "En otro móvil: título › «Nube», escribe el código y «Bajar de la nube». Vuelven todos tus héroes, sin copiar textos largos.",
  "Con código, la copia se actualiza sola cada 10 minutos de juego. Necesita internet; funciona en la app."
 ],
 "en": [
  "Cloud save with a short code: on the title screen tap “Cloud” (or Options › Game, “Upload to cloud”) and you get an 8-letter code, like K7QF-92MX.",
  "On another phone: title › “Cloud”, type the code and “Download from cloud”. All your heroes come back, no long text to copy.",
  "Once you have a code, the backup updates itself every 10 minutes of play. Needs internet; works in the app."
 ]
},
{
 "v": "6.21",
 "b": 243,
 "d": "2026-11-25",
 "es": [
  "Se nota el poder al subir: contra monstruos y jefes de nivel más bajo que tú haces +1,5 % de daño por nivel de ventaja (hasta +75 %) y recibes −1 % por nivel (hasta −50 %). A nivel 500 con 60 niveles de ventaja: 6 golpes en vez de 17. A tu nivel o contra más fuertes no cambia; el PvP tampoco.",
  "Ritmo de nivel alto: los monstruos normales desde nivel 450 tienen menos vida y algo menos de ataque (a nivel 500: unos 13 golpes en vez de 20, y aguantas 16 en vez de 12). Los jefes no cambian.",
  "Inicio más limpio: hasta terminar «Despertar» ya no salen encima el sello de viaje, la prosperidad del pueblo, el pueblo del día ni «Historia nueva»; aparecen después, de uno en uno.",
  "Arreglo: en una partida nueva salía abajo una barra roja de error (gearTiers)."
 ],
 "en": [
  "You feel your power as you level: against monsters and bosses below your level you deal +1.5 % damage per level of advantage (up to +75 %) and take −1 % per level (up to −50 %). At level 500 with a 60-level lead: 6 hits instead of 17. At your level or against stronger foes nothing changes; PvP neither.",
  "High-level pace: normal monsters from level 450 have less HP and slightly less attack (at level 500: about 13 hits instead of 20, and you survive 16 instead of 12). Bosses are unchanged.",
  "Cleaner start: until you finish “Awakening”, the travel stamp, town prosperity, town of the day and “New story” no longer pile on top; they show up afterwards, one at a time.",
  "Fix: a red error bar (gearTiers) showed at the bottom in a new game."
 ]
},
{
 "v": "6.20",
 "b": 242,
 "d": "2026-11-25",
 "es": [
  "La tripulación se hace más fuerte al completar cada arco del Mar de Dawn y al vencer por primera vez a cada jefe de la historia. Antes solo contaban los jefes hasta Villa Syrup; ahora también Baratie, Arlong Park y Loguetown. Repetir un arco no la sube.",
  "Cada arco completado da +15 % de poder y cada jefe vencido +2 % (todo: +126 %): más vida, defensa y daño en sus técnicas.",
  "Nueva opción al hablar con Luffy, Zoro, Usopp o Sanji: «Desafiar» para un duelo con su poder actual, con su caminata, sus ataques y sus técnicas de siempre. Nadie muere, no da XP ni botín y da oro la primera vez que ganas a cada poder nuevo. Nami no pelea.",
  "«Poder de la tripulación» al hablarles: arcos completados, batallas y el poder de cada uno."
 ],
 "en": [
  "The crew grows stronger when you complete each Dawn Sea arc and the first time you beat each story boss. Before, only the bosses up to Syrup Village counted; now Baratie, Arlong Park and Loguetown do too. Replaying an arc does not raise it.",
  "Each completed arc gives +15 % power and each boss beaten +2 % (everything: +126 %): more HP, defense and technique damage.",
  "New option when talking to Luffy, Zoro, Usopp or Sanji: “Challenge” for a duel at their current power, with their usual walk, attacks and techniques. Nobody dies, it gives no XP or loot, and it pays gold the first time you beat each new power level. Nami doesn’t fight.",
  "“Crew power” when talking to them: completed arcs, battles and each member’s power."
 ]
},
{
 "v": "6.19",
 "b": 241,
 "d": "2026-11-25",
 "es": [
  "Frutas del Diablo y transformaciones juntas: transformado y con fruta, la barra lleva 2 técnicas de la forma y 2 de la fruta (antes la forma tapaba las 4 casillas y la fruta no se podía usar).",
  "Botón de la fruta junto a la barra: cambia qué 2 técnicas de la fruta llevas sin salir de la forma.",
  "Se suman: el daño de la fruta sale de tu ataque total, así que la transformación también la hace más fuerte."
 ],
 "en": [
  "Devil Fruits and transformations together: transformed and with a fruit, the bar holds 2 form techniques and 2 fruit techniques (before, the form took all 4 slots and the fruit could not be used).",
  "Fruit button next to the bar: changes which 2 fruit techniques you carry without leaving the form.",
  "They stack: fruit damage comes from your total attack, so the transformation makes it stronger too."
 ]
},
{
 "v": "6.18",
 "b": 239,
 "d": "2026-11-25",
 "es": [
  "Smoker es ahora el jefe más fuerte de su nivel (612). Al bajar al 66 % y al 33 % se vuelve humo 10 s: tus golpes lo atraviesan y suelta anillos de humo.",
  "Botín de Smoker con pity: Chaqueta, Vaquero y Botas del Cazador Blanco (25 %, seguras a las 12), adaptadas a los 10 cuerpos.",
  "Jitte de Piedra Marina (12 %, seguro a las 10): el arma más fuerte por ahora, para todas las clases. Barrido con humo y, cada cuarto golpe, una estocada que inmoviliza.",
  "Fruta Humo Humo (1 % de Smoker, segura a las 80; también aparece suelta por Dawn): Puño Blanco, Serpientes Blancas, Lanzador Blanco, Impulso Blanco (las piernas se vuelven humo) y Cuerpo de Humo (logia 10 s). Todo crece con tu nivel y tu ataque, y se combina con transformaciones.",
  "Humo nuevo, como en el anime: nubes infladas con luz, sombra y rizos en la fruta, el Jitte y Smoker.",
  "Técnicas de Luffy redibujadas: brazos de goma con brillo, puños con nudillos, palmas abiertas en la Bazuca y el pie en el Hacha.",
  "PvP reequilibrado: todas las clases quedan igualadas."
 ],
 "en": [
  "Smoker is now the strongest boss of his level (612). At 66% and 33% he turns into smoke for 10 s: your hits pass through him and he releases smoke rings.",
  "Smoker loot with pity: White Hunter’s Jacket, Jeans and Boots (25%, guaranteed by 12), fitted to all 10 bodies.",
  "Seastone Jitte (12%, guaranteed by 10): the strongest weapon so far, for every class. A smoky sweep and, every fourth hit, a thrust that pins enemies.",
  "Smoke-Smoke Fruit (1% from Smoker, guaranteed by 80; it also appears around Dawn): White Blow, White Snake, White Launcher, White Jet (your legs turn to smoke) and Smoke Body (10 s Logia). Everything grows with your level and attack, and stacks with transformations.",
  "New anime-style smoke: puffy clouds with light, shadow and curls on the fruit, the Jitte and Smoker.",
  "Luffy’s techniques redrawn: shiny rubber arms, fists with knuckles, open palms on the Bazooka and the foot on the Axe.",
  "PvP rebalanced: every class is evened out."
 ]
},
{
 "v": "6.17",
 "b": 238,
 "d": "2026-11-25",
 "es": [
  "Arco de Loguetown (nivel 612, repetible): habla con Luffy en la plaza. Tú y Luffy contra Smoker; luego Smoker sube a Luffy al patíbulo donde murió Roger, junto a Buggy.",
  "Toda la tripulación (Zoro, Sanji, Usopp y Nami) aparece en la plaza: aguantad 2 minutos a la Marina mientras la ciudad mira la ejecución.",
  "Tormenta, un rayo sobre el patíbulo y, por un segundo, un hombre con capa verde. Luffy sale libre. 150 000 de oro la primera vez y 40 000 al repetir.",
  "Armería de Ipponmatsu por dentro: Zoro elige sus espadas (la Kitetsu maldita al aire) y Tashigi aparece con tus hojas de sprites.",
  "Loguetown con vida: pescadores en el muelle, vendedores, vecinos, niños y piratas; Nami, Usopp y Sanji pasean por las tiendas y Luffy mira el patíbulo."
 ],
 "en": [
  "Loguetown arc (level 612, repeatable): talk to Luffy in the square. You and Luffy versus Smoker; then Smoker takes Luffy up the scaffold where Roger died, with Buggy.",
  "The whole crew (Zoro, Sanji, Usopp and Nami) shows up in the square: hold off the Navy for 2 minutes while the town watches the execution.",
  "A storm, lightning on the scaffold and, for a second, a man in a green cloak. Luffy is free. 150,000 gold the first time and 40,000 on replays.",
  "Ipponmatsu’s arms shop inside: Zoro picks his swords (the cursed Kitetsu in the air) and Tashigi appears with your sprite sheets.",
  "Loguetown comes alive: fishermen on the pier, vendors, townsfolk, kids and pirates; Nami, Usopp and Sanji browse the shops and Luffy looks at the scaffold."
 ]
},
{
 "v": "6.16",
 "b": 237,
 "d": "2026-11-25",
 "es": [
  "Loguetown cobra vida: Ipponmatsu junto a su armería, Alvida en las calles del sur, Bartolomeo paseando por la avenida y Smoker en la base de la Marina.",
  "Cinemática en el patíbulo: la primera vez que llegas a la plaza se cuenta cómo ejecutaron a Gol D. Roger y cómo empezó la Gran Era de la Piratería (el cartel de la plaza la repite).",
  "Personajes con tus hojas de sprites: caminan en las cuatro direcciones y Smoker ataca con su porra.",
  "Desafíos del puerto con Smoker (nivel 610, 612 y 615): contrabandista, vigía del muelle y el propio Smoker, con oro de premio; el progreso se guarda."
 ],
 "en": [
  "Loguetown comes alive: Ipponmatsu by his arms shop, Alvida in the southern streets, Bartolomeo strolling the avenue and Smoker at the Navy base.",
  "Scaffold cutscene: the first time you reach the square you see how Gol D. Roger was executed and how the Great Pirate Era began (the square sign replays it).",
  "Characters from your sprite sheets: they walk in all four directions and Smoker attacks with his jitte.",
  "Harbor challenges with Smoker (level 610, 612 and 615): smuggler, dock lookout and Smoker himself, with gold rewards; progress is saved."
 ]
},
{
 "v": "6.15",
 "b": 236,
 "d": "2026-11-25",
 "es": [
  "Loguetown: nueva isla explorable en el Mar de Dawn, al este de Animales Raros y al norte de Conomi.",
  "Puerto para desembarcar y volver al barco, arco de entrada, plaza de Roger y patíbulo, torre del reloj, armería, mercado y base de la Marina.",
  "Primera etapa del mapa: edificios exteriores y caminos; los combates y la historia de Loguetown llegarán después."
 ],
 "en": [
  "Loguetown: a new explorable island in the Dawn Sea, east of Rare Animals and north of Conomi.",
  "Working harbor for landing and returning to your ship, entrance arch, Roger’s square and scaffold, clock tower, arms shop, market and Marine base.",
  "First map stage: exterior buildings and paths; Loguetown battles and story will follow later."
 ]
},
{
 "v": "6.14",
 "b": 235,
 "d": "2026-11-25",
 "es": [
  "Más fluido en celulares de gama baja y media: el juego ya no prepara en segundo plano los 2.300 dibujos de personajes y enemigos mientras juegas (frenaba cada imagen durante minutos al entrar). Los personajes fuera de pantalla gastan mucho menos.",
  "Modo optimizado (Ajustes): además, menos multitud de fondo en las ciudades y la interfaz se refresca 15 veces por segundo.",
  "Robo de vida (Sed de Sangre, armas de guerrero, vampiro…): cura como mucho un 5 % de tu vida por golpe y un 12 % por segundo. Antes, Juicio Final con Sed de Sangre llenaba toda la vida de una vez.",
  "Inventario de 900 casillas (antes 200).",
  "Familia: como mucho 30 familiares vivos; si llegas, no nacen más nietos hasta que haya hueco."
 ],
 "en": [
  "Smoother on low- and mid-range phones: the game no longer pre-builds the 2,300 character and enemy sprites in the background while you play (it slowed every frame for minutes after starting). Off-screen characters cost much less.",
  "Optimized mode (Settings): also fewer background crowds in towns and the interface refreshes 15 times per second.",
  "Life steal (Bloodthirst, warrior weapons, vampire…): heals at most 5% of your HP per hit and 12% per second. Before, Final Judgement with Bloodthirst refilled all your HP at once.",
  "900-slot inventory (was 200).",
  "Family: at most 30 living relatives; once you reach it, no more grandchildren are born until there is room."
 ]
},
{
 "v": "6.13",
 "b": 234,
 "d": "2026-11-25",
 "es": [
  "La enciclopedia se abre al instante (antes 2 segundos) y tocar un enemigo ya no la congela. Los retratos se dibujan poco a poco sin parar la ventana.",
  "Los mapas grandes cargan mucho más rápido: Japón, México, Lima y Trujillo unas 4 veces más rápido; España y Dawn, el doble.",
  "Enciclopedia: pestañas por nivel (1-99 hasta 600+) y del Mar de Dawn, con Alvida, Buggy, Kuro, Baratie, Shanks y Arlong. Ahora todos los enemigos salen en alguna pestaña, no solo en «Todos».",
  "Inglés: descripciones de todas las habilidades, ventajas de los oficios, recuerdos y trofeos de oficio y la ayuda de Misiones."
 ],
 "en": [
  "The encyclopedia opens instantly (it took 2 seconds) and tapping an enemy no longer freezes it. Portraits are drawn bit by bit without stalling the window.",
  "Big maps load much faster: Japan, Mexico, Lima and Trujillo about 4 times faster; Spain and Dawn, twice as fast.",
  "Encyclopedia: level tabs (1-99 up to 600+) and a Dawn Sea tab with Alvida, Buggy, Kuro, Baratie, Shanks and Arlong. Every enemy now shows up in some tab, not only in \"All\".",
  "English: descriptions of every skill, job perks, job keepsakes and trophies, and the Quests help."
 ]
},
{
 "v": "6.12",
 "b": 233,
 "d": "2026-11-25",
 "es": [
  "Mejoras por dentro para que el juego pueda seguir creciendo (más niveles y más crossovers) sin romperse: lo nuevo ya no se apila encima de lo anterior.",
  "Revisión completa: más de 200 actividades y minijuegos probados en su sitio, partidas de versiones antiguas, 10 minutos de juego seguido y toda la Lupa, sin errores."
 ],
 "en": [
  "Under-the-hood improvements so the game can keep growing (more levels and more crossovers) without breaking: new content no longer stacks on top of the old.",
  "Full review: over 200 activities and minigames tested in place, saves from old versions, 10 minutes of continuous play and the whole Magnifier, with no errors."
 ]
},
{
 "v": "6.11",
 "b": 232,
 "d": "2026-11-25",
 "es": [
  "Árboles, vetas (rocas con mineral), hierbas, puntos de buceo y montículos reaparecen a los 5 segundos en todo el mundo.",
  "Las herramientas piden menos nivel de personaje: un 25 % menos desde la potencia 5, y las de Dawn 500 (Coralita), 520 (Nacarita) y 540 (Piedra del Mar).",
  "Avisos claros: si te falta nivel de oficio por encima de tu tope, te dice qué maestro te entrena y dónde; si te falta herramienta, cuál es y qué nivel de personaje pide. Al llegar al tope te avisa y pone la flecha al maestro.",
  "Lupa › Oficios: «Siguiente paso» con tu tope real, el tier al que llegas, la herramienta que te falta y la maestría."
 ],
 "en": [
  "Trees, ore veins, herbs, dive spots and dig mounds respawn after 5 seconds everywhere.",
  "Tools need a lower character level: 25% less from power 5, and the Dawn ones 500 (Coralite), 520 (Nacrite) and 540 (Seastone).",
  "Clear warnings: if you need a job level above your cap, it tells you which master trains you and where; if you need a tool, which one and its character level. When you reach the cap it warns you and points the arrow at the master.",
  "Magnifier › Jobs: \"Next step\" with your real cap, the tier you reach, the tool you are missing and the mastery."
 ]
},
{
 "v": "6.10",
 "b": 231,
 "d": "2026-11-25",
 "es": [
  "Peces del Mar de Dawn: se pesca en cualquier orilla de Dawn. Salen los peces de mar de siempre y seis nuevos: Pez Coralino y Barracuda del Este (caña de Coralita), Pez de Nácar y Pez Espada Rayado (caña de Nacarita), Anguila de Piedra del Mar y Cría de Rey del Mar (caña de Piedra del Mar).",
  "Lupa › Crossovers › Minerales, maderas y dónde talar: ahora también dice dónde y con qué se pesca."
 ],
 "en": [
  "Dawn Sea fish: you can fish from any Dawn shore. You get the usual sea fish and six new ones: Coral Fish and East Barracuda (Coralite rod), Nacre Fish and Striped Swordfish (Nacrite rod), Seastone Eel and Sea King Hatchling (Seastone rod).",
  "Magnifier › Crossovers › Ores, woods and where to chop: now also says where and with what to fish."
 ]
},
{
 "v": "6.09",
 "b": 230,
 "d": "2026-11-25",
 "es": [
  "Lupa › 🏴‍☠️ Crossovers (antes Mar de Dawn) y nueva sección Crossovers en Sistemas: todos los arcos en orden con cada jefe, Baratie y Arlong Park incluidos, y la flecha te lleva al siguiente paso.",
  "Lista completa de armaduras de nivel 600 a 700 con sus materiales, y dónde minar y talar cada mineral y madera de Dawn.",
  "Tala, Minería y Pesca llegan a nivel 130 (160 con Gran Maestro): ya se pueden recoger la Piedra del Mar y el Árbol Rey."
 ],
 "en": [
  "Magnifier › 🏴‍☠️ Crossovers (was Dawn Sea) and a new Crossovers section in Systems: every arc in order with each boss, Baratie and Arlong Park included, and the arrow takes you to the next step.",
  "Full list of level 600-700 armours with their materials, and where to mine and chop each Dawn ore and wood.",
  "Woodcutting, Mining and Fishing reach level 130 (160 as Grand Master): Seastone and King Tree can now be gathered."
 ]
},
{
 "v": "6.08",
 "b": 229,
 "d": "2026-11-25",
 "es": [
  "Las armas superadas pierden como mucho un 10 % de daño (antes 55 %), en todas las armas de nivel 1 a 700."
 ],
 "en": [
  "Outgrown weapons lose at most 10% damage (was 55%), for every weapon from level 1 to 700."
 ]
},
{
 "v": "6.07",
 "b": 228,
 "d": "2026-11-24",
 "es": [
  "Islas Conomi después de Baratie. Explora Cocoyashi y Arlong Park y enfréntate a Arlong de nivel 605.",
  "El hachazo de Luffy atraviesa cuatro pisos. Tras la victoria quedan las ruinas y se abren nuevos diálogos con la tripulación.",
  "Puedes repetir los arcos del Mar de Dawn."
 ],
 "en": [
  "Conomi Islands after Baratie. Explore Cocoyashi and Arlong Park and fight level 605 Arlong.",
  "Luffy’s axe kick breaks through four floors. After the victory, revisit the ruins and talk to the crew for new dialogue.",
  "Replay the Dawn Sea story arcs."
 ]
},
{
 "v": "6.06",
 "b": 227,
 "d": "2026-11-24",
 "es": [
  "Cinco técnicas para Luffy, Zoro, Usopp y Sanji. Habla con ellos para elegir una técnica prioritaria.",
  "El Going Merry tiene una cubierta más ancha y caminable. Nami puede mantener el rumbo mientras paseas.",
  "Nuevas poses de ataque y diálogos. Usopp conserva la ropa de Villa Syrup."
 ],
 "en": [
  "Five techniques each for Luffy, Zoro, Usopp and Sanji. Talk to them to select a preferred technique.",
  "The Going Merry has a wider walkable deck. Nami can hold course while you explore.",
  "New attack poses and dialogue. Usopp retains his Syrup Village outfit."
 ]
},
{
 "v": "6.05",
 "b": 226,
 "d": "2026-11-24",
 "es": [
  "Pearl, Gin y Don Krieg sueltan 13 piezas para el Armario y cuatro armas de nivel 600–605 para todas las clases.",
  "Cada pieza y arma tiene su propia garantía a las 10 victorias contra su jefe. Habla con Zeff para repetir los combates tras reclutar a Sanji."
 ],
 "en": [
  "Pearl, Gin and Don Krieg drop 13 Wardrobe pieces and four level 600–605 weapons for all classes.",
  "Each piece and weapon has its own guarantee after 10 wins against its boss. Talk to Zeff for rematches after recruiting Sanji."
 ]
},
{
 "v": "6.04",
 "b": 225,
 "d": "2026-11-24",
 "es": [
  "Nuevo restaurante marítimo Baratie después de Villa Syrup. Defiende la cubierta contra Pearl (590), Gin (592) y Don Krieg (595), y recluta a Sanji.",
  "Duelo de 40 segundos entre Zoro y Mihawk. Mihawk tiene un sprite de proporciones adultas, caminata en cuatro direcciones y ataques con cuchillo y espada."
 ],
 "en": [
  "The Baratie floating restaurant opens after Syrup Village. Defend the deck against Pearl (590), Gin (592) and Don Krieg (595), then recruit Sanji.",
  "Zoro and Mihawk’s 40-second duel. Mihawk has an adult-proportioned sprite, four-direction movement and dagger and sword attacks."
 ]
},
{
 "v": "6.03",
 "b": 224,
 "d": "2026-11-24",
 "es": [
  "Los 12 enemigos y los 5 jefes de los portales 400-600 de la Torre ya usan los dibujos nuevos del bestiario: en las 4 direcciones, andando y atacando.",
  "Lupa › Sistemas: guía de los materiales y armaduras nuevas del nivel 700."
 ],
 "en": [
  "The 12 enemies and 5 bosses of the Tower’s 400-600 portals now use the new bestiary drawings: in 4 directions, walking and attacking.",
  "Magnifier › Systems: guide to the new level-700 materials and armours."
 ]
},
{
 "v": "6.02",
 "b": 223,
 "d": "2026-11-24",
 "es": [
  "Armadura de Clase de los Mares (nivel 700, la más fuerte): cada clase con su diseño — Vicealmirante del Mar Blanco, Navegante de Tormentas, Francotirador de Ultramar, Agente de la Sombra Blanca, Caballero del Barco Fantasma, Doctora del Invierno y Maestro del Karate Marino.",
  "5 combinaciones de las armaduras de los mares (nivel 630-690): Pirata del Desierto, Emperatriz del Kimono, Capitán del Futuro, Bailarina del Rey del Mar y Serpiente del Futuro. Se forjan con la mitad de los materiales de los dos conjuntos que mezclan."
 ],
 "en": [
  "Sea Class armour (level 700, the strongest): each class with its own design — White Sea Vice Admiral, Storm Navigator, Overseas Sharpshooter, White Shadow Agent, Ghost Ship Gentleman, Winter Doctor and Sea Karate Master.",
  "5 sea armour combinations (level 630-690): Desert Pirate, Kimono Empress, Future Captain, Sea King’s Dancer and Future Serpent. Forged with half the materials of the two sets they mix."
 ]
},
{
 "v": "6.01",
 "b": 222,
 "d": "2026-11-24",
 "es": [
  "Nivel máximo 700.",
  "Minerales y maderas nuevos en las islas del Mar de Dawn que reaparecen a los 5 segundos: Coralita y Palma de Coral, Nacarita y Árbol Frutal Raro, Piedra del Mar y Árbol Rey. Con sus picos, hachas y cañas (620-680).",
  "5 armaduras de los mares para cualquier clase, en la Herrería con materiales de Dawn: Bailarina del Desierto (620), Emperatriz Serpiente (640), Capitán del Abrigo Negro (660), Kimono del Rey del Mar (680) y Traje del Futuro (700).",
  "Ranking mundial: acepta niveles hasta 700 (antes el servidor rechazaba más de 500)."
 ],
 "en": [
  "Level cap 700.",
  "New ores and woods on the Dawn Sea islands that respawn after 5 seconds: Coralite and Coral Palm, Nacrite and Rare Fruit Tree, Seastone and King Tree. With their pickaxes, axes and rods (620-680).",
  "5 sea armours for any class, at the Forge with Dawn materials: Desert Dancer (620), Serpent Empress (640), Black-Coat Captain (660), Sea King’s Kimono (680) and Future Suit (700).",
  "World ranking: accepts levels up to 700 (the server used to reject anything above 500)."
 ]
},
{
 "v": "6.00",
 "b": 221,
 "d": "2026-11-24",
 "es": [
  "Cazadores de élite: van con su forma normal y se transforman en batalla (en las mazmorras cuando hay enemigos cerca, +15 % de ataque; en los duelos al bajar del 60 % de vida).",
  "Valeria, Taro y Dorian llevaban formas que aún no se pueden conseguir (Despertar Dorado y Tejedor Primordial, sin estadísticas): ahora usan Mitad Dragón, Alado Caído y Eco sin Pintar."
 ],
 "en": [
  "Elite hunters: they walk in their normal look and transform in battle (in dungeons when enemies are near, +15% attack; in duels below 60% HP).",
  "Valeria, Taro and Dorian had forms that cannot be obtained yet (Golden Awakening and Primordial Weaver, no stats): they now use Half-Dragon, Fallen Winged and Unpainted Echo."
 ]
},
{
 "v": "5.99",
 "b": 220,
 "d": "2026-11-24",
 "es": [
  "Torre de los Portales: 5 portales nuevos de nivel alto con más enemigos — Fortaleza de Obsidiana (400), Jardín de Cristal Negro (450), Ciudad Hundida del Portal (500), Forja del Dios Caído (550) y Trono del Último Portal (600), con 12 enemigos y 5 jefes nuevos.",
  "Las mazmorras ya no son todas la misma cueva: fortaleza de salas, anillo con cámara central, gran salón de columnas, catedral con capillas y sala del trono.",
  "Los cazadores suben de nivel hasta el máximo: peleando contigo, al cerrar portales y entrenando solos cada día.",
  "14 cazadores de élite (nivel 400-600) con armaduras de los tiers altos y transformaciones te esperan en la Antesala."
 ],
 "en": [
  "Portal Tower: 5 new high-level portals with more enemies — Obsidian Fortress (400), Black Crystal Garden (450), Sunken Portal City (500), Fallen God’s Forge (550) and Throne of the Last Portal (600), with 12 new enemies and 5 new bosses.",
  "Dungeons are no longer all the same cave: hall fortress, ring with a central chamber, pillared great hall, cathedral with chapels and throne room.",
  "Hunters level up to the cap: fighting with you, closing portals and training on their own every day.",
  "14 elite hunters (level 400-600) with high-tier armour and transformations wait in the Antechamber."
 ]
},
{
 "v": "5.98",
 "b": 219,
 "d": "2026-11-24",
 "es": [
  "Minijuegos: en todos los que se juegan con ⚔, mantenerlo pulsado ya no cuenta como muchos toques (igual que se arregló la pesca en el hielo).",
  "Kuro suelta su botín: Garras del Gato (arma para todas las clases a nivel 580: dos zarpazos por golpe y cada cuarto golpe «Paso sin sonido», un tajo en línea sin recibir daño), sus gafas redondas y su frac, pantalón y zapatos. Revancha: habla con Kaya al terminar la historia.",
  "Villa Syrup: todos sus personajes hablan del arco según el momento de la historia (antes, durante y después del ataque).",
  "Merry vende la ropa de toda la isla por piezas como cosméticos: Dama de la Mansión, Hipnotista del Péndulo, Mayordomo Carnero, Gato Ligero, Gato Pesado y Piratas Pequeños (y el conjunto de Kuro cuando ya lo venciste). Gafas de corazón del hipnotista en Armario › 👓 Cara."
 ],
 "en": [
  "Minigames: in every one played with ⚔, holding it no longer counts as many taps (like the ice fishing fix).",
  "Kuro drops his loot: Cat Claws (all-class weapon at level 580: two swipes per attack and every fourth attack “Silent Step”, a line slash while untouchable), his round glasses and his tailcoat, trousers and shoes. Rematch: talk to Kaya after the story.",
  "Syrup Village: every character talks about the arc depending on the story moment (before, during and after the attack).",
  "Merry sells the whole island’s clothes piece by piece as cosmetics: Lady of the Manor, Pendulum Hypnotist, Ram Steward, Nimble Cat, Heavy Cat and Little Pirates (and Kuro’s set once you have beaten him). Hypnotist’s heart glasses in Wardrobe › 👓 Face."
 ]
},
{
 "v": "5.97",
 "b": 218,
 "d": "2026-11-24",
 "es": [
  "Arreglo: en la pesca en el hielo, mantener pulsado ⚔ retrasaba al pez para siempre («esperando…») y no se podía salir. Ahora cuenta un solo toque, el pez pica más tiempo con aviso y vibración, y moviendo el joystick dejas de pescar.",
  "Arreglo: Zoltan el Errante se duplicaba cada 2 segundos durante el evento del mercader ambulante.",
  "Goma + Engranaje 2: si tienes la fruta de goma y usas Engranaje 2, +12 % de crítico y +30 % de daño crítico.",
  "Bara Bara: 4 técnicas nuevas (Cañón, Festival, Pies Saltarines y Cuchillas Voladoras): te partes en pedazos y tus pedazos atacan.",
  "Fruta Transparente: 2 técnicas nuevas (Golpe Fantasma y Velo Espejo), 3 en total.",
  "Destino de tu familia: cada hijo, nieto o bisnieto tiene el suyo. Unos nunca llegan al 500, otros aceptan su destino, otros encuentran la cura de la vejez (viven hasta 300 años) y otros te acompañan hasta el 500. Ninguno pasa del 500, y desde el 300 solo suben peleando contigo.",
  "En el Mar de Dawn no puedes llamar a tu familia: te espera en casa."
 ],
 "en": [
  "Fix: in ice fishing, holding ⚔ delayed the fish forever (“waiting…”) and you could not leave. Now it counts as one tap, the fish bites for longer with a notice and vibration, and moving the joystick ends fishing.",
  "Fix: Zoltan the Wanderer duplicated every 2 seconds during the travelling merchant event.",
  "Rubber + Gear 2: with the rubber fruit and Gear 2 active, +12% crit and +30% crit damage.",
  "Chop-Chop: 4 new techniques (Cannon, Festival, Hopping Feet and Flying Blades): you split into pieces and your pieces attack.",
  "Clear Fruit: 2 new techniques (Phantom Strike and Mirror Veil), 3 in total.",
  "Your family’s fate: every child, grandchild or great-grandchild has their own. Some never reach 500, some accept their fate, some find the cure for old age (living up to 300 years) and some follow you to 500. None go past 500, and from 300 they only level up fighting with you.",
  "You cannot call your family in the Dawn Sea: they wait at home."
 ]
},
{
 "v": "5.96",
 "b": 217,
 "d": "2026-11-24",
 "es": [
  "Tripulación: si Luffy, Zoro, Nami o Usopp caen en una pelea de la historia, se levantan a los 15 s con un tercio de su vida.",
  "Recompensas de la tripulación: Luffy, Zoro, Nami y Usopp tienen su cartel de «se busca». Sube al vencer juntos a los jefes de la historia (más quien lleva la pelea) y con cada enemigo de Dawn si van contigo. Míralos en Habilidades › Voluntad o en tu cartel › 🏴‍☠️ Tripulación.",
  "Lupa › 🏴‍☠️ Mar de Dawn: la ruta de la historia paso a paso con ✅ y flecha, la tripulación, las frutas y todo el crossover.",
  "Arreglo: en Atajos, tocar las pestañas ⚔ 🌐 🔍 cerraba el panel y parecía que desaparecían los botones."
 ],
 "en": [
  "Crew: if Luffy, Zoro, Nami or Usopp fall in a story fight, they get back up after 15 s with a third of their HP.",
  "Crew bounties: Luffy, Zoro, Nami and Usopp have their own wanted posters. They rise when you beat the story bosses together (more for whoever leads the fight) and with every Dawn enemy while they sail with you. See them in Skills › Will or in your poster › 🏴‍☠️ Crew.",
  "Magnifier › 🏴‍☠️ Dawn Sea: the story route step by step with ✅ and an arrow, the crew, the fruits and the whole crossover.",
  "Fix: in Shortcuts, tapping the ⚔ 🌐 🔍 tabs closed the panel, so the buttons seemed to vanish."
 ]
},
{
 "v": "5.95",
 "b": 216,
 "d": "2026-11-24",
 "es": [
  "Nueva pestaña 🍇 Frutas en el menú: todas las Frutas del Diablo del juego (Goma, Transparente, Bara Bara, Mera Mera y Hana Hana) con su icono, su poder, sus técnicas, dónde aparecen, su probabilidad y cuántas victorias te faltan como mucho. Con «Marcar en el mapa» te lleva hasta ellas.",
  "Arreglo: cuando una fruta del Mar de Dawn desaparecía a los 4 minutos, la flecha seguía apuntando a ese sitio."
 ],
 "en": [
  "New 🍇 Fruits tab in the menu: every Devil Fruit in the game (Rubber, Clear, Chop-Chop, Flame-Flame and Flower-Flower) with its icon, power, techniques, where it appears, its chance and how many wins you need at most. “Mark on the map” guides you there.",
  "Fix: when a Dawn Sea fruit vanished after 4 minutes, the arrow kept pointing at that spot."
 ]
},
{
 "v": "5.94",
 "b": 215,
 "d": "2026-11-24",
 "es": [
  "El inventario bloquea comer una segunda Fruta del Diablo mientras tienes un poder. La fruta permanece en tu bolsa. Shanks puede retirar el poder en Foosha.",
  "Mera Mera y Hana Hana tienen sprites animados propios en sus nueve técnicas. El fuego, la Logia, los brazos y los pétalos se dibujan con fotogramas pixel art en el motor."
 ],
 "en": [
  "The bag blocks eating a second Devil Fruit while you have a power. The fruit stays in your bag. Shanks can remove your power in Foosha.",
  "Flame-Flame and Flower-Flower have custom animated sprites across all nine techniques. Fire, Logia, arms and petals use pixel art frames in the game engine."
 ]
},
{
 "v": "5.93",
 "b": 214,
 "d": "2026-11-24",
 "es": [
  "Mera Mera de Ace: Puño de Fuego, Pistolas de Fuego, Pilar de Fuego, Gran Entei y Cuerpo de Fuego. La Logia dura 6 segundos y evita hasta 3 golpes físicos de monstruos comunes.",
  "Hana Hana de Robin: Clutch, Seis Fleur, Ochenta Fleur y Cien Fleur. Usa brazos a distancia, control de grupos y una barrera temporal. Las dos frutas usan la sección Habilidades › Fruta y progresan con el nivel.",
  "Aparecen ocasionalmente en el Mar de Dawn. El aviso indica la isla y deja un marcador durante 4 minutos. Shanks retira Hana Hana con Voluntad 1 y Mera Mera con Voluntad 2, o cualquiera si ganaste su duelo."
 ],
 "en": [
  "Ace’s Flame-Flame Fruit: Fire Fist, Fire Gun, Flame Pillar, Great Flame Emperor and Flame Body. Logia lasts 6 seconds and disperses up to 3 physical hits from ordinary monsters.",
  "Robin’s Flower-Flower Fruit: Clutch, Seis Fleur, Ochenta Fleur and Cien Fleur. Use arms at a distance, crowd control and a temporary barrier. Both fruits use Skills › Fruit and scale with your level.",
  "They occasionally appear in the Dawn Sea. The alert names the island and marks the spot for 4 minutes. Shanks removes Flower-Flower at Will rank 1 and Flame-Flame at Will rank 2, or either after you win his duel."
 ]
},
{
 "v": "5.92",
 "b": 213,
 "d": "2026-11-24",
 "es": [
  "Villa Syrup se conecta al sur del Mar de Dawn. Tras terminar la historia de Gaimon, desembarca, habla con Usopp y avisa a Kaya en su mansión.",
  "Zoro te ayuda contra Sham y Buchi (nivel 572). Enfrenta a Jango (572) con Nami y Usopp, y a Kuro (580) con Luffy.",
  "Recluta a Usopp como tirador de nivel 580. Nuevos sprites proporcionados a la referencia, con caminata y tirachinas en cuatro direcciones. Alterna proyectiles normales con la Estrella de Pólvora.",
  "Habla con Luffy, Zoro, Nami y Usopp en tierra y en el Going Merry. Hay temas nuevos sobre su pasado, la navegación, el combate y lo que pasó en Villa Syrup."
 ],
 "en": [
  "Syrup Village joins the southern Dawn Sea. Finish Gaimon’s story, go ashore, talk to Usopp and warn Kaya at her manor.",
  "Zoro helps you fight Sham and Buchi (level 572). Face Jango (572) with Nami and Usopp, then fight Kuro (580) with Luffy.",
  "Recruit Usopp as a level 580 sharpshooter. New reference-proportioned sprites with four-direction walking and slingshot attacks. He mixes regular projectiles with Gunpowder Star.",
  "Talk to Luffy, Zoro, Nami and Usopp on land or aboard the Going Merry. New topics cover their past, navigation, combat and what happened at Syrup Village."
 ]
},
{
 "v": "5.91",
 "b": 212,
 "d": "2026-11-24",
 "es": [
  "Los jefes del Mar de Dawn ahora pegan de verdad: Alvida, Morgan, Cabaji, Buggy y Shanks hacen bastante más daño, incluso con despertares, transformación y oficios. Esquiva sus ataques marcados y lleva pociones.",
  "Solo sube el daño que te hacen a ti: Luffy, Zoro y Nami, los piratas, la Marina, la vida de los jefes y los duelos PvP no cambian."
 ],
 "en": [
  "Dawn Sea bosses now hit for real: Alvida, Morgan, Cabaji, Buggy and Shanks deal much more damage, even with awakenings, transformations and jobs. Dodge their marked attacks and bring potions.",
  "Only the damage they deal to you goes up: Luffy, Zoro and Nami, pirates, the Navy, boss HP and PvP duels are unchanged."
 ]
},
{
 "v": "5.90",
 "b": 211,
 "d": "2026-11-24",
 "es": [
  "Tras derrotar a Morgan en Shells Town, navega a Orange Town y lucha junto a Luffy y Zoro contra Cabaji (nivel 567) y Buggy (nivel 570), en ese orden.",
  "Buggy se divide en varios fragmentos que persiguen al grupo y vuelve a ensamblarse tras los cortes. Su botín incluye la Fruta Bara Bara, que da 10 % de probabilidad de esquivar ataques, las Garras de Buggy para todas las clases y su vestuario por piezas, con intentos garantizados.",
  "Recluta a Nami tras vencer a Buggy y el bote se convierte en el Going Merry. Habla con la tripulación en tierra o a bordo y pídele a Nami que marque el rumbo.",
  "Desembarca en la Isla de los Animales Raros, ayuda a Gaimon a buscar cinco cofres y elige a quién llevar contigo o dejar en el barco. Luffy, Zoro y Nami se quedan en el Mar de Dawn y tienen nuevos pasos de frente y de espaldas."
 ],
 "en": [
  "After defeating Morgan in Shells Town, sail to Orange Town and fight alongside Luffy and Zoro against Cabaji (level 567) and Buggy (level 570), in that order.",
  "Buggy splits into pieces that chase the party and reassembles after sword strikes. His drops include the Chop-Chop Fruit, which grants a 10% chance to dodge attacks, Buggy's Claws for all classes, and individual costume pieces, with guaranteed drops after enough attempts.",
  "Recruit Nami after beating Buggy to turn the small boat into the Going Merry. Talk to the crew on land or aboard and ask Nami to set a waypoint.",
  "Land on the Island of Rare Animals, help Gaimon search five chests, and choose who goes ashore or stays on the ship. Luffy, Zoro and Nami stay in the Dawn Sea and have new walking frames for facing forward and backward."
 ]
},
{
 "v": "5.89",
 "b": 210,
 "d": "2026-11-24",
 "es": [
  "Rescata a Zoro en el patio de la Base 153 de Shells Town y lucha con él y Luffy contra Morgan Mano de Hacha, jefe de nivel 550.",
  "Luffy, Zoro y Morgan tienen sprites nuevos y caminatas en cuatro direcciones. Morgan llama a dos marines cuando le queda el 65 % de vida."
 ],
 "en": [
  "Rescue Zoro in the courtyard of the 153rd Branch Base in Shells Town and fight alongside him and Luffy against Axe-Hand Morgan, a level 550 boss.",
  "Luffy, Zoro and Morgan have new sprites and four-direction walking cycles. Morgan calls two marines at 65% health."
 ]
},
{
 "v": "5.88",
 "b": 209,
 "d": "2026-11-24",
 "es": [
  "👑 Voluntad: sube al vencer enemigos (+1, jefes +25) con 10 rangos. Con el rango 1 despiertas el Aura del Conquistador (ponla en una casilla en Habilidades): onda roja con rayos negros que desmaya a los enemigos según tu rango y tumba a los muy débiles. Los jefes aguantan hasta el rango 8.",
  "😵 Shanks ahora usa su aura: si tu voluntad es menor que rango 6, te desmayas unos segundos en el duelo.",
  "📜 Recompensa y carteles de búsqueda: sube al vencer cualquier enemigo; cada nivel de peligro saca un cartel «Se busca · vivo o muerto» con tu cara. Lo ves en Habilidades y en carteles de Foosha y La Tortuga Glotona.",
  "⚓ La Marina en el Mar de Dawn: sus barcos te persiguen y, si te alcanzan, te abordan y peleas en su cubierta. En las islas un marine pregunta por ti: puedes mentir o pelear; con mucho peligro hay emboscadas. Si te derrotan pagas una multa.",
  "🛠 Arreglo: el botón de nadar mostraba un texto raro en vez de «Nadar»."
 ],
 "en": [
  "👑 Will: rises by defeating enemies (+1, bosses +25) with 10 ranks. At rank 1 you awaken the Conqueror's Aura (put it in a slot in Skills): a red wave with black lightning that knocks enemies out depending on your rank and drops very weak ones. Bosses resist until rank 8.",
  "😵 Shanks now uses his aura: if your will is below rank 6, you faint for a few seconds in the duel.",
  "📜 Bounty and wanted posters: it rises with any defeated enemy; each danger level brings a 'Wanted · dead or alive' poster with your face. See it in Skills and on posters in Foosha and the Gluttonous Turtle.",
  "⚓ The Navy in the Dawn Sea: their ships chase you and, if they catch you, they board you and you fight on their deck. On the islands a marine asks about you: you can lie or fight; with high danger there are ambushes. If they beat you, you pay a fine.",
  "🛠 Fix: the swim button showed odd text instead of 'Swim'."
 ]
},
{
 "v": "5.87",
 "b": 208,
 "d": "2026-11-24",
 "es": [
  "🛠 Arreglo: el mapa del Mar de Dawn daba un error rojo y no dejaba cambiar de mapa con las flechas (un punto de La Tortuga Glotona tenía una categoría que no existía). Ahora el mapa ignora cualquier punto así.",
  "👕 Ropa de los mares (cosméticos por piezas) en La Tortuga Glotona: la Modista Marea, en la recepción, la vende y hay maniquíes con la ropa puesta.",
  "🗡 Espadachín: pañuelo negro atado, camiseta de botones con faja verde (y pañuelo en el brazo), pantalón negro, botas negras y tres katanas al cinto. 🎯 Francotirador: pañuelo con gafas, peto marrón con faja blanca, correa y muñequera de rayas, pantalón y bolsa de lona.",
  "🧭 Navegante: camiseta blanca de franjas azules, minifalda naranja y sandalias. 🍳 Cocinero: chaqueta negra cruzada con botones dorados, camisa celeste y corbata, pantalón de traje y zapatos negros. Todo se ve en las 10 estructuras de cuerpo."
 ],
 "en": [
  "🛠 Fix: the Dawn Sea map showed a red error and the arrows stopped switching maps (a Gluttonous Turtle marker had a category that did not exist). The map now ignores any such marker.",
  "👕 Sea clothes (cosmetics, piece by piece) at the Gluttonous Turtle: Marea the dressmaker sells them at the reception, with mannequins wearing them.",
  "🗡 Swordsman: tied black headscarf, button tee with green belly band (and an arm scarf), black trousers, black boots and three katanas at the hip. 🎯 Sharpshooter: headscarf with goggles, brown bib with white sash, strap and striped wristband, trousers and canvas bag.",
  "🧭 Navigator: white tee with blue stripes, orange miniskirt and sandals. 🍳 Cook: black double-breasted jacket with gold buttons, light blue shirt and tie, suit trousers and black shoes. Everything fits all 10 body builds."
 ]
},
{
 "v": "5.86",
 "b": 207,
 "d": "2026-11-23",
 "es": [
  "🐢 La Tortuga Glotona: restaurante flotante sobre una tortuga gigante, cerca de Foosha en el Mar de Dawn. Acércate con el bote al muelle de popa y sube (no hace falta la Fruta del Diablo).",
  "🍽 Por dentro: Bar Pirata, Jardín del Caparazón con fuente, Terraza con sombrillas, Gran Comedor, Recepción con una vitrina de comida gigante y Cocina. Piratas y clientes comiendo, meseros que llevan platos a las mesas, cocineros y la chef Brígida.",
  "🧑‍🍳 Turno de mesero con Madame Perla (90 s, dentro del mapa): coge platos en el pase con ⚔ y llévalos a las mesas que piden. Da oro, propinas y experiencia del oficio Restaurante. La chef sirve el plato del día (vida y maná al máximo).",
  "🏊 Nadar en el Mar de Dawn: tírate al agua desde el bote (⚔) o desde la orilla. Vuelve a tu bote, sube a la tortuga o sal en la costa de Foosha (pide la Fruta del Diablo). Si comiste una fruta, el mar te hunde y te rescatan con un salvavidas."
 ],
 "en": [
  "🐢 The Gluttonous Turtle: a floating restaurant on a giant turtle near Foosha in the Dawn Sea. Bring your boat to the stern dock and board (no Devil Fruit needed).",
  "🍽 Inside: Pirate Bar, Shell Garden with a fountain, Terrace with parasols, Great Dining Room, Reception with a giant food showcase and Kitchen. Pirates and diners eating, waiters carrying plates to the tables, cooks and Chef Brígida.",
  "🧑‍🍳 Waiter shift with Madame Perla (90 s, on the map): take plates at the pass with ⚔ and bring them to the tables ordering. Gives gold, tips and Restaurant job experience. The chef serves the dish of the day (full health and mana).",
  "🏊 Swimming in the Dawn Sea: jump in from the boat (⚔) or from the shore. Get back to your boat, climb onto the turtle or come ashore on Foosha's coast (needs the Devil Fruit). If you ate a fruit, the sea drags you down and you get rescued with a lifebuoy."
 ]
},
{
 "v": "5.85",
 "b": 206,
 "d": "2026-11-23",
 "es": [
  "🧥 Ropa del Pelirrojo (cosméticos): Camisa Abierta con botones y mangas remangadas, Pantalón Corto malva con enredaderas y estrellas, y Capa Negra sobre los hombros con el cuello levantado. Se ven en las 5 estructuras de hombre y de mujer y en las 4 direcciones.",
  "⚔ Caen al vencer a Shanks (duelo o revancha): 30 % por cada prenda que te falte, y cada una es segura a las 15 victorias sin ella. La barra de Shanks enseña cuántas faltan. Se ponen en el Armario."
 ],
 "en": [
  "🧥 Red Hair's clothes (cosmetics): Open Shirt with buttons and rolled sleeves, mauve Knee Shorts with vines and stars, and a Black Cloak over the shoulders with a raised collar. They fit the 5 male and 5 female builds in all 4 directions.",
  "⚔ They drop when you beat Shanks (duel or rematch): 30% for each piece you are missing, and each one is guaranteed by the 15th win without it. Shanks's bar shows how many are left. Wear them from the Wardrobe."
 ]
},
{
 "v": "5.84",
 "b": 205,
 "d": "2026-11-23",
 "es": [
  "👒 Conjunto de Pirata de Paja (tier 44, nivel 600, cualquier clase): sombrero de paja, chaleco rojo abierto sin mangas, faja amarilla, pantalón corto azul y sandalias. Un 5 % más fuerte que la Aurora Divina.",
  "⚔ Es el premio del duelo con Shanks en Foosha: 10 % por victoria y seguro a las 15. Después del primer duelo puedes pedirle la revancha. La barra de Shanks enseña cuántas victorias faltan."
 ],
 "en": [
  "👒 Straw Pirate set (tier 44, level 600, any class): straw hat, open sleeveless red vest, yellow sash, blue shorts and sandals. 5% stronger than the Divine Aurora.",
  "⚔ It is the reward for the duel with Shanks in Foosha: 10% per win and guaranteed by the 15th. After the first duel you can ask him for a rematch. Shanks's bar shows how many wins are left."
 ]
},
{
 "v": "5.83",
 "b": 204,
 "d": "2026-11-23",
 "es": [
  "🍇 La Fruta del Diablo de Goma (Hilandera Muda: 5 %, segura a los 20 intentos) sigue abriendo las islas de Dawn y ahora se puede comer: cuerpo de goma con 5 técnicas animadas en Habilidades › Fruta (Pistola, Ametralladora, Hacha, Bazuca y Globo) y tus golpes cuerpo a cuerpo estiran el brazo con el arma.",
  "🍐 Fruta Transparente: aparece a veces en las islas de Dawn con aviso y flecha. Comida: invisibilidad 6 s, los enemigos no te ven.",
  "⚠ Con una fruta no puedes nadar (pierdes vida en el Fondo Marino y en Nerea). Solo puedes tener una: si te comes otra, mueres. Shanks te la puede quitar.",
  "🎁 Todos los jefes enseñan encima de su barra de vida lo que sueltan y con qué probabilidad.",
  "🔍 Lupa › Sistemas: Progresión crossover (Dawn, frutas y Engranaje 2)."
 ],
 "en": [
  "🍇 The Rubber Devil Fruit (Mute Spinner: 5%, guaranteed by the 20th try) still opens the Dawn islands and can now be eaten: a rubber body with 5 animated techniques in Skills › Fruit (Pistol, Gatling, Axe, Bazooka and Balloon), and your melee hits stretch your arm with the weapon.",
  "🍐 Clear Fruit: it sometimes appears on the Dawn islands with a warning and an arrow. Eaten: 6 s invisibility, enemies cannot see you.",
  "⚠ With a fruit you cannot swim (you lose HP on the Seabed and in Nerea). You can only have one: eat another and you die. Shanks can remove it.",
  "🎁 Every boss shows above its health bar what it drops and how likely it is.",
  "🔍 Magnifier › Systems: Crossover progression (Dawn, fruits and Gear 2)."
 ]
},
{
 "v": "5.82",
 "b": 203,
 "d": "2026-11-23",
 "es": [
  "🍇 La Fruta del Diablo ya se puede conseguir: la suelta la Hilandera Muda (nivel 600, Tierras Tejidas) con un 10 %. No se come: llévala en la mochila.",
  "⛵ Con la fruta puedes desembarcar en Foosha (muelle del puerto) y en Shells Town desde tu bote del Mar de Dawn. Little Garden aún no tiene desembarco.",
  "♨ Así ya se llega a Shanks y a Engranaje 2: duelo en Foosha y luego el ritual."
 ],
 "en": [
  "🍇 The Devil Fruit can now be obtained: the Mute Spinner (level 600, Woven Lands) drops it with a 10% chance. It is not eaten: carry it in your bag.",
  "⛵ With the fruit you can land at Foosha (harbour pier) and Shells Town from your Dawn Sea boat. Little Garden has no landing yet.",
  "♨ This opens the way to Shanks and Gear 2: a duel in Foosha and then the ritual."
 ]
},
{
 "v": "5.81",
 "b": 202,
 "d": "2026-11-23",
 "es": [
  "♨ Transformación nueva: Engranaje 2 (nivel 600). Piel roja pálida, vapor que sale de todo el cuerpo y estela al correr. Es la forma más fuerte, un poco por encima de las fusiones: +45 % de ataque y +25 % de velocidad. Con espada, dagas o guadaña el brazo se estira con el arma y golpea a distancia.",
  "⚔ Se consigue con Shanks en Villa Foosha: te dice si estás listo (nivel 600 y haber vencido a la Rueca Desbocada) y te enfrentas a él, el enemigo más fuerte de momento. 🔒 Foosha sigue cerrada, así que por ahora no se puede conseguir.",
  "Habilidades: Puño Hirviente, Paso de Vapor, Lluvia de Puños y Estallido Hirviente. Todo en la Lupa › Sistemas."
 ],
 "en": [
  "♨ New transformation: Gear 2 (level 600). Pale red skin, steam rising from the whole body and an afterimage when running. The strongest form, just above the fusions: +45% attack and +25% speed. With a sword, daggers or scythe your arm stretches with the weapon and hits at range.",
  "⚔ Obtained from Shanks in Foosha Village: he tells you if you are ready (level 600 and the Runaway Spinning Wheel defeated) and you fight him, the strongest enemy for now. 🔒 Foosha is still closed, so it can't be obtained yet.",
  "Skills: Boiling Fist, Steam Step, Rain of Fists and Boiling Burst. All in the Magnifier › Systems."
 ]
},
{
 "v": "5.80",
 "b": 201,
 "d": "2026-11-23",
 "es": [
  "🐺 Transformaciones con las armaduras de nivel 505-600: orejas, cuernos, pelaje, escamas, alas y cristales siempre por encima de la armadura. Las capuchas nuevas ya no tapan el pelo de la forma (por ejemplo, el pelo dorado del Despertar Dorado)."
 ],
 "en": [
  "🐺 Transformations with level 505-600 armour: ears, horns, fur, scales, wings and crystals always on top of the armour. The new hoods no longer hide the form's hair (for example, the Golden Awakening's golden hair)."
 ]
},
{
 "v": "5.79",
 "b": 200,
 "d": "2026-11-23",
 "es": [
  "🎨 Las 15 criaturas y los 4 jefes de las Tierras Tejidas tienen sus dibujos nuevos (las mismas mecánicas).",
  "⚔ Las 49 armas de nivel 505 a 600 tienen sus dibujos nuevos, cada una con el tema de su tier.",
  "🎵 Música propia en las Tierras Tejidas (caja de música) y otra para sus jefes.",
  "🎣 Cuatro peces nuevos en los estanques de tinte: Pez Hilo, Carpa de Tinte, Anguila de Huso y Koi de Seda (cañas 15 a 18).",
  "🧭 ▦ Atajos › ¿Qué hago ahora? › Tierras Tejidas: te dice qué pico, hacha o caña forjar, te lleva a la veta, árbol o estanque que ya puedes usar, al siguiente jefe y a la forja.",
  "🔍 Lupa › Sistemas: Tierras Tejidas (jefes, recursos y herramientas, forja), cada uno con flecha."
 ],
 "en": [
  "🎨 The 15 creatures and 4 bosses of the Woven Lands have their new artwork (same mechanics).",
  "⚔ The 49 level 505-600 weapons have their new artwork, each matching its tier's theme.",
  "🎵 Own music in the Woven Lands (music box) and another for its bosses.",
  "🎣 Four new fish in the dye ponds: Thread Fish, Dye Carp, Spindle Eel and Silk Koi (rods 15 to 18).",
  "🧭 ▦ Shortcuts › What do I do now? › Woven Lands: tells you which pickaxe, axe or rod to forge, takes you to the vein, tree or pond you can already use, to the next boss and to the forge.",
  "🔍 Magnifier › Systems: Woven Lands (bosses, resources and tools, forge), each with an arrow."
 ]
},
{
 "v": "5.78",
 "b": 199,
 "d": "2026-11-23",
 "es": [
  "🧶 Las Tierras del Vínculo crecen: al sur de Sahrim y Yarakai (y al este de Nhar) hay una región nueva, las Tierras Tejidas, con un bioma nuevo de algodón rosado, ovillos gigantes, carretes y ciénagas de tinte. Se llega por los andenes de las estaciones Sahrim y Yarakai.",
  "⬆ El nivel máximo sube a 600. Cuatro zonas: Pradera de Algodón, Bosque de Ovillos, Ciénaga de Tinte e Hilandería Rota (nivel 500 a 600).",
  "👾 15 criaturas nuevas, cada una con su mecánica (se deshacen en ovillitos, se recosen, lanzan telarañas, aparecen a tu espalda, curan a las demás, te arrastran…) y 4 jefes: la Reina Polilla, el Nudo Ciego, la Rueca Desbocada y la Hilandera Muda.",
  "🏕 Campamento de las Hebras con 6 NPCs: Ovidia, Maese Hilario (forja), Cora, Fray Lino, Pip y Brígida. Piedra de viaje nueva.",
  "⛏ Minerales nuevos (Hebrita, Tintolita, Plata de Huso y Sedalita), cuatro maderas nuevas y picos, hachas y cañas 14 a 17.",
  "🛡 7 tiers de equipo de nivel 505 a 600: armaduras con un diseño distinto para cada clase (49 aspectos) y 49 armas nuevas. Todo en la Lupa › Sistemas."
 ],
 "en": [
  "🧶 The Lands of the Bound grow: south of Sahrim and Yarakai (and east of Nhar) there is a new region, the Woven Lands, with a new biome of pink cotton, giant yarnballs, spools and dye marshes. Reach it from the Sahrim and Yarakai station platforms.",
  "⬆ The level cap rises to 600. Four zones: Cotton Meadow, Yarnball Wood, Dye Marsh and Broken Spinning Mill (level 500 to 600).",
  "👾 15 new creatures, each with its own mechanic (they unravel into small yarnballs, sew themselves back up, shoot webs, appear behind you, heal the others, drag you…) and 4 bosses: the Moth Queen, the Blind Knot, the Runaway Spinning Wheel and the Mute Spinner.",
  "🏕 Thread Camp with 6 NPCs: Ovidia, Master Hilario (forge), Cora, Brother Lino, Pip and Brígida. New waystone.",
  "⛏ New ores (Threadite, Dyestone, Spindle Silver and Silkstone), four new woods and pickaxes, axes and rods 14 to 17.",
  "🛡 7 tiers of level 505-600 gear: armour with a different design for each class (49 looks) and 49 new weapons. All in the Magnifier › Systems."
 ]
},
{
 "v": "5.77",
 "b": 198,
 "d": "2026-11-23",
 "es": [
  "▦ Atajos por páginas: los botones se acomodan en páginas con ◀ ▶ (o deslizando a los lados) y ya no se salen de la pantalla.",
  "🚕 Taxi por app (▦ Atajos, solo dentro de una ciudad): eliges una zona, el taxi te recoge y te deja allí.",
  "🎤 Conciertos en la plaza algunas noches (⚔ para bailar). 🚚 Vecinos nuevos que se mudan cada semana. 🪧 Huelgas de combis.",
  "🗿 Con 25 de reputación el alcalde te nombra Vecino Ilustre: título y estatua de bronce en la plaza.",
  "🔍 Un misterio en cada ciudad: pistas, testigo y sospechosos (marco «Detective»). 👻 Leyendas urbanas de madrugada: la Llorona, la Santa Compaña, el duende de Chan Chan…",
  "📷 Álbum de fauna con el modo foto. 🍽 Tu fonda a la hora del almuerzo: sirve tus platos a los vecinos. 🐾 Michi y Firulais aprenden trucos (traer cosas y buscar tesoros)."
 ],
 "en": [
  "▦ Shortcuts in pages: buttons are arranged in pages with ◀ ▶ (or swipe sideways) and no longer go off screen.",
  "🚕 Taxi app (▦ Shortcuts, only inside a city): pick an area, the taxi picks you up and drops you there.",
  "🎤 Concerts in the square some nights (⚔ to dance). 🚚 New neighbours moving in every week. 🪧 Combi strikes.",
  "🗿 With 25 reputation the mayor names you Distinguished Neighbour: title and a bronze statue in the square.",
  "🔍 A mystery in each city: clues, a witness and suspects («Detective» frame). 👻 Late-night urban legends: La Llorona, the Holy Company, the goblin of Chan Chan…",
  "📷 Wildlife album with photo mode. 🍽 Your eatery at lunch time: serve your dishes to the neighbours. 🐾 Kitty and Firulais learn tricks (fetching and digging for treasure)."
 ]
},
{
 "v": "5.76",
 "b": 197,
 "d": "2026-11-23",
 "es": [
  "🔎 Lupa › 🏙 Ciudades y vida: nueva pestaña con todo lo de las ciudades, la familia y la vida diaria explicado, y «Hoy en las ciudades» (fiestas, mercado, cumpleaños, partidos, apagones y bodas de hoy).",
  "🚐 Súbete a una combi en la calle (5 de oro): el cobrador vocea las paradas y bajas con ⚔ donde quieras. 👛 De día, carteristas: atrápalos antes de 40 s.",
  "🏘 Barrios con personalidad: corredores al amanecer, pintores y músicos de noche, mariachis en el Zócalo, flamenco en Andalucía. Al almuerzo, colas y humito en los puestos de comida.",
  "⚡ Apagones algunas noches (velas en las ventanas y más loquitos). ⚽ Partidos de la selección con goles en toda la ciudad y caravana si gana. 📰 Canillita con el periódico del día.",
  "🏖 Bañistas en verano y chubascos de verano. 💒 Bodas y bautizos en la plaza. 🧺 Abre tu propio puesto en el mercado de los sábados.",
  "🏫 Recreo en la escuela de Albor: ve a ver a tus hijos al patio. 🐓 Gallos al amanecer, grillos y luciérnagas de noche, mariposas de día."
 ],
 "en": [
  "🔎 Magnifier › 🏙 Cities & life: a new tab explaining everything about cities, family and daily life, plus «Today in the cities» (today's festivals, market, birthdays, matches, power cuts and weddings).",
  "🚐 Hop on a combi in the street (5 gold): the conductor shouts the stops and you get off with ⚔ wherever you like. 👛 Pickpockets by day: catch them within 40 s.",
  "🏘 Neighbourhoods with character: dawn joggers, painters and musicians at night, mariachis in the Zócalo, flamenco in Andalusia. At lunch, queues and steam at the food stalls.",
  "⚡ Power cuts some nights (candles in the windows and more nutters). ⚽ National team matches with goals across the city and a caravan if they win. 📰 Newspaper boy with the daily paper.",
  "🏖 Summer beachgoers and summer showers. 💒 Weddings and christenings in the square. 🧺 Open your own stall at the Saturday market.",
  "🏫 Break time at the Albor school: visit your children in the yard. 🐓 Roosters at dawn, crickets and fireflies at night, butterflies by day."
 ]
},
{
 "v": "5.75",
 "b": 196,
 "d": "2026-11-23",
 "es": [
  "▦ Atajos se desliza hacia abajo: ya se pueden tocar los últimos botones (un brillo abajo avisa de que hay más).",
  "☔ Las ciudades tienen clima: con lluvia la gente se refugia y saca paraguas (en Lima es garúa). 🚗 Hora punta con combis voceando y calles vacías de madrugada.",
  "🎉 Fiestas de cada país con guirnaldas, más gente y un regalo diario: Día de Muertos, Inti Raymi, Fiestas Patrias, Concurso de Marinera, San Fermín y Feria de Abril.",
  "🗓 Vecinos con nombre y rutina (casa, trabajo, almuerzo en la plaza) y sus cumpleaños con fiesta. 👮 Serenos y policías de noche que te ayudan con los loquitos y te dan recompensa.",
  "🔒 Los puestos cierran de noche (algunos abren 24 horas). 🌅 Surfistas y pescadores al amanecer. 🧺 Mercado de los sábados.",
  "🐾 Adopta al gato o al perro de la calle que acaricias 3 días. 💼 Los hijos mayores trabajan en un oficio y te traen oro y materiales. 😊 Reputación por ciudad: te saludan por tu nombre y te hacen descuento."
 ],
 "en": [
  "▦ Shortcuts now scroll down: the last buttons can be tapped (a glow at the bottom shows there is more).",
  "☔ Cities have weather: when it rains people take shelter and open umbrellas (in Lima it is drizzle). 🚗 Rush hour with shouting combis and empty streets late at night.",
  "🎉 Each country's festivals with garlands, more people and a daily gift: Day of the Dead, Inti Raymi, National Holidays, Marinera Contest, San Fermín and April Fair.",
  "🗓 Named neighbours with a routine (home, work, lunch in the square) and birthday parties. 👮 Night watchmen and police who help you with the nutters and pay a reward.",
  "🔒 Stalls close at night (some are open 24 hours). 🌅 Surfers and fishermen at dawn. 🧺 Saturday market.",
  "🐾 Adopt the street cat or dog you pet on 3 days. 💼 Grown-up children work a job and bring you gold and materials. 😊 Reputation per city: people greet you by name and give you a discount."
 ]
},
{
 "v": "5.74",
 "b": 195,
 "d": "2026-11-23",
 "es": [
  "🌆 Lima, Lima Norte, Trujillo, Cusco, Machu Picchu, México y España siguen la hora: de día las calles están llenas, al anochecer la gente se va a casa y de madrugada casi no queda nadie. Los domingos sale todo el mundo; España tiene siesta y cena tarde.",
  "🌙 Vendedores que solo abren de noche (anticuchos, picarones, emoliente, tacos, churros…) y, de 22:00 a 5:00, loquitos que buscan pleito. Su fuerza se adapta a la tuya.",
  "👂 La gente comenta lo que de verdad has hecho («¿Qué se dice por aquí?») y a veces cuchichea cuando pasas. 🤝 Cada día un vecino te pide un favor, y a veces te visitan en casa con un regalo.",
  "🐾 Gatos, perros y palomas por las calles: acarícialos con ⚔; las palomas vuelan si te acercas y el gato te sigue si le das pescado.",
  "🌸 Huerto por estaciones: 8 cultivos de temporada. Al cosechar un huerto se cosechan todos los que están listos y se vuelven a sembrar.",
  "🏡 Rutina de los hijos (escuela, jardín, cena y cama), cena en familia, diario de cada hijo y fotos de familia en la pared del salón.",
  "🏠 Volver a casa (▦ Atajos), buscador y filtro de oficio en el inventario, 🧺 Vida diaria (lista de compra con flecha, Bolsa de rescate cuando la mochila está llena, favor del día y avisos) y temporizador de 3 s en el modo foto."
 ],
 "en": [
  "🌆 Lima, North Lima, Trujillo, Cusco, Machu Picchu, Mexico and Spain follow the clock: streets are busy by day, people go home at dusk and hardly anyone is left late at night. On Sundays everyone is out; Spain has a siesta and late dinners.",
  "🌙 Vendors who only open at night (anticuchos, picarones, emoliente, tacos, churros…) and, from 22:00 to 5:00, nutters looking for a fight. Their strength adapts to yours.",
  "👂 People talk about what you have really done («What is the word around here?») and sometimes whisper as you pass. 🤝 Every day a neighbour asks you a favour, and sometimes they visit your house with a gift.",
  "🐾 Cats, dogs and pigeons on the streets: pet them with ⚔; pigeons fly off if you get close and the cat follows you if you give it fish.",
  "🌸 Seasonal garden: 8 seasonal crops. Harvesting one plot harvests every ripe plot and replants them.",
  "🏡 Children's routine (school, garden, dinner and bed), family dinner, a diary for each child and family photos on the living room wall.",
  "🏠 Go home (▦ Shortcuts), search and jobs filter in the bag, 🧺 Daily life (shopping list with arrow, Rescue bag when your bag is full, favour of the day and alerts) and a 3 s timer in photo mode."
 ]
},
{
 "v": "5.73",
 "b": 194,
 "d": "2026-11-21",
 "es": [
  "El desembarco en Foosha, Little Garden y Shells Town requiere una Fruta del Diablo, que aún no se puede conseguir.",
  "Desde nivel 500 sigue disponible la navegación por el Mar de Dawn."
 ],
 "en": [
  "Landing at Foosha, Little Garden and Shells Town requires a Devil Fruit, which cannot be obtained yet.",
  "Sailing the Dawn Sea remains available from level 500."
 ]
},
{
 "v": "5.72",
 "b": 193,
 "d": "2026-11-21",
 "es": [
  "Shells Town abre al este de Little Garden, en el mismo Mar de Dawn de 1.648 × 360 casillas.",
  "Desembarca en el muelle central y explora las calles de adoquín y el exterior de la Base 153. Puedes volver a tu embarcación desde el mismo muelle."
 ],
 "en": [
  "Shells Town opens east of Little Garden on the same 1,648 × 360 tile Dawn Sea map.",
  "Land at the central pier to explore the cobbled streets and the outside of the 153rd Branch Base. Return to your ship from the same pier."
 ]
},
{
 "v": "5.71",
 "b": 192,
 "d": "2026-11-21",
 "es": [
  "Luffy niño usa su nuevo sprite en Foosha y saluda cuando te acercas.",
  "En Ajustes → Sprites de Dawn puedes alternar entre los dos sprites de Alvida."
 ],
 "en": [
  "Young Luffy has a new sprite in Foosha and waves when you approach.",
  "Switch between Alvida’s two sprites in Settings → Dawn sprites."
 ]
},
{
 "v": "5.70",
 "b": 191,
 "d": "2026-11-21",
 "es": [
  "Mar de Dawn ampliado a 1.168 × 360 casillas. Little Garden aparece en el mapa con el desembarco cerrado.",
  "Desde nivel 500, Marina te da acceso a un bote que puedes manejar. Localiza el galeón, aborda y vence a la tripulación y a Alvida.",
  "Gana el mazo de Alvida para guerrero, registra a la tripulación en el bestiario y toma el timón del galeón."
 ],
 "en": [
  "The Dawn Sea covers 1,168 × 360 tiles. Little Garden is on the map with its landing closed.",
  "At level 500, Marina grants access to a boat you can steer. Find the galleon, board and defeat the crew and Alvida.",
  "Earn Alvida’s warrior mace, register the crew in the bestiary and take the galleon’s helm."
 ]
},
{
 "v": "5.69",
 "b": 190,
 "d": "2026-11-21",
 "es": [
  "🛠 Selva peruana: arreglado el error rojo «reading 'y'» al caminar, que congelaba el juego y parecía teletransportarte. El juego ya no se rompe en ningún mapa sin salida a pie."
 ],
 "en": [
  "🛠 Peruvian jungle: fixed the red error «reading 'y'» while walking, which froze the game and looked like teleporting. The game no longer breaks on any map without a walk-out exit."
 ]
},
{
 "v": "5.68",
 "b": 189,
 "d": "2026-11-20",
 "es": [
  "Selva peruana de 720 × 360 casillas: río, bosque de lupunas, cascada, aguajal, cocha y dos comunidades conectadas por senderos.",
  "Compra el billete de 10.000 de oro en Jorge Chávez, embarca por la Puerta 2 y regresa gratis con Daniela.",
  "Aprende y practica shipibo-konibo y asháninka con Luz y Elena."
 ],
 "en": [
  "720 × 360 Peruvian Amazon map: river, lupuna forest, waterfall, aguaje palms, oxbow lake and two communities connected by trails.",
  "Buy the 10,000 gold ticket at Jorge Chávez, board at Gate 2 and fly back free with Daniela.",
  "Learn and practice Shipibo-Konibo and Ashaninka with Luz and Elena."
 ]
},
{
 "v": "5.67",
 "b": 188,
 "d": "2026-11-20",
 "es": [
  "⚒ ▦ Atajos › ¿Qué hago ahora?: nueva sección de oficios. Primero Tala, Minería y Pesca (con tu herramienta equipada y sus casillas); al terminarlas te va mostrando el siguiente oficio, uno a uno, hasta los 68.",
  "➜ «Llévame» pone la flecha dorada donde practicar y «Ver en la Lupa» abre la guía de ese oficio."
 ],
 "en": [
  "⚒ ▦ Shortcuts › What do I do now?: new jobs section. First Woodcutting, Mining and Fishing (with your equipped tool and its slots); once done it shows the next job, one by one, up to all 68.",
  "➜ «Take me» sets the golden arrow where to practise and «See in Magnifier» opens that job's guide."
 ]
},
{
 "v": "5.66",
 "b": 187,
 "d": "2026-11-20",
 "es": [
  "▦ Barra de abajo más limpia: se quitan la casilla ＋ y el libro. Quedan hacha, poción, pico, caña, mochila y tu arma.",
  "💃 Bailes: los brazos se dibujan encima de la ropa con contorno y se aclaran con prendas negras, así se ve el movimiento con cualquier atuendo.",
  "✦ Armario › Auras: 5 auras nuevas con oro: Escarcha cristalina, Pacto carmesí, Humo de sombra, Prisma arcoíris y Fuegos fatuos."
 ],
 "en": [
  "▦ Cleaner bottom bar: the ＋ slot and the book are gone. Axe, potion, pickaxe, rod, bag and your weapon remain.",
  "💃 Dances: arms are drawn over clothes with an outline and brightened on black outfits, so the movement shows with any outfit.",
  "✦ Wardrobe › Auras: 5 new auras for gold: Crystal frost, Crimson pact, Shadow smoke, Rainbow prism and Will-o'-wisps."
 ]
},
{
 "v": "5.65",
 "b": 186,
 "d": "2026-11-20",
 "es": [
  "🐴 El botón de montura abre tus monturas compradas: elige la que quieras o cambia sin bajarte. En el online se ve la que llevas.",
  "🧪 Curas equilibradas: pociones como mucho el 40 % de tu vida (elixir 60 %); platos y bebidas como mucho el 25 % y con 20 s de espera (antes se podían comer sin parar y curaban miles).",
  "⛏ Las vetas y árboles nuevos de nivel alto vuelven a salir a los 3 s en el mismo sitio."
 ],
 "en": [
  "🐴 The mount button opens your purchased mounts: pick any or switch without getting off. Online players see the one you ride.",
  "🧪 Balanced healing: potions heal at most 40% of your HP (elixir 60%); dishes and drinks at most 25% with a 20 s cooldown (before they could be spammed for thousands).",
  "⛏ The new high-level veins and trees grow back after 3 s in the same spot."
 ]
},
{
 "v": "5.64",
 "b": 185,
 "d": "2026-11-20",
 "es": [
  "🛠 Arreglado el error rojo «id is not defined» al usar el Tónico de Fuerza (y cualquier tónico).",
  "🧪 Las pociones tienen 30 s de espera (curar, maná y tónicos por separado). La poción rápida puede ser cualquiera.",
  "🪓 Hachas, picos y cañas ahora se equipan en el inventario (Equipar). Talar, picar y pescar ya no es automático con ⚔: se pulsa su casilla.",
  "▦ Barra de abajo nueva: hacha · poción · pico · caña · ★ casilla libre (pon lo que quieras; mantén pulsado para cambiarla) · mochila · tu arma · misiones. La casilla brilla si tienes un árbol, una veta o agua al lado.",
  "⛏ 7 minerales y 7 maderas nuevas de nivel alto en Celestia, Altavela, el Velo Roto, Lima Norte, Cusco (Vinicunca) y México, con su icono en el mapa.",
  "⚒ 7 hachas, 7 picos y 7 cañas nuevas (nivel 170-450). Tala, Minería y Pesca suben hasta el nivel 120 (+30 con maestría).",
  "🐟 40 peces nuevos (bestiario y acuario), también en Perú, México y Japón. 🎣 Don Anselmo, el cebero de Puerto Coral: lombrices y cebo dorado para pescar más rápido y peces por oro o lombrices.",
  "🔎 Todo en la Lupa › Sistemas y en «Dónde conseguir» con flecha."
 ],
 "en": [
  "🛠 Fixed the red error «id is not defined» when using the Strength Tonic (and any tonic).",
  "🧪 Potions have a 30 s cooldown (healing, mana and tonics separately). The quick potion can be any of them.",
  "🪓 Axes, pickaxes and rods are now equipped in the bag (Equip). Chopping, mining and fishing are no longer automatic with ⚔: tap their slot.",
  "▦ New bottom bar: axe · potion · pickaxe · rod · ★ free slot (put anything; long-press to change) · bag · your weapon · quests. A slot glows when a tree, vein or water is next to you.",
  "⛏ 7 new high-level ores and 7 woods in Celestia, Altavela, the Broken Veil, North Lima, Cusco (Vinicunca) and Mexico, with their map icon.",
  "⚒ 7 new axes, 7 pickaxes and 7 rods (level 170-450). Woodcutting, Mining and Fishing go up to level 120 (+30 with mastery).",
  "🐟 40 new fish (bestiary and aquarium), also in Peru, Mexico and Japan. 🎣 Old Anselmo, Puerto Coral's bait seller: worms and golden bait to fish faster, and fish for gold or worms.",
  "🔎 Everything in Magnifier › Systems and «Where to get it» with an arrow."
 ]
},
{
 "v": "5.63",
 "b": 184,
 "d": "2026-11-20",
 "es": [
  "💃 Armario › Bailes: diez bailes nuevos con vista previa gratuita y compra permanente con el oro existente.",
  "🎭 Se usan en el botón de gestos y bailes de siempre. Animación de 32 cuadros, diez cuerpos y cuatro direcciones; se ven online y conservan tu pelo, ropa y aura."
 ],
 "en": [
  "💃 Wardrobe › Dances: ten new dances with free preview and permanent purchases using existing gold.",
  "🎭 Use the existing gestures and dances button. 32-frame animation, ten bodies and four directions; visible online, preserving your hair, clothing and aura."
 ]
},
 {
 "v": "5.62",
 "b": 183,
 "d": "2026-11-20",
 "es": [
  "⚓ Dawn / Villa Foosha: mapa de 720 × 360, pasto suave, molinos, Partys Bar, palmeras y tripulación de Shanks con cuerpos y animaciones nativas.",
  "🔒 La Capitana Marina de Puerto Coral explica el futuro requisito de una fruta del diablo. Viaje todavía cerrado: no cobra oro ni consume objetos.",
  "⚔ Piratas pendencieros de nivel 500 fuera del pueblo, con vida, EXP, oro y furia del equilibrio existente. Nivel máximo: 500. Escenario preparado para Romance Dawn; el capítulo completo llegará después."
 ],
 "en": [
  "⚓ Dawn / Foosha Village: 720 × 360 map, soft grass, windmills, Partys Bar, coastal palms and Shanks’s crew with native bodies and animation.",
  "🔒 Captain Marina in Puerto Coral explains the future Devil Fruit requirement. Voyage still closed: no gold charged or items consumed.",
  "⚔ Level-500 brawling pirates outside the village, using existing health, XP, gold and fury balance. Level cap: 500. Romance Dawn setting prepared; the full chapter comes later."
 ]
},
 {
  "v": "5.61",
  "b": 182,
  "d": "2026-11-20",
  "es": [
   "✦ Armario › Auras: seis auras de energía grandes. Prueba gratis, compra con oro, equipa o quita; colección permanente por personaje.",
   "🎨 Adaptadas al motor original, las cinco estructuras femeninas y cinco masculinas, los peinados y las cuatro direcciones. Visibles en multijugador; sin cambiar estadísticas."
  ],
  "en": [
   "✦ Wardrobe › Auras: six large energy auras. Preview for free, buy with gold, equip or remove; permanent collection per character.",
   "🎨 Fitted to the original engine, all five female and five male bodies, hairstyles and four directions. Visible in multiplayer; no stat changes."
  ]
 },
 {
  "v": "5.60",
  "b": 181,
  "d": "2026-11-20",
  "es": [
   "📔 El Diario del héroe ahora es un libro de verdad: portada de cuero con tu héroe dibujado, páginas de papel (dos a la vez en horizontal) y pasas página con las flechas, tocando el borde o deslizando el dedo, con animación de hoja."
  ],
  "en": [
   "📔 The Hero's diary is now a real book: leather cover with your hero drawn, paper pages (two at a time in landscape) and you turn pages with the arrows, by tapping the edge or swiping, with a page-flip animation."
  ]
 },
 {
  "v": "5.59",
  "b": 180,
  "d": "2026-11-20",
  "es": [
   "📔 Diario del héroe (▦ Atajos): un libro que se escribe solo con tus hazañas reales (jefes vencidos, cada 50 niveles, pareja, hijos, formas, fusiones y marcos). Tus amigos online pueden leer tus últimas páginas."
  ],
  "en": [
   "📔 Hero's diary (▦ Shortcuts): a book that writes itself with your real deeds (bosses defeated, every 50 levels, partner, children, forms, fusions and frames). Your online friends can read your latest pages."
  ]
 },
 {
  "v": "5.58",
  "b": 179,
  "d": "2026-11-20",
  "es": [
   "🧭 ¿Qué hago ahora? (▦ Atajos): tu misión, dónde subir de nivel y qué pasa ahora en el mundo.",
   "▦ Atajos por pestañas: Todo, Combate, Online y social, Ayuda y menús.",
   "🔴 Puntito rojo en lo que tiene algo nuevo (correo, cofre de la isla, impuesto, invitaciones, linterna, hilos para tejer).",
   "💡 Explicación corta la primera vez que abres cada sistema.",
   "🎁 Regalo diario (racha de 7 días) y regalo semanal."
  ],
  "en": [
   "🧭 What do I do now? (▦ Shortcuts): your quest, where to level up and what is happening in the world now.",
   "▦ Shortcuts in tabs: All, Combat, Online & social, Help & menus.",
   "🔴 Red dot on whatever has something new (mail, island chest, tax, invitations, lantern, threads to weave).",
   "💡 Short explanation the first time you open each system.",
   "🎁 Daily gift (7-day streak) and weekly gift."
  ]
 },
 {
  "v": "5.57",
  "b": 178,
  "d": "2026-11-20",
  "es": [
   "⚡ Despertar Dorado guardado en 🌀 Transformaciones (próximamente): Fase 1 · Despertar (pelo dorado y erizado), Fase 2 · Chispa del Hilo (puntas altas, aura dorada con hilos de luz y chispas) y Fase 3 · Corona de Luz (pelo hasta la cintura y mucha electricidad). Aún no se puede conseguir; sus poderes y su fuerza son un misterio.",
   "🔎 Lupa › Sistemas: entrada del Despertar Dorado."
  ],
  "en": [
   "⚡ Golden Awakening stored in 🌀 Transformations (coming soon): Phase 1 · Awakening (golden spiky hair), Phase 2 · Spark of the Thread (tall spikes, golden aura with threads of light and sparks) and Phase 3 · Crown of Light (waist-long hair and lots of electricity). It cannot be obtained yet; its powers and strength are a mystery.",
   "🔎 Magnifier › Systems: Golden Awakening entry."
  ]
 },
 {
  "v": "5.56",
  "b": 177,
  "d": "2026-11-20",
  "es": [
   "🌐 Modos online: 10 modos nuevos repartidos en Competir, Juntos y Visitar y escribir.",
   "🧵 Telar de recuerdos: cada jefe vencido deja un hilo; en el telar de tu casa tejes un tapiz con tu historia, que tus amigos pueden visitar.",
   "🌙 Sueños de cada noche: el Mundo de los Sueños cambia cada noche (al revés, rosa, de estrellas o de papel); tu mascota habla y hay 5 estrellas que recoger.",
   "🌑 Tu sombra ladrona: a veces tu sombra se despega, se lleva oro y huye. Atrápala y te lo devuelve con propina.",
   "🎨 Colores perdidos: cada día el Lienzo en Blanco borra 3 zonas del mundo; repíntalas caminando por ellas. Tinta, la aprendiz de Mael, cambia los pigmentos.",
   "🕰 Recuerdo del Velo: visita Albor recién fundada hace 5.000 años, ayuda a Miren a plantar el primer árbol y aparece el Árbol de los Fundadores en el presente.",
   "🍾 Cartas en botella: tira un mensaje al mar; le llega a otro jugador en una playa y puede contestarte.",
   "🎲 Pueblo del día: un reto distinto cada día en un pueblo (lluvia de monedas, día del baile o día del verso).",
   "🐾 Mascota con oficio: tu mascota aprende el oficio que haces con ella y te ayuda en él.",
   "🏮 Linternas de deseos: cada semana sueltas una linterna; el deseo más pedido se cumple para todos.",
   "🌉 Puentes entre islas: entre todos los jugadores se construyen el Puente de Nhar y el Puente de Brasa.",
   "🏇 Jinetes del correo: relevos de 1 a 4 jugadores de Albor a Puerto Coral, con ranking semanal.",
   "🎭 Teatro en vivo: representa una obra con otros jugadores en el escenario de Albor; el público vota.",
   "🏖 Esculturas de arena en la playa de Puerto Coral, con concurso semanal votado.",
   "🐉 Torneo de dragones: la Carrera de Dragones con ranking semanal online.",
   "🍳 Duelo de cocina contra otro jugador o el chef Bruno, con jurado.",
   "🔎 Lupa › Sistemas: una entrada para cada novedad."
  ],
  "en": [
   "🌐 Online modes: 10 new modes spread over Compete, Together and Visit and write.",
   "🧵 Loom of memories: each defeated boss leaves a thread; on your house loom you weave a tapestry of your story, which your friends can visit.",
   "🌙 A dream every night: the Dream World changes each night (upside-down, pink, starry or paper); your pet talks and there are 5 stars to collect.",
   "🌑 Your thieving shadow: sometimes your shadow comes loose, takes gold and runs away. Catch it and it returns it with a tip.",
   "🎨 Lost colours: every day the Blank Canvas erases 3 zones of the world; repaint them by walking through. Tinta, Mael's apprentice, trades the pigments.",
   "🕰 Veil memory: visit Albor newly founded 5,000 years ago, help Miren plant the first tree and the Founders' Tree appears in the present.",
   "🍾 Messages in a bottle: throw a message into the sea; it washes up for another player, who can reply.",
   "🎲 Town of the day: a different challenge each day in one town (coin rain, dance day or verse day).",
   "🐾 Pet with a job: your pet learns the job you do with it and helps you in it.",
   "🏮 Wish lanterns: each week you release a lantern; the most requested wish comes true for everyone.",
   "🌉 Bridges between islands: all players together build the Nhar Bridge and the Brasa Bridge.",
   "🏇 Relay riders: 1 to 4 player relays from Albor to Puerto Coral, with a weekly ranking.",
   "🎭 Live theatre: perform a play with other players on the Albor stage; the audience votes.",
   "🏖 Sand sculptures on the Puerto Coral beach, with a weekly voted contest.",
   "🐉 Dragon tournament: the Dragon Race with a weekly online ranking.",
   "🍳 Cooking duel against another player or chef Bruno, with a jury.",
   "🔎 Magnifier › Systems: one entry for each new feature."
  ]
 },
 {
  "v": "5.55",
  "b": 176,
  "d": "2026-11-20",
  "es": [
   "🌐 Modos online reunidos en ▦ Atajos › 🌐 en tres grupos (Competir, Juntos, Visitar y escribir), con todos los modos nuevos.",
   "🏳 Conquista de territorios: un estandarte en cada pueblo. Sábados y domingos los gremios lo asaltan (60 s junto al estandarte contra 4 oleadas). El gremio con más puntos es el dueño la semana siguiente: su bandera sale en el mapa y sus miembros cobran el impuesto del mercado cada día.",
   "🐫 Caravanas online: la caravana que escoltas se ve en el online y los jugadores en modo bandido 🏴 pueden asaltarla con ⚔ (si la vacían, se llevan el botín). Los escoltas pueden golpear a los bandidos.",
   "🏮 Festival en vivo cada sábado a las 20:00 de Lima en Asakusa (Japón): torre yagura, gente bailando en corro, fuegos artificiales, Bon Odori con el taiko y concurso de disfraces votado por los jugadores.",
   "🍜 Restaurante compartido en Aldea Albor: ábrelo con hasta 2 socios online, cocina en los fogones y sirve en las mesas; sube a nivel 5 con más mesas y decoración. En equipo, más rápido y +50 % de propinas.",
   "📬 Correo con regalos: cartas, oro y objetos a quien hayas visto online o a tu gremio, aunque no esté conectado. Las trae el Cartero del cielo volando.",
   "🎟 Apuestas en el Coliseo: apuesta Fichas del Coliseo por un jugador que pelea en PvP; si derriba a otro ganas el doble. Mientras apuestas eres espectador.",
   "🐾 Cazar a la presa: un jugador se convierte en la Bestia del Telar y los demás (hasta 8) la cazan con ⚔ durante 150 s.",
   "🚢 Oficio nuevo: Pescador de altura (Capitán Orza, Puerto Coral). Barco con el joystick, red para los bancos de peces y pulso con peces gigantes. 8 peces nuevos.",
   "⛏ Oficio nuevo: Arqueólogo en Chan Chan (Trujillo) y Chichén Itzá (México): pala, pincel y mesa de restauración. 8 piezas para tu museo, que los jugadores online pueden visitar.",
   "🔎 Misterio en el tren nocturno: en el tren bala de noche, busca 3 pistas, interroga a 4 pasajeros y acusa al culpable.",
   "🌸 Estaciones del año: cada estación trae un pez de temporada, un plato y un accesorio (orejeras, sombrilla wagasa, máscara de zorro, orejas de tanuki) en el puesto de Tsubaki, y su paisaje en Japón.",
   "🔎 Lupa › Sistemas: una entrada para cada novedad."
  ],
  "en": [
   "🌐 Online modes gathered in ▦ Shortcuts › 🌐 in three groups (Compete, Together, Visit and write), with all the new modes.",
   "🏳 Territory conquest: a banner in every town. On Saturdays and Sundays guilds assault it (60 s by the banner against 4 waves). The guild with the most points owns it the following week: its flag shows on the map and its members collect the market tax every day.",
   "🐫 Online caravans: the caravan you escort shows online and players in bandit mode 🏴 can raid it with ⚔ (if they empty it, they take the loot). Escorts can hit the bandits.",
   "🏮 Live festival every Saturday at 20:00 Lima time in Asakusa (Japan): yagura tower, people dancing in a ring, fireworks, Bon Odori with the taiko and a costume contest voted by the players.",
   "🍜 Shared restaurant in Albor Village: open it with up to 2 online partners, cook at the stoves and serve at the tables; it reaches level 5 with more tables and decoration. As a team, faster and +50% tips.",
   "📬 Mail with gifts: letters, gold and items to anyone you have seen online or to your guild, even if they are offline. The Sky Courier flies them over.",
   "🎟 Coliseum bets: bet Coliseum tokens on a player fighting in PvP; if they down another you win double. While betting you are a spectator.",
   "🐾 Hunt the prey: one player becomes the Loom Beast and the others (up to 8) hunt it with ⚔ for 150 s.",
   "🚢 New job: Deep-sea fisher (Captain Orza, Puerto Coral). Boat with the joystick, net for the schools of fish and a tug-of-war with giant fish. 8 new fish.",
   "⛏ New job: Archaeologist at Chan Chan (Trujillo) and Chichén Itzá (Mexico): shovel, brush and restoration table. 8 pieces for your museum, which online players can visit.",
   "🔎 Night train mystery: on the bullet train at night, find 3 clues, question 4 passengers and accuse the culprit.",
   "🌸 Seasons of the year: each season brings a seasonal fish, a dish and an accessory (earmuffs, wagasa parasol, fox mask, tanuki ears) at Tsubaki's stall, and its landscape in Japan.",
   "🔎 Magnifier › Systems: one entry for each new feature."
  ]
 },
 {
  "v": "5.54",
  "b": 175,
  "d": "2026-11-19",
  "es": [
   "⭐ La «clase avanzada» pasa a ser el Tercer despertar (nivel 500), después de la Ascensión (190) y la Evolución de clase (240). Tiene nombres nuevos (Guardián del Telar, Tejedor de Runas, Filo Invisible…) y pide la evolución hecha. Se ve en ▦ Atajos › 📚 Pasivas con los tres pasos.",
   "🔎 Lupa › Sistemas ordenada: una entrada para cada novedad (facciones, isla, eclipse, fusiones, árbol, Coloso, carrera, pesca en hielo, cazadores…), con flecha dorada cuando hay un sitio al que ir."
  ],
  "en": [
   "⭐ The «advanced class» becomes the Third awakening (level 500), after the Ascension (190) and the Class evolution (240). It has new names (Loom Guardian, Rune Weaver, Invisible Edge…) and needs the evolution done. Shown in ▦ Shortcuts › 📚 Passives with the three steps.",
   "🔎 Magnifier › Systems tidied: one entry for each new feature (factions, island, eclipse, fusions, tree, Colossus, race, ice fishing, hunters…), with a golden arrow when there is a place to go."
  ]
 },
 {
  "v": "5.53",
  "b": 174,
  "d": "2026-11-19",
  "es": [
   "🌐 Modos online en ▦ Atajos: gremios, guerra de facciones, torneo de formas, Coloso, isla flotante y hermandad de sangre en un solo sitio.",
   "⚔ Guerra de facciones: Vigías del Alba contra Hijos del Lienzo en Blanco. Tus monstruos suman a tu bando y a su región; el mapa se pinta del color de quien domina. El bando ganador de la semana recibe marco, 400.000 de oro y +5 % de experiencia.",
   "🩸 Hermandad de sangre con otro jugador: juntos, +15 % de daño y un ataque doble cada 8 s.",
   "🏝 Isla flotante propia (nivel 200): 5 niveles, cofre diario, y tus amigos online la pueden visitar.",
   "🌑 Eclipse del Telar: algunos días durante una hora todos los monstruos entran en Furia y dan ×2,5 de experiencia, oro y botín.",
   "⭐ Clases avanzadas (nivel 500): cada clase elige una de dos ramas. 📚 Biblioteca del Telar: 24 libros con pasivas para todas las formas (▦ Atajos › 📚 Pasivas).",
   "👪 Herencia de formas: tus hijos heredan tu forma y, al crecer, la fusionan con la suya si forman una fusión.",
   "🐉 Carrera de dragones en Altavela (juez Ignis): 10 anillos en el cielo; bajar de 60 s da el marco «Jinete del cielo»."
  ],
  "en": [
   "🌐 Online modes in ▦ Shortcuts: guilds, faction war, forms tournament, Colossus, floating island and blood brotherhood in one place.",
   "⚔ Faction war: Dawn Watchers vs Children of the Blank Canvas. Your monsters add to your side and their region; the map is painted the colour of whoever dominates. The week's winning side gets a frame, 400,000 gold and +5% experience.",
   "🩸 Blood brotherhood with another player: together, +15% damage and a double attack every 8 s.",
   "🏝 Your own floating island (level 200): 5 levels, daily chest, and your online friends can visit it.",
   "🌑 Loom Eclipse: some days for an hour all monsters enter Fury and give ×2.5 experience, gold and loot.",
   "⭐ Advanced classes (level 500): each class chooses one of two branches. 📚 Loom Library: 24 books with passives for all forms (▦ Shortcuts › 📚 Passives).",
   "👪 Form inheritance: your children inherit your form and, as they grow, fuse it with theirs if they make a fusion.",
   "🐉 Dragon race in Altavela (judge Ignis): 10 rings in the sky; under 60 s gives the «Sky rider» frame."
  ]
 },
 {
  "v": "5.52",
  "b": 173,
  "d": "2026-11-19",
  "es": [
   "🧵 Nueva transformación a la vista en 🌀 Transformaciones: Tejedor Primordial (nivel 1000, aún no se puede conseguir). El cuerpo se vuelve negro como el Lienzo, el pelo es hilo blanco como una nube, sonrisa blanca y la rueca de los Tejedores como escudo."
  ],
  "en": [
   "🧵 New transformation in sight in 🌀 Transformations: Primordial Weaver (level 1000, cannot be obtained yet). The body turns black like the Canvas, the hair is white thread like a cloud, a white grin and the Weavers' spinning wheel as a shield."
  ]
 },
 {
  "v": "5.51",
  "b": 172,
  "d": "2026-11-19",
  "es": [
   "🖌🐉 Fusión Boceto de Fuego (eco + dragón): el dragón dibujado a tinta con llamas. +11 / +25 / +35 / +43 % de ataque (un 1 % más que el Dragón de Hielo), 5 poderes y ataque «Trazo de Fuego».",
   "🪽👻 Fusión Ángel de Niebla (alado + fantasma): alas pálidas, aureola rota y cuerpo de niebla. +10 / +30 / +42 % de ataque y ataque «Diluvio de Plumas».",
   "🌳 Cada fusión tiene su propia maestría (1-12) y su árbol de poderes. Piden las dos formas en maestría 12 y nivel 500, y se ven en el online.",
   "🔥 Furia: los enemigos de nivel 400 o más se transforman al bajar de la mitad de vida (los jefes al 60 %): aura roja, más ataque y defensa.",
   "⚔ Los cazadores de portales se transforman en los duelos: Furia Desatada, Forma Rocosa, Forma Maga, Glacial, Ciclón, Marea, Sombría o Tormenta.",
   "👪 Cada hijo (y nieto, bisnieto…) elige su propia forma al hacerse mayor y se transforma al pelear a tu lado."
  ],
  "en": [
   "🖌🐉 Fire Sketch fusion (echo + dragon): the dragon drawn in ink with flames. +11 / +25 / +35 / +43% attack (1% more than the Ice Dragon), 5 powers and «Fire Stroke» attack.",
   "🪽👻 Mist Angel fusion (winged + ghost): pale wings, a broken halo and a mist body. +10 / +30 / +42% attack and «Feather Deluge» attack.",
   "🌳 Each fusion has its own mastery (1-12) and power tree. They need both forms at mastery 12 and level 500, and they show online.",
   "🔥 Fury: level 400+ enemies transform when below half HP (bosses at 60%): red aura, more attack and defence.",
   "⚔ Portal hunters transform in duels: Unleashed Fury, Rock Form, Mage Form, Glacial, Cyclone, Tide, Shadow or Storm.",
   "👪 Each child (and grandchild, great-grandchild…) chooses their own form when they grow up and transforms when fighting beside you."
  ]
 },
 {
  "v": "5.50",
  "b": 171,
  "d": "2026-11-19",
  "es": [
   "🌳 Árbol de poderes (▦ Atajos › 🌳): cada rango de maestría desde el 3 da un punto. Sube los 3 poderes de cada forma y aprende su poder de ataque con dibujo propio, que salta solo al golpear: Garras de la Luna, Cadenas del Velo, Enjambre de Murciélagos, Aliento de Brasa, Lanza del Alba, Trazo Final, Estacas de Hielo y Aliento Glacial.",
   "🌐 Jefe mundial: el Coloso del Telar aparece sábados y domingos en las Llanuras Doradas. Ranking semanal online de daño (Ulrich, el heraldo); el top 10 gana marco, título «Rompehilos» y 1.000.000 de oro.",
   "🏆 Torneo de transformaciones (🌀 Transformaciones › Torneo de formas): duelos PvP online en los que los dos vais transformados. Temporada mensual; el top 3 gana marco, título y 2.000.000 de oro.",
   "🏚 Sótano en tu casa: taller (banco de trabajo y herrería) y sala de trofeos con cada jefe que has vencido.",
   "🎣 Pesca en el hielo en los Picos Helados: 6 peces nuevos, el Pez Escarcha Dorado es muy raro.",
   "🗺 Diario de viaje (Bitácora › Diario): una postal por país y mundo; al completarlo, título «Trotamundos», marco «Postal» y 1.000.000 de oro. Nuevos sellos de Perú, México y España.",
   "✨ Mascotas: nueva evolución Mítico (vínculo 600) con aura dorada y corona."
  ],
  "en": [
   "🌳 Power tree (▦ Shortcuts › 🌳): each mastery rank from 3 gives a point. Raise each form's 3 powers and learn its attack power with its own drawing, which triggers on hit: Moon Claws, Veil Chains, Bat Swarm, Ember Breath, Dawn Spear, Final Stroke, Ice Stakes and Glacial Breath.",
   "🌐 World boss: the Loom Colossus appears on Saturdays and Sundays in the Golden Plains. Online weekly damage ranking (Ulrich, the herald); the top 10 win a frame, the «Threadbreaker» title and 1,000,000 gold.",
   "🏆 Transformation tournament (🌀 Transformations › Forms tournament): online PvP duels where both of you are transformed. Monthly season; the top 3 win a frame, title and 2,000,000 gold.",
   "🏚 Basement in your house: workshop (workbench and smithing) and a trophy room with every boss you have defeated.",
   "🎣 Ice fishing in the Frozen Peaks: 6 new fish; the Golden Frost Fish is very rare.",
   "🗺 Travel diary (Logbook › Diary): one postcard per country and world; complete it for the «Globetrotter» title, «Postcard» frame and 1,000,000 gold. New stamps for Peru, Mexico and Spain.",
   "✨ Pets: new Mythic evolution (bond 600) with a golden aura and crown."
  ]
 },
 {
  "v": "5.49",
  "b": 170,
  "d": "2026-11-19",
  "es": [
   "🐉❄ Fusión Dragón de Hielo en 🌀 Transformaciones › Fusiones: necesitas el dragón y el Guardián de Hielo en maestría 12 y nivel 500. Mitad +10 %, Híbrida +24 %, 2.0 +34 %, Plena +42 % de ataque: la forma más fuerte. El pelo y el dragón son siempre celestes, uses el pelo que uses.",
   "📈 Maestría hasta el rango 12 y el doble de rápida: 2 puntos por monstruo, 4 por élite y 15 por jefe (150 por rango).",
   "⚡ Cada transformación tiene 3 poderes propios mientras estás transformado (por ejemplo, el lobo: Olfato de presa, Furia de la manada y Regeneración lunar).",
   "★ Cazadores de recompensas también en Lima, Trujillo, México, España y Japón, con carteles propios de cada país. Las marcas se juntan con las de Vera.",
   "🌐 Arreglo: los demás jugadores del online ahora ven tu transformación (antes no se veía).",
   "📖 Nivel 500: nuevo capítulo de las Crónicas del Vínculo, «El hilo que aprende»."
  ],
  "en": [
   "🐉❄ Ice Dragon fusion in 🌀 Transformations › Fusions: you need the dragon and the Ice Guardian at mastery 12 and level 500. Half +10%, Hybrid +24%, 2.0 +34%, Full +42% attack: the strongest form. Hair and dragon are always sky-blue, whatever hair you use.",
   "📈 Mastery up to rank 12 and twice as fast: 2 points per monster, 4 per elite and 15 per boss (150 per rank).",
   "⚡ Every transformation has 3 powers of its own while transformed (e.g. the wolf: Prey scent, Pack fury and Lunar regeneration).",
   "★ Bounty hunters also in Lima, Trujillo, Mexico, Spain and Japan, with each country's own posters. Marks add up with Vera's.",
   "🌐 Fix: other online players now see your transformation (it did not show before).",
   "📖 Level 500: new Chronicles of the Bond chapter, «The thread that learns»."
  ]
 },
 {
  "v": "5.48",
  "b": 169,
  "d": "2026-11-19",
  "es": [
   "🛡 Sede del gremio (Atajos › Gremios › «Ir a la sede»): un salón que decoran todos los miembros, con el estandarte de tu gremio y un tablón con misiones semanales comunes.",
   "⚔ Guerra semanal de gremios: 1 punto por monstruo y 25 por jefe. El gremio ganador de la semana recibe el marco «Gremio campeón», el Estandarte del gremio campeón y 500.000 de oro por miembro.",
   "❄🐉 Monturas nuevas: Lobo de Escarcha (Guardián de Hielo en rango 10) y Draco de Brasa volador (dragón en rango 10).",
   "📷 Oficio nuevo en Machu Picchu: Fotógrafo de fauna. Acércate despacio a los animales y haz la foto con ⚔. Álbum de 10 especies (2 raras); al completarlo, montura Cóndor dorado. Marco, colibrí y título.",
   "🌦 El clima cambia el combate: la nieve refuerza el hielo, el sol el fuego, la tormenta el rayo y la lluvia el agua (+10 % de daño con tu elemento).",
   "★ Cazador de recompensas: Vera (Aldea Albor) cuelga 3 carteles de «se busca» al día. Objetivos élite con flecha roja; marcas de cazador para marco, halcón, sombrero y corcel.",
   "🍲 Cocina en familia: en tu casa, con tu pareja o tus hijos, usa los fogones. Platos más fuertes que la comida normal (30 min)."
  ],
  "en": [
   "🛡 Guild hall (Shortcuts › Guilds › «Go to the hall»): a hall every member decorates, with your guild banner and a board with shared weekly missions.",
   "⚔ Weekly guild war: 1 point per monster and 25 per boss. The week's winning guild gets the «Champion guild» frame, the Champion guild banner and 500,000 gold per member.",
   "❄🐉 New mounts: Frost Wolf (Ice Guardian at rank 10) and flying Ember Drake (dragon at rank 10).",
   "📷 New job in Machu Picchu: Wildlife photographer. Approach animals slowly and take the photo with ⚔. Album of 10 species (2 rare); complete it for the Golden condor mount. Frame, hummingbird and title.",
   "🌦 Weather changes combat: snow strengthens ice, sun fire, storm lightning and rain water (+10% damage with your element).",
   "★ Bounty hunter: Vera (Albor Village) hangs 3 «wanted» posters a day. Elite targets with a red arrow; hunter marks for a frame, falcon, hat and steed.",
   "🍲 Family cooking: at home, with your partner or kids, use the stove. Dishes stronger than normal food (30 min)."
  ]
 },
 {
  "v": "5.47",
  "b": 168,
  "d": "2026-11-19",
  "es": [
   "❄ Transformación nueva: Guardián de Hielo (nivel 450), igual de fuerte que el dragón. Nilo te avisa → Hilde, Vigía del Glaciar (Gruta Congelada, Picos Helados) → 8 Núcleos de Escarcha del Gólem de Escarcha → vence al Rey del Invierno Eterno y trae 20 Hielo Eterno y 5 Cristales Rúnicos → ritual de la escarcha.",
   "❄ Mitad (+6 %) → Forma de Hielo con corona y placas de hielo (+16 %) → Forma de Cristal 2.0 con esquirlas en la espalda (+26 %, rango 5) → Forma plena con escarcha que cae (+32 %). 4 habilidades: Lanzas de Hielo, Ventisca, Deslizamiento Helado y Prisión de Escarcha.",
   "🐺🐉 El pelo, las escamas y los cristales de las transformaciones ahora se ven encima de tu armadura o cosmético: el lobo híbrido lleva melena y mechones sobre la ropa y sus orejas ya no las tapa ningún casco ni sombrero.",
   "🛡 Gremios online en ▦ Atajos: funda uno (nombre, sigla y emblema), busca y únete (hasta 30), chat del gremio, lista de miembros y donaciones para subir de nivel (+1 % de experiencia y oro de monstruos por nivel, hasta 10 %). Tu sigla sale junto a tu nombre en el online. Necesitan internet (wifi o datos)."
  ],
  "en": [
   "❄ New transformation: Ice Guardian (level 450), as strong as the dragon. Nilo alerts you → Hilde, Glacier Watcher (Frozen Grotto, Frozen Peaks) → 8 Frost Cores from the Frost Golem → defeat the Eternal Winter King and bring 20 Eternal Ice and 5 Rune Crystals → frost ritual.",
   "❄ Half (+6%) → Ice Form with crown and ice plates (+16%) → Crystal Form 2.0 with shards on the back (+26%, rank 5) → Full form with falling frost (+32%). 4 skills: Ice Lances, Blizzard, Ice Slide and Frost Prison.",
   "🐺🐉 Transformation fur, scales and crystals now show over your armour or cosmetic: the hybrid wolf has a mane and tufts over the clothes and no helmet or hat covers its ears anymore.",
   "🛡 Online guilds in ▦ Shortcuts: found one (name, tag and emblem), search and join (up to 30), guild chat, member list and donations to level up (+1% monster experience and gold per level, up to 10%). Your tag shows next to your name online. They need internet (wifi or data)."
  ]
 },
 {
  "v": "5.46",
  "b": 167,
  "d": "2026-11-19",
  "es": [
   "🐎 Oficio nuevo en Trujillo: Domador de caballos de paso. Entra al corral, acércate al potrillo y sigue sus señales ◀ ▶ para ganarte su confianza; doma 3 antes de que acabe el tiempo.",
   "✉ Oficio nuevo en Celestia (Isla del Alba): Cartero del cielo. Métete en la corriente de viento del color de la carta, vuela sobre el vacío recogiendo plumas (propina), entrega con ⚔ en el buzón y vuelve por la corriente blanca.",
   "🎁 Recompensas nuevas: marcos Marinera y Correo celeste, mascotas Potrillo de paso y Nube mensajera, y los títulos Domador de Oro y Mensajero de las Nubes (nivel 50). Además +0,1 % de defensa y +0,1 % de crítico."
  ],
  "en": [
   "🐎 New job in Trujillo: Paso horse tamer. Enter the corral, get close to the colt and follow its ◀ ▶ cues to win its trust; tame 3 before time runs out.",
   "✉ New job in Celestia (Isle of Dawn): Sky courier. Step into the wind current of the letter colour, fly over the void collecting feathers (tips), deliver with ⚔ at the mailbox and come back on the white current.",
   "🎁 New rewards: Marinera and Sky mail frames, Paso foal and Messenger cloud pets, and the Golden Tamer and Messenger of the Clouds titles (level 50). Plus +0.1% defence and +0.1% crit."
  ]
 },
 {
  "v": "5.45",
  "b": 166,
  "d": "2026-11-19",
  "es": [
   "🐉 Las escamas del dragón ahora salen encima de tu ropa o armadura, sea cual sea: en la Forma Híbrida en brazos y hombros, y en el Híbrido 2.0 también en el pecho y las piernas, del color de tu pelo."
  ],
  "en": [
   "🐉 Dragon scales now appear over your clothes or armour, whatever you wear: in the Hybrid Form on arms and shoulders, and in Hybrid 2.0 also on the chest and legs, in your hair colour."
  ]
 },
 {
  "v": "5.44",
  "b": 165,
  "d": "2026-11-19",
  "es": [
   "🪽 Transformación Alado Caído (nivel 230): Nilo te avisa → Brisa → 12 Plumas del Alba y 8 Aureolas Rotas → vence a Seraviel → ritual de las plumas. Mitad (aureola rota y alitas) → Forma (alas de plumas, una gris) → Forma plena (alas grandes y plumas que caen).",
   "🖌 Transformación Eco sin Pintar (nivel 360): Nilo te avisa → Mael → 12 Tintas Vivas y 4 Pigmentos Puros → vence al Eco del Vencido → ritual del pincel. Mitad (gotas de tinta) → Forma (piel de boceto) → Forma plena (todo en blanco y negro como un dibujo).",
   "💪 Casi tan fuertes como el dragón (1-2 % menos): Alado +24 % / +30 % de ataque y velocidad; Eco +25 % / +31 % de ataque y esquiva. 4 habilidades propias cada una. Se guardan con tus demás formas; guía e historia en la Lupa › Subrazas."
  ],
  "en": [
   "🪽 Fallen Winged transformation (level 230): Nilo alerts you → Brisa → 12 Dawn Feathers and 8 Broken Halos → defeat Seraviel → feather ritual. Half (broken halo, little wings) → Form (feathered wings, one grey) → Full form (big wings, falling feathers).",
   "🖌 Unpainted Echo transformation (level 360): Nilo alerts you → Mael → 12 Living Inks and 4 Pure Pigments → defeat the Echo of the Vanquished → brush ritual. Half (ink drops) → Form (sketch skin) → Full form (all black and white like a drawing).",
   "💪 Almost as strong as the dragon (1-2% less): Winged +24% / +30% attack and speed; Echo +25% / +31% attack and dodge. 4 skills each. Saved with your other forms; guide and story in Magnifier › Subraces."
  ]
 },
 {
  "v": "5.43",
  "b": 164,
  "d": "2026-11-19",
  "es": [
   "🐙 Oficio nuevo Takoyakero (Dōtonbori, Osaka): plancha de 9 huecos, masa → vuelta → al plato, con clientes que esperan. 🎆 Oficio nuevo Pirotécnico del río (Asakusa): carcasa del color pedido al tubo que brilla, y fuegos en el cielo.",
   "🎁 Los 5 oficios de Japón dan +0,1 % de defensa, +0,1 % de crítico y recompensas: 7 marcos de retrato con diseño (Sakura, Gran Ola, Neón de Tokio, Farolillo rojo, Hanabi, Koi dorado, Dragón de oro), 5 mascotas japonesas (kitsune blanca, grulla, shiba, tanuki, maneki-neko) y 2 monturas (Ciervo de Nara, Kirin dorado).",
   "🌳 Bonsái en casa: pódalo una vez al día; crece y da muebles zen. 🏆 Torneo de pesca en barca en Asakusa contra 3 pescadores.",
   "🎂 Cumpleaños de tus hijos y parejas: aviso, felicitación con tarta y regalos que les encantan. 🐉 Montar en tu dragón: tu pareja e hijos que te acompañan suben a tu lomo."
  ],
  "en": [
   "🐙 New job Takoyaki cook (Dōtonbori, Osaka): 9-hole griddle, batter → flip → plate, with waiting customers. 🎆 New job River fireworks master (Asakusa): shell of the asked colour to the glowing tube, and fireworks in the sky.",
   "🎁 The 5 Japan jobs give +0.1% defense, +0.1% crit and rewards: 7 designed portrait frames (Sakura, Great Wave, Tokyo Neon, Red lantern, Hanabi, Golden koi, Golden dragon), 5 Japanese pets (white kitsune, crane, shiba, tanuki, maneki-neko) and 2 mounts (Nara deer, Golden kirin).",
   "🌳 Bonsai at home: prune it once a day; it grows and gives zen furniture. 🏆 Boat fishing tournament in Asakusa against 3 fishers.",
   "🎂 Birthdays for your kids and partners: a notice, congratulations with cake and gifts they love. 🐉 Dragon riding: your partner and kids who are with you ride on your back."
  ]
 },
 {
  "v": "5.42",
  "b": 163,
  "d": "2026-11-19",
  "es": [
   "🐉 Dragón Híbrido 2.0: escamas en toda la cara (mezcladas con tu piel), el cuerpo y el torso, ojos encendidos, colmillos, cresta de púas y cuernos largos, todo del color de tu pelo. +26 % de ataque (20 % más que la Mitad Dragón), +10 % de vida y +8 % de defensa.",
   "Se desbloquea con la forma de dragón en rango 5 (venciendo enemigos transformado). Toca 🐉: normal → híbrida → híbrido 2.0 → dragón a cuatro patas. Guía en la Lupa › Subrazas y Sistemas."
  ],
  "en": [
   "🐉 Dragon Hybrid 2.0: scales on the whole face (blended with your skin), body and torso, glowing eyes, fangs, a spiked crest and long horns, all in your hair colour. +26% attack (20% more than Half-Dragon), +10% HP and +8% defense.",
   "Unlocks with the dragon form at rank 5 (defeating enemies while transformed). Tap 🐉: normal → hybrid → hybrid 2.0 → four-legged dragon. Guide in Magnifier › Subraces and Systems."
  ]
 },
 {
  "v": "5.41",
  "b": 162,
  "d": "2026-11-19",
  "es": [
   "🌀 Tus formas se guardan: lobo, fantasma, vampiro y dragón que consigas se quedan para siempre. Elige cuál usar en 🌀 Transformaciones; cada una guarda su rango. Corvel te hace el ritual de las que te faltan aunque ya tengas otra. La Poción de Sangre Limpia solo te quita la que llevas.",
   "🐉 Forma Híbrida del dragón: escamas en la piel y alas grandes, +16 % de ataque (10 % más que la Mitad Dragón). Toca 🐉: normal → híbrida → dragón a cuatro patas.",
   "🐺 Arreglado: el lobo a cuatro patas no se veía (se quedaba en híbrido). Ahora se ve, también en el online.",
   "💪 El porcentaje de cada forma es fijo (el dragón siempre +32 %), pero se calcula sobre tus estadísticas: con mejor armadura, espada o nivel, da más fuerza."
  ],
  "en": [
   "🌀 Your forms are saved: every wolf, ghost, vampire and dragon form you get stays forever. Choose which to use in 🌀 Transformations; each keeps its rank. Corvel performs the ritual for the ones you lack even if you already have one. The Clean Blood Potion only removes the one you wear.",
   "🐉 Dragon Hybrid Form: scales on the skin and big wings, +16% attack (10% more than Half-Dragon). Tap 🐉: normal → hybrid → four-legged dragon.",
   "🐺 Fixed: the four-legged wolf did not show (it stayed hybrid). Now it shows, online too.",
   "💪 Each form's percentage is fixed (the dragon always +32%), but it is calculated on your stats: with better armour, sword or level, it gives more strength."
  ]
 },
 {
  "v": "5.40",
  "b": 161,
  "d": "2026-11-19",
  "es": [
   "🐉 Misión de la Mitad Dragón (nivel 450): Nilo te avisa en Albor → «Una brasa que no se apaga» (habla con Corvel) → «Las brasas de Ignaroth» (8 brasas) → «Escamas para el hilo» (20 Escamas de Dragón y 5 Cristales Rúnicos) → ritual de la brasa con Corvel.",
   "🐺 Lupa › Subrazas: cada transformación con «Cómo conseguirla» (pasos marcados ✅), la ofrenda y dónde sale, «Por qué (historia)» y «Cómo suma».",
   "💪 Las transformaciones se suman encima de tu nivel, armadura, armas y accesorios: cuanto más fuerte seas, más dan."
  ],
  "en": [
   "🐉 Half-Dragon quest (level 450): Nilo alerts you in Albor → «An ember that will not go out» (talk to Corvel) → «Ignaroth's embers» (8 embers) → «Scales for the thread» (20 Dragon Scales and 5 Rune Crystals) → ember ritual with Corvel.",
   "🐺 Magnifier › Subraces: each transformation with «How to get it» (steps ticked ✅), the offering and where it drops, «Why (story)» and «How it adds up».",
   "💪 Transformations add on top of your level, armour, weapons and accessories: the stronger you are, the more they give."
  ]
 },
 {
  "v": "5.39",
  "b": 160,
  "d": "2026-11-19",
  "es": [
   "🐉 Transformación nueva: Mitad Dragón (bloqueada hasta el nivel 450). Ritual con Corvel: 8 Brasas de Ignaroth (las suelta Ignaroth, el Dragón Carmesí) + 200.000 de oro.",
   "Mitad Dragón (siempre): cuernos, escamas, ojos dorados, alas pequeñas y cola, todo del color de tu pelo. +6 % de ataque, +6 % de vida, +3 % de crítico.",
   "Forma de Dragón: dragón a cuatro patas con alas de membrana, del color de tu pelo. La más fuerte: +32 % de ataque, +15 % de defensa, +15 % de vida y +12 % de velocidad. Habilidades: Aliento de Brasa, Garras de Dragón, Aleteo y Vuelo de Dragón.",
   "📖 Historia: la brasa de Ignaroth (que fue un Alado) quedó en tu hilo. Explicado en la Lupa › Sistemas."
  ],
  "en": [
   "🐉 New transformation: Half-Dragon (locked until level 450). Ritual with Corvel: 8 Ignaroth's Embers (dropped by Ignaroth, the Crimson Dragon) + 200,000 gold.",
   "Half-Dragon (always): horns, scales, golden eyes, small wings and a tail, all in your hair colour. +6% attack, +6% HP, +3% crit.",
   "Dragon Form: four-legged dragon with membrane wings, in your hair colour. The strongest: +32% attack, +15% defense, +15% HP and +12% speed. Skills: Ember Breath, Dragon Claws, Wing Gust and Dragon Flight.",
   "📖 Story: Ignaroth's ember (he was once a Winged One) stayed in your thread. Explained in Magnifier › Systems."
  ]
 },
 {
  "v": "5.38",
  "b": 159,
  "d": "2026-11-19",
  "es": [
   "👓 Accesorios de cara combinables: lleva uno de cada tipo a la vez (ojos y gafas, nariz, boca/bigotes/barbas, orejas y mejillas). Ponerte uno solo cambia el de su mismo tipo.",
   "🐶 Nuevos (40 en total, con oro): hocico de perrito, nariz de gatito con bigotes, nariz de Pinocho, nariz de cerdito, tirita en la nariz, rubor anime, rasguños de batalla, pintura de guerra, pintura deportiva, corazones bajo los ojos, calcomanías brillantes y tirita en la mejilla.",
   "📡 Rastreador: auricular blanco con botón rojo y lente celeste sobre un ojo (6.000 oro)."
  ],
  "en": [
   "👓 Combinable face accessories: wear one of each type at once (eyes and glasses, nose, mouth/moustaches/beards, ears and cheeks). Putting one on only replaces the one of its type.",
   "🐶 New (40 in total, for gold): puppy snout, kitty nose and whiskers, long wooden nose, piggy nose, nose bandage, anime blush, battle scratches, war paint, eye black, hearts under the eyes, glitter stickers and cheek bandage.",
   "📡 Tracker: white earpiece with a red button and a cyan lens over one eye (6,000 gold)."
  ]
 },
 {
  "v": "5.37",
  "b": 158,
  "d": "2026-11-19",
  "es": [
   "👓 Accesorios de cara (27) en Armario › 👓 Cara o con un sastre: 10 gafas (pasta, aviador, corazón, estrella, media luna, ojo de gato, visor cibernético, 3D, monóculo, antifaz), 6 bigotes y barbas (clásico, enroscado, morsa, perilla, barba de mago, gafas con nariz y bigote), 4 pendientes y piercings y 7 de cara (lunar, pecas, estrellas, parche, mascarilla, nariz de payaso, piruleta).",
   "Tienen su propio hueco: se combinan con cualquier sombrero, casco o peinado, se ven en las 4 estructuras de cuerpo y en el online. Llevar uno da +0,1 % de crítico y +0,1 % de defensa.",
   "🇯🇵 Los oficios de Japón ahora solo dan +0,1 % de defensa (nivel 20) y +0,1 % de crítico (nivel 40), además de la paga."
  ],
  "en": [
   "👓 Face accessories (27) in Wardrobe › 👓 Face or at a tailor: 10 glasses (thick-rim, aviator, heart, star, half-moon, cat-eye, cyber visor, 3D, monocle, masquerade), 6 moustaches and beards (classic, handlebar, walrus, goatee, wizard beard, nose-and-moustache glasses), 4 earrings and piercings and 7 face items (beauty mark, freckles, stars, eye patch, face mask, clown nose, lollipop).",
   "They have their own slot: they go with any hat, helmet or hairstyle, look right on all 4 body types and online. Wearing one gives +0.1% crit and +0.1% defense.",
   "🇯🇵 Japan jobs now only give +0.1% defense (level 20) and +0.1% crit (level 40), plus pay."
  ]
 },
 {
  "v": "5.36",
  "b": 157,
  "d": "2026-11-19",
  "es": [
   "⇅ Inventario: botón «Ordenar» (tipo, valor o nivel) y ☆ Favorito: los objetos con ★ van primero, no se venden con «Vender basura» y no se pueden tirar.",
   "📝 Lista de la compra: en la Lupa › 🎒 Objetos o en el inventario, apunta lo que quieres fabricar; ves cuánto te falta y un globito te avisa cuando lo tienes todo.",
   "🏦 Baúl compartido: en el baúl de tu casa, un baúl de 60 huecos que comparten todos tus héroes.",
   "🇯🇵 Oficios nuevos en Japón, dentro del mapa: 🪷 Jardinero del templo (Kinkaku-ji: rastrilla la arena zen y poda bonsáis), 🛶 Pescador de barca (estanque de Asakusa: rema, pesca en las ondas, lucha con los peces grandes y vende en la lonja) y 🚲 Mensajero en bici (Tokio: reparte 3 paquetes esquivando coches). Salen en el mapa de Japón y en la Lupa; los demás jugadores ven tu barca y tu bici."
  ],
  "en": [
   "⇅ Bag: «Sort» button (type, value or level) and ☆ Favourite: ★ items go first, are not sold with «Sell junk» and can't be dropped.",
   "📝 Shopping list: in Magnifier › 🎒 Items or the bag, note what you want to craft; see what you still need and a bubble tells you when you have it all.",
   "🏦 Shared chest: in your house chest, a 60-slot chest shared by all your heroes.",
   "🇯🇵 New jobs in Japan, played on the map: 🪷 Temple gardener (Kinkaku-ji: rake the zen sand and prune bonsais), 🛶 Boat fisher (Asakusa pond: row, fish the ripples, fight the big ones and sell at the market) and 🚲 Bike courier (Tokyo: deliver 3 parcels dodging cars). They are on the Japan map and in the Magnifier; other players see your boat and bike."
  ]
 },
 {
  "v": "5.35",
  "b": 156,
  "d": "2026-11-19",
  "es": [
   "🔎 Todos los objetos (1768) dicen ya dónde se consiguen: peces (dónde pescar, nivel y caña), peces legendarios (agua, clima y hora), accesorios y fragmentos de cada jefe, platos de la hoguera con sus ingredientes, piezas de construcción con su coste, ropa, cultivos, flores y ramos del vivero, excavación, granja, armas malditas y del Lienzo, anillos de cazador, tiendas del Coliseo, la Torre, Oniria y el Tendero Imposible, fiestas, recompensas de misiones y fenómenos (aurora, lluvia, meteoritos, eclipse, niebla maldita).",
   "📋 En el inventario, debajo de «Para qué sirve», sale «Dónde conseguir» con hasta 6 formas; la Lupa › 🎒 Objetos las muestra todas con flecha dorada."
  ],
  "en": [
   "🔎 Every item (1768) now says where to get it: fish (where to fish, level and rod), legendary fish (water, weather and time), each boss's accessories and fragments, campfire dishes with their ingredients, building pieces with their cost, clothes, crops, nursery flowers and bouquets, digging, farm, cursed and Canvas weapons, hunter rings, Colosseum, Tower, Oniria and Impossible Shopkeeper shops, festivals, quest rewards and phenomena (aurora, rain, meteors, eclipse, cursed fog).",
   "📋 In the bag, under «What it's for», «Where to get it» lists up to 6 ways; Magnifier › 🎒 Items shows them all with the golden arrow."
  ]
 },
 {
  "v": "5.34",
  "b": 155,
  "d": "2026-11-19",
  "es": [
   "📘 «Para qué sirve» ahora también copia lo que explica la Lupa (Sistemas y Oficios) sobre cada objeto: por ejemplo, la Hierba del sueño o el Polvo Arcano dicen lo mismo que su guía.",
   "🔎 En el inventario sale también «Dónde conseguir» y un botón «Ver en la Lupa» que abre la Lupa con ese objeto marcado (con flecha dorada)."
  ],
  "en": [
   "📘 «What it's for» now also copies what the Magnifier (Systems and Jobs) explains about each item: for example, Dream herb or Arcane Dust say the same as their guide.",
   "🔎 The bag also shows «Where to get it» and an «Open in the Magnifier» button that opens it with that item selected (with the golden arrow)."
  ]
 },
 {
  "v": "5.33",
  "b": 154,
  "d": "2026-11-19",
  "es": [
   "📋 Para qué sirve cada objeto: toca cualquier cosa del inventario y al lado salen TODOS sus usos (fabricar en cada oficio, cocinar en la hoguera, alquimia, taller, construir, forja artesanal, maestría, subrazas, conjuros, monturas, misiones que lo piden, museo, acuario, regalos, tu tienda y cuánto vale).",
   "🎒 Lupa › Objetos: nueva pestaña con buscador para todo lo que se puede guardar (materiales, comida, pociones, picos, runas y gemas, piezas de construcción, objetos de misión y equipo), con «Para qué sirve» y «Dónde conseguir» con flecha dorada. ✓ = ya lo tienes.",
   "🔎 En las pestañas Materiales y Equipo de la Lupa también sale para qué sirve. Explicado en Lupa › Sistemas."
  ],
  "en": [
   "📋 What each item is for: tap anything in your bag and ALL its uses appear next to it (crafting in each job, campfire cooking, alchemy, workshop, building, artisan forge, mastery, subraces, spells, mounts, quests that need it, museum, aquarium, gifts, your shop and how much it is worth).",
   "🎒 Magnifier › Items: new tab with a search box for everything you can keep (materials, food, potions, picks, runes and gems, building pieces, quest items and gear), with «What it's for» and «Where to get it» with the golden arrow. ✓ = you have it.",
   "🔎 The Magnifier's Materials and Gear tabs also show what each thing is for. Explained in Magnifier › Systems."
  ]
 },
 {
  "v": "5.32",
  "b": 153,
  "d": "2026-11-19",
  "es": [
   "🎭 Historia nueva «Las caras prestadas» (nivel 345, tras decir el nombre de Velmira): Velmira se queda como luz en el Camposanto del Alba. Devuelve sus 4 máscaras en altares del mundo y di su nombre ante la tumba de Edrin. Premio: Media máscara de Velmira.",
   "☁ Historia nueva «La Escalera de Nubes» (nivel 230): Brisa, arquitecta alada, espera al norte de Albor. Pide los planos a Serafina, canta a 3 nidos de arpía sin pelear y teje 5 tramos que se ven subir al cielo. Al terminar, la escalera te sube a la Isla del Alba. Premio: Diadema de la Canción.",
   "✨ Historia nueva «El eco de Aurel» (nivel 247, tras vencer a Nihil): el Telar recuerda a Aurel antes de su caída. Toca sus 3 recuerdos en las islas del cielo y descubre la frase entera de Nihil y por qué aparecen ecos donde la Ventisca pinta. Premio: Capa de Hilos de Aurel.",
   "🧒 Nilo, joven aprendiz de los Vigías (en Albor, junto a la casa de Mira), te avisa al llegar al nivel de cada historia y te manda al sitio con la flecha dorada. Altares, nidos y recuerdos hechos con los sprites del juego (pedestal de piedra y poste de las aureolas).",
   "📖 3 capítulos nuevos en el Libro del Vínculo (época «Hoy») con cinemáticas propias, pistas y personajes. Guía paso a paso en la Lupa › Sistemas › 📜 Historias."
  ],
  "en": [
   "🎭 New story «The borrowed faces» (level 345, after saying Velmira's name): Velmira stays as light in the Dawn Graveyard. Return his 4 masks at altars around the world and say his name at Edrin's grave. Reward: Velmira's half mask.",
   "☁ New story «The Cloud Stairway» (level 230): Brisa, a winged architect, waits north of Albor. Get the plans from Serafina, sing to 3 harpy nests without fighting and weave 5 sections you can see rising to the sky. When finished, the stairway takes you up to the Isle of Dawn. Reward: Diadem of the Song.",
   "✨ New story «The echo of Aurel» (level 247, after defeating Nihil): the Loom remembers Aurel before his fall. Touch his 3 memories on the sky isles and learn Nihil's whole sentence and why echoes appear wherever Ventisca paints. Reward: Aurel's Thread Cape.",
   "🧒 Nilo, a young Watchers apprentice (in Albor, next to Mira's house), alerts you when you reach each story's level and sends you to the place with the golden arrow. Altars, nests and memories built from the game's own sprites (stone pedestal and halo post).",
   "📖 3 new chapters in the Book of the Bond (era «Today») with their own cutscenes, clues and characters. Step-by-step guide in the Magnifier › Systems › 📜 Stories."
  ]
 },
 {
  "v": "5.31",
  "b": 152,
  "d": "2026-11-19",
  "es": [
   "🛠 Arreglado: al usar Avatar de Guerra (y otras habilidades con pose especial) con el poncho de Cusco, las blusas de marinera o la blusa de Chiapas puestas, tu personaje se volvía invisible y salía la barra roja.",
   "🛡 Si una prenda falla al dibujarse, ahora se salta solo esa prenda: tu personaje nunca vuelve a quedar invisible."
  ],
  "en": [
   "🛠 Fixed: using War Avatar (and other skills with a special pose) while wearing the Cusco poncho, the marinera blouses or the Chiapas blouse made your character invisible and showed the red bar.",
   "🛡 If a garment fails to draw, only that garment is skipped now: your character never turns invisible again."
  ]
 },
 {
  "v": "5.30",
  "b": 151,
  "d": "2026-11-19",
  "es": [
   "🛡 El juego ya no se congela si algo falla: se salta ese fotograma y sigue. La barra roja ahora dice dónde fue el error, para poder arreglarlo.",
   "🚐 Cobrador de combi nuevo: 12 paraderos y unos 5.000 de oro. Afuera vas en la puerta y gritas «¡Sube, sube!» en los paraderos; con ⚔ entras a la combi y cobras asiento por asiento (te hablan: «busco sencillo…», «¿pasa por San Martín?»). En la puerta, ⚔ te saca otra vez. ¡Que nadie se baje sin pagar!",
   "🛺 Mototaxi y vocho taxi: el cliente te habla durante el viaje y le respondes. Una buena respuesta te da propina.",
   "🦙 Arriero de llamas más claro: banderas rojas numeradas en el camino, tus llamas van atadas con una cuerda, se cansan más despacio y el aviso dice qué hacer.",
   "⭐ Los oficios de los países suben el doble de rápido (×6 de experiencia)."
  ],
  "en": [
   "🛡 The game no longer freezes if something fails: it skips that frame and keeps going. The red bar now says where the error happened, so it can be fixed.",
   "🚐 New combi fare collector: 12 stops and about 5,000 gold. Outside you ride the door and shout «Get on, get on!» at the stops; with ⚔ you go into the combi and charge seat by seat (they talk to you: «looking for change…», «do you go by San Martín?»). At the door, ⚔ takes you back out. Don't let anyone get off without paying!",
   "🛺 Mototaxi and Beetle taxi: the customer talks to you during the ride and you answer. A good answer earns a tip.",
   "🦙 Clearer llama muleteer: numbered red flags on the path, your llamas are tied with a rope, they tire more slowly and the hint says what to do.",
   "⭐ Country jobs level up twice as fast (×6 experience)."
  ]
 },
 {
  "v": "5.29",
  "b": 150,
  "d": "2026-11-18",
  "es": [
   "🦙 ¡Cusco! Llegas en el Tren Andino desde Trujillo (Lima → bus a Trujillo → tren a Cusco). Plaza de Armas con la Catedral, la Compañía, la fuente del Inca y los portales; San Blas con sus puertas azules; la piedra de los 12 ángulos; Qorikancha; Mercado de San Pedro; Sacsayhuamán y el Cristo Blanco.",
   "⛰ Valle Sagrado y más: Pisac con su mercado de tejidos y andenes, Moray con sus andenes circulares, Ollantaytambo y la Montaña de Siete Colores (Vinicunca). Andenes con muros y escaleras de verdad, gente con chullo y montera, y gente que va montada en llama.",
   "🏯 Machu Picchu: tren a Aguas Calientes, camino en zigzag, andenes, casas de piedra con techo de paja, plaza, Templo del Sol, Tres Ventanas, Intihuatana y la escalada al Huayna Picchu entre nubes. Cuidado con el soroche: el mate de coca lo quita.",
   "🧭 Oficios de Cusco que no dan fuerza: guía de Machu Picchu (llevas un grupo y cuentas la historia), arriero de llamas y tintorera de Pisac. Dan ropa andina nueva y ventajas de crítico, esquiva, vida y velocidad.",
   "🧶 Ropa andina nueva para ti y para todos los cuerpos y peinados: chullos, montera, ponchos, lliclla, polleras y chaleco bordado (tienda de San Blas y premios de los oficios).",
   "📜 Historia extra de Perú en el Libro (aparte del lore principal): Cusco, los incas, el Valle Sagrado y Machu Picchu.",
   "🏎 Monturas cada vez más rápidas: llama de Cusco (2,0×) y el Superdeportivo «Toro Bravo» de Madrid (2,4×), el auto más caro. 🐾 Las mascotas de Perú, México y España ahora dan un bono pequeño."
  ],
  "en": [
   "🦙 Cusco! You arrive on the Andean Train from Trujillo (Lima → bus to Trujillo → train to Cusco). Main Square with the Cathedral, the Society of Jesus church, the Inca fountain and the arcades; San Blas with its blue doors; the twelve-angled stone; Qorikancha; San Pedro Market; Sacsayhuamán and the White Christ.",
   "⛰ Sacred Valley and more: Pisac with its textile market and terraces, Moray with its circular terraces, Ollantaytambo and the Rainbow Mountain (Vinicunca). Terraces with real walls and stairs, people in chullos and monteras, and people riding llamas.",
   "🏯 Machu Picchu: train to Aguas Calientes, zigzag path, terraces, stone houses with thatched roofs, plaza, Temple of the Sun, Three Windows, Intihuatana and the climb up Huayna Picchu among the clouds. Beware of altitude sickness: coca tea cures it.",
   "🧭 Cusco jobs that give no strength: Machu Picchu guide (lead a group and tell the story), llama muleteer and Pisac dyer. They give new Andean clothes and crit, dodge, HP and speed perks.",
   "🧶 New Andean clothes for you, fitting every body and hairstyle: chullos, montera, ponchos, lliclla, pollera skirts and an embroidered vest (San Blas shop and job rewards).",
   "📜 Peru extra story in the Book (apart from the main lore): Cusco, the Incas, the Sacred Valley and Machu Picchu.",
   "🏎 Ever faster mounts: Cusco llama (2.0×) and the «Toro Bravo» supercar in Madrid (2.4×), the most expensive car. 🐾 Peru, Mexico and Spain pets now give a small bonus."
  ]
 },
 {
  "v": "5.28",
  "b": 149,
  "d": "2026-11-18",
  "es": [
   "🇵🇪 Lima: lustrabotas en la Plaza de Armas (frota con el joystick y pule a tiempo), muralista de Barranco (pinta la pared copiando el boceto), cevichero (cortes al punto y limones exprimidos), cobrador de combi (¡sube, sube! y cobra antes de que se bajen) y lonja de Chorrillos (sube las cajas y subasta). Además, el Puente de los Suspiros: crúzalo sin pararte y pide un deseo.",
   "🏜 Trujillo: restaurador de la Huaca de la Luna (quieto para limpiar, apártate si cruje), chalán de caballo de paso (conos y paso llano), corso de la primavera (flores desde el carro), pesca con red en caballito de totora y gruista del puerto de Salaverry.",
   "🇲🇽 México: clavadista de La Quebrada (escala, salta con la ola y haz piruetas), juego de pelota maya (cadera y aro de piedra), voladores de Papantla (gira el joystick con la cuerda), mariachi en Garibaldi (balcón correcto, ¡ajúa! y monedas) y platero de Taxco (martilla la plata caliente).",
   "🇪🇸 España: castells en Barcelona (equilibra la torre humana), paella gigante en Valencia (ingredientes en orden y despega lo que se pega), vareo de aceitunas en Andalucía, farolero de la Feria de Abril (enciende farolillos y esquiva coches de caballos) y pastor trashumante en Extremadura (lleva el rebaño al corral con tu perro).",
   "💪 Los 20 son oficios: oro, experiencia de oficio ×3 y ventajas pequeñas que suman (+0,1 % de daño, +0,2 % de defensa, vida, crítico, esquiva o velocidad).",
   "🗺 Todo se juega en el mapa, sin ventanas; cada puesto sale en su mapa (Trabajos) y en la Lupa › Sistemas hay una guía por país con flecha. Los demás jugadores ven a qué trabajas."
  ],
  "en": [
   "🇵🇪 Lima: shoeshiner in the Plaza de Armas (rub with the joystick and polish on time), Barranco muralist (paint the wall copying the sketch), ceviche cook (precise cuts and squeezed limes), combi fare collector (get on, get on! and charge before they get off) and the Chorrillos fish market (carry the crates and auction them). Plus the Bridge of Sighs: cross it without stopping and make a wish.",
   "🏜 Trujillo: Huaca de la Luna restorer (keep still to clean, step away if it creaks), Paso horse rider (cones and smooth gait), spring parade (flowers from the float), reed-boat net fishing and Salaverry port crane operator.",
   "🇲🇽 Mexico: La Quebrada cliff diver (climb, jump with the wave and spin), Maya ballgame (hip and stone ring), Papantla flyers (spin the joystick with the rope), Garibaldi mariachi (right balcony, ajúa! and coins) and Taxco silversmith (hammer the hot silver).",
   "🇪🇸 Spain: castells in Barcelona (balance the human tower), giant paella in Valencia (ingredients in order and loosen what sticks), olive harvest in Andalusia, April Fair lamplighter (light lanterns and dodge horse carriages) and transhumant shepherd in Extremadura (take the flock to the pen with your dog).",
   "💪 All 20 are jobs: gold, ×3 job experience and small stacking perks (+0.1% damage, +0.2% defense, HP, crit, dodge or speed).",
   "🗺 Everything is played on the map, no windows; each stall shows on its map (Jobs) and Magnifier › Systems has a guide per country with an arrow. Other players see what job you are doing."
  ]
 },
 {
  "v": "5.27",
  "b": 148,
  "d": "2026-11-18",
  "es": [
   "🚶 Sin tirones al caminar entre la gente de Lima y los países: el limpiador de memoria borraba los dibujos de los peatones que seguían en pantalla y se volvían a crear cada pocos segundos. Ahora además se preparan al entrar al país.",
   "🕯️ Procesión de la Plaza de Armas: los devotos ya no llenan la pantalla de carteles; su nombre sale al acercarte.",
   "🏷️ Entre la multitud, los nombres de los NPCs cercanos ya no se montan unos sobre otros.",
   "📈 Medido en un celular lento simulado tras 1 minuto en la Plaza de Armas: unas 45 imágenes por segundo (eran ~15 antes de la 5.26)."
  ],
  "en": [
   "🚶 No more stutter walking through crowds in Lima and the countries: the memory cleaner was deleting pedestrian sprites still on screen and they were rebuilt every few seconds. They are now also prepared when you enter the country.",
   "🕯️ Plaza de Armas procession: the devotees no longer fill the screen with name tags; their name shows when you get close.",
   "🏷️ In crowds, nearby NPC names no longer pile on top of each other.",
   "📈 Measured on a simulated slow phone after 1 minute in the Plaza de Armas: about 45 frames per second (it was ~15 before 5.26)."
  ]
 },
 {
  "v": "5.26",
  "b": 147,
  "d": "2026-11-18",
  "es": [
   "⚡ Arreglado el lag de la Plaza de Armas: el suelo de los escenarios de baile se volvía a dibujar cada vez más veces por fotograma (miles por segundo a los pocos minutos). Pasaba también en Guadalajara y Sevilla.",
   "⚡ Multitudes: con muchos personajes en pantalla, el modo HD ya no borra y vuelve a crear sus dibujos sin parar; los que no caben se dibujan en calidad normal.",
   "📈 En un celular lento la Plaza pasa de ~11–16 fps a ~23–28 fps y ya no empeora con el tiempo."
  ],
  "en": [
   "⚡ Fixed lag at Lima's Plaza de Armas: the dance stage floor was being redrawn more and more times per frame (thousands per second after a few minutes). It also happened in Guadalajara and Seville.",
   "⚡ Crowds: with many characters on screen, HD mode no longer deletes and rebuilds their drawings non-stop; the ones that don't fit are drawn in normal quality.",
   "📈 On a slow phone the Plaza goes from ~11–16 fps to ~23–28 fps and no longer gets worse over time."
  ]
 },
 {
  "v": "5.25",
  "b": 146,
  "d": "2026-11-18",
  "es": [
   "🌮 Taquero en el mapa: plancha con 5 estaciones de relleno y un «con todo». Los clientes llegan con su pedido en un globo; toma el relleno con ⚔ y entrégalo antes de que se cansen.",
   "💳 Cajero en el mapa: los productos pasan por la cinta y los escaneas con ⚔ en el lector; luego te pones en la bandeja con el vuelto correcto.",
   "🍅 Tomatina en la calle de Valencia: la gente corre, les lanzas tomates con ⚔ y te los tiran de vuelta. La calle se va manchando de rojo.",
   "⛳ Golf en el campo de El Golf: apunta, mide la fuerza y la bola rueda de verdad; los búnkeres la frenan y si sale del campo es +1 golpe.",
   "🎴 La lotería y la piñata siguen en su ventana."
  ],
  "en": [
   "🌮 Taco cook on the map: a grill with 5 filling stations and a «with everything». Customers arrive with their order in a bubble; grab the filling with ⚔ and hand it over before they get tired.",
   "💳 Cashier on the map: items move along the belt and you scan them with ⚔ at the scanner; then stand on the tray with the right change.",
   "🍅 La Tomatina on a Valencia street: people run around, you throw tomatoes with ⚔ and they throw them back. The street turns red.",
   "⛳ Golf on the El Golf course: aim, judge the power and the ball really rolls; bunkers slow it down and going out of bounds is +1 stroke.",
   "🎴 Lotería and piñata stay in their window."
  ]
 },
 {
  "v": "5.24",
  "b": 145,
  "d": "2026-11-18",
  "es": [
   "🏂 Sandboard de verdad: en la cima del Cerro Carretas te pones la tabla y bajas la duna en el mapa, girando con el joystick entre banderas y piedras.",
   "⚽ Partido real 3 contra 3 en el Gran Estadio de Madrid (2 minutos, con portero): conduce el balón y chuta con ⚔. Habla con el Entrenador.",
   "🏐 Vóley en la plaza de Comas, 3 contra 3: corre hasta la sombra de la pelota para devolverla. Gana el primero en llegar a 7.",
   "💃 Los bailes (Ballet Folklórico, marinera, flamenco y Concurso Nacional) se bailan en la tarima: las flechas caen sobre tu cabeza, sin ventanas.",
   "📈 Los oficios de México, Perú y España dan el triple de experiencia."
  ],
  "en": [
   "🏂 Real sandboarding: at the top of Cerro Carretas you strap on the board and ride down the dune on the map, steering with the joystick between flags and rocks.",
   "⚽ Real 3-a-side match at Madrid's Great Stadium (2 minutes, with goalkeepers): dribble and shoot with ⚔. Talk to the Coach.",
   "🏐 Volleyball on the Comas square, 3-a-side: run to the ball's shadow to return it. First to 7 wins.",
   "💃 The dances (Folk Ballet, marinera, flamenco and the National Contest) are danced on the stage: the arrows fall above your head, with no windows.",
   "📈 Mexico, Peru and Spain jobs give triple experience."
  ]
 },
 {
  "v": "5.23",
  "b": 144,
  "d": "2026-11-18",
  "es": [
   "🐴 Monturas: caballo charro y vocho propio (México), caballo de paso (Lima y Trujillo), caballo andaluz y Vespa (España).",
   "🐾 Mascotas: xoloitzcuintle, chihuahua con sombrerito, ajolote, alpaca, perro peruano sin pelo, cuy con chullo, pelícano, lince ibérico, torito de peluche y gato madrileño.",
   "🇲🇽 Día de Muertos con ofrenda en el Zócalo (de noche se llena de velas) y maquillaje de catrina y catrín; lucha libre en la Arena con 4 máscaras; paseo en trajinera por Xochimilco con mariachi.",
   "🇵🇪 Procesión de octubre en la Plaza de Armas con turrón de doña Pepa; Circuito Mágico del Agua; vóley y pollada bailable en Comas (aprendes cumbia).",
   "🏜 Trujillo: rema en caballito de totora, surf en Huanchaco, Concurso Nacional de Marinera en el Coliseo y el misterio nocturno de Chan Chan.",
   "🇪🇸 Fallas en Valencia, San Fermín con gigantes y cabezudos, cine de verano y verbena con chotis, y el Camino de Santiago con su Compostela.",
   "📔 Tiendas de recuerdos en Japón, México, Lima, Trujillo y España con muebles típicos para tu casa, y un álbum de recuerdos."
  ],
  "en": [
   "🐴 Mounts: charro horse and your own Beetle (Mexico), Paso horse (Lima and Trujillo), Andalusian horse and Vespa (Spain).",
   "🐾 Pets: xoloitzcuintle, chihuahua with a tiny sombrero, axolotl, alpaca, Peruvian hairless dog, guinea pig in a chullo, pelican, Iberian lynx, plush little bull and Madrid cat.",
   "🇲🇽 Day of the Dead altar in the Zócalo (full of candles at night) with catrina and catrín make-up; lucha libre at the Arena with 4 masks; trajinera ride through Xochimilco with mariachi.",
   "🇵🇪 October procession in the Plaza de Armas with Doña Pepa nougat; Magic Water Circuit; volleyball and dance pollada in Comas (learn cumbia).",
   "🏜 Trujillo: paddle a reed boat, surf in Huanchaco, the National Marinera Contest at the Coliseum and the night mystery of Chan Chan.",
   "🇪🇸 Las Fallas in Valencia, San Fermín with giants and big-heads, summer cinema and verbena with chotis, and the Camino de Santiago with its Compostela.",
   "📔 Souvenir shops in Japan, Mexico, Lima, Trujillo and Spain with typical furniture for your house, and a souvenir album."
  ]
 },
 {
  "v": "5.22",
  "b": 143,
  "d": "2026-11-18",
  "es": [
   "🚌 El bus interprovincial tiene icono propio en el mapa (ya no es el del Metropolitano) y un cartel grande «BUS A TRUJILLO» en La Victoria (Lima) y en Plaza Norte (Lima Norte), y «BUS A LIMA» en Trujillo.",
   "➜ En el mapa, toca cualquier lugar de la lista y la flecha dorada te lleva hasta él.",
   "🏠 Si vives en otro país (tienes casa en Japón, Lima, México, España o Trujillo) y sales del juego allí, al volver apareces en tu casa de ese país.",
   "🚇 La trinchera del Metropolitano ya no se puede pisar: ni tú ni los vecinos. Se cruza por los puentes."
  ],
  "en": [
   "🚌 The intercity bus has its own map icon (no longer the Metropolitano one) and a big «BUS TO TRUJILLO» sign in La Victoria (Lima) and Plaza Norte (North Lima), and «BUS TO LIMA» in Trujillo.",
   "➜ On the map, tap any place in the list and the golden arrow takes you there.",
   "🏠 If you live in another country (you own a house in Japan, Lima, Mexico, Spain or Trujillo) and quit the game there, you come back at your house in that country.",
   "🚇 The Metropolitano trench can no longer be walked on, by you or by locals. Cross it over the bridges."
  ]
 },
 {
  "v": "5.21",
  "b": 142,
  "d": "2026-11-18",
  "es": [
   "🏜 ¡Trujillo (La Libertad, Perú)! Mapa más grande que Lima: Plaza de Armas con la catedral amarilla y el Monumento a la Libertad, casonas de colores con rejas, Jirón Pizarro, Huanchaco con su muelle y caballitos de totora, Chan Chan, El Golf, Salaverry con su glorieta y puerto, y las dunas del Cerro Carretas.",
   "🚌 Bus interprovincial (5.000 de oro) desde Lima (La Victoria) y Lima Norte (Plaza Norte): vas sentado y ves el mar y el desierto por la ventana. Trujillo aparece en el mapa de Perú.",
   "🏂 Oficio de sandboard en las dunas de Salaverry y ⛳ golf de 3 hoyos en El Golf (los dos dan sello cultural).",
   "🏠 Ya te puedes mudar: casas en Japón, Lima (Miraflores), Ciudad de México, Madrid y Trujillo. Funcionan como tu casa de siempre.",
   "🎨 Los oficios de los países tienen icono propio (fútbol, baile, carrito, combi, mototaxi, caja, taco, vocho, sandboard) y dicen dónde se trabajan.",
   "⚔ Habilidades revisadas: Lluvia de Runas (mago) y Tormenta de Plumas (arquero) ahora caen 3 y 4 veces como dicen, y la Lluvia del Fénix concentra sus flechas en el objetivo."
  ],
  "en": [
   "🏜 Trujillo (La Libertad, Peru)! A map bigger than Lima: Main Square with the yellow cathedral and the Liberty Monument, colourful mansions with grilles, Jirón Pizarro, Huanchaco with its pier and reed boats, Chan Chan, El Golf, Salaverry with its gazebo and port, and the Cerro Carretas dunes.",
   "🚌 Intercity bus (5,000 gold) from Lima (La Victoria) and North Lima (Plaza Norte): you ride seated and see the sea and the desert through the window. Trujillo appears on the Peru map.",
   "🏂 Sandboarding job on the Salaverry dunes and ⛳ 3-hole golf in El Golf (both give a cultural seal).",
   "🏠 You can now move: houses in Japan, Lima (Miraflores), Mexico City, Madrid and Trujillo. They work like your usual house.",
   "🎨 The country jobs have their own icons (football, dance, cart, minibus, mototaxi, till, taco, Beetle, sandboard) and say where they are worked.",
   "⚔ Skills reviewed: Rune Rain (mage) and Feather Storm (archer) now fall 3 and 4 times as described, and Phoenix Rain focuses its arrows on the target."
  ]
 },
 {
  "v": "5.20",
  "b": 141,
  "d": "2026-11-18",
  "es": [
   "🛡 Seis armaduras nuevas para todas las clases: Heraldo de Castilla (nivel 400), Señor de Sipán (430), Guerrero Inca (440), Guerrero del Sol (460), Guerrero Jaguar (470) y Tercio de Toledo (490).",
   "⛏ Minerales nuevos: Mineral de Inti (vetas del Desierto de las Lomas, Perú), Mineral de Tonatiuh (vetas del Desierto de las Ánimas, México) y Mena de Toledo (vetas de Castilla-La Mancha, España), más el Cordobán del curtidor de Córdoba. Las criaturas de esas zonas también sueltan el mineral.",
   "⚒ Todas las armas y armaduras de la herrería se fabrican sin nivel de Herrería.",
   "👹 Lupa › Enemigos: las criaturas de nivel 410-500 tienen flecha hasta su zona.",
   "🤍 Ropa de marinera con la Profesora Milagros en la Plaza de Armas de Lima: vestido azul bordado, falda roja plisada, vestido celeste con encaje, flores para el moño, terno a rayas y sombrero de paja. Con ella ganas un 50 % más en el concurso. Los bailarines de la tarima ya la llevan.",
   "🔎 Lupa › Sistemas: entradas nuevas de Atajos y mapas, marinera y armaduras de Perú, México y España.",
   "⚖ Equilibrio PvP ajustado a nivel 500."
  ],
  "en": [
   "🛡 Six new armour sets for every class: Herald of Castile (level 400), Lord of Sipán (430), Inca Warrior (440), Sun Warrior (460), Jaguar Warrior (470) and Toledo Tercio (490).",
   "⛏ New ores: Inti Ore (veins in the Desert of the Lomas, Peru), Tonatiuh Ore (veins in the Desert of the Souls, Mexico) and Toledo Ore (veins in Castile-La Mancha, Spain), plus Cordovan from the Córdoba tanner. Creatures in those areas also drop the ore.",
   "⚒ Every weapon and armour at the blacksmith can be made without a Smithing level.",
   "👹 Magnifier › Enemies: level 410-500 creatures have an arrow to their area.",
   "🤍 Marinera clothing from Teacher Milagros in Lima's Plaza de Armas: embroidered blue dress, pleated red skirt, sky-blue lace dress, bun flowers, pinstripe suit and straw hat. It earns 50% more in the contest. The stage dancers now wear it.",
   "🔎 Magnifier › Systems: new entries for Shortcuts and maps, marinera and Peru, Mexico and Spain armour.",
   "⚖ PvP balance adjusted for level 500."
  ]
 },
 {
  "v": "5.19",
  "b": 140,
  "d": "2026-11-18",
  "es": [
   "👗 Trajes Típicos de Doña Chayo en Guadalajara (México): Adelita (blusa blanca con faja, falda negra de cintas y rosa), Jalisco (blusa de cintas y falda de vuelo de colores), Chiapaneca (blusa y falda de flores bordadas y corona de flores), charro (sombrero rojo, sarape y pantalón), zapatos de baile y camiseta de México con el calendario.",
   "💃 Ballet Folklórico en la tarima de Guadalajara con 6 bailarines: nuevo oficio de bailarín folklórico (juego de ritmo, aprendes el Jarabe Tapatío). Con ropa típica ganas un 50 % más.",
   "🎴 Lotería mexicana con Don Chencho en el Zócalo y 🪅 piñata con Doña Mary en Cuernavaca.",
   "🛍 Perú: oficio de vendedor ambulante en Gamarra. Alquila a Doña Rosa un puesto de ropa o un carrito de comida, la gente se acerca a comprarte, regateas el precio y recoges rápido cuando llega el serenazgo.",
   "🤍 Concurso de marinera en la Plaza de Armas de Lima (aprendes la Marinera).",
   "👏 España: tablao flamenco en la Plaza de España de Sevilla (aprendes el Flamenco y hay traje de flamenca a la venta) y 🍅 la Tomatina en Valencia.",
   "⚔ Sellos culturales: la primera vez que trabajas en un oficio de México, Perú o España o ganas uno de sus eventos, +0,5 % de daño para siempre (13 sellos, hasta +6,5 %). No cuenta en duelos. Míralos en la Lupa › Sistemas › Fiestas y trabajos."
  ],
  "en": [
   "👗 Doña Chayo's Folk Costumes in Guadalajara (Mexico): Adelita (white blouse with sash, black ribbon skirt and a rose), Jalisco (ribbon blouse and colourful full skirt), Chiapaneca (embroidered flower blouse and skirt with a flower crown), charro (red sombrero, sarape and trousers), dance shoes and a Mexico shirt with the calendar.",
   "💃 Folk Ballet on the Guadalajara stage with 6 dancers: new folk dancer job (rhythm game, you learn the Jarabe Tapatío). In traditional clothing you earn 50% more.",
   "🎴 Mexican lotería with Don Chencho in the Zócalo and 🪅 a piñata with Doña Mary in Cuernavaca.",
   "🛍 Peru: street vendor job in Gamarra. Rent a clothes stall or food cart from Doña Rosa, people come to buy, you haggle and pack up fast when the inspectors arrive.",
   "🤍 Marinera contest in Lima's Plaza de Armas (you learn the Marinera).",
   "👏 Spain: flamenco tablao in Seville's Plaza de España (you learn Flamenco and a flamenca dress is on sale) and 🍅 La Tomatina in Valencia.",
   "⚔ Cultural seals: the first time you work a job in Mexico, Peru or Spain or win one of their events, +0.5% damage forever (13 seals, up to +6.5%). Not in duels. See them in Magnifier › Systems › Festivals and jobs."
  ]
 },
 {
  "v": "5.18",
  "b": 139,
  "d": "2026-11-18",
  "es": [
   "▦ Botón «Atajos» arriba a la derecha: junta en uno solo Mazmorras, Familia, Montura, Jugadores, Lupa, Libro, Mapa, Menú y demás. Tócalo para abrirlo; brilla si algo dentro tiene aviso.",
   "🌀 Botón «Transformaciones» dentro de Atajos (sustituye al botón de subraza): elige Normal, Forma Híbrida, Lobo a cuatro patas o la forma de tu subraza. Las que no tienes salen bloqueadas 🔒 y dicen cómo conseguirlas.",
   "🗺 México pasa a los mapas principales."
  ],
  "en": [
   "▦ «Shortcuts» button at the top right: Dungeons, Family, Mount, Players, Magnifier, Book, Map, Menu and more are now inside one button. Tap it to open; it glows if something inside needs attention.",
   "🌀 «Transformations» button inside Shortcuts (replaces the subrace button): choose Normal, Hybrid Form, four-legged Wolf or your subrace's form. The ones you don't have are locked 🔒 and say how to get them.",
   "🗺 Mexico is now one of the main maps."
  ]
 },
 {
  "v": "5.17",
  "b": 138,
  "d": "2026-11-18",
  "es": [
   "🗺 Mapa: botón nuevo «Mapas secundarios». Las flechas ahora solo pasan por los 6 mapas principales: Tierras del Vínculo, Japón, Perú, España, Velo Roto y el Archipiélago.",
   "📚 Los otros 15 mapas (Fondo Marino, Nerea, Islas del Cielo, Lima, México y demás) están en «Mapas secundarios». El mismo botón te devuelve a los principales y recuerda el último mapa que viste."
  ],
  "en": [
   "🗺 Map: new «Secondary maps» button. The arrows now only cycle through the 6 main maps: Lands of the Bound, Japan, Peru, Spain, the Broken Veil and the Archipelago.",
   "📚 The other 15 maps (Seabed, Nerea, Sky Isles, Lima, Mexico and more) are under «Secondary maps». The same button takes you back to the main ones and remembers the last map you viewed."
  ]
 },
 {
  "v": "5.16",
  "b": 137,
  "d": "2026-11-18",
  "es": [
   "🇪🇸 ¡España! Billete en Albor, Lima o México (2.000 de oro). Mapa de España con 10 comunidades y un mapa grande más grande que Perú y México. Entre comunidades se viaja en el AVE.",
   "🏛 Madrid: la Cibeles con el Palacio de Comunicaciones y el Banco de España, la Gran Vía con el edificio Metrópolis y su estatua alada. Barcelona: Plaza de España, torres venecianas, fuentes y el Palacio Nacional. Sevilla: Plaza de España con canal, puentes de azulejos y torres.",
   "🏰 También la Giralda, la Alhambra, Santiago, Bilbao, el acueducto de Segovia, el Pilar, Valencia, Mérida, Toledo, los molinos de La Mancha y playas.",
   "⚽ Trabajo de futbolista: tanda de penaltis en el Gran Estadio de Madrid, con su estacionamiento. Camisetas de España y de México. Comida española: paella, tortilla, churros, jamón, gazpacho y más.",
   "🏖 Acapulco crece: bahía con playa dorada, la Costera con palmeras y hoteles altos, cerros verdes, letras de colores, La Roqueta en lancha, Pie de la Cuesta y Puerto Marqués.",
   "🥸 Botarga del Doctor Bonachón: cabezota con gafas y un bigotón. Las 18 criaturas de nivel 410-500 tienen dibujo propio y ahora pegan con toda su fuerza. Iconos propios para la comida de Perú, México, Japón y España."
  ],
  "en": [
   "🇪🇸 Spain! Ticket at Albor, Lima or Mexico (2,000 gold). Map of Spain with 10 regions and a big map larger than Peru and Mexico. Travel between regions on the AVE train.",
   "🏛 Madrid: Cibeles with the Palace of Communications and the Bank of Spain, Gran Vía with the Metrópolis building and its winged statue. Barcelona: Plaza de España, Venetian towers, fountains and the National Palace. Seville: Plaza de España with the canal, tiled bridges and towers.",
   "🏰 Also the Giralda, the Alhambra, Santiago, Bilbao, the Segovia aqueduct, the Pilar, Valencia, Mérida, Toledo, the La Mancha windmills and beaches.",
   "⚽ Footballer job: penalty shoot-out at the Great Stadium of Madrid, with its car park. Spain and Mexico shirts. Spanish food: paella, tortilla, churros, ham, gazpacho and more.",
   "🏖 Acapulco grows: bay with a golden beach, the Costera with palm trees and tall hotels, green hills, colourful letters, La Roqueta by boat, Pie de la Cuesta and Puerto Marqués.",
   "🥸 Doctor Bonachón mascot head: a big head with glasses and a huge moustache. The 18 level 410-500 creatures have their own art and now hit with full strength. Own icons for Peruvian, Mexican, Japanese and Spanish food."
  ]
 },
 {
  "v": "5.15",
  "b": 136,
  "d": "2026-11-18",
  "es": [
   "🇲🇽 ¡México! Billete en Albor o en Lima (1.500 de oro). Mapa de México con 10 estados: toca uno y se abre el mapa grande.",
   "🏛 Ciudad de México: Zócalo con la Catedral, el Palacio Nacional y la bandera gigante, Bellas Artes, Torre Latinoamericana, mariachis y el Paseo de la Reforma con el Ángel.",
   "🌵 Guadalajara y los agaves, Taxco (calles empedradas, Santa Prisca y vochos), Acapulco y La Quebrada, Chichén Itzá, Cancún, Monterrey, Puebla, Veracruz, Cuernavaca, Oaxaca y Chihuahua. Central de Autobuses para ir de un estado a otro.",
   "🌮 Trabajos: taquero y taxista de vocho. Comida mexicana y Farmacias del Doctor Bonachón con su mascota bailando y su disfraz (te pone panzón).",
   "👕 Gamarra: ambulantes de ropa en el suelo y de comida, y la tienda «Ropa Peruana» con la camiseta de Perú (blanca y negra) y el polo «PERÚ».",
   "⚔ Nivel máximo 500: Desierto de las Lomas (Lima Norte, 410-448), Monte Osore (Japón, 420-468) y Desierto de las Ánimas (México, 470-500), con 15 criaturas y 3 jefes."
  ],
  "en": [
   "🇲🇽 Mexico! Ticket at Albor or Lima (1,500 gold). Map of Mexico with 10 states: tap one to open the big map.",
   "🏛 Mexico City: Zócalo with the Cathedral, the National Palace and the giant flag, Bellas Artes, the Latin American Tower, mariachis and Paseo de la Reforma with the Angel.",
   "🌵 Guadalajara and the agave fields, Taxco (cobbled streets, Santa Prisca and Beetle taxis), Acapulco and La Quebrada, Chichén Itzá, Cancún, Monterrey, Puebla, Veracruz, Cuernavaca, Oaxaca and Chihuahua. Bus station to travel between states.",
   "🌮 Jobs: taco cook and Beetle taxi driver. Mexican food and Doctor Bonachón pharmacies with their dancing mascot and his costume (makes you chubby).",
   "👕 Gamarra: street sellers with clothes on the ground and food, and the «Peruvian Clothes» shop with the Peru shirt (white and black) and the «PERÚ» T-shirt.",
   "⚔ Level cap 500: Desert of the Lomas (North Lima, 410-448), Mount Osore (Japan, 420-468) and Desert of the Souls (Mexico, 470-500), with 15 creatures and 3 bosses."
  ]
 },
 {
  "v": "5.14",
  "b": 135,
  "d": "2026-11-18",
  "es": [
   "🏙 Lima crece al este: Gamarra, San Borja, Surquillo con su mercado y Surco con el Óvalo Higuereta.",
   "🚌 Metropolitano: buses articulados por la Vía Expresa. Compra la tarjeta en la estación, sube y viaja por dentro del bus hasta donde quieras.",
   "🚆 Tren Eléctrico (Línea 1) elevado sobre la Av. Aviación, de Cabitos a Grau y hasta Bayóvar.",
   "🧱 Lima Norte nueva: Comas, Independencia, Los Olivos, Carabayllo y San Juan de Lurigancho, con casas de ladrillo, cerros con casitas, mototaxis y las letras de COMAS.",
   "🛒 Supermercados MERCAPLAZA y VERDEMÁS por dentro, Mega Centro, mercados, pollerías, chifas y bodegas con comida nueva.",
   "🚐 Trabajos: chofer de combi (grita «¡sube, sube!» y cobra el pasaje), mototaxista y cajero. Las monturas ya funcionan en Lima y Japón, y el mapa se ve entero."
  ],
  "en": [
   "🏙 Lima grows east: Gamarra, San Borja, Surquillo with its market and Surco with the Higuereta Roundabout.",
   "🚌 Metropolitano: articulated buses along the Vía Expresa. Buy the card at the station, board and ride inside the bus wherever you want.",
   "🚆 Electric Train (Line 1) elevated above Aviación Avenue, from Cabitos to Grau and on to Bayóvar.",
   "🧱 New North Lima: Comas, Independencia, Los Olivos, Carabayllo and San Juan de Lurigancho, with brick houses, hills full of houses, mototaxis and the COMAS letters.",
   "🛒 MERCAPLAZA and VERDEMÁS supermarkets with interiors, Mega Centro, markets, chicken shops, chifas and corner shops with new food.",
   "🚐 Jobs: minibus driver (shout «hop on!» and collect fares), mototaxi driver and cashier. Mounts now work in Lima and Japan, and the map shows whole."
  ]
 },
 {
  "v": "5.13",
  "b": 134,
  "d": "2026-11-18",
  "es": [
   "🇵🇪 ¡Perú! En el Aeródromo de Albor ya se vende el billete a Lima por solo 1.000 de oro (sin nivel mínimo). La vuelta es gratis.",
   "🗺 Mapa nuevo de Perú (tu imagen) con Lima marcada: tócala y se abre el mapa de la ciudad con todos sus lugares.",
   "🏛 Lima, el mapa más grande del juego: Plaza de Armas con la pileta de bronce, palmeras, faroles y palomas; Palacio de Gobierno con cambio de guardia a mediodía; Catedral, Palacio Arzobispal, Municipalidad, portales y balcones de madera; Jirón de la Unión, Plaza San Martín, San Francisco, Cerro San Cristóbal y el Rímac.",
   "🌴 Miraflores: Parque Kennedy con 16 gatos para acariciar, malecón con el Parque del Amor, el faro y el Puente Villena; escaleras a la Costa Verde con playa, tablistas y la Rosa Náutica; parapente sobre el acantilado (300 de oro).",
   "🛍 Larcomar en el acantilado, con terraza al mar y por dentro: comida peruana, café y helados de lúcuma.",
   "👥 Unos 120 limeños y limeñas, señoras y señores andinos con bombín y chullo, guardias, escolares, tablistas y carritos de emoliente, anticuchos, picarones, ceviche, helados y chicha. Autos, taxis y combis. Todo visible en el online."
  ],
  "en": [
   "🇵🇪 Peru! Albor Aerodrome now sells tickets to Lima for only 1,000 gold (no minimum level). The flight back is free.",
   "🗺 New map of Peru (your picture) with Lima marked: tap it to open the city map with all its places.",
   "🏛 Lima, the largest map in the game: Main Square with the bronze fountain, palms, lamps and pigeons; Government Palace with the changing of the guard at noon; Cathedral, Archbishop's Palace, City Hall, arcades and wooden balconies; Jirón de la Unión, San Martín Square, San Francisco, San Cristóbal Hill and the Rímac.",
   "🌴 Miraflores: Kennedy Park with 16 cats to pet, the boardwalk with the Park of Love, the lighthouse and Villena Bridge; stairs down to the Costa Verde with beach, surfers and the Rosa Náutica; paragliding over the cliff (300 gold).",
   "🛍 Larcomar in the cliff, with a sea terrace and an inside: Peruvian food, coffee and lúcuma ice cream.",
   "👥 About 120 Lima locals, Andean women and men with bowler hats and chullos, guards, schoolkids, surfers and carts selling emoliente, anticuchos, picarones, ceviche, ice cream and chicha. Cars, taxis and minibuses. All visible online."
  ]
 },
 {
  "v": "5.12",
  "b": 133,
  "d": "2026-11-18",
  "es": [
   "🚄 Japón crece: Bahía del Shinkansen al este y al sur con 6 puentes, y dos trenes bala dando la vuelta a toda la isla.",
   "🚇 13 bocas de metro: baja al andén, espera entre la gente y sube al tren bala (5.000). Dentro paseas por los vagones y te avisa en cada estación.",
   "🚝 Metro elevado sobre Tokio: ves la ciudad desde arriba y el interior del vagón. ✈ El avión ahora es una cabina con pasajeros y azafatas.",
   "🏮 Mercadillo nocturno, cometas, cofres en la niebla, Pez de Crecida, animales domesticables, libro de sellos, acuario y jardín zen en casa.",
   "📦 Oficios: cartero, fotógrafo, florista y restaurante en casa. 👥 Cartas entre jugadores, fiestas en casa, caza del tesoro en grupo y relevos.",
   "📔 Tres historias de vecinos y el misterio del Cáliz de Arxar. Arreglado: el aviso «Siguiente» ya no tapa la Bitácora."
  ],
  "en": [
   "🚄 Japan grows: Shinkansen Bay to the east and south with 6 bridges, and two bullet trains circling the whole island.",
   "🚇 13 metro entrances: go down to the platform, wait among the crowd and board the bullet train (5,000). Inside you walk the carriages and it asks at every station.",
   "🚝 Elevated metro over Tokyo: see the city from above and the inside of the carriage. ✈ The plane is now a cabin with passengers and attendants.",
   "🏮 Night market, kites, fog chests, Flood Fish, tameable animals, stamp book, aquarium and zen garden at home.",
   "📦 Jobs: postal worker, photographer, florist and home restaurant. 👥 Player cards, house parties, group treasure hunt and relays.",
   "📔 Three neighbour stories and the Arxar Chalice mystery. Fixed: the «Next» notice no longer covers the Logbook."
  ]
 },
 {
  "v": "5.11",
  "b": 132,
  "d": "2026-11-17",
  "es": [
   "📖 Bitácora (botón a la izquierda): lo más importante de hoy, 30 logros con títulos, marcos para el retrato y muebles, álbum de fotos en grupo, mascota exploradora y buzón.",
   "📜 Misiones: filtros Historia/Secundarias/Trabajo/Hechas, grupos plegables, «Ir a entregar», disponibles ordenadas por cercanía y historial de lo completado.",
   "🎲 Salón de juegos en los 6 pueblos: cartas coleccionables de enemigos y jefes, concurso de cocina con votos de jugadores, carrera de monturas y pesca por equipos.",
   "🙈 Escondite en Higashiyama, 3 encargos en cadena de oficio, Pez Tormenta, muñecos de nieve y estrellas fugaces en Altavela.",
   "🏠 Visita la casa de otros jugadores, mándales notas y regalos. 🛒 Tu tienda: precios y clientes que regatean. 🧹 «Vender basura» y botón ↩ de última ventana."
  ],
  "en": [
   "📖 Logbook (button on the left): today’s key info, 30 achievements with titles, portrait frames and furniture, group photo album, exploring pet and mailbox.",
   "📜 Quests: Story/Side/Work/Done filters, foldable groups, «Go turn in», available quests sorted by distance and a history of completed ones.",
   "🎲 Game hall in all 6 towns: collectible enemy and boss cards, cooking contest with player votes, mount race and team fishing.",
   "🙈 Hide-and-seek in Higashiyama, 3 chained job commissions, Storm Fish, snowmen and shooting stars in Altavela.",
   "🏠 Visit other players’ houses, send them notes and gifts. 🛒 Your shop: prices and haggling customers. 🧹 «Sell junk» and ↩ last-window button."
  ]
 },
 {
  "v": "5.10",
  "b": 131,
  "d": "2026-11-17",
  "es": [
   "📜 Misiones ordenadas en tres grupos con su color: Historia (principal), Secundarias y Trabajo (tablón del gremio y encargos de oficio). También en «Disponibles»."
  ],
  "en": [
   "📜 Quests sorted into three colour-coded groups: Story (main), Side and Work (guild board and trade jobs). Also under «Available»."
  ]
 },
 {
  "v": "5.09",
  "b": 130,
  "d": "2026-11-17",
  "es": [
   "💇 Peinado Ado corregido: melena y flequillo propios, cuatro direcciones y anclajes de cabeza en los cinco cuerpos femeninos y cinco masculinos. Sin compresión vertical ni restos del recorte.",
   "🎨 Conserva el tinte original/personalizado, los índices guardados y la apariencia multijugador."
  ],
  "en": [
   "💇 Fixed Ado hairstyle: native layered hair and fringe, four directions and head anchors for all five female and five male bodies. No vertical squeezing or extraction debris.",
   "🎨 Original/custom dye, saved hairstyle indexes and multiplayer appearance preserved."
  ]
 },
 {
  "v": "5.08",
  "b": 129,
  "es": [
   "🎤 Ado llega a STELLA☆LINK, Japón: concierto propio en la sala existente, aspecto detallado y estilo pequeño en el armario de pareja.",
   "💙 Romance, paseos, besos, abrazos, cargar en brazos y familia con Ado. Poses sociales y dibujo HD en brazos también para Miku y Teto.",
   "💇 Peinado de Ado extraído del diseño aprobado: cinco cuerpos por sexo, tinte original/personalizado e hijos que heredan ojos y pelo de sus padres."
  ],
  "en": [
   "🎤 Ado arrives at STELLA☆LINK, Japan: her own show in the existing hall, detailed appearance and small style in the partner wardrobe.",
   "💙 Romance, walks, kisses, hugs, carrying and family with Ado. Social poses and HD carried rendering also for Miku and Teto.",
   "💇 Ado hairstyle extracted from the approved design: five bodies per sex, original/custom dye and children inheriting their parents eyes and hair."
  ]
 },
 {
  "b": 128,
  "v": "5.07",
  "d": "2026-11-17",
  "es": [
   "🗺 Los 11 mapas son ahora bonitos y muestran todo lo que hay: casas, castillos, torres, árboles, lápidas, cristales, corales, relieve, agua, lava y los nombres de las zonas (Velo Roto, Tierras sin Pintar, Altavela…).",
   "📜 Las ventanas ya no vuelven arriba al elegir algo: la Lupa, el inventario, las tiendas y los demás paneles se quedan donde estabas.",
   "✍ Si eres idol, los fans se te acercan en los pueblos y en Japón, te piden autógrafos (+fans), algunos te siguen un rato y se van. Cuanto más famoso, más fans. En el online los demás también los ven."
  ],
  "en": [
   "🗺 All 11 maps now look great and show everything: houses, castles, towers, trees, gravestones, crystals, corals, relief, water, lava and zone names (Broken Veil, Unpainted Lands, Altavela…).",
   "📜 Windows no longer jump back to the top when you pick something: the Magnifier, inventory, shops and other panels stay where you were.",
   "✍ If you are an idol, fans come up to you in towns and in Japan, ask for autographs (+fans), some follow you for a while and leave. The more famous, the more fans. Online, other players see them too."
  ]
 },
 {
  "b": 127,
  "v": "5.06",
  "d": "2026-11-17",
  "es": [
   "🗺 Mapa: ya se puede deslizar hasta todos los bordes (antes se cortaba abajo y a la derecha) y también sin zoom. Nuevos iconos: Gremio de Oficios en los 6 pueblos y Museo de Albor.",
   "🔎 Lupa › Sistemas: arriba del todo, explicado paso a paso con flecha dorada: Gremio, desbloqueos de oficio, granja, tienda en casa, Museo de Albor, caravanas, mercado entre jugadores, torneo, historia de las idols y ropa de oficio.",
   "🔎 Lupa: la pestaña «Poder» ya no desaparece al entrar en Materiales, Equipo, Cosméticos o Jefes."
  ],
  "en": [
   "🗺 Map: you can now drag to every edge (it used to cut off at the bottom and right), even without zoom. New icons: Crafters Guild in all 6 towns and the Albor Museum.",
   "🔎 Magnifier › Systems: at the very top, explained step by step with the golden arrow: Guild, job unlocks, farm, home shop, Albor Museum, caravans, player market, tournament, the idols' story and job clothing.",
   "🔎 Magnifier: the «Power» tab no longer disappears when you open Materials, Gear, Cosmetics or Bosses."
  ]
 },
 {
  "b": 126,
  "v": "5.05",
  "d": "2026-11-17",
  "es": [
   "👕 Las 69 prendas de oficio tienen ahora forma propia y ya no repiten ropa que existía: gorro de trampero, casco con linterna, gorro alto de chef, salacot, máscara con tubo, sombrero cónico, haori con blasones, aletas, geta, sandalias de gladiador y muchas más.",
   "Se adaptan a todas las estructuras de cuerpo, a las 4 direcciones y a la caminata. Si ya tenías alguna, la conservas con su dibujo y nombre nuevos."
  ],
  "en": [
   "👕 All 69 job clothing pieces now have their own shapes and no longer repeat existing clothes: trapper hat, lamp hard hat, tall chef toque, pith helmet, mask and snorkel, conical kasa, crested haori, fins, geta, gladiator sandals and many more.",
   "They fit every body structure, all 4 directions and the walk cycle. If you already had one, you keep it with its new look and name."
  ]
 },
 {
  "b": 125,
  "v": "5.04",
  "d": "2026-11-17",
  "es": [
   "⛏ Oficios más rápidos: del nivel 50 al 75 hace falta la mitad de experiencia, y las 30 primeras acciones de cada oficio al día dan +50 %.",
   "🎁 Los 23 oficios desbloquean algo cada 5 niveles: 114 productos para vender o regalar, 58 muebles y decoraciones, 69 prendas de ropa del oficio, 9 platos de hoguera nuevos (Cocina 55-85) y ventajas de oro y experiencia.",
   "⚔ Cada oficio en nivel 50 da +0,1 % de ataque, como mucho +1 %: ningún oficio es obligatorio.",
   "🏛 Gremio de Oficios en los 6 pueblos: pedidos diarios bien pagados, Taller de oficios, maestrías para todos los oficios (hasta nivel 105), mercado entre jugadores y torneo diario de oficios.",
   "🐔 Granja en casa: gallinero, establo, corral, colmena, perro trufero, estanque e invernadero. Además, tienda propia: los vecinos te compran aunque no estés jugando.",
   "🐫 Caravanas comerciales con el Caravanero, Museo de Albor con 6 colecciones y 7 títulos nuevos.",
   "🎤 Historia de las idols: 3 misiones con cada una de las 13 idols de STELLA☆LINK y PRISM9, con foto firmada y el título «Amigo de las Idols»."
  ],
  "en": [
   "⛏ Faster jobs: levels 50 to 75 need half the experience, and the first 30 actions of each job per day give +50%.",
   "🎁 All 23 jobs unlock something every 5 levels: 114 goods to sell or gift, 58 furniture and decorations, 69 job clothing pieces, 9 new campfire dishes (Cooking 55-85) and gold and XP perks.",
   "⚔ Each job at level 50 gives +0.1% attack, at most +1%: no job is mandatory.",
   "🏛 Crafters Guild in all 6 towns: well-paid daily orders, Crafts workshop, masteries for every job (up to level 105), player market and a daily crafts tournament.",
   "🐔 Home farm: henhouse, stable, sheep pen, beehive, truffle dog, fish pond and greenhouse. Plus your own shop: neighbours buy from you even while you are away.",
   "🐫 Trade caravans with the Caravaneer, the Albor Museum with 6 collections and 7 new titles.",
   "🎤 The idols' story: 3 quests with each of the 13 idols of STELLA☆LINK and PRISM9, with a signed photo and the title «Friend of the Idols»."
  ]
 },
 {
  "b": 124,
  "v": "5.03",
  "d": "2026-11-17",
  "es": [
   "🎨 Iconos de habilidad dibujados de nuevo: espadas, escudos, llamas, copos, flechas, notas, calaveras, guadañas, olas y más, con el color de cada elemento. Ya no salen manchas marrones en el árbol ni en los botones.",
   "✨ Quitado el bloque marrón que tapaba al personaje en Grito, Muro, Avatar, Fortaleza, Égida, Coro y otras: ahora son ondas y contornos brillantes. Los ataques del guerrero pasan de marrón a acero y oro.",
   "🌐 Revisado en multijugador local y online: las 125 armaduras rediseñadas, los 255 cosméticos, los 149 peinados (85 femeninos y 64 masculinos, ninguno borrado) y las 122 habilidades se ven igual en el otro teléfono."
  ],
  "en": [
   "🎨 Skill icons redrawn: swords, shields, flames, snowflakes, arrows, notes, skulls, scythes, waves and more, in each element's colours. No more brown blobs in the tree or the buttons.",
   "✨ Removed the brown block that covered the character in Shout, Wall, Avatar, Fortress, Aegis, Choir and others: now they are waves and glowing outlines. Warrior skills go from brown to steel and gold.",
   "🌐 Checked in local and online multiplayer: the 125 redesigned armours, 255 cosmetics, 149 hairstyles (85 female and 64 male, none removed) and 122 skills look the same on the other phone."
  ]
 },
 {
  "b": 123,
  "v": "5.02",
  "d": "2026-11-17",
  "es": [
   "✨ Las 122 habilidades activas de las siete clases reciben poses y efectos propios, en cuatro direcciones y sobre los cinco cuerpos originales de cada sexo.",
   "🎨 Iconos nuevos para las 146 habilidades, incluidas las 24 pasivas. Los demás jugadores también ven los nuevos ataques.",
   "Se conservan daño, costes, recargas, estados, invocaciones, movimiento y tiempos de golpe. Los nuevos gráficos usan cachés limitadas."
  ],
  "en": [
   "✨ All 122 active skills across seven classes receive their own poses and effects in four directions on the five original bodies of each sex.",
   "🎨 New icons for all 146 skills, including 24 passives. Other players can see the new attacks too.",
   "Damage, costs, cooldowns, statuses, summons, movement and hit timings are preserved. New graphics use bounded caches."
  ]
 },
 {
  "b": 122,
  "v": "5.01",
  "d": "2026-11-17",
  "es": [
   "🛡 Armaduras pulidas en los 30 niveles de equipo: placas, cuero, telas, emblemas y capas propios, sobre los cinco cuerpos masculinos y femeninos originales.",
   "🎨 Iconos nuevos para las 125 piezas en Armaduras del bestiario, inventario, herrería y tiendas, con vista de la pieza equipada en cuatro direcciones.",
   "Se conservan las estadísticas, el progreso, las animaciones y la cobertura del pelo de cada casco."
  ],
  "en": [
   "🛡 Polished armor across all 30 gear tiers: plates, leather, cloth, emblems and capes on the five original male and female bodies.",
   "🎨 New icons for all 125 pieces in the bestiary Armor tab, inventory, smithy and shops, plus a four-direction equipped preview.",
   "Stats, progress, animations and each helmet’s hair coverage are preserved."
  ]
 },
 {
  "b": 121,
  "v": "5.00",
  "d": "2026-11-17",
  "es": [
   "🎨 Los 143 enemigos y jefes aprobados reciben sus dibujos detallados, cuatro vistas, caminata, un ataque animado y VFX separados.",
   "🛡️ Se conservan personajes, NPCs, vida, daño, estadísticas y mecánicas. Excluidos: Slime Verde, Slime Azul, Imitador, Nihil y Lienya. El Reflejo Eclipsado sigue copiando tu aspecto."
  ],
  "en": [
   "🎨 The 143 approved enemies and bosses receive detailed artwork, four views, walking, an animated attack and separate VFX.",
   "🛡️ Player/NPC sprites, health, damage, stats and mechanics are preserved. Green Slime, Blue Slime, Mimic, Nihil and Lienya are excluded. The Eclipsed Reflection still copies your appearance."
  ]
 },
 {
  "b": 120,
  "v": "4.99",
  "d": "2026-11-16",
  "es": [
   "🎨 Rediseño visual de los 119 enemigos y 14 jefes seleccionados del bestiario, con cuatro vistas, caminata, animaciones de ataque y VFX en capa separada.",
   "⚔️ Se conservan vida, daño, estadísticas, alcance, colisiones, IA, botín y cadencias originales. El bestiario muestra los nuevos dibujos con detalle HD."
  ],
  "en": [
   "🎨 Visual redesign of the selected 119 enemies and 14 bosses, with four views, walking, attack animations and separate-layer VFX.",
   "⚔️ Original health, damage, stats, reach, collision, AI, loot and attack timing are preserved. Bestiary portraits use the new HD artwork."
  ]
 },
 {
  "b": 119,
  "v": "4.98",
  "d": "2026-11-16",
  "es": [
   "🥋 Gi naranja sin mangas, emblema y fajín azul: chaqueta, pantalón y pies descalzos para las cinco estructuras femeninas y las cinco masculinas, conservando el busto existente.",
   "📖 Lo vende el tendero de cómics al oeste de Akihabara (Japón) por 24.000 de oro. Las tres piezas van a Vestuario y solo cambian el aspecto."
  ],
  "en": [
   "🥋 Sleeveless orange gi, emblem and blue sash: jacket, trousers and bare feet for all five female and five male structures, preserving existing body shapes.",
   "📖 Sold by the comic shopkeeper in western Akihabara (Japan) for 24,000 gold. All three pieces go to Wardrobe and change appearance only."
  ]
 },
 {
  "b": 118,
  "v": "4.97",
  "d": "2026-11-16",
  "es": [
   "💇 Ocho peinados detallados extraídos de las láminas aprobadas: Zero Two, Kanna, Sailor Moon, Senku, Yuichiro, Frieren, 2B y Lina, con sus accesorios y cuatro vistas. También se incluyen las ocho variantes de la primera muestra.",
   "🎨 Tinte original recupera los colores del diseño; Personalizado utiliza los colores y mechas del estilista. Los accesorios conservan sus colores. Compatible con todas las estructuras de cuerpo."
  ],
  "en": [
   "💇 Eight detailed hairstyles extracted from the approved boards, with accessories and four views: Zero Two, Kanna, Sailor Moon, Senku, Yuichiro, Frieren, 2B and Lina. Includes the eight first-preview variants.",
   "🎨 Original dye restores design colors; Custom uses the stylist colors and highlights. Accessories keep their colors. Supports all body builds."
  ]
 },
 {
  "b": 117,
  "v": "4.96",
  "d": "2026-11-17",
  "es": [
   "🏯 Japón crece hacia el este, al otro lado del río: Takayama, un pueblo de la era Edo (casas de madera con celosías, acequias, linternas, hortensias, sakagura con bola de cedro, mercado de la mañana y puente rojo), e Higashiyama, el Kioto antiguo (una cuesta con terrazas, muros de piedra y escaleras que sube hasta la pagoda, cerezos llorones, sombrillas rojas y casas de té).",
   "👘 54 vecinos nuevos, la mayoría paseando en kimono, y cerezos a los lados de la calle Nakamise de Asakusa.",
   "🛺 Trabajos nuevos (dan oro y objetos, no poder): Conductor de rickshaw (lleva turistas siguiendo la flecha; propina si llegas rápido), Maestro sakero (remueve el arroz en la sakagura), Maestro del té (bate el matcha al ritmo) y Ceramista (centra el barro en el torno). Mercado de la mañana con manzanas, miso y muñecos sarubobo.",
   "🗺 El mapa de Japón (y de los otros mundos) se puede ampliar con + y − y mover con el dedo."
  ],
  "en": [
   "🏯 Japan grows east, across the river: Takayama, an Edo-era town (wooden lattice houses, gutters, lanterns, hydrangeas, cedar-ball sake breweries, a morning market and a red bridge), and Higashiyama, old Kyoto (a slope with terraces, stone walls and stairs climbing to the pagoda, weeping cherries, red parasols and teahouses).",
   "👘 54 new locals, most of them strolling in kimono, and cherry trees along Asakusa's Nakamise street.",
   "🛺 New jobs (gold and items, no power): Rickshaw puller (carry tourists following the arrow; tip if you're quick), Sake brewer (stir the rice at the sakagura), Tea master (whisk matcha to the beat) and Potter (centre the clay on the wheel). Morning market with apples, miso and sarubobo dolls.",
   "🗺 Japan's map (and the other worlds') can be zoomed with + and − and moved with your finger."
  ]
 },
 {
  "b": 116,
  "v": "4.95",
  "d": "2026-11-17",
  "es": [
   "💇 Puntas bicolor: de perfil y de espaldas ahora también se ve el segundo color arriba, como de frente."
  ],
  "en": [
   "💇 Two-tone spikes: from the side and from behind the second colour now shows on top too, like from the front."
  ]
 },
 {
  "b": 115,
  "v": "4.94",
  "d": "2026-11-17",
  "es": [
   "💇 Arreglados los 13 peinados nuevos: de perfil y de espaldas ahora tienen su propia forma (capas, largo, coleta, trenzas, coletas o moño) igual que de frente, en todas las estructuras de chica y chico.",
   "💇 Seis de ellos (Puntas bicolor, Coleta alta rizada, Ondas largas abiertas, Moño lateral y los dos bobs) se cortaban por arriba: ahora caben enteros."
  ],
  "en": [
   "💇 Fixed the 13 new hairstyles: from the side and from behind they now have their own shape (layers, length, ponytail, braids, twintails or bun) matching the front, on every female and male body structure.",
   "💇 Six of them (Two-tone spikes, High curly ponytail, Long open waves, Side bun and both bobs) were cut off at the top: now they fit whole."
  ]
 },
 {
  "b": 114,
  "v": "4.93",
  "d": "2026-11-16",
  "es": [
   "Miku y Teto pueden ser tu pareja, acompañarte y cambiarse de atuendo. Se añadieron 13 peinados recoloreables."
  ],
  "en": [
   "Miku and Teto can become your partner, walk with you, and change outfits. Added 13 recolorable hairstyles."
  ]
 },
 {
  "b": 113,
  "v": "4.92",
  "d": "2026-11-16",
  "es": [
   "Neru pasea por Akihabara y regala su traje. Miku y Teto estrenan trajes de concierto, pasos y retratos. Nuevo peinado recoloreable."
  ],
  "en": [
   "Neru walks around Akihabara and gifts her outfit. Miku and Teto have new concert outfits, moves and portraits. New recolorable hairstyle."
  ]
 },
 {
  "b": 112,
  "v": "4.91",
  "d": "2026-11-16",
  "es": [
   "Compra el traje de Kasane Teto hablando con ella en STELLA☆LINK. El set se guarda en tu Armario y se adapta a todos los cuerpos."
  ],
  "en": [
   "Buy Kasane Teto’s outfit by talking to her at STELLA☆LINK. The set is saved in your Wardrobe and fits every body type."
  ]
 },
 {
  "b": 111,
  "v": "4.90",
  "d": "2026-11-16",
  "es": [
   "Diez criaturas renovadas con cuatro direcciones. Los gólems de Piedra y Escarcha tienen sprites más grandes."
  ],
  "en": [
   "Ten redesigned creatures with four directions. The Stone and Frost Golems have larger sprites."
  ]
 },
 {
  "b": 110,
  "v": "4.89",
  "d": "2026-11-16",
  "es": [
   "Kasane Teto visita STELLA☆LINK. Habla con Akane para ver su concierto con Hatsune Miku."
  ],
  "en": [
   "Kasane Teto visits STELLA☆LINK. Speak to Akane to watch her concert with Hatsune Miku."
  ]
 },
 {
  "b": 109,
  "v": "4.88",
  "d": "2026-11-16",
  "es": [
   "Hatsune Miku visita STELLA☆LINK en Akihabara. Puedes verla caminar y hablar con ella."
  ],
  "en": [
   "Hatsune Miku visits STELLA☆LINK in Akihabara. You can see her walk and talk to her."
  ]
 },
 {
  "b": 108,
  "v": "4.87",
  "d": "2026-11-17",
  "es": [
   "💇 Peinado nuevo para chicas y chicos: Melena de puntas (larga hasta media espalda, mechones en pico, puntas en la coronilla y flequillo desfilado). En el editor y la peluquería, con cualquier color."
  ],
  "en": [
   "💇 New hairstyle for girls and boys: Spiky long mane (down to mid-back, pointed locks, spikes on the crown and a choppy fringe). In the editor and the barber, in any colour."
  ]
 },
 {
  "b": 107,
  "v": "4.86",
  "d": "2026-11-16",
  "es": [
   "💙 Ruri, la novena integrante de PRISM9 (antes PRISM8), con el sprite de tu dibujo: pasea por el Cruce de Shibuya, se puede enamorar (beso y abrazo con su propio sprite) y baila con el grupo en la sala de Akihabara. La estilista Mio vende su Corsé Azul.",
   "💇 Peinado nuevo para chicas: Melena de Ruri. Color de pelo nuevo para chicas y chicos: Turquesa vivo.",
   "📖 Tienda de cómics en Akihabara: 8 mangas que se leen desde la mochila (viñetas con las idols, el héroe, los gatos y la Ventisca) y un dependiente otaku que te cuenta historias y curiosidades del mundo.",
   "🗺 El mapa de las Tierras sin Pintar (Lienzo Blanco) ya sale en el panel del mapa."
  ],
  "en": [
   "💙 Ruri, the ninth member of PRISM9 (formerly PRISM8), with the sprite from your drawing: she hangs around Shibuya Crossing, can be romanced (kiss and hug with her own sprite) and dances with the group at the Akihabara hall. Stylist Mio sells her Blue Corset.",
   "💇 New hairstyle for girls: Ruri's mane. New hair colour for girls and boys: Bright turquoise.",
   "📖 Comic shop in Akihabara: 8 manga you read from your bag (panels with the idols, the hero, the cats and the Ventisca) and an otaku shopkeeper who tells you stories and trivia about the world.",
   "🗺 The Unpainted Lands (White Canvas) map now shows in the map panel."
  ]
 },
 {
  "b": 106,
  "v": "4.85",
  "d": "2026-11-16",
  "es": [
   "💗 Romance con las idols: las 5 de STELLA☆LINK (te esperan en la sala de Akihabara cuando no actúan) y un grupo nuevo, PRISM8, con 8 idols (Kira, Umi, Sena, Hana, Ryo, Mika, Jun y Nene) que pasean por el Cruce de Shibuya. Regalos, citas, pareja, boda e hijos como con cualquier pareja.",
   "🎤 PRISM8 actúa en la sala de Akihabara un concierto sí y otro no, con sus 8 idols bailando en el escenario.",
   "💇 Peinado nuevo: Lobo en capas (melena a capas con flequillo desfilado), el de Kira. También en el editor y la peluquería.",
   "♨ Onsen del Fuji: ryokan al suroeste del lago del Fuji con baño termal (vida y maná al máximo, +8 % de ataque y velocidad), mural del Fuji, leche con café y huevos de onsen.",
   "🐱 Café de gatos en Akihabara: entra, acaricia a los 9 gatos (+5 % de ataque y velocidad) y pide un neko latte.",
   "👘 Tienda de kimonos en Asakusa: 6 kimonos y yukatas con flores, obi, sandalias y horquilla kanzashi.",
   "👗 La estilista Mio vende 9 looks más: los 8 de PRISM8 (corsé vaquero, estrellas de mar, vestido boho, tirantes con shorts, gabardina, chaqueta universitaria, peto vaquero y Y2K) y el Traje de Diva Virtual en turquesa."
  ],
  "en": [
   "💗 Romance with the idols: the 5 of STELLA☆LINK (they wait for you in the Akihabara hall when not performing) and a new group, PRISM8, with 8 idols (Kira, Umi, Sena, Hana, Ryo, Mika, Jun and Nene) who hang around Shibuya Crossing. Gifts, dates, partner, wedding and children like any partner.",
   "🎤 PRISM8 performs at the Akihabara hall every other concert, with its 8 idols dancing on stage.",
   "💇 New hairstyle: Layered wolf cut (Kira's). Also in the editor and the barber.",
   "♨ Fuji Onsen: a ryokan southwest of Fuji's lake with a hot spring bath (full HP and mana, +8% attack and speed), a Fuji mural, coffee milk and onsen eggs.",
   "🐱 Cat café in Akihabara: go in, pet the 9 cats (+5% attack and speed) and order a neko latte.",
   "👘 Kimono shop in Asakusa: 6 kimonos and yukatas with flowers, obi, sandals and a kanzashi hairpin.",
   "👗 Stylist Mio sells 9 more looks: PRISM8's 8 (denim corset, starfish tee, boho dress, tank top with shorts, trench coat, varsity jacket, denim overalls and Y2K) and the Virtual Diva Outfit in turquoise."
  ]
 },
 {
  "b": 105,
  "v": "4.84",
  "d": "2026-11-16",
  "es": [
   "👗 8 trajes de idol nuevos, sacados de tus referencias, que se adaptan a todas las estructuras de cuerpo (chica y chico) y a las 4 direcciones: Uniforme Escolar de Idol, Vestido Blanco de Escenario, Chaqueta Peluda de Pop, Traje de Diva Virtual (en violeta), Top de Estrella Plateada (con horquillas de estrella), Conjunto Rosa Peluche (con calentadores), Armadura de Idol Robot y Vestido Maid de Estrellas.",
   "🛍 Los vende la estilista Mio en la sala STELLA☆LINK de Akihabara (junto a la salida). Cada traje trae parte de arriba, falda y botas, y va directo al armario.",
   "🔎 Lupa › Sistemas: Japón explicado por partes (idols y carrera de idol, Osaka/Okinawa/Nagasaki/Fushimi Inari, rally de sellos, ropa de idol) y una lista con las ideas para las próximas versiones (onsen, café de gatos, tienda de kimonos, historia y romance de las idols)."
  ],
  "en": [
   "👗 8 new idol outfits, made from your references, that fit every body structure (female and male) and all 4 directions: Idol School Uniform, White Stage Dress, Fluffy Pop Jacket, Virtual Diva Outfit (in violet), Silver Star Top (with star hair clips), Pink Fluffy Set (with leg warmers), Robot Idol Armour and Starry Maid Dress.",
   "🛍 Stylist Mio sells them in the STELLA☆LINK hall in Akihabara (by the exit). Each outfit has a top, skirt and boots, and goes straight to your wardrobe.",
   "🔎 Magnifier › Systems: Japan explained in parts (idols and idol career, Osaka/Okinawa/Nagasaki/Fushimi Inari, stamp rally, idol clothes) and a list of ideas for the next versions (onsen, cat café, kimono shop, idol story and romance)."
  ]
 },
 {
  "b": 104,
  "v": "4.83",
  "d": "2026-11-16",
  "es": [
   "🗾 Japón crece hacia el sur: Osaka, Okinawa y Nagasaki nuevas, y el túnel de toriis de Fushimi Inari en Kioto.",
   "🎤 Idols STELLA☆LINK (Hikari, Sora, Mei, Rin y Yuzu) con su sala de conciertos en Akihabara: concierto cada 2 minutos y medio con escenario, luces, pantalla LED y fans con barras de luz. Anima con wotagei (minijuego de ritmo) y gana oro y +5 % de ataque y velocidad.",
   "🌟 Hazte idol: pasa la audición de la productora Akane, da conciertos para ganar fans y oro y sube de rango (Aprendiz → Debut → Idol en ascenso → Idol popular → Top idol → Leyenda de Hoshizora). Títulos nuevos: Idol en Debut, Top Idol y Leyenda de Hoshizora.",
   "🛍 Tienda de recuerdos: cromos de las 5 idols (colección completa = título «Fan número uno»), barra de luz (+10 % en el wotagei), trajes de idol de cada color y botas de plataforma.",
   "🐙 Osaka · Dōtonbori: canal con barcos, puente, carteles gigantes con pulpo, cangrejo y dragón, pantallas, reflejos de neón por la noche, paseo en barco (2.000 oro, +8 % de velocidad) y puestos de takoyaki, okonomiyaki y kushikatsu.",
   "🦈 Okinawa: playa con palmeras, sombrillas, hibiscos y shisas, y el Acuario Churaumi con su tanque gigante, tiburón ballena y mantas (+6 % de ataque y velocidad al contemplarlo). Peluche de tiburón ballena.",
   "🏘 Cuesta de Nagasaki: terrazas con casitas, muros de piedra, escaleras, postes con cables, señales y espejos, hortensias, mirador y puerto con barcos.",
   "⛩ Fushimi Inari: túnel de toriis uno tras otro, zorros de piedra, tablillas ema y omikuji diaria (hasta +10 % de ataque y velocidad).",
   "📮 Rally de 10 sellos por todo Japón (salen en el mapa). Completo: 50.000 de oro, 5 bentōs y el título «Viajero de Japón». 28 vecinos nuevos que hablan en su dialecto."
  ],
  "en": [
   "🗾 Japan grows south: new Osaka, Okinawa and Nagasaki, and the Fushimi Inari torii tunnel in Kyoto.",
   "🎤 STELLA☆LINK idols (Hikari, Sora, Mei, Rin and Yuzu) with their concert hall in Akihabara: a concert every two and a half minutes with stage, lights, LED screen and fans with penlights. Cheer with wotagei (rhythm minigame) for gold and +5% attack and speed.",
   "🌟 Become an idol: pass producer Akane's audition, give concerts to win fans and gold and rank up (Trainee → Debut → Rising idol → Popular idol → Top idol → Hoshizora legend). New titles: Debut Idol, Top Idol and Hoshizora Legend.",
   "🛍 Merch stand: photo cards of the 5 idols (full collection = title «Number one fan»), penlight (+10% wotagei score), idol outfits in each colour and platform boots.",
   "🐙 Osaka · Dotonbori: canal with boats, bridge, giant octopus, crab and dragon signs, screens, neon reflections at night, boat ride (2,000 gold, +8% speed) and takoyaki, okonomiyaki and kushikatsu stalls.",
   "🦈 Okinawa: beach with palm trees, umbrellas, hibiscus and shisa, and the Churaumi Aquarium with its giant tank, whale shark and mantas (+6% attack and speed when you gaze at it). Whale shark plushie.",
   "🏘 Nagasaki Slopes: terraces with little houses, stone walls, stairs, poles with wires, signs and mirrors, hydrangeas, a viewpoint and a harbour with boats.",
   "⛩ Fushimi Inari: a tunnel of torii one after another, stone foxes, ema boards and a daily omikuji (up to +10% attack and speed).",
   "📮 A rally of 10 stamps across Japan (shown on the map). Complete: 50,000 gold, 5 bentos and the title «Japan Traveller». 28 new locals who speak their dialect."
  ]
 },
 {
  "b": 103,
  "v": "4.82",
  "d": "2026-11-16",
  "es": [
   "🌱 Japón con pasto nuevo: tonos que se funden, matas de hierba, tréboles, florecitas de colores, piedrecitas y pétalos caídos bajo los cerezos.",
   "🗾 Mapa de Japón en el panel del mapa (flecha ▶ hasta «Japón»): barrios con su nombre en español y en japonés, tejados de colores, el Fuji nevado, cerezos, templos y leyenda con comida, karaoke y recreativos, monumentos y aeropuerto.",
   "🏙 Calles como Akihabara y Shinjuku: edificios estrechos y altos pegados unos a otros, cada uno con su fachada, carteles verticales que sobresalen y brillan de noche, carteles por piso, aparatos de aire, depósitos en la azotea y tiendas iluminadas en la planta baja.",
   "⚡ Cables de luz entre los postes de todas las aceras de la ciudad.",
   "🏮 Callejones (yokocho) entre los edificios con linternas rojas, máquinas expendedoras, bicis, cubos y cajas. Puestos de takoyaki en Akihabara y de yakitori en Shinjuku (comida que cura).",
   "🚦 Cruce de Shibuya con tres pantallas gigantes de anuncios animados: cuando todos los semáforos se ponen en rojo, la gente cruza a la vez desde las cuatro esquinas, también en diagonal.",
   "🚕 Taxis amarillos y verdes con luz en el techo, más coches y gente paseando por las aceras."
  ],
  "en": [
   "🌱 Japan has new grass: blending tones, grass tufts, clovers, little coloured flowers, pebbles and fallen petals under the cherry trees.",
   "🗾 Japan map in the map panel (arrow ▶ to «Japan»): districts named in English and Japanese, coloured roofs, snowy Fuji, cherry trees, temples and a legend with food, karaoke and arcade, landmarks and airport.",
   "🏙 Streets like Akihabara and Shinjuku: narrow, tall buildings packed together, each with its own facade, vertical signs that stick out and glow at night, signs on every floor, air conditioners, rooftop tanks and lit shops on the ground floor.",
   "⚡ Power lines between the poles on every city pavement.",
   "🏮 Alleys (yokocho) between the buildings with red lanterns, vending machines, bikes, bins and crates. Takoyaki stalls in Akihabara and yakitori stalls in Shinjuku (food that heals).",
   "🚦 Shibuya Crossing with three giant screens of animated adverts: when every light turns red, people cross at once from all four corners, diagonally too.",
   "🚕 Yellow and green taxis with a roof light, more cars and people walking on the pavements."
  ]
 },
 {
  "b": 102,
  "v": "4.81",
  "d": "2026-11-16",
  "es": [
   "🗺 El mapa del principio crece: al sur de Albor hay tierra nueva con el Camposanto del Alba (tributo a los caídos, tumbas y la cuidadora Odila) y el Aeródromo de Albor.",
   "✈ Aeródromo: pista, terminal, torre y hangar con 4 aviones que aterrizan, embarcan y despegan, y pasajeros entrando. Dentro, viajeros de 12 países, café, billete a Japón (nivel 400) y espera en la sala hasta embarcar.",
   "🗾 Japón, el mapa más grande del juego: Monte Fuji con la pagoda y los cerezos, Kioto con el Pabellón Dorado, el sendero de toriis y geishas, Akihabara con carteles de anime, Tokio y su torre, Shinjuku y Kabukichō con neones, Asakusa con la Puerta del Trueno y el aeropuerto. Calles con semáforos y coches, y 78 japoneses (sin nombre: Japonés 1, Japonesa 2…).",
   "🎤 Se puede entrar al karaoke (minijuego de cantar), al ramen, a los recreativos (máquina de peluches y juego de reflejos) y a las konbinis.",
   "👴 Tus hijos, nietos y bisnietos cumplen años, se jubilan a los 65 y mueren de viejos (despacio). Sus tumbas aparecen en el Camposanto. Nuevo 🌳 árbol genealógico en ❤ Familia."
  ],
  "en": [
   "🗺 The starting map grows: south of Albor there is new land with the Dawn Graveyard (tribute to the fallen, graves and Odila the keeper) and the Albor Aerodrome.",
   "✈ Aerodrome: runway, terminal, tower and hangar with 4 planes that land, board and take off, and passengers walking in. Inside, travellers from 12 countries, a café, a ticket to Japan (level 400) and a wait in the lounge until boarding.",
   "🗾 Japan, the largest map in the game: Mount Fuji with the pagoda and cherry trees, Kyoto with the Golden Pavilion, the torii path and geishas, Akihabara with anime billboards, Tokyo and its tower, Shinjuku and Kabukichō with neon, Asakusa with the Thunder Gate and the airport. Streets with traffic lights and cars, and 78 Japanese people (unnamed: Japanese man 1, Japanese woman 2…).",
   "🎤 You can enter the karaoke (singing minigame), the ramen shop, the arcade (claw machine and reflex game) and the konbinis.",
   "👴 Your children, grandchildren and great-grandchildren grow older, retire at 65 and die of old age (slowly). Their graves appear in the Graveyard. New 🌳 family tree in ❤ Family."
  ]
 },
 {
  "b": 101,
  "v": "4.80",
  "d": "2026-11-16",
  "es": [
   "💇 20 peinados anime nuevos sacados de tus láminas. Chica: Lisa con raya, Coleta anime, Lisa tapando un ojo, Rizos con flequillo, Ondas de lado, Dos trenzas, Coletitas bajas, Moño despeinado, Media coleta, Bob en capas, Bob con flequillo recto, Corto rizado, Corto liso, Cuadrado largo delante, Lisa larga con flequillo, Cebollas, Cuadrado ondulado, Coletas largas y Ondas largas anime. Chico: Despeinado anime.",
   "❄ Las nevadas duran mucho menos (de 30 a 75 segundos) y en la nieve de fin de año solo nieva 1 minuto de cada 3, así el frío sube menos."
  ],
  "en": [
   "💇 20 new anime hairstyles taken from your sheets. Female: Straight side part, Anime ponytail, Straight over one eye, Curls with bangs, Side waves, Two braids, Low pigtails, Messy bun, Half-up, Layered bob, Blunt bob, Short curly, Short straight, Angled bob, Long straight with bangs, Space buns, Wavy bob, Long twintails and Long anime waves. Male: Messy anime.",
   "❄ Snowfalls are much shorter (30 to 75 seconds) and during the end-of-year snow it only snows 1 minute out of 3, so you get less cold."
  ]
 },
 {
  "b": 100,
  "v": "4.79",
  "d": "2026-11-16",
  "es": [
   "💇 10 peinados anime nuevos al estilo del pelo de Lienya, por mechones con rizos en espiral, flequillo en punta y brillo. Chica: Rizos de diosa, Seda anime, Coletas taladro, Nube rizada y Cola rizada. Chico: Puntas de héroe, Rizos revueltos, Melena salvaje, Flequillo de príncipe y Lobo rebelde. Se ven en las 8 estructuras de cuerpo, con cualquier color y mechas.",
   "Los peinados emo vuelven a salir en la creación y la peluquería (estaban ocultos por error)."
  ],
  "en": [
   "💇 10 new anime hairstyles in the style of Lienya's hair, drawn lock by lock with spiral curls, pointed fringes and shine. Female: Goddess curls, Anime silk, Drill twintails, Curly cloud and Curly ponytail. Male: Hero spikes, Tousled curls, Wild mane, Prince fringe and Rebel wolf. They fit all 8 body types, with any colour and highlights.",
   "Emo hairstyles show up again in character creation and at the hairdresser (they were hidden by mistake)."
  ]
 },
 {
  "b": 99,
  "v": "4.78",
  "d": "2026-11-16",
  "es": [
   "🌸 Lienya, después de vencerla, usa exactamente el dibujo de Sergio: pelo lila enorme y rizado, cara oscura y vestido, de frente, de perfil y de espaldas."
  ],
  "en": [
   "🌸 After you defeat her, Lienya uses exactly Sergio's drawing: huge curly lilac hair, dark face and dress, from the front, side and back."
  ]
 },
 {
  "b": 98,
  "v": "4.77",
  "d": "2026-11-16",
  "es": [
   "🌸 Lienya, después de vencerla, vuelve a ser un personaje como los del juego, ahora con un pelo nuevo como el de su dibujo: lila, salvaje y rizado, con volumen arriba y mechones que ondean hasta la cintura. Antes de vencerla se ve su dibujo pequeño."
  ],
  "en": [
   "🌸 After you defeat her, Lienya is a game-style character again, now with new hair like her drawing: lilac, wild and curly, with volume on top and locks waving down to her waist. Before you defeat her, her small drawing is shown."
  ]
 },
 {
  "b": 97,
  "v": "4.76",
  "d": "2026-11-16",
  "es": [
   "🌸 Lienya ahora se ve con su propio dibujo también en su forma de persona (cuando te vigila, cuando habla y después de vencerla): pelo salvaje, cara y ojos brillantes."
  ],
  "en": [
   "🌸 Lienya now uses her own drawing in her person form too (when she watches you, talks and after you defeat her): wild hair, face and glowing eyes."
  ]
 },
 {
  "b": 96,
  "v": "4.75",
  "d": "2026-11-15",
  "es": [
   "🌸 Descubrimiento en Las Tierras sin Pintar: Lienya, la Diosa sin Pintar. Al principio solo te vigila desde lejos y desaparece si te acercas.",
   "Después de vencer a El Lienzo en Blanco te espera junto a la puerta de luz: pregúntale quién es y revelará su forma verdadera (con el dibujo de Sergio). Súper jefe de nivel 410, muy difícil, con 5 ataques: Ráfaga del Vacío, Círculo de Olvido, Tentáculos Incoloros, Lluvia Sin Color y Desvanecer.",
   "🎨 Al vencerla te enseña el oficio de Artista: pinta los caballetes del borde para devolverle el color (bonos de ataque, defensa, vida y experiencia).",
   "💕 Se queda junto a Mael y la puedes enamorar y casarte con ella. Capítulo nuevo en el Libro del Vínculo con cinemática, y su guía en la lupa con flecha."
  ],
  "en": [
   "🌸 A discovery in the Unpainted Lands: Lienya, the Unpainted Goddess. At first she only watches you from afar and vanishes if you get close.",
   "After defeating The Blank Canvas she waits by the door of light: ask her who she is and she will reveal her true form (with Sergio's drawing). A very hard level 410 super boss with 5 attacks: Void Burst, Circle of Oblivion, Colourless Tentacles, Colourless Rain and Vanish.",
   "🎨 Once defeated she teaches you the Artist job: paint the border's easels to bring its colour back (attack, defence, HP and experience bonuses).",
   "💕 She stays next to Mael and you can win her heart and marry her. New chapter in the Book of the Bond with a cutscene, and her guide in the magnifier with an arrow."
  ]
 },
 {
  "b": 95,
  "v": "4.74",
  "d": "2026-11-15",
  "es": [
   "💪 Nueva pestaña Poder en la lupa: tu poder ahora y qué te falta (arma, herrería, arma despertada, maestría, clase, subraza, Poder del Velo, Trazos y técnicas), la tabla del poder máximo a nivel 400 por clase y cada forma de ganar poder explicada: equipo, armas ancestrales, herrería, Trazos (límite 50), técnicas de rivales, mentores y academia, anillos, mascotas, comida y familia."
  ],
  "en": [
   "💪 New Power tab in the magnifier: your power now and what you're missing (weapon, blacksmith, awakened weapon, mastery, class, subrace, Veil Power, Strokes and techniques), the level 400 max power table by class and every way to gain power explained: gear, ancestral weapons, blacksmith, Strokes (limit 50), rival, mentor and academy techniques, rings, pets, food and family."
  ]
 },
 {
  "b": 94,
  "v": "4.73",
  "d": "2026-11-15",
  "es": [
   "El número de Poder ahora cuenta los Trazos, las técnicas (amistades, mentores y academia) y las armas ancestrales. Antes daban su bono en combate pero no salían en el Poder."
  ],
  "en": [
   "The Power number now counts Strokes, techniques (friendships, mentors and academy) and ancestral weapons. They already gave their bonus in combat but didn't show in Power."
  ]
 },
 {
  "b": 93,
  "v": "4.72",
  "d": "2026-11-15",
  "es": [
   "🛡 Armaduras de Las Tierras sin Pintar con los conceptos de Sergio (tiers 27-30): abrigo crema y bufanda morada del bardo, túnica con ribetes de oro y colgante del mago, placas de cal agrietadas y capa morada del guerrero, manto de escamas con perla del pez, correas y bufanda del ninja, círculo morado y talismanes del invocador, y túnica crema para el arquero.",
   "Se ajustan a las 8 estructuras de cuerpo (revisión automática sin avisos) y cambian de tono por tier: tiza, trazo, cal y lienzo. Van con la cabeza descubierta, como en los dibujos.",
   "Ya no sale el manto celeste de Celestia con estas armaduras."
  ],
  "en": [
   "🛡 Unpainted Lands armour with Sergio's concepts (tiers 27-30): the bard's cream coat and purple scarf, the mage's gold-trimmed robe and pendant, the warrior's cracked lime plates and purple cape, the fish's scale mantle with a pearl, the ninja's straps and scarf, the summoner's purple circle and talismans, and a cream tunic for the archer.",
   "They fit all 8 body types (automatic check with no warnings) and change tone by tier: chalk, stroke, lime and canvas. Worn bareheaded, like in the drawings.",
   "Celestia's sky-blue mantle no longer appears with this armour."
  ]
 },
 {
  "b": 92,
  "v": "4.71",
  "d": "2026-11-15",
  "es": [
   "🗡 Armas de Las Tierras sin Pintar con el dibujo de Sergio: cinco por clase (laúd-espada, cetro-pincel, espadón del vacío blanco, tridente perlado, katana pálida, bastón de sellos…). Tiers 27 (nivel 360), 28 (372), 29 (384) y 30 (396) en la herrería con Tinta Viva y Pigmento Puro.",
   "✨ El arma del Lienzo Eterno (tier 31, nivel 400): solo la suelta El Lienzo en Blanco.",
   "Armaduras de tiza, trazo, cal y lienzo (27-30). Su aspecto propio, como en los conceptos de Sergio, llega en la próxima versión.",
   "El arquero no salía en la hoja: lleva arcos de tiza en blanco y lila.",
   "Dificultad y PvP medidos de nuevo con el equipo nuevo."
  ],
  "en": [
   "🗡 Unpainted Lands weapons with Sergio's drawing: five per class (lute-sword, brush-sceptre, white void greatsword, pearl trident, pale katana, seal staff…). Tiers 27 (level 360), 28 (372), 29 (384) and 30 (396) at the blacksmith with Living Ink and Pure Pigment.",
   "✨ The Eternal Canvas weapon (tier 31, level 400): only dropped by The Blank Canvas.",
   "Chalk, stroke, lime and canvas armour (27-30). Their own look, like Sergio's concepts, comes in the next version.",
   "The archer wasn't on the sheet: it carries chalk bows in white and lilac.",
   "Difficulty and PvP measured again with the new gear."
  ]
 },
 {
  "b": 91,
  "v": "4.70",
  "d": "2026-11-15",
  "es": [
   "⭐ Nivel máximo 400. Las Tierras sin Pintar ahora van del 300 al 400: Orilla del Boceto, Llanura de los Trazos, Ciénaga de los Borrones, El Marco Roto y El Lienzo en Blanco (385-400).",
   "🖌 Criaturas con el dibujo de Sergio: Babosa Borrada, Lobo Inacabado, Araña de Tiza, Caballero Vacío, Esqueleto Sin Tinta, Gólem de Cal, Espectro del Lienzo, Pez Pálido, Mimo del Silencio y Nihilito.",
   "⚔ Jefes nuevos con su dibujo: Eco del Vencido (310), El Fragmento sin Color (320) y La Sierpe de Tormenta (330), cada uno con su misión de Mael; El Lienzo en Blanco tiene su nuevo aspecto y es de nivel 400.",
   "Lupa › Sistemas › «Las Tierras sin Pintar»: cómo llegar, zonas, criaturas, jefes, misiones y Trazos (ahora desde el nivel 400).",
   "Dificultad medida otra vez: los 72 jefes dentro de su objetivo. Próximamente: las armas y armaduras del Lienzo (tiers 27-30)."
  ],
  "en": [
   "⭐ Max level 400. The Unpainted Lands now go from 300 to 400: Sketch Shore, Plain of Strokes, Swamp of Smudges, The Broken Frame and The Blank Canvas (385-400).",
   "🖌 Creatures with Sergio's drawing: Erased Slug, Unfinished Wolf, Chalk Spider, Hollow Knight, Inkless Skeleton, Lime Golem, Canvas Specter, Pale Fish, Mime of Silence and Little Nihil.",
   "⚔ New bosses with their drawing: Echo of the Vanquished (310), The Colourless Fragment (320) and The Storm Serpent (330), each with a quest from Mael; The Blank Canvas has its new look and is level 400.",
   "Magnifier › Systems › \"The Unpainted Lands\": how to get there, zones, creatures, bosses, quests and Strokes (now from level 400).",
   "Difficulty measured again: all 72 bosses within target. Coming soon: the Canvas weapons and armour (tiers 27-30)."
  ]
 },
 {
  "b": 90,
  "v": "4.69",
  "d": "2026-11-15",
  "es": [
   "🖌 Nuevo continente: Las Tierras sin Pintar (nivel 300-350), el borde del mundo donde la Ventisca todavía no ha pintado. Se entra por el puente blanco al este de Albor después de vencer a la Luna Sonriente; habla con Mael, la Pintora del Borde.",
   "Todo se ve como un boceto sin color sobre un vacío morado, y en el cielo una mano gigante pinta con su pincel. Cada criatura que vences devuelve el color a su zona.",
   "Criaturas esbozadas (slimes a medio pintar, gólems de boceto, esqueletos, lobos de carboncillo, borrones de tinta…), 4 jefes nuevos y el súper jefe El Lienzo en Blanco, con 6 misiones y su capítulo y cinemática en el Libro del Vínculo.",
   "Trazos: al nivel máximo la experiencia sigue sumando (hasta 50 Trazos, +0,4 % de ataque, defensa y vida cada uno). Mael cambia Tinta Viva por Trazos.",
   "Todos los jefes nuevos pasan la medición de dificultad. Explicado en la lupa › Sistemas, con flecha al puente."
  ],
  "en": [
   "🖌 New continent: The Unpainted Lands (level 300-350), the edge of the world where the Ventisca has not painted yet. Enter through the white bridge east of Albor after defeating the Smiling Moon; talk to Mael, the Painter of the Border.",
   "Everything looks like a colourless sketch over a purple void, and in the sky a giant hand paints with its brush. Every creature you defeat gives its zone its colour back.",
   "Sketched creatures (half-painted slimes, sketch golems, skeletons, charcoal wolves, ink smudges…), 4 new bosses and the super boss The Blank Canvas, with 6 quests and its chapter and cutscene in the Book of the Bond.",
   "Strokes: at max level experience keeps adding up (up to 50 Strokes, +0.4% attack, defence and HP each). Mael trades Living Ink for Strokes.",
   "All new bosses pass the difficulty measurement. Explained in the magnifier › Systems, with an arrow to the bridge."
  ]
 },
 {
  "b": 89,
  "v": "4.68",
  "d": "2026-11-15",
  "es": [
   "⚖ Dificultad de los 64 jefes medida y ajustada: antes caían en segundos. Ahora, en solitario y con buen equipo, un jefe de zona dura de 1 a 3 minutos, uno de continente de 3 a 5 y los súper jefes de 6 a 10 (Nihil 9, El Sin Nombre 10).",
   "Con 4 amigos se tarda unos 2/3 de eso y con 2 hijos, un poco menos que solo: siempre se puede pasar solo, con familia o con amigos.",
   "Solo cambia la vida de los jefes; el PvP no se toca."
  ],
  "en": [
   "⚖ The difficulty of all 64 bosses was measured and adjusted: they used to fall in seconds. Now, solo with good gear, a zone boss lasts 1-3 minutes, a continent boss 3-5 and super bosses 6-10 (Nihil 9, the Nameless One 10).",
   "With 4 friends it takes about 2/3 of that and with 2 kids a bit less than solo: it can always be beaten solo, with family or with friends.",
   "Only boss HP changes; PvP is untouched."
  ]
 },
 {
  "b": 88,
  "v": "4.67",
  "d": "2026-11-15",
  "es": [
   "Lupa › Sistemas › «Nihil, el Ente Oscuro»: ahora dice dónde está (Corona del Cielo, en Celestia), el camino de misiones para llegar, cómo vencer cada ataque, sus fases y qué suelta. Con flecha dorada para ir."
  ],
  "en": [
   "Magnifier › Systems › \"Nihil, the Dark Entity\": it now says where it is (Crown of the Sky, in Celestia), the quest path to get there, how to beat each attack, its phases and its drops. With a golden arrow to go there."
  ]
 },
 {
  "b": 87,
  "v": "4.66",
  "d": "2026-11-15",
  "es": [
   "Arreglado el fuego que se quedaba pegado al héroe con la runa de fuego: ahora el aura de la runa solo aparece un instante al golpear a un monstruo, más pequeña y en el arma.",
   "Opciones › «Aura de armas imbuidas» para apagar todas las auras.",
   "En la forja puedes quitar la runa del arma, y tocar otra vez la misma Esencia de imbuir la cancela."
  ],
  "en": [
   "Fixed the fire stuck to the hero with the fire rune: the rune's aura now only flashes for a moment when you hit a monster, smaller and on the weapon.",
   "Options › \"Imbued weapon aura\" to turn all auras off.",
   "At the forge you can remove the weapon's rune, and tapping the same Imbue essence again cancels it."
  ]
 },
 {
  "b": 86,
  "v": "4.65",
  "d": "2026-11-15",
  "es": [
   "⚠ Nihil renovado con tu dibujo: flota, se ve en las 4 direcciones y tiene 6 ataques nuevos con sus sprites (Orbe Umbrío, Garra del Vacío, Pilar Oscuro, Lluvia de Cristales, Nova Nihil y Prisión Sombría). Todo se avisa en el suelo; al 60 % llama sombras y al 25 % combina ataques. Solo aparece en la Corona del Cielo.",
   "🔥 Armas imbuidas: fuego, hielo, rayo y agua se ven en tu arma (con tu dibujo) al usar habilidades de ese elemento, con runas o con las nuevas Esencias de imbuir (5 min).",
   "⚔ Maestría de armas mucho más rápida (sube más con enemigos de nivel alto) y el arma despierta antes.",
   "🧪 Las pociones curativas esperan 8 s entre una y otra; el botón muestra la cuenta atrás.",
   "🏛 Museo de aventuras: trofeos de los 64 jefes con su dibujo, hallazgos arqueológicos, medallas de festivales y tus primeras armas. Los aldeanos lo visitan y lo comentan.",
   "🏠 Casa útil: vitrina, pedestal, taller del artesano, biblioteca, sótano secreto (40 huecos), cama de invitados, macetero mágico, mesa de alquimia y decoración nueva.",
   "🌙 Jardinería mágica: 6 plantas que crecen con su clima (la Flor Lunar brilla de noche) y elixires de alquimia.",
   "🤝 Amistades, rivales y mentores: charla cada día, duelos de rivales y técnicas que te enseñan.",
   "🎉 Festivales cada 3 días: concurso musical, cocina, baile, carrera y apuestas de caracoles.",
   "🗡 Armas ancestrales con historia: despiertan restaurando su santuario, hablando con quien conoció a su portador y venciendo a su creador.",
   "📜 Crónicas del mundo en el Libro del Vínculo: jefes, pueblos, familia, descubrimientos, decisiones y secretos sin resolver. 📝 Examen de la Academia con técnica exclusiva.",
   "Más de 120 objetos nuevos con sprite. Todo explicado en la lupa › Sistemas."
  ],
  "en": [
   "⚠ Nihil remade with your drawing: it floats, shows in all 4 directions and has 6 new attacks with their sprites (Umbral Orb, Void Claw, Dark Pillar, Crystal Rain, Nihil Nova and Shadow Prison). Everything is warned on the ground; at 60% it calls shadows and at 25% it combines attacks. It only appears in the Crown of the Sky.",
   "🔥 Imbued weapons: fire, ice, lightning and water show on your weapon (with your drawing) when using skills of that element, with runes or with the new Imbue essences (5 min).",
   "⚔ Much faster weapon mastery (more from high-level enemies) and the weapon awakens sooner.",
   "🧪 Healing potions have an 8 s cooldown; the button shows the countdown.",
   "🏛 Adventure museum: trophies from the 64 bosses with their drawing, archaeological finds, festival medals and your first weapons. Villagers visit and comment on it.",
   "🏠 Useful house: display case, pedestal, artisan workshop, library, secret cellar (40 slots), guest bed, magic planter, alchemy table and new decoration.",
   "🌙 Magic gardening: 6 plants that grow with their weather (the Moonflower glows at night) and alchemy elixirs.",
   "🤝 Friendships, rivals and mentors: chat every day, rival duels and techniques they teach you.",
   "🎉 Festivals every 3 days: music contest, cooking, dance, race and snail betting.",
   "🗡 Ancestral weapons with a story: they awaken by restoring their shrine, talking to whoever knew their bearer and defeating their creator.",
   "📜 World chronicles in the Book of the Bond: bosses, towns, family, discoveries, decisions and unsolved secrets. 📝 Academy exam with an exclusive technique.",
   "Over 120 new items with sprites. Everything explained in the magnifier › Systems."
  ]
 },
 {
  "b": 85,
  "v": "4.64",
  "d": "2026-11-15",
  "es": [
   "🎬 Cinemáticas en pixel art: el pasado del mundo se ve con escenas animadas y tu propio héroe aparece en ellas.",
   "Prólogo con toda la historia: en el Libro del Vínculo («🎬 Ver el prólogo») y hablando con la Anciana Mira («Ver el pasado»).",
   "Cada capítulo tiene su cinemática: se ve al descubrirlo hablando con un aldeano y desde el Libro con el botón 🎬 (los siete guardianes, Vael y el Kraken, el Eclipse, el ámbar, el invierno, la Ventisca, los reyes…).",
   "⚠ Súper jefes: el Desatado, el Señor del Eclipse, Nihil, la Luna Sonriente y El Sin Nombre son jefes de la historia: barra dorada, aviso al aparecer y cinemática al vencerlos.",
   "Tejedores más grandes y detallados en las escenas."
  ],
  "en": [
   "🎬 Pixel art cutscenes: the world's past is shown with animated scenes and your own hero appears in them.",
   "Prologue with the whole story: in the Book of the Bond (\"🎬 Watch the prologue\") and talking to Elder Mira (\"See the past\").",
   "Every chapter has its cutscene: it plays when a villager tells it to you and from the Book with the 🎬 button (the seven guardians, Vael and the Kraken, the Eclipse, the amber, the winter, Ventisca, the kings…).",
   "⚠ Super bosses: the Unbound, the Lord of the Eclipse, Nihil, the Smiling Moon and the Nameless One are story bosses: golden bar, warning when they appear and a cutscene when you defeat them.",
   "Bigger, more detailed Weavers in the scenes."
  ]
 },
 {
  "b": 84,
  "v": "4.63",
  "d": "2026-11-15",
  "es": [
   "🏆 Top con tu héroe: cada fila del top muestra al personaje tal como iba la última vez que jugó (ropa, armadura, arma, cosméticos, cuerpo y subraza). Si te cambias, cambia en el top.",
   "👗 Nueva pestaña Moda: ranking de quién tiene más prendas distintas, contando cosméticos del armario y todas las armaduras conseguidas.",
   "Explicado en la lupa › Sistemas."
  ],
  "en": [
   "🏆 Top with your hero: every row of the top shows the character as they were dressed the last time they played (clothes, armour, weapon, cosmetics, body and subrace). If you change, the top changes too.",
   "👗 New Fashion tab: ranking of who owns the most different clothes, counting wardrobe cosmetics and every armour piece obtained.",
   "Explained in the magnifier › Systems."
  ]
 },
 {
  "b": 83,
  "v": "4.62",
  "d": "2026-11-15",
  "es": [
   "Ropa rasgada de mujer: la ropa sigue puesta y rasgada, y debajo lleva un top que se ve por los rotos del pecho; por los rotos del vientre se ve la piel."
  ],
  "en": [
   "Torn women's clothes: the clothes stay on and torn, with a top underneath visible through the rips on the chest; skin shows through the rips on the belly."
  ]
 },
 {
  "b": 82,
  "v": "4.61",
  "d": "2026-11-15",
  "es": [
   "El castillo de la Academia Arcana se abre: acércate al portón. Dentro hay un gran salón con alfombra morada, vidrieras, la directora y tres aulas (Fuego, Hielo y Runas) con 18 alumnos que van a clase y salen al recreo. Los profesores enseñan en voz alta. Siéntate en un pupitre durante la clase: Polvo Arcano y experiencia.",
   "Ropa rasgada de mujer: ya no queda un top; la ropa sigue puesta con jirones y agujeros en el vientre y el bajo en picos (el pecho siempre protegido). Los rotos de chico y chica usan siempre el color de tu piel.",
   "Kaela, la Loba del Velo (Velo Roto, cerca de la llegada): chica loba de pelo negro, orejas, cola y colmillos, vestido de jirones, medias de pelaje y boina roja. Se puede enamorar y casar.",
   "Kaela es la pareja más fuerte: lucha a tu lado sin armadura con su propio nivel (sube hasta 350), tiene vida, aúlla para curarte y habla según lo que pase. Con 6 corazones se transforma en loba y puedes subirte a su lomo (se ve online). También te regala su ropa.",
   "Hijos con Kaela: nacen híbridos (orejas, cola y colmillos del color de su pelo) y de jóvenes pueden pasar a forma híbrida con pelaje y hocico."
  ],
  "en": [
   "The Arcane Academy castle opens: walk up to the gate. Inside there's a great hall with a purple carpet, stained glass, the headmistress and three classrooms (Fire, Ice and Runes) with 18 students who go to class and out to break. Professors teach out loud. Sit at a desk during class: Arcane Dust and experience.",
   "Torn women's clothes: no more top; the clothes stay on with rips and holes over the belly and a jagged hem (the chest is always protected). Rips on men and women always use your skin colour.",
   "Kaela, the Veil She-Wolf (Broken Veil, near the arrival point): a wolf girl with black hair, ears, tail and fangs, a tattered dress, fur stockings and a red beret. She can be romanced and married.",
   "Kaela is the strongest partner: she fights by your side without armour at her own level (up to 350), has HP, howls to heal you and talks about what's happening. At 6 hearts she turns into a wolf and you can ride on her back (visible online). She also gives you her clothes.",
   "Children with Kaela: born hybrids (ears, tail and fangs in their hair colour) and as young adults they can switch to a hybrid form with fur and snout."
  ]
 },
 {
  "b": 81,
  "v": "4.60",
  "d": "2026-11-15",
  "es": [
   "Academia Arcana en el Velo Roto (runa azul junto a la llegada): castillo bajo un cielo de estrellas en espiral, camino de piedra azul con faroles, la Archimaga Ondine, los profesores Ignar (fuego), Nevia (hielo) y Orvel (arcano), alumnos y biblioteca.",
   "Lecciones diarias con cada profesor (toca 10 runas en 35 s): Polvo Arcano, experiencia y oro. La biblioteca tiene libros con historias que también dan Polvo Arcano.",
   "Libros mágicos (Librera Folia): vuelan a tu lado 1 minuto y lanzan hechizos con tu fuerza: Fuego, Hielo, Trueno, Arcano, Sanación y Escudo. Se gastan; se compran en packs de 3. Los demás jugadores los ven online.",
   "Escobas voladoras (Maese Ramas): Escoba voladora y Escoba astral con estela de estrellas. Son monturas y se ven online.",
   "Túnica y Sombrero de la Academia.",
   "El top que queda al destrozarse la ropa de mujer ahora es más pequeño: solo una banda sobre el pecho, con hombros, vientre y brazos al aire."
  ],
  "en": [
   "Arcane Academy in the Broken Veil (blue rune by the arrival point): a castle under a spiralling starry sky, a blue stone path with lanterns, Archmage Ondine, professors Ignar (fire), Nevia (ice) and Orvel (arcane), students and a library.",
   "Daily lessons with each professor (touch 10 runes in 35 s): Arcane Dust, experience and gold. The library has storybooks that also give Arcane Dust.",
   "Magic books (Librarian Folia): they fly by your side for 1 minute and cast spells with your power: Fire, Ice, Thunder, Arcane, Healing and Shield. They're consumed; sold in packs of 3. Online players see them.",
   "Flying brooms (Master Twig): Flying broom and Astral broom with a star trail. They're mounts and visible online.",
   "Academy Robe and Hat.",
   "The top left when women's clothes are torn apart is now smaller: just a band over the chest, with shoulders, belly and arms bare."
  ]
 },
 {
  "b": 80,
  "v": "4.59",
  "d": "2026-11-15",
  "es": [
   "Nuevo Devorador Carmesí (Luna de Sangre) con el diseño de Sergio: boca llena de colmillos, garras y núcleo de luz, con frente, perfil y espalda, caminata y ataque.",
   "Ropa de mujer muy dañada (menos de un cuarto de vida): la tela del vientre se destroza y queda un top oscuro que cubre el pecho.",
   "Frío: en los Picos Helados o cuando nieva sube tu medidor ❄. Las 14 antorchas nuevas de los Picos, las hogueras y estar bajo techo te calientan. Si llega al 100 % te resfrías.",
   "Enfermedades: Resfriado, Gripe, Fiebre del pantano, Intoxicación (picaduras venenosas) e Infección (heridas). Cada una baja algo (velocidad, ataque, vida o maná), tiene sus síntomas y se cura sola en unos días.",
   "Lesiones: los golpes de enemigos mucho más fuertes pueden darte una Contusión, un Esguince (cojeas) o romperte la pierna (vas gateando). Se ve en cualquier ropa, cuerpo y clase, también online.",
   "Médica Iris en Albor (con uniforme de enfermería y cofia): cura enfermedades y lesiones a cambio de oro, vende su uniforme y cofia y se puede enamorar.",
   "Todo explicado en la lupa › Sistemas › Enfermedades, lesiones y frío."
  ],
  "en": [
   "New Crimson Devourer (Blood Moon) with Sergio's design: a mouth full of fangs, claws and a light core, with front, side and back views, walking and attacking.",
   "Badly damaged women's clothes (below a quarter of HP): the fabric over the belly is torn away, leaving a dark top that covers the chest.",
   "Cold: in the Frozen Peaks or when it snows your ❄ meter rises. The 14 new torches in the Peaks, campfires and being indoors warm you up. At 100% you catch a cold.",
   "Illnesses: Cold, Flu, Swamp fever, Poisoning (venomous bites) and Infection (wounds). Each lowers something (speed, attack, HP or mana), has symptoms and heals by itself in a few days.",
   "Injuries: hits from much stronger enemies can give you a Bruise, a Sprain (you limp) or a broken leg (you crawl). It shows on any clothes, body and class, also online.",
   "Doctor Iris in Albor (in a nurse uniform and cap): cures illnesses and injuries for gold, sells her uniform and cap, and can be romanced.",
   "All explained in the magnifier › Systems › Illness, injuries and cold."
  ]
 },
 {
  "b": 79,
  "v": "4.58",
  "d": "2026-11-15",
  "es": [
   "La ropa de los cuerpos femeninos se rasga un poco más con poca vida: más rotos y más grandes en cintura, costados, brazos y piernas (el pecho sigue protegido)."
  ],
  "en": [
   "Clothes on female bodies tear a bit more at low health: more and bigger rips at the waist, sides, arms and legs (the chest stays protected)."
  ]
 },
 {
  "b": 78,
  "v": "4.57",
  "d": "2026-11-15",
  "es": [
   "Ropa desgarrada según tu vida: con menos de la mitad aparecen rotos en la ropa, la armadura y los cosméticos, y raspones rojos; con menos de un cuarto, más rotos, bordes deshilachados y gotas de sangre. Funciona con todas las prendas y estructuras de cuerpo, protege el pecho de los cuerpos femeninos y se arregla al curarte por encima del 60 %. Se ve online."
  ],
  "en": [
   "Torn clothes based on your health: below half, rips appear in your clothes, armour and cosmetics, plus red scratches; below a quarter, more rips, frayed edges and drops of blood. It works with every item and body type, protects the chest on female bodies and is fixed when you heal above 60%. Visible online."
  ]
 },
 {
  "b": 77,
  "v": "4.56",
  "d": "2026-11-15",
  "es": [
   "El poder vuelve a calcularse como antes (sin el ×10). Los rangos de la Torre, los títulos y la guía vuelven a sus números.",
   "Números grandes y claros en la ficha del personaje: el poder sale grande y dorado, y la vida, el maná, el ataque, la experiencia y los atributos usan una letra que se lee bien (la pixelada confundía el 8 con la S). El cristal de la Torre también."
  ],
  "en": [
   "Power is calculated as before again (no ×10). Tower ranks, titles and the guide go back to their numbers.",
   "Big, clear numbers in the character sheet: power is shown big and golden, and HP, mana, attack, experience and attributes use an easy-to-read font (the pixel font made 8 look like S). The Tower crystal too."
  ]
 },
 {
  "b": 76,
  "v": "4.55",
  "d": "2026-11-15",
  "es": [
   "Arreglado: los títulos, el título equipado y otros datos nuevos no se guardaban; por eso volvía a salir «Nuevo título: Aprendiz». Ahora se guardan (los ganados antes de esta versión se recuperan solos al cumplir su condición).",
   "El poder ahora se muestra ×10 para que los números se lean mejor (antes ~4.000, ahora ~40.000). Los rangos de la Torre, los títulos y la guía de la lupa usan la escala nueva. Vuelve a medir tu poder en el cristal.",
   "El equipo de tus hijos, nietos y bisnietos es suyo: ya no se lo puedes quitar. Sí puedes darles algo mejor; lo que llevaban se queda en su propia mochila."
  ],
  "en": [
   "Fixed: titles, the equipped title and other new data weren't saved; that's why \"New title: Apprentice\" kept appearing. Now they are saved (titles earned before this version come back on their own when their condition is met).",
   "Power is now shown ×10 so the numbers read better (before ~4,000, now ~40,000). Tower ranks, titles and the magnifier guide use the new scale. Measure your power at the crystal again.",
   "Your children's, grandchildren's and great-grandchildren's gear is theirs: you can no longer take it. You can give them something better; what they wore stays in their own bag."
  ]
 },
 {
  "b": 75,
  "v": "4.54",
  "d": "2026-11-15",
  "es": [
   "Hijos, nietos y bisnietos: ya no puedes quitarles armas, armaduras o herramientas de más nivel que el tuyo si tú nunca las conseguiste. Si alguna vez la tuviste o ya tienes el nivel, sí.",
   "Menos curación enemiga: las invocaciones de los jefes ya no salen como Curandero, el Curandero cura un 8 % cada 5 s (a un jefe solo un 1,5 %) y ningún jefe puede recuperar más de un 0,6 % de vida por segundo mientras luchas (Devorador Carmesí, Obispo Hueco y todos los demás).",
   "Mucho más fluido con muchos enemigos: los enemigos de la Luna de Sangre, corruptos y sombras ya no se tiñen en cada fotograma (era lo que más lag daba), el velo rojo se prepara una vez, los sonidos de golpe no se amontonan y las partículas y números se reducen solo cuando hay demasiados."
  ],
  "en": [
   "Children, grandchildren and great-grandchildren: you can no longer take weapons, armour or tools above your level from them if you never got them yourself. If you had it before or have the level, you can.",
   "Less enemy healing: boss summons no longer spawn as Healers, Healers heal 8% every 5 s (only 1.5% to a boss) and no boss can recover more than 0.6% HP per second while you fight (Crimson Devourer, Hollow Bishop and all the others).",
   "Much smoother with lots of enemies: Blood Moon, corrupted and shadow enemies are no longer tinted every frame (the biggest cause of lag), the red veil is prepared once, hit sounds don't pile up, and particles and numbers are reduced only when there are too many."
  ]
 },
 {
  "b": 74,
  "v": "4.53",
  "d": "2026-11-15",
  "es": [
   "Títulos: 26 títulos que se ganan por tu poder (Aprendiz, Veterano, Élite, Héroe, Leyenda, Mito Inmortal) y por logros (nivel máximo, clase despertada, Arma Velada, +10, arma despertada, maestría 50, rangos de la Torre, subrazas, boda, Coliseo, misiones diarias, ropa gótica, oro…).",
   "Se equipan en el Armario › Títulos y salen encima de tu personaje con letras de colores, borde, adornos y brillo animado. Los demás jugadores los ven online encima de tu nombre.",
   "Lupa › Sistemas: guías nuevas de Camino al poder máximo, Arma Velada (cómo conseguirla), Herrería (+10), Arma despertada, Maestría 50, Clase despertada y Títulos."
  ],
  "en": [
   "Titles: 26 titles earned by your power (Apprentice, Veteran, Elite, Hero, Legend, Immortal Myth) and by achievements (max level, awakened class, Veiled Weapon, +10, awakened weapon, mastery 50, Tower ranks, subraces, wedding, Coliseum, daily quests, gothic clothes, gold…).",
   "Equip them in Wardrobe › Titles; they show above your character with coloured letters, outline, ornaments and animated shine. Other players see them online above your name.",
   "Magnifier › Systems: new guides for Road to max power, Veiled Weapon (how to get it), Blacksmith (+10), Awakened weapon, Mastery 50, Awakened class and Titles."
  ]
 },
 {
  "b": 73,
  "v": "4.52",
  "d": "2026-11-15",
  "es": [
   "Arreglado: el número de poder no contaba todos tus bonus (maestría, arma despertada, clase despertada…) si no tenías subraza. Ahora el poder del menú y el del cristal de la Torre incluyen todo.",
   "La clase despertada ahora fortalece a todas las clases: +10 % de ataque, +8 % de vida y +8 % de defensa, además de su bonus propio."
  ],
  "en": [
   "Fixed: the power number didn't count all your bonuses (mastery, awakened weapon, awakened class…) unless you had a subrace. Now the menu power and the Tower crystal include everything.",
   "Awakened class now strengthens every class: +10% attack, +8% HP and +8% defence, on top of its own bonus."
  ]
 },
 {
  "b": 72,
  "v": "4.51",
  "d": "2026-11-15",
  "es": [
   "Lupa › Sistemas › Ropa gótica y de cazador: dónde conseguir cada prenda gótica (con su precio), las pelucas, las gafas, el maquillaje blanco y la ropa de cazador."
  ],
  "en": [
   "Magnifier › Systems › Gothic and hunter clothes: where to get each gothic item (with its price), the wigs, the glasses, the white makeup and the hunter clothes."
  ]
 },
 {
  "b": 71,
  "v": "4.50",
  "d": "2026-11-15",
  "es": [
   "Taller de Morwenna renovado con ropa gótica nueva y distinta: Vestido de Campana con Corsé (cadenas y cruz ansada), Vestido Romántico de Encaje, Top de Malla y Gargantilla, Chaleco de Tachas y Encaje, Top de Hombros Caídos y Rosario, Top de Tiras y Malla, Vestido de Campana Vino, Falda de Cuero con Cadenas, Falda Tutú y Medias Rotas, Pantalón de Cuero con Cordones y Botas de Plataforma.",
   "Pelucas góticas (Bob con Flequillo, Cardada, Larga Ondulada Morada, Melena Ondulada) y Gafas Redondas. Se ajustan a todos los cuerpos.",
   "Nueva opción en el editor (Pelo): Maquillaje blanco gótico en la piel. Se ve online, igual que el labial.",
   "La ropa de cazador de la Torre ya no es una copia en negro: la Chaqueta de Cazador tiene cuello alto, cremallera e insignia; la de Cuero, cremallera cruzada y tachas; la Sudadera, bolsillo y cordones; y la Ropa Negra es ahora un chaleco táctico con bolsillos.",
   "Los cazadores esquivan con dash: en los duelos detectan tus habilidades y se apartan, en el Coliseo esquivan el poder del rival y en las mazmorras salen de las zonas rojas.",
   "Combate online en el Coliseo: desde el menú de torneos invita a un jugador conectado; si acepta, los dos aparecéis en la arena, cuenta atrás y a luchar. Quien cae pierde el combate (sin quedar derribado)."
  ],
  "en": [
   "Morwenna's workshop renewed with new, distinct gothic clothes: Bell-Sleeve Corset Dress (chains and ankh), Romantic Lace Dress, Mesh Top and Choker, Studded Vest and Lace, Off-Shoulder Top and Rosary, Strappy Mesh Top, Wine Bell-Sleeve Dress, Chained Leather Skirt, Tutu Skirt and Ripped Tights, Lace-Up Leather Pants and Platform Boots.",
   "Gothic wigs (Bob with Bangs, Teased, Long Wavy Purple, Wavy Shoulder Hair) and Round Glasses. They fit every body.",
   "New editor option (Hair): white gothic skin makeup. Visible online, like lipstick.",
   "Tower hunter clothes are no longer black copies: the Hunter Jacket has a high collar, zip and badge; the Leather one a cross zip and studs; the Hoodie a pocket and strings; and Black Clothes is now a tactical vest with pouches.",
   "Hunters dodge with a dash: in duels they sense your skills and jump aside, in the Coliseum they dodge the rival's power and in dungeons they dash out of red zones.",
   "Online Coliseum fights: from the tournament menu invite an online player; if they accept, you both appear in the arena, countdown and fight. Whoever falls loses the fight (without being downed)."
  ]
 },
 {
  "b": 70,
  "v": "4.49",
  "d": "2026-11-15",
  "es": [
   "La Misión diaria del Sistema ahora te sube 1 nivel al día (más esencias y oro) en vez de dar puntos de atributo, para no romper el equilibrio. En el nivel máximo da esencias y oro extra."
  ],
  "en": [
   "The System Daily Quest now gives you 1 level a day (plus essences and gold) instead of attribute points, to keep the balance. At max level it gives extra essences and gold."
  ]
 },
 {
  "b": 69,
  "v": "4.48",
  "d": "2026-11-15",
  "es": [
   "La Torre de los Portales crece: tres puertas nuevas en el vestíbulo.",
   "Antesala de los Portales: un gran salón con alfombra roja, columnas, estatuas, braseros y las 8 puertas gigantes con su nombre y nivel (rojas si aún no puedes), guardias y el tablón de puertas.",
   "Coliseo de Cazadores: torneos de duelos (8 cazadores), por parejas y batalla real de 6. Se ven en vivo en la arena desde las gradas, con el público animando, o de cerca en modo espectador. Puedes apostar al campeón y retarlo después.",
   "Salón de Pruebas: prueba de fuerza (daño en 10 s), de resistencia (aguanta oleadas 45 s), de velocidad (recoge 10 luces), examen de ascenso de rango contra un examinador y la Misión diaria del Sistema (+2 puntos de atributo al día).",
   "30 cazadores nuevos con el estilo del juego: capuchas, capas, máscaras, armaduras y bufandas. Conviven con los de estilo anime.",
   "El medidor de poder ahora da el mismo número que el menú del personaje. Los cazadores ya no pasan del nivel 350."
  ],
  "en": [
   "The Portal Tower grows: three new doors in the lobby.",
   "Portal Antechamber: a great hall with a red carpet, pillars, statues, braziers and the 8 giant gates with their name and level (red if you can't enter yet), guards and the gate board.",
   "Hunters' Coliseum: duel tournaments (8 hunters), pairs and a 6-way battle royale. Watch live in the arena from the stands, with a cheering crowd, or up close in spectator mode. Bet on the champion and challenge them afterwards.",
   "Trial Hall: strength trial (damage in 10 s), endurance (survive waves for 45 s), speed (collect 10 lights), a rank-up exam against an examiner and the System Daily Quest (+2 attribute points a day).",
   "30 new hunters in the game's style: hoods, capes, masks, armour and scarves. They live alongside the anime-style ones.",
   "The power meter now shows the same number as the character menu. Hunters no longer go above level 350."
  ]
 },
 {
  "b": 68,
  "v": "4.47",
  "d": "2026-11-15",
  "es": [
   "Cazadores con poder propio, como jugadores: estadísticas de su nivel y clase, mejor equipo de su nivel, pasivas, rango y maestría de arma que sube matando enemigos.",
   "Cazadores más listos: cada uno elige un enemigo distinto, se reparten alrededor, priorizan al jefe y a los heridos, esquivan las zonas rojas, usan la técnica de su arma, beben pociones y los bardos y los de agua curan al equipo.",
   "Mazmorras de verdad: los enemigos ya no vuelven a salir ni el jefe reaparece. Te avisa de cuántos quedan y cuando el portal está limpio.",
   "Modo espectador: los compañeros siguen al líder y exploran juntos hasta el jefe. Tú solo miras: no puedes atacar ni ganar maestría ni experiencia.",
   "Los 12 enemigos de las mazmorras, el Alfa Nocturno y el Señor de las Tormentas se ven como en las imágenes de Sergio. Los jefes tienen 4 direcciones.",
   "Morwenna, Lilith, Nyx, Raven y Dorian con su nuevo diseño gótico en 4 direcciones y con caminata. Ahora se pueden enamorar: regalos, citas, besos y boda."
  ],
  "en": [
   "Hunters with their own power, like players: stats for their level and class, best gear for their level, passives, rank and weapon mastery that grows by killing enemies.",
   "Smarter hunters: each picks a different enemy, they spread out, focus the boss and wounded foes, dodge red zones, use their weapon technique, drink potions, and bards and water users heal the team.",
   "Real dungeons: enemies no longer respawn and the boss doesn't come back. You're told how many are left and when the portal is clear.",
   "Spectator mode: teammates follow the leader and explore together to the boss. You only watch: no attacking, no mastery or experience.",
   "The 12 dungeon enemies, the Night Alpha and the Lord of Storms look like Sergio's images. Bosses have 4 directions.",
   "Morwenna, Lilith, Nyx, Raven and Dorian with their new gothic design in 4 directions with walking. They can now be romanced: gifts, dates, kisses and wedding."
  ]
 },
 {
  "b": 67,
  "v": "4.46",
  "d": "2026-11-15",
  "es": [
   "Cazadores nuevos estilo anime, sacados de la imagen de Sergio: 15 diseños (capas, abrigos, garras, bastones, gemas) y 11 cazadoras de pelo largo, con frente, espalda y perfil, caminata y ataque.",
   "Cada cazador tiene su propio color de ropa y de pelo (rosa, azul, violeta, menta, rubio…), así no hay dos iguales. Los gigantes se ven más grandes. Los 6 legendarios también tienen su diseño nuevo.",
   "El Titán Carmesí de la Cripta del Gólem Rojo se ve como en la imagen: armadura roja agrietada, garras doradas, ojos amarillos y núcleo de luz que late.",
   "Navidad con nieve: durante todo el último mes y el día de Año Nuevo nieva y el suelo de todo el mundo se cubre de blanco (menos el desierto y el volcán)."
  ],
  "en": [
   "New anime-style hunters taken from Sergio's image: 15 designs (capes, coats, claws, staves, gems) and 11 long-haired huntresses, with front, back and side views, walking and attacking.",
   "Every hunter has their own clothing and hair color (pink, blue, violet, mint, blond…), so no two look the same. Giants look bigger. The 6 legendaries also have their new design.",
   "The Crimson Titan in the Red Golem Crypt looks like the image: cracked red armor, golden claws, yellow eyes and a pulsing light core.",
   "Snowy Christmas: during the whole last month and on New Year's Day it snows and the ground of the whole world turns white (except desert and volcano)."
  ]
 },
 {
  "b": 66,
  "v": "4.45",
  "d": "2026-11-15",
  "es": [
   "Dos cuerpos nuevos al crear o cambiar tu personaje: Esbelto (hombre) y Atlética (mujer). Toda la ropa, armaduras y cosméticos se ajustan a ellos.",
   "NPCs góticas: Morwenna en Albor (costurera con tienda de ropa gótica: vestido, corsé, velo, capa de encaje, guantes, gargantilla y botas), Lilith en el puerto, Nyx en Arxar, Raven en Sahrim y Dorian en Yarakai.",
   "Fiestas en los pueblos según el calendario del juego: Semana Santa (alfombras de flores, palmas y procesión), Fiesta del Sol, Mes Morado (procesión morada con anda, velas y turrón), Día de las Ánimas (altar y pan de ánimas), Navidad (árbol con regalo, nacimiento y panetón) y Año Nuevo (fuegos artificiales).",
   "Las comidas de cada fiesta dan una bendición especial. Todo está en la lupa › Sistemas › Fiestas."
  ],
  "en": [
   "Two new bodies when creating or changing your character: Slim (male) and Athletic (female). All clothes, armor and cosmetics fit them.",
   "Gothic NPCs: Morwenna in Albor (seamstress with a gothic clothing shop: dress, corset, veil, lace cape, gloves, choker and boots), Lilith at the port, Nyx in Arxar, Raven in Sahrim and Dorian in Yarakai.",
   "Town festivals following the game calendar: Holy Week (flower carpets, palms and procession), Sun Festival, Purple Month (purple procession with float, candles and turrón), Day of Souls (altar and souls bread), Christmas (tree with a gift, nativity and panettone) and New Year (fireworks).",
   "Each festival's food gives a special blessing. Everything is in the magnifier › Systems › Festivals."
  ]
 },
 {
  "b": 65,
  "v": "4.44",
  "d": "2026-11-15",
  "es": [
   "Cazadores mucho más variados: cuerpos normales, altos, robustos y gigantes, capas del color de su poder, armaduras, máscaras, bufandas, barbas, ojos brillantes y armas según su clase.",
   "Poderes con animación propia: pilares de fuego, cristales de hielo, picos de roca, tornados, olas de agua, runas mentales y, nuevos, sombras y rayos.",
   "Rangos por encima de Astral: Nacional y Mundial. Seis cazadores legendarios en la Torre (Vaelor, el Monarca de las Sombras; Thorgar, la Bestia Dorada; Ilhan, el Sabueso Carmesí; Kiro, el de la Máscara de Gas; la Doctora Seren y Brutus, el Muro), de nivel 430 a 520: no se unen a nadie.",
   "Duelos de entrenamiento en la Torre: reta a cualquier cazador (o a un legendario, imposible por ahora). Notas la diferencia de poder en vida, daño y poderes; a 1 de vida el duelo termina y no mueres. Ganar da maestría y esencias.",
   "Modo espectador: en las retransmisiones pulsa «Ver en directo» y entra a ver al cazador (o a su equipo) recorrer la mazmorra y luchar. Tú eres invisible; sales desde el botón ⛩.",
   "Maquillaje nuevo: ojeras y ojeras con delineado. Labial negro, rojo, granate, morado, rosa y azul (pestaña Pelo). Se ve en el online."
  ],
  "en": [
   "Much more varied hunters: normal, tall, burly and giant bodies, capes in their power's colour, armour, masks, scarves, beards, glowing eyes and weapons by class.",
   "Powers with their own animation: fire pillars, ice crystals, rock spikes, tornadoes, water waves, mind runes and, new, shadows and lightning.",
   "Ranks above Astral: National and World. Six legendary hunters in the Tower (Vaelor, the Shadow Monarch; Thorgar, the Golden Beast; Ilhan, the Crimson Hound; Kiro, the Gas Mask; Doctor Seren and Brutus, the Wall), level 430 to 520: they team up with nobody.",
   "Training duels in the Tower: challenge any hunter (or a legendary one, impossible for now). You feel the power gap in HP, damage and powers; at 1 HP the duel ends and you don't die. Winning gives mastery and essences.",
   "Spectator mode: in the broadcasts press \"Watch live\" and go in to watch the hunter (or their team) explore the dungeon and fight. You are invisible; leave from the ⛩ button.",
   "New makeup: dark circles and dark circles with eyeliner. Black, red, burgundy, purple, pink and blue lipstick (Hair tab). Visible online."
  ]
 },
 {
  "b": 64,
  "v": "4.43",
  "d": "2026-11-15",
  "es": [
   "Arreglado: el error rojo «Maximum call stack size exceeded» al salir de una mazmorra (pasaba si se pisaba otra vez la salida mientras cargaba). Ahora siempre sales bien, aunque falte el punto de vuelta.",
   "Arreglado: en la Torre de los Portales la ventana de retransmisiones se abría sola al caminar.",
   "Cazadores mucho más útiles: pegan según su propio nivel y rango (uno de más nivel pega mucho más) y aguantan más.",
   "Los cazadores de más de 20 niveles por encima del tuyo no aceptan ir contigo.",
   "Jefes menos inflados: los cazadores cuentan medio y los hijos un tercio para el escalado del equipo, y los jefes de las mazmorras tienen un 30 % menos de vida."
  ],
  "en": [
   "Fixed: the red error \"Maximum call stack size exceeded\" when leaving a dungeon (it happened if you stepped on the exit again while loading). You now always get out, even if the return point is missing.",
   "Fixed: in the Portal Tower the broadcast window opened by itself while walking.",
   "Hunters are much more useful: they hit based on their own level and rank (a higher-level one hits much harder) and are tougher.",
   "Hunters more than 20 levels above you refuse to go with you.",
   "Less bloated bosses: hunters count as half and kids as a third for team scaling, and dungeon bosses have 30% less HP."
  ]
 },
 {
  "b": 63,
  "v": "4.42",
  "d": "2026-11-14",
  "es": [
   "Ropa de cazador (cofres de los portales y Tienda del Portal): Chaqueta de Cazador, Chaqueta de Cuero Negra, Gabardina Nocturna, Chaqueta Astral, Ropa Negra, Sudadera Oscura, tres capuchas, pantalones y falda negros, botas y zapatillas negras y dos capas. Se ajustan a las 8 estructuras de cuerpo (con busto en mujer).",
   "Anillos de Cazador (Hierro, Plata, Oro, Platino y Astral), tan buenos como los mejores accesorios de su nivel.",
   "6 peinados emo nuevos (3 para chicas y 3 para chicos) con flequillo largo que tapa un ojo.",
   "Maquillaje de ojos en la creación, la peluquería y el estilo de los hijos (pestaña Pelo): delineado negro, sombras morada, roja y azul, pestañas largas y ojos ahumados.",
   "Aspectos de arma: 8 aspectos (Acero Pulido, Plata Lunar, Oro Real, Mithril Azur, Obsidiana, Cristal Celeste, Sombra Eclipsada y Luna Sonriente) que cambian solo el dibujo de tu arma, no el daño. Los demás jugadores también lo ven."
  ],
  "en": [
   "Hunter clothes (portal chests and Portal Shop): Hunter Jacket, Black Leather Jacket, Night Trench Coat, Astral Jacket, Black Clothes, Dark Hoodie, three hoods, black trousers and skirt, black boots and sneakers and two capes. They fit all 8 body builds (with bust on women).",
   "Hunter Rings (Iron, Silver, Gold, Platinum and Astral), as good as the best accessories of their level.",
   "6 new emo hairstyles (3 for girls and 3 for boys) with a long fringe covering one eye.",
   "Eye makeup in character creation, the hairdresser and kids' style (Hair tab): black eyeliner, purple, red and blue shadow, long lashes and smoky eyes.",
   "Weapon looks: 8 looks (Polished Steel, Lunar Silver, Royal Gold, Azure Mithril, Obsidian, Celestial Crystal, Eclipsed Shadow and Smiling Moon) that only change your weapon's art, not its damage. Other players see it too."
  ]
 },
 {
  "b": 62,
  "v": "4.41",
  "d": "2026-11-14",
  "es": [
   "Torre de los Portales: un gran centro de cazadores blanco con Selene (la recepcionista de azul), el cristal que mide tu poder y te da rango (Cobre, Hierro, Plata, Oro, Platino y Astral), el ranking, pantallas para ver en directo a los cazadores dentro de los portales y la tienda de esencias.",
   "40 cazadores vivos con nombre, aspecto, clase, poder (fuego, hielo, roca, aire, agua o mente), rango y nivel propios, algunos robustos y grandes. Entran solos en portales, suben de nivel y de rango y tienen sus diálogos.",
   "Botón ⛩ Mazmorras (desde nivel 50): las mazmorras del mundo en el que estás. Mundo principal: nivel 50, 100, 150, 250 y 340. También en el Archipiélago (170), las Islas del Cielo (210) y el Velo Roto (300).",
   "Mazmorras en solitario o en equipo de 4: vas con 3 cazadores (invítalos hablando con ellos). Luchan con sus poderes, los enemigos van a por todos y ves la vida del equipo arriba a la izquierda, como en el online.",
   "Enemigos nuevos en el bestiario: Gólem Rojo, Elemental de Roca, Araña del Portal, Lobo Nocturno, Cazador Corrupto, Lagarto Ígneo, Elementales de Fuego y de Hielo, Escarabajo de Acero, Sapo Abisal, Espectro del Portal y Gólem del Vacío. Jefes: Titán Carmesí, Alfa Nocturno, Reina Arácnida, Rey Sapo Abisal, Señor de las Tormentas, Señor Elemental, El Cazador Caído y el Monarca del Vacío.",
   "Al cerrar un portal sale un cofre con oro, experiencia, esencias de portal y equipo de tu nivel (más en equipo)."
  ],
  "en": [
   "Portal Tower: a large white hunters' hub with Selene (the receptionist in blue), the crystal that measures your power and gives you a rank (Copper, Iron, Silver, Gold, Platinum and Astral), the ranking, screens to watch hunters live inside portals and the essence shop.",
   "40 living hunters with their own name, look, class, power (fire, ice, rock, air, water or mind), rank and level, some of them big and burly. They go into portals alone, level up, rank up and have their own dialogue.",
   "⛩ Dungeons button (from level 50): the dungeons of the world you are in. Main world: level 50, 100, 150, 250 and 340. Also in the Archipelago (170), Sky Isles (210) and Broken Veil (300).",
   "Dungeons solo or as a team of 4: you go with 3 hunters (invite them by talking to them). They fight with their powers, enemies go for everyone and you see the team's HP at the top left, like online.",
   "New enemies in the bestiary: Red Golem, Rock Elemental, Portal Spider, Night Wolf, Corrupted Hunter, Igneous Lizard, Fire and Ice Elementals, Steel Beetle, Abyssal Toad, Portal Wraith and Void Golem. Bosses: Crimson Titan, Night Alpha, Portal Spider Queen, Abyssal Toad King, Lord of Storms, Elemental Lord, The Fallen Hunter and the Void Monarch.",
   "Closing a portal drops a chest with gold, experience, portal essences and gear for your level (more as a team)."
  ]
 },
 {
  "b": 61,
  "v": "4.40",
  "d": "2026-11-14",
  "es": [
   "Hijos, nietos y bisnietos usan 4 habilidades de su clase como tú (según su nivel). En su panel eliges cuáles y las cambias cuando quieras; las nuevas se añaden solas si hay hueco.",
   "Hijos invocadores: capturan almas al derrotar enemigos (hasta 8), invocan espíritus que luchan por ellos (1, 2 desde nivel 60 y 3 desde nivel 150) y en su panel marcas con ★ las que quieres o borras las que no.",
   "Se equipan lo mejor que encuentran o forjan en sus expediciones, aunque supere a tu equipo, y pueden llegar a ser más fuertes que tú (hasta 1,5 veces).",
   "Los jefes también van a por tus hijos: cambian de objetivo cada pocos segundos entre tú y los que te acompañan.",
   "Escalado por equipo: con más jugadores del grupo cerca o con hijos acompañándote, los jefes ganan vida (+55 % por miembro) y algo de daño, y los enemigos normales también un poco. Solo, todo queda igual.",
   "Jefes de nivel 200 o más: un 20 % menos de vida (el informe de equilibrio daba de 2 a 6 minutos en solitario).",
   "Armas: la penalización del arma vieja cuenta desde la mejor arma que existe para tu nivel (entre los niveles 250 y 300 no hay armas nuevas y antes perdías la mitad del ataque)."
  ],
  "en": [
   "Kids, grandkids and great-grandkids use 4 skills of their class like you (by level). In their panel you choose which and change them anytime; new ones are added automatically if there is room.",
   "Summoner kids: they capture souls when defeating enemies (up to 8), summon spirits that fight for them (1, 2 from level 60 and 3 from level 150) and in their panel you ★ the ones you want or delete the rest.",
   "They equip the best they find or forge on expeditions, even if it beats your gear, and can become stronger than you (up to 1.5 times).",
   "Bosses also go for your kids: they switch targets every few seconds between you and the kids with you.",
   "Team scaling: with more party players nearby or kids following you, bosses gain HP (+55% per member) and some damage, and normal enemies a little. Solo, nothing changes.",
   "Bosses of level 200+: 20% less HP (the balance report gave 2 to 6 minutes solo).",
   "Weapons: the old-weapon penalty now counts from the best weapon that exists for your level (there are no new weapons between levels 250 and 300 and you used to lose half your attack)."
  ]
 },
 {
  "b": 60,
  "v": "4.39",
  "d": "2026-11-14",
  "es": [
   "Arreglado: al salir de casa durante la fiesta familiar el juego se congelaba con un error rojo. Ahora la fiesta siempre te deja en la puerta de tu casa y, si la posición de vuelta fallara, sales igualmente sin bloquearse.",
   "En el panel ❤ Familia ya puedes llamar también a los hijos, nietos y bisnietos que están de expedición: vuelven y se unen a tu equipo si hay hueco (si no, esperan en casa)."
  ],
  "en": [
   "Fixed: leaving the house during the family party froze the game with a red error. The party now always leaves you at your house door and, if the return position ever failed, you still get out without freezing.",
   "In the ❤ Family panel you can now also call kids, grandkids and great-grandkids who are on an expedition: they come back and join your team if there is room (otherwise they wait at home)."
  ]
 },
 {
  "b": 59,
  "v": "4.38",
  "d": "2026-11-14",
  "es": [
   "Armas: un arma de tu nivel (hasta 10 niveles por debajo) da +10 % de ataque, y un arma vieja pierde más: desde 12 niveles por debajo, un 2,5 % por nivel (hasta −55 %). Ya no sirve llevar la espada de cobre todo el juego.",
   "Lupa › 📘 Sistemas: explica paso a paso armas, maestría, posturas, elementos, puntos débiles de jefes, enemigos en equipo, combos, pueblos y alcalde, forja, alquimia, sueños, escalada y profundidades, familia y top, con flecha dorada cuando hay un sitio.",
   "Tus dos parejas a la vez: con una acompañándote, pídele a la otra «Acompáñame tú también ♥». Te siguen las dos (la segunda da +5 % de ataque y defensa) y los demás jugadores las ven.",
   "Al llamar a un hijo, nieto o bisnieto desde el botón ❤ se une a tu equipo si hay hueco (como mucho 2 a la vez), así que los demás jugadores también lo ven. Desde ese panel también llamas a tus parejas.",
   "Casa de hasta 4 pisos: escaleras en el rincón de tu casa. Piso 2: dormitorios de la familia (ahí duermen tus hijos y nietos), piso 3: salón de fiestas y piso 4: terraza mirador.",
   "Fiesta familiar (botón ❤): toda tu familia, las parejas de tus hijos y tus parejas en tu casa (en el salón si lo tienes), con baile, confeti y globos de diálogo. Da Alegría familiar: +10 % de experiencia y +5 % de ataque durante 30 minutos."
  ],
  "en": [
   "Weapons: a weapon at your level (up to 10 levels below) gives +10% attack, and an old weapon loses more: from 12 levels below, 2.5% per level (up to −55%). Carrying the copper sword all game no longer works.",
   "Magnifier › 📘 Systems: step-by-step explanations of weapons, mastery, stances, elements, boss weak points, teamwork enemies, combos, towns and mayor, forge, alchemy, dreams, climbing and depths, family and top, with the golden arrow when there is a place.",
   "Both partners at once: with one following you, ask the other \"Come with me too ♥\". Both follow you (the second gives +5% attack and defence) and other players see them.",
   "Calling a kid, grandkid or great-grandkid from the ❤ button makes them join your team if there is room (2 at most), so other players see them too. You can also call your partners from that panel.",
   "Houses up to 4 floors: stairs in the corner of your house. Floor 2: family bedrooms (your kids and grandkids sleep there), floor 3: party hall and floor 4: lookout terrace.",
   "Family party (❤ button): your whole family, your kids' partners and your partners at your home (in the hall if you have it), with dancing, confetti and chat bubbles. Gives Family joy: +10% experience and +5% attack for 30 minutes."
  ]
 },
 {
  "b": 58,
  "v": "4.37",
  "d": "2026-11-14",
  "es": [
   "Posturas con cuerpo: la postura ofensiva (agachado, arma alzada), la defensiva (arma cruzada en guardia) y la veloz (de puntillas, arma atrás) cambian la pose de tu personaje en las 4 direcciones, con todas las clases, armas y estructuras de cuerpo. Los demás jugadores también la ven.",
   "Pueblos vivos también en Céfira, Aurelia y Lumen (cielo), Puerto Esmeralda (archipiélago) y Nochebruma (Velo Roto): tablón, periódico, mercado con sus propias mercancías, alcalde, impuestos, bazar y casas abandonadas.",
   "Familia: nuevo botón ❤ arriba con toda tu familia. Llama a cualquier hijo o nieto desde cualquier sitio: viene a tu lado y puedes hacer que te acompañe, mandarle de expedición o equiparle, aunque ya viva en su casa con su pareja.",
   "Los nietos ya tienen todo: crecen, eligen clase, suben de nivel, te acompañan, van de expedición, se casan y pueden tener sus propios hijos. No gastan los hijos que puedes tener con tu pareja.",
   "Grupo online más sincronizado: los monstruos del líder se comparten también en el cielo, el Velo Roto, Altavela, el Jardín de la Sonrisa, Ixtal y las Profundidades; se ven sus papeles (guardián/curandero) y si están mojados, electrizados, quemados o congelados; y si alguien rompe la parte vulnerable de un jefe, se rompe para todos."
  ],
  "en": [
   "Stances with body poses: offensive (crouched, weapon raised), defensive (weapon crossed on guard) and swift (on tiptoes, weapon back) change your character's pose in all 4 directions, with every class, weapon and body build. Other players see it too.",
   "Living towns also in Cefira, Aurelia and Lumen (sky), Emerald Port (archipelago) and Nochebruma (Broken Veil): board, newspaper, market with their own goods, mayor, taxes, bazaar and abandoned houses.",
   "Family: new ❤ button at the top with your whole family. Call any kid or grandkid from anywhere: they come to you and you can have them follow you, send them on an expedition or equip them, even if they already live at their own home with their partner.",
   "Grandkids now have everything: they grow, choose a class, level up, follow you, go on expeditions, marry and can have their own kids. They don't use up the kids you can have with your partner.",
   "More synced online party: the leader's monsters are now also shared in the sky, the Broken Veil, Altavela, the Smile Garden, Ixtal and the Depths; you see their roles (guardian/healer) and whether they are wet, electrified, burning or frozen; and if someone breaks a boss weak point, it breaks for everyone."
  ]
 },
 {
  "b": 57,
  "v": "4.36",
  "d": "2026-11-14",
  "es": [
   "Mundo de los Sueños: si duermes en tu cama de madrugada (22:00-4:00) a veces sueñas (con Hierba del sueño, siempre). Apareces en un Albor al revés, de noche y morado, con 3 pruebas: los Espejos, los Ecos (6 esquirlas en 45 s) y tu propia Sombra. Ganas polvo de sueño para la tienda de Oniria y, al superar las tres, el Amuleto del Soñador.",
   "Escalada: 40 puntos de escalada con cuerda en los acantilados del mundo para subir y bajar sin dar la vuelta.",
   "Puentes de hielo: una habilidad de hielo congela el agua que tienes delante durante 25 segundos y puedes cruzarla.",
   "Las Profundidades: cada cueva tiene un pozo con cuerda junto al jefe que baja a 5 niveles más, cada uno más oscuro, con enemigos más fuertes, mejores minerales, un jefe más duro y un cofre diario.",
   "Legado familiar: a los 20 días tus hijos son adultos. Pueden aprender un oficio (te dejan regalos cada día en el buzón de casa), casarse (eliges entre 3 pretendientes), vivir en su propia casa en un pueblo (marcada en el mapa) y tener hasta 2 nietos que mezclan sus rasgos.",
   "Historias familiares: de vez en cuando un hijo te pide algo (pescar juntos, buscarle si se pierde, un plato por su cumpleaños o vencer al monstruo de debajo de su cama)."
  ],
  "en": [
   "Dream World: if you sleep in your bed late at night (22:00-4:00) you sometimes dream (always with Dream herb). You appear in a backwards, purple, night-time Albor with 3 trials: the Mirrors, the Echoes (6 shards in 45 s) and your own Shadow. Earn dream dust for Oniria's shop and, after all three, the Dreamer's Amulet.",
   "Climbing: 40 rope climbing spots on cliffs around the world to go up and down without going around.",
   "Ice bridges: an ice skill freezes the water in front of you for 25 seconds so you can cross it.",
   "The Depths: every cave has a rope pit next to the boss that goes down 5 more levels, each darker, with stronger enemies, better ore, a tougher boss and a daily chest.",
   "Family legacy: after 20 days your kids are adults. They can learn a job (leaving gifts in your home mailbox every day), marry (choose among 3 suitors), live in their own house in a town (marked on the map) and have up to 2 grandchildren who mix their features.",
   "Family stories: now and then a kid asks you for something (fishing together, finding them when lost, a dish for their birthday or beating the monster under their bed)."
  ]
 },
 {
  "b": 56,
  "v": "4.35",
  "d": "2026-11-14",
  "es": [
   "Maestría de armas: cada tipo de arma (espada, lanza, hacha, maza, báculo, arco, dagas, laúd, guadaña y aletas) tiene su propia experiencia hasta 50, sin subir de nivel. Desbloquea posturas, contraataque maestro, una técnica especial y +5 % de daño como Gran Maestro.",
   "Posturas ofensiva, defensiva y veloz con el botón ◇ (mantén pulsado para ver tu maestría). Se ven como un aro de color en el suelo, también en el online. Técnica especial con el botón ✦.",
   "Campo de Entrenamiento al sur de Arxar: muñecos, dianas, armeros, escudos, la Maestra Brienne y dos aprendices que practican. Golpear muñecos y dianas sube la maestría.",
   "Reacciones elementales: los enemigos se mojan con la lluvia, en el agua o con el pez. Rayo + mojado = Descarga en cadena; hielo + mojado = Congelado; fuego + hielo = Vapor; fuego + rayo = Sobrecarga; agua + fuego = Apagado. En las tormentas caen rayos.",
   "Raíces espinosas junto a 6 piedras de viaje tapan cofres: quémalas con una habilidad de fuego, un arma con runa de fuego o una poción explosiva. Vuelven a crecer cada día.",
   "Partes vulnerables en algunos jefes: cristal del Gólem de Escarcha (se regenera), escudo del Rey Vael (lo rompe un contraataque perfecto), tambor de Gruk (refuerzos), raíz corazón del Ent (solo el fuego) y corona del Rey Slime. Al romperlas cambian sus ataques.",
   "Enemigos en equipo: guardianes (🛡, protegen a los de al lado: la mitad de daño) y curanderos (✚, curan a sus aliados y se alejan de ti). Los arqueros siguen alejándose. Decide a quién atacar primero.",
   "Técnicas combinadas (online y WiFi local): si tú y otro jugador cercano usáis una habilidad casi a la vez, sale una técnica según vuestras clases (Espada Electrificada, Sinfonía de Almas, Lluvia Ígnea, Himno de Guerra, Tormenta Marina…)."
  ],
  "en": [
   "Weapon mastery: each weapon type (sword, spear, axe, mace, staff, bow, daggers, lute, scythe and fins) has its own experience up to 50, without levelling up. Unlocks stances, master counter, a special technique and +5% damage as Grand Master.",
   "Offensive, defensive and swift stances with the ◇ button (hold to see your mastery). They show as a coloured ring on the ground, online too. Special technique with the ✦ button.",
   "Training Grounds south of Arxar: dummies, targets, weapon racks, shields, Master Brienne and two apprentices practising. Hitting dummies and targets raises mastery.",
   "Elemental reactions: enemies get wet in the rain, in water or from the fish. Lightning + wet = chain Discharge; ice + wet = Frozen; fire + ice = Steam; fire + lightning = Overload; water + fire = Doused. Lightning strikes during storms.",
   "Thorny roots next to 6 waystones block chests: burn them with a fire skill, a fire-rune weapon or an explosive potion. They grow back every day.",
   "Weak points on some bosses: the Frost Golem's crystal (regenerates), King Vael's shield (a perfect counter breaks it), Gruk's drum (reinforcements), the Ent's heart root (only fire) and the Slime King's crown. Breaking them changes their attacks.",
   "Teamwork enemies: guardians (🛡, protect those next to them: half damage) and healers (✚, heal allies and keep away from you). Archers still keep their distance. Choose who to hit first.",
   "Combined techniques (online and local WiFi): if you and a nearby player use a skill almost at the same time, a technique triggers based on your classes (Electrified Blade, Symphony of Souls, Fire Rain, War Hymn, Sea Storm…)."
  ]
 },
 {
  "b": 55,
  "v": "4.34",
  "d": "2026-11-14",
  "es": [
   "Cocina en hogueras: 14 hogueras (fuera de cada pueblo y junto a piedras de viaje) con despensa de ingredientes. 50 platos dibujados, cada uno con su efecto: ataque, defensa, velocidad, vel. de ataque, crítico, vida, regeneración, experiencia, oro u oficios.",
   "Recetas de cada reino: solo se cocinan en las hogueras de su región. Incluye platos peruanos: ceviche, tiradito, causa limeña, lomo saltado, ají de gallina, anticuchos, picarones, pachamanca, rocoto relleno, juane, tacacho con cecina, papa a la huancaína, suspiro limeño, mazamorra y chicha morada, y más.",
   "Plato perfecto: sirve el plato cuando la marca pase por la zona dorada y sale ★ con un 50 % más de efecto y más duración.",
   "Pesca legendaria: 12 peces legendarios que solo pican con cierto clima, estación y hora (Rey de la Tormenta, Koi Lunar, Paiche Ancestral…). Sirven para recetas o se liberan para que su espíritu te bendiga 20 minutos.",
   "Bestiario › Peces: todos los peces del juego tienen dibujo nuevo, con récord de tamaño y cuántos has pescado.",
   "Alquimia experimental (con el alquimista): mezcla 2 o 3 ingredientes y descubre 16 pociones, algunas con efectos inesperados (gigante, pluma, explosiva, arcoíris…). Las recetas se guardan en tu grimorio.",
   "Oficio nuevo Arqueología (en la lupa): 8 yacimientos con minijuego de pincel. Reúne las piezas y reconstruye 8 historias del mundo.",
   "Forja artesanal (con el herrero): elige el núcleo de mineral de tu arma, témplalo (hasta 3 estrellas) y grábale una runa de fuego, hielo, rayo, vida, viento o tierra."
  ],
  "en": [
   "Campfire cooking: 14 campfires (outside each town and next to waystones) with an ingredient pantry. 50 drawn dishes, each with its own effect: attack, defence, speed, attack speed, crit, HP, regeneration, experience, gold or jobs.",
   "Kingdom recipes: they can only be cooked at campfires in their region. Includes Peruvian dishes: ceviche, tiradito, causa limeña, lomo saltado, ají de gallina, anticuchos, picarones, pachamanca, rocoto relleno, juane, tacacho, papa a la huancaína, suspiro limeño, mazamorra and chicha morada, and more.",
   "Perfect dish: serve when the marker crosses the golden zone to get a ★ dish with 50% more effect and longer duration.",
   "Legendary fishing: 12 legendary fish that only bite in certain weather, season and hour (Storm King, Moon Koi, Ancestral Paiche…). Use them in recipes or release them so their spirit blesses you for 20 minutes.",
   "Bestiary › Fish: every fish in the game has a new drawing, with size record and how many you caught.",
   "Experimental alchemy (at the alchemist): mix 2 or 3 ingredients and discover 16 potions, some with unexpected effects (giant, feather, explosive, rainbow…). Recipes are saved in your grimoire.",
   "New Archaeology job (in the magnifier): 8 dig sites with a brushing minigame. Gather the pieces and rebuild 8 stories of the world.",
   "Artisan forge (at the blacksmith): choose your weapon's ore core, temper it (up to 3 stars) and engrave a fire, ice, lightning, life, wind or earth rune."
  ]
 },
 {
  "b": 54,
  "v": "4.33",
  "d": "2026-11-14",
  "es": [
   "Pueblos vivos: cada plaza (Albor, Puerto Coral, Arxar, Sahrim, Yarakai y Puerto Brasa) tiene un Tablón del pueblo con periódico, rumores, mercado, ayuntamiento y bazar.",
   "El Pregonero: noticias generadas con lo que pasa en el juego (jefes derrotados, asedios, eventos, alcaldes, vecinos que salvaste) y un rumor nuevo cada día.",
   "Prosperidad de cada pueblo: sube si haces encargos, defiendes el pueblo, donas o vendes lo que necesita; baja si ignoras asaltos y hordas. Por debajo de 25 hay casas abandonadas (tapiadas); desde 75 abre un bazar más barato.",
   "Alcalde: si eres Héroe del pueblo puedes presentarte. Eliges impuestos bajos, normales o altos, cobras las arcas e inviertes en el pueblo. Si tu opinión baja de Neutral, te quitan el cargo.",
   "Día del Tributo cada 7 días (no se puede desactivar): los vecinos pagan al alcalde y, si tienes casa en un pueblo donde no eres alcalde, pagas un pequeño impuesto.",
   "Oficio nuevo Comercio (en la lupa): compra mercancías donde se producen y véndelas donde escasean. 8 mercancías con precios que cambian cada día, con la estación y con los eventos. Al entrar en un pueblo te avisa de lo que pagan bien.",
   "Los vecinos que ayudaste a levantarse te recuerdan: una vez al día, si estás en apuros, uno te lanza una poción."
  ],
  "en": [
   "Living towns: every plaza (Albor, Coral Port, Arxar, Sahrim, Yarakai and Ember Port) has a Town board with newspaper, rumors, market, town hall and bazaar.",
   "The Herald: news generated from what happens in the game (bosses defeated, sieges, events, mayors, villagers you saved) and a new rumor every day.",
   "Town prosperity: rises if you do jobs, defend the town, donate or sell what it needs; drops if you ignore raids and hordes. Below 25 there are abandoned (boarded) houses; from 75 a cheaper bazaar opens.",
   "Mayor: if you are a Hero of the town you can run. Choose low, normal or high taxes, collect the coffers and invest in the town. If your standing drops below Neutral, you lose the post.",
   "Tribute Day every 7 days (can't be turned off): citizens pay the mayor and, if you own a house in a town where you aren't mayor, you pay a small tax.",
   "New Trade job (in the magnifier): buy goods where they are made and sell them where they are scarce. 8 goods with prices that change daily, with the season and with events. Entering a town tells you what pays well.",
   "Villagers you helped up remember you: once a day, if you are in trouble, one throws you a potion."
  ]
 },
 {
  "b": 53,
  "v": "4.32",
  "d": "2026-11-14",
  "es": [
   "🌍 Top mundial: el botón del menú ahora muestra los 50 primeros de todo el mundo en horas jugadas y en nivel máximo, guardados en un servidor.",
   "Tu fila se sube sola cada 2 minutos mientras juegas y al abrir el menú.",
   "Protección contra trampas: las horas no pueden bajar ni subir más rápido que el tiempo real, y el nivel va de 1 a 350.",
   "Sin internet se muestra la última lista guardada."
  ],
  "en": [
   "🌍 World top: the menu button now shows the world's top 50 in hours played and highest level, stored on a server.",
   "Your row uploads by itself every 2 minutes while you play and when the menu opens.",
   "Anti-cheat: hours can't go down or rise faster than real time, and level goes from 1 to 350.",
   "Offline, the last saved list is shown."
  ]
 },
 {
  "b": 52,
  "v": "4.31",
  "d": "2026-11-14",
  "es": [
   "Tiempo jugado en el menú principal (arriba a la derecha): cuenta los minutos y las horas con el juego abierto, también en el menú. Va por cuenta y empieza a contar desde esta versión.",
   "Cada héroe muestra en su botón cuánto tiempo lleva jugado.",
   "Nuevo botón 🏆 Top jugadores: top de horas jugadas y de nivel máximo. Si inicias sesión sales con tu nombre de cuenta.",
   "El top se comparte entre jugadores al conectarse: en los mundos online y unos segundos al abrir el menú."
  ],
  "en": [
   "Time played on the main menu (top right): counts minutes and hours with the game open, menu included. It is per account and starts counting from this version.",
   "Each hero shows its play time on its button.",
   "New 🏆 Top players button: top hours played and highest level. Log in to appear with your account name.",
   "The top is shared between players when they go online: in online worlds and for a few seconds when the menu opens."
  ]
 },
 {
  "b": 51,
  "v": "4.30",
  "d": "2026-11-14",
  "es": [
   "Luna de sangre y eventos: los monstruos ya te atacan dentro del pueblo (antes se quedaban quietos).",
   "Asedio de la luna de sangre más justo: ya no se pierde cuando acaba la noche. Solo se pierde si cae el 60 % de las casas o si te alejas del pueblo. El Devorador Carmesí pisa cada 10-14 segundos y rompe una casa por pisotón.",
   "Hijos más resistentes: tienen tu misma vida a su nivel y reciben un 40 % menos de daño. Si caen, descansan 2 minutos.",
   "En un asedio o ataque a tu pueblo, tus hijos mayores vienen solos a ayudarte y vuelven a casa al terminar.",
   "Los hijos hablan con globos de texto: al llegar, en combate, con poca vida, al ganar y de paseo.",
   "Los enemigos atacan a quien tengan más cerca: a ti o a tus hijos.",
   "Tus hijos salen en el minimapa (rosa si van contigo, naranja si están de expedición, con flecha en el borde si están lejos) y en el mapa grande."
  ],
  "en": [
   "Blood moon and events: monsters now attack you inside towns.",
   "Fairer blood moon siege: it is no longer lost when the night ends; only if 60% of houses fall or you leave town. The Devourer stomps every 10-14 s and breaks one house per stomp.",
   "Tougher kids: same HP as you at their level and 40% less damage taken. They rest 2 minutes if they fall.",
   "During a siege or town attack your grown kids come to help and go home afterwards.",
   "Kids talk with speech bubbles.",
   "Enemies attack whoever is closest: you or your kids.",
   "Your kids show on the minimap and the big map."
  ]
 },
 {
  "b": 50,
  "v": "4.29",
  "d": "2026-11-14",
  "es": [
   "Islas del Cielo: tres pueblos nuevos. Céfira (arpías con alas de colores y nidos gigantes), Aurelia (la última ciudad de los ángeles) y Lumen (ciudad de los acertijos). Allí no entran los monstruos.",
   "Romance con alas: Aelis (ángel guerrera), Nimiel (ángel sanadora), Caelith (lectora de estrellas) y Kiri (arpía cantora), con todo el sistema: corazones, regalos, pasear, besos, pareja, boda e hijos.",
   "Beso francés (Amor 8 y Confianza 6): más largo y cercano; el más bajo se pone de puntillas para que las caras queden a la misma altura con cualquier cuerpo.",
   "Piedras de acertijos en todas las islas del cielo (una pregunta distinta cada día) y la Prueba de la Memoria del Oráculo Vespera en Lumen.",
   "Oficios nuevos: Carrera de Ángeles (vuela por los aros contra tres rivales) y Olimpiadas Angelicales (Tiro celeste y Lluvia de plumas, con medallas). 10 ventajas cada uno.",
   "Archipiélago: Puerto Esmeralda, un gran pueblo en el centro con isleños en bikini y ropa de verano, palmeras, antorchas tiki y más historia. Ailani vende 5 bikinis, camisas hawaianas, bermudas y pareos.",
   "Oficios nuevos: Surf (minijuego de trucos y combos con tabla) y Arte (pinta lo que quieras en pixel art y véndelo en tu galería: se vende solo mientras juegas). 10 ventajas cada uno.",
   "Ixtal, la Ciudad Perdida: un templo al sur de Puerto Esmeralda con un puzle de cuatro estatuas. Dentro, dos mazmorras de nivel 300 (Templo Hundido y Cripta del Sol), 10 enemigos nuevos y 2 jefes con armas y armaduras de tier 23-24.",
   "Experiencia revisada: del nivel 251 al 350 los enemigos dan un 40 % más (ahora hacen falta unos 50 por nivel en todo el juego, como antes del 250).",
   "Fondo Marino: 12 almejas gigantes con minijuego, perlas rosas, doradas y de luna, 30 perlas perdidas escondidas (premio final: Lágrima de Luna), la sirena Perlina que compra perlas y ensarta el Collar de Perlas Doradas, tortugas marinas y la ballena del abismo.",
   "Las ventajas de los oficios nuevos salen en el panel de oficios y en la lupa ⚒."
  ],
  "en": [
   "Sky Isles: three new towns. Cefira (harpies), Aurelia (angels) and Lumen (riddles). No monsters there.",
   "Winged romance: Aelis, Nimiel, Caelith and Kiri with the full system.",
   "French kiss (Love 8, Trust 6): longer and closer; the shorter one goes on tiptoe so faces line up with any body.",
   "Riddle stones on every sky island (new question each day) and Oracle Vespera's Memory Trial in Lumen.",
   "New jobs: Angel Race and Angelic Olympics, 10 perks each.",
   "Archipelago: Emerald Port, a big central town with islanders in bikinis and summer clothes. Ailani sells bikinis, Hawaiian shirts, shorts and sarongs.",
   "New jobs: Surfing (trick and combo minigame) and Art (paint pixel art and sell it in your gallery). 10 perks each.",
   "Ixtal, the Lost City: a statue puzzle and two level 300 dungeons with 10 new enemies and 2 bosses (tier 23-24 gear).",
   "Experience: level 251-350 enemies give 40% more (about 50 kills per level across the game).",
   "Seabed: giant clam minigame, pink, golden and moon pearls, 30 hidden lost pearls, Perlina the mermaid, sea turtles and the abyss whale.",
   "New job perks show in the jobs panel and the ⚒ magnifier tab."
  ]
 },
 {
  "b": 49,
  "v": "4.28",
  "d": "2026-11-14",
  "es": [
   "Hijos equilibrados: a su mismo nivel hacen la mitad de tu daño (nunca más) y tienen el 60 % de tu vida y tu defensa (más con armadura). Tienen su propio nivel, hasta el 350, y ganan experiencia contigo.",
   "Los enemigos también atacan a tus hijos (y los ataques de área de los jefes les alcanzan). Ellos esquivan las zonas rojas.",
   "Barra de vida pequeña siempre visible sobre tus hijos, también en el online.",
   "PvP: tus hijos luchan contra el otro jugador (con daño reducido para no romper el duelo) y él puede golpearlos.",
   "Te acompañan como mucho 2 hijos a la vez. Puedes tener 3 hijos con cada pareja (6 con dos parejas).",
   "Expediciones: manda a un hijo a explorar solo. Viaja en tren, yate, galeón o aeronave, lucha, sube de nivel, guarda lo que encuentra en su mochila (la puedes mirar) y se equipa solo. Si pasas cerca de su campamento, le verás luchando. Puedes formar equipo con él cuando quieras.",
   "Con la familia completa puedes seguir yendo a la cama con tu pareja (escena de corazones).",
   "Los botones de Montar y del armario de tu pareja ya no tapan nada: están en la fila de iconos de arriba (caballo y percha).",
   "Lupa 🔎 → ⚒ Oficios: tu nivel en cada oficio, cómo se hace, para qué sirve y la flecha dorada al sitio más cercano para tu nivel."
  ],
  "en": [
   "Balanced kids: at the same level they deal half your damage (never more) and have 60% of your HP and defence (more with armour). They have their own level, up to 350.",
   "Enemies also attack your kids (boss area attacks hit them too). Kids dodge red zones.",
   "Small HP bar always visible over your kids, online too.",
   "PvP: your kids fight the other player (reduced damage) and can be hit.",
   "At most 2 kids follow you at once. 3 kids per partner (6 with two partners).",
   "Expeditions: send a kid exploring alone. They travel, fight, level up, keep loot in their own bag (view only) and gear up. Pass by their camp to see them. Team up any time.",
   "With a full family you can still go to bed with your partner (heart scene).",
   "Mount and partner wardrobe buttons no longer cover anything: they are in the top icon row.",
   "Magnifier 🔎 → ⚒ Jobs: your level, how it works, what it's for and the golden arrow to the nearest place."
  ]
 },
 {
  "b": 48,
  "v": "4.27",
  "d": "2026-11-14",
  "es": [
   "La escena de la cama al tener un hijo ya se ve siempre: la cámara se centra en la cama (antes quedaba tapada por el panel de misiones), la pareja se dibuja encima de los muebles y la cama matrimonial se elige primero."
  ],
  "en": [
   "The bed scene when having a child is always visible now: the camera centres on the bed (it used to be hidden under the quest panel), the couple is drawn above the furniture and the double bed is picked first."
  ]
 },
 {
  "b": 47,
  "v": "4.26",
  "d": "2026-11-14",
  "es": [
   "El Colgante de Promesa ahora te lo regala la persona cuando llegáis a 10 corazones de Confianza y de Amor (una vez por persona). Con él ya puedes pedirle que sea tu pareja.",
   "Al besaros o abrazaros ya no se ve la línea rara de las manos cogidas.",
   "Tu pareja habla: de vez en cuando dice cosas en un globo de texto según lo que pasa (de noche, en combate, si tienes poca vida, a caballo, en el Velo Roto, en Nochebruma, en brazos, de la mano…). Los demás jugadores también ven sus globos.",
   "Al montar, tu pareja sube detrás de ti y te agarra de la cintura, con cualquier montura (caballos, grifo y dragón) y cualquier cuerpo. Se baja a tu lado al desmontar y también se ve online."
  ],
  "en": [
   "The Promise Pendant is now given to you when you reach 10 hearts of Trust and Love with someone (once per person). With it you can ask them to be your partner.",
   "The odd line of held hands no longer shows while you kiss or hug.",
   "Your partner talks: now and then they say something in a speech bubble depending on what is happening (night, combat, low health, riding, the Broken Veil, Nochebruma, being carried, holding hands…). Other players see the bubbles too.",
   "When you ride, your partner climbs on behind you and holds your waist, on any mount (horses, griffin and dragon) and with any body. They get off beside you when you dismount, and it shows online too."
  ]
 },
 {
  "b": 46,
  "v": "4.25",
  "d": "2026-11-14",
  "es": [
   "Música nueva en todo el Velo Roto (y el Jardín de la Sonrisa): suenan las dos canciones de los vídeos de Sergio, una detrás de otra y en bucle. Sigue el volumen de música de Opciones.",
   "La pareja que te acompaña se ve en el online con la ropa que le hayas puesto en su armario (antes los demás la veían con su ropa de siempre). También se ve en brazos o sobre tus hombros."
  ],
  "en": [
   "New music across the Broken Veil (and the Garden of the Smile): the two songs from Sergio's videos play one after the other, looping. It follows the music volume in Options.",
   "The partner who travels with you is shown online wearing the outfit you chose in their wardrobe (others used to see their default clothes). Also when carried in your arms or on your shoulders."
  ]
 },
 {
  "b": 45,
  "v": "4.24",
  "d": "2026-11-14",
  "es": [
   "Herrería: las armas ya no piden nivel de Herrería en ninguna forja; solo tu nivel, oro y materiales.",
   "Todos los oficios suben 2,5 veces más rápido.",
   "Con tu pareja al lado ya puedes hablar con los demás: «Hablar» elige al otro personaje que tengas delante.",
   "Puedes tener hasta dos parejas. La que tratas pasa a ser la principal, así que boda, casa, cambio de ropa, llevarla en brazos e hijos funcionan con las dos. Las dos viven en tu casa.",
   "Ilvaine, la hechicera del Velo Roto, entra en todo el sistema de pareja: noviazgo, boda e hijos, que pueden heredar su piel lavanda.",
   "Nueva forma de llevar a tu pareja: sobre los hombros (además de en brazos y besarla). Los demás jugadores lo ven.",
   "Al decidir tener un hijo os metéis en la cama y salen corazones durante unos segundos (los demás jugadores ven los corazones).",
   "Nochebruma: un pueblo dark fantasy nevado en el centro del Velo Roto, con nieve azul, luna pálida, faroles en espiral con coronas, árbol de luces, carrusel, trineo de regalos y el Vigilante de Piedra asomando tras la torre. Allí no atacan los monstruos y 6 vecinos te cuentan cómo es su mundo. El Vigilante te quita algo de corrupción."
  ],
  "en": [
   "Smithing: weapons no longer require a Smithing level at any forge; only your level, gold and materials.",
   "Every profession levels up 2.5 times faster.",
   "With your partner next to you, you can now talk to others: \"Talk\" picks the other character in front of you.",
   "You can have up to two partners. The one you interact with becomes the main one, so wedding, home, outfits, carrying and children work with both. Both live in your house.",
   "Ilvaine, the Broken Veil sorceress, joins the whole partner system: dating, wedding and children, who can inherit her lavender skin.",
   "New way to carry your partner: on your shoulders (besides in your arms and kissing). Other players see it.",
   "When you decide to have a child you both get into bed and hearts pop out for a few seconds (other players see the hearts).",
   "Nochebruma: a snowy dark fantasy town in the middle of the Broken Veil, with blue snow, a pale moon, spiral lamps with wreaths, a tree of lights, a carousel, a sleigh full of gifts and the Stone Watcher peering from behind the tower. Monsters do not attack there and 6 villagers tell you about their world. The Watcher removes some corruption."
  ]
 },
 {
  "b": 44,
  "v": "4.23",
  "d": "2026-11-14",
  "es": [
   "Subrazas en el PvP: en un duelo funcionan las 4 habilidades de cada subraza (zarpazo, aullido, salto, almas heladas, atravesar, poseer, lamento, agarre de sangre, murciélagos, sed de sangre…) y el rival ve tu transformación, tus efectos y tus proyectiles en su teléfono.",
   "Las subrazas están igualadas entre sí y no importa tu clase: contra jugadores, el daño de una habilidad de subraza depende de tu nivel y de la habilidad, no del ataque de tu clase. Lobo, fantasma y vampiro hacen el mismo daño por segundo (el vampiro cuenta lo que se cura).",
   "En duelo, Poseer se mete en el rival y le arranca el alma en 4 golpes; Vuelo Nocturno da esquiva.",
   "Rocas de minería (todos los minerales), árboles, hierbas, montículos y puntos de buceo reaparecen a los 5 segundos en el mismo sitio."
  ],
  "en": [
   "Subraces in PvP: in a duel all 4 skills of each subrace work (claw rake, howl, pounce, icy souls, phase through, possess, wail, blood grip, bats, bloodthirst…) and your opponent sees your transformation, effects and projectiles on their phone.",
   "Subraces are balanced against each other regardless of your class: against players, a subrace skill's damage depends on your level and the skill, not your class's attack. Wolf, ghost and vampire deal the same damage per second (the vampire counts its healing).",
   "In a duel, Possess slips into the opponent and tears out their soul in 4 hits; Night Flight gives dodge.",
   "Mining rocks (every ore), trees, herbs, mounds and diving spots respawn after 5 seconds in the same place."
  ]
 },
 {
  "b": 43,
  "v": "4.22",
  "d": "2026-11-14",
  "es": [
   "La lupa 🔎 te guía en todo: la flecha dorada funciona también dentro del Velo Roto y del Jardín de la Sonrisa, y si el sitio está en otro mapa te lleva primero al portal o a la puerta.",
   "Cada secreto de 🗝 Secretos apunta al sitio exacto del paso en el que vas (Fenrik, Malvia, el islote, los pedestales, el altar que falta, los trozos del nombre…).",
   "Nuevo aviso 📍 bajo la misión: te dice cuál es el siguiente secreto y dónde ir. Tócalo para encender la flecha.",
   "Pestañas nuevas en la lupa: 👹 Enemigos (todos, con nivel, botín, dónde salen y flecha al campamento más cercano) y 🐺 Subrazas (pasivas, habilidades, ofrenda y dónde está Corvel).",
   "Lobo: el botón 🐺 pasa ahora por la forma híbrida (pelaje en la cara y el cuerpo, hocico, colmillos y ojos dorados, con tu ropa y tus cosméticos) y luego por el lobo a cuatro patas.",
   "Vampiro: Agarre de Sangre sustituye a Mordisco. Sujeta a un enemigo y le chupa la sangre 2,5 s mientras te curas; también funciona con jugadores online que tengan el PvP activado (en duelo es la única habilidad de subraza que se puede usar)."
  ],
  "en": [
   "The 🔎 guide leads you everywhere: the golden arrow also works inside the Broken Veil and the Garden of the Smile, and if the place is on another map it first takes you to the portal or door.",
   "Each secret in 🗝 Secrets points to the exact place of the step you are on (Fenrik, Malvia, the islet, the pedestals, the missing altar, the pieces of the name…).",
   "New 📍 notice under the quest: it tells you the next secret and where to go. Tap it to turn on the arrow.",
   "New guide tabs: 👹 Enemies (all of them, with level, loot, where they appear and an arrow to the nearest camp) and 🐺 Subraces (passives, skills, offering and where Corvel is).",
   "Wolf: the 🐺 button now goes through the hybrid form (fur on face and body, snout, fangs and golden eyes, with your clothes and cosmetics) and then the four-legged wolf.",
   "Vampire: Blood Grip replaces Bite. It holds an enemy and drinks its blood for 2.5 s while you heal; it also works on online players with PvP on (in a duel it is the only subrace skill you can use)."
  ]
 },
 {
  "b": 42,
  "v": "4.21",
  "d": "2026-11-14",
  "es": [
   "Lanzas, hachas y mazas para el guerrero (24, sacadas de la hoja de Sergio, tiers 22 a 26) con su propia animación de ataque: la lanza llega más lejos, el hacha da más crítico y la maza aturde.",
   "6 mascotas espectrales con su dibujo: Sapo Fúngico, Babosa de Ectoplasma, Búho de las Almas, Polilla Calavera, Lobo de Niebla y Rape Farolillo. Las vende Corvel.",
   "Nueva región del Velo Roto: el Bosque de la Torre Hueca, con niebla azul, la torre de Corvel el Encapuchado, la Biblioteca Anegada de la hechicera Ilvaine y la caldera de la bruja Grizzla.",
   "Nuevo jefe: Ossaryn, el Rey de las Rosas Azules (calavera coronada). Te señala y caen estrellas, hace florecer rosas que atrapan y levanta a sus caballeros.",
   "6 enemigos nuevos con mecánicas: Bruja de la Caldera (charcos de veneno), Espectro de la Niebla (se vuelve intangible y aparece detrás), Huargo Espectral (aullido de manada), Caballero de las Rosas (escudo de espinas), Bibliotecario Ahogado (páginas) y Polilla Calavera Gigante (polvo que ralentiza). En el Velo Roto se gana un 35 % más de experiencia.",
   "Subrazas: Mitad Lobo, Mitad Fantasma o Mitad Vampiro (ritual de Corvel). Cambian tu aspecto en todas las estructuras de cuerpo y tienen pasivas. El botón 🐺/👻/🦇 te transforma cuando quieras: lobo a cuatro patas con el pelaje del color que elijas, fantasma blanco y transparente con tu ropa, o vampiro con alas. Cada una trae 4 habilidades propias (zarpazo, aullido, poseer, mordisco, enjambre de murciélagos, vuelo...). La Poción de Sangre Limpia la quita.",
   "Ilvaine, la Hechicera del Ojo: conjuros nuevos con su botón 🔮 (Ojo del Abismo, Velas Flotantes, Marea de Tinta y Páginas Cortantes), lectura diaria del Ojo, su marca del tercer ojo con labios negros, y se la puede enamorar.",
   "La guía 🔎 tiene una pestaña nueva, 🗝 Secretos: explica paso a paso todas las misiones y mundos secretos del Velo Roto, con pistas que se piden una a una.",
   "Las novedades largas ya no se cortan en la ventana de actualización."
  ],
  "en": [
   "Spears, axes and maces for the warrior (24, taken from Sergio's sheet, tiers 22 to 26) with their own attack animation: the spear reaches further, the axe crits more and the mace stuns.",
   "6 spectral pets with their drawing: Fungus Toad, Ectoplasm Slug, Owl of Souls, Skull Moth, Mist Wolf and Lantern Angler. Corvel sells them.",
   "New Broken Veil region: the Hollow Tower Woods, with blue mist, the tower of Corvel the Hooded, the Flooded Library of the sorceress Ilvaine and the cauldron of the witch Grizzla.",
   "New boss: Ossaryn, King of the Blue Roses (a crowned skull). He points at you and stars fall, makes roses bloom that trap you and raises his knights.",
   "6 new enemies with mechanics: Cauldron Hag (poison puddles), Mist Wraith (turns intangible and appears behind you), Spectral Warg (pack howl), Knight of the Roses (thorn shield), Drowned Librarian (pages) and Giant Skull Moth (slowing dust). In the Broken Veil you earn 35% more experience.",
   "Subraces: Half-Wolf, Half-Ghost or Half-Vampire (Corvel's ritual). They change your look on every body type and have passives. The 🐺/👻/🦇 button transforms you whenever you want: a four-legged wolf with the fur color you choose, a white see-through ghost with your outfit, or a winged vampire. Each brings 4 skills of its own (claw rake, howl, possess, bite, bat swarm, flight...). The Clean Blood Potion removes it.",
   "Ilvaine, the Sorceress of the Eye: new spells with their 🔮 button (Eye of the Abyss, Floating Candles, Ink Tide and Cutting Pages), a daily Reading of the Eye, her third-eye mark with black lips, and she can be romanced.",
   "The 🔎 guide has a new tab, 🗝 Secrets: it explains step by step every secret quest and world of the Broken Veil, with hints you ask for one at a time.",
   "Long patch notes are no longer cut off in the update window."
  ]
 },
 {
  "b": 41,
  "v": "4.20",
  "d": "2026-11-14",
  "es": [
   "Historia principal del Velo Roto con El Hombre sin Rostro: 7 jefes nuevos con diseño y mecánica propios (Ghorm el Gran Brujo Sapo te atrapa con la lengua, Cornaviva embiste, Lady Morwen se divide en reflejos que explotan, Lady Sanguia se cura con tu vida, Baalzor lanza anillos de fuego, el Reflejo Eclipsado copia tu aspecto y alterna inmunidad a habilidades o ataques, y Risotto el bufón salta y deja trampas). Ya son 12 jefes en el continente.",
   "Corrupción del Velo: sube mientras exploras. Con 30 % ves el mundo distinto y salen enemigos corruptos; con 60 % se abren muros secretos, aprendes el Grito del Velo (toca el contador) y algunos personajes te cuentan secretos. Oren la purifica.",
   "Jefes con memoria: si vences a un jefe casi siempre con habilidades o con ataques normales, la próxima vez resiste ese tipo de daño y te da otra recompensa.",
   "Luna de sangre: los jefes del Velo salen en versión Sangrienta, más fuertes y con más botín.",
   "Heredero del Eclipse: al vencer a la Luna Sonriente recibes una corona de eclipse y +8 % de daño de noche.",
   "Bioma secreto: el Jardín de la Sonrisa, solo cuando la luna sonríe (de medianoche a las 3). Criaturas adorables de nivel 350 que abrazan muy fuerte, el Tendero Imposible (Reloj sin Manecillas, Sombra Embotellada, Una Mañana, Mapa de Ninguna Parte) y El Sin Nombre, que no se vence luchando: hay que descubrir su nombre verdadero.",
   "Arma Velada con voluntad propia: habla, crece con cada criatura del Velo y a las 300 te deja elegir entre Guardiana (escudos para ti y tu grupo) o Devoradora (daño y robo de vida contra criaturas malditas).",
   "Tres finales según tus decisiones: El Amanecer, La Nueva Luna o El Heredero Corrupto. Nuevo capítulo de las Crónicas.",
   "Las clases siguen igualadas a nivel 350."
  ],
  "en": [
   "Main story of the Broken Veil with the Faceless Man: 7 new bosses with their own design and mechanic (Ghorm the Great Toad Warlock grabs you with his tongue, Cornaviva charges, Lady Morwen splits into exploding reflections, Lady Sanguia heals from your life, Baalzor casts rings of fire, the Eclipsed Reflection copies your look and switches immunity between skills and attacks, and Risotto the jester blinks and leaves traps). The continent now has 12 bosses.",
   "Veil Corruption: it rises while you explore. At 30% the world looks different and corrupted enemies appear; at 60% secret walls open, you learn the Veil Scream (tap the meter) and some characters tell you secrets. Oren purifies it.",
   "Bosses with memory: if you beat a boss mostly with skills or with basic attacks, next time it resists that damage type and gives a different reward.",
   "Blood moon: Veil bosses appear in a Bloody version, stronger and with more loot.",
   "Eclipse Heir: defeating the Smiling Moon gives you an eclipse crown and +8% damage at night.",
   "Secret biome: the Garden of the Smile, only while the moon smiles (midnight to 3). Adorable level 350 creatures that hug very hard, the Impossible Shopkeeper (Handless Clock, Bottled Shadow, A Morning, Map of Nowhere) and the Nameless One, who cannot be beaten by fighting: you must discover its true name.",
   "Veiled Weapon with a will of its own: it talks, grows with every Veil creature and at 300 lets you choose Guardian (shields for you and your group) or Devourer (damage and lifesteal against cursed creatures).",
   "Three endings based on your choices: The Dawn, The New Moon or The Corrupted Heir. New Chronicles chapter.",
   "Classes remain balanced at level 350."
  ]
 },
 {
  "b": 40,
  "v": "4.19",
  "d": "2026-11-13",
  "es": [
   "Armaduras dark fantasy propias para los tiers 22 a 26, adaptadas a todos los cuerpos: Lobo Nocturno (cuello de pelo y capucha de lobo), Sepulcrales (placas con vidriera de luz y corona), Velo Roto (corsé carmesí, gorguera y velo), Eclipsadas (sol eclipsado, hombreras doradas y casco de cuernos) y Luna Sonriente (traje de bufón con la sonrisa de la luna y cascabeles).",
   "Poder del Velo: desde el nivel 251, cada nivel da +0,5 % de ataque y vida (hasta +50 % a nivel 350). Igual para todas las clases.",
   "Pantano de las Almas Perdidas: nuevo botón de linterna. Apagada, aparecen puentes espectrales hacia un islote con cofres de Esencia Espectral.",
   "Aldea de las Campanas Muertas: Nocturna, la Mercader del Eclipse, solo vende de noche (Elixir del Eclipse y más). Oren te pide decidir: tocar o romper la última campana, y la aldea lo recuerda.",
   "Bosque de los Susurros: lee las 3 estelas y toca los pedestales en orden para disipar las ilusiones que protegen a Varkhul. Si te equivocas, aparece un Imitador con tu propio aspecto.",
   "Catedral del Eclipse: enciende los 3 altares para abrir la reja del Rey de las Campanas.",
   "Castillo de la Luna Sonriente: la Luna te mira y, si te ve, los enemigos se vuelven más rápidos. Al vencerla eliges entre dos finales, cada uno con su recompensa.",
   "Enemigos nuevos: Lancero Sepulcral y Acólito del Velo. Nuevas mecánicas: la cruz de luz del Obispo Hueco y los lanceros de Varkhul.",
   "La guía 🔎 muestra todo lo del Velo Roto: en qué región sale cada material y cómo llegar."
  ],
  "en": [
   "Unique dark fantasy armor for tiers 22 to 26, fitted to every body: Night Wolf (fur collar and wolf hood), Sepulchral (plates with a stained-glass glow and crown), Broken Veil (crimson corset, ruff and veil), Eclipsed (eclipsed sun, gold pauldrons and horned helm) and Smiling Moon (jester suit with the moon's grin and bells).",
   "Veil Power: from level 251, each level gives +0.5% attack and health (up to +50% at level 350). Same for every class.",
   "Swamp of Lost Souls: new lantern button. With it off, spectral bridges appear leading to an islet with Spectral Essence chests.",
   "Village of the Dead Bells: Nocturna, the Eclipse Merchant, only sells at night (Eclipse Elixir and more). Oren asks you to choose: ring or break the last bell, and the village remembers.",
   "Forest of Whispers: read the 3 stelae and touch the pedestals in order to dispel the illusions guarding Varkhul. If you get it wrong, a Mimic with your own look appears.",
   "Cathedral of the Eclipse: light the 3 altars to open the King of Bells' gate.",
   "Castle of the Smiling Moon: the Moon watches you and, if it sees you, enemies get faster. After defeating it you choose between two endings, each with its own reward.",
   "New enemies: Sepulchral Lancer and Veil Acolyte. New mechanics: the Hollow Bishop's cross of light and Varkhul's lancers.",
   "The 🔎 guide shows everything in the Broken Veil: which region drops each material and how to get there."
  ]
 },
 {
  "b": 39,
  "v": "4.18",
  "d": "2026-11-13",
  "es": [
   "Nuevo: el Continente del Velo Roto, dark fantasy, niveles 255 a 350. Por primera vez se ve el cielo: noche, nubes magenta, niebla y la Luna Sonriente.",
   "Para abrir el portal antiguo (al oeste de la Ciudadela de Arxar) habla con Fenrik, el Lobo Viejo, en el Bosque Susurrante y con la bruja Malvia, cerca del Pantano Gris.",
   "Cinco regiones: Pantano de las Almas Perdidas (agua luminosa), Aldea de las Campanas Muertas, Bosque de los Susurros, Catedral del Eclipse y Castillo de la Luna Sonriente.",
   "Enemigos nuevos: Brujo Sapo, Alce Velado, Hechicera Violeta, Hechicera Carmesí, Demonio Cornudo, Soldado Hueco, Diácono del Eclipse y Heraldo Lunar.",
   "Jefes con mecánicas: el Obispo Hueco reza y levanta a sus muertos; los soldados de Varkhul, el Rey Esqueleto, lo cubren hasta que caen; el Rey de las Campanas avisa cada ataque con campanadas, apaga la catedral y se encierra tras tres sellos; la Luna Sonriente lanza rayos, abre los ojos y enfurece a todos.",
   "Nivel máximo 350. Tiers 22 a 26 con las armas dark fantasy de Sergio: mandoble y Espada de la Dama para el guerrero, violín para el bardo, guadaña lunar para el invocador, y armaduras del Lobo Nocturno, Sepulcrales, del Velo Roto, Eclipsadas y de la Luna Sonriente.",
   "Capucha y manto del Lobo Nocturno, materiales nuevos (salen en la lupa 🔎) y un capítulo nuevo de las Crónicas.",
   "PvP reequilibrado para el nivel 350."
  ],
  "en": [
   "New: the Broken Veil Continent, dark fantasy, levels 255 to 350. For the first time you see the sky: night, magenta clouds, fog and the Smiling Moon.",
   "To open the ancient portal (west of the Arxar Citadel), talk to Fenrik, the Old Wolf, in the Whispering Forest and to the witch Malvia, near the Gray Swamp.",
   "Five regions: Swamp of Lost Souls (glowing water), Village of the Dead Bells, Forest of Whispers, Cathedral of the Eclipse and Castle of the Smiling Moon.",
   "New enemies: Toad Warlock, Veiled Elk, Violet Sorceress, Crimson Sorceress, Horned Fiend, Hollow Soldier, Eclipse Deacon and Lunar Herald.",
   "Bosses with mechanics: the Hollow Bishop prays and raises his dead; the soldiers of Varkhul, the Skeleton King, shield him until they fall; the King of Bells announces each attack with tolls, darkens the cathedral and locks himself behind three seals; the Smiling Moon fires beams, opens its eyes and enrages everyone.",
   "Max level 350. Tiers 22 to 26 with Sergio's dark fantasy weapons: greatsword and Lady's Sword for the warrior, violin for the bard, lunar scythe for the summoner, and Night Wolf, Sepulchral, Broken Veil, Eclipsed and Smiling Moon armor.",
   "Night Wolf hood and mantle, new materials (shown in the 🔎 guide) and a new Chronicles chapter.",
   "PvP rebalanced for level 350."
  ]
 },
 {
  "b": 38,
  "v": "4.17",
  "d": "2026-11-13",
  "es": [
   "Los jefes del mundo tienen mecánicas nuevas, siempre avisadas en el suelo: el Rey Slime escupe slime que te deja pegado (rueda para soltarte), el Ent hace brotar raíces, Gruk toca su tambor de guerra (rueda cuando llegue la onda) y se enfurece, Morgana te lanza un maleficio que invierte tus pasos, el Gólem de Hielo congela el suelo, Volcanus hace erupciones de lava y Vael llama a sus soldados y, a mitad de vida, se vuelve inmune hasta que actives 3 sellos dorados.",
   "Mapa: acércalo o aléjalo con dos dedos, arrástralo con uno, o usa los botones + − ⟲."
  ],
  "en": [
   "World bosses have new mechanics, always warned on the ground: the Slime King spits slime that sticks you in place (roll to break free), the Ent makes roots burst out, Gruk beats his war drum (roll when the wave arrives) and enrages, Morgana casts a hex that reverses your steps, the Ice Golem freezes the ground, Volcanus erupts lava and Vael calls his soldiers and, at half health, becomes immune until you activate 3 golden seals.",
   "Map: zoom in or out with two fingers, drag it with one, or use the + − ⟲ buttons."
  ]
 },
 {
  "b": 37,
  "v": "4.16",
  "d": "2026-11-13",
  "es": [
   "Nuevo botón 🔎 «Dónde conseguir» junto al Libro: cada material, arma, armadura, cosmético y jefe con dónde se consigue (monstruos, jefes, minería, tala, tiendas y recetas con sus materiales). «Seguir» enciende la flecha dorada hasta el sitio; vuelve a tocar para apagarla.",
   "Las habilidades de mejora pintan a tu personaje del color de su nombre mientras duran (Furia en rojo, Escarcha en hielo, Invisibilidad en sombra, Fortaleza en oro…) y los escudos muestran una burbuja. Cada habilidad lanza un destello del color de su elemento. Funciona con todos los cuerpos y se ve en el online.",
   "Las criaturas de Altavela usan el dibujo de Sergio, con el mismo detalle que en su imagen.",
   "Las armas superadas pierden como mucho un 30 % de daño (antes 55 %)."
  ],
  "en": [
   "New 🔎 \"Where to get it\" button next to the Book: every material, weapon, armor, cosmetic and boss with where to get it (monsters, bosses, mining, woodcutting, shops and recipes with their materials). \"Follow\" turns on the golden arrow to the place; tap again to turn it off.",
   "Buff skills paint your character in the color of their name while they last (Fury red, Frost icy, Invisibility shadow, Fortress gold…) and shields show a bubble. Every skill casts a flash in its element color. Works with every body and is seen online.",
   "Altavela's creatures use Sergio's drawing, with the same detail as his image.",
   "Outgrown weapons lose at most 30% damage (was 55%)."
  ]
 },
 {
  "b": 36,
  "v": "4.15",
  "d": "2026-11-13",
  "es": [
   "Nuevo: Altavela, el Continente Celestial (nivel 220+). Puerta en la Isla de los Vientos de Celestia.",
   "La capital de los Alados que sobrevivieron, las Llanuras de Nimbo, el Templo de Aeris, los Campos de Tormenta e islotes flotantes que se recorren volando.",
   "Criaturas nuevas: Arpía Maligna, Medusa de Nube, Manta del Viento, Centinela de Aeris y Chispa Errante. Jefes: Kaelyra la Reina de las Arpías, el Coloso de Aeris y Vendaval la Sierpe de Tormenta (voladores).",
   "Tormentas mágicas que cruzan el continente: el cielo se oscurece y caen rayos que avisan antes de caer.",
   "Investigación en grupo con el Archivista Orelio: une fragmentos de mapa roto, descifra las estelas en la lengua de los Vientos y abre las tumbas de los Reyes del Aire. Lo que descubre cada miembro del grupo suma.",
   "3 misiones de la Reina Lyssandra, capa nueva y 2 capítulos de las Crónicas en español e inglés."
  ],
  "en": [
   "New: Altavela, the Celestial Continent (level 220+). Gate on Celestia's Isle of Winds.",
   "The capital of the surviving Winged, the Nimbus Plains, the Temple of Aeris, the Storm Fields and floating islets you reach by flying.",
   "New creatures: Malign Harpy, Cloud Jellyfish, Wind Manta, Aeris Sentinel and Wandering Spark. Bosses: Kaelyra the Harpy Queen, the Colossus of Aeris and Vendaval the Storm Wyrm (flying).",
   "Magic storms sweep across the continent: the sky darkens and lightning strikes after a warning.",
   "Group research with Orelio the Archivist: join broken map fragments, decipher the stelae in the Wind tongue and open the tombs of the Sky Kings. What each group member discovers adds up.",
   "3 quests from Queen Lyssandra, a new cape and 2 Chronicle chapters in Spanish and English."
  ]
 },
 {
  "b": 35,
  "v": "4.14",
  "d": "2026-11-13",
  "es": [
   "Online: ahora se ven los ataques y las habilidades de los demás jugadores (pose, cortes, anillos, rayos, proyectiles y partículas), por sala, WiFi e internet. Los saltos se ven en el aire.",
   "Habilidades más fieles a su nombre: Salto Devastador salta de verdad, Voltereta y Paso de Baile dan un brinco, y Tsunami, Fauces del Megalodón, Cosecha Final y Juicio Final tienen efectos nuevos.",
   "Modo optimizado en Ajustes (sin clima ni lluvia, efectos simples, sin HD, 30 imágenes por segundo). Se activa solo si el juego va con lag.",
   "Menos consumo con el juego quieto y limpieza de memoria para que el juego no se cierre tras mucho rato.",
   "Inventario: botón Seleccionar para tirar varios objetos de una vez, los objetos de misión que ya no necesitas se pueden tirar y una Tarjeta de Tren repetida se convierte en 100 de saldo.",
   "Al equipar o comprar ropa, las listas ya no vuelven arriba.",
   "Las armas de más de 20 niveles por debajo del tuyo pierden fuerza (hasta un 55 %): ya no sirve la espada de cobre hasta el final.",
   "El Velo (mundo espiritual) es ahora un mundo de sueño blanco y acolchado, con árboles de algodón, lago de leche, tumbas y urnas de llama fría.",
   "Arreglo: en el online, las armas y armaduras de tier 16 a 21 se veían como tier 15."
  ],
  "en": [
   "Online: you now see other players' attacks and skills (pose, slashes, rings, beams, projectiles and particles), over room, WiFi and internet. Jumps are seen in the air.",
   "Skills closer to their names: Devastating Leap really jumps, Roll and Dance Step hop, and Tsunami, Megalodon Jaws, Final Harvest and Final Judgment have new effects.",
   "Optimized mode in Settings (no weather or rain, simple effects, no HD, 30 frames per second). It turns on by itself if the game lags.",
   "Lower usage while standing still and memory cleanup so the game doesn't close after a long session.",
   "Inventory: Select button to drop several items at once, quest items you no longer need can be dropped and a duplicate Train Card becomes 100 credit.",
   "When equipping or buying clothes, lists no longer jump back to the top.",
   "Weapons more than 20 levels below yours lose strength (up to 55%): the copper sword no longer works until the end.",
   "The Veil (spirit world) is now a white, quilted dream world with cotton trees, a milk lake, graves and cold-flame urns.",
   "Fix: online, tier 16 to 21 weapons and armor showed as tier 15."
  ]
 },
 {
  "b": 34,
  "v": "4.13",
  "d": "2026-11-13",
  "es": [
   "Armas nuevas de madera, cobre, hierro, acero, plata y oro para todas las clases, con el dibujo de cobre de Sergio: más detalle en la mano (en HD se dibujan al doble) y ataques nuevos en 5 tiempos con su impacto.",
   "Las dagas van una en cada mano, el arco apunta bien y el pez lleva sus aletas en las manos.",
   "Campamento de los Vigías del Alba al este de Albor, en la Costa Coral: 8 miembros con su propio estilo y 5 misiones para ayudar y rescatar gente.",
   "Al unirte te dan su uniforme (abrigo, pantalón y botas) como cosmético; te lo puedes quitar cuando quieras.",
   "Lore nuevo: Edrin Valcorde, el pescador que hace mil años cuidó al primer portador del hilo vacío. Capítulo y pista nuevos en el Libro del Vínculo."
  ],
  "en": [
   "New wood, copper, iron, steel, silver and gold weapons for every class, based on Sergio's copper drawing: more detail in hand (drawn at double size in HD) and new 5-step attacks with their impact.",
   "Daggers go one in each hand, the bow aims properly and the Fish class holds its fins in its hands.",
   "Dawn Wardens camp east of Albor, on the Coral Coast: 8 members with their own style and 5 quests to help and rescue people.",
   "Joining gives you their uniform (coat, trousers and boots) as a cosmetic; take it off whenever you like.",
   "New lore: Edrin Valcorde, the fisherman who cared for the first bearer of the empty thread a thousand years ago. New chapter and clue in the Book of the Bond."
  ]
 },
 {
  "b": 33,
  "v": "4.12",
  "d": "2026-11-13",
  "es": [
   "Los cuerpos femeninos tienen busto: Esbelta y Menuda pequeño, Clásica mediano y Curvas grande.",
   "Se ve con cualquier ropa, armadura o cosmético, de frente y de perfil, y también en las NPCs femeninas."
  ],
  "en": [
   "Female bodies now have a bust: small for Slender and Petite, medium for Classic and large for Curvy.",
   "It shows with any clothes, armor or cosmetic, from the front and in profile, and on female NPCs too."
  ]
 },
 {
  "b": 32,
  "v": "4.11",
  "d": "2026-11-13",
  "es": [
   "Los árboles nunca se extinguen: al talarlos, el tocón se convierte en un retoño y luego vuelve a ser un árbol.",
   "Árboles, arbustos y hierbas quitados con el martillo de construcción vuelven a crecer a los 15 minutos, salvo que hayas construido encima. Las rocas y menas quitadas no vuelven.",
   "Los retoños no se pueden talar hasta que crecen."
  ],
  "en": [
   "Trees never go extinct: after chopping, the stump becomes a sapling and then grows back into a tree.",
   "Trees, bushes and herbs removed with the building hammer grow back after 15 minutes unless you built on that spot. Removed rocks and ores do not come back.",
   "Saplings can't be chopped until they grow."
  ]
 },
 {
  "b": 31,
  "v": "4.10",
  "d": "2026-11-13",
  "es": [
   "Valentina vende tres trajes por oro: Plata y Azul, Carmesí y Oro, y Marcas Rojas y Oro. Se ajustan a las ocho estructuras en las cuatro direcciones."
  ],
  "en": [
   "Valentina sells three outfits for gold: Silver and Blue, Crimson and Gold, and Red Markings and Gold. They fit all eight builds in all four directions."
  ]
 },
 {
  "b": 30,
  "v": "4.9",
  "d": "2026-11-13",
  "es": [
   "Bufandín estrena el sprite del gatito azul con bufanda roja y cuatro fotogramas de caminata por dirección."
  ],
  "en": [
   "Scarfy gets a new blue cat sprite with a red scarf and four walking frames per direction."
  ]
 },
 {
  "b": 29,
  "v": "4.8",
  "d": "2026-11-13",
  "es": [
   "Bufandín redibujado en HD: el doble de resolución, ojos con brillo, orejas rosas, mejillas con mechones, luna en la frente, hocico, cola rizada y una bufanda carmesí con franja dorada y flecos que ondea al caminar."
  ],
  "en": [
   "Scarfy redrawn in HD: double resolution, shiny eyes, pink ears, fluffy cheeks, a crescent moon on its forehead, muzzle, curled tail and a crimson scarf with a gold stripe and fringe that flutters as it walks."
  ]
 },
 {
  "b": 28,
  "v": "4.7",
  "d": "2026-11-13",
  "es": [
   "Nueva boutique en cada pueblo, con tejado morado: Valentina, la modista, vende la colección nueva.",
   "Ropa nueva: Suéter de Punto Medianoche (cuello de cuadrícula, franja carmesí, puños rosas), Pantalón Holgado Café, Zapatillas Carmesí, Tirita en la Mejilla, Vestido de Noche Carmesí y Chaqueta de Cuero. Se ajustan a las 8 estructuras.",
   "Nueva mascota: Bufandín, el Gato Viajero (+6% de velocidad y +4% de crítico).",
   "PvP equilibrado a nivel máximo: todas las clases pueden hacerse frente. En duelo las curas y escudos rinden menos, y cada clase tiene un ajuste de daño solo para PvP.",
   "Las invocaciones del Invocador ahora también atacan al rival en un duelo."
  ],
  "en": [
   "New boutique in every town, with a purple roof: Valentina, the designer, sells the new collection.",
   "New clothes: Midnight Knit Sweater (grid collar, crimson stripe, pink cuffs), Baggy Brown Trousers, Crimson Sneakers, Cheek Bandage, Crimson Evening Dress and Leather Jacket. They fit all 8 builds.",
   "New pet: Scarfy, the Wandering Cat (+6% speed and +4% crit).",
   "PvP balanced at max level: every class can stand up to the others. In duels heals and shields are weaker, and each class has a PvP-only damage adjustment.",
   "Summoner spirits now also attack your opponent in a duel."
  ]
 },
 {
  "b": 27,
  "v": "4.6",
  "d": "2026-11-13",
  "es": [
   "Multas: todos los guardias cobran, también el Guardia Rolf en Albor y el Capitán Darius en Arxar, y cualquiera acepta las multas de cualquier pueblo (así se pagan las de Yarakai y Puerto Brasa).",
   "Nuevo panel «Multas y antecedentes» al hablar con un guardia: lo que debes en cada pueblo, pagar una o todas.",
   "Si eres Criminal en un pueblo sin multa registrada, puedes pagar para limpiar tu nombre.",
   "Si no debes nada, el guardia te lo dice.",
   "El Colgante de Promesa ya no pide nivel de Joyería."
  ],
  "en": [
   "Fines: every guard collects them, including Guard Rolf in Albor and Captain Darius in Arxar, and any guard accepts fines from any town (so Yarakai and Puerto Brasa fines can be paid).",
   "New \"Fines and record\" panel when talking to a guard: what you owe in each town, pay one or all.",
   "If you are a Criminal in a town with no recorded fine, you can pay to clear your name.",
   "If you owe nothing, the guard tells you.",
   "The Promise Pendant no longer needs a Jewelry level."
  ]
 },
 {
  "b": 26,
  "v": "4.5",
  "d": "2026-11-13",
  "es": [
   "Ajuste automático: cascos, sombreros, coronas, orejas y cuernos se adaptan solos a la cabeza de cada estructura; los sombreros muy altos se encogen para no salirse.",
   "Las prendas nuevas que se añadan al juego se colocarán solas en las 8 estructuras.",
   "Arreglo: el casco del guerrero tapaba un poco el ojo derecho.",
   "Arreglo: las capuchas del asesino y el invocador tapaban el borde del ojo en la estructura Robusto.",
   "Los sombreros de los NPCs también se ajustan a su cabeza."
  ],
  "en": [
   "Automatic fit: helmets, hats, crowns, ears and horns adapt to the head of every build; very tall hats shrink so they stay on screen.",
   "New gear added to the game will fit all 8 builds on its own.",
   "Fix: the warrior helmet slightly covered the right eye.",
   "Fix: assassin and summoner hoods covered the edge of the eye on the Sturdy build.",
   "NPC hats also fit their heads."
  ]
 },
 {
  "b": 25,
  "v": "4.4",
  "d": "2026-11-13",
  "es": [
   "3 estructuras nuevas de cuerpo y cabeza por sexo, además de la clásica: Héroe, Atlético y Robusto; Esbelta, Curvas y Menuda. Se eligen en «Estructura» al crear el personaje o en la peluquería.",
   "La estructura Héroe tiene los ojos de la referencia: ceja del color del pelo, ojo 2×2 con brillo y boca pequeña.",
   "Ropa, armaduras, cosméticos, pelo y armas se ajustan a cada estructura en las cuatro direcciones.",
   "Los NPCs y los enemigos humanos tienen estructuras variadas.",
   "Los demás jugadores ven tu estructura por WiFi local y por internet.",
   "Arreglo: las gafas de sol se ponían sobre la frente; ahora tapan los ojos."
  ],
  "en": [
   "3 new body and head builds per gender besides the classic one: Hero, Athletic and Sturdy; Slender, Curvy and Petite. Pick them under \"Build\" when creating your character or at the stylist.",
   "The Hero build has the reference eyes: brows in the hair colour, 2×2 eyes with a highlight and a small mouth.",
   "Clothes, armor, cosmetics, hair and weapons fit every build in all four directions.",
   "NPCs and human enemies have varied builds.",
   "Other players see your build over local WiFi and online.",
   "Fix: sunglasses sat on the forehead; they now cover the eyes."
  ]
 },
 {
  "b": 24,
  "v": "4.3",
  "d": "2026-11-13",
  "es": [
   "Actualizador interno: el juego busca versiones nuevas en GitHub, te avisa y se reinicia con el contenido nuevo sin reinstalar el APK.",
   "Botón «Buscar actualización» en el título y en Ajustes › Actualizaciones.",
   "Sección de Novedades con los cambios de cada versión; se abre sola la primera vez tras actualizar.",
   "Si una versión descargada falla al arrancar, el juego vuelve solo a la versión instalada."
  ],
  "en": [
   "Built-in updater: the game checks GitHub for new versions, lets you know and restarts with the new content without reinstalling the APK.",
   "\"Check for updates\" button on the title screen and in Settings › Updates.",
   "What's New section with the changes of every version; it opens by itself the first time after an update.",
   "If a downloaded version fails to start, the game goes back to the installed version on its own."
  ]
 },
 {
  "b": 23,
  "v": "4.2",
  "d": "2026-11-12",
  "es": [
   "Nuevo estilo chibi para todos los personajes y NPCs: cabeza más alta, ojos 2×3 con brillo, boca pequeña y rubor.",
   "Pelo con más volumen, ondas y mechones claros.",
   "Cintura marcada en los personajes femeninos."
  ],
  "en": [
   "New chibi style for every character and NPC: higher head, 2×3 eyes with highlights, small mouth and blush.",
   "Hair with more volume, waves and light strands.",
   "Defined waist on female characters."
  ]
 },
 {
  "b": 22,
  "v": "4.1",
  "d": "2026-11-12",
  "es": [
   "Detalle HD suavizado: sin cuadrículas blancas en la ropa.",
   "Tu pareja te atiende en su tienda aunque seas Criminal en ese pueblo."
  ],
  "en": [
   "Softer HD detail: no more white grids on clothes.",
   "Your partner serves you in their shop even if you are a Criminal in that town."
  ]
 },
 {
  "b": 21,
  "v": "4.0",
  "d": "2026-11-12",
  "es": [
   "Gráficos HD: el juego se dibuja al doble y la ropa, armaduras y NPCs tienen detalle fino (se puede desactivar en Ajustes).",
   "Cara más alta en todos los personajes.",
   "Trajes Dama Esmeralda, Danzarina del Ocaso y Rey del Cielo Blanco en las tiendas de cosméticos."
  ],
  "en": [
   "HD graphics: the game is drawn at double resolution and clothes, armor and NPCs get fine detail (can be turned off in Settings).",
   "Higher face on every character.",
   "Emerald Lady, Dusk Dancer and White Sky King outfits in the cosmetics shops."
  ]
 },
 {
  "b": 20,
  "v": "3.9",
  "d": "2026-11-11",
  "es": [
   "Mapa con iconos y leyenda de tiendas y servicios, y flechas para ver los 6 mundos.",
   "Accesorios ajustados a su límite y accesorios de clase del cielo.",
   "Set cosmético del Heraldo Nocturno.",
   "Espadas nuevas de las hojas 4 y 5."
  ],
  "en": [
   "Map with icons and a legend for shops and services, plus arrows to see all 6 worlds.",
   "Accessories capped to their limit and sky class accessories.",
   "Night Herald cosmetic set.",
   "New swords from sheets 4 and 5."
  ]
 },
 {
  "b": 0,
  "v": "3.8",
  "d": "",
  "es": [
   "Libro del Vínculo con lore, pistas y rumores; Nihil, el Ente Oscuro.",
   "Bloqueo y contraataque perfecto, jefes que aprenden, runas del mago, armas malditas y armas que hablan.",
   "Asedio de la Luna de Sangre, pueblos que crecen con donaciones y festivales con minijuegos.",
   "Islas del Cielo: nivel 250, aeronave, grifo, alas, tiers 19–21 y evolución de clase."
  ],
  "en": [
   "Book of the Bond with lore, clues and rumors; Nihil, the Dark Entity.",
   "Block and perfect counter, bosses that learn, mage runes, cursed weapons and talking weapons.",
   "Blood Moon siege, towns that grow with donations and festivals with minigames.",
   "Sky Islands: level 250, airship, griffin, wings, tiers 19–21 and class evolution."
  ]
 },
 {
  "b": 0,
  "v": "3.7",
  "d": "",
  "es": [
   "Construcción libre: mesa de trabajo, paredes, suelos, puertas, ventanas, vallas y muebles, sincronizada en multijugador.",
   "Casa nueva con jardín, cuartos y planta alta.",
   "3 cuevas de nivel 150–178, maestros de oficio y Crónicas del Vínculo."
  ],
  "en": [
   "Free building: workbench, walls, floors, doors, windows, fences and furniture, synced in multiplayer.",
   "New home with a garden, rooms and an upper floor.",
   "3 caves for levels 150–178, job masters and the Chronicles of the Bond."
  ]
 },
 {
  "b": 0,
  "v": "3.6",
  "d": "",
  "es": [
   "Sprites de armas Estelares, Primordiales y Divinas.",
   "Logo nuevo, interfaz dorada con atardecer y fuente pixel.",
   "Juego completo en inglés."
  ],
  "en": [
   "Stellar, Primordial and Divine weapon sprites.",
   "New logo, golden sunset interface and pixel font.",
   "Full English translation."
  ]
 },
 {
  "b": 0,
  "v": "3.5",
  "d": "",
  "es": [
   "Sprites de armas de tier 7–15, espadas con estilo y legendarias.",
   "Vista animada del ataque en la enciclopedia."
  ],
  "en": [
   "Weapon sprites for tiers 7–15, styled swords and legendaries.",
   "Animated attack preview in the encyclopedia."
  ]
 },
 {
  "b": 0,
  "v": "3.4",
  "d": "",
  "es": [
   "Armas de tier 1–6 con sprites propios.",
   "Llevar a tu pareja en brazos, hijos con vida y mascota en casa."
  ],
  "en": [
   "Tier 1–6 weapons with their own sprites.",
   "Carry your partner, kids with HP and a pet at home."
  ]
 },
 {
  "b": 0,
  "v": "3.3",
  "d": "",
  "es": [
   "Clase Pez, Aldara, peluquería y Ascensión al nivel 190.",
   "Inventario de 200, gestos y grupos de 6 con monstruos sincronizados."
  ],
  "en": [
   "Fish class, Aldara, barber and Ascension at level 190.",
   "200-slot inventory, emotes and parties of 6 with synced monsters."
  ]
 },
 {
  "b": 0,
  "v": "3.2",
  "d": "",
  "es": [
   "Online por internet: salas privadas con código y 5 mundos públicos."
  ],
  "en": [
   "Internet online: private rooms with a code and 5 public worlds."
  ]
 }
]
/*CL_END*/;

const UPD = { base: UPD_BASE_DEF, latest: null, busy: false, auto: false, newsShown: false, err: '' };
try { const m = /[?&]upd=([^&#]+)/.exec(location.search); if (m) UPD.base = decodeURIComponent(m[1]); } catch (e) { }
if (window.__TB_UPDBASE) UPD.base = window.__TB_UPDBASE;
// APK instalado: dentro de una versión descargada lo indica la página del APK
const APK_BUILD = window.__TB_OTA ? (window.__TB_APK || 0) : GAME_BUILD;
function updEnabled() { return location.protocol === 'file:' || !!window.__TB_OTA || UPD.base !== UPD_BASE_DEF; }
function updMeta() { try { return JSON.parse(localStorage.getItem('thebound.ota') || 'null'); } catch (e) { return null; } }
function updSetMeta(m) { try { if (m) localStorage.setItem('thebound.ota', JSON.stringify(m)); else localStorage.removeItem('thebound.ota'); } catch (e) { } }
function updIdb() {
  return new Promise((ok, no) => { const r = indexedDB.open('thebound-upd', 1); r.onupgradeneeded = () => r.result.createObjectStore('b'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
}
async function updIdbDo(mode, fn) { const db = await updIdb(); return new Promise((ok, no) => { const t = db.transaction('b', mode); const st = t.objectStore('b'); let res; const rq = fn(st); if (rq) rq.onsuccess = () => res = rq.result; t.oncomplete = () => { db.close(); ok(res); }; t.onerror = t.onabort = () => { db.close(); no(t.error); }; }); }
const updIdbGet = k => updIdbDo('readonly', st => st.get(k));
const updIdbPut = (k, v) => updIdbDo('readwrite', st => st.put(v, k));
async function updClear() { const m = updMeta(); updSetMeta(m && m.bad ? { bad: m.bad } : null); try { await updIdbDo('readwrite', st => { st.delete('cur'); return st.delete(IDBKeyRange.bound('pk:', 'pk;')); }); } catch (e) { } }

// ---- 8.26: juego en paquetes ----
// La página que se descarga ya no lleva dentro las hojas de los enemigos: van en archivos aparte (update/*.pak) que solo
// se bajan si cambian. tools/dev/release.py rellena UPD_PACKS en esa página y cambia cada hoja por '@<número de paquete>'.
// En el APK, en Play y en las pruebas la lista está vacía y todo va dentro, como siempre.
// Archivo .pak: 'TBPK', largo del índice (4 bytes), índice JSON {id: [inicio, largo]} y los datos seguidos. En IndexedDB
// cada dibujo es un registro ('pk:<sha>/<id>') y se lee uno a uno, sin tener el paquete entero en memoria.
// Quien llega desde una versión sin paquetes los baja en segundo plano al abrir (pkEnsure); mientras, sale la miniatura.
const UPD_PACKS = [];
const pkSay = (a, b) => { try { toast(L2(a, b), 'info'); } catch (e) { } };
const PK = { ok: {}, mem: {}, wait: 0, tm: 0, told: 0 };
const pkKey = h => 'pk:' + h.slice(0, 16);
const pkHas = async h => !!PK.mem[h] || !!(await updIdbGet(pkKey(h)));
function pkOpen(buf) {
  if (String.fromCharCode(buf[0], buf[1], buf[2], buf[3]) !== 'TBPK') throw new Error('bad');
  const n = new DataView(buf.buffer, buf.byteOffset).getUint32(4, true), ix = JSON.parse(new TextDecoder().decode(buf.subarray(8, 8 + n))), out = {};
  for (const id in ix) { const [o, l] = ix[id]; out[id] = buf.slice(8 + n + o, 8 + n + o + l); if (out[id].length !== l) throw new Error('size'); } return out;
}
async function pkFetch(p, prog) {
  const buf = await updFetchBytes(UPD.base + p.f, p.n, prog || (() => { }));
  if (window.crypto && crypto.subtle && await updSha(buf) !== p.h) throw new Error('sha');
  const D = pkOpen(buf), k = pkKey(p.h);
  try { await updIdbDo('readwrite', st => { for (const id in D) st.put(D[id], k + '/' + id); return st.put(1, k); }); } catch (e) { PK.mem[p.h] = D; }   // sin sitio en el teléfono: al menos en esta sesión
}
// bytes de un dibujo; null = el paquete aún no ha llegado
async function pkRead(i, id) { const p = UPD_PACKS[i]; if (!p || !PK.ok[i]) return null; const v = PK.mem[p.h] ? PK.mem[p.h][id] : await updIdbGet(pkKey(p.h) + '/' + id); if (!v) throw new Error('falta ' + id); return v; }
// 8.91: imagen suelta que va en un paquete (im.pk = '@<paquete>:<número>', la pone release.py): se carga en cuanto el paquete llega
async function pkImg(im, n = 0) { let u = null; const q = im.pk.slice(1).split(':'); try { u = await pkRead(+q[0], q[1]); } catch (e) { } if (u) { const d = URL.createObjectURL(new Blob([u], { type: 'image/webp' })), fin = () => URL.revokeObjectURL(d); im.addEventListener('load', fin, { once: true }); im.src = d; } else if (n < 400) setTimeout(() => pkImg(im, n + 1), 1500); }
const pkFalta = src => typeof src === 'string' && src[0] === '@' && !PK.ok[src.slice(1).split(':')[0]];   // 8.53: su paquete aún no ha llegado
async function pkEnsure() {
  if (PK.run || !UPD_PACKS.length) return; PK.run = 1; clearTimeout(PK.tm); let bad = 0;
  for (let i = 0; i < UPD_PACKS.length; i++) { if (PK.ok[i]) continue; const p = UPD_PACKS[i];
    try { if (!await pkHas(p.h)) { if (!PK.told) { PK.told = 1; pkSay('Bajando los dibujos de los enemigos (solo esta vez)…', 'Downloading the enemy art (just this once)…'); } await pkFetch(p); } PK.ok[i] = 1; } catch (e) { bad = 1; } }
  PK.run = 0;
  if (bad) { PK.wait = Math.min(300, (PK.wait || 10) * 2); PK.tm = setTimeout(pkEnsure, PK.wait * 1000); return; }
  const keep = UPD_PACKS.map(p => pkKey(p.h)); if (PK.told) { PK.told = 0; pkSay('Dibujos de los enemigos listos.', 'Enemy art ready.'); }
  try { const ks = await updIdbDo('readonly', st => st.getAllKeys(IDBKeyRange.bound('pk:', 'pk;'))), old = ks.filter(k => !keep.includes(String(k).split('/')[0])); if (old.length && !UPD.busy) await updIdbDo('readwrite', st => { for (const k of old) st.delete(k); }); } catch (e) { }
}
if (UPD_PACKS.length) { setTimeout(pkEnsure, 300); addEventListener('online', () => { PK.wait = 0; pkEnsure(); }); }

// ---- arranque: si hay una versión descargada más nueva que el APK, se ejecuta esa ----
function tbStart(go) {
  if (window.__TB_OTA) { go(); return; }
  const m = updMeta();
  if (!m || !m.b) { go(); return; }
  if (m.b <= GAME_BUILD) { updClear(); go(); return; }            // el APK ya trae esta versión o una más nueva
  if (m.b === m.bad) { go(); return; }
  if ((m.fails || 0) >= 2) { m.bad = m.b; updSetMeta(m); go(); setTimeout(() => updFailNote(m.v), 4000); return; }
  updIdbGet('cur').then(rec => {
    if (!rec || rec.build !== m.b || typeof rec.html !== 'string') { updClear(); go(); return; }
    m.fails = (m.fails || 0) + 1; updSetMeta(m); updMount(rec, m, go);
  }, () => go());
}
function updMount(rec, m, go) {
  const f = document.createElement('iframe'); let ok = false;
  f.id = 'otaFrame'; f.setAttribute('allow', 'autoplay; fullscreen; clipboard-write');
  f.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;margin:0;padding:0;z-index:2147483647;background:#0b0807;display:block';
  const inj = '<script>window.__TB_OTA=' + (rec.build | 0) + ';window.__TB_APK=' + GAME_BUILD + (UPD.base !== UPD_BASE_DEF ? ';window.__TB_UPDBASE=' + JSON.stringify(UPD.base).replace(/</g, '\\u003c') : '') + ';<\/script>';
  f.srcdoc = /<head>/i.test(rec.html) ? rec.html.replace(/<head>/i, '<head>' + inj) : inj + rec.html;
  window.__tbOtaOk = () => { ok = true; const mm = updMeta(); if (mm && mm.b === rec.build) { mm.fails = 0; updSetMeta(mm); } };
  window.onAndroidBack = () => { try { const w = f.contentWindow; if (w && w.onAndroidBack) w.onAndroidBack(); } catch (e) { } };
  const ld = document.getElementById('loading'); if (ld) ld.hidden = true;
  document.body.appendChild(f);
  setTimeout(() => {   // la versión descargada no arrancó: se vuelve a la del APK en esta misma sesión
    if (ok) return; const mm = updMeta() || m; mm.bad = rec.build; mm.fails = 0; updSetMeta(mm);
    f.remove(); window.onAndroidBack = null; if (ld) ld.hidden = false; go(); setTimeout(() => updFailNote(rec.ver), 4000);
  }, 60000);
}
function updFailNote(v) { try { toast(L2(`La versión ${v} descargada no arrancó: se usa la versión instalada.`, `The downloaded version ${v} failed to start: using the installed version.`), 'info'); } catch (e) { } }
function updBootOk() { if (!window.__TB_OTA) return; try { if (window.parent && window.parent !== window && window.parent.__tbOtaOk) window.parent.__tbOtaOk(); } catch (e) { } }

// ---- buscar y descargar ----
function updValid(j) {
  if (!j || typeof j !== 'object') return null;
  const b = j.build | 0, size = +j.size;
  // 6.56: el límite era 40 MB y el juego ya pesaba 39,6 MB; ahora 150 MB
  if (!(b > 0) || typeof j.ver !== 'string' || j.ver.length > 12 || !/^[\w.-]{1,64}$/.test(j.file || '') || !(size > 1000 && size < 150e6) || !/^[0-9a-f]{64}$/.test(j.sha256 || '')) return null;
  const notes = a => Array.isArray(a) ? a.filter(s => typeof s === 'string').slice(0, 20).map(s => s.slice(0, 700)) : [];
  const n = j.notes || {};
  return { build: b, ver: j.ver, date: typeof j.date === 'string' ? j.date.slice(0, 10) : '', file: j.file, size, sha256: j.sha256, minApk: j.minApk | 0, apk: typeof j.apk === 'string' && /^https:\/\/github\.com\//.test(j.apk) ? j.apk : UPD_APK_PAGE, es: notes(n.es), en: notes(n.en),
    // 6.56: copia comprimida (gzip) opcional: ~40 % menos de descarga
    gz: /^[\w.-]{1,64}$/.test(j.gz || '') && +j.gzSize > 1000 && +j.gzSize < size && /^[0-9a-f]{64}$/.test(j.gzSha256 || '') ? j.gz : '', gzSize: +j.gzSize || 0, gzSha256: j.gzSha256 || '',
    packs: (Array.isArray(j.packs) ? j.packs : []).filter(p => p && /^[\w-]{1,48}\.pak$/.test(p.f || '') && +p.n > 100 && +p.n < 100e6 && /^[0-9a-f]{64}$/.test(p.h || '')).slice(0, 40).map(p => ({ f: p.f, n: +p.n, h: p.h })), need: 0 };
}
async function updCheck() {
  if (!updEnabled()) throw new Error('noapp');
  const r = await fetch(UPD.base + 'version.json?t=' + Date.now(), { cache: 'no-store' });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const j = updValid(await r.json()); if (!j) throw new Error('bad');
  for (const p of j.packs) try { if (!await pkHas(p.h)) j.need += p.n; } catch (e) { }   // solo cuentan los paquetes que faltan
  UPD.latest = j; return j;
}
const updNewer = j => !!(j && j.build > GAME_BUILD);
const updNeedsApk = j => !!(j && j.minApk > APK_BUILD);
const updGzOk = j => !!(j && j.gz && typeof DecompressionStream === 'function' && typeof Response === 'function');
async function updSha(buf) { return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', buf)), x => x.toString(16).padStart(2, '0')).join(''); }
async function updFetchBytes(url, size, prog) {
  const r = await fetch(url, { cache: 'no-store' });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  let buf;
  if (r.body && r.body.getReader) {
    const rd = r.body.getReader(), parts = []; let got = 0;
    for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; if (got > size) throw new Error('size'); prog(got / size); }
    buf = new Uint8Array(got); let o = 0; for (const p of parts) { buf.set(p, o); o += p.length; }
  } else buf = new Uint8Array(await r.arrayBuffer());
  if (buf.length !== size) throw new Error('size');
  return buf;
}
async function updDownload(j, prog0) {
  let buf = null; const pg = updGzOk(j) ? j.gzSize : j.size, all = pg + j.need, prog = q => prog0(q * pg / all);
  // 6.56: primero la copia comprimida (si el teléfono sabe descomprimir); si algo falla, la normal de siempre
  if (updGzOk(j)) {
    try {
      const z = await updFetchBytes(UPD.base + j.gz + '?b=' + j.build, j.gzSize, prog);
      if (window.crypto && crypto.subtle && await updSha(z) !== j.gzSha256) throw new Error('sha');
      const out = new Uint8Array(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
      if (out.length !== j.size) throw new Error('size');
      buf = out;
    } catch (e) { buf = null; }
  }
  if (!buf) buf = await updFetchBytes(UPD.base + j.file + '?b=' + j.build, j.size, prog);
  if (window.crypto && crypto.subtle) {
    if (await updSha(buf) !== j.sha256) throw new Error('sha');
  }
  const html = new TextDecoder().decode(buf);
  const mb = /GAME_BUILD\s*=\s*(\d+)/.exec(html);
  if (!mb || +mb[1] !== j.build) throw new Error('build');
  // paquetes que faltan: si alguno falla no se pierde la actualización, el juego nuevo lo vuelve a pedir al abrir
  let done = pg; for (const p of j.packs) try { if (await pkHas(p.h)) continue; await pkFetch(p, q => prog0((done + q * p.n) / all)); done += p.n; } catch (e) { }
  await updIdbPut('cur', { build: j.build, ver: j.ver, html });
  const m = updMeta() || {}; updSetMeta({ b: j.build, v: j.ver, fails: 0, bad: m.bad && m.bad !== j.build ? m.bad : 0 });
}
function updRestart() {
  try { if (G.P && !G.P.ghost) saveGame(true); } catch (e) { }
  setTimeout(() => { try { (window.top || window).location.reload(); } catch (e) { location.reload(); } }, 400);
}
function updErrText(e) {
  const m = (e && e.message) || '';
  if (m === 'noapp') return L2('Las actualizaciones automáticas funcionan en la app de Android.', 'Automatic updates work in the Android app.');
  if (m === 'HTTP 404') return L2('No se encontró la información de versiones en GitHub.', 'Version info not found on GitHub.');
  if (m === 'sha' || m === 'size' || m === 'build' || m === 'bad') return L2('La descarga llegó dañada. Inténtalo otra vez.', 'The download arrived damaged. Try again.');
  return L2('No se pudo conectar. Revisa tu internet.', 'Could not connect. Check your internet.');
}
const updFmtMB = n => (n / 1048576).toFixed(1).replace('.', LANG_EN ? '.' : ',') + ' MB';

// ---- interfaz: título, ajustes, aviso y novedades ----
(function () {
  const st = document.createElement('style');
  st.textContent = '#tupd{position:absolute;top:calc(.6em + env(safe-area-inset-top,0px));left:max(.8em,env(safe-area-inset-left,0px));display:flex;flex-direction:column;align-items:flex-start;gap:.35em;z-index:2}'
    + '#tupd .row{display:flex;gap:.4em}#tupd .btn{font-size:.85em}#tUpdMsg{font-size:.8em;color:rgba(241,231,211,.8);text-shadow:0 1px 0 #000;max-width:20em;text-align:left}'
    + '#tUpdMsg.new{color:#ffe08a;cursor:pointer;animation:updGlow 1.4s ease-in-out infinite}@keyframes updGlow{50%{text-shadow:0 0 8px #ffb030,0 1px 0 #000}}'
    + '.modal.updmodal,.modal.newsmodal{z-index:60}.updm,.newsm{max-width:34em;width:100%;text-align:left}.updm h2,.newsm h2{margin:.1em 0 .4em;text-align:center}.newsm .nlist{max-height:min(60vh,26em);overflow:auto;padding-right:.4em}'
    + '.newsm .nv{margin:.5em 0 .2em;color:var(--gold-hi)}.newsm .nv small{color:var(--muted);font-weight:400;margin-left:.5em}.newsm .nv.cur::after{content:"\\25C6";color:#7fd07f;margin-left:.4em;font-size:.8em}'
    + '.updm ul,.newsm ul{margin:.2em 0 .4em;padding-left:1.2em}.updm li,.newsm li{margin:.15em 0}.updm .row,.newsm .row{display:flex;gap:.5em;justify-content:center;flex-wrap:wrap;margin-top:.6em}'
    + '.updbar{height:.7em;border:2px solid var(--gold);border-radius:.4em;background:#140c08;overflow:hidden;margin:.5em 0}.updbar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#d9a030,#ffe08a)}'
    + '.updlink{display:block;font-size:.8em;overflow-wrap:anywhere;user-select:all;-webkit-user-select:all;background:#140c08;padding:.3em .5em;border-radius:.3em;margin:.3em 0}';
  document.head.appendChild(st);
})();
function updNotes(e) { return (LANG_EN ? e.en : e.es) || e.es || []; }
function openNews() {
  const L = UPD.latest, li = a => `<ul>${a.map(s => `<li>${esc(s)}</li>`).join('')}</ul>`;
  let html = '';
  if (updNewer(L)) html += `<h3 class="nv">${L2('Disponible', 'Available')}: ${esc(L.ver)}<small>${esc(L.date)}</small></h3>${li(updNotes(L))}`;
  for (const e of CHANGELOG) html += `<h3 class="nv ${e.v === GAME_VER ? 'cur' : ''}">${esc(e.v)}${e.v === GAME_VER ? ' · ' + L2('instalada', 'installed') : ''}<small>${esc(e.d)}</small></h3>${li(updNotes(e))}`;
  openModal(`<div class="newsm"><h2>${L2('Novedades', "What's New")}</h2><div class="nlist">${html}</div><div class="row">${updNewer(L) ? `<button class="btn gold" id="nwUpd">${L2('Actualizar a la', 'Update to')} ${esc(L.ver)}</button>` : ''}<button class="btn" id="nwOk">${L2('Cerrar', 'Close')}</button></div></div>`, 'newsmodal');
  $('#nwOk').onclick = () => closeModal();
  const u = $('#nwUpd'); if (u) u.onclick = () => openUpdate(L);
}
function openUpdate(j) {
  if (!j) return;
  if (updNeedsApk(j)) {
    openModal(`<div class="updm"><h2>${L2('Nueva versión', 'New version')} ${esc(j.ver)}</h2><p>${L2('Esta versión necesita instalar el APK nuevo (cambió la parte de Android). Descárgalo desde el navegador e instálalo encima: tu partida se conserva porque usa la misma firma.', 'This version needs the new APK (the Android part changed). Download it in your browser and install it over the old one: your save is kept because it uses the same signature.')}</p><span class="updlink">${esc(j.apk)}</span><p class="hint" id="updMsg"></p><div class="row"><button class="btn gold" id="updCopy">${L2('Copiar enlace', 'Copy link')}</button><button class="btn" id="updLater">${L2('Cerrar', 'Close')}</button></div></div>`, 'updmodal');
    $('#updLater').onclick = () => closeModal();
    $('#updCopy').onclick = () => { try { navigator.clipboard.writeText(j.apk).then(() => $('#updMsg').textContent = L2('Enlace copiado.', 'Link copied.'), () => $('#updMsg').textContent = L2('Mantén pulsado el enlace para copiarlo.', 'Long-press the link to copy it.')); } catch (e) { $('#updMsg').textContent = L2('Mantén pulsado el enlace para copiarlo.', 'Long-press the link to copy it.'); } };
    return;
  }
  openModal(`<div class="updm"><h2>¡${L2('Nueva versión', 'New version')} ${esc(j.ver)}!</h2><p class="hint" style="text-align:center">${L2('Tienes la', 'You have')} ${esc(GAME_VER)} · ${L2('Descarga', 'Download')}: ${updFmtMB((updGzOk(j) ? j.gzSize : j.size) + j.need)}</p><ul>${updNotes(j).map(s => `<li>${esc(s)}</li>`).join('')}</ul><div class="updbar" id="updBar" hidden><i></i></div><p class="hint" id="updMsg">${L2('Tu partida se guarda antes de reiniciar.', 'Your game is saved before restarting.')}</p><div class="row"><button class="btn gold" id="updGo">${L2('Actualizar ahora', 'Update now')}</button><button class="btn" id="updLater">${L2('Más tarde', 'Later')}</button></div></div>`, 'updmodal');
  $('#updLater').onclick = () => { if (!UPD.busy) closeModal(); };
  $('#updGo').onclick = async () => {
    if (UPD.busy) return; UPD.busy = true; $('#updGo').disabled = true; $('#updLater').disabled = true;
    const bar = $('#updBar'); bar.hidden = false; const msg = $('#updMsg'); msg.textContent = L2('Descargando…', 'Downloading…');
    try {
      await updDownload(j, p => { bar.firstChild.style.width = Math.round(Math.min(1, p) * 100) + '%'; });
      bar.firstChild.style.width = '100%'; msg.textContent = L2('¡Listo! Reiniciando con la versión nueva…', 'Done! Restarting with the new version…');
      try { localStorage.setItem('thebound.seen', String(GAME_BUILD)); } catch (e) { }
      updRestart();
    } catch (e) { UPD.busy = false; msg.textContent = updErrText(e); $('#updGo').disabled = false; $('#updLater').disabled = false; $('#updGo').textContent = L2('Reintentar', 'Retry'); }
  };
}
function updTitleMsg(t, isNew) { const el = $('#tUpdMsg'); if (!el) return; el.textContent = t; el.classList.toggle('new', !!isNew); el.onclick = isNew ? () => openUpdate(UPD.latest) : null; }
async function updRun(manual, quiet) {
  if (UPD.busy) return; const out = s => { if (!quiet) updTitleMsg(s); const o = $('#oUpdMsg'); if (o) o.textContent = s; };
  if (manual) out(L2('Buscando…', 'Checking…'));
  try {
    const j = await updCheck();
    if (updNewer(j)) {
      const t = L2(`¡Nueva versión ${j.ver} disponible! Toca para actualizar.`, `New version ${j.ver} available! Tap to update.`);
      updTitleMsg(t, true); const o = $('#oUpdMsg'); if (o) o.textContent = t;
      if (manual || (titleMode && $('#modal').hidden)) openUpdate(j);
      else if (!titleMode) toast(L2(`Nueva versión ${j.ver} disponible: Ajustes › Actualizaciones`, `New version ${j.ver} available: Settings › Updates`), 'info');
    } else out(L2('Tienes la última versión', 'You have the latest version') + ` (${GAME_VER}).`);
  } catch (e) { if (manual) out(updErrText(e)); else if (!quiet) updTitleMsg(''); }
}
function updTitleUi() {
  const T = $('#title'); if (!T || $('#tupd')) return;
  T.insertAdjacentHTML('beforeend', `<div id="tupd"><div class="row"><button class="btn sm" id="tNews">${L2('Novedades', "What's New")}</button>${updEnabled() ? `<button class="btn sm" id="tChk">${L2('Buscar actualización', 'Check for updates')}</button>` : ''}</div><small id="tUpdMsg"></small></div>`);
  $('#tNews').onclick = () => { audioUnlock(); openNews(); };
  const c = $('#tChk'); if (c) c.onclick = () => { audioUnlock(); updRun(true); };
}
function updHasSaves() { try { for (let i = 0; i < NSLOTS; i++) if (loadLocal(i)) return true; } catch (e) { } return false; }
{ const _st = showTitle; showTitle = function (...a) {
  const r = _st(...a); updBootOk(); updTitleUi();
  if (!UPD.newsShown) { UPD.newsShown = true; let seen = 0; try { seen = +localStorage.getItem('thebound.seen') || 0; } catch (e) { }
    if (seen < GAME_BUILD) { try { localStorage.setItem('thebound.seen', String(GAME_BUILD)); } catch (e) { } if (seen > 0 || updHasSaves()) setTimeout(() => { if (titleMode && $('#modal').hidden) openNews(); }, 600); } }
  if (!UPD.auto && updEnabled()) { UPD.auto = true; setTimeout(() => updRun(false), 2500); setInterval(() => { if (!UPD.busy && !updNewer(UPD.latest)) updRun(false, true); }, 30 * 60000); }
  return r; }; }
{ const _sg = startGame; startGame = function (...a) { updBootOk(); return _sg(...a); }; }
{ const _ro = renderOpts; renderOpts = function (B) { _ro(B);
  const h = [...B.querySelectorAll('h3')].find(x => /En línea|Online/.test(x.textContent)); if (!h || $('#oUpd')) return;
  const L = UPD.latest, nw = updNewer(L);
  h.insertAdjacentHTML('beforebegin', `<h3 id="oUpd">${L2('Actualizaciones', 'Updates')}</h3><p class="hint">${L2('Versión', 'Version')} ${esc(GAME_VER)}${window.__TB_OTA ? ' · ' + L2('descargada', 'downloaded') + ` (APK ${APK_BUILD})` : ''}</p><div class="row">${updEnabled() ? `<button class="btn ${nw ? 'gold' : ''}" id="oChk">${nw ? L2('Actualizar a la', 'Update to') + ' ' + esc(L.ver) : L2('Buscar actualización', 'Check for updates')}</button>` : ''}<button class="btn" id="oNews">${L2('Novedades', "What's New")}</button>${window.__TB_OTA ? `<button class="btn" id="oRb">${L2('Volver a la versión del APK', 'Back to the APK version')}</button>` : ''}</div><p class="hint" id="oUpdMsg">${updEnabled() ? '' : L2('Las actualizaciones automáticas funcionan en la app de Android.', 'Automatic updates work in the Android app.')}</p>`);
  $('#oNews').onclick = () => openNews();
  const c = $('#oChk'); if (c) c.onclick = () => nw ? openUpdate(L) : updRun(true, true);
  const rb = $('#oRb'); if (rb) { let k = 0; rb.onclick = async () => { if (!k++) { rb.textContent = L2('Toca otra vez para confirmar', 'Tap again to confirm'); return; } const m = updMeta(); await updClear(); updSetMeta({ bad: m && m.b }); updRestart(); }; }
}; }
