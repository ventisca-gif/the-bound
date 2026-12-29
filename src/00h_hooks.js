// ================= 6.12: GANCHOS (sin apilar más capas) =================
// Hasta la 6.11 cada sistema nuevo envolvía una función global (`calcStats = function () { const r = _cs(...); ... }`).
// Funciona, pero algunas ya tienen 40-70 capas y cada cambio es más fácil que rompa algo. Desde la 6.12 lo nuevo se
// registra aquí y src/zz_hooks_fin.js instala UNA sola capa por función cuando ya ha cargado todo el juego, así que
// se comporta igual que una envoltura más añadida al final (la más externa), pero sin crecer la pila.
//
//   hookBefore('hbGather', (job) => { ...; return HOOK_SKIP; })   // HOOK_SKIP: no se ejecuta la función ni lo demás
//   hookAfter('calcStats', (S, P) => { S.atk *= 1.1; })            // recibe (resultado, ...argumentos); si devuelve
//                                                                  // algo distinto de undefined, sustituye el resultado
//   hookAround('pickFish', (next, hab) => Math.random() < .5 ? miPez() : next(hab))   // control total
//
// Orden: antes → alrededor (el primero registrado es el más externo) → función → después, en orden de registro.
// Un gancho que falla no rompe el juego: se avisa una vez (errOnce) y se sigue con el resto.
// Solo sirve para funciones globales declaradas con `function` (las `const f = () =>` no se pueden enganchar).
// 8.64: los objetos de un mapa que cumplen algo (hogueras, focos de calor…), sin recorrer miles en cada fotograma. Se repasa una vez por segundo.
const OBJS_SI = new Map();
function objsSi(M, k, f) { const t = performance.now(), n = M.objs.length; let c = OBJS_SI.get(k); if (!c || c.M !== M || c.o !== M.objs || c.n !== n || t - c.t > 1000) { c = { M, o: M.objs, n, t, L: M.objs.filter(f) }; OBJS_SI.set(k, c); } return c.L; }
const HOOK_SKIP = Object.freeze({ hookSkip: true });
const HOOKS = {};
let HOOKS_LIVE = false;
function hookReg(kind, name, fn) {
  if (typeof fn !== 'function') throw new Error('hook ' + name + ': falta la función');
  const H = HOOKS[name] || (HOOKS[name] = { before: [], around: [], after: [], base: null });
  H[kind].push(fn); if (HOOKS_LIVE && !H.base) hookInstall(name); return fn;
}
const hookBefore = (name, fn) => hookReg('before', name, fn);
const hookAfter = (name, fn) => hookReg('after', name, fn);
const hookAround = (name, fn) => hookReg('around', name, fn);
function hookWarn(name, e) { try { if (typeof errOnce === 'function') errOnce('hook ' + name, e); else console.warn('hook ' + name, e); } catch (x) { } }
function hookInstall(name) {
  const H = HOOKS[name]; if (!H || H.base) return;
  const base = globalThis[name]; if (typeof base !== 'function') { hookWarn(name, new Error('no es una función global')); return; }
  H.base = base;
  // 7.71: sin crear cierres ni copias de argumentos en cada llamada cuando no hace falta (drawEnt pasa por aquí cientos
  // de veces por fotograma con ~30 ganchos). Mismo orden y mismo comportamiento ante errores que antes.
  const BF = H.before, AR = H.around, AF = H.after;
  const fcall = (f, self, x, a) => { switch (a.length) { case 0: return f.call(self, x); case 1: return f.call(self, x, a[0]); case 2: return f.call(self, x, a[0], a[1]);
    case 3: return f.call(self, x, a[0], a[1], a[2]); case 4: return f.call(self, x, a[0], a[1], a[2], a[3]); default: return f.call(self, x, ...a); } };
  const run = (k, self, args) => { if (k >= AR.length) return base.apply(self, args); const f = AR[k];
    // 8.58: si el gancho ya llamó a `next`, un error no vuelve a ejecutar la función (repetía muertes, oro y experiencia ×2 por gancho)
    let st = 0, res, err; const next = function () { st = 1; try { return res = run(k + 1, self, arguments); } catch (e) { st = 2; err = e; throw e; } };
    try { return fcall(f, self, next, args); } catch (e) { if (st === 2 && e === err) throw e; hookWarn(name, e); return st ? res : run(k + 1, self, args); } };
  const disp = function () {
    const self = this, a = arguments;
    for (let i = 0; i < BF.length; i++) { let v; try { v = BF[i].apply(self, a); } catch (e) { hookWarn(name, e); } if (v === HOOK_SKIP) return undefined; }
    let r = AR.length ? run(0, self, a) : base.apply(self, a);
    for (let i = 0; i < AF.length; i++) { try { const v = fcall(AF[i], self, r, a); if (v !== undefined) r = v; } catch (e) { hookWarn(name, e); } }
    return r;
  };
  disp.hookOf = name; globalThis[name] = disp;
}
function hooksInstallAll() { HOOKS_LIVE = true; for (const name in HOOKS) hookInstall(name); }
