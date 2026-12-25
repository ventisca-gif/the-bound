// Atlas del Coloso: placas de obsidiana, bastidor de bronce e hilos de luz.
function loomColossusFrame(p, dir, anim, frame) {
  const side = dir === 'left', back = dir === 'up';
  const stride = anim === 'walk' ? [0, 4, 0, -4][frame] : 0;
  const strike = anim === 'atk' ? [-12, 9, 3][frame] : 0;
  const bob = anim === 'idle' ? frame : anim === 'hurt' ? 2 : Math.abs(stride) >> 1;
  const ink = C('#191325'), dark = C('#33273e'), stone = C('#514460'), light = C('#827490');
  const brass = C('#956138'), gold = C('#e8ad5c'), shine = C('#ffdfa3');
  const thread = C('#bc71ef'), glow = C('#f0c6ff');
  const plate = (pts, fill, edge) => {
    p.poly(pts, ink);
    const x = pts.reduce((a, v) => a + v[0], 0) / pts.length;
    const y = pts.reduce((a, v) => a + v[1], 0) / pts.length;
    p.poly(pts.map(([a, b]) => [a + Math.sign(x - a) * 2, b + Math.sign(y - b) * 2]), fill);
    p.line(pts[0][0] + 2, pts[0][1] + 2, pts[1][0] - 2, pts[1][1] + 2, edge);
  };
  const arm = (x, y, s, swing, near) => {
    const hand = x + s * (near ? 8 : 3) + (side ? -swing : 0), hy = y + 34 + swing;
    p.line(x, y + 10, hand, hy, thread);
    plate([[x-11,y],[x+9,y-4],[x+15,y+6],[x+9,y+17],[x-10,y+15],[x-15,y+7]], near ? stone : dark, gold);
    plate([[hand-9,hy-12],[hand+8,hy-12],[hand+13,hy+1],[hand+6,hy+9],[hand-10,hy+7],[hand-13,hy-4]], near ? stone : dark, brass);
    for (let n = -4; n <= 4; n += 4) p.line(hand+n, hy+1, hand+n-1, hy+5, near ? light : stone);
  };
  const x = side ? 51 : 56, r = side ? 15 : 24, y = 38 + bob;
  // Bastidor alto con clavijas y la urdimbre tensada detrás del cuerpo.
  for (const s of [-1, 1]) {
    const bx = x + s * (r + 7), tip = bx + s * 5;
    plate([[bx-4,17+bob],[tip+3,6+bob],[bx+6,22+bob],[bx+3,65+bob],[bx-5,69+bob],[bx-7,35+bob]], brass, gold);
    for (let i = 0; i < 4; i++) {
      const yy = 22 + i * 7 + bob;
      p.rect(bx-2, yy, 5, 3, gold);
      p.line(bx, yy+1, x-s*13, y+10+i*4, i % 2 ? thread : glow);
    }
  }
  p.line(x-r-7,18+bob,x+r+7,18+bob,brass);
  p.line(x-r-5,20+bob,x+r+5,20+bob,gold);
  for (const s of [1, -1]) {
    const lx=x+s*(side ? 9 : 14), foot=110+s*stride;
    plate([[lx-8,y+30],[lx+8,y+30],[lx+11,foot-12],[lx+7,foot-5],[lx-8,foot-6],[lx-11,foot-21]], side && s===1 ? dark : stone, brass);
    plate([[lx-8,foot-9],[lx+8,foot-9],[lx+12,foot-2],[lx+9,foot],[lx-12,foot],[lx-15,foot-4]], dark, light);
    p.line(lx-4,foot-17,lx+3,foot-17,gold);
  }
  if (side) arm(x+17, y+7, 1, -stride, false);
  plate([[x-r,y],[x+r,y],[x+r+4,y+15],[x+15,y+35],[x,y+43],[x-16,y+35],[x-r-4,y+15]], stone, light);
  plate([[x-11,y+9],[x+11,y+9],[x+16,y+21],[x+8,y+32],[x-8,y+32],[x-16,y+21]], dark, gold);
  if (back) {
    for (let n = -6; n <= 6; n += 3) p.vl(x+n,y+13,16,n % 2 ? gold : thread);
    p.hl(x-9,y+18,18,brass); p.hl(x-9,y+24,18,gold);
  } else {
    const core=x-(side ? 6 : 0), cy=y+20;
    p.poly([[core,cy-10],[core+8,cy],[core,cy+10],[core-8,cy]], brass);
    p.poly([[core,cy-7],[core+5,cy],[core,cy+7],[core-5,cy]], thread);
    p.poly([[core,cy-4],[core+3,cy],[core,cy+5],[core-3,cy]], glow);
    p.set(core,cy,shine);
  }
  const hx=x-(side ? 5 : 0);
  plate([[hx-9,y-17],[hx+8,y-17],[hx+14,y-9],[hx+10,y+1],[hx,y+6],[hx-10,y+1],[hx-14,y-9]], back ? dark : stone, gold);
  if (back) p.vl(hx,y-12,13,brass);
  else {
    p.rect(hx-9,y-8,side ? 8 : 18,4,ink);
    p.hl(hx-8,y-7,side ? 6 : 5,glow);
    if (!side) p.hl(hx+3,y-7,5,glow);
    p.line(hx-4,y-1,hx+3,y+1,brass);
  }
  if (!side) arm(x+r+5,y+5,1,stride-strike,true);
  arm(x-r-4,y+7,-1,strike-stride,true);
}
BOSSES.coloso_telar.art = ['loom_colossus'];
hookAround('mobAtlasFor', (next, art) => art?.[0] === 'loom_colossus' && !art[4]?.hi   // 8.31: con hoja esculpida manda PX3
  ? getAtlas('loom_colossus', () => mobAtlas(112, 120, loomColossusFrame)) : next(art));

