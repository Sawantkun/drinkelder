/**
 * Newsletter AJAX submission — no page reload.
 * Works with Shopify's {% form 'customer' %} which POSTs to /contact.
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

      const originalText = button.textContent.trim();
      button.disabled = true;
      if (successEl) successEl.hidden = true;
      if (errorEl) errorEl.hidden = true;

      try {
        const formData = new FormData(form);

        // POST to the form's own action (Shopify sets this to /contact)
        const action = (form.getAttribute('action') || '/contact').split('#')[0];

        const response = await fetch(action, {
          method: 'POST',
          body: formData,
          // No X-Requested-With — that header causes Shopify to change its response
        });

        // Shopify redirects on success (fetch follows it transparently).
        // response.ok covers the 200 after the redirect.
        // response.redirected is true when a 302 was followed.
        if (response.ok) {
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
