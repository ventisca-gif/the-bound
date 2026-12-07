// 7.52 · Idiomas extra (portugués, japonés, turco, francés y alemán). La traducción va en tools/i18n/<idioma>.json y la
// carga tools/i18n/lang_pre.js (LANG, LT, LX). Aquí:
//  · el rótulo pixelado (textSprite, letra de 3×5) con las letras de esos idiomas: acentos de pt/fr/de/tr y, en japonés,
//    los kana y kanji con la letra del sistema (la de 3×5 no los tiene);
//  · los textos que llegan enteros a la pantalla sin pasar por LX (nombres armados en datos) se buscan tal cual (i18nRun)
//    al pintarse en el lienzo o en un panel;
//  · globos de diálogo más estrechos en japonés (cada carácter ocupa el doble).
if (typeof FONT !== 'undefined') Object.assign(FONT.acc, { 'À': 'A', 'Â': 'A', 'Ã': 'A', 'Ä': 'A', 'Ç': 'C', 'È': 'E', 'Ê': 'E', 'Ë': 'E', 'Î': 'I', 'Ï': 'I', 'İ': 'I', 'Ô': 'O', 'Õ': 'O', 'Ö': 'O', 'Ù': 'U', 'Û': 'U', 'Ş': 'S', 'Ğ': 'G', 'Œ': 'O', 'Ÿ': 'Y' });
const JA_RX = /[　-鿿＀-￯]/;
const JA_SPR = new Map();
hookAround('textSprite', (next, str, col = '#ffffff', out = '#1a1218', scale = 1) => {
  str = i18nRun(String(str));
  if (!JA_RX.test(str)) return next(str, col, out, scale);
  const key = str + '|' + col + '|' + out; let s = JA_SPR.get(key); if (s) return s;
  const m = document.createElement('canvas').getContext('2d'); m.font = '8px sans-serif'; const w = Math.ceil(m.measureText(str).width) + 2;
  const c = document.createElement('canvas'); c.width = w + 2; c.height = 11; const g = c.getContext('2d'); g.font = '8px sans-serif'; g.textBaseline = 'top';
  if (out) { g.fillStyle = out; for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.fillText(str, 2 + dx, 1 + dy); }
  g.fillStyle = col; g.fillText(str, 2, 1);
  if (JA_SPR.size > 300) JA_SPR.clear(); JA_SPR.set(key, c); return c;
});
if (LANG === 'ja') hookAround('drawBubble', (next, str, x, y) => {   // líneas de unos 11 caracteres (la función corta a 22)
  const words = String(str).split(' '), out = []; let ln = '';
  for (const w of words) { if (ln && (ln + w).length > 11) { out.push(ln); ln = w; } else ln += w; }
  if (ln) out.push(ln); return next(out.map(l => l + '　'.repeat(Math.max(0, 11 - l.length))).join(' '), x, y);
});
if (LT) {
  const CP = CanvasRenderingContext2D.prototype;
  for (const fn of ['fillText', 'strokeText', 'measureText']) { const o = CP[fn]; CP[fn] = function (t, ...a) { return o.call(this, typeof t === 'string' ? i18nRun(t) : t, ...a); }; }
  const trHtml = h => typeof h === 'string' && h.length < 400000 ? h.replace(/(^|>)([^<>]+)(?=<|$)/g, (m, a, t) => a + i18nRun(t)) : h;
  const D = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
  if (D && D.set) Object.defineProperty(Element.prototype, 'innerHTML', { configurable: true, enumerable: D.enumerable, get: D.get, set(v) { D.set.call(this, trHtml(v)); } });
  const IA = Element.prototype.insertAdjacentHTML; Element.prototype.insertAdjacentHTML = function (p, h) { return IA.call(this, p, trHtml(h)); };
  const TC = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent');
  if (TC && TC.set) Object.defineProperty(Node.prototype, 'textContent', { configurable: true, enumerable: TC.enumerable, get: TC.get, set(v) { TC.set.call(this, typeof v === 'string' ? i18nRun(v) : v); } });
  const AL = window.alert, CF = window.confirm; window.alert = m => AL(i18nRun(String(m))); window.confirm = m => CF(i18nRun(String(m)));
}
