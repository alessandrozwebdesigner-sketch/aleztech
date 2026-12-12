/* Alez Tech: statistiche senza cookie con GoatCounter (visite + clic sui pulsanti WhatsApp). Non conserva l'IP. */
(() => {
  if (!/(^|\.)aleztech\.it$/.test(location.hostname)) return;
  const gc = document.createElement('script');
  gc.async = true;
  gc.src = 'https://gc.zgo.at/count.js';
  gc.dataset.goatcounter = 'https://ghost1831.goatcounter.com/count';
  document.head.appendChild(gc);
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href*="wa.me"]');
    if (!a || !window.goatcounter || !window.goatcounter.count) return;
    const where = a.closest('.mbar') ? 'barra' : (a.closest('[id]') || {}).id || 'pagina';
    window.goatcounter.count({ path: `whatsapp${location.pathname}${where}`, title: 'Clic WhatsApp', event: true });
  });
})();
