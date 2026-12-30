const priceFormat = new Intl.NumberFormat('ro-RO', { style: 'currency', currency: 'RON' });
const dateFormat = new Intl.DateTimeFormat('ro-RO', { dateStyle: 'long' });
const dayFormat = new Intl.DateTimeFormat('ro-RO', { dateStyle: 'medium', timeZone: 'UTC' });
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

// Data calendaristica fara ora (AAAA-LL-ZZ), afisata fara decalaj de fus orar.
export function formatDay(value) {
  return dayFormat.format(new Date(`${value}T00:00:00Z`));
}
