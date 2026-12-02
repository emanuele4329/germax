const updateContactQuoteNumber = (() => {
  const form = document.getElementById('contactQuoteForm');
  if (!form) return;

  const get = id => document.getElementById(id);
  const name = get('contactQuoteName');
  const phone = get('contactQuotePhone');
  const email = get('contactQuoteEmail');
  const city = get('contactQuoteCity');
  const notes = get('contactQuoteNotes');
  const preview = get('contactQuotePreview');
  const directWhatsApp = get('contactQuoteWhatsApp');

  function brazilianPhone(value) {
    const digits = value.replace(/\D/g, '');
    return /^55\d{10,11}$/.test(digits) ? digits.slice(2) : digits;
  }

  function displayPhone(value) {
    const digits = brazilianPhone(value);
    if (!/^\d{10,11}$/.test(digits)) return value;
    return `(${digits.slice(0, 2)}) ${digits.slice(2, -4)}-${digits.slice(-4)}`;
  }

  function quoteMessage() {
    const category = form.querySelector('input[name="quote-category"]:checked').value;
    const introduction = `Olá! Gostaria de uma cotação de ${category}.`;
    const details = [
      ['Nome', name.value.trim()],
      ['WhatsApp', displayPhone(phone.value.trim())],
      ['E-mail', email.value.trim()],
      ['Cidade/UF', city.value.trim()],
      ['Mensagem', notes.value.trim()],
    ].filter(([, value]) => value);
    return [introduction, ...details.map(([label, value]) => `${label}: ${value}`)].join('\n');
  }

  function updatePreview() {
    preview.textContent = quoteMessage();
  }

  form.addEventListener('input', () => {
    name.setCustomValidity('');
    phone.setCustomValidity('');
    updatePreview();
  });
  form.addEventListener('change', updatePreview);
  form.addEventListener('submit', event => {
    event.preventDefault();
    name.setCustomValidity(name.value.trim() ? '' : 'Informe seu nome.');
    phone.setCustomValidity(/^\d{10,11}$/.test(brazilianPhone(phone.value))
      ? '' : 'Informe seu WhatsApp com DDD, usando 10 ou 11 dígitos.');
    if (!form.reportValidity()) return;
    const whatsapp = new URL(directWhatsApp.href);
    whatsapp.searchParams.set('text', quoteMessage());
    location.assign(whatsapp.href);
  });
  window.addEventListener('pageshow', updatePreview);
  get('contactQuoteSubmit').disabled = false;
  updatePreview();

  return number => {
    if (!/^\d{10,15}$/.test(number)) return;
    directWhatsApp.href = `https://wa.me/${number}`;
    get('contactQuoteNumber').textContent = displayPhone(number);
  };
})();
