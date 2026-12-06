// Los retratos salen de la definición del objetivo, con el mismo dibujo que usa el combate.
function storyEnemyTargets(Q, cls) {
  if (!Q || (!Q.main && !Q.id?.startsWith('evo_'))) return [];
  const objectives = Q.id === 'q42' ? EVO_STEPS[cls] || [] : Q.obj;
  return objectives.flatMap(o => {
    if (o.t === 'boss' && BOSSES[o.b]) return [{ def: BOSSES[o.b], boss: true }];
    if (o.t === 'kill' && o.m && MOBS[o.m]) return [{ def: MOBS[o.m], count: o.n || 1 }];
    if (o.t === 'kill' && o.fam) {
      return Object.values(MOBS).filter(m => m.fam === o.fam).map(def => ({ def, count: o.n || 1 }));
    }
    if (o.t === 'flag' && o.f?.startsWith('duelo_')) return [{ def: storyShadowDef() }];
    return [];
  });
}

function renderStoryEnemies(detail, Q, cls) {
  const targets = storyEnemyTargets(Q, cls);
  if (!detail || !targets.length) return;
  const gallery = document.createElement('section');
  gallery.className = 'story-enemies';
  gallery.innerHTML = `<h3>${L2('Enemigos de esta misión', 'Enemies in this quest')}</h3>
    <div class="story-enemy-grid">${targets.map(({ def, boss, count }) => {
      const level = Array.isArray(def.lv) ? def.lv.join('–') : def.lv;
      return `<figure class="story-enemy"><canvas width="96" height="96" aria-hidden="true"></canvas>
        <figcaption><b>${esc(def.n)}</b><small>${boss ? L2('Jefe', 'Boss') + ' · ' : ''}
        ${L2('Nv.', 'Lv.')} ${level}${count > 1 ? ' · ×' + count : ''}</small></figcaption></figure>`;
    }).join('')}</div>`;
  detail.querySelector('.sub')?.after(gallery);
  let i = 0;
  bestChunk([...gallery.querySelectorAll('canvas')], canvas => {
    const def = targets[i++].def;
    const atlas = mobAtlasFor(def.art);
    if (!atlas?.img) return;
    const ctx = canvas.getContext('2d');
    const scale = Math.min((canvas.width - 8) / atlas.fw, (canvas.height - 8) / atlas.fh);
    const w = Math.round(atlas.fw * scale), h = Math.round(atlas.fh * scale);
    ctx.imageSmoothingEnabled = false;
    atlasBlit(ctx, atlas, atlas.idx.idle || 0, 0, Math.floor((canvas.width - w) / 2), Math.floor((canvas.height - h) / 2), w, h);
  });
}
