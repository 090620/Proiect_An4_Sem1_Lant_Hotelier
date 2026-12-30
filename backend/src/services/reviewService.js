import { prisma } from '../db.js';
import { AppError } from '../errors.js';
import { rethrowPrismaError } from '../utils/prismaErrors.js';

const NOT_FOUND = 'Recenzia nu exista';

// Pentru autor se trimit doar datele publice, niciodata emailul sau parola.
const withRelations = {
  user: { select: { id: true, fullName: true } },
  hotel: { select: { id: true, name: true } },
};

export async function listReviews({ hotelId } = {}) {
  const reviews = await prisma.review.findMany({
    where: hotelId ? { hotelId } : {},
    orderBy: { createdAt: 'desc' },
    include: withRelations,
  });
  const count = reviews.length;
  const sum = reviews.reduce((total, review) => total + review.rating, 0);
  // Media cu o zecimala; fara recenzii nu exista medie.
  const average = count ? Math.round((sum / count) * 10) / 10 : null;
  return { reviews, count, average };
}

export async function getReview(id) {
  const review = await prisma.review.findUnique({ where: { id }, include: withRelations });
  if (!review) {
    throw new AppError(404, NOT_FOUND);
  }
  return review;
}

export async function createReview(user, { hotelId, rating, comment }) {
  const hotel = await prisma.hotel.findUnique({ where: { id: hotelId }, select: { id: true } });
  if (!hotel) {
    throw new AppError(400, 'Hotelul ales nu exista');
  }
  const existing = await prisma.review.findFirst({
    where: { hotelId, userId: user.id },
    select: { id: true },
  });
  if (existing) {
    throw new AppError(409, 'Ai lasat deja o recenzie pentru acest hotel');
  }
  return prisma.review.create({
    data: { hotelId, rating, comment, userId: user.id },
    include: withRelations,
  });
}

// Doar autorul isi poate modifica recenzia; stergerea o pot face autorul si ADMIN.
async function loadOwned(user, id, { allowAdmin }) {
  const review = await prisma.review.findUnique({
    where: { id },
    select: { id: true, userId: true },
  });
  if (!review) {
    throw new AppError(404, NOT_FOUND);
  }
  const isOwner = review.userId === user.id;
  if (!isOwner && !(allowAdmin && user.role === 'ADMIN')) {
    throw new AppError(403, 'Poti modifica doar recenziile tale');
  }
}

export async function updateReview(user, id, { rating, comment }) {
  await loadOwned(user, id, { allowAdmin: false });
  try {
    return await prisma.review.update({
      where: { id },
      data: { rating, comment },
      include: withRelations,
    });
  } catch (error) {
    rethrowPrismaError(error, { notFound: NOT_FOUND });
  }
}

export async function deleteReview(user, id) {
  await loadOwned(user, id, { allowAdmin: true });
  try {
    await prisma.review.delete({ where: { id } });
  } catch (error) {
    rethrowPrismaError(error, { notFound: NOT_FOUND });
  }
}
