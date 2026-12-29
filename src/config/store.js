// Single source of truth for shop details. Change them here and every page follows.
const STORE = {
  name: 'Daud Tech',
  phoneDisplay: '+92 302 4929945',
  phoneHref: 'tel:+923024929945',
  whatsappNumber: '923024929945',
  addressLine1: 'Tehsil Khairpur Tamewali',
  addressLine2: 'District Bahawalpur, Punjab, Pakistan',
  mapUrl: 'https://www.google.com/maps/search/?api=1&query=Khairpur+Tamewali+Bahawalpur+Pakistan',
  country: 'Pakistan',
  currency: 'Rs.',
};

export const whatsappLink = (message = '') =>
  `https://wa.me/${STORE.whatsappNumber}${message ? `?text=${encodeURIComponent(message)}` : ''}`;

export const formatPrice = (value) =>
  `${STORE.currency} ${Math.round(Number(value) || 0).toLocaleString('en-PK')}`;

export default STORE;
