// Personal progress belongs to the save slot. Active walks and practice runs are local.
SAVEKEYS.push('maelMural', 'maelBridge', 'braceletTrials', 'familyOuting');

const MAEL_PANELS = ['#e7bb6f', '#af90d3', '#85bba0', '#e4898d', '#a4d5e8'];
const maelMuralAt = [TSP_GATE[0] + 5, TSP_GATE[1] - 2];
const maelBridgeCosts = {
  wood: [['log', 6], ['piedra', 3]],
  ink: [['tinte', 2]]
};
function maelRestoreBridge(method) {
  const p = G.P, cost = maelBridgeCosts[method];
  if (p.dead || p.maelBridge || !p.quests.done.vr6 || !cost) return false;
  if (cost.some(([id, quantity]) => bkHave(id) < quantity)) {
    toast(L2('Te faltan materiales para el puente.', 'You need more materials for the bridge.'), 'warn');
    return false;
  }
  for (const [id, quantity] of cost) {
    if (id === 'log') takeLogs(quantity);
    else takeItem(id, quantity);
  }
  p.maelBridge = method;
  markDirty(true);
  banner(L2('Puente restaurado', 'Bridge restored'), method === 'wood'
    ? L2('Los tablones ya sostienen el paso.', 'Planks now support the crossing.')
    : L2('El tinte mágico ha fijado el trazo del puente.', 'Magic dye has set the outline of the bridge.'));
  return true;
}
function maelPaintMural() {
  const p = G.P, previous = p.maelMural || 0;
  const available = TSP_Q.reduce((mask, [quest], i) => mask | (p.quests.done[quest] ? 1 << i : 0), 0);
  if ((previous | available) === previous) {
    toast(L2('Termina más encargos de Mael para devolver color al mural.', 'Finish more of Mael’s quests to restore colour to the mural.'), 'info');
    return;
  }
  p.maelMural = previous | available;
  markDirty(true);
  banner(L2('Mural de Mael', 'Mael’s mural'), L2('El mural recupera parte del color del borde.', 'The mural regains some of the border’s colour.'));
}
DLG_HOOKS.push((npc, opts) => {
  const p = G.P;
  if (npc.id !== 'pintora_mael' || G.map !== G.world || !p.quests.done.vr6 || p.maelBridge) return;
  const offer = (method, label) => opts.unshift({label, icon: ['ways'], fn: () => {
    closeDialog();
    if (G.P === p && G.map === G.world && dist2(p.x, p.y, npc.x, npc.y) <= 80 ** 2) maelRestoreBridge(method);
  }});
  offer('wood', L2('Reparar con tablones (6 troncos y 3 piedras)', 'Repair with planks (6 logs and 3 stones)'));
  offer('ink', L2('Fijar el trazo (2 Tintes Mágicos)', 'Set the outline (2 Magic Dyes)'));
});
hookBefore('doInteract', () => {
  const p = G.P;
  if (!p || G.map !== G.world || !p.quests.done.vr6 || p.maelBridge ||
      p.tsp?.seen || p.quests.done.tsp0 || interactTarget()?.kind !== 'sp_gate') return;
  typeText(L2('Los tablones se han partido. Habla con Mael para restaurar el paso.', 'The planks have split. Talk to Mael to restore the crossing.'));
  return HOOK_SKIP;
});

const BRACELET_POSES = [
  ['down', 'idle'], ['left', 'atk'], ['right', 'cast'], ['up', 'walk']
];
function braceletTrialStart() {
  const p = G.P;
  if (p.cls !== 'transmutador' || actBusy()) return;
  Object.assign(ACT, {k: 'bracelet706', owner: p, map: G.map, form: tmFormId(p), step: 0});
  IT_CACHE = null;
  mgHud(tmFormName(ACT.form) + ' · ' + L2('adopta esta forma para ensayar', 'assume this form to practise'));
}
function braceletTrialPose() {
  const a = ACT, p = G.P;
  if (a.k !== 'bracelet706' || a.owner !== p || a.map !== G.map) return;
  if (!tmActive(p) || tmFormId(p) !== a.form) {
    toast(L2('Confirma esta forma en el Brazalete.', 'Confirm this form on the Bracelet.'), 'info');
    return;
  }
  const [dir, anim] = BRACELET_POSES[a.step++];
  p.dir = dir;
  setAnim(p, anim, true);
  p.loopAnim = false;
  p.busy = Math.max(p.busy || 0, .45);
  if (a.step < BRACELET_POSES.length) {
    mgHud(L2('Poses', 'Poses') + ' · ' + a.step + '/' + BRACELET_POSES.length);
    return;
  }
  const done = p.braceletTrials ??= {};
  done[a.form] = true;
  actEnd();
  IT_CACHE = null;
  markDirty(true);
  banner(tmFormName(a.form), L2('Núcleo decorativo colocado en el pedestal.', 'Decorative core placed on the pedestal.'));
}

