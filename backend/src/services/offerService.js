import { prisma } from '../db.js';
import { AppError } from '../errors.js';
import { toNumber } from '../utils/decimal.js';
import { applyDiscount } from '../utils/pricing.js';
import { rethrowPrismaError } from '../utils/prismaErrors.js';

const NOT_FOUND = 'Oferta nu exista';

const withChain = { chain: { select: { id: true, name: true } } };

const withNumberPrices = (offer) => ({
  ...offer,
  oldPrice: toNumber(offer.oldPrice),
  newPrice: toNumber(offer.newPrice),
});

async function assertChainExists(chainId) {
  const chain = await prisma.chain.findUnique({ where: { id: chainId }, select: { id: true } });
  if (!chain) {
    throw new AppError(400, 'Lantul hotelier ales nu exista');
  }
}

// Doua oferte nu pot avea acelasi cod promotional (la modificare se ignora oferta curenta).
async function assertPromoCodeFree(promoCode, exceptId) {
  if (!promoCode) {
    return;
  }
  const existing = await prisma.offer.findFirst({
    where: { promoCode, ...(exceptId && { NOT: { id: exceptId } }) },
    select: { id: true },
  });
  if (existing) {
    throw new AppError(409, 'Codul promotional este deja folosit');
  }
}

export async function listOffers({ chainId } = {}) {
  const offers = await prisma.offer.findMany({
    where: chainId ? { chainId } : {},
    orderBy: [{ discountPercent: 'desc' }, { title: 'asc' }],
    include: withChain,
  });
  return offers.map(withNumberPrices);
}

export async function getOffer(id) {
  const offer = await prisma.offer.findUnique({ where: { id }, include: withChain });
  if (!offer) {
    throw new AppError(404, NOT_FOUND);
  }
  return withNumberPrices(offer);
}

export async function createOffer(data) {
  await assertChainExists(data.chainId);
  await assertPromoCodeFree(data.promoCode);
  const offer = await prisma.offer.create({
    data: { ...data, newPrice: applyDiscount(data.oldPrice, data.discountPercent) },
    include: withChain,
  });
  return withNumberPrices(offer);
}

export async function updateOffer(id, data) {
  await assertChainExists(data.chainId);
  await assertPromoCodeFree(data.promoCode, id);
  try {
    const offer = await prisma.offer.update({
      where: { id },
      data: { ...data, newPrice: applyDiscount(data.oldPrice, data.discountPercent) },
      include: withChain,
    });
    return withNumberPrices(offer);
  } catch (error) {
    rethrowPrismaError(error, { notFound: NOT_FOUND });
  }
}

// Rezervarile care folosesc oferta raman, doar ca fara oferta (onDelete: SetNull in schema).
export async function deleteOffer(id) {
  try {
    await prisma.offer.delete({ where: { id } });
  } catch (error) {
    rethrowPrismaError(error, { notFound: NOT_FOUND });
  }
}
