// Las coordenadas del atlas son cartográficas. Las rutas y el detalle usan los mapas originales.
const ATLAS_LAYERS = {
  sky: { title: ['Cielo', 'Sky'], y: 0, h: 154, colors: ['#213b55', '#a9cde2'], backdrop: ['#16283e', '#365d79'] },
  land: { title: ['Superficie', 'Surface'], y: 154, h: 292, colors: ['#184365', '#efd3a2'], backdrop: ['#205985', '#123655'] },
  sea: { title: ['Bajo el mar', 'Under the sea'], y: 446, h: 154, colors: ['#0f2d4b', '#87cfec'], backdrop: ['#102e4f', '#081422'] },
  veil: { title: ['Dimensiones', 'Dimensions'], y: 600, h: 154, colors: ['#040407', '#c1b0da'], backdrop: ['#08070d', '#020204'] },
};
const ATLAS_W = 1220, ATLAS_H = 754, ATLAS_WX = { v: ATLAS_W };   // v: ancho de la carta (los mapas de cada edición pueden ampliarlo)
const ATLAS_PLACES = {
  // capa, posición y tamaño en la carta, destino desde el que se accede
  cielo: ['sky', 138, 34, 196, 104, 'world'],
  reino_celeste: ['sky', 385, 34, 181, 104, 'cielo'],
  world: ['land', 45, 194, 500, 232],
  archipielago: ['land', 575, 209, 191, 111, 'world'],
  sin_pintar: ['land', 577, 344, 192, 82, 'world'],
  submarino: ['sea', 228, 475, 245, 110, 'world'],
  nerea: ['sea', 530, 475, 229, 110, 'submarino'],
  espiritual: ['veil', 138, 630, 196, 107, 'world'],
  velo_roto: ['veil', 378, 630, 215, 107, 'world'],
  jardin_sonrisa: ['veil', 630, 630, 155, 107, 'velo_roto'],
};
const ATLAS_ACCESS = {
  archipielago: ['Nivel 160. Viaja en galeón desde Puerto Coral con Marina o desde Isla Brasa con la capitana.', 'Level 160. Take the galleon from Coral Port with Marina or from Isla Brasa with the captain.'],
  submarino: ['Nivel 140 y botella de oxígeno. Habla con Mahina en Isla Brasa y elige bajar al Fondo Marino.', 'Level 140 and an oxygen tank. Talk to Mahina on Isla Brasa and choose to dive to the seabed.'],
  nerea: ['Entra por la Puerta de Nerea en el Fondo Marino. La ciudad tiene bolsas de aire.', 'Enter through the Gate of Nerea on the seabed. The city has pockets of air.'],
  cielo: ['Nivel 200. Completa La Escalera Rota y La Aeronave con Mira y Celestina. La aeronave parte de Puerto Coral. Más adelante puedes reconstruir la Escalera de Nubes desde Albor.', 'Level 200. Complete The Broken Stairway and The Airship with Mira and Celestina. The airship leaves Puerto Coral. Later, you can rebuild the Cloud Stairway from Albor.'],
  velo_roto: ['Nivel 255. Completa las misiones de Fenrik y Malvia y entrega 3 Esencias de Nihil de la Corona del Cielo. Entra por el portal al oeste de Arxar.', 'Level 255. Complete Fenrik and Malvia’s quests and deliver 3 Nihil Essences from the Crown of the Sky. Enter through the portal west of Arxar.'],
  sin_pintar: ['Completa La Luna que sonríe en el Velo Roto. Luego cruza el puente al este de Albor, donde está Mael.', 'Complete The Moon that Smiles in the Broken Veil. Then cross the bridge east of Albor, where Mael waits.'],
};
const ATLAS_LORE = {
  world: ['Albor se alza sobre el antiguo observatorio de los Tejedores. Aquí empieza la historia del Lienzo y del Vínculo.', 'Albor stands over the ancient Weavers’ observatory. The story of the Canvas and the Bond begins here.'],
  cielo: ['Los Tejedores vivían en estas islas. En la Corona del Cielo está el Gran Telar.', 'The Weavers lived on these islands. The Great Loom is in the Crown of the Sky.'],
  reino_celeste: ['Tras la Guerra del Hilo, los Alados que partieron al este ataron sus casas a una nube.', 'After the Thread War, the Winged who left for the east tied their houses to a cloud.'],
  nerea: ['Un antiguo reino bajo las olas, ligado a Vael y a la maldición del Kraken.', 'An ancient kingdom beneath the waves, tied to Vael and the Kraken’s curse.'],
  espiritual: ['El Velo recoge los hilos rotos y guarda recuerdos que el mundo olvida.', 'The Veil gathers broken threads and keeps memories the world forgets.'],
  velo_roto: ['El silencio de Nihil se filtró por una grieta del Velo y allí tomó forma un continente.', 'Nihil’s silence seeped through a crack in the Veil and a continent took shape there.'],
  sin_pintar: ['En el borde del Lienzo, Mael sigue los trazos de la Ventisca mientras el blanco amenaza con borrar el color.', 'At the edge of the Canvas, Mael follows Ventisca’s strokes as the white threatens to erase the colour.'],
};
const ATLAS = { detail: false, id: 'world', zoom: 1, x: ATLAS_W / 2, y: ATLAS_H / 2 };
const ATLAS_NAMES = {};
const ATLAS_IMAGES = new Map();