function outingSites(door) {
  if (!door) return [];
  const {x, y} = door;
  return [[-4, 4], [4, 6], [8, 3]].map(([dx, dy]) => freeTileNear(G.world, x + dx, y + dy));
}
function outingDoor(p) {
  return G.world.doors.find(d => p.homes?.[d.to] &&
    dist2(p.x, p.y, ...dawnPx([d.x, d.y])) < 46 ** 2);
}
function outingStart() {
  const p = G.P, door = outingDoor(p), partner = p.spouse || p.partner;
  const children = (p.kids || []).filter(k => !k.house && !k.explore && !k.away);
  if (!door || (!NPCS[partner] && !children.length) || actBusy()) return;
  const points = outingSites(door);
  if (points.length !== 3 || new Set(points.map(String)).size !== 3) return;
  const actors = [];
  if (NPCS[partner]) {
    const [x, y] = dawnPx(points[0]);
    const npc = spawnNPC(partner, x, y, G.map.id, {scene: true, noTag: true, outingActor: true});
    if (npc) { npc.type = 'outingActor'; actors.push(npc); }
  }
  for (const k of children) {
    const [x, y] = dawnPx(points[0]);
    const e = kidEnt({...k, follow: false}, G.map.id, x, y);
    e.type = 'outingActor';
    e.scale = kidStage(k) === 0 ? .55 : e.scale;
    actors.push(e);
  }
  Object.assign(ACT, {k: 'outing706', owner: p, map: G.map, house: door.to, points, actors, step: 0});
  IT_CACHE = null;
  mgHud(L2('Salida familiar · seguid las tres marcas', 'Family outing · follow the three markers'));
}
hookBefore('actEnd', () => {
  if (ACT.k !== 'outing706') return;
  for (const actor of ACT.actors) actor.remove = true;
  ACT.actors = null;
  IT_CACHE = null;
});
const activityNear = (at, radius = 34) => !!at && dist2(G.P.x, G.P.y, ...dawnPx(at)) < radius ** 2;

const ACTIVITY_ACTIONS = {
  maelMural: [L2('Pintar el mural de Mael', 'Paint Mael’s mural'), ['drop'], maelPaintMural],
  bracelet706: [L2('Probar una forma en el pedestal', 'Practise a form on the pedestal'), ['gem'], braceletTrialStart],
  braceletPose: [L2('Ensayar la siguiente pose', 'Practise the next pose'), ['gem'], braceletTrialPose],
  outing706: [L2('Salir a pasear en familia', 'Go on a family outing'), ['heart'], outingStart]
};
for (const [id, action] of Object.entries(ACTIVITY_ACTIONS)) XACT[id] = action;
const braceletAt = [TSP_GATE[0] + 6, TSP_GATE[1] + 2];
hookAround('interactTarget', (next, ...args) => {
  const p = G.P;
  if (!p || p.dead) return next(...args);
  let key;
  if (G.map?.tsp && activityNear(maelMuralAt, 22)) key = 'maelMural';
  if (G.map?.tsp && p.cls === 'transmutador' && activityNear(braceletAt, 22)) {
    key = ACT.k === 'bracelet706' && ACT.owner === p ? 'braceletPose' : 'bracelet706';
  }
  const d = !ACT.k && G.map === G.world && (p.spouse || p.partner || p.kids?.length) && outingDoor(p);
  if (d) {
    // The house door stays available on its doorstep.
    const distance = dist2(p.x, p.y, ...dawnPx([d.x, d.y]));
    if (distance >= 30 ** 2) key = 'outing706';
  }
  if (!key) return next(...args);
  const [label, icon] = XACT[key];
  return {kind: 'xact', label, icon, o: {xact: key}};
});
V33_TICKS.push(dt => {
  const a = ACT, p = G.P;
  if (a.k === 'bracelet706' && (a.owner !== p || a.map !== G.map || p.dead || !activityNear(braceletAt, 115))) actEnd();
  if (a.k !== 'outing706') return;
  if (a.owner !== p || a.map !== G.map || p.dead) { actEnd(); return; }
  const [x, y] = dawnPx(a.points[a.step]);
  for (const [i, actor] of a.actors.entries()) npcStep(actor, p.x - 15 - i * 10, p.y + 10 + i * 5, 64, dt);
  if (dist2(p.x, p.y, x, y) >= 23 ** 2) return;
  if (++a.step < a.points.length) {
    sfx('coin');
    mgHud(L2('Salida familiar', 'Family outing') + ' · ' + a.step + '/' + a.points.length);
    return;
  }
  p.familyOuting = {house: a.house, day: calDay()};
  actEnd();
  markDirty(true);
  banner(L2('Recuerdo del paseo', 'Outing keepsake'), L2('El cuadro ya está en casa.', 'The picture is now hanging at home.'));
});

