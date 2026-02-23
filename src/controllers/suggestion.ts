import type { Response } from "express";
import { ExtendedRequest } from "../types/extended-request";
import { getUserSuggestions } from "../services/user";

export async function getSuggestions(req: ExtendedRequest, res: Response) {
  const suggestions = await getUserSuggestions(req.id as number);
  if (!suggestions) {
    return res.status(404).json({ error: "User not found" });
  }

  return res.json({ users: suggestions });
}
