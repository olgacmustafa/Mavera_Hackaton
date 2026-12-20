'use strict';
// Optional pointer-position highlight, restricted to existing navigation cards.
// Only visual properties are set; no navigation, state or data is changed.
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(pointer: fine)');
  let previous = null;
  let frame = 0;
  let next = null;
  document.addEventListener('pointermove', event => {
    if (reduced.matches || !fine.matches) return;
    const card = event.target.closest('.feature13,.subjectCard13,.gameTile,.card.topic,.hero13');
    if (previous && previous !== card) previous.classList.remove('glow16');
    previous = card;
    if (!card) return;
    next = {card,x:event.clientX,y:event.clientY};
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (!next || !next.card.isConnected || previous !== next.card) return;
      const {card,x,y}=next,rect=card.getBoundingClientRect();
      card.style.setProperty('--mx', (x-rect.left)+'px');
      card.style.setProperty('--my', (y-rect.top)+'px');
      card.classList.add('glow16');
    });
  }, {passive:true});
  document.addEventListener('pointerleave', () => {
    if (previous) previous.classList.remove('glow16');
    previous = next = null;
  });
})();
