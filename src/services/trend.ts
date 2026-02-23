import { prisma } from "../libs/prisma";

export async function addHashtag(hashtag: string) {
  const ht = await prisma.trend.findFirst({
    where: { hashtag },
  });
  if (ht) {
    await prisma.trend.update({
      where: { id: ht.id },
      data: { counter: ht.counter + 1, updatedAt: new Date() },
    });
  } else {
    await prisma.trend.create({
      data: { hashtag },
    });
  }
}

export async function getTrending() {
  const trends = await prisma.trend.findMany({
    select: {
      hashtag: true,
      counter: true,
    },
    orderBy: {
      counter: "desc",
    },
    take: 4,
  });

  return trends;
}
