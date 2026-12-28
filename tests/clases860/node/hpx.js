// prueba: puntos extra de vida a la forma (HPX=20 → +20 puntos)
hookAfter('calcStats',(S,P)=>{if(!tmActive(P)||!S)return;const b=TM_FORMS[tmFormId(P)].buff(tmGrowth(P));S.maxhp=Math.round(S.maxhp*(1+HPX/100/(1+b.hp)))});
