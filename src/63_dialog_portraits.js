// Los NPCs ilustrados registran aquí sus poses y eligen una por línea.
const DIALOG_PORTRAITS = Object.create(null);

function dialogPortrait(npc, pose = 'greeting', scene = false) {
  const panel = $('#dialog');
  const portrait = $('#dialogArt');
  const poses = npc && DIALOG_PORTRAITS[npc.id];
  const source = poses && (poses[pose] || poses.greeting);
  panel.classList.toggle('dialog-illustrated', !!source && !scene);
  portrait.classList.toggle('dialog-art-scene', !!source && scene);
  portrait.hidden = !source;
  if (source && portrait.getAttribute('src') !== source) portrait.src = source;
}

function liaDialoguePose(text) {
  // En coqueteo, el texto entre comillas lo dice el jugador.
  const line = String(text).replace(/^«[^»]*»\s*/, '');
  if (/sonroj|pongo roj|blush|turn red|tú siempre sabes|you always know/i.test(line)) return 'shy';
  if (/me encanta|me alegra|sonrío|me gusta mucho|yo también te quiero|i love|glad to see|i smile|how lovely|sorpresa/i.test(line)) return 'happy';
  if (/poci[oó]n|potion|herramientas de calidad/i.test(line)) return 'shop';
  return 'greeting';
}

new ResizeObserver(() => {
  const panel = $('#dialog');
  if (!panel.hidden) $('#dialogArt').style.setProperty('--dialog-art-bottom', (window.innerHeight - panel.getBoundingClientRect().top - 2) + 'px');
}).observe($('#dialog'));

hookBefore('openDialog', npc => { dialogPortrait(npc); });
hookBefore('closeDialog', () => { dialogPortrait(null); });
hookBefore('typeText', text => {
  if (dlg && !$('#dialog').hidden) dialogPortrait(dlg.npc, DIALOG_PORTRAITS[dlg.npc.id]?.linePose?.(text));
});
hookAfter('openShop', (_, kind) => {
  if (kind === 'store' && dlg && !$('#dialog').hidden) dialogPortrait(dlg.npc, 'shop');
});
hookAround('romScene', (next, npc, kind, done) => {
  const result = next(npc, kind, done);
  if (kind === 'kiss' && DIALOG_PORTRAITS[npc.id]?.kiss && SCENE?.e === npc) {
    dialogPortrait(npc, 'kiss', true);
    SCENE.done = () => {
      dialogPortrait(null);
      if (done) done();
    };
  }
  return result;
});
