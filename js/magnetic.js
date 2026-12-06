(() => {
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const buttons = [...document.querySelectorAll('[data-magnetic]')];
  let active = null, rect = null, raf = 0, x = 0, y = 0;
  function reset() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    if (active) { active.style.removeProperty('--mag-x'); active.style.removeProperty('--mag-y'); }
    active = null; rect = null;
  }
  function enabled() { return fine.matches && !reduced.matches; }
  for (const button of buttons) {
    button.addEventListener('pointerenter', e => {
      if (!enabled() || e.pointerType !== 'mouse') return;
      reset(); active = button; rect = button.getBoundingClientRect();
    });
    button.addEventListener('pointermove', e => {
      if (active !== button || !enabled()) return;
      const limit = button.closest('#hero') ? 9 : 5;
      const clamp = n => Math.max(-limit, Math.min(limit,n));
      x = clamp((e.clientX - rect.left - rect.width / 2) * .22);
      y = clamp((e.clientY - rect.top - rect.height / 2) * .22);
      if (!raf) raf = requestAnimationFrame(() => {
        raf = 0;
        if (active !== button) return;
        button.style.setProperty('--mag-x', `${x}px`);
        button.style.setProperty('--mag-y', `${y}px`);
      });
    });
    for (const event of ['pointerleave','pointercancel','blur','click']) button.addEventListener(event, () => { if (active === button) reset(); });
  }
  window.addEventListener('blur', reset);
  document.addEventListener('scroll', reset, {capture:true, passive:true});
  for (const mq of [fine,reduced]) { if (mq.addEventListener) mq.addEventListener('change', reset); else if (mq.addListener) mq.addListener(reset); }
})();
