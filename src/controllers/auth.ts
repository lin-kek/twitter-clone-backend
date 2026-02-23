import type { Request, Response } from "express";
import { signupSchema } from "../schemas/signup-schema";
import {
  createUser,
  findUserByEmail,
  findUserByUsername,
} from "../services/user";
import slug from "slug";
import { compare, hash } from "bcrypt-ts";
import { createJWT } from "../utils/jwt";
import { signinSchema } from "../schemas/signin-schema";

export async function signup(req: Request, res: Response) {
  const data = signupSchema.safeParse(req.body);
  if (!data.success) {
    return res.status(400).json({ error: data.error.issues });
  }

  const hasEmail = await findUserByEmail(data.data.email);
  if (hasEmail) {
    return res.status(400).json({ error: "Email already in use" });
  }

  let genUsername = true;
  let userUsername = slug(data.data.name);
  while (genUsername) {
    const hasUsername = await findUserByUsername(userUsername);
    if (hasUsername) {
      let usernameSuffix = Math.floor(Math.random() * 9999).toString();
      userUsername = slug(data.data.name + usernameSuffix);
    } else {
      genUsername = false;
    }
  }

  const hashedPassword = await hash(data.data.password, 10);

  const newUser = await createUser({
    username: userUsername,
    name: data.data.name,
    email: data.data.email,
    password: hashedPassword,
  });

  if (!newUser) {
    return res
      .status(500)
      .json({ error: "Something went wrong while creating a new user" });
  }

  const token = createJWT(newUser.id);

  return res.status(201).json({
    token,
    user: {
      name: newUser.name,
      username: newUser.username,
      avatar: newUser.avatar,
    },
  });
}

export async function signin(req: Request, res: Response) {
  const data = signinSchema.safeParse(req.body);
  if (!data.success) {
    return res.status(400).json({ error: data.error.issues });
  }

  const user = await findUserByEmail(data.data.email);
  if (!user) {
    return res.status(401).json({ error: "Access denied" });
  }

  const verifyPass = await compare(data.data.password, user.password);
  if (!verifyPass) {
    return res.status(401).json({ error: "Access denied" });
  }

  const token = createJWT(user.id);

  return res.json({
    token,
    user: {
      name: user.name,
      username: user.username,
      avatar: user.avatar,
    },
  });
}
