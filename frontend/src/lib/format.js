const priceFormat = new Intl.NumberFormat('ro-RO', { style: 'currency', currency: 'RON' });
const dateFormat = new Intl.DateTimeFormat('ro-RO', { dateStyle: 'long' });
const dateTimeFormat = new Intl.DateTimeFormat('ro-RO', { dateStyle: 'long', timeStyle: 'short' });

export function formatPrice(value) {
  return priceFormat.format(value);
}

export function formatDate(value) {
  return dateFormat.format(new Date(value));
}

export function formatDateTime(value) {
  return dateTimeFormat.format(new Date(value));
}
