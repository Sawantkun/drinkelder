/**
 * Newsletter AJAX submission — no page reload.
 * Uses redirect:'manual' so we can detect Shopify's 302 success redirect
 * without following it (which avoids the page reload).
 */
(function () {
  function initForm(form) {
    if (form.dataset.ajaxInit) return;
    form.dataset.ajaxInit = 'true';

    const emailInput = form.querySelector('input[type="email"]');
    const button     = form.querySelector('button[type="submit"]');
    const successEl  = form.querySelector('[data-newsletter-success]');
    const errorEl    = form.querySelector('[data-newsletter-error]');

    form.addEventListener('submit', async function (e) {
      e.preventDefault();

      if (!emailInput || !emailInput.value.trim()) return;

      const originalText = button.textContent.trim();
      button.disabled = true;
      if (successEl) successEl.hidden = true;
      if (errorEl)   errorEl.hidden   = true;

      try {
        const action   = (form.getAttribute('action') || '/contact').split('#')[0];
        const formData = new FormData(form);

        const response = await fetch(action, {
          method:   'POST',
          body:     formData,
          redirect: 'manual',   // don't follow Shopify's 302 — detect it instead
        });

        // Shopify returns a 302 redirect on success.
        // With redirect:'manual', fetch gives us type='opaqueredirect' / status=0.
        // A plain 200 (no redirect) is also treated as success.
        const succeeded = response.type === 'opaqueredirect' || response.ok;

        if (succeeded) {
          if (successEl) successEl.hidden = false;
          emailInput.value = '';
        } else {
          if (errorEl) errorEl.hidden = false;
        }
      } catch (_err) {
        // Network failure — fall back to a normal form submit so the user
        // isn't stuck with a broken form.
        form.removeEventListener('submit', arguments.callee);
        form.submit();
      } finally {
        button.disabled    = false;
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
