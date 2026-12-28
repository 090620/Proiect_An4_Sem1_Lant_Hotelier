import { prisma } from '../db.js';
import { AppError } from '../errors.js';
import { toNumber } from '../utils/decimal.js';
import { calculateStayPrice } from '../utils/pricing.js';

const NOT_FOUND = 'Rezervarea nu exista';
const DAY_MS = 24 * 60 * 60 * 1000;

const include = {
  room: { select: { id: true, type: true, price: true } },
  hotel: { select: { id: true, name: true, city: true } },
  offer: { select: { id: true, title: true, promoCode: true, discountPercent: true } },
  user: { select: { id: true, fullName: true, email: true } },
};

const toDateString = (date) => date.toISOString().slice(0, 10);

// Datele ies ca text AAAA-LL-ZZ, iar sumele ca numere.
function toResponse(reservation) {
  return {
    ...reservation,
    startDate: toDateString(reservation.startDate),
    endDate: toDateString(reservation.endDate),
    nights: Math.round((reservation.endDate - reservation.startDate) / DAY_MS),
    totalPrice: toNumber(reservation.totalPrice),
    ...(reservation.room && {
      room: { ...reservation.room, price: toNumber(reservation.room.price) },
    }),
  };
}

const isAdmin = (user) => user.role === 'ADMIN';

// Un utilizator obisnuit nu afla daca exista rezervarile altora: primeste 404.
async function findVisible(user, id) {
  const reservation = await prisma.reservation.findUnique({ where: { id }, include });
  if (!reservation || (!isAdmin(user) && reservation.userId !== user.id)) {
    throw new AppError(404, NOT_FOUND);
  }
  return reservation;
}

export async function listReservations(user, { status, hotelId, userId } = {}) {
  const where = {
    ...(status && { status }),
    ...(hotelId && { hotelId }),
    // Administratorul vede toate rezervarile; ceilalti doar pe ale lor.
    ...(isAdmin(user) ? userId && { userId } : { userId: user.id }),
  };
  const reservations = await prisma.reservation.findMany({
    where,
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    include,
  });
  return reservations.map(toResponse);
}

export async function getReservation(user, id) {
  return toResponse(await findVisible(user, id));
}

async function findOffer({ offerId, promoCode }) {
  if (!offerId && !promoCode) {
    return null;
  }
  const offer = offerId
    ? await prisma.offer.findUnique({ where: { id: offerId } })
    : await prisma.offer.findFirst({ where: { promoCode } });
  if (!offer) {
    throw new AppError(400, offerId ? 'Oferta aleasa nu exista' : 'Codul promotional nu exista');
  }
  return offer;
}

export async function createReservation(user, data) {
  const room = await prisma.room.findUnique({
    where: { id: data.roomId },
    include: { hotel: { select: { id: true, chainId: true } } },
  });
  if (!room) {
    throw new AppError(400, 'Camera aleasa nu exista');
  }

  const offer = await findOffer(data);
  if (offer && offer.chainId !== room.hotel.chainId) {
    throw new AppError(400, 'Oferta nu se aplica acestui lant hotelier');
  }

  const nights = Math.round((data.endDate - data.startDate) / DAY_MS);
  const totalPrice = calculateStayPrice(
    toNumber(room.price),
    nights,
    offer ? offer.discountPercent : 0,
  );

  try {
    // Verificarea suprapunerilor si crearea au loc in aceeasi tranzactie, cu izolare maxima,
    // ca doua cereri simultane pentru aceeasi camera sa nu treaca amandoua.
    const reservation = await prisma.$transaction(
      async (tx) => {
        // O camera este ocupata de rezervarile in asteptare si de cele confirmate.
        // Ziua de check-out poate fi ziua de check-in a urmatoarei rezervari.
        const overlapping = await tx.reservation.findFirst({
          where: {
            roomId: room.id,
            status: { in: ['PENDING', 'CONFIRMED'] },
            startDate: { lt: data.endDate },
            endDate: { gt: data.startDate },
          },
          select: { id: true },
        });
        if (overlapping) {
          throw new AppError(409, 'Camera este deja rezervata in perioada aleasa');
        }
        return tx.reservation.create({
          data: {
            startDate: data.startDate,
            endDate: data.endDate,
            notes: data.notes,
            totalPrice,
            userId: user.id,
            roomId: room.id,
            hotelId: room.hotel.id,
            offerId: offer ? offer.id : null,
          },
          include,
        });
      },
      { isolationLevel: 'Serializable' },
    );
    return toResponse(reservation);
  } catch (error) {
    // P2034 = conflict intre tranzactii simultane
    if (error.code === 'P2034') {
      throw new AppError(409, 'Camera a fost rezervata intre timp. Incearca din nou');
    }
    throw error;
  }
}

// Doar o rezervare in asteptare poate fi confirmata sau respinsa.
export async function setStatus(id, status) {
  const reservation = await prisma.reservation.findUnique({ where: { id } });
  if (!reservation) {
    throw new AppError(404, NOT_FOUND);
  }
  if (reservation.status !== 'PENDING') {
    throw new AppError(409, 'Rezervarea a fost deja procesata');
  }
  const updated = await prisma.reservation.update({ where: { id }, data: { status }, include });
  return toResponse(updated);
}

// Administratorul sterge orice rezervare; utilizatorul isi poate anula doar rezervarile in asteptare.
export async function deleteReservation(user, id) {
  const reservation = await findVisible(user, id);
  if (!isAdmin(user) && reservation.status !== 'PENDING') {
    throw new AppError(409, 'Doar o rezervare in asteptare poate fi anulata');
  }
  await prisma.reservation.delete({ where: { id } });
}
