// ============================================================
// 8.46 (solo APK) · BATERÍA DEL BRAZALETE. Sergio: «3 minutos de batería… una barra debajo de la de maná… se recupera en unos
// 50 segundos por completo… depende cuánta batería tengas puedes usar las formas».
// Transformado gasta 100 % en 3 min; en forma humana se recarga (50 s desde cero, menos si quedaba). Si se agota vuelves a forma
// humana y el reloj se queda en rojo hasta llenarse. P.tmBat: 0-100 (sin definir = llena); P.tmBatV: 1 = agotada, esperando.
// ============================================================
SAVEKEYS.push('tmBat', 'tmBatV');
// 8.87: 5 min con el Brazalete Génesis (nivel 700, …_v887b_genesis.js). 8.54: las mejoras del Brazalete dan más segundos, recarga más corta y transformarse otra vez sin llegar al 100 %
const tmbUso = P => (genNv(P) ? 300 : 180) + 20 * bzMej(P, 'bat'), tmbCarga = P => 50 - 5 * bzMej(P, 'bat'), tmbTope = P => [100, 80, 65, 50][bzMej(P, 'cambio')];
function tmbPct(P) { const v = P.tmBat; return typeof v === 'number' && v >= 0 ? Math.min(100, v) : 100; }
function tmbSeg(P) { return Math.ceil(tmActive(P) ? tmbPct(P) / 100 * tmbUso(P) : Math.max(0, (P.tmBatV ? tmbTope(P) : 100) - tmbPct(P)) / 100 * tmbCarga(P)); }   // segundos que quedan de forma o para llenarse
let tmbAviso = 0;
hookAfter('updatePlayer', (_, dt) => { const P = G.P; if (!(dt > 0) || !P || P.cls !== 'transmutador') return; const v = tmbPct(P);
  if (tmActive(P)) { P.tmBat = Math.max(0, v - 100 * dt / tmbUso(P)); const s = tmbSeg(P);
    if (P.tmBat <= 0) { P.tmBatV = 1; tmbAviso = 0; tmApply(P, false); tmPickOpen(false); burst(P.x, P.y - 12, 20, { sp: 60, up: 35, life: 0.5, c: ['#ff3a2a', '#ff8a5a', '#ffffff'] }); sfx('deny'); toast('\uD83D\uDD0B ' + L2('Batería agotada. El Brazalete estará listo en', 'Battery empty. The Bracelet will be ready in') + ' ' + tmbSeg(P) + ' s', 'warn', 5); }
    else if (s <= 30 && tmbAviso < 1) { tmbAviso = 1; sfx('ui'); toast('\uD83D\uDD0B ' + L2('Queda poca batería: 30 segundos.', 'Low battery: 30 seconds left.'), 'warn', 4); }
    else if (s <= 10 && tmbAviso < 2) { tmbAviso = 2; sfx('ui'); toast('\uD83D\uDD0B ' + L2('10 segundos de batería.', '10 seconds of battery.'), 'warn', 3); }
    else if (s > 30) tmbAviso = 0;
  } else if (v < 100) { P.tmBat = Math.min(100, v + 100 * dt / tmbCarga(P)); if (P.tmBat >= tmbTope(P) && P.tmBatV) { P.tmBatV = 0; sfx('buff'); toast('\uD83D\uDD0B ' + L2('Brazalete listo: ya puedes transformarte.', 'Bracelet ready: you can transform again.'), 'info', 3); } } });
