// Historias de las invitadas, con dos poses de cuerpo entero y final desde la cámara del jugador.
ROM.jp_neru = {
  g: 'f', loves: ['crystal', 'bouquet', 'cake'], likes: ['gem', 'food'], hates: ['bone', 'spore'],
  taste: L2('las flores amarillas, los cristales y los pasteles', 'yellow flowers, crystals, and cakes')
};
ROM_WHERE.jp_neru = L2('Akihabara, junto a STELLA☆LINK', 'Akihabara, near STELLA☆LINK');
STELLA_PARTNER_OUTFITS.jp_neru = ['normal'];
DIALOG_PORTRAITS.jp_neru = {
  greeting: GUEST_DATE_ART.neruGreet, shop: GUEST_DATE_ART.neruGreet, gift: GUEST_DATE_ART.neruGreet,
  happy: GUEST_DATE_ART.neruGreet, shy: GUEST_DATE_ART.neruShy, kiss: GUEST_DATE_ART.neruKiss
};

const GUEST_DATES = {
  jp_miku: {
    name: L2('La canción que faltaba', 'The Missing Song'), place: L2('La azotea de Akihabara', 'The Akihabara Rooftop'), bg: 'roof', art: 'miku',
    lines: [
      L2('¿Oyes los trenes desde aquí? Grabé el ruido de uno saliendo de la estación. Quiero probarlo al principio de la canción.', 'Can you hear the trains from here? I recorded one pulling out of the station. I want to try it at the start of the song.'),
      L2('Toma un auricular. Si la melodía se te queda pegada, tararéamela. Así sabré qué parte funciona.', 'Take one earphone. If the melody sticks, hum it back to me. That way I’ll know which part works.'),
      L2('Acabas de cambiar la última nota. Me gusta más así. La próxima vez que la cante, voy a acordarme de esta azotea.', 'You just changed the last note. I like it better that way. Next time I sing it, I’ll remember this rooftop.'),
      L2('Antes de bajar… ¿puedo darte un beso?', 'Before we head down… may I kiss you?'),
      L2('Esta parte me la guardo para nosotros.', 'This part I’m keeping just for us.')
    ]
  },
  jp_teto: {
    name: L2('La última baguette', 'The Last Baguette'), place: L2('Panadería de Akihabara', 'Akihabara Bakery'), bg: 'bakery', art: 'teto',
    lines: [
      L2('¡Alcancé la última baguette! Te prometo que pensé en compartirla desde el principio. Casi desde el principio.', 'I got the last baguette! I promise I thought about sharing it from the start. Almost from the start.'),
      L2('Te dejo elegir la punta. Nunca hago eso, así que quiero que conste.', 'You can pick which end you want. I never do that, for the record.'),
      L2('Vine por el pan y me estoy quedando porque me haces reír. Ni siquiera se me ocurre qué decir para disimularlo.', 'I came for the bread and I’m staying because you make me laugh. I can’t even think of what to say to hide it.'),
      L2('Tengo otra cosa que compartir contigo. ¿Te puedo besar?', 'I have something else to share with you. Can I kiss you?'),
      L2('Bueno… la próxima baguette también la partimos.', 'Well… let’s split the next baguette too.')
    ]
  },
  jp_ado: {
    name: L2('Una rosa entre bastidores', 'A Rose Backstage'), place: L2('Sala STELLA☆LINK', 'STELLA☆LINK Hall'), bg: 'backstage', art: 'ado',
    lines: [
      L2('Déjame un minuto antes de apagar la luz. Después de un concierto siempre tarda un poco en volver el silencio.', 'Give me a minute before I switch off the light. It always takes a little while for the quiet to come back after a show.'),
      L2('Guardé esta rosa azul. La vi desde el escenario, justo donde estabas. Quiero que te la lleves.', 'I kept this blue rose. I saw it from the stage, right where you were standing. I want you to take it.'),
      L2('Hay cosas que me salen cantando. Esta prefiero decírtela bajito, ahora que estamos a solas.', 'Some things come easily when I sing. I’d rather say this one softly, now that we’re alone.'),
      L2('Si tú también quieres… ¿te doy un beso?', 'If you want to as well… may I kiss you?'),
      L2('Gracias por quedarte después de la última canción.', 'Thank you for staying after the last song.')
    ]
  },
  jp_neru: {
    name: L2('Sin notificaciones', 'No Notifications'), place: L2('Pasarela de Akihabara', 'Akihabara Footbridge'), bg: 'bridge', art: 'neru',
    lines: [
      L2('Un segundo. Voy a dejar el móvil en silencio. Llevaba todo el día mirando la pantalla y ya me cansé.', 'One second. I’m turning my phone to silent. I’ve been staring at the screen all day and I’m over it.'),
      L2('Doblé esta estrella mientras te esperaba. La punta me salió torcida, pero te la puedes quedar.', 'I folded this star while I waited. One point came out crooked, but you can keep it.'),
      L2('¿Sabes qué? Ni siquiera he mirado la hora desde que llegaste. Me gusta que pase eso contigo.', 'You know what? I haven’t checked the time since you got here. I like that this happens with you.'),
      L2('Yo… ¿puedo acercarme y darte un beso?', 'I… can I come a little closer and kiss you?'),
      L2('Mejor guardo el teléfono un rato más.', 'I think I’ll keep my phone away a little longer.')
    ]
  },
  [NAMI_ID]: {
    name: L2('La ruta de vuelta', 'The Way Back'), place: 'Going Merry', bg: 'deck', art: 'nami',
    lines: [
      L2('Ven a cubierta. Encontré una corriente que nos ahorra medio día de viaje. Mira aquí, donde doblé el mapa.', 'Come up on deck. I found a current that cuts half a day off the trip. Look here, where I folded the chart.'),
      L2('Marqué también la cala donde paramos. La próxima vez llevamos mandarinas y dejamos que el viento decida cuándo volvemos.', 'I marked the cove where we stopped, too. Next time we’ll bring tangerines and let the wind decide when we head back.'),
      L2('Siempre calculo a qué hora vamos a llegar. Hoy me da igual si la marea nos retrasa un poco.', 'I always work out when we’ll arrive. Today I don’t mind if the tide makes us a little late.'),
      L2('¿Te puedo besar antes de recoger el mapa?', 'Can I kiss you before I put the chart away?'),
      L2('Ahora sí. Sujeta esa esquina antes de que se la lleve el viento.', 'All right. Hold that corner before the wind takes it.')
    ]
  }
};

