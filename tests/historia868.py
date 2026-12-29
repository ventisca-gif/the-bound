# 8.68 · Partes VI y VII: python3 tests/historia868.py file://$PWD/dist/test.html [6|7|mapa]
# Juega la cadena de misiones de verdad: habla con cada NPC, toca los nudos, ve las visiones, entra a los desiertos con Lienya y al Revés, y vence a los jefes.
import sys
from playwright.sync_api import sync_playwright
U = sys.argv[1]; Q = sys.argv[2] if len(sys.argv) > 2 else '67'; mal = []
def ok(n, c, x=''): print('ok ' if c else 'MAL', n, '' if c else x); c or mal.append(n)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg = b.new_page(viewport={'width': 640, 'height': 320}); er = []
    pg.on('pageerror', lambda e: er.append(str(e)[:300])); pg.on('console', lambda m: er.append(m.text[:300]) if m.type in ('error', 'warning') and 'ERR_' not in m.text and 'AudioContext' not in m.text and 'Canvas2D' not in m.text else None)
    pg.goto(U); pg.wait_for_timeout(1500); pg.click('#tNew'); pg.fill('#ccName', 'Ana'); pg.click('#ccGo'); pg.wait_for_timeout(1000)
    J = pg.evaluate
    J("""()=>{closeModal();const P=G.P;P.cls='mago';P.lv=700;P.cos=P.cos||{};calcStats(P);P.hp=P.maxhp;SETTINGS.autoQ=false;for(const id in QUESTS)if(!H6Q.includes(id))P.quests.done[id]=1;P.quests.active={};P.lny={st:9,fr:{}};
      window.HP=()=>{P.ifr=9;P.hp=P.maxhp};setInterval(HP,200);BOT97.cap=0;bot97Tick=()=>{};BOT97.open=0;window.LG=[];let v=G.paused;Object.defineProperty(G,'paused',{get:()=>v,set:x=>{if(x!==v)LG.push(x+' '+G.t.toFixed(2)+' '+new Error().stack.split('\\n').slice(2,9).map(s=>s.trim().split(' ')[1]).join('<'));v=x}});
      window.salta=()=>{for(let i=0;i<200&&XCN.on;i++)xcSkip();if(CINE.on)cineEnd()};}""")
    salta = lambda: J("()=>{if(XCN.on&&typeof xcSkip==='function')xcSkip();if(CINE.on)cineEnd();const m=document.querySelector('#modal');if(!m.hidden)closeModal()}")
    def hasta(js, n=100):  # espera a que se cumpla (y cierra los avisos que salgan)
        for _ in range(n):
            if J(js): return True
            pg.wait_for_timeout(100); J("()=>{const m=document.querySelector('#modal');if(!m.hidden)closeModal()}")
        print('   ', J("[curMapId(),G.t,G.fading,G.fade,G.paused,H6.cola.length,H6.cola[0]&&H6.cola[0][1],XCN.on,CINE.on,!!SCENE,G.P.dead,...['#dialog','#modal','#panel','#ltv'].map(q=>{const e=document.querySelector(q);return e&&!e.hidden?q+':'+e.innerText.slice(0,60):''})]")); print('    ', J('LG.slice(-4)')); return False
    def calma(n=60):
        for _ in range(n):
            pg.wait_for_timeout(100); salta()
            if J("!XCN.on&&!CINE.on&&!H6.cola.length&&!G.fading&&!(G.fade>0.05)&&!G.paused&&document.querySelector('#dialog').hidden"): return
    def ve(npc):  # ir a donde dice la guía y hablar
        J("""npc=>{let e=G.ents.find(x=>x.id===npc&&!x.remove&&x.map===curMapId());if(!e){const w=H6_NPC[npc]&&H6_NPC[npc]();if(w&&w[0]==='sin_pintar')setMap(makeSinPintar(),w[1]*16+8,w[2]*16+30,'up');else if(w&&w[0]==='cielo')setMap(G.maps.cielo||makeSky(),w[1]*16,w[2]*16,'up');else{const q=npcWorldPos(npc);setMap(G.world,q[0]*16+8,q[1]*16+24,'up')}}}""", npc); hasta(f"!!G.ents.find(x=>x.id==='{npc}'&&!x.remove)", 30); calma()
        return J("npc=>{const e=G.ents.find(x=>x.id===npc&&!x.remove);if(!e)return 0;G.P.x=e.x;G.P.y=e.y+18;return 1}", npc)
    if Q in ('7', 'mapa'): J("()=>{for(const q of H6Q)if(q.startsWith('bp'))G.P.quests.done[q]=1}")
    ids = J("H6Q"); ok('19 misiones', len(ids) == 19)
    if Q in ('6a', '6b', '7a', '7b'):
        k = {'6a': ids[:5], '6b': ids[5:10], '7a': ids[10:15], '7b': ids[15:]}[Q]; J("n=>{for(const q of H6Q.slice(0,n))G.P.quests.done[q]=1}", ids.index(k[0])); ids = k
    if Q == 'des':
        J("()=>{G.P.quests.done.bp1=G.P.quests.done.bp2=1}"); ids = ['bp3']
    if Q == 'hil':
        J("()=>{for(const q of H6Q)if(q<'ht5')G.P.quests.done[q]=1}"); ids = ['ht5', 'ht6']
    if Q == 'mapa':
        J("()=>{for(const q of H6Q)G.P.quests.done[q]=1;delete G.P.quests.done.ht8;delete G.P.quests.done.ht9}"); ids = ['ht8', 'ht9']
    for id in ids:
        if Q == '6' and id.startswith('ht') or Q == '7' and id.startswith('bp'): continue
        g = J("id=>QUESTS[id].giver", id); ok(f'{id}: se puede aceptar', J("id=>canOffer(id)", id), J("id=>{const Q=QUESTS[id];return [Q.lv,Q.pre,G.P.quests.done[Q.pre]]+''}", id))
        ok(f'{id}: {g} está en su sitio', ve(g)); J("id=>{const Q=QUESTS[id];for(const l of Q.offer.concat(Q.done,Q.prog,[Q.desc]))if(typeof l!=='string'||!l)throw 0;acceptQuest(id);G.P.track=id}", id); calma()
        for k in range(J("id=>QUESTS[id].obj.length", id)):
            o = J("([id,k])=>{const o=QUESTS[id].obj[k];return {t:o.t,f:o.f,m:o.hm,n:o.n||1,b:o.b,mm:o.m,fam:o.fam,npc:o.npc,hn:o.hn}}", [id, k])
            if o['t'] == 'flag' and not o['hn'] and o['f'] != 'bp_lny':
                if o['m'] != 'world' and J("curMapId()") != o['m']: J("m=>h6Paso(m)", o['m']); hasta(f"curMapId()==='{o['m']}'&&!!H6.ly&&!!H6.ent['{o['f']}']"); calma(); ok(f"  {o['m']}: Lienya acompaña", J("!!H6.ly&&G.ents.includes(H6.ly)"))
                if o['m'] == 'world' and J("curMapId()") != 'world': J("f=>setMap(G.world,H6P[f].x*16,H6P[f].y*16,'down')", o['f'])
                hasta(f"!!H6.ent['{o['f']}']"); r = J("f=>{const e=H6.ent[f];if(!e)return 'no hay ent';G.P.x=e.x;G.P.y=e.y+16;const t=interactTarget();if(!t||t.kind!=='xact'||t.o.f!==f)return 'interactTarget '+(t&&t.kind);const g=h6Meta();XACT[t.o.xact][2](t.o);return CINE.on?1:'sin visión'}", o['f']); ok(f"  {o['f']}: nudo y visión", r == 1, r); pg.wait_for_timeout(150); ok(f"  {o['f']}: hecho", J("f=>h6Est(f)===2", o['f'])); calma()
            elif o['t'] == 'flag' and o['hn']:
                ok(f"  {o['hn']}: está", ve(o['hn'])); r = J("n=>{const e=G.ents.find(x=>x.id===n&&!x.remove);openDialog(e);const t=[...document.querySelectorAll('#dialog button')].find(b=>b.textContent.includes(h6T('ht7.ask')));if(!t)return 'sin opción: '+document.querySelector('#dialog').innerText;t.click();return 1}", o['hn']); ok(f"  {o['f']}: pedir el hilo", r == 1, r)
                for _ in range(12):
                    if J("f=>questReady('ht7')||G.P.quests.active.ht7.p['mlt'.indexOf(f.slice(-1))]>=1", o['f']): break
                    J("()=>{const m=document.querySelector('#dmsg');if(m.onclick)m.onclick();const b=document.querySelector('#dopts .dopt');if(b)b.click()}"); pg.wait_for_timeout(200)
                ok(f"  {o['f']}: hecho", J("k=>G.P.quests.active.ht7.p[k]>=1", k)); J("closeDialog()")
            elif o['t'] == 'talk': ve(o['npc']); J("n=>{const e=G.ents.find(x=>x.id===n&&!x.remove);openDialog(e)}", o['npc']); J("closeDialog()")
            elif o['t'] == 'kill': J("([m,f,n])=>{const id=m||Object.keys(MOBS).find(k=>MOBS[k].fam===f);for(let i=0;i<n;i++)questEvent('kill',{m:id,fam:MOBS[id].fam})}", [o['mm'], o['fam'], o['n']])
            elif o['t'] == 'boss' and o['b'] != 'tj_hueco':
                r = J("b=>{const P=G.P,m=spawnMob(b,BOSSES[b].lv,P.x+50,P.y,0,null,true);m.map=P.map;m.hp=1;try{hitMob(m,1e9,{})}catch(e){}return m.dying||m.hp<=0?1:'vivo'}", o['b']); pg.wait_for_timeout(300)
                if o['b'] == 'tj_hilandera': ok('  escena tras la Hilandera', hasta("!!XCN.on"))
                calma()
            elif o['t'] == 'boss':
                J("()=>setMap(G.world,RV.costura[0]*16+8,RV.costura[1]*16+30,'up')"); hasta('!!RV.cE'); r = J("()=>{if(!RV.cE)return 'sin costura';const P=G.P;P.x=RV.cE.x;P.y=RV.cE.y+18;const t=interactTarget();if(!t||t.o.xact!=='rv_entra')return 'no';XACT.rv_entra[2](t.o);return 1}"); ok('  la costura abre el Revés', r == 1, r); hasta("curMapId()==='tj_reves'&&!G.fading"); ok('  dentro del Revés', J("curMapId()") == 'tj_reves')
                J("()=>{G.P.x=RV.at[0]*16+8;G.P.y=(RV.at[1]+7)*16}"); hasta("!!G.ents.find(e=>e.mid==='tj_hueco')"); ok('  está el Hueco', J("!!G.ents.find(e=>e.mid==='tj_hueco')")); salta()
                for mv in ('hu_agujas', 'hu_tirar', 'hu_huellas', 'hu_descose'): J("mv=>{salta0=0;const m=G.ents.find(e=>e.mid==='tj_hueco');bossMove(m,mv)}", mv); pg.wait_for_timeout(700)
                J("()=>{const m=G.ents.find(e=>e.mid==='tj_hueco');m.hp=1;hitMob(m,1e9,{})}"); pg.wait_for_timeout(200)
                hasta("!!XCN.on&&!!RV.oj")
                ok('  escena final y ojal', J("!!XCN.on&&!!RV.oj")); calma(); ok('  sin quedarse inmortal ni parado', J("!SCENE&&!XCN.on&&!G.paused"))
        ok(f'{id}: lista', J("id=>questReady(id)", id), J("id=>JSON.stringify(G.P.quests.active[id])", id))
        t = J("id=>turnInNpc(QUESTS[id])", id); ok(f'{id}: {t} para entregar', ve(t)); gm = J("(()=>{const a=h6Meta();return a===undefined?'sin meta':a&&a.loc?1:'sin sitio'})()"); ok(f'{id}: la guía sabe adónde', gm == 1, gm)
        J("id=>completeQuest(id)", id); pg.wait_for_timeout(300); calma(); ok(f'{id}: entregada', J("id=>!!G.P.quests.done[id]", id))
    if Q != '6': pg.wait_for_timeout(1200); calma(); Q in ('7', '7b', 'mapa', '67') and [ok(n, hasta(f"JSON.stringify(G.P).includes('{k}')", 40)) for n, k in (('premio: capa', 'c_h6_capa'), ('premio: anillo', 'acc_ojal'))]
    ok('Nihil sigue dormido', J("!G.ents.some(e=>e.mid==='nihil'&&!e.remove&&e.h6)")); ok('sin errores', not er); print(er[:6]); b.close()
print('FIN', len(mal)); sys.exit(bool(mal))
