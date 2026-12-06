/*
 * Central, public configuration for SK Holidays contact links and canonical URLs.
 * Before launch, replace `productionDomain` and confirm `whatsappNumber` is the
 * number connected to the business WhatsApp account. Essential SEO metadata is
 * deliberately written into each HTML page, not injected with JavaScript.
 */
window.SK_HOLIDAYS_CONFIG = Object.freeze({
  whatsappNumber: '917395877421',
  primaryPhone: '+917395877421',
  alternatePhone: '+919965044821',
  email: 'santhanakrishnan374@gmail.com',
  productionDomain: 'https://skholidays.example'
});

(() => {
  const config = window.SK_HOLIDAYS_CONFIG;
  const isConfigured = /^\d{11,15}$/.test(config.whatsappNumber);
  const genericMessage = 'Hello SK Holidays, I would like to enquire about a cab.';

  document.querySelectorAll('[data-whatsapp-link]').forEach((link) => {
    if (!isConfigured) {
      link.removeAttribute('href');
      link.setAttribute('aria-disabled', 'true');
      link.title = 'WhatsApp is being configured. Please call SK Holidays.';
      return;
    }
    const suppliedMessage = link.dataset.whatsappMessage || genericMessage;
    link.href = `https://wa.me/${config.whatsappNumber}?text=${encodeURIComponent(suppliedMessage)}`;
  });
})();
