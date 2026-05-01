// public/js/chefs-slider.js
// Loads chefs dynamically from /api/chefs

(() => {
  const track   = document.getElementById('chefsTrack');
  const dotsEl  = document.getElementById('chefsDots');
  const prevBtn = document.getElementById('chefsPrev');
  const nextBtn = document.getElementById('chefsNext');
  if (!track) return;

  let chefs      = [];
  let current    = 0;
  let perView    = getPerView();
  let maxIndex   = 0;

  function getPerView() {
    return window.innerWidth < 600 ? 1 : window.innerWidth < 900 ? 2 : window.innerWidth < 1200 ? 3 : 4;
  }

  function renderChefs() {
    track.innerHTML = chefs.map(chef => `
      <article class="chef-card">
        <img src="${chef.image}" alt="${chef.name}" onerror="this.style.display='none'" />
        <div class="chef-card__overlay">
          <div class="chef-card__name">${chef.name}</div>
          <div class="chef-card__role">${chef.role}</div>
        </div>
      </article>
    `).join('');
  }

  function renderDots() {
    if (!dotsEl) return;
    dotsEl.innerHTML = '';
    for (let i = 0; i <= maxIndex; i++) {
      const dot = document.createElement('button');
      dot.className = 'chefs__dot' + (i === current ? ' is-active' : '');
      dot.setAttribute('aria-label', `Slide ${i + 1}`);
      dot.addEventListener('click', () => goTo(i));
      dotsEl.appendChild(dot);
    }
  }

  function goTo(index) {
    current = Math.max(0, Math.min(index, maxIndex));
    const cardWidth = track.querySelector('.chef-card')?.offsetWidth || 0;
    const gap       = 16;
    track.style.transform = `translateX(-${current * (cardWidth + gap)}px)`;
    track.style.transition = 'transform 0.4s ease';
    renderDots();
  }

  function updateLayout() {
    perView  = getPerView();
    maxIndex = Math.max(0, chefs.length - perView);
    current  = Math.min(current, maxIndex);
    goTo(current);
  }

  prevBtn?.addEventListener('click', () => goTo(current - 1));
  nextBtn?.addEventListener('click', () => goTo(current + 1));
  window.addEventListener('resize', updateLayout);

  async function loadChefs() {
    try {
      const res  = await fetch('/api/chefs');
      const data = await res.json();
      chefs = data.chefs || [];
      renderChefs();
      updateLayout();
      renderDots();
    } catch {
      track.innerHTML = `<p style="color:#888;letter-spacing:1px">Could not load chefs.</p>`;
    }
  }

  loadChefs();
})();
