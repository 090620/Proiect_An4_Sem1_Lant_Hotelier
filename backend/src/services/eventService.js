import { prisma } from '../db.js';
import { AppError } from '../errors.js';
import { rethrowPrismaError } from '../utils/prismaErrors.js';

const NOT_FOUND = 'Evenimentul nu exista';

const withChain = { chain: { select: { id: true, name: true } } };

async function assertChainExists(chainId) {
  const chain = await prisma.chain.findUnique({ where: { id: chainId }, select: { id: true } });
  if (!chain) {
    throw new AppError(400, 'Lantul hotelier ales nu exista');
  }
}

export function listEvents({ chainId, upcoming } = {}) {
  return prisma.event.findMany({
    where: {
      ...(chainId && { chainId }),
      ...(upcoming && { startsAt: { gte: new Date() } }),
    },
    orderBy: { startsAt: 'asc' },
    include: withChain,
  });
}

export async function getEvent(id) {
  const event = await prisma.event.findUnique({ where: { id }, include: withChain });
  if (!event) {
    throw new AppError(404, NOT_FOUND);
  }
  return event;
}

export async function createEvent(data) {
  await assertChainExists(data.chainId);
  return prisma.event.create({ data, include: withChain });
}

export async function updateEvent(id, data) {
  await assertChainExists(data.chainId);
  try {
    return await prisma.event.update({ where: { id }, data, include: withChain });
  } catch (error) {
    rethrowPrismaError(error, { notFound: NOT_FOUND });
  }
}

export async function deleteEvent(id) {
  try {
    await prisma.event.delete({ where: { id } });
  } catch (error) {
    rethrowPrismaError(error, { notFound: NOT_FOUND });
  }
}
