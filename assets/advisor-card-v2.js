(() => {
  const body = document.body;
  const hero = document.querySelector('.hero');
  const nav = document.querySelector('.v2-tabs');
  const dock = document.querySelector('.v2-dock');
  const toggle = dock.querySelector('.v2-contact-toggle');
  const menu = document.getElementById('v2-contact-menu');
  const primary = document.getElementById('whatsapp-primary');
  const portrait = document.getElementById('advisor-photo');
  const backupPortrait = '/assets/asesor-v2-emmanuel.jpg';
  function restorePortrait() {
    if (portrait.getAttribute('src') !== backupPortrait) portrait.src = backupPortrait;
  }
  // The profile photo takes priority; use the supplied portrait if its storage object is missing.
  portrait.addEventListener('error', restorePortrait);
  function checkPortrait() {
    const src = portrait.getAttribute('src') || '';
    if (src.endsWith('/profile-1789201550779.jpg') ||
        (portrait.complete && !portrait.naturalWidth)) restorePortrait();
  }
  new MutationObserver(checkPortrait).observe(portrait, { attributes: true, attributeFilter: ['src'] });
  checkPortrait();

  const coverageLink = nav.querySelector('[href="#cobertura"]');
  const navLinks = Array.from(nav.querySelectorAll('a'));

  function setMenu(open, returnFocus = false) {
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    if (returnFocus) toggle.focus();
  }

  function actionTarget(action) {
    const target = document.getElementById(action);
    if (!target || target.classList.contains('is-hidden') ||
        (target instanceof HTMLAnchorElement && target.getAttribute('href') === '#')) return null;
    return target;
  }

  function updateAfterRender() {
    if (body.classList.contains('profile-loading') || !nav.isConnected) return;
    const coverage = document.querySelector('.ttd-advisor-coverage');
    if (coverage && coverage.id !== 'cobertura') coverage.id = 'cobertura';
    coverageLink.hidden = !coverage;
    for (const button of menu.querySelectorAll('[data-contact-action]')) {
      button.hidden = !actionTarget(button.dataset.contactAction);
    }
    updateScroll();
  }

  function updateScroll() {
    if (body.classList.contains('profile-loading') || !nav.isConnected) return;
    const showDock = !!actionTarget('whatsapp-primary') && primary.getBoundingClientRect().bottom < 0;
    dock.hidden = !showDock;
    if (!showDock && !menu.hidden) setMenu(false);
    const threshold = Math.max(100, nav.getBoundingClientRect().bottom + 32);
    let current = navLinks[0];
    for (const link of navLinks) {
      if (link.hidden) continue;
      const section = document.getElementById(link.hash.slice(1));
      if (section && section.getBoundingClientRect().top <= threshold) current = link;
    }
    for (const link of navLinks) {
      if (link === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }

  toggle.addEventListener('click', () => setMenu(menu.hidden));
  menu.addEventListener('click', event => {
    const action = event.target.closest('[data-contact-action]');
    const target = action && actionTarget(action.dataset.contactAction);
    if (!target) return;
    setMenu(false, true);
    target.click();
  });
  document.addEventListener('click', event => {
    if (!menu.hidden && !dock.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !menu.hidden) setMenu(false, true);
  });

  let pending = false;
  function queueUpdate() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => { pending = false; updateAfterRender(); });
  }
  // The existing modules insert coverage and contact utilities asynchronously.
  new MutationObserver(queueUpdate).observe(body, {
    childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'href']
  });
  addEventListener('scroll', updateScroll, { passive: true });
  addEventListener('resize', updateScroll);
  if (window.ResizeObserver) new ResizeObserver(queueUpdate).observe(hero);
  updateAfterRender();
})();