// Dos texturas pequeñas compartidas por todas las escalas del atlas.
const ATLAS_TEXTURES = new Map();
function atlasTexture(voidLayer) {
  if (ATLAS_TEXTURES.has(voidLayer)) return ATLAS_TEXTURES.get(voidLayer);
  const w = 432, h = 248, canvas = mkCanvas(w, h), ctx = canvas.getContext('2d');
  if (voidLayer) {
    for (let i = 0; i < 36; i++) {
      const x = Math.floor(mapHash(i, 0, 19) * w), y = Math.floor(mapHash(i, 1, 19) * h);
      ctx.fillStyle = i % 9 ? '#262333' : '#554b66';
      ctx.fillRect(x, y, i % 9 ? 1 : 2, 1);
    }
  } else {
    for (let i = 0; i < 110; i++) {
      const x = Math.floor(mapHash(i, 0, 43) * (w - 33)), y = Math.floor(mapHash(i, 1, 43) * (h - 4));
      const len = 4 + Math.floor(mapHash(i, 2, 43) * 17);
      ctx.fillStyle = i % 8 ? '#80c5ee26' : '#9bd8f753';
      ctx.fillRect(x + 2, y, len, 1);
      ctx.fillRect(x + len + 2, y + 1, 2, 1);
      ctx.fillStyle = '#061d3460';
      ctx.fillRect(x + 5, y + 2, len, 1);
      if (i % 8 === 0) ctx.fillRect(x + len + 11, y + 2, 5, 1);
    }
  }
  ATLAS_TEXTURES.set(voidLayer, canvas);
  return canvas;
}

function atlasName(entry) {
  return ATLAS_NAMES[entry.id] ? L2(...ATLAS_NAMES[entry.id]) : entry.n;
}
function atlasAccess(entry) {
  return ATLAS_ACCESS[entry.id] ? L2(...ATLAS_ACCESS[entry.id]) : entry.how;
}
function atlasGateway(id) {
  const npc = (n, m = 'world') => {
    const N = m === 'world' ? G.world.npcDefs.find(e => e.id === n) : G.maps[m]?.npcDefs?.find(e => e.id === n);
    return N ? { loc: [N.x, N.y], t: NPCS[n].n, m } : null;
  };
  const obj = (m, matches, label) => {
    const o = G.maps[m]?.objs?.find(matches);
    return o ? { loc: [o.tx, o.ty], t: label, m } : null;
  };
  const P = G.P;
  switch (id) {
    case 'archipielago':
    case 'dawn': return npc('marina');
    case 'cielo': return npc(P.quests.done.q33 || P.skyMount ? 'ingeniera' : 'mira');
    case 'submarino': return npc('instructora');
    case 'nerea': return curMapId() === 'submarino'
      ? obj('submarino', o => o.nereaGate, L2('Puerta de Nerea', 'Gate of Nerea'))
      : npc('instructora');
    case 'reino_celeste': return curMapId() === 'cielo'
      ? obj('cielo', o => o.f === 'cel_portal', L2('Puerta de Altavela', 'Gate of Altavela'))
      : atlasGateway('cielo');
    case 'espiritual': return obj('world', o => o.veilAltar, L2('Altar del Velo', 'Veil Altar'));
    case 'velo_roto': return P.vrPortal ? VRP.portal() : SEC_WHERE.portal(P);
    case 'jardin_sonrisa': return P.vrPortal ? VRP.puerta() : SEC_WHERE.portal(P);
    case 'sin_pintar':
      return P.quests.done.vr6 && TSP_WPOS.gate
        ? { loc: TSP_WPOS.gate, m: 'world', t: L2('Puente al borde', 'Bridge to the border') }
        : atlasGateway('velo_roto');
    default: return null;
  }
}

