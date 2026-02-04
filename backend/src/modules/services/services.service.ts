import { prisma } from '../../config/prisma';

export async function listActiveServices() {
  return prisma.service.findMany({
    where: { isActive: true },
    orderBy: { durationMinutes: 'asc' },
    select: {
      id: true,
      key: true,
      name: true,
      description: true,
      durationMinutes: true,
      price: true,
    },
  });
}
