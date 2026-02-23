import z from "zod";

export const updateUserSchema = z.object({
  name: z.string().min(2).optional(),
  bio: z.string().optional(),
  link: z.url().optional(),
});
