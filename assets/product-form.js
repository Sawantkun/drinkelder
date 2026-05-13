if (!customElements.get('product-form')) {
  customElements.define(
    'product-form',
    class ProductForm extends HTMLElement {
      constructor() {
        super();

        this.form = this.querySelector('form');
        this.variantIdInput.disabled = false;
        this.form.addEventListener('submit', this.onSubmitHandler.bind(this));
        this.cart = document.querySelector('cart-notification') || document.querySelector('cart-drawer');
        this.submitButton = this.querySelector('[type="submit"]');
        this.submitButtonText = this.submitButton.querySelector('span');

        if (document.querySelector('cart-drawer')) this.submitButton.setAttribute('aria-haspopup', 'dialog');

        this.hideErrors = this.dataset.hideErrors === 'true';
      }

      onSubmitHandler(evt) {
        evt.preventDefault();
        if (this.submitButton.getAttribute('aria-disabled') === 'true') return;

        this.handleErrorMessage();

        const originalText = this.submitButtonText ? this.submitButtonText.textContent.trim() : '';
        if (this.submitButtonText) this.submitButtonText.textContent = 'Adding...';
        this._submitSuccess = false;

        this.submitButton.setAttribute('aria-disabled', true);
        this.submitButton.classList.add('loading');
        this.querySelector('.loading__spinner').classList.remove('hidden');

        const packCheckboxes = Array.from(document.querySelectorAll('[data-pack-checkbox]')).filter(cb => cb.form === this.form && cb.checked);

        if (packCheckboxes.length > 0) {
          const sectionsToRender = this.cart
            ? this.cart.getSectionsToRender().map((s) => s.id)
            : ['cart-icon-bubble'];
          if (this.cart) this.cart.setActiveElement(document.activeElement);

          const payload = {
            items: Array.from(packCheckboxes).map((cb) => ({
              id: parseInt(cb.dataset.variantId),
              quantity: 1,
            })),
            sections: sectionsToRender,
            sections_url: window.location.pathname,
          };

          const config = fetchConfig('javascript');
          config.headers['X-Requested-With'] = 'XMLHttpRequest';
          config.body = JSON.stringify(payload);

          fetch(`${routes.cart_add_url}`, config)
            .then((response) => response.text())
            .then((text) => {
              let response;
              try {
                response = JSON.parse(text);
              } catch (e) {
                this.handleErrorMessage(window.cartStrings?.error || 'Could not add to cart. Please try again.');
                return;
              }
              if (response.status) {
                publish(PUB_SUB_EVENTS.cartError, {
                  source: 'product-form',
                  productVariantId: payload.items[0]?.id,
                  errors: response.errors || response.description,
                  message: response.message,
                });
                this.handleErrorMessage(response.description);
                return;
              }
              this.error = false;
              this._submitSuccess = true;
              publish(PUB_SUB_EVENTS.cartUpdate, {
                source: 'product-form',
                productVariantId: payload.items[0]?.id,
                cartData: response,
              });
              if (this.cart) {
                CartPerformance.measure('add:paint-updated-sections', () => {
                  this.cart.renderContents(response);
                });
              } else {
                this._updateCartIcon(response);
              }
            })
            .catch((e) => {
              console.error(e);
              this.handleErrorMessage(window.cartStrings?.error || 'Could not add to cart. Please try again.');
            })
            .finally(() => {
              this.submitButton.classList.remove('loading');
              this.submitButton.removeAttribute('aria-disabled');
              if (this.cart && this.cart.classList.contains('is-empty')) this.cart.classList.remove('is-empty');
              this.querySelector('.loading__spinner').classList.add('hidden');
              if (this._submitSuccess && this.submitButtonText) {
                this.submitButtonText.textContent = 'Added!';
                this.submitButton.classList.add('added');
                setTimeout(() => {
                  if (this.submitButtonText) this.submitButtonText.textContent = originalText;
                  this.submitButton.classList.remove('added');
                }, 1500);
              } else if (this.submitButtonText) {
                this.submitButtonText.textContent = originalText;
              }
            });
          return;
        }

        const config = fetchConfig('javascript');
        config.headers['X-Requested-With'] = 'XMLHttpRequest';
        delete config.headers['Content-Type'];

        const formData = new FormData(this.form);
        formData.append(
          'sections',
          this.cart ? this.cart.getSectionsToRender().map((section) => section.id) : ['cart-icon-bubble']
        );
        formData.append('sections_url', window.location.pathname);
        if (this.cart) this.cart.setActiveElement(document.activeElement);
        config.body = formData;

        fetch(`${routes.cart_add_url}`, config)
          .then((response) => response.json())
          .then((response) => {
            if (response.status) {
              publish(PUB_SUB_EVENTS.cartError, {
                source: 'product-form',
                productVariantId: formData.get('id'),
                errors: response.errors || response.description,
                message: response.message,
              });
              this.handleErrorMessage(response.description);

              const soldOutMessage = this.submitButton.querySelector('.sold-out-message');
              if (!soldOutMessage) return;
              this.submitButton.setAttribute('aria-disabled', true);
              this.submitButtonText.classList.add('hidden');
              soldOutMessage.classList.remove('hidden');
              this.error = true;
              return;
            }

            this.error = false;
            this._submitSuccess = true;

            publish(PUB_SUB_EVENTS.cartUpdate, {
              source: 'product-form',
              productVariantId: formData.get('id'),
              cartData: response,
            });

            if (this.cart) {
              const quickAddModal = this.closest('quick-add-modal');
              if (quickAddModal) {
                document.body.addEventListener(
                  'modalClosed',
                  () => {
                    setTimeout(() => {
                      CartPerformance.measure('add:paint-updated-sections', () => {
                        this.cart.renderContents(response);
                      });
                    });
                  },
                  { once: true }
                );
                quickAddModal.hide(true);
              } else {
                CartPerformance.measure('add:paint-updated-sections', () => {
                  this.cart.renderContents(response);
                });
              }
            } else {
              this._updateCartIcon(response);
            }
          })
          .catch((e) => {
            console.error(e);
          })
          .finally(() => {
            this.submitButton.classList.remove('loading');
            if (this.cart && this.cart.classList.contains('is-empty')) this.cart.classList.remove('is-empty');
            if (!this.error) this.submitButton.removeAttribute('aria-disabled');
            this.querySelector('.loading__spinner').classList.add('hidden');
            if (this._submitSuccess && this.submitButtonText) {
              this.submitButtonText.textContent = 'Added!';
              this.submitButton.classList.add('added');
              setTimeout(() => {
                if (this.submitButtonText) this.submitButtonText.textContent = originalText;
                this.submitButton.classList.remove('added');
              }, 1500);
            } else if (this.submitButtonText) {
              this.submitButtonText.textContent = originalText;
            }
            CartPerformance.measureFromEvent('add:user-action', evt);
          });
      }

      _updateCartIcon(response) {
        if (!response || !response.sections) return;
        const sectionHtml = response.sections['cart-icon-bubble'];
        if (!sectionHtml) return;
        const cartIconEl = document.getElementById('cart-icon-bubble');
        if (!cartIconEl) return;
        const parsed = new DOMParser().parseFromString(sectionHtml, 'text/html');
        const inner = parsed.querySelector('.shopify-section');
        if (inner) cartIconEl.innerHTML = inner.innerHTML;
      }

      handleErrorMessage(errorMessage = false) {
        if (this.hideErrors) return;

        this.errorMessageWrapper =
          this.errorMessageWrapper || this.querySelector('.product-form__error-message-wrapper');
        if (!this.errorMessageWrapper) return;
        this.errorMessage = this.errorMessage || this.errorMessageWrapper.querySelector('.product-form__error-message');

        this.errorMessageWrapper.toggleAttribute('hidden', !errorMessage);

        if (errorMessage) {
          this.errorMessage.textContent = errorMessage;
        }
      }

      toggleSubmitButton(disable = true, text) {
        if (disable) {
          this.submitButton.setAttribute('disabled', 'disabled');
          if (text) this.submitButtonText.textContent = text;
        } else {
          this.submitButton.removeAttribute('disabled');
          this.submitButtonText.textContent = window.variantStrings.addToCart;
        }
      }

      get variantIdInput() {
        return this.form.querySelector('[name=id]');
      }
    }
  );
}
