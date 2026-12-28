const h=require('./h.js');const E=h.E;
module.exports=async(cls,opt={})=>{await h.boot();
E(`render=function(){};updateHUD=function(){};prewarm=function(){};loopBody=function(){};for(const n of ['toast','banner','floatText','burst','sfx','part','lootFx','drawHero','drawHumanoid','px3Tick','x822Next','hrsTick','hrsSelfAll','setMusic','ambient','updateTracker','netTick','saveGame','hdDetail','r143Work','respawnResources','tip','vibrate','trainTick','vehicleTick','trainHazard','v718FootTick','rz9SecMount','secNotify','downUI','updateNPC','townTick','nightLifeTick'])try{eval('typeof '+n+"==='function'&&("+n+'=function(){})')}catch(e){}`);
if(cls){E(`CC.cls='${cls}';startGame(null,true,'Prueba')`);h.adv(2000);await h.tick();E('(()=>{const b=document.getElementById("introOk");b&&b.onclick&&b.onclick()})()');h.adv(200);}
return h;};
