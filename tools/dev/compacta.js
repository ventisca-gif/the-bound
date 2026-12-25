// compacta.js — quita comentarios y espacios que sobran del juego compilado (lo usa build.py). El código de src/ no cambia.
//   node tools/dev/compacta.js <in.js> <out.js>
// Solo toca lo que hay ENTRE las piezas (tokens) del programa: los textos, plantillas y expresiones regulares quedan igual, y los
// saltos de línea se conservan donde los hay (importan en JavaScript). Al final vuelve a leer el resultado y exige las mismas
// piezas, en el mismo orden y con los mismos saltos: si algo no coincide, sale con error y build.py se detiene.
const fs = require('fs'), path = require('path');
const acorn = require([path.join(__dirname, '..', 'i18n', 'vendor', 'acorn.js'), '/opt/npm-tools/node_modules/acorn', 'acorn'].find(p => { try { require.resolve(p); return true; } catch (e) { return false; } }));
const src = fs.readFileSync(process.argv[2], 'utf8'), NL = /[\n\r\u2028\u2029]/, ID = /[\w$\u0080-\uffff\\]/;
// parse (y no solo tokenizer) para que distinga bien las divisiones de las expresiones regulares
function pieces(s) { const T = []; acorn.parse(s, { ecmaVersion: 'latest', onToken: t => T.push(t.start, t.end) }); return T; }
const A = pieces(src), out = []; let last = 0, prevRe = false;
for (let i = 0; i < A.length; i += 2) {
  const a = A[i], b = A[i + 1], gap = src.slice(last, a);
  if (gap) {
    const p = last ? src[last - 1] : '', q = src[a] || '';
    if (NL.test(gap)) out.push('\n');
    else if ((ID.test(p) || prevRe) && ID.test(q) || p === q && '+-/&|<>=*?.'.includes(p) || p === '/' || q === '/' || /[\d.]/.test(p) && q === '.' || '<-!'.includes(p) && '!->'.includes(q) || p === '?' && /[\d.]/.test(q)) out.push(' ');
  }
  out.push(src.slice(a, b)); last = b; prevRe = src[a] === '/' && b - a > 1;
}
const res = out.join('').replace(/^\n/, ''), B = pieces(res);
if (A.length !== B.length) throw new Error('compacta: distinto número de piezas');
let la = 0, lb = 0;
for (let i = 0; i < A.length; i += 2) {
  if (src.slice(A[i], A[i + 1]) !== res.slice(B[i], B[i + 1])) throw new Error('compacta: pieza distinta en ' + A[i]);
  if (i && NL.test(src.slice(la, A[i])) !== NL.test(res.slice(lb, B[i]))) throw new Error('compacta: salto de línea distinto en ' + A[i]);
  la = A[i + 1]; lb = B[i + 1];
}
fs.writeFileSync(process.argv[3], res);
console.log('compactado:', (src.length / 1e6).toFixed(2), '->', (res.length / 1e6).toFixed(2), 'MB,', A.length / 2, 'piezas iguales');
