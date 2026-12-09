'use strict';
(() => {
  const key = 'ttd-alva-sd-theme';
  let theme = 'dark';
  try { if (localStorage.getItem(key) === 'light') theme = 'light'; } catch {}
  const root = document.documentElement;
  const apply = () => {
    root.dataset.theme = theme;
    const meta = document.getElementById('theme-color');
    if (meta) meta.content = theme === 'light' ? '#faf9f5' : '#101113';
  };
  apply();
  document.addEventListener('DOMContentLoaded', () => {
    const button = document.getElementById('theme-toggle');
    const label = () => button.setAttribute('aria-label', theme === 'dark' ? 'Activar modo claro' : 'Activar modo oscuro');
    button.hidden = false;
    label();
    button.addEventListener('click', () => {
      theme = theme === 'dark' ? 'light' : 'dark';
      apply();
      label();
      try { localStorage.setItem(key, theme); } catch {}
    });
  });
})();
