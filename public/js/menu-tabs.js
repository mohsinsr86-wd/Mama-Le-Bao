// public/js/menu-tabs.js
// Loads menu items dynamically from /api/menu

(() => {
  const grid    = document.getElementById('menuGrid');
  const tabsEl  = document.getElementById('menuTabs');
  if (!grid || !tabsEl) return;

  let allItems = [];

  // ── Render items filtered by category ─────────────────────
  function renderItems(category) {
    const filtered = category === 'all' ? allItems : allItems.filter(i => i.category === category);

    if (!filtered.length) {
      grid.innerHTML = `<p style="color:#888;letter-spacing:1px;grid-column:1/-1">No items in this category yet.</p>`;
      return;
    }

    grid.innerHTML = filtered.map(item => `
      <article class="menu-item" data-category="${item.category}">
        <div class="menu-item__img">
          <img src="${item.image || ''}" alt="${item.name}" onerror="this.style.display='none'" />
        </div>
        <div class="menu-item__body">
          <div class="menu-item__head">
            <h3 class="menu-item__name">${item.name}</h3>
            <div class="menu-item__price">${item.price}</div>
          </div>
          <p class="menu-item__desc">${item.description}</p>
          <p class="menu-item__ingredients">${item.ingredients}</p>
        </div>
      </article>
    `).join('');
  }

  // ── Tab click ──────────────────────────────────────────────
  tabsEl.addEventListener('click', e => {
    const btn = e.target.closest('.menu__tab');
    if (!btn) return;
    tabsEl.querySelectorAll('.menu__tab').forEach(t => t.classList.remove('is-active'));
    btn.classList.add('is-active');
    renderItems(btn.dataset.category);
  });

  // ── Load from API ──────────────────────────────────────────
  async function loadMenu() {
    grid.innerHTML = `<p style="color:#888;letter-spacing:1px;grid-column:1/-1">Loading menu…</p>`;
    try {
      const res  = await fetch('/api/menu');
      const data = await res.json();
      allItems   = data.menu || [];
      renderItems('all');
    } catch {
      grid.innerHTML = `<p style="color:#888;letter-spacing:1px;grid-column:1/-1">Could not load menu.</p>`;
    }
  }

  loadMenu();
})();
