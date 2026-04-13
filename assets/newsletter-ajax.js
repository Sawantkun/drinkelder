/**
 * Newsletter AJAX submission
 * Handles .elder-footer__newsletter-form and .newsletter-form
 * Submits via fetch so the page never reloads.
 */
(function () {
  function initForm(form) {
    if (form.dataset.ajaxInit) return;
    form.dataset.ajaxInit = 'true';

    const emailInput = form.querySelector('input[type="email"]');
    const button = form.querySelector('button[type="submit"]');
    const successEl = form.querySelector('[data-newsletter-success]');
    const errorEl = form.querySelector('[data-newsletter-error]');

    form.addEventListener('submit', async function (e) {
      e.preventDefault();

      if (!emailInput || !emailInput.value.trim()) return;

      const originalText = button.textContent;
      button.disabled = true;
      button.textContent = '...';
      if (successEl) successEl.hidden = true;
      if (errorEl) errorEl.hidden = true;

      try {
        const formData = new FormData(form);
        const response = await fetch('/contact', {
          method: 'POST',
          headers: { 'X-Requested-With': 'XMLHttpRequest' },
          body: formData,
        });

        // Shopify redirects to /?customer_posted=true on success
        if (response.ok && response.url && response.url.includes('customer_posted=true')) {
          if (successEl) successEl.hidden = false;
          emailInput.value = '';
        } else if (response.ok) {
          // Also treat a plain 200 on /contact as success
          if (successEl) successEl.hidden = false;
          emailInput.value = '';
        } else {
          if (errorEl) errorEl.hidden = false;
        }
      } catch (_err) {
        if (errorEl) errorEl.hidden = false;
      } finally {
        button.disabled = false;
        button.textContent = originalText;
      }
    });
  }

  function initAll() {
    document
      .querySelectorAll('.elder-footer__newsletter-form, .newsletter-form')
      .forEach(initForm);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }
})();
