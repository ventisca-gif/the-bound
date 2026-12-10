// ================= 7.80: ATAJO PARA DIBUJAR NPC SENCILLOS =================
// drawEnt tiene 67 capas antiguas y ~35 ganchos; para un NPC normal casi ninguna hace nada, pero todas se ejecutan en
// cada imagen (~0,18 ms por NPC a CPU×4, unos 6 ms por imagen en Albor). Los NPC sencillos se dibujan directamente con
// el drawEnt original (DE_BASE, src/51a_de_base.js).
// Para no depender de revisar a mano cada capa, el atajo se verifica solo: al ver un NPC (y luego cada ~2 s) se graba
// lo que dibujarían todas las capas y lo que dibuja el atajo, sin pintar nada; si no es idéntico (mismas imágenes, misma
// posición, misma transparencia y mezcla), ese NPC sigue por el camino de siempre. Ej.: el paraguas de Japón con lluvia.
const V780 = { on: 1, pass: 0, rec: null, chk: 0 };
const V780_OPS = ['drawImage', 'fillRect', 'strokeRect', 'clearRect', 'fillText', 'strokeText', 'fill', 'stroke', 'beginPath', 'moveTo', 'lineTo', 'arc', 'ellipse', 'rect', 'save', 'restore', 'translate', 'scale', 'rotate', 'setTransform', 'transform', 'putImageData', 'createRadialGradient', 'createLinearGradient', 'clip', 'quadraticCurveTo', 'bezierCurveTo', 'closePath', 'drawFocusIfNeeded'];
function v780Record(f) { const saved = {}, L = []; V780.rec = L; ctx.save();
  for (const k of V780_OPS) { saved[k] = Object.prototype.hasOwnProperty.call(ctx, k) ? ctx[k] : undefined;
    ctx[k] = function () { const a = [k, ctx.globalAlpha, ctx.globalCompositeOperation, ctx.filter]; for (let i = 0; i < arguments.length; i++) a.push(arguments[i]); L.push(a); if (k === 'createRadialGradient' || k === 'createLinearGradient') return { addColorStop() { } }; }; }
  try { f(); } catch (e) { L.push(['ERR']); }
  finally { for (const k of V780_OPS) { if (saved[k] === undefined) delete ctx[k]; else ctx[k] = saved[k]; } V780.rec = null; ctx.restore(); }
  return L; }
function v780Same(A, B) { if (A.length !== B.length) return false; for (let i = 0; i < A.length; i++) { const a = A[i], b = B[i]; if (a.length !== b.length) return false; for (let j = 0; j < a.length; j++) if (a[j] !== b[j]) return false; } return true; }
function v780Check(e, cx, cy) { const rnd = Math.random; let nr = 0; const seed = () => { let z = 9; nr = 0; Math.random = () => { nr++; return (z = z * 16807 % 2147483647) / 2147483647; }; };
  let full, base, rf = 0, rb = 0, pf = 0, pb = 0, npt = 0; V780.pass = 1; const np = () => npt + (G.fx ? G.fx.length : 0); const P0 = window.part; window.part = function () { npt++; return P0.apply(this, arguments); };
  try { seed(); pf = np(); full = v780Record(() => drawEnt(e, cx, cy)); rf = nr; pf = np() - pf; seed(); pb = np(); base = v780Record(() => { FRC.npc = true; try { DE_BASE(e, cx, cy); } finally { FRC.npc = false; } }); rb = nr; pb = np() - pb; }
  finally { V780.pass = 0; Math.random = rnd; window.part = P0; }
  // también cuenta las tiradas de dado y las partículas: si las capas completas sueltan algo, ese NPC no usa el atajo
  e._v780ok = full.length > 0 && rf === rb && pf === pb && v780Same(full, base); e._v780T = G.t + 1.6 + Math.random() * 0.8; V780.chk++; }
hookBefore('drawEnt', function (e, cx, cy) {
  if (V780.pass || !V780.on || !e || e.type !== 'npc') return;
  if (!(e._v780T > G.t && e._v780T - G.t < 3)) v780Check(e, cx, cy);
  if (!e._v780ok) return;
  FRC.npc = true; try { DE_BASE(e, cx, cy); } finally { FRC.npc = false; } return HOOK_SKIP; });
