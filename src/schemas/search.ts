import z from "zod";

export const searchSchema = z.object({
  q: z.string().min(2),
  page: z.coerce.number().min(0).optional(),
});
