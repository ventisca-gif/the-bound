// Continuidad de la campaña y rutas a sus mapas.
const STORY_QUESTS = Object.values(QUESTS).filter(Q => Q.main).sort((a, b) => a.lv - b.lv);

function nextStoryQuest(P) {
  if (STORY_QUESTS.some(Q => P.quests.active[Q.id])) return null;
  return STORY_QUESTS.find(Q => !P.quests.done[Q.id]) || null;
}

function storyWorldNpc(id) {
  const def = G.world?.npcDefs?.find(n => n.id === id);
  return def ? [def.x, def.y] : npcWorldPos(id);
}

function storyNpcPoint(id) {
  if (id === 'reina_nerea') return { m: 'nerea', loc: [32, 8] };
  if (id === 'capitan_galeon') {
    const [x, y] = G.maps.archipielago?.port || [75, 60];
    return { m: 'archipielago', loc: [x + 2, y + 2] };
  }
  const sky = {
    serafina: [SKY_ISLES[0].c, -2, -4],
    forjador_alado: [SKY_ISLES[0].c, 4, -3],
    tejedora_ultima: [SKY_ISLES[3].c, 0, 3],
  }[id];
  if (sky) return { m: 'cielo', loc: [sky[0][0] + sky[1], sky[0][1] + sky[2]] };
  if (id === 'piloto') return { m: 'cielo', loc: [SKY_PORT[0], SKY_PORT[1] - 1] };
  if (id === 'bruno' || id === 'rey' || id === 'ilsa') {
    const here = G.ents.find(n => n.id === id && n.type === 'npc' && n.map === G.map?.id);
    if (here) return { m: curMapId(), loc: [here.x / 16, here.y / 16] };
  }
  const loc = storyWorldNpc(id);
  return loc ? { m: 'world', loc } : null;
}

function storyWorldRegion() {
  const P = G.P;
  return G.map?.isWorld ? regionAt(P.x / 16, P.y / 16)?.k : null;
}

function storyTravelNpc(land) {
  const here = storyWorldRegion();
  if ((land === 'brasa' && here === 'volcan') || (land === 'nhar' && here === 'nhar')) return null;
  if (land === 'sahrim' && G.P.x / 16 >= SAHRIM_DOCK[0] && here) return null;
  if (here === 'nhar') return 'marina_nhar';
  if (here === 'volcan') return 'capitana';
  if (here && G.P.x / 16 >= SAHRIM_DOCK[0]) return 'navegante';
  return 'marina';
}

