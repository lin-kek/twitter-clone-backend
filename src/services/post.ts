import { prisma } from "../libs/prisma";
import { getPublicURL } from "../utils/url";

export async function findPost(id: number) {
  const post = await prisma.post.findFirst({
    where: { id },
    include: {
      user: {
        select: {
          name: true,
          avatar: true,
          username: true,
        },
      },
      likes: {
        select: {
          userId: true,
        },
      },
    },
  });

  if (!post) {
    return null;
  }

  post.user.avatar = getPublicURL(post.user.avatar);

  return post;
}

export async function createPost(id: number, body: string, answer?: number) {
  try {
    const newPost = await prisma.post.create({
      data: {
        body,
        userId: id,
        answerOf: answer ?? 0,
      },
    });
    return newPost;
  } catch {
    return null;
  }
}

export async function findAnswersFromPost(id: number) {
  const parentPost = await prisma.post.findUnique({
    where: { id },
  });
  if (!parentPost) {
    return null;
  }

  const posts = await prisma.post.findMany({
    where: { answerOf: id },
    include: {
      user: {
        select: {
          name: true,
          avatar: true,
          username: true,
        },
      },
      likes: {
        select: {
          userId: true,
        },
      },
    },
  });

  for (let postIndex in posts) {
    posts[postIndex].user.avatar = getPublicURL(posts[postIndex].user.avatar);
  }

  return posts;
}

export async function checkIfPostIsLikedByUser(userId: number, postId: number) {
  const isLiked = await prisma.postLike.findFirst({
    where: {
      userId,
      postId,
    },
  });

  return isLiked ? true : false;
}

export async function unlikePost(userId: number, postId: number) {
  await prisma.postLike.deleteMany({
    where: {
      userId,
      postId,
    },
  });
}

export async function likePost(userId: number, postId: number) {
  await prisma.postLike.create({
    data: {
      userId,
      postId,
    },
  });
}

export async function findPostsByUser(
  id: number,
  currentPage: number,
  itemsPerPage: number,
) {
  const user = await prisma.user.findUnique({
    where: { id },
  });
  if (!user) {
    return null;
  }

  const posts = await prisma.post.findMany({
    where: { userId: id, answerOf: 0 },
    include: {
      likes: {
        select: {
          userId: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
    skip: currentPage * itemsPerPage,
    take: itemsPerPage,
  });

  return posts;
}

export async function findPostFeed(
  following: number[],
  currentPage: number,
  itemsPerPage: number,
) {
  const posts = await prisma.post.findMany({
    where: { userId: { in: following }, answerOf: 0 },
    include: {
      user: {
        select: {
          name: true,
          avatar: true,
          username: true,
        },
      },
      likes: {
        select: {
          userId: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
    skip: currentPage * itemsPerPage,
    take: itemsPerPage,
  });

  for (let postIndex in posts) {
    posts[postIndex].user.avatar = getPublicURL(posts[postIndex].user.avatar);
  }

  return posts;
}

export async function findPostsByBody(
  bodyContains: string,
  currentPage: number,
  itemsPerPage: number,
) {
  const posts = await prisma.post.findMany({
    where: {
      body: {
        contains: bodyContains,
        mode: "insensitive",
      },
      answerOf: 0,
    },
    include: {
      user: {
        select: {
          name: true,
          avatar: true,
          username: true,
        },
      },
      likes: {
        select: {
          userId: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
    skip: currentPage * itemsPerPage,
    take: itemsPerPage,
  });

  for (let postIndex in posts) {
    posts[postIndex].user.avatar = getPublicURL(posts[postIndex].user.avatar);
  }

  return posts;
}