function guestDatePaint(x, w, h, t, background, portrait, kiss) {
  romDateBackdrop(x, w, h, background);
  if (portrait.naturalWidth) {
    const height = Math.min(h * .84, w / portrait.naturalWidth * portrait.naturalHeight * .96);
    const width = height / portrait.naturalHeight * portrait.naturalWidth;
    const progress = kiss ? clamp((t - .12) / .95, 0, 1) : 0;
    const zoom = 1 + progress * progress * (3 - 2 * progress) * 1.05;
    const centerX = w * .5, centerY = h * .40;
    x.drawImage(portrait, Math.round(centerX - width * zoom / 2),
      Math.round(centerY - height * zoom * .40), Math.round(width * zoom), Math.round(height * zoom));
    if (kiss && t > .8) {
      const shade = clamp((t - .8) / .52, 0, 1) * .75;
      x.fillStyle = 'rgba(20,15,27,' + shade + ')';
      x.fillRect(0, 0, w, h);
    }
  }
  return background.complete && portrait.complete && (!kiss || t >= 1.32);
}

function guestDatePlay(npc, date) {
  const id = relKey(npc.id), portraits = DIALOG_PORTRAITS[id];
  const title = npc.def.n + ' · ' + date.place;
  const bg = romDateImage('guest:' + date.bg, GUEST_DATE_ART[date.bg]);
  const body = suffix => romDateImage('guest:' + date.art + suffix, GUEST_DATE_ART[date.art + suffix]);
  const portrait = pose => romDateImage('guest:' + id + ':' + pose, portraits[pose] || portraits.greeting);
  const states = [body('Body1'), body('Body2'), portrait('happy'), portrait('shy'), body('Kiss')];
  const scenes = date.lines.map((txt, i) => {
    const image = states[i];
    const sc = { title, txt, paint: (x, w, h, t) => i < 2
      ? romDatePaint(x, w, h, t, bg, image)
      : guestDatePaint(x, w, h, t, bg, image, i === 4) };
    if (i === 3) { sc.confirm = true; sc.next = L2('Dar un beso', 'Share a kiss'); }
    if (i === 4) sc.advanceAt = 1.35;
    return sc;
  });
  closeDialog();
  cinePlay(scenes, null, true);
}

for (const [id, date] of Object.entries(GUEST_DATES)) {
  registerRomDate(id, {
    name: () => date.name,
    ready: (npc, R) => dialogIsPartner(npc) || (R.t >= 500 && R.a >= 600),
    need: () => L2('Confianza 5 y cariño 6', 'Trust 5 and affection 6'),
    play: npc => guestDatePlay(npc, date)
  });
}
