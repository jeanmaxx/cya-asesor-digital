(() => {
  const body = document.body;
  const hero = document.querySelector('.hero');
  const nav = document.querySelector('.v2-tabs');
  const dock = document.querySelector('.v2-dock');
  const mobileLayout = window.matchMedia?.('(max-width: 630px)');
  const services = document.getElementById('servicios');
  const toggle = dock.querySelector('.v2-contact-toggle');
  const menu = document.getElementById('v2-contact-menu');
  const primary = document.getElementById('whatsapp-primary');
  const portrait = document.getElementById('advisor-photo');
  const composer = document.querySelector('.v2-composer');
  const composeForm = document.getElementById('v2-message-form');
  const messageField = document.getElementById('v2-message');
  const submit = composeForm.querySelector('button[type="submit"]');
  const chatPortrait = document.getElementById('v2-chat-portrait');
  const topicContainer = document.querySelector('.v2-topics');
  const serviceAppearance = {
    'retiro-desempleo': ['retire', 'Retiro por desempleo'],
    'pension-imss': ['pension', 'Pensión IMSS'],
    ppr: ['ppr', 'Plan Personal de Retiro'],
    'inconsistencias-imss': ['imss', 'Inconsistencias IMSS']
  };
  let serviceSignature = '';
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

  function getWhatsApp() {
    try {
      const url = new URL(primary.href);
      if (url.origin === 'https://wa.me' && /^\/\d{8,15}$/.test(url.pathname)) return url;
    } catch {}
    return null;
  }

  function updateSend() {
    submit.disabled = !messageField.value.trim() || !getWhatsApp();
  }

  function syncServices() {
    const entries = [...document.querySelectorAll('#service-grid .service-card')];
    const signature = entries.map(card => card.id + ':' + (card.querySelector('.service-cta')?.href || '')).join('|');
    for (const card of entries) {
      const style = serviceAppearance[card.id];
      const template = style && document.getElementById('v2-icon-' + style[0]);
      if (!template || card.querySelector('.v2-service-icon')) continue;
      const wrapper = document.createElement('div');
      wrapper.className = 'v2-service-icon';
      wrapper.append(template.content.cloneNode(true));
      card.prepend(wrapper);
    }
    if (signature === serviceSignature) return;
    serviceSignature = signature;
    const chips = entries.flatMap(card => {
      const style = serviceAppearance[card.id];
      if (!style || !card.querySelector('.service-cta')) return [];
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = style[1];
      button.addEventListener('click', () => {
        if (!messageField.value.trim()) {
          messageField.value = 'Hola, me interesa ' + style[1] + '. ';
          messageField.setSelectionRange(messageField.value.length, messageField.value.length);
        }
        messageField.focus();
        updateSend();
      });
      return [button];
    });
    topicContainer.replaceChildren(...chips);
  }

  portrait.addEventListener('load', () => {
    if (portrait.naturalWidth && chatPortrait.src !== portrait.src) chatPortrait.src = portrait.src;
  });
  messageField.addEventListener('input', updateSend);
  composeForm.addEventListener('submit', event => {
    event.preventDefault();
    const url = getWhatsApp();
    const message = messageField.value.trim();
    if (!url || !message) return;
    const intro = '*Hola, estaba viendo tu tarjeta digital y me surgió una duda:*';
    url.searchParams.set('text', `${intro}\n\n${message}`);
    window.open(url.href, '_blank', 'noopener,noreferrer');
  });

  function updateAfterRender() {
    if (body.classList.contains('profile-loading') || !nav.isConnected) return;
    const coverage = document.querySelector('.ttd-advisor-coverage');
    if (coverage && coverage.id !== 'cobertura') coverage.id = 'cobertura';
    coverageLink.hidden = !coverage;
    composer.hidden = !getWhatsApp();
    updateSend();
    syncServices();
    for (const button of document.querySelectorAll('[data-contact-action]')) {
      button.hidden = !actionTarget(button.dataset.contactAction);
    }
    updateScroll();
  }

  function mobileCenteredDockNeeded() {
    const top = window.visualViewport?.offsetTop || 0;
    const bottom = top + (window.visualViewport?.height || innerHeight);
    // Keep the shortcut off the introduction/form and out of the way of the contact list.
    // A service's generic «Quiero recibir información» link is not a direct contact label.
    const directContacts = [composer, primary, document.querySelector('.v2-hero-secondary[data-contact-action="call-link"]'),
      actionTarget('call-link'), actionTarget('whatsapp-closing')];
    const visible = directContacts.some(element => {
      if (!element || !element.getClientRects().length) return false;
      const bounds = element.getBoundingClientRect();
      return bounds.top < bottom && bounds.bottom > top;
    });
    return services.getBoundingClientRect().top < bottom && !visible;
  }

  function updateScroll() {
    if (body.classList.contains('profile-loading') || !nav.isConnected) return;
    const showDock = !!actionTarget('whatsapp-primary');
    const mode = mobileLayout?.matches && !mobileCenteredDockNeeded() ? 'compact' : 'centered';
    if (dock.hidden === showDock) dock.hidden = !showDock;
    if ((!showDock || dock.dataset.mode !== mode) && !menu.hidden) setMenu(false);
    if (dock.dataset.mode !== mode) dock.dataset.mode = mode;
    const threshold = Math.max(100, nav.getBoundingClientRect().bottom + 32);
    let current = navLinks[0];
    for (const link of navLinks) {
      if (link.hidden) continue;
      const section = document.getElementById(link.hash.slice(1));
      if (section && section.getBoundingClientRect().top <= threshold) current = link;
    }
    if (scrollY > 0 && document.documentElement.scrollHeight - (scrollY + innerHeight) <= 4) {
      current = navLinks.at(-1);
    }
    for (const link of navLinks) {
      if (link === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }

  toggle.addEventListener('click', () => {
    setMenu(menu.hidden);
    if (!menu.hidden) menu.querySelector('button:not([hidden])')?.focus();
  });
  menu.querySelector('.v2-dock-close').addEventListener('click', () => setMenu(false, true));
  document.addEventListener('click', event => {
    const action = event.target.closest('[data-contact-action]');
    const target = action && actionTarget(action.dataset.contactAction);
    if (!target) return;
    if (menu.contains(action)) setMenu(false, true);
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
  window.visualViewport?.addEventListener('resize', updateScroll);
  window.visualViewport?.addEventListener('scroll', updateScroll, { passive: true });
  if (portrait.complete && portrait.naturalWidth) chatPortrait.src = portrait.src;
  if (window.ResizeObserver) {
    const observer = new ResizeObserver(queueUpdate);
    [hero, composer, services, document.getElementById('contacto')].forEach(section => observer.observe(section));
  }
  updateAfterRender();
})();
