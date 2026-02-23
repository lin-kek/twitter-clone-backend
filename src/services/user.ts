import { Prisma } from "../generated/prisma/client";
import { prisma } from "../libs/prisma";
import { getPublicURL } from "../utils/url";

export async function findUserByEmail(email: string) {
  const user = await prisma.user.findFirst({
    where: { email },
  });

  if (!user) {
    return null;
  }

  return {
    ...user,
    avatar: getPublicURL(user.avatar),
    cover: getPublicURL(user.cover),
  };
}

export async function findUserByUsername(username: string) {
  const user = await prisma.user.findFirst({
    where: { username },
    select: {
      avatar: true,
      cover: true,
      username: true,
      name: true,
      bio: true,
      link: true,
    },
  });

  if (!user) {
    return null;
  }

  return {
    ...user,
    avatar: getPublicURL(user.avatar),
    cover: getPublicURL(user.cover),
  };
}

export async function findUserById(id: number) {
  const user = await prisma.user.findFirst({
    where: { id },
  });

  if (!user) {
    return null;
  }

  return {
    ...user,
    avatar: getPublicURL(user.avatar),
    cover: getPublicURL(user.cover),
  };
}

export async function createUser(data: Prisma.UserCreateInput) {
  const newUser = await prisma.user.create({ data });

  return {
    ...newUser,
    avatar: getPublicURL(newUser.avatar),
    cover: getPublicURL(newUser.cover),
  };
}

export async function getUserFollowingCount(id: number) {
  const count = await prisma.follow.count({
    where: { userA: id },
  });
  return count;
}

export async function getUserFollowersCount(id: number) {
  const count = await prisma.follow.count({
    where: { userB: id },
  });
  return count;
}

export async function getUserPostCount(id: number) {
  const count = await prisma.post.count({
    where: { userId: id },
  });
  return count;
}

export async function checkIfUserIsFollowing(
  currentUserId: number,
  targetUserId: number,
) {
  const follow = await prisma.follow.findFirst({
    where: {
      userA: currentUserId,
      userB: targetUserId,
    },
  });

  return follow ? true : false;
}

export async function followUser(currentUserId: number, targetUserId: number) {
  await prisma.follow.create({
    data: {
      userA: currentUserId,
      userB: targetUserId,
    },
  });
}

export async function unfollowUser(
  currentUserId: number,
  targetUserId: number,
) {
  await prisma.follow.deleteMany({
    where: {
      userA: currentUserId,
      userB: targetUserId,
    },
  });
}

export async function updateUserInfo(
  id: number,
  data: Prisma.UserUpdateInput,
) {
  try {
    const updated = await prisma.user.update({
      where: { id },
      data,
    });
    return {
      ...updated,
      avatar: getPublicURL(updated.avatar),
      cover: getPublicURL(updated.cover),
    };
  } catch {
    return null;
  }
}

export async function getUserFollowing(id: number) {
  const following = [];

  const reqFollow = await prisma.follow.findMany({
    where: { userA: id },
    select: {
      userB: true,
    },
  });

  for (let reqItem of reqFollow) {
    following.push(reqItem.userB);
  }
  return following;
}

export async function getUserSuggestions(id: number) {
  const user = await findUserById(id);
  if (!user) {
    return null;
  }

  const following = await getUserFollowing(id);

  const followingAndI = [...following, id];

  type Suggestion = Pick<
    Prisma.UserGetPayload<Prisma.UserDefaultArgs>,
    "name" | "avatar" | "username"
  >;

  const suggestions: Suggestion[] = await prisma.$queryRaw`
    SELECT
      name, avatar, username
    FROM "User"
    WHERE
      id NOT IN (${Prisma.join(followingAndI)})
    ORDER BY RANDOM()
    LIMIT 2;
  `;

  for (let sugIndex in suggestions) {
    suggestions[sugIndex].avatar = getPublicURL(suggestions[sugIndex].avatar);
  }

  return suggestions;
}
