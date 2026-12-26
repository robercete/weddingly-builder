import prisma from './prisma';

export function getWeddingSiteForUser(userId: string) {
  return prisma.weddingSite.findFirst({
    where: {
      OR: [
        { userId },
        { adminAccess: { some: { userId } } },
      ],
    },
  });
}
