// 6.77: two intermediate forms; shared bracelet, stats, controls, collision and save format.
Object.assign(TM_FORMS, {
  insecto: {
    n: ['Insecto', 'Insect'], role: ['Forma intermedia · vuelo y resina', 'Intermediate form · flight and resin'],
    gem: ['#52691b', '#d8ef72'], col: '#b0db47', armor: 0.15,
    buff: g => ({ atk: tmLerp(0.04, 0.17, g), def: tmLerp(0.03, 0.12, g), hp: tmLerp(0.02, 0.12, g), spd: tmLerp(0.08, 0.18, g) }),
    punch: 0.85, swipe: ['#52691b', '#b0db47', '#efffc9'],
    techs: [
      { n: ['Escupitajo verde', 'Green spit'], extraIcon: [0, 1], cd: 3, mp: 0.05, m: 1.8, sim: { k: 'proj', hits: 1 }, run: c => c.extra('spit') },
      { n: ['Resina pegajosa', 'Sticky resin'], extraIcon: [1, 2], cd: 8, mp: 0.08, m: 1.5, sim: { k: 'nova', hits: 1 }, run: c => c.extra('resin') },
      { n: ['Ráfaga de alas', 'Wing gust'], extraIcon: [1, 1], cd: 7, mp: 0.08, m: 0.65, sim: { k: 'flurry', hits: 3 }, run: c => c.extra('gust') },
      { n: ['Vuelo rasante', 'Low flight'], extraIcon: [0, 0], cd: 18, mp: 0.12, m: 0, sim: { k: 'buff', aspdP: 18, dur: 6 }, run: c => c.extra('flight') }
    ]
  },
  pequena: {
    n: ['Forma pequeña', 'Small form'], role: ['Forma intermedia · agilidad e ingenio', 'Intermediate form · agility and cunning'],
    gem: ['#42595e', '#d7e89b'], col: '#8dc7cb', armor: 0.12,
    buff: g => ({ atk: tmLerp(0.02, 0.12, g), def: tmLerp(0.03, 0.12, g), hp: tmLerp(0.02, 0.10, g), spd: tmLerp(0.10, 0.22, g), aspd: tmLerp(0.10, 0.22, g), crit: tmLerp(2, 6, g) }),
    punch: 0.78, swipe: ['#42595e', '#8dc7cb', '#ffffff'],
    techs: [
      { n: ['Doble puño', 'Double punch'], extraIcon: [3, 1], cd: 4, mp: 0.05, m: 1.25, sim: { k: 'flurry', hits: 2 }, run: c => c.extra('double') },
      { n: ['Pulso eléctrico', 'Electric pulse'], extraIcon: [2, 2], cd: 8, mp: 0.09, m: 1.9, sim: { k: 'nova', hits: 1 }, run: c => c.extra('pulse') },
      { n: ['Paso evasivo', 'Evasive step'], extraIcon: [3, 3], cd: 10, mp: 0.08, m: 1.5, sim: { k: 'dash', hits: 1 }, run: c => c.extra('evade') },
      { n: ['Enfoque táctico', 'Tactical focus'], extraIcon: [2, 0], cd: 18, mp: 0.12, m: 0, sim: { k: 'buff', shield: 12, crit: 10, defP: 15, dur: 6 }, run: c => c.extra('focus') }
    ]
  }
});
// Insert before the giant: existing IDs and saved choices remain stable.
TM_FORM_IDS.splice(TM_FORM_IDS.indexOf('astral'), 0, 'insecto', 'pequena');
CLASSES.transmutador.desc = L2('Elige entre siete formas con el Brazalete de núcleos. Su poder, puños y técnicas crecen con tu nivel y estadísticas.',
  'Choose between seven forms with the Core Bracelet. Their power, punches and techniques grow with your level and stats.');
