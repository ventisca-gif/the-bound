// Ocaso de Albor comparte el selector y los controles de los otros temas.
const ALBOR_MARKS = {
  story: ['.1111111..','121222221.','..1222221.','..1233321.','..1222221.','..1233321.','..1222221.','..1222221.','.111111111','.122222221','..1111111.'],
  side: ['....11....','...1221...','..122221..','.12222221.','1222332221','.12222221.','..122221..','...1221...','....11....'],
  work: ['..11111...','.1222221..','...112221.','.....12221','....11122.','...121.11.','..121.....','.121......','.11.......'],
  dash: ['11...11...','121..121..','.121..121.','..121..121','..121..121','.121..121.','121..121..','11...11...'],
  pin: ['..11111..','.1222221.','122111221','121...121','122111221','.1222221.','..12221..','...121...','....1....']
};
function alborMark(kind) {
  const cells = ALBOR_MARKS[kind];
  const colors = kind === 'story' ? ['#825430','#edc486','#6b452c'] :
    kind === 'work' ? ['#527353','#b9d19e','#34634d'] : ['#427780','#a4d8da','#2f4e5c'];
  const icon = document.createElement('canvas');
  icon.width = cells[0].length;
  icon.height = cells.length;
  icon.className = 'tb-symbol';
  icon.setAttribute('aria-hidden', 'true');
  const ctx = icon.getContext('2d');
  cells.forEach((row, y) => [...row].forEach((cell, x) => {
    if (cell === '.') return;
    ctx.fillStyle = colors[Number(cell) - 1];
    ctx.fillRect(x, y, 1, 1);
  }));
  return icon;
}

function uitAlborApply(active) {
  document.body.classList.toggle('uit-albor', active);
  if (!active) return;
  const dash = $('#bDash'), marker = $('#tracker .ex');
  if (dash && !dash.querySelector('.tb-symbol')) dash.append(alborMark('dash'));
  if (marker && !marker.querySelector('.tb-symbol')) marker.append(alborMark('story'));
}

function uitAlborQuests(B) {
  if (uitCur() !== 'albor') return;
  const tabs = B.querySelector('.qtabs');
  const title = document.createElement('h2');
  title.className = 'tb-journal-title';
  title.append(alborMark('story'), L2('Misiones', 'Quests'));
  tabs.before(title);
  const labels = {
    story: L2('Historia', 'Story'),
    side: L2('Secundarias', 'Side quests'),
    work: L2('Trabajo', 'Work')
  };
  tabs.querySelectorAll('.qc-story,.qc-side,.qc-work').forEach(tab => {
    const key = tab.dataset.qf, count = tab.textContent.match(/\s\d+$/)?.[0] || '';
    tab.replaceChildren(alborMark(key), labels[key] + count);
  });
  B.querySelector('#qmap')?.prepend(alborMark('pin'));
}