function storyNpcRoute(id) {
  const point = storyNpcPoint(id);
  if (!point) return { point: null, access: '' };
  let access = '', stop = null;
  if (point.m !== curMapId() || point.m === 'world') {
    if (point.m === 'nerea') {
      access = curMapId() === 'submarino'
        ? L2('Entra por la Puerta de Nerea, en el Bosque de Algas.', 'Enter through the Gate of Nerea in the Kelp Forest.')
        : L2('Nivel 140 y botella de oxígeno. Baja con Mahina en Isla Brasa y entra por la Puerta de Nerea, en el Bosque de Algas.', 'Level 140 and an oxygen tank. Dive with Mahina on Ember Island and enter through the Gate of Nerea in the Kelp Forest.');
    } else if (point.m === 'archipielago') {
      access = L2('Nivel 160. Toma el galeón con Marina en Puerto Coral o con Iolani en Isla Brasa.', 'Level 160. Take the galleon with Marina in Coral Port or Iolani on Ember Island.');
    } else if (point.m === 'cielo') {
      const unlocked = G.P.skyMount || G.P.quests.done.q34;
      access = unlocked
        ? L2('Habla con Celestina en Puerto Coral y elige volar a Celestia.', 'Talk to Celestina in Coral Port and choose to fly to Celestia.')
        : L2('Para entrar necesitas nivel 200 y completar La Escalera Rota y La Aeronave con Mira y Celestina.', 'To enter, reach level 200 and complete The Broken Stairway and The Airship with Mira and Celestina.');
      if (!unlocked) stop = G.P.quests.done.q33 ? 'ingeniera' : 'mira';
    } else if (id === 'marina_nhar') {
      stop = storyTravelNpc('nhar');
      if (stop) access = L2('Habla con Marina en Puerto Coral y elige zarpar a Nhar. Necesitas completar Rumbo a Nhar.', 'Talk to Marina in Coral Port and choose to sail to Nhar. Complete Course to Nhar first.');
    } else if (id === 'capitana' || id === 'instructora') {
      stop = storyTravelNpc('brasa');
      if (stop) access = L2('Nivel 140 y 300 de oro. Toma el yate con Marina en Puerto Coral para llegar a Isla Brasa.', 'Level 140 and 300 gold. Take Marina’s yacht from Coral Port to Ember Island.');
    } else if (id === 'sabio' || id === 'chaman') {
      stop = storyTravelNpc('sahrim');
      if (stop) access = L2('Toma el barco a Sahrim con Marina en Puerto Coral a partir del nivel 95.', 'Take Marina’s ship from Coral Port to Sahrim from level 95.');
    }
  }
  if (point.m === 'world' && !stop && curMapId() === 'world') {
    const here = storyWorldRegion(), there = regionAt(...point.loc)?.k;
    if (here === 'nhar' && there !== 'nhar') stop = 'marina_nhar';
    else if (here === 'volcan' && there !== 'volcan') stop = 'capitana';
    else if (here && G.P.x / 16 >= SAHRIM_DOCK[0] && point.loc[0] < SAHRIM_DOCK[0]) stop = 'navegante';
    if (stop) access = L2('Primero vuelve a Puerto Coral con ', 'First return to Coral Port with ') + NPCS[stop].n + '.';
  } else if (point.m === 'world' && !access) {
    const labels = {
      nerea: L2('Sal de Nerea y sube por la cuerda de la boya para volver a Isla Brasa.', 'Leave Nerea and use the buoy rope to return to Ember Island.'),
      submarino: L2('Sube por la cuerda de la boya para volver a Isla Brasa.', 'Use the buoy rope to return to Ember Island.'),
      archipielago: L2('Habla con Barbanegra en el puerto para volver al continente.', 'Talk to Blackbeard at the harbor to return to the mainland.'),
      cielo: L2('Habla con el piloto en el embarcadero de Celestia para volver a tierra firme.', 'Talk to the pilot at Celestia’s dock to return to solid ground.'),
    };
    access = labels[curMapId()] || access;
  }
  const target = stop ? storyNpcPoint(stop) : point;
  return { point: target && { ...target, t: NPCS[stop || id].n }, access };
}

// Puntos de paso de la misma flecha que usa el atlas. La posición final se conserva al cambiar de mapa.
function storyMapWaypoint(wp) {
  const current = curMapId(), target = wp.m, M = G.map;
  if (!['world', 'nerea', 'submarino', 'cielo', 'archipielago', 'tumba'].includes(target)) return null;
  if (current === 'world' && target !== 'world') {
    if (target === 'nerea' || target === 'submarino') return storyWorldNpc(storyTravelNpc('brasa') || 'instructora');
    const here = storyWorldRegion();
    if (here === 'nhar') return storyWorldNpc('marina_nhar');
    if (here === 'volcan') return storyWorldNpc('capitana');
    if (here && G.P.x / 16 >= SAHRIM_DOCK[0]) return storyWorldNpc('navegante');
    if (target === 'archipielago' || target === 'tumba') return storyWorldNpc('marina');
    if (target === 'cielo') return storyWorldNpc('ingeniera');
  }
  if (current === 'nerea') return [31, M.h - 3];
  if (current === 'submarino') return target === 'nerea' ? M.nereaGate : SUB.entry;
  if (current === 'cielo') return storyNpcPoint('piloto').loc;
  if (current === 'tumba') return [20, M.h - 2];
  if (current === 'archipielago') {
    if (target !== 'tumba') return storyNpcPoint('capitan_galeon').loc;
    const gate = M.objs.find(o => o.tombGate);
    return gate ? [gate.tx, gate.ty] : null;
  }
  if (target === 'world' || target === 'nerea' || target === 'cielo' || target === 'archipielago' || target === 'tumba') {
    const exit = M?.exit;
    if (exit?.x >= 0 && exit.y >= 0) return [exit.x, exit.y];
  }
  return null;
}

