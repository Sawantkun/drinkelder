(function () {
  function initParallaxSticky(root) {
    if (!root || root.dataset.parallaxStickyInit === '1') return;
    root.dataset.parallaxStickyInit = '1';

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduceMotion.matches) {
      root.classList.add('parallax-sticky--reduced-motion');
      return;
    }

    const floats = root.querySelectorAll('[data-parallax-float]');
    if (!floats.length) return;

    // Scales overall movement; 160 ≈ neutral (1:1 with reference when speed is 0.4–1)
    const intensity = (parseFloat(root.dataset.parallaxMax) || 160) / 160;

    function tick() {
      const rect = root.getBoundingClientRect();
      const vh = window.innerHeight;
      const scrolled = -rect.top;

      // Same early-out as reference: skip when section is far off-screen
      if (scrolled < -vh || scrolled > rect.height + vh) return;

      floats.forEach(function (el) {
        const raw = parseFloat(el.dataset.parallaxSpeed);
        const speed = Number.isFinite(raw) ? raw : 0.5;
        // Reference: offset = scrolled * speed, translateY(-offset)
        const y = -scrolled * speed * intensity;
        el.style.setProperty('--parallax-y', y + 'px');
      });
    }

    window.addEventListener('scroll', tick, { passive: true });
    window.addEventListener('resize', tick);
    tick();
  }

  function scan(container) {
    var roots = (container || document).querySelectorAll('[data-parallax-sticky-root]');
    roots.forEach(initParallaxSticky);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      scan();
    });
  } else {
    scan();
  }

  document.addEventListener('shopify:section:load', function (ev) {
    scan(ev.target);
  });
})();