// agotada: no se puede transformar hasta que se llene (quitarse la forma siempre se puede)
hookBefore('tmToggle', P => { if (P && P.cls === 'transmutador' && !P.tmFire && P.tmBatV) { toast('\uD83D\uDD0B ' + L2('El Brazalete se está recargando', 'The Bracelet is recharging') + ': ' + tmbSeg(P) + ' s', 'warn', 2); return HOOK_SKIP; } });
// ---------- barra bajo el maná, reloj en rojo y aviso en el dial ----------
{ const st = document.createElement('style'); st.textContent = `
#tmbat{height:.98em;border-color:#6fae2c;background:linear-gradient(#070a08,#16201a);overflow:visible;width:12.9em}
#tmbat::after{content:'';position:absolute;right:-.5em;top:22%;height:56%;width:.3em;background:#6fae2c;border-radius:0 .2em .2em 0;box-shadow:0 0 0 1px var(--ink)}
#tmbat i{background:linear-gradient(#dcff94,#8ede2e 45%,#4c8c18)}#tmbat b{font-size:.7em}
#tmbat.poca i{background:linear-gradient(#ffd0a0,#ff8a2a 45%,#b04a08)}#tmbat.cero{border-color:#c03a2a}#tmbat.cero::after{background:#c03a2a}#tmbat.cero i{background:linear-gradient(#ff9a8a,#e03a2a 45%,#8a1410)}
#tmbat.poca{animation:tmbat .7s steps(2,jump-none) infinite}@keyframes tmbat{50%{filter:brightness(1.6)}}
body.tmbat #tracker{margin-top:1.25em}
#tmControls [data-tm-main].sinbat{filter:drop-shadow(0 0 5px #e03a2a99)}#tmControls [data-tm-main].sinbat canvas{filter:hue-rotate(-92deg) saturate(1.5) brightness(.8)}
#tmControls [data-tm-main][data-seg]::before{content:attr(data-seg);position:absolute;inset:0;display:grid;place-items:center;z-index:1;color:#fff;font-weight:bold;font-size:17px;text-shadow:0 0 3px #000,0 2px 2px #000}
.core-bat{display:inline-block;margin-left:8px;color:#c8ff6a}.core-bat.cero{color:#ff8a7a}`; document.head.appendChild(st); }
hookAfter('updateHUD', () => { const P = G.P; let el = document.getElementById('tmbat'); const on = P && P.cls === 'transmutador' && P.tmIni !== 1; if (document.body.classList.contains('tmbat') !== !!on) document.body.classList.toggle('tmbat', !!on); if (!on) { if (el) el.remove(); return; }
  if (!el) { const mp = document.getElementById('mpbar'); if (!mp) return; el = document.createElement('div'); el.id = 'tmbat'; el.className = 'bar'; el.innerHTML = '<i></i><b></b>'; mp.after(el); }
  const v = tmbPct(P), act = tmActive(P), s = tmbSeg(P), t = Math.round(v) + ' %' + (act ? ' \xB7 ' + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') : v < 100 ? ' \xB7 ' + s + ' s' : ''), c = 'bar' + (P.tmBatV ? ' cero' : act && s <= 30 ? ' poca' : '');
  if (el._t !== t) { el._t = t; el.lastChild.textContent = t; el.firstChild.style.width = v.toFixed(1) + '%'; } if (el.className !== c) el.className = c;
  const m = document.querySelector('#tmControls [data-tm-main]'), q = P.tmBatV ? 1 : 0; if (m) { if (m.classList.contains('sinbat') !== !!q) m.classList.toggle('sinbat', !!q); if (q) { if (m.dataset.seg !== String(s)) m.dataset.seg = s; } else if (m.dataset.seg) delete m.dataset.seg; }
  const D = document.querySelector('#tmPick.core-dial .core-title'); if (!D) return; let b = D.querySelector('.core-bat'); if (!b) { b = document.createElement('span'); D.append(b); } const T = '\uD83D\uDD0B ' + t, k = 'core-bat' + (q ? ' cero' : ''); if (b.textContent !== T) b.textContent = T; if (b.className !== k) b.className = k;
  const go = document.querySelector('#tmPick .core-confirm'); if (go) { if (q) { if (!go.disabled) go.dataset.ant = go.textContent; go.disabled = true; const x = L2('Recargando', 'Recharging') + ' \xB7 ' + s + ' s'; if (go.textContent !== x) go.textContent = x; } else if (go.dataset.ant) { go.textContent = go.dataset.ant; go.disabled = false; delete go.dataset.ant; } } });