{ const style = document.createElement('style'); style.textContent = `

body:not(.uit-albor) #hud .tb-symbol {display:none;}
.cc-interface {display:flex;flex-direction:column;gap:4px;color:#f4e4ca;}
.cc-interface select {color:#f4e4ca;background:#251c2b;border:1px solid #ab885a;border-radius:4px;padding:5px;min-height:32px;font:inherit;}
.cc-interface-hint {display:block;color:var(--muted);font-size:.78em;margin-top:3px;}
#ccUi {margin-bottom:3px;}
.story-enemies {margin:8px 0 12px;}
.story-enemies h3 {margin:0 0 5px;}
.story-enemy-grid {display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,168px),1fr));gap:7px;}
.story-enemy {display:grid;grid-template-columns:86px minmax(0,1fr);gap:8px;align-items:center;margin:0;padding:5px 9px;border:1px solid #68543f;border-radius:4px;background:linear-gradient(118deg,#463345,#2b2234 46%,#211b2a);color:#f3e3ca;min-height:64px;}
.story-enemy canvas {width:82px;height:82px;image-rendering:pixelated;}
.story-enemy b,.story-enemy small {display:block;overflow-wrap:anywhere;}
.story-enemy small {color:#d6bd9d;margin-top:2px;}
body.uit-albor {
  --tb-ink:#1b1621;
  --tb-deep:#131018;
  --tb-raised:#272031;
  --tb-line:#63503f;
  --tb-gold:#ebc182;
  --tb-paper:#f6ebda;
  --tb-muted:#baadbf;
  --tb-teal:#9dd6d7;
  --tb-green:#bdd49f;
}
body.uit-albor #hud #tl {
  left:calc(16px + env(safe-area-inset-left,0px)); top:calc(14px + env(safe-area-inset-top,0px)); padding:7px 11px 7px 7px; gap:11px; align-items:center;
  background:#17131deb; border:1px solid var(--tb-line); box-shadow:0 3px 0 #120d13;
}
body.uit-albor #hud .pframe {
  width:56px; height:56px; border:1px solid var(--tb-gold); border-image:none; padding:2px;
  background:#3a2831; box-shadow:inset 0 0 0 1px #1b141e;
}
body.uit-albor #hud .pframe canvas {background:radial-gradient(#4e394e,#221a2a);}
body.uit-albor #hud .pbars {gap:4px;}
body.uit-albor #hud .lvtag {border:0; padding:0; background:none; color:var(--tb-paper); font-size:12px; letter-spacing:.04em;}
body.uit-albor #hud .pbars .bar {width:142px; border:1px solid #554050; background:#2c202b; border-radius:3px;}
body.uit-albor #hud .pbars .bar b {font-size:10px;}
body.uit-albor #hud .bar.hp i {background:linear-gradient(#e37a87,#aa404e);}
body.uit-albor #hud .bar.mp i {background:linear-gradient(#8dc8d5,#448d9f);}
body.uit-albor #hud .bar.xp i {background:#c4a674;}
body.uit-albor #hud #tracker:not([hidden]) {
  left:calc(16px + env(safe-area-inset-left,0px)); top:calc(100px + env(safe-area-inset-top,0px)); min-width:225px; max-width:255px; gap:9px; padding:8px 10px;
  border:1px solid #857051; border-left:3px solid var(--tb-gold); border-image:none;
  background:#1b1621ee; box-shadow:0 3px 0 #120d13; border-radius:3px;
}
body.uit-albor #tracker .ex {display:grid; place-items:center; position:relative; font-size:0; color:transparent; padding:0; width:26px; height:29px;}
body.uit-albor #tracker .tb-symbol {position:absolute;width:22px;height:22px;}
body.uit-albor #tracker b {color:var(--tb-gold);}
body.uit-albor #tracker small {color:var(--tb-paper);}
body.uit-albor #hud #tr {right:calc(17px + env(safe-area-inset-right,0px)); top:calc(14px + env(safe-area-inset-top,0px)); gap:6px;}
body.uit-albor #hud #mmwrap {border:2px solid var(--tb-gold); box-shadow:0 0 0 3px #1d1523,0 5px 8px #120d13b0;}
body.uit-albor #hud #zone,body.uit-albor #hud #goldbox {border:1px solid var(--tb-line); background:#1b1621e8; color:var(--tb-paper); border-radius:3px;}
body.uit-albor #hud #joy {width:8em;height:8em; border:2px solid #c3a578a0; background:#1b162150; box-shadow:0 0 0 2px #261c2ba6;}
body.uit-albor #hud #knob {background:radial-gradient(#564359,#201727);border-color:#dbc39f;}
body.uit-albor #hud #hotbar {padding:5px; border:1px solid var(--tb-line); background:#17121bdd; border-radius:5px; gap:5px;}
body.uit-albor #hud #hotbar .hb {background:linear-gradient(#302636,#1c1723);border:1px solid #785f59; border-radius:3px;}
body.uit-albor #hud #acts .rb {border:2px solid #90785f; box-shadow:0 0 0 2px #1c1520,0 3px 6px #100d12b0; background:radial-gradient(circle at 40% 30%,#453448,#211a2b 75%);}
body.uit-albor #hud #acts #bAtk {border-color:var(--tb-gold); background:radial-gradient(circle at 40% 30%,#604933,#2d2231 80%);}
body.uit-albor #hud #acts #bDash {border-color:#8ebdc2; background:radial-gradient(circle at 40% 30%,#3e6268,#232c39 80%);}
body.uit-albor #bDash:has(.tb-symbol) > .ico {display:none;}
body.uit-albor .tb-symbol {width:19px;height:19px;image-rendering:pixelated;object-fit:contain; flex-shrink:0;pointer-events:none;}
body.uit-albor #bDash .tb-symbol {width:24px;height:24px;position:relative;}

body.uit-albor #panel {
  color:var(--tb-paper); padding:calc(12px + env(safe-area-inset-top,0px)) max(16px,env(safe-area-inset-right,0px)) calc(15px + env(safe-area-inset-bottom,0px)) max(16px,env(safe-area-inset-left,0px));
  background:radial-gradient(ellipse at 74% 8%,#332638,#17131d 74%);
}
body.uit-albor #ptabs {margin-bottom:4px; gap:6px;}
body.uit-albor #ptabs .tab,body.uit-albor .pclose {background:#241d2a;color:var(--tb-muted);border:1px solid #614d55;box-shadow:none;}
body.uit-albor #ptabs .tab.on {color:var(--tb-gold);border-color:#b28a61;background:#423030;}
body.uit-albor .qwrap {max-width:1200px;margin:6px auto;grid-template-columns:minmax(290px, .82fr) minmax(0,1.65fr);gap:14px;}
body.uit-albor .qwrap>.frame {
  border:1px solid var(--tb-line);border-image:none;background:#1e1926; box-shadow:0 4px 0 #110d15,inset 0 0 0 3px #271e2e;
  padding:14px 16px; border-radius:6px; text-shadow:none;
}
body.uit-albor .qwrap h2 {color:var(--tb-paper);}
body.uit-albor .qwrap h3 {color:var(--tb-paper); margin-top:12px;}
body.uit-albor .qwrap p {line-height:1.38;}
body.uit-albor .tb-journal-title {display:flex;align-items:center;gap:10px;margin:0 0 12px;font-size:25px;}
body.uit-albor .tb-journal-title .tb-symbol {width:24px;height:24px;}
body.uit-albor .qtabs {display:flex;flex-wrap:wrap;gap:5px;margin-bottom:10px;}
body.uit-albor .qtab {
  display:inline-flex;align-items:center;gap:5px; min-height:34px; padding:4px 7px; background:#2b2333;color:var(--tb-paper);
  border:1px solid #554658;border-radius:4px;font-size:.83em;
}
body.uit-albor .qtab .tb-symbol {width:14px;height:14px;}
body.uit-albor .qtab.qc-story {color:var(--tb-gold);}
body.uit-albor .qtab.qc-side {color:var(--tb-teal);}
body.uit-albor .qtab.qc-work {color:var(--tb-green);}
body.uit-albor .qtab.on {background:#473636;border-color:#b59368;box-shadow:inset 0 -2px 0 var(--tb-gold);}
body.uit-albor .qL .qi {padding:10px;background:#2b2331;}
body.uit-albor .qL .qi.sel {background:#463536;border-color:#bc996a;}
body.uit-albor .qcat.qc-story {color:var(--tb-gold);}
body.uit-albor .qcat.qc-side {color:var(--tb-teal);}
body.uit-albor .qcat.qc-work {color:var(--tb-green);}
body.uit-albor .qR .sub,body.uit-albor .qwrap .hint,body.uit-albor .qL .qi small {color:var(--tb-muted);}
body.uit-albor .qwrap .btn {min-height:35px;border:1px solid #6c5362;background:#2d2334;color:var(--tb-paper);box-shadow:none;}
body.uit-albor .qwrap #qmap {display:inline-flex;align-items:center;gap:6px;order:-1;border-color:#8db7bb;background:#2d484d;color:#e1f0e9;}
body.uit-albor .qwrap .rew span {border-color:#625245;background:#302732;color:#f1d3a1;}
@media(max-width:660px){
body.uit-albor .qwrap {grid-template-columns:1fr;}
body.uit-albor #hud #tl {left:calc(8px + env(safe-area-inset-left,0px));top:calc(8px + env(safe-area-inset-top,0px));}
body.uit-albor #hud #tracker:not([hidden]) {left:calc(8px + env(safe-area-inset-left,0px));top:calc(88px + env(safe-area-inset-top,0px)); min-width:0; max-width:205px;}
body.uit-albor #hud .pbars .bar {width:100px;}
body.uit-albor #hud .pframe {width:45px;height:45px;}
}
body.uit-albor #hud #bBit,body.uit-albor #hud #bHub {background:#1b1621ee;color:var(--tb-paper);border:1px solid #857051;box-shadow:0 2px 0 #120d13;border-radius:3px;}
body.uit-albor #hud #bossbar {padding:7px 11px;background:#1b1621e8;border:1px solid #815346;border-radius:4px;}
body.uit-albor #hud #bossbar b {color:#f6c3b6;}
body.uit-albor #hud #bossbar .bar {height:10px;border:1px solid #a27462;border-radius:2px;background:#32212c;}
body.uit-albor #hud #bossbar .bar i {background:linear-gradient(#e18480,#b14c55);}
`; document.head.appendChild(style); }
