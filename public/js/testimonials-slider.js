// public/js/testimonials-slider.js
// Infinite auto-scrolling loop — fully responsive

(() => {
  const track    = document.getElementById('testimonialsTrack');
  const controls = document.querySelector('.testimonials__controls');
  const dotsEl   = document.getElementById('testiDots');
  if (!track) return;

  // Hide controls and dots
  if (controls) controls.style.display = 'none';
  if (dotsEl)   dotsEl.style.display   = 'none';

  // Duplicate cards for seamless infinite loop
  const originalCards = Array.from(track.children);
  originalCards.forEach(card => {
    const clone = card.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    track.appendChild(clone);
  });

  // Track styles
  track.style.display    = 'flex';
  track.style.willChange = 'transform';
  track.style.transition = 'none';

  let position  = 0;
  let animId    = null;
  let loopWidth = 0;
  const speed   = 0.5; // px per frame — increase for faster scroll

  function getLoopWidth() {
    const firstCard = track.querySelector('.testimonial-card');
    if (!firstCard) return 0;
    const trackStyle = window.getComputedStyle(track);
    const gap        = parseFloat(trackStyle.gap || trackStyle.columnGap || '0');
    return originalCards.length * (firstCard.offsetWidth + gap);
  }

  function animate() {
    position -= speed;
    if (Math.abs(position) >= loopWidth) {
      position = 0;
    }
    track.style.transform = `translateX(${position}px)`;
    animId = requestAnimationFrame(animate);
  }

  function start() {
    loopWidth = getLoopWidth();
    if (animId) cancelAnimationFrame(animId);
    position = 0;
    animId = requestAnimationFrame(animate);
  }

  // Pause on hover — let users read
  track.addEventListener('mouseenter', () => cancelAnimationFrame(animId));
  track.addEventListener('mouseleave', () => { animId = requestAnimationFrame(animate); });

  // Recalculate on resize (card width changes at breakpoints)
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(start, 200);
  });

  // Start after layout settles
  setTimeout(start, 150);
})();
