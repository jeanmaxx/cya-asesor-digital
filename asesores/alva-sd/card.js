'use strict';
const form = document.getElementById('inquiry');
const message = document.getElementById('message');
const contact = document.getElementById('contacto');
let topic = '';
const prompts = {
  'TTD': 'Me gustaría tener una tarjeta digital para…',
  'CRM': 'Me gustaría conocer el CRM para mi equipo…',
  'ALVA Nutri': 'Me gustaría conocer cómo funciona ALVA Nutri…'
};
const allTopics = [...document.querySelectorAll('[data-topic]')];
for (const button of allTopics) {
  button.addEventListener('click', () => {
    const product = button.hasAttribute('data-focus');
    const next = button.dataset.topic;
    topic = (!product && topic === next) ? '' : next;
    for (const chip of allTopics.filter(item => item.hasAttribute('aria-pressed'))) {
      chip.setAttribute('aria-pressed', String(chip.dataset.topic === topic));
    }
    message.placeholder = prompts[topic] || 'Cuéntame un poco de tu proyecto…';
    if (product) {
      contact.scrollIntoView({block:'start'});
      message.focus({preventScroll:true});
    }
  });
}
message.addEventListener('input', () => message.setCustomValidity(''));
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const body = message.value.trim();
  if (!body) {
    message.setCustomValidity('Escribe un mensaje antes de abrir WhatsApp.');
    message.reportValidity();
    return;
  }
  const origin = '*Hola, Emmanuel. Vi tu tarjeta digital de ALVA SD.*';
  const text = [origin, topic ? 'Me interesa: ' + topic + '.' : '', body].filter(Boolean).join('\n\n');
  location.assign('https://wa.me/524463349810?text=' + encodeURIComponent(text));
});
