// Citas de romance ilustradas del APK original. Las ilustraciones se cargan por cita.
const DATE_SWIM = 'c_bikini_lia', DATE_SWIM_BOTTOM = 'c_bikini_lia_bottom';
const DATE_BLACK = P5(['#18151e', '#292433', '#3a3448', '#5a5166', '#766d83']);
cosm(DATE_SWIM, L2('Bikini de Lía', 'Lía’s Bikini'), 'body',
  () => ({ k: 'swim', bik: 1, m: DATE_BLACK, s: DATE_BLACK, halter: GOLD[3] }),
  { src: L2('Completa la cita con Lía en Puerto Coral', 'Finish Lía’s date at Coral Port') });
cosm(DATE_SWIM_BOTTOM, L2('Bikini de Lía · Parte inferior', 'Lía’s Bikini · Bottoms'), 'legs',
  () => ({ k: 'shorts', bik: 1, m: DATE_BLACK, s: DATE_BLACK }),
  { src: L2('Completa la cita con Lía en Puerto Coral', 'Finish Lía’s date at Coral Port') });

const ROM_DATES = {
  lia: {
    name: () => L2('Cita en Puerto Coral', 'Date at Coral Port'),
    place: () => L2('Puerto Coral', 'Coral Port'),
    scenes: () => [
      ['shore', 'liaGreeting', L2('¡Aquí estás! Hoy cerré la tienda un poco antes. Ven, encontré un sitio donde solo se escuchan las olas.', 'There you are! I closed the shop a little early today. Come on, I found a spot where all you can hear is the waves.')],
      ['shore', 'liaOffer', L2('Te ofrezco mi mano. ¿Vamos por donde rompe la espuma?', 'Here, take my hand. Shall we walk where the foam breaks?'), L2('Tomar su mano', 'Take her hand')],
      ['hands', null, L2('Así está bien. La próxima vez que estés lejos, acuérdate de esta orilla. Yo me voy a acordar de ti.', 'This is nice. The next time you’re far away, remember this shore. I’ll be thinking of you.')],
      ['sunset', 'liaOffer', L2('Mira cómo se esconde el sol detrás del muelle. ¿Nos quedamos hasta que se apague el último reflejo?', 'Look how the sun slips behind the pier. Shall we stay until the last reflection fades?')],
      ['sunset', 'liaGreeting', L2('Me gustó venir contigo. Te guardé un traje de baño igual al mío. Pruébatelo cuando quieras volver a la playa.', 'I loved coming here with you. I saved you a swimsuit like mine. Try it on whenever you feel like coming back to the beach.')]
    ],
    rewards: [DATE_SWIM, DATE_SWIM_BOTTOM]
  },
  nora: {
    name: () => L2('Una mesa para dos', 'A Table for Two'),
    place: () => L2('Posada de Albor', 'Albor Inn'),
    scenes: () => [
      ['noraInn', null, L2('Dejé esta mesa junto a la ventana para ti. Con la lluvia así, me gusta escuchar el techo de la posada.', 'I saved this table by the window for you. When it rains like this, I love listening to it on the inn roof.')],
      ['noraInn', null, L2('Prueba el pastel de manzana. Hice dos versiones, y esta tiene la canela que siempre me pides.', 'Try the apple cake. I made two versions, and this one has the cinnamon you always ask for.')],
      ['noraInn', null, L2('Si se acaba el pastel, quédate igual. Hoy estoy de ganas de escuchar cómo te fue.', 'Stay even when the cake is gone. I’d like to hear about your day.')]
    ]
  },
  ar_maile: {
    name: () => L2('La ola que esperamos', 'The Wave We Waited For'),
    place: () => L2('Puerto Esmeralda', 'Emerald Port'),
    scenes: () => [
      ['emerald', 'maileSurf', L2('Hoy traje una sola tabla. Siéntate conmigo un rato y fíjate en cómo se mueve el agua antes de cada ola.', 'I brought just one board today. Sit with me a while and watch how the water moves before each wave.')],
      ['emerald', 'maileSurf', L2('¿Viste esa línea al fondo? Esa sí tenía fuerza. Lo bueno de esperar contigo es que ni siquiera me apura alcanzarla.', 'See that line out there? That one had some strength. The nice thing about waiting with you is I don’t even feel like rushing after it.')],
      ['emerald', null, L2('Guardemos esa ola para otro día. Si vuelves mañana, esta vez sí traigo dos tablas.', 'Let’s save that wave for another day. If you come back tomorrow, I’ll bring two boards this time.')]
    ]
  },
  hugo: {
    name: () => L2('La última luz de la fragua', 'The Last Light of the Forge'),
    place: () => L2('Herrería de Puerto Coral', 'Coral Port Forge'),
    scenes: () => [
      ['workshop', 'hugoIdle', L2('Ya apagué la fragua. Acércate, quiero enseñarte algo que llevo haciendo a ratos.', 'I’ve put out the forge. Come closer, I want to show you what I’ve been working on in my spare time.')],
      ['workshop', 'hugoLantern', L2('Este farol queda torcido si lo miras por debajo. Cuando lo enciendes, en cambio, la luz sale pareja. ¿Quieres encenderlo conmigo?', 'This lantern looks crooked underneath. But when you light it, the glow comes out even. Want to light it with me?')],
      ['workshop', 'hugoLantern', L2('Eso era lo que quería ver. Quédate un rato conmigo. Mañana volverá el ruido del martillo.', 'That’s what I wanted to see. Stay with me a while. The hammer will be loud again tomorrow.')]
    ]
  }
};