function storyQuestPlace(Q) {
  switch (Q.giver) {
    case 'bruno': return L2('Herrería de Albor', 'Albor Smithy');
    case 'rey': return L2('Castillo de Arxar', 'Arxar Castle');
    case 'ilsa': return L2('Torre de Magos de Arxar', 'Arxar’s Mage Tower');
    case 'marina': return L2('Puerto Coral', 'Coral Port');
    case 'marina_nhar': return L2('Isla de Nhar', 'Isle of Nhar');
    case 'sabio': return L2('Oasis de Sahrim', 'Sahrim Oasis');
    case 'chaman': return 'Yarakai';
    case 'capitana': return L2('Isla Brasa', 'Ember Island');
    case 'reina_nerea': return 'Nerea';
    case 'capitan_galeon': return L2('Puerto del Archipiélago', 'Archipelago Harbor');
    case 'arqueologa': return 'Arxar';
    case 'ingeniera': return L2('Puerto Coral', 'Coral Port');
    case 'serafina':
    case 'forjador_alado': return SKY_ISLES[0].n;
    case 'tejedora_ultima': return SKY_ISLES[3].n;
    default: return npcPlace(Q.giver).replace(/^\s*(en|in)\s+/, '');
  }
}

function storyContinueHTML(P) {
  if (STORY_QUESTS.some(Q => P.quests.active[Q.id])) return '';
  const Q = nextStoryQuest(P);
  if (!Q) return `<p class="hint">${L2('Completaste la campaña principal. En el Libro del Vínculo puedes releerla y descubrir sus epílogos.', 'You completed the main campaign. Revisit it and discover its epilogues in the Book of the Bond.')}</p>`;
  const route = storyNpcRoute(Q.giver), place = storyQuestPlace(Q);
  const requirements = [];
  if (P.lv < Q.lv) requirements.push(L2('Necesitas nivel ', 'Required level: ') + Q.lv + L2(' (actual: ', ' (current: ') + P.lv + ')');
  if (Q.pre && !P.quests.done[Q.pre]) requirements.push(L2('Antes completa ', 'First complete ') + QUESTS[Q.pre].n);
  if (route.access) requirements.push(route.access);
  const canGuide = route.point && wpRoute({ x: route.point.loc[0], y: route.point.loc[1], m: route.point.m });
  return `<section class="gd qcontinue"><b>${L2('Siguiente misión de historia', 'Next story quest')}</b>
    <p><strong>${esc(Q.n)}</strong> · ${esc(NPCS[Q.giver].n)}${place ? ' · ' + esc(place) : ''}</p>
    ${requirements.map(text => `<p class="hint">${esc(text)}</p>`).join('')}
    ${canGuide ? `<button class="btn gold" id="qcontinue">➜ ${L2('Activar flecha dorada', 'Activate golden arrow')}</button>` : `<p class="hint">${L2('Vuelve a la salida de tu mapa para retomar la ruta.', 'Go back to your map’s exit to pick up the route.')}</p>`}
  </section>`;
}

function storyGuideRequirement(Q) {
  const P = G.P, id = Q.id;
  switch (id) {
    case 'q24': return storyNpcRoute('reina_nerea').access || L2('La reina está en el palacio de Nerea.', 'The queen is in the palace of Nerea.');
    case 'q25': return L2('Sal de Nerea por la puerta del sur y derrota criaturas del Fondo Marino.', 'Leave Nerea through the southern gate and defeat creatures on the seabed.');
    case 'q26': return L2('El Kraken está en el Abismo Azul. La botella profesional reduce el efecto de la presión.', 'The Kraken is in the Blue Abyss. A professional tank reduces the effect of the pressure.');
    case 'q27': return storyNpcRoute('capitan_galeon').access || '';
    case 'q31': return P.arch?.tomb
      ? L2('Entra en la Tumba Olvidada por la Isla de las Ruinas, en el Archipiélago.', 'Enter the Forgotten Tomb on the Island of the Ruins in the Archipelago.')
      : L2('Lleva cuatro trozos del mapa a la Doctora Selma en Arxar y resuelve las runas. Encuentras trozos excavando o en la Isla de las Ruinas.', 'Take four map pieces to Doctor Selma in Arxar and solve the runes. Find the pieces by digging or on the Island of the Ruins.');
    case 'q34':
    case 'q37':
    case 'q42':
    case 'q43': return Q.desc;
    case 'q35': return storyNpcRoute('serafina').access || '';
    case 'q44': return L2('Lys te espera en la Isla del Telar. Nihil está en la Corona del Cielo, tras abrir su templo en la misión anterior.', 'Lys waits on the Isle of the Loom. Nihil is in the Crown of the Sky, after you open its temple in the previous quest.');
    default: return '';
  }
}