function atlasOpenDetail(id) {
  const index = MAPW_LIST.findIndex(e => e.id === id);
  if (index < 0) return;
  MAPW = index;
  MAPF = null;
  ATLAS.detail = true;
  if (ATLAS_PLACES[id]) ATLAS.id = id;
  renderPanel();
}

function atlasRender(B) {
  const places = MAPW_LIST.filter(e => ATLAS_PLACES[e.id]);
  const countries = MAPW_LIST.filter(e => !ATLAS_PLACES[e.id]);
  const chartWidth = places.some(e => ATLAS_PLACES[e.id][1] > 800) ? ATLAS_WX.v : 800;
  const atlasTitle = L2('Tierras del Vínculo', 'Lands of the Bound');
  const options = entries => entries.map(e => `<option value="${e.id}">${esc(atlasName(e))}</option>`).join('');
  B.innerHTML = `<div class="frame atlas">
    <header class="atlas-head"><b>${atlasTitle}</b>
      <div id="atlasLayers" class="atlas-layers">${Object.entries(ATLAS_LAYERS).map(([k, v]) => `<button class="btn sm" style="--atlas-accent:${v.colors[1]}" data-atlas-layer="${k}">${L2(...v.title)}</button>`).join('')}</div>
      <div class="atlas-fields">
        <select id="atlasPlace" aria-label="${L2('Buscar un lugar', 'Find a place')}">${options(places)}</select>
        ${countries.length ? `<select id="atlasCountry" aria-label="${L2('Países', 'Countries')}"><option value="">${L2('Países', 'Countries')}</option>${options(countries)}</select>` : ''}
      </div>
    </header>
    <div class="atlas-stage">
      <canvas id="atlasCanvas" aria-label="${atlasTitle}"></canvas>
      <div class="atlas-tools">
        <button class="marr" data-atlas-zoom="1" aria-label="${L2('Acercar', 'Zoom in')}">+</button>
        <button class="marr" data-atlas-zoom="-1" aria-label="${L2('Alejar', 'Zoom out')}">−</button>
        <button class="marr" data-atlas-zoom="0" aria-label="${L2('Ver atlas completo', 'Fit whole atlas')}">⟲</button>
      </div>
    </div>
    <footer class="atlas-info" id="atlasInfo"></footer>
  </div>`;
  const cvs = B.querySelector('#atlasCanvas'), ctx = cvs.getContext('2d');
  const stage = cvs.parentElement, select = B.querySelector('#atlasPlace'), info = B.querySelector('#atlasInfo');
  const waves = ctx.createPattern(atlasTexture(false), 'repeat');
  const voidDust = ctx.createPattern(atlasTexture(true), 'repeat');
  let scale = 1, scaleX = 1, width = 1, height = 1, frame = 0;

  function selectPlace(entry, focus) {
    ATLAS.id = entry.id;
    select.value = entry.id;
    const [layer, x, y, w, h] = ATLAS_PLACES[entry.id];
    if (focus) { ATLAS.x = x + w / 2; ATLAS.y = y + h / 2; ATLAS.zoom = 2; }
    const style = ATLAS_LAYERS[layer], lore = ATLAS_LORE[entry.id], access = atlasAccess(entry);
    const gateway = atlasGateway(entry.id);
    const canGuide = gateway && wpRoute({ ...gateway, x: gateway.loc[0], y: gateway.loc[1] });
    info.style.setProperty('--atlas-accent', style.colors[1]);
    info.innerHTML = `<div><b>${esc(atlasName(entry))}</b><small>${L2(...style.title)}</small>
      ${access ? `<p>${esc(access)}</p>` : ''}
      ${lore ? `<p class="atlas-lore">${esc(L2(...lore))}</p>` : ''}</div>
      <div class="atlas-actions">${canGuide ? `<button class="btn sm" id="atlasGuide">${L2('Flecha a ', 'Guide to ') + esc(gateway.t)}</button>` : ''}
        <button class="btn sm gold" id="atlasDetail">${L2('Ver zonas y puntos', 'View areas and points')}</button></div>`;
    info.querySelector('#atlasDetail').onclick = () => atlasOpenDetail(entry.id);
    const guide = info.querySelector('#atlasGuide');
    if (guide) guide.onclick = () => { setWp(gateway); closePanel(); };
    schedule();
  }

  function drawLabel(title, x, y, color, font) {
    ctx.font = font;
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#0b1320';
    ctx.strokeText(title, x, y);
    ctx.fillStyle = color;
    ctx.fillText(title, x, y);
  }

  function draw() {
    frame = 0;
    if (!cvs.isConnected) return;
    width = cvs.clientWidth;
    height = cvs.clientHeight;
    if (!width || !height) return;
    const density = Math.min(2, window.devicePixelRatio || 1);
    const pw = Math.round(width * density), ph = Math.round(height * density);
    if (cvs.width !== pw || cvs.height !== ph) { cvs.width = pw; cvs.height = ph; }
    const fit = Math.min(width / (chartWidth + 32), height / (ATLAS_H + 32));
    scale = fit * ATLAS.zoom;
    scaleX = Math.min(width / (chartWidth + 32), fit * 1.38) * ATLAS.zoom;
    const bound = (size, view, value) => view >= size ? size / 2 : clamp(value, view / 2 - 18, size - view / 2 + 18);
    ATLAS.x = bound(chartWidth, width / scaleX, ATLAS.x);
    ATLAS.y = bound(ATLAS_H, height / scale, ATLAS.y);
    ctx.setTransform(density, 0, 0, density, 0, 0);
    const sx = x => width / 2 + (x - ATLAS.x) * scaleX;
    const sy = y => height / 2 + (y - ATLAS.y) * scale;
    const left = sx(0);
    for (const [id, layer] of Object.entries(ATLAS_LAYERS)) {
      const y = sy(layer.y), end = sy(layer.y + layer.h);
      const top = id === 'sky' ? 0 : Math.max(0, y);
      const bottom = id === 'veil' ? height : Math.min(height, end);
      if (bottom <= top) continue;
      const gradient = ctx.createLinearGradient(0, y, 0, end);
      gradient.addColorStop(0, layer.backdrop[0]);
      gradient.addColorStop(1, layer.backdrop[1]);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, top, width, bottom - top);

      const texture = id === 'veil' ? voidDust : id === 'sky' ? null : waves;
      if (texture) {
        const dx = Math.round(left), dy = Math.round(y);
        ctx.save();
        ctx.translate(dx, dy);
        ctx.globalAlpha = id === 'sea' ? .26 : 1;
        ctx.fillStyle = texture;
        ctx.fillRect(-dx, top - dy, width, bottom - top);
        ctx.restore();
      }

      if (id === 'land' || id === 'sea') {
        ctx.fillStyle = id === 'land' ? '#9ed9ee54' : '#76c3ee27';
        ctx.fillRect(0, top, width, 1);
        ctx.fillStyle = '#05172336';
        ctx.fillRect(0, top + 1, width, 3);
      }
      if (y >= 0) {
        ctx.textAlign = 'left';
        drawLabel(L2(...layer.title).toUpperCase(), Math.max(12, left + 12), y + Math.max(12, 20 * scale), layer.colors[1], 'bold 11px "Pixelify Sans", monospace');
      }
    }
    for (const entry of places) {
      const [layer, x, y, w, h, parent] = ATLAS_PLACES[entry.id];
      const p = ATLAS_PLACES[parent];
      if (!p) continue;
      const ax = sx(p[1] + p[3] / 2), ay = sy(p[2] + p[4] / 2);
      const bx = sx(x + w / 2), by = sy(y + h / 2);
      ctx.strokeStyle = ATLAS_LAYERS[layer].colors[1] + '98';
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(ax, by);
      ctx.lineTo(bx, by);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    for (const entry of places) {
      const [layer, x, y, w, h] = ATLAS_PLACES[entry.id], color = ATLAS_LAYERS[layer].colors[1];
      const a = sx(x), b = sy(y), dw = w * scaleX, dh = h * scale;
      if (a > width || a + dw < 0 || b > height || b + dh + 12 < 0) continue;
      const chosen = entry.id === ATLAS.id;
      const art = entry.id === 'world' ? mmBase : ATLAS_IMAGES.get(entry.id);
      ctx.fillStyle = ATLAS_LAYERS[layer].colors[0] + 'e6';
      ctx.fillRect(a, b, dw, dh);
      if (art && (art.complete === undefined || art.naturalWidth)) {
        // Mantener la proporción del terreno y conservar el presupuesto de píxeles al acercar.
        const r = Math.min(dw / art.width, dh / art.height), iw = art.width * r, ih = art.height * r;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(art, a + (dw - iw) / 2, b + (dh - ih) / 2, iw, ih);
      }
      if (layer === 'sea') {
        ctx.fillStyle = '#166e9b4d';
        ctx.fillRect(a, b, dw, dh);
      }
      ctx.strokeStyle = chosen ? '#ffe29a' : color + 'a8';
      ctx.lineWidth = chosen ? 2 : 1;
      ctx.strokeRect(a, b, dw, dh);
      if (G.P.map === entry.id) {
        ctx.fillStyle = '#fff6d9';
        ctx.fillRect(a + 4, b + 4, 5, 5);
      }
      ctx.save();
      ctx.beginPath();
      ctx.rect(a - 5, b, dw + 10, dh);
      ctx.clip();
      ctx.textAlign = 'center';
      const fs = clamp(dw / 10, 9, 16), font = `bold ${fs}px "Pixelify Sans", monospace`;
      ctx.font = font;
      let line = '';
      const lines = [];
      for (const word of atlasName(entry).split(' ')) {
        if (line && ctx.measureText(line + ' ' + word).width > dw - 4) { lines.push(line); line = ''; }
        line += (line ? ' ' : '') + word;
      }
      if (line) lines.push(line);
      lines.forEach((line, i) => drawLabel(line, a + dw / 2, b + dh - 5 - (lines.length - i - 1) * fs, chosen ? '#ffe5ab' : '#f3efe8', font));
      ctx.restore();
    }
  }

  function schedule() { if (!frame) frame = requestAnimationFrame(draw); }
  function placeAt(x, y) {
    const tx = ATLAS.x + (x - width / 2) / scaleX, ty = ATLAS.y + (y - height / 2) / scale;
    return places.find(e => {
      const [, a, b, w, h] = ATLAS_PLACES[e.id];
      return tx >= a && tx <= a + w && ty >= b && ty <= b + h;
    });
  }
  function zoomAt(value, x = width / 2, y = height / 2) {
    const old = ATLAS.zoom, target = placeAt(x, y);
    if (value > old && value >= 4.5 && target) { atlasOpenDetail(target.id); return; }
    ATLAS.zoom = clamp(value, 0.85, 7);
    const ratio = 1 - old / ATLAS.zoom;
    ATLAS.x += (x - width / 2) / scaleX * ratio;
    ATLAS.y += (y - height / 2) / scale * ratio;
    scale *= ATLAS.zoom / old;
    scaleX *= ATLAS.zoom / old;
    if (target && target.id !== ATLAS.id && old !== ATLAS.zoom) selectPlace(target, false);
    schedule();
  }

  const pointers = new Map();
  let moved = false, start = null;
  const point = e => { const r = cvs.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const metric = ([a, b]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.hypot(a[0] - b[0], a[1] - b[1])];
  cvs.onpointerdown = e => {
    if (e.button !== 0) return;
    cvs.setPointerCapture(e.pointerId);
    const p = point(e);
    if (!pointers.size) { start = p; moved = false; }
    pointers.set(e.pointerId, p);
    if (pointers.size > 1) moved = true;
  };
  cvs.onpointermove = e => {
    const prev = pointers.get(e.pointerId);
    if (!prev) return;
    const before = [...pointers.values()], p = point(e);
    pointers.set(e.pointerId, p);
    if (pointers.size === 2) {
      const [x, y, d] = metric([...pointers.values()]), [px, py, pd] = metric(before);
      ATLAS.x -= (x - px) / scaleX;
      ATLAS.y -= (y - py) / scale;
      if (pd > 8) zoomAt(ATLAS.zoom * d / pd, x, y);
    } else if (pointers.size === 1 && (moved || Math.hypot(p[0] - start[0], p[1] - start[1]) > 5)) {
      const last = moved ? prev : start;
      moved = true;
      ATLAS.x -= (p[0] - last[0]) / scaleX;
      ATLAS.y -= (p[1] - last[1]) / scale;
    }
    schedule();
  };
  cvs.onpointercancel = e => { pointers.delete(e.pointerId); moved = true; };
  cvs.onpointerup = e => {
    if (!pointers.delete(e.pointerId) || moved) return;
    const entry = placeAt(...point(e));
    if (entry) selectPlace(entry, false);
  };
  cvs.addEventListener('wheel', e => {
    e.preventDefault();
    zoomAt(ATLAS.zoom * Math.exp(clamp(-e.deltaY * 0.003, -0.6, 0.6)), ...point(e));
  }, { passive: false });
  const reset = () => { ATLAS.zoom = 1; ATLAS.x = chartWidth / 2; ATLAS.y = ATLAS_H / 2; schedule(); };
  stage.querySelectorAll('[data-atlas-zoom]').forEach(b => b.onclick = () => {
    const direction = Number(b.dataset.atlasZoom);
    if (!direction) { reset(); return; }
    if (direction > 0 && (ATLAS.zoom < 2.5 || !placeAt(width / 2, height / 2))) {
      const [, x, y, w, h] = ATLAS_PLACES[ATLAS.id];
      ATLAS.x = x + w / 2;
      ATLAS.y = y + h / 2;
    }
    zoomAt(ATLAS.zoom * (direction > 0 ? 1.48 : 1 / 1.48));
  });
  B.querySelectorAll('[data-atlas-layer]').forEach(b => b.onclick = () => {
    const key = b.dataset.atlasLayer, layer = ATLAS_LAYERS[key];
    const areas = places.map(e => ATLAS_PLACES[e.id]).filter(box => box[0] === key);
    const left = Math.min(...areas.map(box => box[1]));
    const right = Math.max(...areas.map(box => box[1] + box[3]));
    ATLAS.x = (left + right) / 2;
    ATLAS.y = layer.y + layer.h / 2;
    ATLAS.zoom = 2.1;
    schedule();
  });
  select.onchange = () => selectPlace(places.find(e => e.id === select.value), true);
  const country = B.querySelector('#atlasCountry');
  if (country) country.onchange = () => { if (country.value) atlasOpenDetail(country.value); };
  for (const entry of places) {
    const url = typeof ATLAS_ART === 'undefined' ? null : ATLAS_ART[entry.id];
    if (!url) continue;
    if (!ATLAS_IMAGES.has(entry.id)) {
      const art = new Image();
      art.src = url;
      ATLAS_IMAGES.set(entry.id, art);
    }
    const art = ATLAS_IMAGES.get(entry.id);
    if (!art.complete) art.onload = schedule;
  }
  // El alto puede cambiar al envolver las indicaciones o al girar la pantalla.
  const resize = new ResizeObserver(schedule);
  resize.observe(cvs);
  atlasRender.stop?.();
  atlasRender.stop = () => { resize.disconnect(); if (frame) cancelAnimationFrame(frame); };
  selectPlace(places.find(e => e.id === ATLAS.id) || places[0], false);
  draw();
}

hookBefore('openPanel', tab => {
  if (tab !== 'map') return;
  ATLAS.detail = false;
  ATLAS.id = ATLAS_PLACES[G.P?.map] ? G.P.map : 'world';
});
hookBefore('closePanel', () => { atlasRender.stop?.(); });
hookBefore('renderPanel', () => { atlasRender.stop?.(); });
hookAround('renderMap', (next, B) => {
  if (!ATLAS.detail) { atlasRender(B); return; }
  next(B);
  const entry = MAPW_LIST[MAPW];
  const main = B.querySelector('.mapmain');
  if (!entry || !main) return;
  const layer = ATLAS_PLACES[entry.id]?.[0];
  const wrap = main.closest('.mapwrap');
  wrap.classList.add('atlas-detail');
  if (layer) wrap.dataset.atlasLayer = layer;
  main.querySelectorAll('.mworld,.mwgrp,.mwz').forEach(el => el.remove());
  main.insertAdjacentHTML('afterbegin', `<header class="atlas-detail-head">
    <button class="btn sm" id="atlasBack">‹ ${L2('Atlas', 'Atlas')}</button>
    <b>${esc(atlasName(entry))}</b>
    ${layer ? `<small>${L2(...ATLAS_LAYERS[layer].title)}</small>` : ''}
  </header>`);
  main.querySelector('#atlasBack').onclick = () => {
    ATLAS.detail = false;
    ATLAS.zoom = Math.min(ATLAS.zoom, 2);
    QOL_MK = false;
    renderPanel();
  };
  const regs = wrap.querySelector('.mapregs');
  if (regs && atlasAccess(entry)) {
    const heading = regs.querySelector('h3');
    if (heading) heading.textContent = atlasName(entry);
    const old = heading?.nextElementSibling;
    if (old?.classList.contains('hint')) old.textContent = atlasAccess(entry);
  }
});

{
  const styles = document.createElement('style');
  styles.textContent = `
.atlas{box-sizing:border-box;height:100%;min-height:210px;display:flex;flex-direction:column;gap:6px;padding:8px;background:#141621;color:#f2dfbc;overflow:hidden}
.atlas-head,.atlas-fields,.atlas-actions,.atlas-detail-head{display:flex;align-items:center;gap:6px}
.atlas-head{justify-content:space-between;flex-wrap:wrap;min-height:30px}
.atlas-head>b{font-size:1.12em;color:#ffe3a5}
.atlas-fields select{max-width:min(24vw,230px);min-height:28px;padding:1px 4px;background:#211c2a;border:1px solid #68516b;color:#f1dfbf;border-radius:5px;font:inherit;font-size:.85em}
.atlas-stage{position:relative;flex:1 1 0;min-height:100px;overflow:hidden;background:#173a57;border:1px solid #554866;border-radius:6px}
#atlasCanvas{display:block;width:100%;height:100%;touch-action:none;cursor:grab}
#atlasCanvas:active{cursor:grabbing}
.atlas-layers,.atlas-tools{display:flex;gap:4px}
.atlas-layers{flex-wrap:wrap}
.atlas-layers button{background:#151824ec;border-color:var(--atlas-accent);color:var(--atlas-accent);padding:2px 6px;min-height:24px}
.atlas-tools{position:absolute;right:5px;bottom:5px;flex-direction:column}
.atlas-tools button{min-width:34px;height:34px}
.atlas-info{border-left:2px solid var(--atlas-accent);padding:4px 7px;display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:.88em;background:#1f1b28}
.atlas-info b{color:#ffe3a5}
.atlas-info small{color:var(--atlas-accent);margin-left:.55em}
.atlas-info p{margin:3px 0 0;line-height:1.18}
.atlas-lore{color:#c3b7cd}
.atlas-actions{flex:0 0 auto;flex-wrap:wrap;max-width:36%;justify-content:flex-end}
.atlas-detail-head{justify-content:center;flex-wrap:wrap;margin-bottom:4px;padding-right:4px}
.atlas-detail-head small{color:#adcee0}
.atlas-detail[data-atlas-layer="sea"] .mzoom{background:#0d2c45;border:1px solid #4384a6}
.atlas-detail[data-atlas-layer="sea"] #wm{filter:brightness(.91) saturate(.92)}
.atlas-detail[data-atlas-layer="sea"] .mzoom::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(#498ebb44,#1f628d20 30%,#143f754a)}
.atlas-detail[data-atlas-layer="sea"] .mzbtns{z-index:1}
@media(max-width:680px){.atlas-layers{order:3;width:100%}.atlas-fields select{max-width:36vw}.atlas-info{align-items:flex-start}.atlas-actions{max-width:32%}.atlas-lore{display:none}}
`;
  document.head.appendChild(styles);
}
