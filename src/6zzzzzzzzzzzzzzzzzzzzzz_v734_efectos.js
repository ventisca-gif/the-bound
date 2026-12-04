// 7.34 · Sprites ilustrados para los efectos de los dos paquetes.
{   // desde la 7.35 vale para las dos ediciones (antes solo APK original)
  const art = {};
  for (const [id, [width, height, packed]] of Object.entries(V734_FX_PIXELS)) {
    const canvas = mkCanvas(width, height);
    const bytes = Uint8ClampedArray.from(atob(packed), ch => ch.charCodeAt(0));
    canvas.getContext('2d').putImageData(new ImageData(bytes, width, height), 0, 0);
    art[id] = { canvas, icon: canvas.toDataURL() };
  }

  hookBefore('wfxDraw', (f, cx, cy, context) => {
    const sprite = art[f?.k];
    if (!sprite) return;
    const ctx = context || WFX_CTX;
    if (!ctx || !(f.dur > 0)) return;
    const p = clamp(f.t / f.dur, 0, 1);
    const reach = f.r || 22;
    const size = reach * (1.65 + p * .68);
    const angle = f.ang || 0;
    // Fill the swing quickly, then let the illustrated blade carry through and fade.
    ctx.save();
    try {
      ctx.translate(Math.round(f.x - cx), Math.round(f.y - cy));
      ctx.scale(1, .8);
      ctx.rotate(angle + (p - .26) * .72);
      ctx.globalAlpha *= Math.min(1, p * 12 + .12) * (1 - p ** 2);
      ctx.imageSmoothingEnabled = false;
      const w = Math.round(size);
      const h = Math.round(w * sprite.canvas.height / sprite.canvas.width);
      ctx.drawImage(sprite.canvas, Math.round(reach * .36 - w / 2), -Math.round(h / 2), w, h);
    } finally {
      ctx.restore();
    }
    return HOOK_SKIP;
  });
  hookAfter('wfxIcon', (_, id, size) => {
    if (!art[id]) return;
    return '<img alt="" width="' + size + '" height="' + size
      + '" style="image-rendering:pixelated;object-fit:contain" src="' + art[id].icon + '">';
  });

  for (const id of ['pd_caramelo_aura', 'pd_brasa_aura', 'pd_acebo_aura']) {
    if (!art[id] || !AURA2[id]) continue;
    const sprite = art[id].canvas;
    const particles = AURA2[id];
    const fire = id === 'pd_brasa_aura';
    function paint(ctx, hero, t) {
      const wave = Math.sin(t * (fire ? 5 : 2.7));
      const width = Math.min(160, Math.max(104, hero.bodyW + 56) + wave * 4);
      const height = Math.min(161, Math.max(102, hero.bodyH + 44) + wave * 5);
      const x = Math.round(hero.cx - width / 2);
      const y = Math.round(hero.maxY + 9 - height);
      ctx.imageSmoothingEnabled = false;
      ctx.globalAlpha = .86 + wave * .1;
      ctx.drawImage(sprite, x, y, Math.round(width), Math.round(height));
      ctx.globalAlpha = 1;
      particles(ctx, hero, t);
    }
    // The same renderer composites the aura first in both the wardrobe and world.
    paint.hd = true;
    AURA2[id] = paint;
  }
}
