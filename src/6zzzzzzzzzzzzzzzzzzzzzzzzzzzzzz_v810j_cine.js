// ============================================================
// 8.10: cinemáticas de la historia (Libro del Vínculo) más vivas, sin tocar sus escenas:
//  · franjas de cine que entran y salen suaves al cambiar de escena,
//  · viñeta de luz (precalculada una vez, sin degradados por fotograma),
//  · motas de luz que flotan delante con paralaje (unos pocos rectángulos: nada pesado),
//  · el texto aparece con un fundido corto y un leve desplazamiento.
// Todas las escenas (también las que añadan otros archivos a CN_SC) se envuelven al empezar una cinemática.
// ============================================================
const CNX = { vig: null };
function cnxVignette() { if (CNX.vig) return CNX.vig; const c = mkCanvas(CN_W, CN_H), g = c.getContext('2d'), r = g.createRadialGradient(CN_W / 2, CN_H / 2, CN_H * 0.35, CN_W / 2, CN_H / 2, CN_W * 0.62);
  r.addColorStop(0, 'rgba(0,0,0,0)'); r.addColorStop(1, 'rgba(0,0,0,0.42)'); g.fillStyle = r; g.fillRect(0, 0, CN_W, CN_H); return (CNX.vig = c); }
function cnxMotes(x, t, warm) { for (let i = 0; i < 14; i++) { const sp = 4 + cnRnd(i + 7) * 7, X = (cnRnd(i) * CN_W + t * sp * (i % 2 ? 1 : 0.6)) % CN_W, Y = (cnRnd(i + 30) * CN_H + Math.sin(t * 0.7 + i) * 6 - t * (1.5 + (i % 3))) % CN_H;
    const y = Y < 0 ? Y + CN_H : Y, a = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(t * 2 + i * 1.7)); x.globalAlpha = a; cnR(x, warm ? '#ffe8b0' : '#e8f0ff', X, y, i % 4 ? 1 : 2, i % 4 ? 1 : 2); } x.globalAlpha = 1; }
function cnxWrapAll() { if (typeof CN_SC !== 'object') return; for (const k in CN_SC) { const f = CN_SC[k]; if (typeof f !== 'function' || f.cnx) continue;
  const w = function (x, t, pr, ch) { f.call(this, x, t, pr, ch); try { x.drawImage(cnxVignette(), 0, 0); cnxMotes(x, t, k !== 'nieve'); // franjas que entran y salen
      const D = CINE.list[CINE.i] ? cnDur(CINE.list[CINE.i]) : 5, e = Math.max(0, 1 - t / 0.7, (t - (D - 0.6)) / 0.6), bar = Math.round(6 + Math.min(1, e) * 10); if (bar > 6) { cnR(x, '#000', 0, 0, CN_W, bar); cnR(x, '#000', 0, CN_H - bar, CN_W, bar); } } catch (e) { } };
  w.cnx = 1; CN_SC[k] = w; } }
hookBefore('cinePlay', () => { try { cnxWrapAll(); } catch (e) { errOnce('cnx', e); } });
// el texto entra con un fundido corto
hookAfter('cinePlay', () => { if (document.getElementById('cnxCss')) return; const st = document.createElement('style'); st.id = 'cnxCss';
  st.textContent = '#cineT{animation:cnxT .45s ease-out}@keyframes cnxT{from{opacity:0;transform:translateY(.4em)}to{opacity:1;transform:none}}#cine.cine-illustrated #cineT{animation:cnxT2 .45s ease-out}@keyframes cnxT2{from{opacity:0}to{opacity:1}}'; document.head.appendChild(st); });
