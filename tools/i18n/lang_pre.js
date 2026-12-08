// 7.52 · Idiomas: español, inglés, portugués, japonés, turco, francés y alemán.
// LANG es el idioma; LANG_EN sigue siendo «no español» (los idiomas nuevos parten del inglés del juego).
// Cada texto inglés del código va dentro de LX(id, "inglés") (tools/i18n/ml.js); LT es la lista de traducciones del idioma
// elegido (comprimida en I18N_PK, se descomprime una vez al arrancar). Sin traducción se queda el inglés.
const LANGS = ['es', 'en', 'pt', 'ja', 'tr', 'fr', 'de'];
const LANG_NAMES = { es: 'Español', en: 'English', pt: 'Português', ja: '日本語', tr: 'Türkçe', fr: 'Français', de: 'Deutsch' };
const LANG = (() => {
  try {
    const q = location.search.match(/[?&]lang=([a-z]{2})\b/); if (q && LANGS.includes(q[1])) return q[1];
    const v = localStorage.getItem('thebound.lang'); if (LANGS.includes(v)) return v;
    if (navigator.webdriver) return 'es';
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i) || ''; if (/^(thebound|tb)/i.test(k)) { localStorage.setItem('thebound.lang', 'es'); return 'es'; } }
    const nl = ((navigator.languages && navigator.languages[0]) || navigator.language || 'es').toLowerCase().slice(0, 2);
    const r = LANGS.includes(nl) ? nl : 'en'; localStorage.setItem('thebound.lang', r); return r;
  } catch (e) { return 'es'; }
})();
const LANG_EN = LANG !== 'es';
// inflate (deflate en bruto, RFC 1951) síncrono y pequeño, para los diccionarios comprimidos
function i18nInflate(b64) {
  const bin = atob(b64), src = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) src[i] = bin.charCodeAt(i);
  let out = new Uint8Array(src.length * 4), op = 0, ip = 0, bb = 0, bc = 0;
  const need = n => { if (op + n > out.length) { const o = new Uint8Array(Math.max(out.length * 2, op + n)); o.set(out); out = o; } };
  const bits = n => { while (bc < n) { bb |= (src[ip++] | 0) << bc; bc += 8; } const v = bb & ((1 << n) - 1); bb >>>= n; bc -= n; return v; };
  const build = (lens, n) => { const cnt = new Uint16Array(16), offs = new Uint16Array(16), sym = new Uint16Array(n); for (let i = 0; i < n; i++) cnt[lens[i]]++; cnt[0] = 0; for (let i = 1; i < 16; i++) offs[i] = offs[i - 1] + cnt[i - 1]; for (let i = 0; i < n; i++) if (lens[i]) sym[offs[lens[i]]++] = i; return { cnt, sym }; };
  const dec = t => { let code = 0, first = 0, idx = 0; for (let l = 1; l < 16; l++) { code |= bits(1); const c = t.cnt[l]; if (code - first < c) return t.sym[idx + code - first]; idx += c; first += c; first <<= 1; code <<= 1; } return -1; };
  const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LE = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
  const DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DE = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
  let fl = null, fd = null; const ORD = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
  let last; do {
    last = bits(1); const type = bits(2);
    if (type === 0) { bb = 0; bc = 0; const len = src[ip] | (src[ip + 1] << 8); ip += 4; need(len); out.set(src.subarray(ip, ip + len), op); op += len; ip += len; continue; }
    let lt, dt;
    if (type === 1) { if (!fl) { const l = new Uint8Array(288); l.fill(8, 0, 144); l.fill(9, 144, 256); l.fill(7, 256, 280); l.fill(8, 280, 288); fl = build(l, 288); fd = build(new Uint8Array(30).fill(5), 30); } lt = fl; dt = fd; }
    else {
      const hl = bits(5) + 257, hd = bits(5) + 1, hc = bits(4) + 4, cl = new Uint8Array(19); for (let i = 0; i < hc; i++) cl[ORD[i]] = bits(3);
      const ct = build(cl, 19), lens = new Uint8Array(hl + hd); let i = 0;
      while (i < hl + hd) { const s = dec(ct); if (s < 16) lens[i++] = s; else if (s === 16) { const p = lens[i - 1], r = 3 + bits(2); lens.fill(p, i, i + r); i += r; } else if (s === 17) i += 3 + bits(3); else i += 11 + bits(7); }
      lt = build(lens.subarray(0, hl), hl); dt = build(lens.subarray(hl), hd);
    }
    for (;;) { const s = dec(lt); if (s === 256) break; if (s < 256) { need(1); out[op++] = s; continue; } const k = s - 257, len = LB[k] + bits(LE[k]), d = dec(dt), dist = DB[d] + bits(DE[d]); need(len); for (let j = 0; j < len; j++, op++) out[op] = out[op - dist]; }
  } while (!last);
  return new TextDecoder('utf-8').decode(out.subarray(0, op));
}
let LT = null;
try { if (LANG_EN && LANG !== 'en' && typeof I18N_PK !== 'undefined' && I18N_PK[LANG]) LT = JSON.parse(i18nInflate(I18N_PK[LANG])); } catch (e) { LT = null; try { console.error('i18n', e); } catch (e2) { } }
function LX(i, s) { if (LT) { const t = LT[i]; if (t != null) return t; } return s; }
function LFMT(s, a) { return s.replace(/\{(\d+)\}/g, (m, i) => (+i < a.length ? a[+i] : m)); }
// textos que llegan enteros a la pantalla sin pasar por LX (nombres armados en datos…): se buscan tal cual
let LMAP = null; const LTPL = [];
function i18nRun(s) {
  if (!LT || typeof s !== 'string' || s.length < 2 || s.length > 400) return s;
  if (!LMAP) { LMAP = new Map(); try { const K = JSON.parse(i18nInflate(I18N_PK.keys)); for (let i = 0; i < K.length; i++) if (LT[i] != null) { if (K[i].indexOf('{') < 0) LMAP.set(K[i], LT[i]); else if (/\{\w+\}/.test(K[i]) && K[i].length < 260) LTPL.push([K[i], LT[i]]); } } catch (e) { } }
  const lead = s.match(/^\s*/)[0], core = s.trim(); if (!core) return s; let t = LMAP.get(core);
  if (t === undefined) { t = LSEG.get(core); if (t === undefined) { t = i18nSeg(core); if (LSEG.size > 4000) LSEG.clear(); LSEG.set(core, t); } if (t === null) return s; }
  return lead + t + s.slice(lead.length + core.length);
}
// 7.53: textos armados con partes que sí están en el diccionario: «Nv.10 +10% pay», «A · B», «Harina ×3», «📍 Taburete…»
const LSEG = new Map();
function i18nSeg(c) {
  if (c.length > 200) return null;
  const g = x => { const y = LMAP.get(x); return y === undefined ? null : y; };
  if (c.indexOf(' · ') > 0) { let ch = 0; const out = c.split(' · ').map(p => { const q = p.trim(), y = q && (g(q) || i18nSeg(q)); if (y) { ch = 1; return p.replace(q, y); } return p; }); return ch ? out.join(' · ') : null; }
  const pre = c.match(/^((?:Nv|Lv|St|Sv|Niv)\.\s?\d+\s+|[^\sA-Za-z0-9\u00C0-\u024F]{1,3}\s+)(.+)$/);
  if (pre) { const y = g(pre[2]) || i18nSeg(pre[2]); return y ? pre[1] + y : null; }
  if (c.indexOf('&amp;') >= 0) { const d = c.replace(/&amp;/g, '&'), y = g(d) || i18nSeg(d); return y ? y.replace(/&/g, '&amp;') : null; }
  const suf = c.match(/^(.+?)(\s*[×x]\s?\d+|\s*\(\d+\)|\s+[★☆✦]+|:)$/);
  if (suf) { const y = g(suf[1]) || (suf[2] !== ':' ? i18nSeg(suf[1]) : null); return y ? y + suf[2] : null; }
  const lab = c.match(/^([^:]{2,24}):\s(.+)$/);
  if (lab) { const a = g(lab[1] + ':'), a2 = a ? null : g(lab[1]); if (a || a2) { const b = g(lab[2]) || i18nSeg(lab[2]) || lab[2]; return (a || a2 + ':') + ' ' + b; } const b = g(lab[2]); if (b) return lab[1] + ': ' + b; }
  return i18nTpl(c);
}
// 7.53: plantillas con huecos ({m}, {p}, {n}…): «A pillar of light falls from the sky: 250% area damage.»
function i18nTpl(c) {
  if (!LTPL.length || c.length > 300 || !/[A-Za-z]{3}/.test(c)) return null;
  for (const e of LTPL) {
    if (!e[2]) { const names = []; const src = e[0].replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\\?\{(\w+)\\?\}/g, (m, n) => { names.push(n); return '(.+?)'; }); try { e[2] = new RegExp('^' + src + '$'); } catch (er) { e[2] = /$^/; } e[3] = names; }
    const m = c.match(e[2]); if (!m) continue;
    let out = e[1]; e[3].forEach((n, i) => { out = out.split('{' + n + '}').join(m[i + 1]); }); return out;
  }
  return null;
}
