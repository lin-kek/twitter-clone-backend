import { NextFunction, Response } from "express";
import jwt from "jsonwebtoken";
import { findUserById } from "../services/user";
import { ExtendedRequest } from "../types/extended-request";

export function createJWT(id: number) {
  return jwt.sign({ id }, process.env.JWT_SECRET as string, {
    expiresIn: "7d",
  });
}

export function verifyJWT(
  req: ExtendedRequest,
  res: Response,
  next: NextFunction,
) {
  const authHeader = req.headers["authorization"];
  if (!authHeader) {
    return res.status(401).json({ error: "Access denied" });
  }

  const token = authHeader.split(" ")[1];

  jwt.verify(
    token,
    process.env.JWT_SECRET as string,
    async (error, decoded: any) => {
      if (error) {
        return res.status(401).json({ error: "Access denied" });
      }

      const user = await findUserById(decoded.id);
      if (!user) {
        return res.status(401).json({ error: "Access denied" });
      }

      req.id = user.id;
      next();
    },
  );
}