const BOND_STORY = [
  [null, L2('El Lienzo y el Vínculo', 'The Canvas and the Bond'), L2(
    'Los Tejedores pintaron el Lienzo casilla a casilla y unieron cada vida al mundo con un hilo de luz: el Vínculo. Ocho mil años atrás usaron ese poder para forjar el Sello que encierra al Desatado. Los siete fragmentos del Sello quedaron bajo el cuidado de siete guardianes. Hoy Mira encuentra a alguien junto al río de Albor con la marca del Vínculo en la mano.',
    'The Weavers painted the Canvas square by square and tied each life to the world with a thread of light: the Bond. Eight thousand years ago they used that power to forge the Seal that imprisons the Unbound. Seven guardians came to hold its seven shards. Today, Mira finds someone by the river in Albor with the mark of the Bond on their hand.')],
  ['q14', L2('Albor, Arxar y el Desatado', 'Albor, Arxar and the Unbound'), L2(
    'Mira te prepara y el rey Aldric te encarga recuperar los fragmentos. El poder del Sello ha torcido al Rey Slime, al Ent Anciano, a Gruk, a Morgana, al rey de Vael, al Gólem de Escarcha y a Ignaroth. Con los siete fragmentos vuelves a cerrar la prisión de Nhar y te conviertes en guardián del Vínculo.',
    'Mira prepares you, and King Aldric asks you to recover the shards. The Seal’s power has twisted the Slime King, the Elder Ent, Gruk, Morgana, the King of Vael, the Frost Golem and Ignaroth. With all seven shards, you close the prison at Nhar again and become a guardian of the Bond.')],
  ['q21', L2('Sahrim y el Eclipse', 'Sahrim and the Eclipse'), L2(
    'Una sombra escapó del Desatado antes de que se cerrara su prisión. Se hizo llamar Señor del Eclipse. Con Omar y Oruk sigues la corrupción por el desierto, Yarakai y el Valle Cristalino. La victoria devuelve el sol a Sahrim, pero la marca de tu mano sigue ardiendo.',
    'A shadow escaped from the Unbound before his prison closed. It called itself the Eclipse Lord. With Omar and Oruk you follow the corruption through the desert, Yarakai and the Crystal Valley. Your victory returns sunlight to Sahrim, but the mark on your hand still burns.')],
  ['q32', L2('Isla Brasa, Nerea y la Tumba Olvidada', 'Ember Island, Nerea and the Forgotten Tomb'), L2(
    'Volcanus despierta y una perla de su cráter te lleva a Nerea. El Kraken fue el rey de la ciudad hundida. Su mapa señala las islas donde quedaron rastros de los fragmentos. En la Tumba Olvidada descubres que el Faraón quiso robar el don de volver a levantarse. Las runas de su tumba le dan a Mira la clave para abrir las páginas selladas de su libro.',
    'Volcanus awakens, and a pearl from his crater leads you to Nerea. The Kraken was the sunken city’s king. His map points to islands where the shards left a trace. In the Forgotten Tomb, you learn that the Pharaoh wanted to steal the power to rise again. The runes in his tomb give Mira the key to the sealed pages of her book.')],
  ['q43', L2('Celestia y la Guerra del Hilo', 'Celestia and the War of the Thread'), L2(
    'La aeronave de Celestina te lleva a las cinco islas de los Tejedores. Allí conoces a Serafina y a Lys. Aurel, uno de los antiguos Tejedores, creyó que quien lo miraba desde el otro lado del cristal podía decidir por él. Nihil alimentó esa duda. Cuando Aurel cortó su hilo se convirtió en el Desatado. Tú llevas el hilo vacío que dejó el último Tejedor para alguien del otro lado.',
    'Celestina’s airship takes you to the Weavers’ five islands, where you meet Serafina and Lys. Aurel, one of the ancient Weavers, came to believe that whoever watched him from beyond the glass could choose for him. Nihil fed that doubt. Aurel cut his thread and became the Unbound. You carry the empty thread the last Weaver left for someone from beyond the glass.')],
  ['q45', L2('Nihil y el regreso a Albor', 'Nihil and the Return to Albor'), L2(
    'Nihil recuerda el Lienzo antes de los colores, cuando nada podía cambiarlo. Desde que los Tejedores pintaron el mundo, teme quedar a merced de quienes pueden seguir cambiándolo. Para él, una mirada desde el otro lado significa que alguien sostiene un hilo que se le escapa. Asciende al Gran Telar para deshacer el mundo. Tu hilo lo sostiene el jugador. Gracias a ese vínculo devuelves a Nihil al sueño, y Mira te confía la siguiente página de la historia.',
    'Nihil remembers the Canvas before color, when nothing could change it. Ever since the Weavers painted the world, Nihil has feared being at the mercy of those who can still change it. To Nihil, someone watching from beyond the glass means someone holds a thread it cannot control. It climbs to the Great Loom to unravel the world. The player holds your thread. Through that bond, you return Nihil to sleep, and Mira entrusts you with the next page of the story.')],
  ['au3', L2('El eco de Aurel y los sueños de Nihil', 'Aurel’s Echo and Nihil’s Dreams'), L2(
    'El Telar recuerda al Aurel anterior a la guerra. Su eco comprende que compartir su hilo también lo mantenía vivo. Nihil sigue dormido y sus sueños se filtran por las grietas. Brisa, por su parte, recuerda cómo tejer la antigua Escalera de Nubes con la canción de los Alados.',
    'The Loom remembers Aurel as he was before the war. His echo realizes that sharing his thread also kept him alive. Nihil is still asleep, and its dreams slip through the cracks. Brisa also remembers how to weave the old Cloud Stairway with the song of the Winged.')],
  ['vh8', L2('El Velo Roto y Velmira', 'The Broken Veil and Velmira'), L2(
    'Fenrik y Malvia te conducen a la grieta que abre el Velo Roto. Allí, el Hombre sin Rostro se revela como Velmira, el muchacho que Edrin encontró mil años atrás y que movió el hilo vacío antes que tú. Pasó siglos usando caras ajenas para recordarse. Puedes devolverle su nombre y, más adelante, acompañar su luz hasta la tumba de Edrin.',
    'Fenrik and Malvia guide you to the crack that opens into the Broken Veil. There, the Faceless Man is revealed as Velmira, the boy Edrin found a thousand years ago who moved the empty thread before you. He spent centuries wearing borrowed faces to remember himself. You can give him back his name and later accompany his light to Edrin’s grave.')],
  ['tsp5', L2('Mael y las Tierras sin Pintar', 'Mael and the Unpainted Lands'), L2(
    'Al este de Albor, Mael sigue los trazos de la Ventisca. Allí los sueños de Nihil toman forma en el Lienzo en Blanco, que borra el color. Al vencer sus ecos de criaturas y jefes, el color vuelve al borde. Allí también puedes descubrir a Lienya, la primera obra de la Ventisca, y ayudarla a pintar su mundo.',
    'East of Albor, Mael follows Ventisca’s strokes. Nihil’s dreams take shape there in the Blank Canvas, which erases color. Defeating its echoes of creatures and bosses brings color back to the edge. You can also discover Lienya, Ventisca’s first creation, and help her paint her world.')],
];

let bondStorySpoilers = false;
function bondStoryHTML(P) {
  const done = P.quests.done;
  return `<p class="hint">${L2('La campaña y sus epílogos, en orden. En Crónicas encontrarás los detalles y las pistas que descubriste jugando.', 'The campaign and its epilogues, in order. Chronicles contains the details and clues you discovered while playing.')}</p>
    <button class="btn sm" id="bondStorySpoilers" aria-pressed="${bondStorySpoilers}">${bondStorySpoilers ? L2('Ocultar revelaciones', 'Hide spoilers') : L2('Mostrar capítulos futuros (spoilers)', 'Show future chapters (spoilers)')}</button>
    ${BOND_STORY.map(([id, title, text]) => !id || done[id] || bondStorySpoilers
      ? `<details class="gd"${id ? '' : ' open'}><summary><b>${esc(title)}</b></summary><p class="lorep">${esc(text)}</p></details>`
      : `<p class="cron-l">${L2('Capítulo por descubrir', 'Chapter yet to discover')}</p>`).join('')}`;
}
