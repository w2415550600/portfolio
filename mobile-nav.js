document.addEventListener('DOMContentLoaded', () => {
  const original = document.querySelector('.nav:not(.nav-fixed) .nav-links');
  if (!original) return;

  const { translate } = window.portfolioLanguage;
  const mobile = window.matchMedia('(max-width: 768px)');
  const root = document.documentElement;
  const menu = document.createElement('nav');
  menu.id = 'mobile-menu';
  menu.className = 'mobile-menu';
  menu.setAttribute('aria-label', translate('移动端导航'));
  menu.setAttribute('data-lenis-prevent', '');
  menu.inert = true;

  const links = Array.from(original.querySelectorAll('a, .language-switch'), (link, index) => {
    const copy = link.cloneNode(true);
    copy.style.setProperty('--menu-item-delay', (100 + index * 60) + 'ms');
    menu.appendChild(copy);
    return copy;
  });

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'mobile-menu-toggle';
  button.setAttribute('aria-controls', menu.id);
  button.setAttribute('aria-expanded', 'false');
  button.setAttribute('aria-label', translate('打开导航'));
  button.innerHTML = '<span aria-hidden="true"></span><span aria-hidden="true"></span><span aria-hidden="true"></span>';
  document.body.append(menu, button);
  root.classList.add('has-mobile-menu');

  let obscured = [];

  function setOpen(open, restoreFocus = true) {
    root.classList.toggle('mobile-menu-open', open);
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? translate('关闭导航') : translate('打开导航'));
    menu.inert = !open;

    if (open) {
      obscured = Array.from(document.body.children).filter(
        element => element !== button && element !== menu && !element.inert
      );
      obscured.forEach(element => { element.inert = true; });
      button.focus();
    } else {
      obscured.forEach(element => { element.inert = false; });
      obscured = [];
      if (restoreFocus) button.focus();
    }
  }

  const isOpen = () => button.getAttribute('aria-expanded') === 'true';
  button.addEventListener('click', () => setOpen(!isOpen()));
  links.forEach(link => link.addEventListener('click', () => setOpen(false)));
  mobile.addEventListener('change', () => {
    if (!mobile.matches && isOpen()) setOpen(false, false);
  });
  document.addEventListener('keydown', event => {
    if (!isOpen()) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      setOpen(false);
    }
    if (event.key === 'Tab') {
      const items = [button, ...links];
      const index = items.indexOf(document.activeElement);
      const next = (index + (event.shiftKey ? -1 : 1) + items.length) % items.length;
      event.preventDefault();
      items[next].focus();
    }
  });
});
