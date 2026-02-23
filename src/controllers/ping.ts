import type { Request, Response } from "express";
import { ExtendedRequest } from "../types/extended-request";

export async function ping(req: Request, res: Response) {
  return res.json({ pong: true });
}

export async function privatePing(req: ExtendedRequest, res: Response) {
  return res.json({ pong: true, id: req.id });
}
