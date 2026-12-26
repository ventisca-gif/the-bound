// ================= 8.42: MÚSICA NAVIDEÑA EN EL POLO NORTE (las dos ediciones) =================
// Sergio: «en el polo norte evento navidad puedes poner música navideña?». Villancicos de dominio público (Jingle Bells, We Wish
// You a Merry Christmas, Deck the Halls y Noche de paz) con arreglo y sonido propios; Krampus tiene su versión oscura del
// Shchedryk de 1916. Los hace tools/dev/musica_navidad.py nota a nota: aquí no hay ninguna grabación ajena.
// En el Polo y en la fábrica suenan uno tras otro (de noche se empieza por Noche de paz). Sigue el volumen de música del juego.
const NAVMUS = { lista: ['jingle', 'wish', 'deck', 'noche'], bufs: {}, want: null, src: null, g: null, i: -1, tok: 0, gan: 1.7, mas: {} };   // mas: { tema: mp3 en base64 } en bucle, para otros mapas (Bellwood, v848)
function nvmTocar() {   // decodifica al vuelo la canción que toca y suelta la anterior: en memoria solo hay una
  if (!AC || !NAVMUS.want) return; const tok = ++NAVMUS.tok;
  let k = 'krampus'; if (NAVMUS.mas[NAVMUS.want]) k = NAVMUS.want; else if (NAVMUS.want === 'xm_polo') { NAVMUS.i = (NAVMUS.i + 1) % NAVMUS.lista.length; k = NAVMUS.lista[NAVMUS.i]; }
  const suena = b => {
    if (tok !== NAVMUS.tok || !NAVMUS.want || !AC) return; const s = AC.createBufferSource(); s.buffer = b; s.connect(NAVMUS.g); NAVMUS.src = s; NAVMUS.k = k;
    if (k === 'krampus' || NAVMUS.mas[k]) s.loop = true; else s.onended = () => { if (NAVMUS.src === s) { NAVMUS.src = null; nvmTocar(); } }; s.start();
  };
  if (NAVMUS.bufs[k]) { suena(NAVMUS.bufs[k]); return; }
  try { AC.decodeAudioData(b64ab(NAVMUS.mas[k] || MUSICA_NAVIDAD[k]), b => { NAVMUS.bufs = { [k]: b }; suena(b); }, () => { }); } catch (e) { errOnce('musica navidad', e); }
}
function nvmParar() {
  const s = NAVMUS.src, g = NAVMUS.g; NAVMUS.want = null; NAVMUS.src = null; NAVMUS.g = null; NAVMUS.tok++; if (!AC || !g) return;
  g.gain.cancelScheduledValues(AC.currentTime); g.gain.setTargetAtTime(0.0001, AC.currentTime, 0.3); setTimeout(() => { try { if (s) s.stop(); } catch (e) { } g.disconnect(); }, 1400);
}
function nvmPoner(want) {
  if (NAVMUS.want === want) return; if (NAVMUS.want) nvmParar(); if (VMUS && VMUS.want) velMusicStop();
  if (musicState && musicState.g) { const og = musicState.g; og.gain.setTargetAtTime(0.0001, AC.currentTime, 0.3); setTimeout(() => { try { og.disconnect(); } catch (e) { } }, 1500); musicState = null; }
  clearInterval(musicTimer); musicTimer = null; NAVMUS.want = want;
  if (want === 'xm_polo' && typeof isNight === 'function' && isNight()) NAVMUS.i = NAVMUS.lista.indexOf('noche') - 1;
  NAVMUS.g = AC.createGain(); NAVMUS.g.connect(mGain); NAVMUS.g.gain.setValueAtTime(0.0001, AC.currentTime); NAVMUS.g.gain.exponentialRampToValueAtTime(document.hidden ? 0.0001 : NAVMUS.gan, AC.currentTime + 1.2);
  nvmTocar();
}
hookAfter('currentMusic', r => {
  const P = G.P; if (!P || P.ghost) return; const B = G.bossBar;
  if (B && B.mid === 'xm_krampus') return 'xm_krampus';
  if (!B && (P.map === XM_POLO || P.map === XM_FAB)) return 'xm_polo';
});
hookAround('setMusic', (next, name) => {
  const want = name || (G.P ? currentMusic() : 'title');
  if (want === 'xm_polo' || want === 'xm_krampus' || NAVMUS.mas[want]) { curMusic = want; if (AC) nvmPoner(want); return; }
  if (NAVMUS.want) { nvmParar(); curMusic = null; } return next(want);
});
document.addEventListener('visibilitychange', () => { if (!AC || !NAVMUS.g || !NAVMUS.want) return; NAVMUS.g.gain.cancelScheduledValues(AC.currentTime); NAVMUS.g.gain.setTargetAtTime(document.hidden ? 0.0001 : NAVMUS.gan, AC.currentTime, 0.2); });
