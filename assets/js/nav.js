// Fittings Express — header navigation behaviour
// Mega menu (desktop) + mobile drawer with focus trap.

(function () {
  const navItems = document.querySelectorAll('.nav__item.has-dropdown');
  const FOCUSABLE = 'a, button, input, select, textarea, [tabindex]:not([tabindex="-1"])';

  // ---- Desktop dropdowns ---------------------------------------------------
  navItems.forEach((item) => {
    const trigger = item.querySelector('.nav__link');
    if (!trigger) return;
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-haspopup', 'true');

    const open = () => {
      closeAll(item);
      item.classList.add('is-open');
      trigger.setAttribute('aria-expanded', 'true');
    };
    const close = () => {
      item.classList.remove('is-open');
      trigger.setAttribute('aria-expanded', 'false');
    };

    item.addEventListener('mouseenter', open);
    item.addEventListener('mouseleave', close);

    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      if (item.classList.contains('is-open')) close();
      else open();
    });

    trigger.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
        e.preventDefault();
        open();
        const first = item.querySelector('.dropdown a');
        if (first) first.focus();
      } else if (e.key === 'Escape') {
        close();
      }
    });

    item.querySelectorAll('.dropdown a').forEach((link) => {
      link.addEventListener('keydown', (e) => {
        const links = Array.from(item.querySelectorAll('.dropdown a'));
        const i = links.indexOf(document.activeElement);
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          links[(i + 1) % links.length].focus();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          links[(i - 1 + links.length) % links.length].focus();
        } else if (e.key === 'Escape') {
          close();
          trigger.focus();
        }
      });
    });
  });

  function closeAll(except) {
    navItems.forEach((item) => {
      if (item === except) return;
      item.classList.remove('is-open');
      const t = item.querySelector('.nav__link');
      if (t) t.setAttribute('aria-expanded', 'false');
    });
  }

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.nav__item.has-dropdown')) closeAll(null);
  });

  // ---- Mobile drawer -------------------------------------------------------
  const toggle = document.querySelector('.menu-toggle');
  const drawer = document.querySelector('.drawer');
  const overlay = document.querySelector('.drawer-overlay');
  const closeBtn = document.querySelector('.drawer__close');

  if (!toggle || !drawer || !overlay) return;

  let lastFocused = null;

  function openDrawer() {
    lastFocused = document.activeElement;
    drawer.classList.add('is-open');
    overlay.classList.add('is-open');
    toggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    const first = drawer.querySelector(FOCUSABLE);
    if (first) first.focus();
    document.addEventListener('keydown', onKeydown);
  }

  function closeDrawer() {
    drawer.classList.remove('is-open');
    overlay.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    if (lastFocused) lastFocused.focus();
    document.removeEventListener('keydown', onKeydown);
  }

  function onKeydown(e) {
    if (e.key === 'Escape') {
      closeDrawer();
      return;
    }
    if (e.key === 'Tab') {
      const focusable = drawer.querySelectorAll(FOCUSABLE);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }

  toggle.addEventListener('click', () => {
    if (drawer.classList.contains('is-open')) closeDrawer();
    else openDrawer();
  });
  overlay.addEventListener('click', closeDrawer);
  if (closeBtn) closeBtn.addEventListener('click', closeDrawer);

  // Close drawer if viewport widens past mobile breakpoint
  window.matchMedia('(min-width: 1024px)').addEventListener('change', (e) => {
    if (e.matches && drawer.classList.contains('is-open')) closeDrawer();
  });
})();
