// ================= v3.6: IDIOMA (Español / English) =================
// Los textos del código se traducen al compilar (tools/i18n/tr.js + en.json): cada uno es (LANG_EN ? "inglés" : "español").
// Aquí: textos fijos de la página HTML, nombres de objetos por rango y el selector de idioma (cambiar de idioma recarga el juego).
function setLang(en) { const c = typeof en === 'string' ? en : en ? 'en' : 'es'; try { localStorage.setItem('thebound.lang', c); } catch (e) { } try { if (G && G.P && typeof saveGame === 'function') saveGame(true); } catch (e) { } setTimeout(() => location.reload(), 150); }
function i18nDom(root) {
  if (!LANG_EN) return; const tr = s => { const lead = s.match(/^\s*/)[0], trail = s.slice(lead.length).match(/\s*$/)[0], core = s.slice(lead.length, s.length - trail.length); const en = I18N_TPL[core]; return en === undefined ? null : lead + i18nRun(en) + trail; };
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); const nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
  for (const n of nodes) { if (n.parentNode && /^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)) continue; const t = tr(n.nodeValue); if (t !== null) n.nodeValue = t; }
  for (const el of root.querySelectorAll('[placeholder],[title],[aria-label],[alt]')) for (const a of ['placeholder', 'title', 'aria-label', 'alt']) { const v = el.getAttribute(a); if (v) { const t = tr(v); if (t !== null) el.setAttribute(a, t); } }
}
if (LANG_EN) { document.documentElement.lang = LANG; i18nDom(document.body); }
// nombres de armas, armaduras y herramientas por rango, con el orden natural del inglés ("Wooden Sword", no "Sword of Wood")
if (LANG_EN) {
  const TN = [null, 'Wooden', 'Copper', 'Iron', 'Steel', 'Silver', 'Golden', 'Mithril', 'Adamantite', 'Runic', 'Draconic', 'Bond', 'Orichalcum', 'Celestial', 'Abyssal', 'Eclipse', 'Stellar', 'Primordial', 'Divine'];
  const WB = { guerrero: 'Sword', mago: 'Staff', arquero: 'Bow', asesino: 'Daggers', bardo: 'Lute', invocador: 'Scythe', pez: 'Combat Fins' };
  for (let t = 1; t <= 18; t++) {
    for (const c in WB) { const I = ITEMS[`w_${c}_${t}`]; if (I && !I.ws && !I.leg) I.n = `${TN[t]} ${WB[c]}`; }
    for (const [p, n] of [['h', 'Helmet'], ['b', 'Armor'], ['l', 'Greaves'], ['f', 'Boots']]) { const I = ITEMS[`${p}_${t}`]; if (I) I.n = `${TN[t]} ${n}`; }
  }
  const TT = [null, 'Copper', 'Iron', 'Mithril', 'Runic'];
  for (let t = 1; t <= 4; t++) for (const [p, n] of [['hacha', 'Axe'], ['pico', 'Pickaxe'], ['cana', 'Fishing Rod'], ['hoz', 'Sickle']]) { const I = ITEMS[p + t]; if (I) I.n = `${TT[t]} ${n}`; }
}
// selector de idioma: en Opciones y en la pantalla de título
// 7.52: siete idiomas (LANGS, tools/i18n/lang_pre.js). En Opciones, un botón por idioma; en el título, 🌐 abre la lista.
{ const _ro = renderOpts; renderOpts = function (B) { _ro(B); const f = B.querySelector('.opts') || B; f.insertAdjacentHTML('afterbegin', `<h3>Idioma · Language</h3><div class="row langrow" style="flex-wrap:wrap">${LANGS.map(c => `<button class="btn ${c === LANG ? 'gold' : ''}" data-olang="${c}">${LANG_NAMES[c]}</button>`).join('')}</div>`); f.querySelectorAll('[data-olang]').forEach(b => b.onclick = () => { if (b.dataset.olang !== LANG) setLang(b.dataset.olang); }); }; }
{ const T = document.getElementById('title'); if (T && !document.getElementById('tLang')) { const d = document.createElement('div'); d.id = 'tLang'; d.innerHTML = `<button class="chip on" id="tLangB">&#x1F310; ${({ es: 'Lenguaje', en: 'Language', pt: 'Idioma', ja: '\u8a00\u8a9e', tr: 'Dil', fr: 'Langue', de: 'Sprache' })[LANG] || 'Language'} · ${LANG.toUpperCase()}</button><div id="tLangL" style="display:none;position:absolute;top:110%;right:0;flex-direction:column;gap:.25em;background:rgba(10,12,24,.92);border:1px solid #5a6a9a;border-radius:8px;padding:.35em;z-index:50">${LANGS.map(c => `<button class="chip ${c === LANG ? 'on' : ''}" data-lang="${c}" style="text-align:left;white-space:nowrap">${LANG_NAMES[c]}</button>`).join('')}</div>`; T.appendChild(d); const Lst = d.querySelector('#tLangL'); d.querySelector('#tLangB').onclick = e => { e.stopPropagation(); Lst.style.display = Lst.style.display === 'none' ? 'flex' : 'none'; }; d.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => { if (b.dataset.lang !== LANG) setLang(b.dataset.lang); else Lst.style.display = 'none'; }); } }
