const DAY_MS = 24 * 60 * 60 * 1000;

// Numarul de nopti dintre doua date AAAA-LL-ZZ (0 daca lipsesc sau sunt in ordine gresita).
export function nightsBetween(start, end) {
  if (!start || !end) {
    return 0;
  }
  const nights = Math.round(
    (Date.parse(`${end}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) / DAY_MS,
  );
  return Number.isFinite(nights) && nights > 0 ? nights : 0;
}

// Aceeasi formula ca pe server (in bani, ca sa nu apara erori de rotunjire).
// Pretul afisat aici este doar o estimare; suma finala o calculeaza serverul.
export function estimateTotal(pricePerNight, nights, discountPercent = 0) {
  const totalCents = Math.round(pricePerNight * 100) * nights;
  return Math.round((totalCents * (100 - discountPercent)) / 100) / 100;
}

// Data de azi in format AAAA-LL-ZZ (UTC, ca pe server).
export function todayIso() {
  return new Date().toISOString().slice(0, 10);
}
