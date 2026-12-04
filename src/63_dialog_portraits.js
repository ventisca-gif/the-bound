// Los NPCs ilustrados registran aquí sus poses y eligen una por línea.
const DIALOG_PORTRAITS = Object.create(null);

function dialogPortrait(npc, pose = 'greeting', scene = false) {
  const panel = $('#dialog');
  const portrait = $('#dialogArt');
  const poses = npc && DIALOG_PORTRAITS[relKey(npc.id)];
  const source = poses && (poses[pose] || (pose === 'deepKiss' && poses.kiss) || poses.greeting);
  panel.classList.toggle('dialog-illustrated', !!source && !scene);
  portrait.classList.toggle('dialog-art-scene', !!source && scene);
  portrait.hidden = !source;
  if (source && portrait.getAttribute('src') !== source) portrait.src = source;
}

function dialogIsPartner(npc) {
  const id = relKey(npc.id);
  const P = G.P;
  return !!P && (P.partner === id || P.partner2 === id || P.spouse === id);
}

function liaDialoguePose(text, npc) {
  // En coqueteo, el texto entre comillas lo dice el jugador.
  const line = String(text).replace(/^«[^»]*»\s*/, '');
  if (/no me gusta nada|no estoy lista|aún no|todavía no|necesitas|no tienes|perdona|ahora estoy ocupad|seguiremos siendo amigos|inténtalo otro día|cu[ií]date|tendrás cuidado|ten cuidado|sano y salvo|not ready|not yet|you need|try another day|still be friends|be careful|come back safe|don.t like this|keep safe|take care|sorry|busy right now/i.test(line)) return 'concern';
  if (/regalo|he guardado para ti|sorpresa|es para mí|qué bonito.*gracias|es un detalle|gracias por intentarlo|gift|saved it for you|surprise|is it for me|thoughtful|for me\?/i.test(line)) return 'gift';
  if (/sonroj|pongo roj|blush|turn red|tú siempre sabes|you always know|qué lindo detalle|what a sweet thing/i.test(line)) return 'shy';
  if (/poci[oó]n|potion|herramientas de calidad/i.test(line)) return 'shop';
  if (/me encanta|me alegra|sonrío|me gusta mucho|felices|sí y mil veces sí|i love it|glad to see|i smile|how lovely|so happy|a thousand times yes/i.test(line)) return 'happy';
  if (/te quiero|mi amor|cariño|favorit[oa]|me siento en casa|esperando a que vinieras|gusta tu compañía|love you|my love|darling|favou?rite|feel at home|waiting for you|enjoy your company/i.test(line)) {
    return dialogIsPartner(npc) ? 'partner' : 'shy';
  }
  if (/^(Tu pareja|Your partner)\b/i.test(line)) return 'partner';
  return 'greeting';
}

function romancePortraitPose(text, npc) {
  const line = String(text);
  const reaction = liaDialoguePose(line, npc);
  if (reaction === 'concern') return 'greeting';
  if (reaction === 'partner') return 'shy';
  if (reaction === 'shop' || npc.def?.lines?.includes(line)) return 'shop';
  if (/^«[^»]*»\s*\S/.test(line) && reaction === 'greeting') return 'shy';
  return reaction;
}

function positionDialogArt() {
  const panel = $('#dialog');
  if (panel.hidden) return;
  const bounds = panel.getBoundingClientRect();
  const art = $('#dialogArt');
  art.style.setProperty('--dialog-art-left', (bounds.left + 8) + 'px');
  art.style.setProperty('--dialog-art-bottom', (window.innerHeight - bounds.top - 2) + 'px');
}
new ResizeObserver(positionDialogArt).observe($('#dialog'));
window.addEventListener('resize', positionDialogArt);

hookBefore('openDialog', npc => { dialogPortrait(npc); });
hookBefore('closeDialog', () => { dialogPortrait(null); });
hookBefore('typeText', text => {
  if (!dlg || $('#dialog').hidden) return;
  const npc = dlg.npc;
  const poses = DIALOG_PORTRAITS[relKey(npc.id)];
  if (poses) dialogPortrait(npc, (poses.linePose || romancePortraitPose)(text, npc));
});
hookAfter('openShop', (_, kind) => {
  if (kind === 'store' && dlg && !$('#dialog').hidden) dialogPortrait(dlg.npc, 'shop');
});
hookAfter('romScene', (_, npc, kind) => {
  const poses = DIALOG_PORTRAITS[relKey(npc.id)];
  const pose = kind === 'kiss' ? 'kiss' : kind === 'hug' && dialogIsPartner(npc) ? (poses?.partner ? 'partner' : 'shy') : null;
  if (!pose || !poses?.[pose] || SCENE?.e !== npc) return;
  const done = SCENE.done;
  dialogPortrait(npc, pose, true);
  SCENE.done = () => {
    dialogPortrait(null);
    if (done) done();
  };
});

hookAfter('romKiss2', (_, npc) => {
  if (SCENE?.e === npc && SCENE.deep && DIALOG_PORTRAITS[relKey(npc.id)]?.deepKiss) {
    dialogPortrait(npc, 'deepKiss', true);
  }
});

let dialogWeddingPose = '';
hookAfter('wedTick', () => {
  const npc = WED?.npc;
  const pose = npc && DIALOG_PORTRAITS[relKey(npc.id)]
    ? WED.t >= 16 && WED.t < 20 ? 'deepKiss' : WED.t >= 10.5 && WED.t < 13 ? (DIALOG_PORTRAITS[relKey(npc.id)].partner ? 'partner' : 'shy') : ''
    : '';
  if (pose === dialogWeddingPose) return;
  dialogWeddingPose = pose;
  if (pose) dialogPortrait(npc, pose, true);
  else dialogPortrait(null);
});
hookAfter('endWedding', () => {
  if (!dialogWeddingPose) return;
  dialogWeddingPose = '';
  dialogPortrait(null);
});
