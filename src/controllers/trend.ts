import type { Response } from "express";
import { ExtendedRequest } from "../types/extended-request";
import { getTrending } from "../services/trend";

export async function getTrends(req: ExtendedRequest, res: Response) {
  const trends = await getTrending();

  return res.json({ trends });
}
