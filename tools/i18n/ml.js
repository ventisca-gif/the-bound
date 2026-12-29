// ml.js — idiomas extra (7.52): portugués, japonés, turco, francés y alemán sobre el inglés.
// Va después de tr.js: el inglés de cada texto (rama LANG_EN de tr.js, segundo argumento de L2, pares [español, inglés],
// valores de EN_FIX, campos en/n_en… y frases en inglés sueltas) se numera y se envuelve:
//   "texto"            → LX(id, "texto")                      (devuelve la traducción del idioma elegido o el inglés)
//   `a ${x} b`         → (LT && LT[id] != null ? LFMT(LT[id], [x]) : `a ${x} b`)
// Las claves del catálogo son el inglés con las partes variables numeradas {0}, {1}… (igual que tr.js).
//   node ml.js apply <in.js> <out.js> <keys.json>   → código envuelto + lista de claves (el índice es el id)
//   node ml.js catalog <in.js> <keys.json>          → solo la lista de claves
// Los archivos llevan delante el comentario /*@F nombre*/ (lo pone build.py) para poder saltarse el registro de cambios.
const fs = require('fs'), path = require('path');
const acorn = require([path.join(__dirname, 'vendor', 'acorn.js'), '/opt/npm-tools/node_modules/acorn', 'acorn'].find(p => { try { require.resolve(p); return true; } catch (e) { return false; } }));
const SKIP_FILES = /^$/;   // (ninguno) — el registro de cambios (CHANGELOG) se salta abajo y se queda en inglés
const SKIP_CALLS = new Set(['RegExp', 'getElementById', 'querySelector', 'querySelectorAll', '$', '$$', 'getItem', 'setItem', 'removeItem', 'addEventListener', 'removeEventListener', 'getContext', 'createElement', 'sfx', 'setProperty', 'matchMedia', 'require', 'importScripts', 'fetch', 'errOnce', 'console', 'log', 'warn', 'error', 'hookBefore', 'hookAfter', 'hookAround', 'test', 'match', 'replace', 'split', 'startsWith', 'endsWith', 'includes', 'indexOf', 'classList', 'add', 'toggle', 'remove', 'contains', 'setAttribute', 'getAttribute', 'closest', 'drawImage', 'createLinearGradient', 'createRadialGradient', 'addColorStop']);
const ENW = /\b(the|you|your|and|of|to|is|with|for|it|this|that|are|on|in|an|my|be|not|can|will|have|from|at|by|or|all|get|go|here|what|who|me|we|our|its|has|was|no|yes|now|more|one|each|when|there)\b/;
const ESW = /\b(el|la|los|las|de|del|que|y|con|para|por|tu|tus|es|un|una|se|al|su|en|lo|mi|te|ya|muy|pero|como|más|aquí|hay|está|están|son)\b/;
const tplKey = n => n.quasis.map((q, i) => (q.value.cooked != null ? q.value.cooked : q.value.raw) + (i < n.expressions.length ? '{' + i + '}' : '')).join('');
const keyOf = n => n.type === 'Literal' ? n.value : tplKey(n);
const isStr = n => n && ((n.type === 'Literal' && typeof n.value === 'string') || n.type === 'TemplateLiteral');
function codey(s) {  // CSS, html sin texto, rutas, colores, ids…
  const p = s.replace(/\{\d+\}/g, ' ');
  if (!/[A-Za-zÀ-ÿ]{2,}/.test(p.replace(/<[^>]*>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' '))) return true;
  if (/^[\s\S]*\{[^}]*:[^}]*\}/.test(p) && /[;{]/.test(p) && /[a-z-]+\s*:\s*[^;]+;/.test(p)) return true;   // CSS
  if (/^\s*[@#.][\w-]+\s*\{/.test(p) || /^data:|^https?:|\.(png|js|json|webp|mp3|ogg)$/.test(p.trim())) return true;
  if (/^[a-z][a-zA-Z0-9_]*$/.test(p.trim()) && !/\s/.test(p)) return 'lower';   // id o palabra suelta en minúscula
  if (/^[\w-]+(:[\w-]+)+$/.test(p.trim()) || /^#[0-9a-f]{3,8}$/i.test(p.trim()) || /^rgba?\(|^hsla?\(|^(linear|radial|conic)-gradient/.test(p.trim())) return true;
  if (/^\s*<[^>]+>\s*$/.test(s) && !/(title|placeholder|alt|aria-label)="/.test(s)) return true;
  return false;
}
const spanish = s => /[áéíóúñ¿¡]/.test(s) || ESW.test(s.toLowerCase());
const english = s => { const p = s.replace(/<[^>]*>/g, ' ').replace(/\{\d+\}/g, ' '); return !/[áéíóúñ¿¡]/.test(p) && ENW.test(p) && !ESW.test(p) && /\s/.test(p.trim()); };

function run(src) {
  const files = []; const ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'script', allowHashBang: true, allowReturnOutsideFunction: true, onComment: (b, t, s) => { if (b) { const m = t.match(/^@F (\S+)$/); if (m) files.push([s, m[1]]); } } });
  const fileAt = pos => { let lo = 0, hi = files.length - 1, r = ''; while (lo <= hi) { const mid = (lo + hi) >> 1; if (files[mid][0] <= pos) { r = files[mid][1]; lo = mid + 1; } else hi = mid - 1; } return r; };
  const T = new Map();   // start → nodo a envolver
  const want = (n, strict) => { if (!isStr(n) || T.has(n.start)) return; const k = keyOf(n), c = codey(k); if (c === true) return; if (c === 'lower' && strict) return; if (k.length > 6000) return; if (SKIP_FILES.test(fileAt(n.start))) return; T.set(n.start, n); };
  function harvest(e) {   // rama inglesa: literales y lo que cuelga de arrays, objetos, ternarios y sumas
    if (!e) return;
    if (isStr(e)) return want(e, false);
    if (e.type === 'ArrayExpression') return e.elements.forEach(harvest);
    if (e.type === 'ObjectExpression') return e.properties.forEach(p => p.type === 'Property' && harvest(p.value));
    if (e.type === 'ConditionalExpression') { harvest(e.consequent); harvest(e.alternate); return; }
    if (e.type === 'LogicalExpression' || (e.type === 'BinaryExpression' && e.operator === '+')) { harvest(e.left); harvest(e.right); return; }
    if (e.type === 'SequenceExpression') return harvest(e.expressions[e.expressions.length - 1]);
  }
  const isLangEn = t => t && ((t.type === 'Identifier' && t.name === 'LANG_EN') || (t.type === 'LogicalExpression' && t.operator === '&&' && isLangEn(t.right)) || (t.type === 'UnaryExpression' && false));
  const skipped = new Set();   // literales que no se tocan (argumentos de funciones del sistema, claves…)
  (function visit(node, parent, key) {
    if (!node || typeof node.type !== 'string') return;
    if (node.type === 'TaggedTemplateExpression') return;
    if (node.type === 'VariableDeclarator' && node.id && /^(CHANGELOG|CHANGELOG_PLAY)$/.test(node.id.name)) return;
    if (node.type === 'ConditionalExpression' && isLangEn(node.test)) harvest(node.consequent);
    if (node.type === 'ConditionalExpression' && node.test.type === 'UnaryExpression' && node.test.operator === '!' && isLangEn(node.test.argument)) harvest(node.alternate);
    if (node.type === 'CallExpression' && node.callee.type === 'Identifier' && node.callee.name === 'L2' && node.arguments.length >= 2) harvest(node.arguments[1]);
    if (node.type === 'CallExpression') { const c = node.callee, n = c.type === 'Identifier' ? c.name : c.type === 'MemberExpression' && !c.computed ? c.property.name : ''; if (SKIP_CALLS.has(n)) node.arguments.forEach(a => isStr(a) && skipped.add(a.start)); }
    if (node.type === 'ArrayExpression' && node.elements.length === 2 && isStr(node.elements[0]) && isStr(node.elements[1])) {
      const a = keyOf(node.elements[0]), b = keyOf(node.elements[1]);
      if (a !== b && spanish(a) && !spanish(b) && !codey(b)) want(node.elements[1], false);
    }
    // 8.67: nombres cortos de las técnicas del Transmutador ({ n: [es, en], ico } y nxFicha): sin tilde no se reconocían como español
    if (node.type === 'ObjectExpression') { const P = q => node.properties.find(p => p.key && p.key.name === q), n = P('n'); if (n && P('ico') && P('run') && n.value.type === 'ArrayExpression' && n.value.elements.length === 2) want(n.value.elements[1], false); }
    if (node.type === 'ArrayExpression' && node.elements.length >= 9 && node.elements.every(Boolean)) { const E = node.elements; if (isStr(E[0]) && isStr(E[1]) && [2, 3, 4, 6].every(i => E[i].type === 'Literal' && typeof E[i].value === 'number') && isStr(E[5]) && isStr(E[8])) want(E[1], false); }
    if (node.type === 'Property' && isStr(node.value)) {
      const kn = node.key.type === 'Identifier' ? node.key.name : typeof node.key.value === 'string' ? node.key.value : '';
      if (/^(en|n_en|d_en|t_en|en\d|[a-z]+En|[a-z]+_en)$/.test(kn)) want(node.value, false);
      else if (node.key.type === 'Literal' && kn.length > 12 && spanish(kn) && !node.computed) want(node.value, false);   // tablas español → inglés (EN_FIX)
    }
    if (isStr(node) && !(parent && (parent.type === 'Property' || parent.type === 'MethodDefinition') && key === 'key') && !(parent && parent.type === 'MemberExpression' && key === 'property') && !(parent && parent.type === 'ExpressionStatement' && parent.directive) && !skipped.has(node.start)) {
      const k = keyOf(node); if (k.length < 4000 && english(k) && !codey(k)) want(node, true);
    }
    for (const k in node) { if (k === 'type' || k === 'start' || k === 'end') continue; const v = node[k]; if (Array.isArray(v)) { for (const c of v) if (c && typeof c.type === 'string') visit(c, node, k); } else if (v && typeof v.type === 'string') visit(v, node, k); }
  })(ast, null, null);
  for (const s of skipped) T.delete(s);
  return [...T.values()].sort((a, b) => a.start - b.start);
}

const mode = process.argv[2];
const src = fs.readFileSync(process.argv[3], 'utf8');
const N = run(src);
const K = [], KI = new Map(); const idOf = k => { let i = KI.get(k); if (i === undefined) { i = K.length; K.push(k); KI.set(k, i); } return i; };
if (mode === 'catalog') { for (const n of N) idOf(keyOf(n)); fs.writeFileSync(process.argv[4], JSON.stringify(K)); console.log('catalog', K.length); }
else if (mode === 'apply') {
  function emit(a, b) { let out = '', i = a; for (const n of N) { if (n.start < i || n.end > b) continue; out += src.slice(i, n.start) + gen(n); i = n.end; } return out + src.slice(i, b); }
  function gen(n) {
    const id = idOf(keyOf(n));
    if (n.type === 'Literal') return `LX(${id},${src.slice(n.start, n.end)})`;
    let es = '`'; n.quasis.forEach((q, j) => { es += q.value.raw; if (j < n.expressions.length) es += '${' + emit(n.expressions[j].start, n.expressions[j].end) + '}'; }); es += '`';
    if (!n.expressions.length) return `LX(${id},${es})`;
    return `(LT&&LT[${id}]!=null?LFMT(LT[${id}],[${n.expressions.map(e => emit(e.start, e.end)).join(',')}]):${es})`;
  }
  fs.writeFileSync(process.argv[4], emit(0, src.length)); fs.writeFileSync(process.argv[5], JSON.stringify(K));
  console.log('idiomas extra: textos', N.length, 'claves', K.length);
}
