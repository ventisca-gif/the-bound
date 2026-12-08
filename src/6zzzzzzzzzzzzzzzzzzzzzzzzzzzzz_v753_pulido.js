// ================= 7.53: pulido antes del lanzamiento =================
// 1) Creación de personaje: los nombres de clase largos (alemán, pantallas pequeñas) se encogen en vez de cortarse.
// 2) Nombres de NPC solo cerca por defecto (los que tienen misión siempre se ven; se puede quitar en Opciones › Interfaz).
// 3) Primer minuto limpio: hasta terminar «Despertar» los avisos de eventos (Pueblo del día, festivales, clima,
//    prosperidad, diario…) esperan y salen después, uno a uno.
// 4) Animación de victoria al subir de nivel y al derrotar a un jefe: el propio sprite del héroe gira y salta
//    (mismo motor, todas las estructuras) con anillos y chispas en la capa de efectos.
// 5) Portales de la Torre y de los tramos de mazmorra: al entrar, el héroe gira dentro de un remolino morado y se desvanece antes del fundido.
(() => {
  const st = document.createElement('style');
  st.textContent = '.ccls b{display:block;white-space:nowrap;overflow:hidden}';
  document.head.appendChild(st);
})();
hookAfter('openCreate', () => {
  $$('#ccClasses .ccls b').forEach(b => { let f = 0.92; b.style.fontSize = ''; while (b.scrollWidth > b.clientWidth + 1 && f > 0.56) { f -= 0.06; b.style.fontSize = f.toFixed(2) + 'em'; } });
});
if (typeof SETTINGS !== 'undefined' && SETTINGS.npcNear === undefined) SETTINGS.npcNear = 1;

// ---- 3) primer minuto ----
const V53Q = [];
const V53_NOISE = /del día|of the day|Día de|Day of|Eclipse|[Ff]estival|^\W*(Clima|Weather)|Sello de viaje|Travel stamp|prosperidad|prosperity|Nueva página|New page/;
function v53Quiet() { const P = G.P; return !!(P && P.quests && P.quests.done && !P.quests.done.q1 && P.lv < 6); }
hookBefore('banner', (a, b) => { if (v53Quiet() && V53_NOISE.test(String(a) + ' ' + String(b || ''))) { if (V53Q.length < 4) V53Q.push(['banner', a, b]); return HOOK_SKIP; } });
hookBefore('toast', (m, k, r) => { if (v53Quiet() && k !== 'warn' && V53_NOISE.test(String(m))) { if (V53Q.length < 4) V53Q.push(['toast', m, k, r]); return HOOK_SKIP; } });
setInterval(() => { try { if (!V53Q.length || !G.P || v53Quiet() || G.paused || G.fading) return; const e = V53Q.shift(); if (e[0] === 'banner') banner(e[1], e[2]); else toast(e[1], e[2], e[3]); } catch (er) { errOnce('v53q', er); } }, 3500);

// ---- 4) y 5) animaciones del héroe (solo cambian cómo se dibuja; la posición real no se toca) ----
const V53 = { vic: 0, vicD: 1, por: 0, porGo: 0 };
const V53_DIRS = ['down', 'right', 'up', 'left'];
function v53Vic(dur, boss) {
  const P = G.P; if (!P || P.dead) return; V53.vic = G.t; V53.vicD = dur;
  addFx({ type: 'ring', x: P.x, y: P.y, r: 26, dur: 0.6, col: '#ffe080' });
  setTimeout(() => { if (G.P) addFx({ type: 'ring', x: G.P.x, y: G.P.y, r: 38, dur: 0.7, col: boss ? '#ff9a40' : '#fff2b0' }); }, 220);
  burst(P.x, P.y - 14, boss ? 26 : 14, { sp: 70, up: 90, g: 120, life: 0.9, c: ['#ffe080', '#ffffff', boss ? '#ff8a30' : '#ffd040'] });
  if (boss) floatText(P.x, P.y - 34, L2('¡Victoria!', 'Victory!'), '#ffd040', true);
}
hookAround('gainXp', (next, n) => { const P = G.P, l = P ? P.lv : 0; const r = next(n); if (P && P.lv > l) v53Vic(1.1, false); return r; });
hookAfter('killMob', (r, m) => { if (m && m.boss && !m.v53) { m.v53 = 1; v53Vic(1.4, true); } });
hookAround('drawEnt', (next, e, cx, cy, ...a) => {
  const P = G.P; if (!P || e !== P || P.riding) return next(e, cx, cy, ...a);
  if (V53.por) {
    const k = (G.t - V53.por) / 0.7;
    if (k < 1.15) { const d0 = e.dir; e.dir = V53_DIRS[Math.floor(k * 12) % 4]; const a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * clamp(1.05 - k, 0, 1); try { return next(e, cx, cy + k * 5, ...a); } finally { ctx.globalAlpha = a0; e.dir = d0; } }
  }
  if (V53.vic) {
    const k = (G.t - V53.vic) / V53.vicD;
    if (k >= 0 && k < 1) { const d0 = e.dir; if (k < 0.36) e.dir = V53_DIRS[Math.floor(k / 0.36 * 4) % 4]; else e.dir = 'down'; const hop = Math.abs(Math.sin(k * Math.PI * 2)) * 5 * (1 - k * 0.4); try { return next(e, cx, cy + Math.round(hop), ...a); } finally { e.dir = d0; } }
    V53.vic = 0;
  }
  return next(e, cx, cy, ...a);
});
hookBefore('updatePlayer', () => { if (V53.por) return HOOK_SKIP; });
// la entrada a los portales pasa por dg5Go (Torre y tramos de las mazmorras)
hookAround('dg5Go', (next, i) => {
  const P = G.P; if (V53.porGo || !P || G.fading || V53.por || P.dead) return next(i);
  V53.por = G.t; sfx('magic');
  for (let i = 0; i < 3; i++) setTimeout(() => { if (G.P) addFx({ type: 'ring', x: G.P.x, y: G.P.y - 4, r: 30 - i * 7, dur: 0.55, col: ['#b070ff', '#7a4aff', '#e0b0ff'][i] }); }, i * 150);
  burst(P.x, P.y - 10, 22, { sp: 50, up: 40, g: -30, life: 0.8, c: ['#c890ff', '#8a5aff', '#ffffff'] });
  setTimeout(() => { V53.porGo = 1; try { next(i); } catch (er) { errOnce('v53por', er); } finally { V53.porGo = 0; V53.por = 0; } }, 700);
});
