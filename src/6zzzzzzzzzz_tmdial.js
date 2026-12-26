(() => {
  const style = document.createElement('style');
  style.textContent = `
    #tmPick.core-dial { position:fixed!important; inset:max(3dvh,calc(50dvh - 214px)) auto auto 50%!important; transform:translateX(-50%)!important; width:min(470px,75vw)!important; height:min(428px,94dvh); max-width:none!important; box-sizing:border-box; padding:0!important; display:none; color:#f5e4b8; overflow:hidden; border:2px solid #ac813d!important; border-radius:20px!important; background:radial-gradient(ellipse at 50% 49%,#30213bf7,#171019fa 62%,#111014fa)!important; box-shadow:0 14px 38px #07040bd9,inset 0 0 0 4px #5a41234f; container-type:size; z-index:20!important;pointer-events:auto; }
    .core-title {position:absolute;left:0;right:0;top:4%;text-align:center;color:#e8c988;font-size:clamp(12px,4cqh,18px);letter-spacing:.06em;pointer-events:none}
    .core-wheel {position:absolute;left:50%;top:48%;transform:translate(-50%,-50%);width:min(61cqh,78cqw);aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,#311e3980 0 35%,#86623a 36% 36.6%,#261c29 37% 52%,#997546 53% 54%,#3d2b39 55% 66%,#b78d52 67% 68%,#30222d 69% 70%,transparent 71%);box-shadow:0 0 28px #0b070e80}
    .core-node,.core-arrow,.core-exit,.core-confirm {font-family:inherit;cursor:pointer;touch-action:manipulation;color:#fae7b9}
    .core-node {position:absolute;transform:translate(-50%,-50%);width:clamp(36px,14cqh,62px);aspect-ratio:1;border:2px solid #866143;border-radius:24%;background:linear-gradient(145deg,#3c293b,#16111c);box-shadow:0 3px 0 #0e0913,inset 0 0 0 2px #d2a16b20;display:grid;place-items:center;padding:0}
    .core-node i {margin:0!important;pointer-events:none}
    .core-node[aria-pressed=true] {border-color:#ffe2a3;background:radial-gradient(circle,var(--core-ink),#352637 72%);box-shadow:0 0 16px var(--core-ink),0 0 0 3px #d1a66265;scale:1.13;z-index:1}
    .core-portrait {position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:52%;height:52%;image-rendering:pixelated;pointer-events:none;filter:drop-shadow(0 3px 3px #0f0714)}
    .core-arrow,.core-exit {position:absolute;padding:0;display:grid;place-items:center;border:1px solid #b28750;background:#291b2c;border-radius:11px}
    .core-arrow {top:48%;transform:translateY(-50%);width:clamp(34px,11cqw,50px);aspect-ratio:1;font-size:clamp(19px,8cqh,32px)}
    .core-prev{left:5%}.core-next{right:5%}
    .core-exit {right:4%;top:4%;width:8%;aspect-ratio:1;font-size:clamp(14px,5cqh,22px);z-index:2}
    .core-info {position:absolute;top:78%;left:0;right:0;text-align:center;line-height:1.08;pointer-events:none}
    .core-info b{display:block;font-size:clamp(12px,5cqh,22px);color:#fff0cc}.core-info small{display:block;margin-top:3px;color:#d5b9a0;font-size:clamp(8px,3.2cqh,14px)}
    .core-confirm {position:absolute;bottom:2.2%;left:50%;transform:translateX(-50%);min-width:42%;border:1px solid #e4b971;border-radius:8px;background:linear-gradient(#755024,#39271d);padding:.25em .7em;font-size:clamp(11px,4cqh,17px)}
    .core-index {position:absolute;bottom:4%;right:5%;font-size:clamp(9px,3.6cqh,15px);color:#d6b17a}
    .core-dial :focus-visible {outline:2px solid #fff4cc;outline-offset:2px}
  `;
  document.head.append(style);
  let selected = 0;
  const onTap = (button, action) => {
    button.addEventListener("pointerdown", e => e.stopPropagation());
    button.addEventListener("click", e => { e.stopPropagation(); action(); });
  };
  function openDial(open) {
    const pick = document.getElementById('tmPick');
    if (!pick) return;
    if (!open && !pick.classList.contains("core-dial")) return;
    pick.classList.add('core-dial');
    pick.style.display = open ? 'block' : 'none';
    if (!open) return;
    selected = Math.max(0, TM_FORM_IDS.indexOf(tmFormId(G.P)));
    renderDial(pick);
  }
  function renderDial(pick) {
    const ids = TM_FORM_IDS, id = ids[selected], form = TM_FORMS[id];
    const visible = Math.min(5, ids.length);
    const focusClass = document.activeElement?.classList;
    const focusTarget = focusClass?.contains('core-next') ? '.core-next'
      : focusClass?.contains('core-prev') ? '.core-prev'
      : focusClass?.contains('core-node') ? '.core-node[aria-pressed=true]' : null;
    pick.innerHTML = `<div class="core-title">${L2('Brazalete de núcleos','Core Bracelet')}</div>
      <button class="core-exit" aria-label="${L2('Cerrar','Close')}">×</button>
      <button class="core-arrow core-prev" aria-label="${L2('Forma anterior','Previous form')}">‹</button>
      <div class="core-wheel"><canvas class="core-portrait" width="136" height="136"></canvas>${Array.from({length:visible},(_,slot)=>{
        const index = (selected + slot + ids.length - Math.floor(visible/2)) % ids.length;
        const angle = (slot - Math.floor(visible/2)) * Math.PI * 2 / visible - Math.PI/2;
        const key = ids[index];
        return `<button class="core-node" data-core-index="${index}" data-core-form="${key}" aria-label="${tmFormName(key)}" aria-pressed="${index===selected}" style="left:${50+44*Math.cos(angle)}%;top:${50+44*Math.sin(angle)}%;--core-ink:${TM_FORMS[key].col}">${tmGemHTML(key,16)}</button>`;
      }).join('')}</div>
      <button class="core-arrow core-next" aria-label="${L2('Forma siguiente','Next form')}">›</button>
      <div class="core-info" aria-live="polite"><b>${tmFormName(id)}</b><small>${L2(form.role[0],form.role[1])}</small></div>
      <span class="core-index">${selected+1} / ${ids.length}</span>
      <button class="core-confirm">${L2('Transformar','Transform')}</button>`;
    if (focusTarget) pick.querySelector(focusTarget)?.focus({preventScroll:true});
    const preview = {...G.P,app:{...G.P.app,tmForm:id}};
    const atlas = tmAtlas(preview);
    const portrait = pick.querySelector('canvas');
    const ctx = portrait.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    if (atlas.grande) atlas.grande(portrait); else atlasBlit(ctx, atlas, atlas.idx.idle, DIRI.down, 0, 0, 136, 136);
    const step = delta => {selected=(selected+delta+ids.length)%ids.length;renderDial(pick);};
    onTap(pick.querySelector('.core-prev'),()=>step(-1));
    onTap(pick.querySelector('.core-next'),()=>step(1));
    onTap(pick.querySelector('.core-exit'),()=>openDial(false));
    onTap(pick.querySelector('.core-confirm'), () => {
      openDial(false);
      if (!tmActive(G.P) || tmFormId(G.P) !== id) tmToggle(G.P, id);
    });
    for (const button of pick.querySelectorAll('.core-node')) onTap(button,()=>{selected=Number(button.dataset.coreIndex);renderDial(pick);});
  }
  hookAround('tmPickOpen', (_next, open) => openDial(open));
})();
