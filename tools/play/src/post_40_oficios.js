// Play 1.0.105: sin el Mar de Dawn no hay vetas ni árboles de tier 23-25, así que las recetas que los piden no se pueden hacer: fuera de la Herrería.
for (let i = RECIPES.length - 1; i >= 0; i--) if ((RECIPES[i].mats || []).some(([m]) => /^(ore|log)2[345]$/.test(m))) RECIPES.splice(i, 1);
