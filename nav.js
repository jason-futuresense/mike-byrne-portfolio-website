// Mike Byrne — Global hamburger + slide-in panel
(function () {
  const MY_MAPS_URL = 'https://www.google.com/maps/d/u/0/edit?mid=1PJVItgJsaa6ligs8KgHsovXoH97XKuE&usp=sharing';

  const base = (document.body && document.body.dataset && document.body.dataset.base)
    ? document.body.dataset.base
    : '';

  const withBase = (p) => (p.startsWith('http') ? p : (base + p));

  function inject() {
    if (document.querySelector('[data-byrne-nav]')) return;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'hamburger';
    btn.setAttribute('aria-label', 'Open menu');
    btn.setAttribute('aria-haspopup', 'dialog');
    btn.setAttribute('aria-expanded', 'false');
    btn.dataset.byrneNav = 'hamburger';
    btn.innerHTML = '<span></span><span></span><span></span>';

    const overlay = document.createElement('div');
    overlay.className = 'navOverlay';
    overlay.dataset.byrneNav = 'overlay';

    const panel = document.createElement('aside');
    panel.className = 'navPanel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-label', 'Menu');
    panel.dataset.byrneNav = 'panel';

    panel.innerHTML = `
      <div class="navPanel__inner" data-byrne-nav>
        <div class="navPanel__top">
          <div class="navPanel__title">Menu</div>
          <button type="button" class="navPanel__close" aria-label="Close menu">×</button>
        </div>
        <nav class="navPanel__links" aria-label="Site">
          <a class="navPanel__link" href="${withBase('index.html')}">Home</a>
          <a class="navPanel__link" href="${withBase('properties.html')}">Property List</a>
          <a class="navPanel__link" href="${MY_MAPS_URL}" target="_blank" rel="noopener">Open Google Maps ↗</a>
        </nav>
      </div>
    `;

    // If a page provides a dedicated slot (e.g., the home top bar), mount there.
    const slot = document.querySelector('[data-byrne-hamburger-slot]');
    if (slot) slot.appendChild(btn);
    else document.body.appendChild(btn);
    document.body.appendChild(overlay);
    document.body.appendChild(panel);

    const closeBtn = panel.querySelector('.navPanel__close');
    let lastFocus = null;

    function open() {
      lastFocus = document.activeElement;
      document.body.classList.add('navOpen');
      btn.setAttribute('aria-expanded', 'true');
      requestAnimationFrame(() => closeBtn && closeBtn.focus());
    }

    function close() {
      document.body.classList.remove('navOpen');
      btn.setAttribute('aria-expanded', 'false');
      if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
    }

    btn.addEventListener('click', () => {
      if (document.body.classList.contains('navOpen')) close();
      else open();
    });

    overlay.addEventListener('click', close);
    closeBtn && closeBtn.addEventListener('click', close);

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && document.body.classList.contains('navOpen')) {
        e.preventDefault();
        close();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', inject);
  } else {
    inject();
  }
})();
