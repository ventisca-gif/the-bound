// ================= 7.20: arreglos de copiar y del top repetido =================
// 1) «Copiar» no copiaba en la app de Android: navigator.clipboard suele estar bloqueado en el WebView (y más dentro del
//    marco de la actualización). Ahora se copia primero con un textarea + execCommand('copy'), que sí funciona, y si no,
//    con el portapapeles moderno. Vale para todos los botones de copiar (código de cuenta, nube, héroe, enlaces).
function tbCopyText(text) {
  try {
    const ta = document.createElement('textarea'); ta.value = String(text); ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:0;font-size:16px';
    document.body.appendChild(ta); ta.focus(); ta.select(); try { ta.setSelectionRange(0, ta.value.length); } catch (e) { }
    const ok = document.execCommand && document.execCommand('copy'); ta.remove(); return !!ok;
  } catch (e) { return false; }
}
{ const nav = navigator, orig = nav.clipboard && nav.clipboard.writeText ? nav.clipboard.writeText.bind(nav.clipboard) : null;
  const writeText = t => tbCopyText(t) ? Promise.resolve() : (orig ? orig(t) : Promise.reject(new Error('copy')));
  try { if (nav.clipboard) Object.defineProperty(nav.clipboard, 'writeText', { value: writeText, configurable: true, writable: true });
    else Object.defineProperty(nav, 'clipboard', { value: { writeText }, configurable: true }); } catch (e) { } }

// 2) El top repetía al mismo jugador: el invitado tenía un identificador por instalación (thebound.dev), así que al
//    reinstalar o bajar la partida salía otra fila. Ahora cada héroe guarda su propio identificador (P.tbid, va en la
//    partida, en la nube y en el código) y el del invitado sale de su héroe. Además, al mostrar el top se juntan las filas
//    que son el mismo jugador (mismo nombre, clase y nivel, o el mismo aspecto, clase y nivel desde el nivel 10).
SAVEKEYS.push('tbid');
hookBefore('initPlayerRuntime', P => { if (P && !(typeof P.tbid === 'string' && /^[a-z0-9]{8,16}$/.test(P.tbid))) P.tbid = (Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2)).slice(0, 12); });
const V720_DEV = { t: -1, v: '' };
hookAfter('hrsDevice', d => { const now = Date.now(); if (now - V720_DEV.t < 4000) return V720_DEV.v || d; V720_DEV.t = now; V720_DEV.v = '';
  try { for (const v of accSlots('')) { if (!v) continue; const m = /"tbid":"([a-z0-9]{8,16})"/.exec(v); if (m) { V720_DEV.v = 'h' + m[1]; break; } } } catch (e) { }
  return V720_DEV.v || d; });
hookAfter('hrsRows', res => { if (!res || !Array.isArray(res.arr)) return; const seen = new Map(), out = [];
  const norm = s => String(s || '').trim().toLowerCase();
  for (const e of res.arr) {
    const k1 = norm(e.n) + '|' + (e.c || '') + '|' + (e.lv | 0), k2 = e.k && (e.lv | 0) >= 10 ? 'k|' + e.k + '|' + (e.c || '') + '|' + (e.lv | 0) : null;
    const dup = seen.get(k1) || (k2 && seen.get(k2));
    if (dup) { if (e.id === res.cur) { out[out.indexOf(dup)] = e; seen.set(k1, e); if (k2) seen.set(k2, e); } continue; }
    seen.set(k1, e); if (k2) seen.set(k2, e); out.push(e); }
  res.arr = out; return res; });
