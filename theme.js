(() => {
  const root = document.documentElement;
  const storageKey = 'portfolio-theme';
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  let preference;
  let button;
  let icon;
  let transition;

  try {
    preference = localStorage.getItem(storageKey);
  } catch {
    // The switch still works for this page when storage is unavailable.
  }

  function renderTheme() {
    const dark = preference === 'dark' || (preference !== 'light' && system.matches);
    root.dataset.theme = dark ? 'dark' : 'light';
    if (button) {
      button.setAttribute('aria-pressed', String(dark));
      icon.textContent = dark ? '☀︎' : '☾';
    }
  }

  renderTheme();
  system.addEventListener('change', renderTheme);

  document.addEventListener('DOMContentLoaded', () => {
    button = document.createElement('button');
    button.type = 'button';
    button.className = 'theme-toggle';
    button.setAttribute('aria-label', window.portfolioLanguage.translate('深色模式'));
    icon = document.createElement('span');
    icon.setAttribute('aria-hidden', 'true');
    button.appendChild(icon);
    button.addEventListener('click', () => {
      if (transition) return;
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      const applyTheme = () => {
        preference = next;
        try {
          localStorage.setItem(storageKey, preference);
        } catch {
          // Keep the preference in memory.
        }
        renderTheme();
      };

      if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        applyTheme();
        return;
      }

      const rect = button.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

      root.classList.add('theme-reveal');
      transition = document.startViewTransition(applyTheme);
      transition.ready.then(() => {
        root.animate({
          clipPath: [
            'circle(0px at ' + x + 'px ' + y + 'px)',
            'circle(' + radius + 'px at ' + x + 'px ' + y + 'px)',
          ],
        }, {
          duration: 550,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          pseudoElement: '::view-transition-new(root)',
        });
      }).catch(() => {});
      const clearTransition = () => {
        transition = undefined;
        root.classList.remove('theme-reveal');
      };
      transition.finished.then(clearTransition, clearTransition);
    });
    renderTheme();
    document.body.appendChild(button);
  });
})();
