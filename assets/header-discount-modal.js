(function () {
  // Shopify appends e.g. customer_posted / contact_posted after a successful signup; that
  // keeps form.posted_successfully? true on refresh. Strip them so a reload is a clean URL.
  const url = new URL(window.location.href);
  const postedKeys = ['customer_posted', 'contact_posted'];
  let clearedPosted = false;
  for (const key of postedKeys) {
    if (url.searchParams.has(key)) {
      url.searchParams.delete(key);
      clearedPosted = true;
    }
  }
  if (clearedPosted) {
    const q = url.searchParams.toString();
    window.history.replaceState({}, '', url.pathname + (q ? `?${q}` : '') + url.hash);
  }

  const dialog = document.querySelector('#HeaderDiscountModal');
  const trigger = document.querySelector('#header-discount-trigger');
  if (!dialog || !trigger) return;

  const openModal = () => {
    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
      trigger.setAttribute('aria-expanded', 'true');
    }
  };

  const closeModal = () => {
    if (typeof dialog.close === 'function' && dialog.open) {
      dialog.close();
      trigger.setAttribute('aria-expanded', 'false');
      trigger.focus();
    }
  };

  trigger.addEventListener('click', (e) => {
    e.preventDefault();
    openModal();
  });

  dialog.querySelectorAll('[data-header-discount-close]').forEach((el) => {
    el.addEventListener('click', () => closeModal());
  });

  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) closeModal();
  });

  dialog.addEventListener('close', () => {
    trigger.setAttribute('aria-expanded', 'false');
  });

  const form = dialog.querySelector('#ContactHeaderDiscount');
  if (form) {
    form.addEventListener('submit', function(e) {
      e.preventDefault();
      const btn = form.querySelector('.header-discount-modal__submit');
      const originalText = btn.textContent.trim();
      btn.textContent = 'Submitting...';
      btn.disabled = true;

      fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { 'X-Requested-With': 'XMLHttpRequest' },
      })
        .then(function() {
          btn.textContent = 'Submitted!';
          setTimeout(function() {
            closeModal();
            btn.textContent = originalText;
            btn.disabled = false;
            form.reset();
          }, 1500);
        })
        .catch(function() {
          btn.textContent = originalText;
          btn.disabled = false;
        });
    });
  }
})();
