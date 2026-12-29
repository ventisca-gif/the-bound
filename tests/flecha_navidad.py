# La flecha amarilla y el cartel de misión no se los queda el evento de Navidad (8.32): python3 tests/flecha_navidad.py URL [captura.png]
import sys, json; from playwright.sync_api import sync_playwright
url = sys.argv[1]; out = sys.argv[2] if len(sys.argv) > 2 else None; mal = []
def ok(n, c, x=''): print(('OK  ' if c else 'MAL ') + n, x, flush=True); c or mal.append(n)
E = "(()=>{const t=guideTarget(),p=t&&(t.npc?npcWorldPos(t.npc):t.loc),q=XM_ALB.portal;return {ev:(xmEvTracked()||{}).id||null,cart:$('#trT').textContent,rojo:$('#tracker').classList.contains('xmev'),portal:!!(p&&Math.hypot(p[0]-q[0],p[1]-q[1])<3),npc:t&&t.npc||null,hay:!!p}})()"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg = b.new_page(viewport={'width': 1000, 'height': 560}, device_scale_factor=2 if out else 1); er = []; pg.on('pageerror', lambda e: er.append(str(e)[:200]))
    pg.goto(url); pg.evaluate("localStorage['thebound.xmtest']='1'"); pg.reload(); pg.wait_for_timeout(2000)
    pg.click('#tNew'); pg.wait_for_timeout(300); pg.fill('#ccName', 'Ana'); pg.click('#ccGo'); pg.wait_for_timeout(2500); pg.evaluate("()=>{try{closeModal();closeDialog()}catch(e){}}")
    def esp(ms=1300): pg.wait_for_timeout(ms); return pg.evaluate(E)
    ALB = "setMap(G.world,XM_ALB.portal[0]*16+90,XM_ALB.portal[1]*16+60,'down');"
    pg.evaluate("()=>{const k=Object.keys(QUESTS).find(k=>QUESTS[k].main&&canOffer(k)); acceptQuest(k); window.HQ=k;%s}" % ALB); nom = pg.evaluate("QD(HQ).n")
    r = esp(); ok('con historia y sin tocar la Navidad: guía la historia', not r['ev'] and r['cart'] == nom and not r['rojo'] and not r['portal'] and r['hay'], r)
    for st in (3, 6, 7, 8):
        pg.evaluate("st=>{const S=xmS();S.st=st;S.ok=0;S.trk='xm_story';S.trkM=null}", st); r = esp(); ok(f'historia de Papá Noel por la misión {st} (partida vieja): sigue la historia principal', not r['ev'] and r['cart'] == nom and not r['portal'], r)
    # misión sin sitio fijo (subir de nivel): antes la flecha se iba al portal
    pg.evaluate("()=>{xmS().st=3;window._qd=QUESTS[HQ].obj;QUESTS[HQ].obj=[{t:'level',n:99}]}"); r = esp(); ok('misión sin sitio en el mapa: la flecha no se va al portal', not r['portal'] and not r['ev'], r); pg.evaluate("QUESTS[HQ].obj=_qd")
    # elegirla a mano sí la sigue; elegir la historia la devuelve
    pg.evaluate("openPanel('quest')"); pg.click('#ltMis'); pg.wait_for_timeout(300); pg.click('[data-xev=xm_story]'); pg.wait_for_timeout(200); pg.click('#xevTrack'); pg.wait_for_timeout(200); h = pg.inner_text('.qflecha'); pg.evaluate("closePanel()"); r = esp(); ok('si la eliges tú, te guía el evento', r['ev'] == 'xm_story' and r['portal'] and r['rojo'] and '🎄' in h, [r, h])
    pg.evaluate("openPanel('quest')"); pg.click('#ltMis'); pg.wait_for_timeout(300); pg.click('[data-q=%s]' % pg.evaluate('HQ')); pg.wait_for_timeout(200); t = pg.inner_text('#qtrack'); pg.click('#qtrack'); pg.wait_for_timeout(300); h = pg.inner_text('.qflecha')
    if out: pg.screenshot(path=out)
    pg.evaluate("closePanel()"); r = esp(); ok('al pulsar Seguir en la historia, vuelve la historia', not r['ev'] and r['cart'] == nom and not r['portal'] and not r['rojo'] and nom in h, [t, r, h])
    # ir al Polo, que te mate Krampus y volver
    pg.evaluate("()=>{xmS().st=6;const M=xmMakePolo();setMap(M,M.spawn?M.spawn.x:XMP.portal[0]*16,M.spawn?M.spawn.y:XMP.portal[1]*16,'down')}"); pg.wait_for_timeout(1500); d = pg.evaluate("[G.map.id,(xmEvTracked()||{}).id]"); ok('dentro del Polo Norte guía el evento', d == ['xm_polo', 'xm_story'], d)
    pg.evaluate("()=>{xmS().st=7;try{if(XCN.on)xcEnd()}catch(e){};playerDie()}"); pg.wait_for_timeout(1500); pg.evaluate("()=>{if(G.P.dead)revive();%s}" % ALB); r = esp(2500); ok('tras morir y volver: guía la historia', not r['ev'] and r['cart'] == nom and not r['portal'], r)
    # reparto por Albor que manda Papá Noel: sí guía, salvo que elijas otra
    pg.evaluate("()=>{const S=xmS();S.st=5;S.ok=0;S.dl={};S.trk='xm_story'}"); r = esp(); ok('reparto de Papá Noel: guía a los vecinos', r['ev'] == 'xm_story' and r['npc'], r)
    pg.evaluate("xmEvOff()"); r = esp(); ok('reparto, pero eliges la historia: guía la historia', not r['ev'] and r['cart'] == nom, r)
    ok('sin errores', not er, er); b.close()
print('MAL: ' + json.dumps(mal, ensure_ascii=False) if mal else 'TODO OK'); sys.exit(bool(mal))
