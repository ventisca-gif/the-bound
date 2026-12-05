// Directrices de viaje para los personajes con relación. La flecha usa los puntos del motor.
BIT_TABS.push(['vinculos', '♥', L2('Vínculos', 'Bonds')]);
LASTW_IC.vinculos = '♥';

function bitCharacterRoute(id) {
  const P = G.P, M = G.map, map = curMapId(), npc = NPCS[id];
  const target = (loc, m = 'world', t = npc.n) => loc ? { loc, m, t } : null;
  const note = (es, en) => ({ note: L2(es, en) });
  const local = (...ids) => G.ents.find(e => e.type === 'npc' && e.map === M.id && ids.includes(relKey(e.id)) && !e.remove && !e.noTalk && e.v74vis !== 0);
  const point = e => [e.x / 16, e.y / 16];
  const here = local(id);
  if (here) return target(point(here), map);
  const objPoint = o => [o.tx, o.ty];
  const exit = M.exit;
  const toExit = () => exit && exit.x >= 0 && exit.x < M.w && exit.y >= 0 && exit.y < M.h
    ? target([exit.x, exit.y], map, L2('Salida al exterior', 'Exit outside')) : null;
  const route = (loc, m, t) => loc && map !== 'world' && toExit() || target(loc, m, t);

  if (id.startsWith('idol_') || id.startsWith('jp_')) {
    if (id === 'jp_neru' && map === 'jp_live_in') return toExit();
    if (map === 'jp_live_in' && (id.startsWith('jp_') || IDOLS.some(I => 'idol_' + I.k === id))) {
      return note('Vuelve a la zona de saludo después del concierto.', 'Return to the meet-and-greet area after the concert.');
    }
    if (map === 'japon') {
      if (id.startsWith('jp_') || IDOLS.some(I => 'idol_' + I.k === id)) {
        const hall = M.objs.find(o => o.xact === 'jp_in' && o.ik === 'live');
        if (hall) return target(objPoint(hall), map, L2('Sala STELLA☆LINK', 'STELLA☆LINK hall'));
      }
      return note('Busca al personaje en Shibuya.', 'Look for the character in Shibuya.');
    }
    if (map.startsWith('jp_') && toExit()) return toExit();
    if (P.aeTk !== 'jp' && P.lv < AE_LV) return note('El vuelo a Tokio requiere nivel ' + AE_LV + '.', 'The flight to Tokyo requires level ' + AE_LV + '.');
    if (P.aeTk !== 'jp' && P.gold < AE_TICKET) return note('Billete a Tokio: ' + fmt(AE_TICKET) + ' de oro.', 'Tokyo ticket: ' + fmt(AE_TICKET) + ' gold.');
    if (map === 'ae_terminal') {
      const ticket = local('ae_taquilla');
      const gate = M.objs.find(o => o.xact === 'ae_embarcar');
      if (P.aeTk === 'jp' && gate) return target(objPoint(gate), map, L2('Puerta 1', 'Gate 1'));
      if (ticket) return target(point(ticket), map, NPCS.ae_taquilla.n);
    }
    return route([SA.term.door, SA.term.y + SA.term.h + 1], 'world', L2('Aeródromo de Albor', 'Albor Aerodrome'));
  }
  if (id.startsWith('au_') || id === 'cf_kiri') {
    if (!P.skyMount && !P.quests.done.q34) return note('Completa La Aeronave para llegar a las Islas del Cielo.', 'Complete The Airship to reach the Sky Isles.');
    if (map === 'cielo') return note('Busca al personaje en su isla.', 'Look for the character on their island.');
    return route(npcWorldPos('ingeniera'), 'world', NPCS.ingeniera.n);
  }
  if (id === 'ilvaine' || id === 'loba_kaela') {
    if (!P.vrPortal) return note('Despierta el portal del Velo Roto siguiendo sus misiones.', 'Open the Broken Veil portal through its quests.');
    if (id === 'ilvaine' && map === 'velo_roto') return VRP.ilvaine();
    return route(VR_WPOS.portal, 'world', L2('Portal del Velo Roto', 'Broken Veil portal'));
  }
  if (id === 'lienya') {
    if (!P.quests.done.tsp5 && !(P.lny?.st >= 2)) return note('Avanza con Mael y vence al Lienzo en Blanco.', 'Follow Mael’s story and defeat the Blank Canvas.');
    return route(TSP_WPOS.gate, 'world', L2('Puente a las Tierras sin Pintar', 'Bridge to the Unpainted Lands'));
  }
  if (id.startsWith('ar_')) {
    if (P.lv < 160) return note('El galeón al Archipiélago requiere nivel 160.', 'The galleon to the Archipelago requires level 160.');
    if (map === 'archipielago') return note('Busca al personaje en Puerto Esmeralda.', 'Look for the character in Emerald Port.');
    const captain = local('marina', 'capitana');
    if (captain) return target(point(captain), map, L2('Galeón al Archipiélago', 'Galleon to the Archipelago'));
    return route(npcWorldPos('marina'), 'world', L2('Galeón de Puerto Coral', 'Coral Port galleon'));
  }
  if (id === 'orange_nami' && !npcWorldPos(id)) {
    if (M.dawn || M.merryBajo) {
      return P.dawnCrewJoined
        ? note('Habla con Nami en el comedor del Going Merry.', 'Talk to Nami in the Going Merry dining room.')
        : note('Sigue la historia del Mar de Dawn hasta Orange Town.', 'Follow the Dawn Sea story to Orange Town.');
    }
    if (P.lv < 500 && !P.dawnCrewJoined) return note('El viaje al Mar de Dawn requiere nivel 500.', 'The voyage to the Dawn Sea requires level 500.');
    return route(npcWorldPos('marina'), 'world', L2('Marina · Mar de Dawn', 'Marina · Dawn Sea'));
  }

  const door = G.world.doors.find(d => INT_NPC[d.to] === id);
  return route(door ? [door.x, door.y + 1] : npcWorldPos(id));
}

