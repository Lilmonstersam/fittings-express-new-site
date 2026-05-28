// Fittings Express - Shopping Cart & Drawer System
// Persists cart in localStorage, handles UI drawer, and quote integrations.

(function () {
  let cart = JSON.parse(localStorage.getItem('fe_cart')) || [];

  function saveCart() {
    localStorage.setItem('fe_cart', JSON.stringify(cart));
    updateCartUI();
  }

  function getCartTotal() {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }

  function getCartCount() {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  }

  // Inject drawer and floating button markup if not already present
  function ensureDrawerMarkup() {
    if (document.querySelector('.floating-cart-trigger')) return;

    // Sticky floating trigger button
    const trigger = document.createElement('button');
    trigger.className = 'floating-cart-trigger';
    trigger.setAttribute('aria-label', 'Open Shopping Cart');
    trigger.innerHTML = `
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
      <span class="floating-cart-count">0</span>
    `;
    document.body.appendChild(trigger);

    // Overlay
    const overlay = document.createElement('div');
    overlay.className = 'cart-drawer-overlay';
    document.body.appendChild(overlay);

    // Drawer container
    const drawer = document.createElement('aside');
    drawer.className = 'cart-drawer';
    drawer.setAttribute('aria-label', 'Shopping Cart');
    drawer.innerHTML = `
      <div class="cart-drawer__header">
        <h2>Your Quote Cart</h2>
        <button class="cart-drawer__close" aria-label="Close cart">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>
      <div class="cart-drawer__body">
        <!-- Cart Items List -->
      </div>
      <div class="cart-drawer__footer">
        <div class="cart-drawer__total-row">
          <span>Subtotal:</span>
          <span class="cart-drawer__total-price">$0.00</span>
        </div>
        <p style="font-size: 0.8125rem; color: var(--grey-500); margin-bottom: var(--space-4);">* All prices exclude GST. You can submit these items directly in your quote request.</p>
        <a class="btn btn-primary btn--lg" href="" id="cart-checkout-btn" style="display: block; text-align: center; width: 100%;">Add to Quote Request</a>
      </div>
    `;
    document.body.appendChild(drawer);

    // Determine path prefix for checkout button
    const pathDepth = window.location.pathname.includes('/product/') || window.location.pathname.includes('/product-category/') ? '../../' : (window.location.pathname.includes('/products/') || window.location.pathname.includes('/book-service/') || window.location.pathname.includes('/quote/') ? '../' : '');
    document.getElementById('cart-checkout-btn').href = pathDepth + 'quote/';

    // Event listeners
    trigger.addEventListener('click', toggleDrawer);
    overlay.addEventListener('click', closeDrawer);
    drawer.querySelector('.cart-drawer__close').addEventListener('click', closeDrawer);
  }

  function toggleDrawer() {
    document.querySelector('.cart-drawer').classList.toggle('is-visible');
    document.querySelector('.cart-drawer-overlay').classList.toggle('is-visible');
  }

  function openDrawer() {
    document.querySelector('.cart-drawer').classList.add('is-visible');
    document.querySelector('.cart-drawer-overlay').classList.add('is-visible');
  }

  function closeDrawer() {
    document.querySelector('.cart-drawer').classList.remove('is-visible');
    document.querySelector('.cart-drawer-overlay').classList.remove('is-visible');
  }

  function updateCartUI() {
    const count = getCartCount();
    const total = getCartTotal();

    // Update triggers
    document.querySelectorAll('.floating-cart-count').forEach(el => {
      el.textContent = count;
      el.style.display = count > 0 ? 'flex' : 'none';
    });

    // Update utility bar Cart item link if present on some pages
    const cartNavLinks = document.querySelectorAll('a[href*="/cart/"]');
    cartNavLinks.forEach(link => {
      link.textContent = `Cart (${count})`;
    });

    // Render items in drawer
    const body = document.querySelector('.cart-drawer__body');
    if (!body) return;

    if (cart.length === 0) {
      body.innerHTML = `
        <div class="cart-drawer__empty">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="color: var(--grey-400); margin-bottom: var(--space-3);"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
          <p>Your cart is empty.</p>
          <p style="font-size: 0.875rem; color: var(--grey-500); margin-top: 4px;">Add fittings to request a customized quote.</p>
        </div>
      `;
      document.querySelector('.cart-drawer__footer').style.display = 'none';
    } else {
      document.querySelector('.cart-drawer__footer').style.display = 'block';
      document.querySelector('.cart-drawer__total-price').textContent = `$${total.toFixed(2)}`;

      body.innerHTML = cart.map(item => `
        <div class="cart-item-row" data-id="${item.id}">
          <img class="cart-item-row__img" src="${item.image}" alt="${item.name}">
          <div class="cart-item-row__details">
            <div class="cart-item-row__name">${item.name}</div>
            <div class="cart-item-row__price">$${item.price.toFixed(2)} ea</div>
            <div class="cart-item-row__qty-row">
              <div class="cart-item-row__qty">
                <button type="button" class="qty-dec" aria-label="Decrease quantity">&minus;</button>
                <input type="number" value="${item.quantity}" min="1" readonly>
                <button type="button" class="qty-inc" aria-label="Increase quantity">+</button>
              </div>
              <button type="button" class="cart-item-row__remove">Remove</button>
            </div>
          </div>
        </div>
      `).join('');

      // Wire drawer item controls
      body.querySelectorAll('.cart-item-row').forEach(row => {
        const id = row.getAttribute('data-id');
        row.querySelector('.qty-dec').addEventListener('click', () => changeQty(id, -1));
        row.querySelector('.qty-inc').addEventListener('click', () => changeQty(id, 1));
        row.querySelector('.cart-item-row__remove').addEventListener('click', () => removeItem(id));
      });
    }

    // Update Quote Page Cart integration if present
    updateQuoteFormCart();
  }

  function changeQty(id, delta) {
    const item = cart.find(i => i.id === id);
    if (item) {
      item.quantity = Math.max(1, item.quantity + delta);
      saveCart();
    }
  }

  function removeItem(id) {
    cart = cart.filter(i => i.id !== id);
    saveCart();
  }

  function addToCart(id, name, price, image) {
    const existing = cart.find(i => i.id === id);
    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({ id, name, price, image, quantity: 1 });
    }
    saveCart();
    openDrawer();
  }

  // Quote Page Integrations
  function updateQuoteFormCart() {
    const container = document.querySelector('.quote-cart-items-container');
    if (!container) return;

    if (cart.length === 0) {
      container.innerHTML = `
        <div style="padding: var(--space-4); border: 1px dashed var(--grey-300); border-radius: var(--radius-input); color: var(--grey-500); font-size: 0.9375rem;">
          No items in your cart. You can browse our shop to add specific fittings to this quote request.
        </div>
      `;
      // Clear serialization input
      const serialized = document.querySelector('textarea[name="cart_items_serialized"]');
      if (serialized) serialized.value = '';
    } else {
      container.innerHTML = `
        <div style="border: 1px solid var(--grey-200); border-radius: var(--radius-input); background: var(--grey-50); overflow: hidden;">
          <div style="background: var(--grey-100); padding: 8px 12px; font-weight: 700; font-size: 0.8125rem; text-transform: uppercase; color: var(--grey-700); border-bottom: 1px solid var(--grey-200);">
            Items requested in this quote
          </div>
          <div style="max-height: 240px; overflow-y: auto; padding: 0 12px;">
            ${cart.map(item => `
              <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px 0; border-bottom: 1px solid var(--grey-200);">
                <div>
                  <span style="font-weight: 600; color: var(--slate);">${item.name}</span>
                  <span style="font-size: 0.8125rem; color: var(--grey-500); display: block;">$${item.price.toFixed(2)} ea</span>
                </div>
                <div style="display: flex; align-items: center; gap: 12px;">
                  <span style="font-size: 0.875rem; font-weight: 600;">Qty: ${item.quantity}</span>
                  <button type="button" class="quote-remove-item" data-id="${item.id}" style="background: none; border: none; color: var(--danger); font-size: 0.8125rem; cursor: pointer;">Remove</button>
                </div>
              </div>
            `).join('')}
          </div>
          <div style="padding: 12px; background: var(--white); border-top: 1px solid var(--grey-200); display: flex; justify-content: space-between; font-weight: 700;">
            <span>Subtotal (ex. GST):</span>
            <span>$${getCartTotal().toFixed(2)}</span>
          </div>
        </div>
      `;

      // Wire remove buttons on quote page
      container.querySelectorAll('.quote-remove-item').forEach(btn => {
        btn.addEventListener('click', () => {
          removeItem(btn.getAttribute('data-id'));
        });
      });

      // Serialize cart details for the form submission
      const serialized = document.querySelector('textarea[name="cart_items_serialized"]');
      if (serialized) {
        serialized.value = cart.map(item => `${item.name} (SKU: ${item.id}) - Qty: ${item.quantity} @ $${item.price.toFixed(2)}`).join('\n') + `\n\nSubtotal (ex GST): $${getCartTotal().toFixed(2)}`;
      }
    }
  }

  // Bind clicks globally
  function bindAddToCartButtons() {
    document.addEventListener('click', function (e) {
      // Catalog card quick add
      const addBtn = e.target.closest('.catalog-card__btn, .sticky-cart-bar__btn');
      if (addBtn) {
        e.preventDefault();
        e.stopPropagation();

        // Get details from card parent
        const card = e.target.closest('.catalog-card, .pdp-layout, .sticky-cart-bar');
        if (card) {
          // Default fallbacks in case of missing attributes
          let id = 'FITT-KIT-TRAVEL';
          let name = 'Fittings Kit Travel';
          let price = 189.00;
          let image = '../../assets/img/cat-fittings.png';

          // Try to pull from HTML elements
          const cardLink = card.closest('.catalog-card') || card.querySelector('.catalog-card');
          const nameEl = card.querySelector('.catalog-card__name') || card.querySelector('h1');
          const priceEl = card.querySelector('.catalog-card__price') || card.querySelector('.pdp-info__price') || card.querySelector('.sticky-cart-bar__price');
          const imgEl = card.querySelector('img');

          if (cardLink) {
            const href = cardLink.getAttribute('href') || cardLink.querySelector('a')?.getAttribute('href');
            id = href ? href.split('/').filter(Boolean).pop() : id;
          } else if (window.location.pathname.includes('/product/')) {
            id = window.location.pathname.split('/').filter(Boolean).pop();
          }

          if (nameEl) name = nameEl.textContent.trim();
          if (priceEl) {
            const raw = priceEl.textContent.replace('$', '').replace('+ GST', '').trim();
            price = parseFloat(raw) || price;
          }
          if (imgEl) image = imgEl.getAttribute('src');

          addToCart(id, name, price, image);
        }
      }

      // PDP page detailed add
      const pdpAddBtn = e.target.closest('#add-to-cart');
      if (pdpAddBtn) {
        e.preventDefault();
        const qtyInput = document.getElementById('qty-input');
        const quantity = qtyInput ? parseInt(qtyInput.value) || 1 : 1;

        let id = window.location.pathname.split('/').filter(Boolean).pop() || 'fitt-kit-travel';
        let name = document.querySelector('.pdp-info h1')?.textContent.trim() || 'Fittings Kit Travel';
        let price = 189.00;
        const priceEl = document.querySelector('.pdp-info__price');
        if (priceEl) {
          const raw = priceEl.textContent.replace('$', '').replace('+ GST', '').trim();
          price = parseFloat(raw) || price;
        }
        let image = document.getElementById('main-image')?.getAttribute('src') || '../../assets/img/cat-fittings.png';

        // Add matching amount of quantities
        for (let i = 0; i < quantity; i++) {
          addToCart(id, name, price, image);
        }
      }
    });
  }

  // Accordion Sidebar Navigation Logic
  function initAccordion() {
    document.querySelectorAll('.sidebar-menu__parent').forEach(button => {
      if (button.dataset.accordionBound) return;
      button.dataset.accordionBound = 'true';

      button.addEventListener('click', (e) => {
        e.preventDefault();
        const children = button.nextElementSibling;
        const isActive = button.classList.toggle('is-active');
        if (children) {
          children.classList.toggle('is-visible', isActive);
        }
      });
    });

    // Mobile sidebar categories toggle
    const toggleBtn = document.querySelector('.sidebar-nav__toggle');
    const menu = document.getElementById('sidebar-menu');
    if (toggleBtn && menu && !toggleBtn.dataset.toggleBound) {
      toggleBtn.dataset.toggleBound = 'true';
      toggleBtn.addEventListener('click', () => {
        const isActive = toggleBtn.classList.toggle('is-active');
        toggleBtn.setAttribute('aria-expanded', isActive);
        menu.classList.toggle('is-visible', isActive);
      });
    }
  }

  // Initialize
  document.addEventListener('DOMContentLoaded', () => {
    ensureDrawerMarkup();
    updateCartUI();
    bindAddToCartButtons();
    initAccordion();
  });

  // Hot-load if script runs after DOMContentLoaded
  if (document.readyState === 'interactive' || document.readyState === 'complete') {
    ensureDrawerMarkup();
    updateCartUI();
    bindAddToCartButtons();
    initAccordion();
  }
})();
