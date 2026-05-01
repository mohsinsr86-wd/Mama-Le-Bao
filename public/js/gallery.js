// public/js/gallery.js
// Loads gallery images dynamically from /api/gallery

(() => {
  const grid = document.querySelector('.gallery__grid');
  if (!grid) return;

  async function loadGallery() {
    try {
      const res  = await fetch('/api/gallery');
      const data = await res.json();
      const items = data.gallery || [];

      if (!items.length) {
        grid.innerHTML = `<p style="color:#888;letter-spacing:1px">No gallery images yet.</p>`;
        return;
      }

      grid.innerHTML = items.map(item => `
        <div class="gallery__item">
          <img src="${item.image}" alt="${item.alt || ''}" onerror="this.style.display='none'" />
        </div>
      `).join('');
    } catch {
      grid.innerHTML = `<p style="color:#888;letter-spacing:1px">Could not load gallery.</p>`;
    }
  }

  loadGallery();
})();