function tmFlying(P) { return tmActive(P) && tmFormId(P) === 'insecto' && P.buffs?.some(b => b.id === 'tm_insecto_flight' && b.t > 0); }
function tmExtraAtlas(P) {
  const form = tmFormId(P), flying = !!tmFlying(P);
  if (!TM_EXTRA_FRAMES[form] || !TM_EXTRA_SHEET.naturalWidth) return null;
  return getAtlas('tm:extra:' + form + ':' + flying, () => {
    const fw = 96, fh = 80, ax = fw / 2, ay = fh - 4, idx = {};
    let columns = 0;
    for (const anim of HERO_ANIMS) { idx[anim] = columns; columns += ANIMS[anim][1]; }
    const img = mkCanvas(fw * columns, fh * DIRS.length), ctx = img.getContext('2d'), frames = DIRS.map(() => []);
    const directionRow = { down: 0, up: 1, left: 2, right: 3 }, height = form === 'pequena' ? 26 : 43;
    // One scale per row, based on idle: attack poses cannot stretch the head or body.
    for (const dir of DIRS) {
      const row = DIRI[dir], poses = TM_EXTRA_FRAMES[form][directionRow[dir] + (flying ? 4 : 0)];
      const scale = height / poses[0][3];
      for (const anim of HERO_ANIMS) for (let f = 0; f < ANIMS[anim][1]; f++) {
        const moving = ['walk', 'carryw', 'dash'].includes(anim), attacking = ['atk', 'cast', 'slam'].includes(anim);
        let pose = moving ? [1, 0, 2, 0][f % 4] : attacking && f < ANIMS[anim][1] - 1 ? 3 : 0;
        if (flying) pose = (moving || attacking) ? f % 4 : 0;
        const source = poses[pose], col = idx[anim] + f;
        const frame = { source, w: source[2] * scale, h: source[3] * scale, ax, ay: ay - (flying ? 6 : 0), dead: anim === 'dead' };
        frames[row][col] = frame;
        tmExtraPaint(ctx, frame, col * fw, row * fh, 1, 1);
      }
    }
    return { img, fw, fh, ax, ay, idx,
      blitHD(c, col, row, x, y, w, h) { tmExtraPaint(c, frames[row][col], x, y, w / fw, h / fh); },
      drawPortrait(canvas) {
        const c = canvas.getContext('2d'), [sx,sy,sw,sh] = TM_EXTRA_FRAMES[form][0][0], h = Math.min(sh, Math.max(sw, sh * 0.43));
        const s = Math.min(canvas.width / sw, canvas.height / h) * 0.92;
        c.clearRect(0,0,canvas.width,canvas.height); c.imageSmoothingEnabled = true;
        c.drawImage(TM_EXTRA_SHEET,sx,sy,sw,h,(canvas.width-sw*s)/2,(canvas.height-h*s)/2,sw*s,h*s);
      }
    };
  });
}
function tmExtraPaint(c, f, x, y, sx, sy) {
  c.save(); c.imageSmoothingEnabled = true; c.translate(x,y); c.scale(sx,sy);
  if (f.dead) { c.translate(f.ax, f.ay - f.w / 2); c.rotate(Math.PI / 2); c.drawImage(TM_EXTRA_SHEET,...f.source,-f.w/2,-f.h,f.w,f.h); }
  else c.drawImage(TM_EXTRA_SHEET,...f.source,f.ax-f.w/2,f.ay-f.h,f.w,f.h);
  c.restore();
}
// Assets load asynchronously: refresh once when ready; never fall back to an undefined body palette.
TM_EXTRA_SHEET.addEventListener('load', () => { if (tmActive(G.P) && TM_EXTRA_FRAMES[tmFormId(G.P)]) refreshLook(); });
hookAfter('updatePlayer', () => {
  const P = G.P; if (!P || !tmActive(P) || tmFormId(P) !== 'insecto') return;
  const flying = !!tmFlying(P);
  if (P._tmFlyingLook !== flying) { P._tmFlyingLook = flying; refreshLook(); }
  // Native idle has a single frame: wingbeats use walk frames while hovering, without changing position.
  if (flying && !P.busy && !P.dead && !P.job && !P.fishing && P.anim === 'idle') { P.anim = 'walk'; P.loopAnim = true; P.af = Math.floor(G.t * 12) % ANIMS.walk[1]; }
});
function tmExtraFx(row, x, y, size, ang = 0, dur = 0.45) { addFx({ type: 'tmextra', row, x, y, size, ang, dur }); }
function tmExtraAttack(c, name) {
  const { P, dx, dy, angle, damage, later, ex, ey, grow } = c;
  if (name === 'spit') later(0.08, () => spawnProj('p', P.x + dx * 9, P.y + dy * 9, angle,
    { z: tmFlying(P) ? 24 : 18, spd: 230, dmg: damage, art: 'tmspit', poison: 4, life: 0.85, ex: 16 }));
  if (name === 'resin') later(0.12, () => { hitCircle(ex,ey,32*grow,damage,{ root: 2, slow: 3 }); tmExtraFx(1,ex,ey-6,70*grow); });
  if (name === 'gust') for (let j=0;j<3;j++) later(0.08+j*0.12, () => {
    hitArc(P.x,P.y,angle,48*grow,1.8,damage,{ kb: 45, slow: 1 });
    addFx({ type: 'tmwind', x: P.x+dx*20,y: P.y+dy*20,r: 30*grow,dur: 0.4 });
  });
  if (name === 'flight') { addBuff(P,'tm_insecto_flight',{ spdP: 30, aspdP: 18 },6); refreshLook(); }
  if (name === 'double') for (let j=0;j<2;j++) later(0.08+j*0.16, () => {
    setAnim(P,'atk'); hitArc(P.x,P.y,angle,31,1.7,damage,j ? { kb: 20 } : {});
    const side = j ? 3 : -3;
    tmExtraFx(3,P.x+dx*16-dy*side,P.y+dy*16+dx*side-8,28,angle,0.22);
  });
  if (name === 'pulse') later(0.14, () => { hitCircle(P.x,P.y,42*grow,damage,{ stun: 0.7 }); tmExtraFx(2,P.x,P.y-7,90*grow); });
  if (name === 'evade') {
    const x0=P.x,y0=P.y;
    // Native collision on every step, like Céfiro; cannot clip through walls or enter locked terrain.
    for (let j=1;j<=8;j++) later(j*0.02, () => moveEnt(G.map,P,dx*8,dy*8));
    later(0.18, () => { hitArc(P.x,P.y,angle,30,1.6,damage,{}); tmExtraFx(3,P.x+dx*15,P.y+dy*15-7,30,angle); });
    addBuff(P,'tm_pequena_evade',{ dodge: 15 },2);
    addFx({ type: 'tmdash',x:x0,y:y0-8,x2:x0+dx*50,y2:y0+dy*50-8,dur:0.3 });
  }
  if (name === 'focus') { P.shield = Math.max(P.shield || 0, P.S.maxhp*0.12); P.shieldT=6;
    addBuff(P,'tm_pequena_focus',{ crit:10,defP:15 },6); tmExtraFx(2,P.x,P.y-10,55,0,0.6); }
}
hookAround('drawProj', (next,e,cx,cy) => {
  if (e.art !== 'tmspit') return next(e,cx,cy);
  if (!TM_EXTRA_SHEET.naturalWidth) return next(e,cx,cy);
  const src=TM_EXTRA_FRAMES.vfx[0][Math.floor(e.t*12)%2];
  ctx.save(); ctx.translate(e.x-cx,e.y-cy-e.z); ctx.rotate(e.ang); ctx.imageSmoothingEnabled=true;
  ctx.drawImage(TM_EXTRA_SHEET,...src,-14,-7,28,14); ctx.restore();
});
hookAfter('explode', (_,e) => { if (e?.art === 'tmspit') tmExtraFx(0,e.x,e.y-e.z,34,0,0.3); });
hookAround('drawFx', (next,f,cx,cy) => {
  if (f.type !== 'tmextra') return next(f,cx,cy);
  if (!TM_EXTRA_SHEET.naturalWidth) return;
  const k=clamp(f.t/f.dur,0,0.999),src=TM_EXTRA_FRAMES.vfx[f.row][Math.floor(k*4)],w=f.size,h=w*src[3]/src[2];
  ctx.save();ctx.translate(f.x-cx,f.y-cy);ctx.rotate(f.ang||0);ctx.imageSmoothingEnabled=true;
  ctx.globalAlpha=Math.min(1,(1-k)*3);ctx.drawImage(TM_EXTRA_SHEET,...src,-w/2,-h/2,w,h);ctx.restore();
});
const TM_EXTRA_ICON_CACHE = new Map();
function tmExtraIcon(row,col) {
  const key=row+':'+col;
  if (TM_EXTRA_ICON_CACHE.has(key)) return TM_EXTRA_ICON_CACHE.get(key);
  const canvas=mkCanvas(40,40),c=canvas.getContext('2d'),src=TM_EXTRA_FRAMES.vfx[row][col],s=36/Math.max(src[2],src[3]);
  c.drawImage(TM_EXTRA_SHEET,...src,(40-src[2]*s)/2,(40-src[3]*s)/2,src[2]*s,src[3]*s);
  const url=canvas.toDataURL();TM_EXTRA_ICON_CACHE.set(key,url);return url;
}
hookAfter('updateHUD', () => {
  if (!TM_EXTRA_SHEET.naturalWidth || !tmActive(G.P) || !TM_EXTRA_FRAMES[tmFormId(G.P)]) return;
  const P=G.P;
  TM_FORMS[tmFormId(P)].techs.forEach((t,i) => {
    const b=document.querySelector('#tmControls [data-tmt="'+i+'"]');
    if (!b) return;
    const current=b.querySelector('img'); if (current?.getAttribute('src')) return;
    const img=new Image(30,30);img.src=tmExtraIcon(...t.extraIcon);img.alt='';img.style.verticalAlign='middle';b.firstChild.replaceWith(img);
  });
});
GSIS.push(['tm677', L2('Transmutador: Insecto y Forma pequeña','Transmutador: Insect and Small form'),
  () => [L2('Elige las dos formas intermedias en ⌚ Brazalete de núcleos. Muévete con el joystick y ataca con ⚔: ambas luchan sin espada. Las cuatro técnicas aparecen en la misma barra de formas.',
    'Choose these intermediate forms in ⌚ Core Bracelet. Move with the joystick and attack with ⚔: both fight unarmed. Their four techniques use the existing form bar.'),L2('Insecto: escupitajo venenoso, resina que inmoviliza, ráfaga que empuja y vuelo rasante de 6 s. El vuelo acelera y anima las alas; respeta paredes, agua y límites del mapa.',
    'Insect: poisonous spit, rooting resin, a pushing wing gust and 6 s low flight. Flight boosts speed and animates the wings; it respects walls, water and map boundaries.'),L2('Forma pequeña: doble puño, pulso que aturde, paso evasivo y enfoque con escudo, defensa y crítico. El tamaño visual no cambia las colisiones. Ambas formas escalan con nivel, atributos, equipo y maestría, igual que las anteriores.',
    'Small form: double punch, stunning pulse, evasive step and tactical focus with shield, defence and critical chance. Visual size does not change collision. Both scale with level, attributes, equipment and mastery, like the existing forms.')], () => null]);