function bitCanGuideCharacter(target) {
  if (!target?.loc || !target.loc.every(Number.isFinite)) return false;
  const [x, y] = target.loc;
  return !!wpRoute({ x, y, m: target.m });
}

BIT_RENDER.vinculos = () => {
  const ids = Object.keys(ROM).filter(id => NPCS[id] && DIALOG_PORTRAITS[id]?.greeting);
  const cards = ids.map(id => {
    const npc = NPCS[id], P = G.P, R = P.rel?.[id] || { t: 0, a: 0 };
    const dest = bitCharacterRoute(id), available = bitCanGuideCharacter(dest);
    const subtitle = [npc.title, ROM_WHERE[id]].filter(Boolean).join(' · ');
    const status = dialogIsPartner({ id }) ? L2('Pareja', 'Partner') : R.t > 0 || R.a > 0 ? L2('Se conocen', 'Acquainted') : L2('Por conocer', 'Yet to meet');
    const hint = dest?.note || (!available ? L2('La flecha se habilita al llegar a una zona con ruta.', 'The arrow becomes available in an area with a route.') : '');
    return `<article class="bcard bv-card"><div class="bv-face" data-bv-face="${id}"></div><div class="bv-info"><b>${esc(npc.n)}</b><small>${esc(subtitle)}</small><small>${status} · ${L2('Confianza', 'Trust')} ${hearts(R.t)}/10 · ${L2('Cariño', 'Affection')} ${hearts(R.a)}/10</small>${hint ? `<small>${esc(hint)}</small>` : `<button class="btn sm gold" data-bv-go="${id}">&#x279C; ${dest.t === npc.n ? L2('Encontrar', 'Find') : esc(dest.t)}</button>`}</div></article>`;
  }).join('');
  return `<h3>${L2('Personajes con vínculos', 'Characters with bonds')} · ${ids.length}</h3><p class="hint">${L2('Conócelos, charla y haz regalos. La flecha dorada indica el camino cuando hay una ruta disponible.', 'Meet them, chat and give gifts. The golden arrow shows the way when a route is available.')}</p><div class="bv-grid">${cards}</div>`;
};

BIT_WIRE.vinculos = () => {
  const panel = $('#mbody');
  panel.querySelectorAll('[data-bv-face]').forEach(slot => {
    const img = new Image();
    img.loading = 'lazy';
    img.decoding = 'async';
    img.alt = '';
    img.src = DIALOG_PORTRAITS[slot.dataset.bvFace].greeting;
    slot.append(img);
  });
  panel.querySelectorAll('[data-bv-go]').forEach(button => {
    button.onclick = () => {
      const dest = bitCharacterRoute(button.dataset.bvGo);
      if (!bitCanGuideCharacter(dest)) { openBitacora('vinculos'); return; }
      setWp(dest);
      closeModal();
    };
  });
};
