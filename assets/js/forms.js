// Fittings Express — form interactions
// Multi-select chips + emergency callout toggle.

(function () {
  // Chips
  document.querySelectorAll('.chip').forEach((chip) => {
    const input = chip.querySelector('input[type="checkbox"]');
    if (!input) return;

    const sync = () => chip.classList.toggle('is-selected', input.checked);
    sync();

    chip.addEventListener('click', (e) => {
      if (e.target !== input) {
        e.preventDefault();
        input.checked = !input.checked;
        input.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    chip.addEventListener('keydown', (e) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        input.checked = !input.checked;
        input.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    input.addEventListener('change', sync);

    if (!chip.hasAttribute('tabindex')) chip.setAttribute('tabindex', '0');
    if (!chip.hasAttribute('role')) chip.setAttribute('role', 'checkbox');
    chip.setAttribute('aria-checked', input.checked ? 'true' : 'false');
    input.addEventListener('change', () => {
      chip.setAttribute('aria-checked', input.checked ? 'true' : 'false');
    });
  });

  // Emergency callout
  const emergency = document.querySelector('#emergency');
  const callout = document.querySelector('.emergency-callout');
  if (emergency && callout) {
    const sync = () => callout.classList.toggle('is-visible', emergency.checked);
    sync();
    emergency.addEventListener('change', sync);
  }

  // Prevent actual submit in the mockup
  document.querySelectorAll('form[data-mockup]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = form.querySelector('[type="submit"]');
      if (btn) {
        const original = btn.textContent;
        btn.textContent = 'Mockup — form not wired';
        btn.disabled = true;
        setTimeout(() => {
          btn.textContent = original;
          btn.disabled = false;
        }, 2000);
      }
    });
  });
})();
