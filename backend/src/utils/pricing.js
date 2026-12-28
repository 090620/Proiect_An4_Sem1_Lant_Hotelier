// Reducerea unei sume (in RON). Calculul se face in bani (numere intregi), ca sa nu apara
// erori de rotunjire. Procentul trebuie sa fie intre 0 si 100, deci rezultatul nu e negativ.
export function applyDiscount(amount, percent) {
  const cents = Math.round(amount * 100);
  return Math.round((cents * (100 - percent)) / 100) / 100;
}

// Pretul unui sejur: pret pe noapte x numar de nopti, cu reducerea ofertei (daca exista).
export function calculateStayPrice(pricePerNight, nights, discountPercent = 0) {
  const totalCents = Math.round(pricePerNight * 100) * nights;
  return applyDiscount(totalCents / 100, discountPercent);
}
