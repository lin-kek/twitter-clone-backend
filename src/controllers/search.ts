import type { Response } from "express";
import { ExtendedRequest } from "../types/extended-request";
import { searchSchema } from "../schemas/search";
import { findPostsByBody } from "../services/post";

export async function searchPosts(req: ExtendedRequest, res: Response) {
  const data = searchSchema.safeParse(req.query);
  if (!data.success) {
    return res.status(400).json({ error: "Invalid query data" });
  }

  let itemsPerPage = 10;
  let currentPage = data.data.page ?? 0;

  const posts = await findPostsByBody(data.data.q, currentPage, itemsPerPage);

  return res.json({ posts, page: currentPage });
}