function activityFrame(x, y, w, h) {
  ctx.fillStyle = '#44293b'; ctx.fillRect(x - 2, y - 2, w + 4, h + 5);
  ctx.fillStyle = '#d6a46b'; ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
  ctx.fillStyle = '#eee1bf'; ctx.fillRect(x, y, w, h);
}
function activityGem(x, y, form) {
  const [shade, light] = form.gem;
  ctx.fillStyle = '#43334d'; ctx.fillRect(x - 4, y - 5, 9, 10);
  ctx.fillStyle = shade; ctx.fillRect(x - 3, y - 4, 7, 8);
  ctx.fillStyle = light; ctx.fillRect(x - 2, y - 3, 3, 4);
  ctx.fillStyle = '#fff0d0'; ctx.fillRect(x - 1, y - 3, 1, 2);
}
WORLD_DRAW.push((cx, cy) => {
  const m = G.map, p = G.P;
  const screen = at => dawnPx(at).map((v, i) => Math.round(v - (i ? cy : cx)));
  if (!m || !p) return;
  if (m.tsp) {
    const [x, y] = screen(maelMuralAt);
    activityFrame(x - 22, y - 26, 44, 22);
    for (const [i, colour] of MAEL_PANELS.entries()) {
      const left = x - 20 + i * 8;
      ctx.fillStyle = (p.maelMural & (1 << i)) ? colour : '#b9b1b2';
      ctx.fillRect(left, y - 22 + i % 2 * 3, 8, 14 - i % 2 * 3);
      ctx.fillStyle = '#766478'; ctx.fillRect(left + 2, y - 10, 5, 2);
    }
    // 7.95: la edición Play Store no tiene Transmutador (TM_FORM_IDS vacío): sin pedestal y sin error en cada fotograma
    if (typeof TM_FORM_IDS === 'undefined' || !TM_FORM_IDS) return;
    const [bx, by] = screen(braceletAt);
    const forms = TM_FORM_IDS.filter(id => p.braceletTrials?.[id]);
    const rows = Math.max(1, Math.ceil(forms.length / 4));
    activityFrame(bx - 20, by - 15 - (rows - 1) * 11, 40, rows * 11 + 1);
    for (const [i, id] of forms.entries()) activityGem(bx - 15 + (i % 4) * 10, by - 10 - Math.floor(i / 4) * 11, TM_FORMS[id]);
    if (ACT.k === 'bracelet706') {
      const at = p.atlas;
      if (tmActive(p) && at && tmFormId(p) === ACT.form) {
        const [dir, anim] = BRACELET_POSES[ACT.step];
        atlasBlit(ctx, at, at.idx[anim], DIRI[dir], bx - at.ax, by - 20 - (rows - 1) * 11 - at.ay, at.fw, at.fh);
      }
    }
  }
  if (TSP_WPOS.gate && m === G.world && p.maelBridge) {
    const [x, y] = screen(TSP_WPOS.gate);
    const ink = p.maelBridge === 'ink';
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = ink ? (i % 2 ? '#9178c4' : '#c6addd') : (i % 2 ? '#966241' : '#bf8958');
      ctx.fillRect(x - 11, y + i * 3, 22, 2);
    }
  }
  if (ACT.k === 'outing706' && ACT.map === m) {
    const [x, y] = screen(ACT.points[ACT.step]);
    ctx.fillStyle = '#ffeab0'; ctx.fillRect(x - 2, y - 13, 4, 13);
    ctx.fillStyle = '#f47e85'; ctx.fillRect(x + 2, y - 13, 9, 6);
  }
  if (p.familyOuting?.house === m.id && isHome(m.id)) {
    const [x, y] = screen([Math.floor(m.w / 2), 1]);
    activityFrame(x - 13, y - 8, 26, 14);
    ctx.fillStyle = '#92ced3'; ctx.fillRect(x - 11, y - 6, 22, 10);
    ctx.fillStyle = '#e8aa63'; ctx.fillRect(x + 5, y - 5, 4, 4);
    ctx.fillStyle = '#6d976e'; ctx.fillRect(x - 11, y + 1, 22, 3);
    ctx.fillStyle = '#8f5273'; ctx.fillRect(x - 5, y - 1, 3, 5); ctx.fillRect(x + 2, y - 2, 3, 6);
  }
});
LUPA_CIU.push(['outing706', L2('Salida familiar', 'Family outing'), () => [
  L2('Busca la acción a unos pasos de la puerta de tu casa. Sigue las tres marcas con tu familia y verás el cuadro del paseo al volver.',
    'Look for the action a few steps from your front door. Follow the three markers with your family and see the picture when you get home.')
], () => null]);
