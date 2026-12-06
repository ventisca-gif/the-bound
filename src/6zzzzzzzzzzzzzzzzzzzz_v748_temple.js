// Bonificación de ataque fija por fase activa. La defensa del Temple se basa en la fase,
// sin contar equipo, críticos, vida robada, maestría ni poderes temporales.
const TEMPLE_ATK = {
  lobo: { 1: 22, 2: 22 },
  fantasma: { 1: 12 },
  dragon: { 1: 16, 2: 32, 3: 26 },
  alado: { 1: 24, 2: 30 },
  eco: { 1: 25, 2: 31 },
  hielo: { 1: 16, 2: 32, 3: 26 },
  vapor: { 1: 45 },
  fus_dh: { 1: 24, 2: 42, 3: 34 },
};
const TEMPLE_HP = 0.60;

function templeFormBonus(P) {
  if (P?.cls === 'transmutador' || !P?.srF || !P.sr) return null;
  const phase = P.srF;
  if (P.sr === 'vampiro' && phase === 1) return isNight() ? 25 : 15;
  const key = trKeyP(P);
  const fusion = key?.startsWith('fus_') && FUS2[key.slice(4)];
  if (fusion) {
    const stages = key === 'fus_bf' ? { 1: 1, 2: 3, 3: 2 } : { 1: 1, 2: 2 };
    const attack = fusion.st[stages[phase]];
    return attack === undefined ? null : Math.round((attack - 1) * 100);
  }
  return TEMPLE_ATK[key]?.[phase] ?? null;
}

function templeReduction(P) {
  const attack = templeFormBonus(P);
  return attack === null ? 0 : clamp(Math.round((35 - attack) * 0.40), 0, 10);
}

if (typeof PLAY_EDITION === 'undefined') {
  hookAround('hurtPlayer', (next, base, src) => {
    const P = G.P;
    if (!P?.S?.maxhp || P.hp > P.S.maxhp * TEMPLE_HP || P.dead || P.ifr > 0 ||
        G.paused || src?.pvp || !srOk()) return next(base, src);
    const pct = templeReduction(P);
    return next(pct ? base * (1 - pct / 100) : base, src);
  });

  hookAfter('transOpen', () => {
    const P = G.P, frame = $('#modal .frame'), firstCard = frame?.querySelector('.gsrc');
    if (!P || P.cls === 'transmutador' || !firstCard || frame.querySelector('#templeForm')) return;
    const pct = templeReduction(P);
    const subtitle = !P.srF
      ? L2('Activa una transformación compatible para ver su reducción.', 'Activate a supported transformation to see its reduction.')
      : pct
      ? L2(`Tu forma actual reduce el daño recibido un ${pct} %.`, `Your current form reduces damage taken by ${pct}%.`)
      : L2('Tu forma actual no recibe esta reducción.', 'Your current form does not gain this reduction.');
    const note = document.createElement('p');
    note.id = 'templeForm';
    note.className = 'hint';
    note.innerHTML = `<b>${L2('Temple del Vínculo', 'Resolve of the Bond')}</b> · ${esc(subtitle)}<br>
      ${L2('Funciona contra enemigos y jefes al 60 % de vida o menos. Las formas con menos ataque reciben más protección (hasta 10 %).',
        'Works against enemies and bosses at 60% HP or below. Forms with less attack gain more protection (up to 10%).')}`;
    firstCard.before(note);
  });
}
