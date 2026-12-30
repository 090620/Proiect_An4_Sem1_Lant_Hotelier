import { prisma } from '../db.js';
import { AppError } from '../errors.js';
import { rethrowPrismaError } from '../utils/prismaErrors.js';

const NOT_FOUND = 'Imaginea nu exista';

const withHotel = { hotel: { select: { id: true, name: true } } };

async function assertHotelExists(hotelId) {
  const hotel = await prisma.hotel.findUnique({ where: { id: hotelId }, select: { id: true } });
  if (!hotel) {
    throw new AppError(400, 'Hotelul ales nu exista');
  }
}

export function listImages({ hotelId } = {}) {
  return prisma.galleryImage.findMany({
    where: hotelId ? { hotelId } : {},
    orderBy: { id: 'asc' },
  });
}

export async function getImage(id) {
  const image = await prisma.galleryImage.findUnique({ where: { id }, include: withHotel });
  if (!image) {
    throw new AppError(404, NOT_FOUND);
  }
  return image;
}

export async function createImage(data) {
  await assertHotelExists(data.hotelId);
  return prisma.galleryImage.create({ data });
}

export async function updateImage(id, data) {
  await assertHotelExists(data.hotelId);
  try {
    return await prisma.galleryImage.update({ where: { id }, data });
  } catch (error) {
    rethrowPrismaError(error, { notFound: NOT_FOUND });
  }
}

export async function deleteImage(id) {
  try {
    await prisma.galleryImage.delete({ where: { id } });
  } catch (error) {
    rethrowPrismaError(error, { notFound: NOT_FOUND });
  }
}
