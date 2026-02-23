import z from "zod";

export const addPostSchema = z.object({
  body: z.string(),
  answer: z.string().optional(),
});
