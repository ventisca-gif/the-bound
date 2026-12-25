# Ninguna misión da experiencia de más (8.33): python3 tests/misiones_xp.py URL
import sys, json; from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg = b.new_page(viewport={'width': 900, 'height': 500}); er = []; pg.on('pageerror', lambda e: er.append(str(e)[:200]))
    pg.goto(sys.argv[1]); pg.wait_for_timeout(1500); pg.click('#tNew'); pg.fill('#ccName', 'Ana'); pg.click('#ccGo'); pg.wait_for_timeout(2500)
    r = pg.evaluate("""()=>{const P=G.P,mal=[],o={};let n=0;P.xpBT=0;const total=()=>{let t=P.xp;for(let l=1;l<P.lv;l++)t+=xpToNext(l);return t};
      for(const id in QUESTS){const Q=QUESTS[id];if(!Q.rew||!Q.rew.xp)continue;n++;const k=Q.rew.xp/xpToNext(Math.min(699,Q.lv||1));if(k>3.01)mal.push([id,Q.lv,k])}
      // entregadas de verdad, cada una al nivel en que se ofrece: cuánto sube
      const da=ids=>{const t=[];for(const id of ids){P.lv=Math.max(P.lv,QUESTS[id].lv);const a=P.lv;P.quests.active[id]={p:QUESTS[id].obj.map(()=>99)};completeQuest(id);if(P.lv-a>4)mal.push([id,a,P.lv]);t.push(id+' '+a+'→'+P.lv)}return t};
      P.lv=200;P.xp=0;o.cielo=da(['q33','q34','q35','q36','q37','q38','q39','q40','q41','q42','q43','q44']);
      P.lv=240;P.xp=0;o.evo=da(['evo_'+P.cls+'_1','evo_'+P.cls+'_2','evo_'+P.cls+'_3'].filter(q=>QUESTS[q]));
      P.lv=30;P.xp=0;o.idolo=da(['is_mei1','is_mei2','is_mei3'].filter(q=>QUESTS[q]));
      P.lv=250;P.xp=0;o.velo=da(['vr1','vr2','vr3','vr4','vr5','vr6'].filter(q=>QUESTS[q]));
      // una creada sobre la marcha tampoco se escapa
      P.lv=200;P.xp=0;const x0=total();QUESTS.zz_prueba={id:'zz_prueba',n:'x',lv:200,obj:[{t:'talk',npc:'mira'}],rew:{xp:9e6}};P.quests.active.zz_prueba={p:[1]};completeQuest('zz_prueba');delete QUESTS.zz_prueba;if(P.lv>202)mal.push(['al vuelo',P.lv]);
      return {n,mal,o}}""")
    print(json.dumps(r['o'], ensure_ascii=False)); print(r['n'], 'misiones miradas'); b.close(); mal = r['mal'] + er
print('MAL: ' + json.dumps(mal, ensure_ascii=False) if mal else 'TODO OK'); sys.exit(bool(mal))
