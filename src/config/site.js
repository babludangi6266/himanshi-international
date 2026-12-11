// EDIT THIS FILE with your real business details, then rebuild.
export const site = {
  name: 'Himanshi International',
  url: 'https://www.himanshiinternational.com', // your live domain
  whatsapp: '916266007182',                      // country code + number, digits only
  phone: '+91 99999 99999',                      // shown on the site and used for calls
  email: 'info@himanshiinternational.com',
  address: { street: 'Your office address', city: 'Your city', region: 'Your state', postal: '000000', country: 'IN' },
  hours: 'Monday to Saturday, 10 am to 6 pm',
};

export const waLink = (text = `Hello ${site.name}, I would like to ask about a visa.`) =>
  `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;
export const telLink = `tel:${site.phone.replace(/[^\d+]/g, '')}`;
