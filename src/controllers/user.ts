import type { Response } from "express";
import { ExtendedRequest } from "../types/extended-request";
import {
  findUserById,
  getUserFollowersCount,
  getUserFollowingCount,
  getUserPostCount,
  checkIfUserIsFollowing,
  followUser,
  unfollowUser,
  updateUserInfo,
} from "../services/user";
import { userPostsSchema } from "../schemas/user-posts";
import { findPostsByUser } from "../services/post";
import { updateUserSchema } from "../schemas/update-user";

export async function getUser(req: ExtendedRequest, res: Response) {
  const { id } = req.params;

  if (Array.isArray(id)) {
    return res.status(400).json({ error: "Invalid user id" });
  }

  const userId = parseInt(id);
  if (Number.isNaN(userId)) {
    return res.status(400).json({ error: "Invalid post id" });
  }

  const user = await findUserById(userId);
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  const followingCount = await getUserFollowingCount(userId);
  const followersCount = await getUserFollowersCount(userId);
  const postCount = await getUserPostCount(userId);

  return res.json({ user, followingCount, followersCount, postCount });
}

export async function getUserPosts(req: ExtendedRequest, res: Response) {
  const { id } = req.params;

  if (Array.isArray(id)) {
    return res.status(400).json({ error: "Invalid user id" });
  }

  const userId = parseInt(id);
  if (Number.isNaN(userId)) {
    return res.status(400).json({ error: "Invalid user id" });
  }

  const data = userPostsSchema.safeParse(req.query);
  if (!data.success) {
    return res.status(400).json({ error: "Invalid params" });
  }

  let itemsPerPage = 10;
  let currentPage = data.data.page ?? 0;

  const posts = await findPostsByUser(userId, currentPage, itemsPerPage);
  if (!posts) {
    return res.status(404).json({ error: "Couldn't find user posts" });
  }

  return res.json({ posts, page: currentPage });
}

export async function followToggle(req: ExtendedRequest, res: Response) {
  const { id } = req.params;

  if (Array.isArray(id)) {
    return res.status(400).json({ error: "Invalid user id" });
  }

  const userId = parseInt(id);
  if (Number.isNaN(userId)) {
    return res.status(400).json({ error: "Invalid user id" });
  }

  if (req.id === userId) {
    return res.status(400).json({ error: "You can't follow yourself" });
  }

  const targetUser = await findUserById(userId);
  if (!targetUser) {
    return res.status(404).json({ error: "User not found" });
  }

  const isFollowing = await checkIfUserIsFollowing(req.id as number, userId);

  try {
    if (isFollowing) {
      await unfollowUser(req.id as number, userId);
    } else {
      await followUser(req.id as number, userId);
    }

    return res.json({});
  } catch (error) {
    return res.status(500).json({ error: "Error during toggle follow" });
  }
}

export async function updateUser(req: ExtendedRequest, res: Response) {
  const data = updateUserSchema.safeParse(req.body);
  if (!data.success) {
    return res.status(400).json({ error: "Invalid body data" });
  }

  const updated = await updateUserInfo(req.id as number, data.data);
  if (!updated) {
    return res.status(404).json({ error: "User not found" });
  }

  return res.json({});
}
