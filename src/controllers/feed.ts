import type { Response } from "express";
import { ExtendedRequest } from "../types/extended-request";
import { feedSchema } from "../schemas/feed";
import { getUserFollowing } from "../services/user";
import { findPostFeed } from "../services/post";

export async function getFeed(req: ExtendedRequest, res: Response) {
  const data = feedSchema.safeParse(req.query);
  if (!data.success) {
    return res.status(400).json({ error: "Invalid query data" });
  }

  let itemsPerPage = 10;
  let currentPage = data.data.page ?? 0;

  const following = await getUserFollowing(req.id as number);

  const posts = await findPostFeed(following, currentPage, itemsPerPage);

  return res.json({ posts, page: currentPage });
}
