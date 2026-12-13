// ============================================================
// 8.05 · Jugadores cazadores: la casilla de Ajustes se recuerda siempre y los quita del todo (las dos ediciones, solo ganchos)
// Pedido de Sergio: «una opción en configuración de desactivarlo; cuando empiezas el juego siempre está activa; verifica
// que desaparezcan todos». La casilla #oAih de la 7.65 (SETTINGS.noAih) vivía solo en los ajustes del aparato
// (localStorage 'thebound.settings'): al reinstalar el APK (clave nueva del 2 dic) o al traer la partida de la nube o
// con un código, los ajustes vuelven a los de fábrica y los cazadores salían otra vez. Ahora:
//  - La elección se guarda también en la partida (P.aihOff, compartida entre modos): al empezar o cargar, la partida
//    manda; si es una partida vieja sin la marca, se le copia la del aparato.
//  - Apagado = ninguno en ningún mapa (aihCount 0 desde la 7.65), tampoco los que se volvieron enemigos al atacarlos.
//    El equipo de 4 de la Torre Infinita («Subir en equipo») los sigue usando de compañeros: es un modo que eliges tú y,
//    con un personaje nuevo, no hay cazadores de los portales libres (sin ellos subirías solo).
//  - La casilla sale primera en Ajustes › Juego con un título corto y la Lupa dice dónde está.
//  - Por defecto siguen encendidos, como hasta ahora.
// ============================================================
const aihOffNow = () => !!SETTINGS.noAih;
function aihOffSync(P) { if (!P || P.ghost) return; if (P.aihOff === 0 || P.aihOff === 1) SETTINGS.noAih = P.aihOff; else P.aihOff = SETTINGS.noAih ? 1 : 0; try { saveSettings(); } catch (e) { } }
// antes de entrar al mapa (startGame llama a setMap, que es quien los crea): así no aparecen ni un fotograma
hookBefore('startGame', save => { try { if (save && (save.aihOff === 0 || save.aihOff === 1)) SETTINGS.noAih = save.aihOff; } catch (e) { errOnce('aihOff0', e); } });
hookAfter('startGame', () => { try { aihOffSync(G.P); if (aihOffNow()) aihSweep(); } catch (e) { errOnce('aihOff1', e); } });
// quitar a todos los que haya (mapa, enemigos salidos de atacarlos) sin esperar al siguiente mapa
function aihSweep() { try { if (typeof aihOnMap === 'function' && G.map && G.P) aihOnMap(G.map); } catch (e) { errOnce('aihSweep', e); }
  for (const e of G.ents) { if (e.aih && !e.remove) e.remove = true; if (e.aihSrc && !e.remove) e.remove = true; }
  if (G.P && G.P.target && (G.P.target.aihSrc || G.P.target.aih)) G.P.target = null; }
// la casilla de la 7.65 también escribe en la partida
hookAfter('aihToggle', (r, off) => { try { const P = G.P; if (P && !P.ghost) P.aihOff = off ? 1 : 0; if (off) aihSweep(); } catch (e) { errOnce('aihOff2', e); } });
// primera en Ajustes › Juego, con título corto encima de la explicación de la 7.65
hookAfter('renderOpts', (r, B) => { try { const i = B && B.querySelector('#oAih'); if (!i) return; i.checked = !aihOffNow(); const l = i.closest('label'); if (!l || l.dataset.v804) return; l.dataset.v804 = 1;
  const q = B.querySelector('#oQ'), ql = q && q.closest('label'); let h = ql && ql.previousElementSibling; while (h && h.tagName !== 'H3') h = h.previousElementSibling; if (h && h.nextElementSibling !== l) h.parentNode.insertBefore(l, h.nextSibling); // en cualquier idioma: el título de la sección de «Efectos visuales»
  for (const n of [...l.childNodes]) if (n.nodeType === 3) n.remove(); // el texto largo de la 7.65 se cambia por título + explicación corta
  const t = document.createElement('b'); t.className = 'aih804'; t.textContent = '🧑‍🤝‍🧑 ' + L2('Jugadores cazadores en el mapa', 'Player hunters on the map'); l.insertBefore(t, i.nextSibling);
  const d = document.createElement('small'); d.className = 'aih804s'; d.textContent = L2('Los personajes de la IA que farmean, talan y charlan por los mapas. Apágalo si molestan o va lento: desaparecen todos al momento.', 'The AI characters that farm, chop and chat around the maps. Turn it off if they bother you or the game is slow: they all disappear at once.'); l.appendChild(d);
  const s = document.createElement('small'); s.className = 'aih804s'; s.textContent = L2('Se recuerda al volver a abrir el juego y se guarda con tu partida.', 'Remembered when you open the game again and saved with your game.'); l.appendChild(s); } catch (e) { errOnce('aihOpts804', e); } });
{ const st = document.createElement('style'); st.textContent = '.aih804{margin:0 .35em 0 .15em}.aih804s{display:block;opacity:.75;font-size:.85em;margin:.15em 0 0 1.9em}'; document.head.appendChild(st); }
SAVEKEYS.push('aihOff'); if (typeof GM_SHARED !== 'undefined') GM_SHARED.push('aihOff');
if (typeof GSIS !== 'undefined') { const g = GSIS.find(x => x && x[0] === 'n_cazadores_ia'); if (g && typeof g[2] === 'function') { const f = g[2]; g[2] = () => f().concat([L2('Si no los quieres, apágalos en Ajustes › Juego › «Jugadores cazadores en el mapa»: desaparecen todos al momento de todos los mapas y no vuelven aunque cierres el juego.', 'If you don\'t want them, turn them off in Settings › Game › "Player hunters on the map": they all disappear at once from every map and stay off even after you close the game.')]); } }
