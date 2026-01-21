// Mike Byrne — Shared UI behaviors (carousel + property gallery)

(function () {
  // =========================
  // Seamless infinite carousel (conveyor)
  // =========================
  function initConveyorCarousel(rootId) {
    const viewport = document.getElementById(rootId);
    if (!viewport) return;
    const track = viewport.querySelector('.carouselLoop__track');
    if (!track) return;

    const getGap = () => {
      const g = getComputedStyle(track).gap || '0px';
      const n = parseFloat(g);
      return Number.isFinite(n) ? n : 0;
    };

    const stepFor = () => {
      const first = track.children[0];
      if (!first) return 0;
      return first.getBoundingClientRect().width + getGap();
    };

    let busy = false;

    const next = () => {
      if (busy) return;
      busy = true;
      const step = stepFor();
      track.style.transition = 'transform 260ms ease';
      track.style.transform = `translateX(${-step}px)`;

      const onEnd = () => {
        track.removeEventListener('transitionend', onEnd);
        track.style.transition = 'none';
        track.style.transform = 'translateX(0px)';
        track.appendChild(track.children[0]);
        requestAnimationFrame(() => { busy = false; });
      };
      track.addEventListener('transitionend', onEnd);
    };

    const prev = () => {
      if (busy) return;
      busy = true;

      const last = track.children[track.children.length - 1];
      if (!last) { busy = false; return; }

      track.style.transition = 'none';
      track.insertBefore(last, track.children[0]);

      const step = stepFor();
      track.style.transform = `translateX(${-step}px)`;

      requestAnimationFrame(() => {
        track.style.transition = 'transform 260ms ease';
        track.style.transform = 'translateX(0px)';
        const onEnd = () => {
          track.removeEventListener('transitionend', onEnd);
          track.style.transition = 'none';
          requestAnimationFrame(() => { busy = false; });
        };
        track.addEventListener('transitionend', onEnd);
      });
    };

    document.querySelectorAll(`[data-carousel-loop="${rootId}"]`).forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.classList.contains('carouselLoop__btn--left')) prev();
        else next();
      });
    });

    viewport.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    });
  }

  function initAllCarousels() {
    document.querySelectorAll('.carouselLoop__viewport[id]').forEach((el) => {
      initConveyorCarousel(el.id);
    });
  }

  // =========================
  // Property gallery (grid + lightbox)
  // =========================
  function srcAtSize(src, target) {
    // Expected pattern: "...-1600.webp" (or -900/-2200). Swap the size token.
    return src.replace(/-(900|1600|2200)\.webp$/i, `-${target}.webp`);
  }

  function srcsetFor(src1600) {
    const s900 = srcAtSize(src1600, 900);
    const s1600 = srcAtSize(src1600, 1600);
    const s2200 = srcAtSize(src1600, 2200);
    return `${s900} 900w, ${s1600} 1600w, ${s2200} 2200w`;
  }

  function sizesHintFor(cardSize) {
    // Quality-first hints; browsers may still choose larger sources on high-DPI.
    // Keep simple to avoid layout coupling.
    if (cardSize === 's') return '(max-width: 700px) 46vw, (max-width: 1100px) 22vw, 18vw';
    if (cardSize === 'xl') return '(max-width: 700px) 92vw, (max-width: 1100px) 70vw, 60vw';
    if (cardSize === 'l') return '(max-width: 700px) 92vw, (max-width: 1100px) 55vw, 45vw';
    return '(max-width: 700px) 92vw, (max-width: 1100px) 45vw, 30vw';
  }

  function initPropertyGallery() {
    const body = document.body;
    if (!body || !body.classList.contains('propertyPage')) return;

    const slug = (body.dataset && body.dataset.slug) ? body.dataset.slug : '';
    const base = (body.dataset && body.dataset.base) ? body.dataset.base : '';
    const props = window.BYRNE_PROPERTIES || [];
    const p = props.find(x => x.slug === slug) || null;
    if (!p) return;

    const hero = document.getElementById('propHero');
    const cover = (p.images && p.images[0] && p.images[0].src) ? p.images[0].src : '';
    if (hero && cover) hero.style.setProperty('--property-hero', `url("${base + cover}")`);

    const title = document.getElementById('propTitle');
    if (title) title.textContent = p.address || 'Property';

    const meta = document.getElementById('propMeta');
    if (meta) meta.textContent = p.neighborhood || '';

    const redfin = document.getElementById('propRedfin');
    if (redfin && p.redfinUrl) redfin.href = p.redfinUrl;

    const lines = document.getElementById('propLines');
    if (lines) {
      const status = p.status ? `<div>Status: ${p.status}</div>` : '';
      const specs = (p.beds || p.baths || p.sqft)
        ? `<div>${p.beds || ''}bd • ${p.baths || ''} ba • ${p.sqft ? Number(p.sqft).toLocaleString() : ''} sq ft</div>`
        : '';
      lines.innerHTML = status + specs;
    }

    const images = Array.isArray(p.images) ? p.images : [];

    // Render grid
    const grid = document.getElementById('propGrid');
    if (grid) {
      grid.innerHTML = images.map((img, i) => {
        const size = img.size ? img.size : 'm';
        const src1600 = base + img.src;
        const srcset = srcsetFor(src1600);
        const sizes = sizesHintFor(size);
        return `
          <button class="galleryItem galleryItem--${size}" type="button" data-gallery-index="${i}" aria-label="Open photo ${i + 1}">
            <img src="${src1600}" srcset="${srcset}" sizes="${sizes}" alt="" loading="lazy" decoding="async" />
          </button>
        `;
      }).join('');
    }

    // Lightbox wiring
    const lb = document.getElementById('lightbox');
    const lbImg = document.getElementById('lightboxImg');
    const closeBtn = lb ? lb.querySelector('.lightbox__close') : null;
    const prevBtn = lb ? lb.querySelector('.lightbox__nav--prev') : null;
    const nextBtn = lb ? lb.querySelector('.lightbox__nav--next') : null;

    // Accessibility: restore focus to the clicked thumbnail after closing.
    let lastActiveEl = null;

    let current = 0;
    const len = images.length;

    const setImg = (idx) => {
      if (!lbImg || !len) return;
      const img = images[idx];
      // Always load the largest variant in full-screen viewing mode.
      const src1600 = base + img.src;
      lbImg.src = srcAtSize(src1600, 2200);
    };

    const open = (idx) => {
      if (!lb || !len) return;
      lastActiveEl = document.activeElement;
      current = ((idx % len) + len) % len;
      setImg(current);
      lb.classList.add('isOpen');
      lb.setAttribute('aria-hidden', 'false');
      document.body.classList.add('lbOpen');

      // Move focus into the dialog for keyboard users.
      if (closeBtn && closeBtn.focus) {
        requestAnimationFrame(() => closeBtn.focus());
      }
    };

    const close = () => {
      if (!lb) return;
      lb.classList.remove('isOpen');
      lb.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('lbOpen');

      // Restore focus to where the user came from.
      if (lastActiveEl && lastActiveEl.focus) {
        requestAnimationFrame(() => lastActiveEl.focus());
      }
    };

    const focusables = () => {
      const items = [closeBtn, prevBtn, nextBtn].filter(Boolean);
      return items;
    };

    const next = () => {
      if (!len) return;
      current = (current + 1) % len;
      setImg(current);
    };

    const prev = () => {
      if (!len) return;
      current = (current - 1 + len) % len;
      setImg(current);
    };

    if (grid && lb) {
      grid.addEventListener('click', (e) => {
        const btn = e.target && e.target.closest ? e.target.closest('[data-gallery-index]') : null;
        if (!btn) return;
        const idx = parseInt(btn.dataset.galleryIndex, 10);
        if (!Number.isFinite(idx)) return;
        open(idx);
      });
    }

    if (prevBtn) prevBtn.addEventListener('click', (e) => { e.stopPropagation(); prev(); });
    if (nextBtn) nextBtn.addEventListener('click', (e) => { e.stopPropagation(); next(); });

    if (lb) {
      lb.addEventListener('click', (e) => {
        const t = e.target;
        const shouldClose = t === lb || (t && t.hasAttribute && t.hasAttribute('data-lightbox-close'));
        if (shouldClose) close();
      });
    }

    window.addEventListener('keydown', (e) => {
      if (!lb || !lb.classList.contains('isOpen')) return;
      if (e.key === 'Tab') {
        const items = focusables();
        if (!items.length) return;
        const idx = items.indexOf(document.activeElement);
        const dir = e.shiftKey ? -1 : 1;
        const nextIdx = (idx === -1)
          ? 0
          : (idx + dir + items.length) % items.length;
        e.preventDefault();
        items[nextIdx].focus();
        return;
      }
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
      if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
    });
  }

  window.BYRNE_initConveyorCarousel = initConveyorCarousel;

  // =========================
  // Context-aware Back links
  // =========================
  function initBackLinks() {
    document.querySelectorAll('.backLink').forEach((a) => {
      a.addEventListener('click', (e) => {
        // Prefer true "back" behavior so it returns to the page you came from (home vs property list).
        // Fall back to the anchor href when there is no history (e.g., opened in a new tab).
        if (window.history && window.history.length > 1) {
          e.preventDefault();
          window.history.back();
        }
      });
    });
  }

  function boot() {
    initAllCarousels();
    initPropertyGallery();
    initBackLinks();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