function loomHuntEligible(m, e) {
  const owner = m?.loomSummoner;
  return (m?.wb || owner && !owner.dying && !owner.remove)
    && !m.dying && !m.remove && m.hp > (m.wb ? 1 : 0) && m.map === e.map
    && (m.L === e.L || m.L < 0 || e.L < 0)
    && dist2(m.x, m.y, e.x, e.y) < 280 ** 2;
}

function loomHunterHit(m, e) {
  const cap = Math.floor(m.maxhp * 0.08);
  const amount = Math.min(cap - (m.loomAssist || 0), m.hp - 1,
    Math.max(1, Math.round(aihStats(e.aih).S.atk * 0.45)));
  if (amount <= 0) return;
  m.hp -= amount;
  m.loomAssist = (m.loomAssist || 0) + amount;
  m.flash = 0.12;
  floatText(m.x, m.y - m.hgt, amount, '#a8d8ff');
}

const LOOM_AVAILABLE = ['idle', 'go', 'travel', 'rest', 'emote'];

function loomEngage(e, target) {
  e.mt = null;
  Object.assign(e.ai, {st:'fight', tgt:target, ft:0});
}

function loomAssignHunter(e) {
  const a = e.ai, current = a.tgt;
  if (current ? !current.wb : !LOOM_AVAILABLE.includes(a.st) || a.t > 0) return;
  // One hunter stays on the Colossus while the others intercept its summons.
  const boss = current || G.ents.find(m => m.wb && loomHuntEligible(m, e) && !a.skip?.has(m));
  if (!boss) return;
  const covered = AIH_LIST.some(h => h !== e && h.ai.tgt === boss
    && !h.hidden && !h.remove && h.ai.st === 'fight' && loomHuntEligible(boss, h));
  if (!covered && current) return;
  const golem = covered && G.ents.find(m => m.loomSummoner === boss && loomHuntEligible(m, e) && !a.skip?.has(m)
    && !AIH_LIST.some(h => h !== e && h.ai.tgt === m && h.ai.st === 'fight' && !h.remove && !h.hidden));
  const target = golem || (!current ? boss : null);
  if (target) loomEngage(e, target);
}

function loomCounter(m, target) {
  const {x, y} = target, r = 34;
  mobFace(m, x-m.x, y-m.y);
  setAnim(m, 'atk');
  m.busyT = .85;
  telegraph({shape:'circle', x, y, r, dur:.85, col:'rgba(198,86,246,0.35)', cb: f => {
    if (m.dying || m.remove || G.map.id !== m.map) return;
    const inside = e => (e.L === m.L || e.L < 0 || m.L < 0)
      && dist2(f.x, f.y / .6, e.x, e.y / .6) <= f.r ** 2;
    const p = G.P;
    if (!p.dead && !G.pSafe && inside(p)) hurtPlayer(m.atk * .72, {lv:m.lv});
    for (const e of AIH_LIST) {
      if (e.remove || e.hidden || e.ai.st === 'down' || e.map !== m.map || !inside(e)) continue;
      const stats = aihStats(e.aih).S;
      aihHurt(e, Math.max(1, Math.round(m.atk * .72 * dmgRedP(stats.def, m.lv))), m);
    }
    addFx({type:'ring', x, y, r, dur:.48, col:'#e387ff'});
    burst(x, y, 16, {sp:65, up:44, g:100, life:.46, c:['#9e4fda','#e9adff','#ffe2b0']});
  }});
}

hookAround('updateBoss', (next, m, dt, d, dh, speed, moveTo) => {
  if (!m.wb) return next(m, dt, d, dh, speed, moveTo);
  let target = null, closest = 176 ** 2, recruit = null, nearRecruit = 176 ** 2;
  for (const e of AIH_LIST) {
    if (e.remove || e.hidden || !loomHuntEligible(m, e)) continue;
    const distance = dist2(m.x, m.y, e.x, e.y);
    if (e.ai.st === 'fight' && e.ai.tgt === m && distance < closest) {
      target = e; closest = distance;
    } else if (!e.ai.tgt && !e.ai.skip?.has(m) && LOOM_AVAILABLE.includes(e.ai.st) && distance < nearRecruit) {
      recruit = e; nearRecruit = distance;
    }
  }
  if (!target && recruit && (d < m.aggroR + 30 || m.state === 'fight')) {
    target = recruit; closest = nearRecruit; loomEngage(recruit, m);
  }
  if (!target) return next(m, dt, d, dh, speed, moveTo);
  if (m.state !== 'fight') {
    m.state = 'fight'; m.mcd = 1; m.lostT = 0;
    showBoss(m); sfx('boss'); setMusic('boss');
  }
  m.lostT = 0; m.oocT = 0;
  if (m.hp < m.maxhp * .5 && !m.enraged) {
    m.enraged = true; m.spd *= 1.25;
    floatText(m.x, m.y-m.hgt-10, '¡FURIA!', '#ff4040', true);
  }
  if (m.busyT > 0) { m.busyT -= dt; return; }
  if (closest > 110 ** 2) { moveTo(target.x, target.y, speed); return; }
  if ((m.loomCounter || 0) > G.t) { setAnim(m, 'idle', true); return; }
  m.loomCounter = G.t + (m.enraged ? 2.1 : 3);
  const canSummon = m.loomHasStruck && G.t - (m.loomLastSummon ?? -Infinity) >= 12
    && !G.ents.some(e => e.loomSummoner === m && !e.dying && !e.remove);
  if (!canSummon) {
    m.loomHasStruck = true;
    loomCounter(m, target);
  } else {
    m.loomLastSummon = G.t;
    bossMove(m, 'summon');
  }
});