function romDateReady(npc, relation) {
  return dialogIsPartner(npc) || (relation.t >= 400 && relation.a >= 300);
}

function registerRomDate(id, date) {
  const ready = date.ready || romDateReady;
  ROM_DATE_OPTIONS[id] = (npc, relation) => {
    const available = ready(npc, relation);
    const need = date.need?.() || L2('Confianza 4 y cariño 3', 'Trust 4 and affection 3');
    return {
      label: esc(date.name()) + (available ? '' : ' <small>· ' + esc(need) + '</small>'),
      icon: ['heart', '#ef92aa'],
      cls: available ? 'romo' : 'locked',
      fn: () => {
        if (ready(npc, rel(id))) (date.play || romDatePlay)(npc, date);
        else typeText(L2('Me gustaría conocerte un poco más antes. ', 'I’d like us to know each other a little better first. ') + need);
      }
    };
  };
}

for (const [id, date] of Object.entries(ROM_DATES)) registerRomDate(id, date);

const DATE_IMAGES = new Map();
function romDateImage(key, source = ROM_DATE_ART[key]) {
  if (!DATE_IMAGES.has(key)) {
    const art = new Image();
    art.src = source;
    DATE_IMAGES.set(key, art);
  }
  return DATE_IMAGES.get(key);
}

function romDateBackdrop(x, w, h, bg) {
  x.fillStyle = '#211923';
  x.fillRect(0, 0, w, h);
  if (bg.naturalWidth) {
    const scale = Math.max(w / bg.naturalWidth, h / bg.naturalHeight);
    const bw = bg.naturalWidth * scale, bh = bg.naturalHeight * scale;
    x.drawImage(bg, (w - bw) * .5, (h - bh) * .5, bw, bh);
  }
}

function romDatePaint(x, w, h, t, bg, actor) {
  romDateBackdrop(x, w, h, bg);
  if (actor?.naturalWidth) {
    const bottom = h - Math.min(h * .37, 150);
    const scale = Math.min((bottom - 12) / actor.naturalHeight, w * .88 / actor.naturalWidth);
    const aw = actor.naturalWidth * scale, ah = actor.naturalHeight * scale;
    const ax = Math.round((w - aw) * .5), ay = Math.round(bottom - ah);
    if (aw > 0 && ah > 0) {
      x.fillStyle = 'rgba(45,27,33,.26)';
      x.beginPath();
      x.ellipse(w / 2, bottom - 2, aw * .31, Math.max(2, aw * .045), 0, 0, Math.PI * 2);
      x.fill();
      x.drawImage(actor, ax, ay, aw, ah);
    }
  }
  if (t < .32) {
    x.fillStyle = 'rgba(21,13,24,' + ((1 - t / .32) * .56) + ')';
    x.fillRect(0, 0, w, h);
  }
  return bg.complete && (!actor || actor.complete);
}

function romDatePlay(npc, date) {
  const player = G.P;
  const title = npc.def.n + ' · ' + date.place();
  const scenes = date.scenes().map(([back, pose, txt, next]) => {
    const bg = romDateImage(back), actor = pose ? romDateImage(pose) : null;
    return { title, txt, next, paint: (x, w, h, t) => romDatePaint(x, w, h, t, bg, actor) };
  });
  closeDialog();
  cinePlay(scenes, completed => {
    if (completed && G.P === player && !player.dead) {
      for (const id of date.rewards || []) giveCosmetic(id);
    }
  }, true);
}
