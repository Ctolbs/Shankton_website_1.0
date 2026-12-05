// ── Shankton Properties ─────────────────────────────────────────────────────
// Single source of truth for the collection. Homepage cards are generated
// from this array — add/edit here, not in index.html.
//
// status: "active" | "coming-soon" | "offline"

const SHANKTON_PROPERTIES = [
  {
    id: "harbour",
    name: "Shankton Harbour",
    location: "Playa Gigante · Nicaragua",
    tagline: "The only home in Gigante with its own sea shelf. Tide pools, snorkeling, and reef fishing — from your own platform.",
    specs: "3 BR · 3.5 BA · Sleeps 8",
    rating: 4.85,
    reviews: 294,
    url: "harbour/",
    photos: [
      "images/nica/harbour/pool-chairs-sunny.jpg",
      "images/nica/harbour/hero.jpg",
      "images/nica/harbour/pool.jpg",
      "images/nica/harbour/bedroom.jpg",
      "images/nica/harbour/dining.jpg",
      "images/nica/harbour/kitchen.jpg",
    ],
    gradient: "linear-gradient(160deg,#1A332F 0%,#0d1e1c 100%)",
    status: "active"
  },
  {
    id: "tower",
    name: "Shankton Tower",
    location: "Playa Gigante · Nicaragua",
    tagline: "Cliff-top Pacific views. Malibu-rugged, four floors up. Cliff-edge pool over the ocean. Private beach. Bunk room for the kids.",
    specs: "4 BR + bunk · 4 BA · Sleeps 12",
    rating: 4.78,
    reviews: 312,
    url: "tower/",
    photos: [
      "images/nica/tower/pool-infinity.jpg",
      "images/nica/tower/hero.jpg",
      "images/nica/tower/living-ocean-doors.jpg",
      "images/nica/tower/exterior-cliff.jpg",
      "images/nica/tower/bedroom.jpg",
      "images/nica/tower/kitchen-island.jpg",
    ],
    gradient: "linear-gradient(160deg,#152B28 0%,#0a1210 100%)",
    status: "active"
  },
  {
    id: "treehouse",
    name: "Shankton Treehouse",
    location: "Redonda Bay · Nicaragua",
    tagline: "On stilts in the canopy above Redonda Bay. Dark timber, shutters open to the breeze, and your own stone plunge pool.",
    specs: "2 king suites · 2 BA · Sleeps 6",
    rating: null,   // new listing: no reviews yet; card hides the rating line
    reviews: null,
    url: "treehouse/",
    photos: [
      "images/nica/treehouse/hero.jpg",
      "images/nica/treehouse/exterior-canopy.jpg",
      "images/nica/treehouse/plunge-pool.jpg",
      "images/nica/treehouse/living-open.jpg",
      "images/nica/treehouse/bedroom-master.jpg",
      "images/nica/treehouse/kitchen.jpg",
    ],
    gradient: "linear-gradient(160deg,#1A332F 0%,#0d1e1c 100%)",
    status: "active"
  },
  {
    id: "peninsula",
    name: "Shankton Peninsula",
    location: "Belmont Shore · Long Beach",
    tagline: "Two private suites between the bay and the Pacific. Roof decks with 360° views. Fifty meters to sand. Walk to 2nd Street.",
    specs: "2 units · 2 Kings + sleeper · Sleeps 12",
    rating: 4.88,
    reviews: 367,
    url: "peninsula/",
    photos: [
      "images/lgb/a/rooftop-full.jpg",
      "images/lgb/living.jpg",
      "images/lgb/bedroom.jpg",
      "images/lgb/kitchen.jpg",
      "images/lgb/living2.jpg",
    ],
    gradient: "linear-gradient(160deg,#1f2e2c 0%,#0e1a19 100%)",
    status: "active"
  },
  {
    id: "hideout",
    name: "Shankton Hideout",
    location: "Playa Redonda · Nicaragua",
    tagline: "",
    specs: "",
    rating: null,
    reviews: null,
    url: null,
    gradient: "linear-gradient(160deg,#1A332F 0%,#0d1e1c 100%)",
    status: "coming-soon",
    statusLabel: "Coming Back Soon",
    statusNote: "Shankton Hideout — Playa Redonda, Nicaragua. Currently offline."
  }
];

// ── Renderer ─────────────────────────────────────────────────────────────────

(function () {
  const grid   = document.getElementById('collection-grid');
  const teaser = document.getElementById('collection-teaser');
  if (!grid) return;

  const active    = SHANKTON_PROPERTIES.filter(p => p.status === 'active');
  const nonActive = SHANKTON_PROPERTIES.filter(p => p.status !== 'active');

  grid.innerHTML = active.map(p => {
    let imageBlock;
    if (p.photos && p.photos.length > 1) {
      const slides = p.photos.map((src, i) =>
        `<img src="${src}" alt="${p.name}" class="pc-slide${i === 0 ? ' active' : ''}" loading="${i === 0 ? 'eager' : 'lazy'}">`
      ).join('');
      const dots = p.photos.map((_, i) =>
        `<span class="pc-dot${i === 0 ? ' active' : ''}"></span>`
      ).join('');
      imageBlock = `
        <div class="pc" data-idx="0">
          ${slides}
          <button class="pc-prev" aria-label="Previous photo">&#8249;</button>
          <button class="pc-next" aria-label="Next photo">&#8250;</button>
          <div class="pc-dots">${dots}</div>
        </div>`;
    } else {
      const src = (p.photos && p.photos[0]) || '';
      imageBlock = src
        ? `<img src="${src}" alt="${p.name}" loading="lazy" style="width:100%;height:100%;object-fit:cover;">`
        : `<div class="property-card-image-placeholder" style="background:${p.gradient};min-height:280px;">
             <span class="eyebrow" style="color:rgba(245,241,232,0.3);">Photo coming</span>
           </div>`;
    }

    return `
    <a href="${p.url}" class="property-card">
      <div class="property-card-image">${imageBlock}</div>
      <div class="property-card-body">
        <p class="eyebrow property-card-location">${p.location}</p>
        <h3 class="property-card-name">${p.name}</h3>
        <p class="property-card-tagline">${p.tagline}</p>
        <div class="property-card-meta">
          <div>
            <div class="property-specs">${p.specs}</div>
            ${p.rating ? `<div class="property-card-rating" style="margin-top:4px;">
              <span class="star">★</span> ${p.rating} · ${p.reviews} reviews
            </div>` : ''}
          </div>
          <span class="property-card-link">Photos &amp; book <span>→</span></span>
        </div>
      </div>
    </a>`;
  }).join('');

  if (teaser && nonActive.length) {
    teaser.innerHTML = nonActive.map(p => `
    <div style="margin-top:2px;background:#0f1413;padding:24px;display:flex;align-items:center;justify-content:space-between;gap:24px;">
      <div style="display:flex;align-items:center;gap:16px;">
        <span style="font-size:10px;letter-spacing:2.5px;text-transform:uppercase;color:var(--sand);font-weight:500;border:1px solid rgba(212,185,140,0.3);padding:4px 10px;white-space:nowrap;">${p.statusLabel || 'Coming Soon'}</span>
        <span style="font-size:14px;color:rgba(245,241,232,0.45);">${p.statusNote || p.name + ' — ' + p.location}</span>
      </div>
      <a href="#newsletter" style="font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:rgba(245,241,232,0.3);white-space:nowrap;transition:color 0.15s;" onmouseover="this.style.color='rgba(245,241,232,0.7)'" onmouseout="this.style.color='rgba(245,241,232,0.3)'">Get notified →</a>
    </div>`).join('');
  }

  initCarousels();
})();

// ── Carousel logic ────────────────────────────────────────────────────────────

function initCarousels() {
  document.querySelectorAll('.pc').forEach(pc => {
    let timer = startAuto(pc);

    pc.addEventListener('mouseenter', () => { clearInterval(timer); });
    pc.addEventListener('mouseleave', () => { timer = startAuto(pc); });

    pc.querySelector('.pc-prev').addEventListener('click', e => {
      e.preventDefault(); e.stopPropagation();
      pcStep(pc, -1);
    });
    pc.querySelector('.pc-next').addEventListener('click', e => {
      e.preventDefault(); e.stopPropagation();
      pcStep(pc, 1);
    });
  });
}

function startAuto(pc) {
  return setInterval(() => pcStep(pc, 1), 4000);
}

function pcStep(pc, dir) {
  const slides = pc.querySelectorAll('.pc-slide');
  const dots   = pc.querySelectorAll('.pc-dot');
  let idx = parseInt(pc.dataset.idx, 10);

  slides[idx].classList.remove('active');
  dots[idx].classList.remove('active');

  idx = (idx + dir + slides.length) % slides.length;

  slides[idx].classList.add('active');
  dots[idx].classList.add('active');
  pc.dataset.idx = idx;
}
